(() => {
  'use strict';

  const root = document.documentElement;
  const themes = window.PortfolioThemes || [];
  const dialog = document.querySelector('#theme-dialog');
  const themeList = document.querySelector('[data-theme-options]');
  const browserColor = document.querySelector('meta[name="theme-color"]');

  function setTheme(id) {
    const theme = themes.find(item => item.id === id);
    if (!theme) return;
    root.dataset.theme = theme.id;
    browserColor?.setAttribute('content', theme.browserColor);
    try { localStorage.setItem('cylindratis.theme', theme.id); } catch (_) { /* Storage may be unavailable. */ }
    themeList?.querySelectorAll('[data-theme-id]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.themeId === theme.id));
    });
  }

  if (dialog && themeList && typeof dialog.showModal === 'function') {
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
    const trigger = document.querySelector('[data-open-theme]');
    trigger.hidden = false;
    trigger.addEventListener('click', () => dialog.showModal());
    document.querySelector('[data-close-theme]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
  }
  setTheme(root.dataset.theme);

  const filterBar = document.querySelector('.filters');
  const projects = [...document.querySelectorAll('[data-categories]')];
  if (filterBar && projects.length) {
    filterBar.hidden = false;
    filterBar.addEventListener('click', event => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      const category = button.dataset.filter;
      let visible = 0;
      projects.forEach(project => {
        const show = category === 'all' || project.dataset.categories.split(' ').includes(category);
        project.hidden = !show;
        if (show) visible += 1;
      });
      filterBar.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      document.querySelector('[data-project-count]').textContent = `${visible} ${visible === 1 ? 'projeto' : 'projetos'}`;
    });
  }

  const navLinks = [...document.querySelectorAll('.pivot-inner a')];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  function updateNavigation() {
    let current = sections[0];
    for (const section of sections) { if (section.getBoundingClientRect().top <= 160) current = section; }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5) current = sections[sections.length - 1];
    navLinks.forEach(link => {
      if (link.getAttribute('href') === `#${current.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  let scrollQueued = false;
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => { updateNavigation(); scrollQueued = false; });
  }, { passive: true });
  updateNavigation();

  const copy = document.querySelector('[data-copy-email]');
  if (copy) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      const email = document.querySelector('.contact-email').href.replace('mailto:', '');
      const status = document.querySelector('[data-copy-status]');
      try {
        if (navigator.clipboard?.writeText && window.isSecureContext) await navigator.clipboard.writeText(email);
        else {
          const field = document.createElement('textarea');
          field.value = email;
          field.style.position = 'fixed';
          field.style.opacity = '0';
          document.body.append(field);
          field.select();
          const copied = document.execCommand('copy');
          field.remove();
          if (!copied) throw new Error('Clipboard not available');
        }
        copy.textContent = 'E-mail copiado ✓';
        status.textContent = 'E-mail copiado para a área de transferência.';
        setTimeout(() => { copy.textContent = 'Copiar e-mail'; status.textContent = ''; }, 2500);
      } catch (_) { status.textContent = 'Não foi possível copiar. Selecione o endereço de e-mail ou use o link para escrever.'; }
    });
  }

  const print = document.querySelector('[data-print]');
  if (print) { print.hidden = false; print.addEventListener('click', () => window.print()); }
  // Expand native details for print and restore the reader's state afterwards.
  let previouslyClosed = [];
  window.addEventListener('beforeprint', () => { previouslyClosed = [...document.querySelectorAll('details:not([open])')]; previouslyClosed.forEach(item => { item.open = true; }); });
  window.addEventListener('afterprint', () => { previouslyClosed.forEach(item => { item.open = false; }); previouslyClosed = []; });
})();
