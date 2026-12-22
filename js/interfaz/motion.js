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

  // Entrada de página: solo al cambiar de sección o categoría, no al abrir una ficha ni al filtrar.
  let shownPage, enterTimer;
  function enterPage() {
    const hash = location.hash.slice(1), page = hash.startsWith('build/') ? 'builds' : hash.replace(/^(ayuda|mi-pc)[-/].*/, '$1');
    if (page === shownPage) return;
    shownPage = page;
    document.querySelector('.page-enter')?.classList.remove('page-enter');
    clearTimeout(enterTimer);
    if (reduced.matches) return;
    const section = document.querySelector('.content > section:not([hidden])');
    if (!section) return;
    for (const items of [section.querySelectorAll('.cmp-tile'), section.querySelectorAll('article'), section.querySelectorAll('.help-group')]) {
      items.forEach((item, i) => item.style.setProperty('--i', Math.min(i, 9)));
    }
    section.classList.add('page-enter');
    enterTimer = setTimeout(() => section.classList.remove('page-enter'), 1000);
  }
  // motion.js carga antes que la navegación: se espera a que la sección nueva ya esté visible.
  window.addEventListener('hashchange', () => requestAnimationFrame(enterPage));
  window.addEventListener('DOMContentLoaded', enterPage);

  window.FENIXA_MOTION = {
    prepareScrollLock,
    reveal: element => play(element, 'fx-reveal'),
    pulse: element => play(element, 'fx-pulse')
  };
})();
