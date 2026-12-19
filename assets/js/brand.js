(() => {
  'use strict';
  const heading = document.querySelector('.brand-heading');
  const alias = document.querySelector('[data-brand="alias"]');
  const personal = document.querySelector('[data-brand="name"]');
  const link = heading.closest('a');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = [alias, personal];
  const measure = document.createElement('canvas').getContext('2d');
  let active = reduced.matches ? 1 : 0;
  let busy = false;
  let animations = [];

  function settle(index) {
    animations.forEach(animation => animation.cancel());
    animations = [];
    labels.forEach((label, i) => { label.hidden = i !== index; label.style.opacity = ''; label.style.transform = ''; });
    active = index;
    heading.dataset.brandState = index === 0 ? 'alias' : 'name';
    busy = false;
  }

  function fit() {
    if (busy) settle(active);
    heading.style.fontSize = '';
    const style = getComputedStyle(heading);
    const base = parseFloat(style.fontSize);
    measure.font = `${style.fontWeight} ${base}px ${style.fontFamily}`;
    const spacing = parseFloat(style.letterSpacing) || 0;
    const largest = Math.max(...labels.map(label => measure.measureText(label.textContent).width + (label.textContent.length - 1) * spacing));
    const size = Math.min(base, base * heading.clientWidth * .98 / largest);
    heading.style.fontSize = `${Math.max(20, size)}px`;
  }

  async function alternate() {
    if (busy || reduced.matches || document.hidden || link.matches(':hover,:focus-within')) return;
    busy = true;
    const next = 1 - active;
    const outgoing = labels[active], incoming = labels[next];
    incoming.hidden = false;
    incoming.style.opacity = '0';
    heading.dataset.brandState = 'transition';
    try {
      const out = outgoing.animate([
        { opacity: 1, transform: 'translateX(0)' },
        { opacity: 0, transform: 'translateX(-48px)' }
      ], { duration: 170, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
      animations.push(out);
      await out.finished;
      outgoing.hidden = true;
      const enter = incoming.animate([
        { opacity: 0, transform: 'translateX(48px)' },
        { opacity: 1, transform: 'translateX(0)' }
      ], { duration: 280, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
      animations.push(enter);
      await enter.finished;
      settle(next);
    } catch (_) { settle(active); }
  }

  settle(active);
  new ResizeObserver(fit).observe(heading.parentElement);
  document.fonts.ready.then(fit);
  window.addEventListener('resize', fit);
  document.addEventListener('portfolio:theme', fit);
  document.addEventListener('visibilitychange', () => { if (document.hidden && busy) settle(active); });
  reduced.addEventListener('change', () => { settle(reduced.matches ? 1 : active); fit(); });
  setInterval(alternate, 6500);
  fit();
})();
