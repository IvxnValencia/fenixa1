(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function prepareScrollLock() {
    const root = document.documentElement;
    root.style.setProperty('--panel-gutter', window.innerWidth > root.clientWidth ? 'stable' : 'auto');
  }
  document.addEventListener('beforetoggle', event => {
    if (event.newState === 'open' && event.target.matches('dialog')) prepareScrollLock();
  }, true);

  function play(element, name) {
    if (!element || reduced.matches) return;
    if (element.classList.contains(name)) {
      const current = element.getAnimations().find(animation => animation.animationName === name);
      if (current) { current.currentTime = 0; return; }
    }
    element.classList.add(name);
  }

  document.addEventListener('animationend', event => {
    if (event.animationName === 'fx-mark') event.target.classList.remove('fx-mark');
    if (event.animationName === 'fx-reveal' || event.animationName === 'fx-pulse') {
      event.target.classList.remove(event.animationName);
    }
  });

  // Al sumar o quitar una pieza, el contador del carrito lo acusa.
  window.addEventListener('fenixa-build-changed', () => requestAnimationFrame(() => play(document.getElementById('topbarCartCount'), 'fx-pulse')));

  // Página nueva: entra entera. No se repite al filtrar ni al cerrar una ficha.
  let shownPage;
  function enterPage() {
    const hash = location.hash.slice(1), page = hash.startsWith('build/') ? 'builds' : hash.replace(/^(ayuda|mi-pc)[-/].*/, '$1');
    if (page === shownPage) return;
    const first = shownPage === undefined;
    shownPage = page;
    const section = document.querySelector('.content > section:not([hidden])');
    if (first || reduced.matches || !section) return;
    section.classList.add('page-enter');
    setTimeout(() => section.classList.remove('page-enter'), 500);
  }

  // Segmentos: el pulgar se coloca bajo el botón activo.
  function placeThumb(group) {
    const active = group.querySelector('[aria-pressed="true"]');
    if (!active?.offsetWidth) return;
    group.style.setProperty('--seg-x', `${active.offsetLeft}px`);
    group.style.setProperty('--seg-y', `${active.offsetTop}px`);
    group.style.setProperty('--seg-w', `${active.offsetWidth}px`);
    group.style.setProperty('--seg-h', `${active.offsetHeight}px`);
    requestAnimationFrame(() => group.classList.add('is-ready'));
  }

  // Deslizadores: tramo recorrido en morado.
  function paintRange(range) {
    const min = Number(range.min) || 0, max = Number(range.max) || 100;
    range.style.setProperty('--fill', `${max > min ? (range.value - min) / (max - min) * 100 : 0}%`);
  }
  const paintRanges = () => document.querySelectorAll('.content input[type="range"]').forEach(paintRange);
  document.addEventListener('input', event => { if (event.target.matches?.('input[type="range"]')) paintRange(event.target); }, true);

  window.addEventListener('hashchange', () => requestAnimationFrame(() => { enterPage(); paintRanges(); }));
  window.addEventListener('fenixa-build-changed', () => requestAnimationFrame(paintRanges));
  window.addEventListener('DOMContentLoaded', () => {
    enterPage(); paintRanges();
    document.querySelectorAll('.build-use-filters').forEach(group => {
      new MutationObserver(() => placeThumb(group)).observe(group, { subtree: true, attributeFilter: ['aria-pressed'] });
      new ResizeObserver(() => placeThumb(group)).observe(group);
    });
    // Mi build y Armar mi PC vuelven a dibujar sus deslizadores.
    for (const id of ['mi-build', 'startBuild']) {
      const root = document.getElementById(id);
      if (root) new MutationObserver(paintRanges).observe(root, { subtree: true, childList: true, attributeFilter: ['max', 'value'] });
    }
  });

  window.FENIXA_MOTION = {
    prepareScrollLock,
    reveal: element => play(element, 'fx-reveal'),
    pulse: element => play(element, 'fx-pulse')
  };
})();
