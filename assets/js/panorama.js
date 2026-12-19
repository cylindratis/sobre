(() => {
  'use strict';
  const root = document.documentElement;
  const themes = window.PortfolioThemes || [];
  const accents = window.PortfolioAccents || [];
  const panorama = document.querySelector('.panorama');
  const panels = [...document.querySelectorAll('.hub-panel')];
  const desktop = matchMedia('(min-width: 0px)'); // Horizontal panorama at every viewport.
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const navLinks = [...document.querySelectorAll('.pivot-inner a')];
  const previous = document.querySelector('[data-panorama-prev]');
  const next = document.querySelector('[data-panorama-next]');
  let currentIndex = 0;
  const readPreference = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const savePreference = (key, value) => { try { localStorage.setItem(key, value); } catch (_) { /* In-memory settings still work. */ } };
  let accentId = readPreference('cylindratis.accent') || 'blue';

  function applyAccent(id, persist = true) {
    const accent = accents.find(item => item.id === id) || accents[0];
    if (!accent) return;
    accentId = accent.id;
    const theme = themes.find(item => item.id === root.dataset.theme);
    root.style.setProperty('--accent', accent[theme?.mode || 'dark']);
    document.querySelectorAll('[data-accent-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.accentId === accent.id)));
    if (persist) savePreference('cylindratis.accent', accent.id);
  }

  function setTheme(id, persist = true) {
    const theme = themes.find(item => item.id === id);
    if (!theme) return;
    root.dataset.theme = theme.id;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.browserColor);
    document.querySelectorAll('[data-theme-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeId === theme.id)));
    applyAccent(accentId, false);
    if (persist) savePreference('cylindratis.theme', theme.id);
    document.dispatchEvent(new CustomEvent('portfolio:theme'));
  }

  function dismissOnBackdrop(dialog) {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
  }

  const themeDialog = document.querySelector('#theme-dialog');
  const themeList = document.querySelector('[data-theme-options]');
  if (themeDialog && typeof themeDialog.showModal === 'function') {
    themes.forEach(theme => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'theme-option';
      button.dataset.themeId = theme.id;
      button.setAttribute('aria-pressed', 'false');
      const swatch = document.createElement('span');
      swatch.className = 'theme-swatch';
      swatch.style.setProperty('--swatch-bg', theme.swatch);
      swatch.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span');
      name.className = 'theme-option-name';
      name.textContent = theme.name;
      const check = document.createElement('span');
      check.className = 'theme-check';
      check.textContent = '✓';
      check.setAttribute('aria-hidden', 'true');
      button.append(swatch, name, check);
      button.addEventListener('click', () => setTheme(theme.id));
      themeList.append(button);
    });
    accents.forEach(accent => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'accent-option';
      button.dataset.accentId = accent.id;
      button.style.setProperty('--swatch-bg', accent.dark);
      button.setAttribute('aria-label', accent.name);
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => applyAccent(accent.id));
      document.querySelector('[data-accent-options]').append(button);
    });
    const trigger = document.querySelector('[data-open-theme]');
    trigger.hidden = false;
    trigger.addEventListener('click', () => themeDialog.showModal());
    document.querySelector('[data-close-theme]').addEventListener('click', () => themeDialog.close());
    dismissOnBackdrop(themeDialog);
  }
  setTheme(root.dataset.theme, false);

  const projectDialog = document.querySelector('#project-dialog');
  const projects = [...document.querySelectorAll('[data-categories]')];
  if (projectDialog && typeof projectDialog.showModal === 'function') {
    projects.forEach(project => {
      const title = project.querySelector('h3').textContent;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'project-info';
      button.textContent = 'i';
      button.setAttribute('aria-label', `Sobre ${title}`);
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-controls', 'project-dialog');
      button.addEventListener('click', () => {
        if (window.PortfolioFit) {
          window.PortfolioFit.openReader(project.querySelector('.project-body'), title, button);
          return;
        }
        document.querySelector('#project-dialog-title').textContent = title;
        const body = project.querySelector('.project-body').cloneNode(true);
        body.querySelectorAll('details').forEach(item => { item.open = true; });
        document.querySelector('[data-project-dialog-content]').replaceChildren(body);
        projectDialog.showModal();
      });
      project.append(button);
    });
    root.classList.add('has-project-dialogs');
    document.querySelector('[data-close-project]').addEventListener('click', () => projectDialog.close());
    dismissOnBackdrop(projectDialog);
  }

  const filterBar = document.querySelector('.filters');
  if (filterBar) {
    filterBar.hidden = false;
    filterBar.addEventListener('click', event => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      let visible = 0;
      projects.forEach(project => {
        const show = button.dataset.filter === 'all' || project.dataset.categories.split(' ').includes(button.dataset.filter);
        project.hidden = !show;
        if (show) visible += 1;
      });
      filterBar.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      document.querySelector('[data-project-count]').textContent = `${visible} ${visible === 1 ? 'projeto' : 'projetos'}`;
      document.dispatchEvent(new CustomEvent('portfolio:filter'));
    });
  }

  function updateNavigation() {
    let index = 0;
    if (desktop.matches) {
      const left = panorama.getBoundingClientRect().left + parseFloat(getComputedStyle(panorama).paddingLeft);
      panels.forEach((panel, i) => { if (panel.getBoundingClientRect().left <= left + 135) index = i; });
      if (panorama.scrollLeft + panorama.clientWidth >= panorama.scrollWidth - 5) index = panels.length - 1;
    } else {
      panels.forEach((panel, i) => { if (panel.getBoundingClientRect().top <= 150) index = i; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 5) index = panels.length - 1;
    }
    currentIndex = index;
    navLinks.forEach(link => {
      if (link.hash === `#${panels[index].id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    previous.disabled = index === 0;
    next.disabled = index === panels.length - 1;
  }

  function goTo(panel, behavior = reducedMotion.matches ? 'instant' : 'smooth') {
    if (!panel) return;
    if (desktop.matches) {
      const padding = parseFloat(getComputedStyle(panorama).paddingLeft);
      const left = panel.getBoundingClientRect().left - panorama.getBoundingClientRect().left + panorama.scrollLeft - padding;
      panorama.scrollTo({ left, behavior });
    } else panel.scrollIntoView({ block: 'start', behavior });
  }

  function goToHash() {
    const target = panels.find(panel => `#${panel.id}` === location.hash);
    if (target) goTo(target, 'instant');
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const panel = panels.find(item => `#${item.id}` === link.getAttribute('href'));
    if (!panel) return;
    event.preventDefault();
    history.pushState(null, '', `#${panel.id}`);
    goTo(panel);
  });
  document.querySelector('.panorama-controls').hidden = false;
  previous.addEventListener('click', () => goTo(panels[Math.max(0, currentIndex - 1)]));
  next.addEventListener('click', () => goTo(panels[Math.min(panels.length - 1, currentIndex + 1)]));
  panorama.addEventListener('keydown', event => {
    if (!desktop.matches || event.target !== panorama || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? panels.length - 1 : Math.max(0,Math.min(panels.length - 1,currentIndex + (event.key === 'ArrowRight' ? 1 : -1)));
    goTo(panels[index]);
  });
  panorama.addEventListener('wheel', event => {
    if (!desktop.matches || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const panel = event.target.closest('.hub-panel');
    const canScrollPanel = panel && panel.scrollHeight > panel.clientHeight + 2 && (event.deltaY > 0 ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 2 : panel.scrollTop > 2);
    if (canScrollPanel) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    const canScrollPanorama = delta > 0 ? panorama.scrollLeft + panorama.clientWidth < panorama.scrollWidth - 2 : panorama.scrollLeft > 2;
    if (!canScrollPanorama) return;
    event.preventDefault();
    panorama.scrollBy({ left: delta * 1.2, behavior: 'instant' });
  }, { passive: false });
  let framePending = false;
  function onScroll() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => { updateNavigation(); framePending = false; });
  }
  panorama.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('popstate', goToHash);
  window.addEventListener('hashchange', goToHash);
  desktop.addEventListener('change', () => { goToHash(); updateNavigation(); });
  requestAnimationFrame(() => { goToHash(); updateNavigation(); });

  const copy = document.querySelector('[data-copy-email]');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const email = document.querySelector('.contact-email').href.replace('mailto:', '');
    const status = document.querySelector('[data-copy-status]');
    try {
      if (navigator.clipboard?.writeText && isSecureContext) await navigator.clipboard.writeText(email);
      else {
        const field = document.createElement('textarea');
        field.value = email;
        field.style.cssText = 'position:fixed;opacity:0';
        document.body.append(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('Clipboard unavailable');
      }
      copy.textContent = 'E-mail copiado ✓';
      status.textContent = 'E-mail copiado para a área de transferência.';
      setTimeout(() => { copy.textContent = 'Copiar e-mail'; status.textContent = ''; }, 2500);
    } catch (_) { status.textContent = 'Não foi possível copiar. Selecione o endereço ou use o link de e-mail.'; }
  });
  const print = document.querySelector('[data-print]');
  const openResume = () => window.open(new URL(print.getAttribute('href'), location.href).href, '_blank', 'noopener');
  print.addEventListener('click', event => { event.preventDefault(); openResume(); });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'p' && !event.altKey) {
      event.preventDefault();
      openResume();
    }
  });
})();
