(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const records = [];
  const main = document.querySelector('.panorama');
  const reader = document.querySelector('#project-dialog');
  let readerRecord;
  let pending;

  function button(label, text, action) {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'icon-button';
    node.setAttribute('aria-label', label);
    node.textContent = text;
    node.addEventListener('click', action);
    return node;
  }

  function makeDeck(host, units, layout, label, footerHost = host) {
    const track = document.createElement('div');
    track.className = 'panel-track';
    track.setAttribute('aria-label', label);
    const footer = document.createElement('div');
    footer.className = 'fit-controls';
    const record = { host, track, footer, units, layout, pages: [], active: 0, label };
    record.previous = button(`Página anterior de ${label}`, '←', () => showPage(record, record.active - 1));
    record.next = button(`Próxima página de ${label}`, '→', () => showPage(record, record.active + 1));
    record.status = document.createElement('span');
    record.status.setAttribute('aria-live', 'polite');
    record.status.setAttribute('aria-atomic', 'true');
    footer.append(record.previous, record.status, record.next);
    host.append(track);
    footerHost.append(footer);
    track.addEventListener('scroll', () => {
      if (!track.clientWidth) return;
      selectPage(record, Math.round(track.scrollLeft / track.clientWidth));
    }, { passive: true });
    footer.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      showPage(record, record.active + (event.key === 'ArrowRight' ? 1 : -1));
    });
    return record;
  }

  function selectPage(record, index) {
    record.active = Math.max(0, Math.min(record.pages.length - 1, index));
    record.pages.forEach((page, i) => {
      page.inert = i !== record.active;
      page.setAttribute('aria-hidden', String(i !== record.active));
    });
    record.previous.disabled = record.active === 0;
    record.next.disabled = record.active >= record.pages.length - 1;
    record.status.textContent = `${record.active + 1} de ${record.pages.length}`;
    record.footer.classList.toggle('single-page', record.pages.length < 2);
    record.host.dataset.pageCount = record.pages.length;
    record.host.dataset.activePage = record.active + 1;
  }

  function showPage(record, index) {
    const next = Math.max(0, Math.min(record.pages.length - 1, index));
    record.track.scrollTo({ left: next * record.track.clientWidth, behavior: reduced.matches ? 'instant' : 'smooth' });
    if (reduced.matches) selectPage(record, next);
  }

  function newPage(record) {
    const page = document.createElement('div');
    page.className = 'panel-page';
    page.dataset.layout = record.layout;
    record.track.append(page);
    record.pages.push(page);
    return page;
  }

  // Preserve inline links when a paragraph needs to continue on the next page.
  function textSlice(node, start, end) {
    const copy = node.cloneNode(false);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let current;
    while ((current = walker.nextNode())) textNodes.push(current);
    const point = offset => {
      for (const text of textNodes) {
        if (offset <= text.length) return [text, offset];
        offset -= text.length;
      }
      const last = textNodes[textNodes.length - 1];
      return [last, last?.length || 0];
    };
    const a = point(start), b = point(end);
    if (!a[0] || !b[0]) { copy.textContent = node.textContent.slice(start, end); return copy; }
    const range = document.createRange();
    range.setStart(...a);
    range.setEnd(...b);
    copy.append(range.cloneContents());
    return copy;
  }

  function splitText(node, page) {
    const text = node.textContent;
    const boundaries = [...text.matchAll(/\S+\s*/g)].map(match => match.index + match[0].length);
    const chunks = [];
    let start = 0, first = 0;
    while (start < text.length && first < boundaries.length) {
      let low = first, high = boundaries.length - 1, best = first;
      while (low <= high) {
        const middle = Math.floor((low + high) / 2);
        const trial = textSlice(node, start, boundaries[middle]);
        page.append(trial);
        const fits = page.scrollHeight <= page.clientHeight + 1;
        trial.remove();
        if (fits) { best = middle; low = middle + 1; } else high = middle - 1;
      }
      chunks.push(textSlice(node, start, boundaries[best]));
      start = boundaries[best];
      first = best + 1;
    }
    return chunks.length ? chunks : [node];
  }

  function pack(record) {
    const height = Math.floor(record.track.clientHeight);
    const width = Math.floor(record.track.clientWidth);
    if (height < 20 || width < 20) return;
    const previous = record.active;
    const focused = document.activeElement;
    record.track.replaceChildren();
    record.pages = [];
    const visible = record.units.filter(unit => !unit.hidden);
    const hidden = record.units.filter(unit => unit.hidden);
    record.bin?.remove();
    record.bin = document.createElement('div');
    record.bin.className = 'fit-source-bin';
    record.bin.hidden = true;
    record.bin.append(...hidden);
    record.host.append(record.bin);
    if (record.layout === 'tiles') {
      const columns = width >= 270 && height >= 150 ? 2 : 1;
      const rows = Math.max(1, Math.min(3, Math.floor((height + 9) / 153)));
      const tileHeight = Math.floor((height - 8 - (rows - 1) * 9) / rows);
      record.track.style.setProperty('--fit-columns', columns);
      record.track.style.setProperty('--fit-tile-height', `${tileHeight}px`);
      const capacity = columns * rows;
      visible.forEach((unit, i) => {
        if (i % capacity === 0) newPage(record);
        record.pages[record.pages.length - 1].append(unit);
      });
    } else {
      let page = newPage(record);
      const queue = [...visible];
      let iterations = 0;
      while (queue.length && iterations++ < 1000) {
        const unit = queue.shift();
        const hadContent = page.children.length > 0;
        page.append(unit);
        if (hadContent && queue[0] && (unit.matches('h3,h4') || unit.classList.contains('career-heading'))) {
          const following = queue[0];
          page.append(following);
          const togetherFits = page.scrollHeight <= page.clientHeight + 1;
          following.remove();
          if (!togetherFits) {
            unit.remove();
            page = newPage(record);
            queue.unshift(unit);
            continue;
          }
        }
        if (page.scrollHeight <= page.clientHeight + 1) continue;
        unit.remove();
        if (page.children.length) {
          page = newPage(record);
          queue.unshift(unit);
          continue;
        }
        if (/^(P|H3|H4|UL|LI|A)$/.test(unit.tagName) && unit.textContent.trim().split(/\s+/).length > 2) {
          const fragments = splitText(unit, page);
          fragments.forEach((fragment, i) => {
            if (i) page = newPage(record);
            page.append(fragment);
          });
        } else if (unit.children.length > 1) {
          queue.unshift(...unit.children);
        } else {
          // A single short control remains usable; text wraps rather than shrinking.
          page.append(unit);
        }
      }
    }
    if (!record.pages.length) newPage(record);
    let index = Math.min(previous, record.pages.length - 1);
    const focusPage = record.pages.findIndex(page => page.contains(focused));
    if (focusPage >= 0) index = focusPage;
    selectPage(record, index);
    record.track.scrollTo({ left: index * width, behavior: 'instant' });
    if (focusPage >= 0 && focused !== document.body) focused.focus({ preventScroll: true });
  }

  function readingUnits(source, title = '') {
    const units = [];
    function visit(node) {
      if (node.nodeType !== Node.ELEMENT_NODE || node.matches('svg,.project-info,.project-cover,.sr-only')) return;
      if (node.matches('p,h3,h4,a,li,summary')) {
        if (!node.textContent.trim()) return;
        if (node.matches('h3') && node.textContent.trim() === title.trim()) return;
        if (node.matches('summary')) {
          const heading = document.createElement('h4'); heading.textContent = node.textContent; units.push(heading);
        } else if (node.matches('li')) {
          const list = document.createElement('ul'); list.append(node.cloneNode(true)); units.push(list);
        } else units.push(node.cloneNode(true));
      } else [...node.children].forEach(visit);
    }
    visit(source);
    return units;
  }

  function openReader(source, title, opener) {
    document.querySelector('#project-dialog-title').textContent = title;
    const content = document.querySelector('[data-project-dialog-content]');
    content.replaceChildren();
    reader.querySelector(':scope > .fit-controls')?.remove();
    readerRecord = makeDeck(content, readingUnits(source, title), 'reading', title, reader);
    reader.showModal();
    pack(readerRecord);
    reader.addEventListener('close', () => opener?.focus({ preventScroll: true }), { once: true });
  }

  function readButton(source, title, label) {
    const copy = source.cloneNode(true);
    const link = document.createElement('button');
    link.type = 'button'; link.className = 'reading-more'; link.textContent = label;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', () => openReader(copy, title, link));
    return link;
  }

  function infoCard(source, title, summary, kind) {
    const copy = source.cloneNode(true);
    const card = document.createElement('button');
    card.type = 'button'; card.className = kind;
    card.setAttribute('aria-haspopup', 'dialog');
    const heading = document.createElement('h3'); heading.textContent = title;
    const text = document.createElement('p'); text.textContent = summary;
    const action = document.createElement('small'); action.textContent = 'ver detalhes ↗';
    card.append(heading, text, action);
    card.addEventListener('click', () => openReader(copy, title, card));
    return card;
  }

  function setUpPanel(panel) {
    const id = panel.id;
    let header, units, layout = 'reading';
    if (id === 'quem-sou') {
      header = panel.querySelector(':scope > h2');
      units = [...panel.querySelectorAll('.hero-copy > p'), panel.querySelector('.jump-title'), panel.querySelector('.start-tiles'), panel.querySelector('.profile-footer')];
    } else if (id === 'agora') {
      header = panel.querySelector(':scope > h2');
      units = [...panel.querySelectorAll('.now-grid > *')]; layout = 'tiles';
    } else if (id === 'projetos') {
      header = document.createElement('div');
      header.append(panel.querySelector('.section-heading'), panel.querySelector('.filters'));
      units = [...panel.querySelectorAll('.project')]; layout = 'tiles';
    } else if (id === 'trajetoria') {
      header = panel.querySelector('.section-heading');
      units = [];
      panel.querySelectorAll('.timeline-item').forEach(article => {
        const heading = document.createElement('div'); heading.className = 'career-heading';
        const title = article.querySelector('h3').textContent;
        heading.append(article.querySelector('.timeline-date'), article.querySelector('h3'), article.querySelector('.organization'));
        units.push(heading);
        article.querySelectorAll(':scope > p').forEach(p => units.push(p));
        const details = article.querySelector('details');
        if (details) units.push(readButton(details, title, details.querySelector('summary').textContent));
      });
    } else if (id === 'ufrgs') {
      header = panel.querySelector('.section-heading'); layout = 'tiles';
      const degree = panel.querySelector('.degree-block');
      units = [infoCard(degree, 'Ciências Econômicas', 'UFRGS · 2023 — em andamento. Graduação iniciada na UFSC, com transferência para a UFRGS.', 'academic-card degree-card')];
      panel.querySelectorAll('.university-activities > article').forEach(article => units.push(infoCard(article, article.querySelector('h3').textContent, article.querySelector('p').textContent, 'academic-card')));
    } else if (id === 'repertorio') {
      header = panel.querySelector('.section-heading'); layout = 'tiles';
      units = [...panel.querySelectorAll('.skills-grid > article')].map(article => infoCard(article, article.querySelector('h3').textContent, article.querySelector('p').textContent, 'skill-card'));
    } else {
      header = document.createElement('div'); header.append(panel.querySelector('h2'));
      const email = document.createElement('div'); email.className = 'contact-unit';
      email.append(panel.querySelector('.contact-email'), panel.querySelector('[data-copy-email]'), panel.querySelector('[data-copy-status]'));
      units = [panel.querySelector('.contact-intro'), email];
      panel.querySelectorAll('.contact-links > a').forEach(link => { link.className = 'contact-link-tile'; units.push(link); });
      const resume = document.createElement('a'); resume.href = 'assets/docs/curriculo-guilherme-v-borges.pdf'; resume.target = '_blank'; resume.rel = 'noopener noreferrer'; resume.className = 'resume-link'; resume.textContent = 'Currículo original em PDF ↗'; units.push(resume);
    }
    const heading = document.createElement('div'); heading.className = 'panel-heading'; heading.append(header);
    panel.replaceChildren(heading);
    const title = heading.querySelector('h2')?.textContent || heading.textContent;
    records.push(makeDeck(panel, units.filter(Boolean), layout, title));
  }

  document.querySelectorAll('.hub-panel').forEach(setUpPanel);
  const theme = document.querySelector('#theme-dialog');
  const themeHeader = theme.querySelector('.dialog-heading');
  const themeUnits = [...theme.children].filter(child => child !== themeHeader);
  const themeBody = document.createElement('div'); themeBody.className = 'dialog-body';
  theme.replaceChildren(themeHeader, themeBody);
  const themeRecord = makeDeck(themeBody, themeUnits, 'reading', 'aparência', theme);
  new MutationObserver(() => { if (theme.open) pack(themeRecord); }).observe(theme, { attributes: true, attributeFilter: ['open'] });

  function reflow() {
    clearTimeout(pending);
    pending = setTimeout(() => requestAnimationFrame(() => {
      records.forEach(pack);
      if (theme.open) pack(themeRecord);
      if (reader.open && readerRecord) pack(readerRecord);
      document.dispatchEvent(new CustomEvent('portfolio:fit'));
    }), 50);
  }
  new ResizeObserver(reflow).observe(main);
  document.fonts.ready.then(reflow);
  document.addEventListener('portfolio:filter', reflow);
  document.addEventListener('portfolio:theme', reflow);
  window.visualViewport?.addEventListener('resize', reflow);
  window.addEventListener('resize', reflow);
  window.PortfolioFit = { openReader, reflow };
  records.forEach(pack);
  requestAnimationFrame(reflow);
})();
