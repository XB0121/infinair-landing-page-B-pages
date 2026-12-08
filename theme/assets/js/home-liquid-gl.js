/* liquidGL 3.0.0: decorative lenses only. Native controls own all interaction. */
(() => {
  'use strict';
  if (!document.body.classList.contains('liquid-home')) return;
  const moduleUrl = new URL('./vendor/liquid-gl-3.0.0.mjs', document.currentScript.src).href;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)');
  const selector = '.liquid-button, .liquid-text-link, .liquid-film-toggle, .liquid-card-arrow, .site-nav > .nav-group > a, .search-button, .mobile-nav-toggle';
  const hosts = [...document.querySelectorAll(selector)];
  const lenses = [];
  let generation = 0;
  let enginePromise;
  let pageActive = true;

  // The library makes its target non-interactive. Never give it an actual link
  // or button: a decorative child receives the shader, the native parent stays.
  hosts.forEach((host, index) => {
    const lens = document.createElement('span');
    lens.className = 'liquid-gl-lens';
    lens.id = `home-glass-lens-${index}`;
    lens.setAttribute('aria-hidden', 'true');
    host.classList.add('liquid-gl-control');
    host.setAttribute('data-liquid-ignore', '');
    host.appendChild(lens);
    host.dataset.liquidGlass = 'css';
    lenses.push({ host, lens, instance: null });
  });

  function destroy() {
    generation++;
    lenses.forEach((entry) => {
      entry.instance?.destroy();
      entry.instance = null;
      entry.host.dataset.liquidGlass = 'css';
    });
  }

  async function sync() {
    destroy();
    if (!pageActive || reduced.matches || !desktop.matches || document.hidden) return;
    const current = generation;
    try {
      enginePromise ||= import(moduleUrl);
      const { default: liquidGL } = await enginePromise;
      await document.fonts?.ready;
      if (current !== generation || !pageActive || reduced.matches || !desktop.matches || document.hidden) return;
      lenses.forEach((entry) => {
        const { host, lens } = entry;
        if (!host.getBoundingClientRect().width || host.classList.contains('mobile-nav-toggle')) return;
        const primary = host.classList.contains('liquid-button-primary');
        const paper = host.closest('.liquid-chapters') && !host.classList.contains('liquid-film-toggle');
        const navigation = host.closest('.site-header');
        entry.instance = liquidGL({
          target: `#${lens.id}`,
          snapshot: 'body',
          resolution: .65,
          zIndex: 2,
          content: false,
          refraction: navigation ? .008 : .025,
          aberration: navigation ? .006 : .012,
          bevelDepth: navigation ? .012 : .065,
          bevelWidth: .22,
          frost: .8,
          magnify: 1,
          tint: primary ? 'rgba(143, 236, 175, .48)' : navigation ? 'rgba(3, 30, 16, .66)' : paper ? 'rgba(42, 99, 64, .1)' : 'rgba(156, 203, 174, .12)',
          specular: true,
          shadow: false,
          tilt: false,
          draggable: false,
          interaction: 'fluid',
          interactionStrength: .24,
          interactionRadius: .4,
          interactionViscosity: .72,
          reveal: 'none',
          helper: false,
          on: { init() {
            if (current === generation) host.dataset.liquidGlass = 'gpu';
            document.querySelectorAll('canvas[data-liquid-ignore]').forEach((canvas) => canvas.setAttribute('aria-hidden', 'true'));
          } },
        });
      });
    } catch {
      if (current === generation) destroy();
      // The permanent CSS glass layer keeps every control visible and usable.
    }
  }

  reduced.addEventListener('change', sync);
  desktop.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { pageActive = false; destroy(); });
  window.addEventListener('pageshow', (event) => { if (event.persisted) { pageActive = true; sync(); } });
  sync();
})();
