/* Homepage-only integration of faraasat/smokey-fluid-cursor (MIT), pinned 2.1.0. */
(() => {
  'use strict';
  const layer = document.querySelector('.liquid-home .liquid-smoke-layer');
  const surface = layer?.querySelector('.liquid-smoke-surface');
  if (!layer || !surface) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)');
  let fluid = null;
  let idleTimer = 0;
  let pauseTimer = 0;
  let failed = false;
  let mounted = false;

  const eligible = () => !reduced.matches && desktop.matches;
  const setState = (state) => { layer.dataset.fluidState = state; };
  const clearTimers = () => {
    clearTimeout(idleTimer);
    clearTimeout(pauseTimer);
  };
  const pause = () => {
    fluid?.pause();
    if (fluid && !failed) setState('paused');
  };
  const settle = () => {
    // Allow the dye to dissipate, then fade the glass layer before stopping GPU work.
    clearTimers();
    if (!fluid || failed) return;
    setState('settling');
    pauseTimer = setTimeout(pause, 850);
  };
  const releaseFluid = () => {
    // Upstream dispose() deliberately loses the GL context. Detach our failure
    // listener first, so a normal mobile/desktop switch is not treated as failure.
    const instance = fluid;
    fluid = null;
    instance?.canvas?.removeEventListener('webglcontextlost', unavailable);
    instance?.dispose();
    surface.replaceChildren();
  };
  const unavailable = () => {
    clearTimers();
    failed = true;
    releaseFluid();
    setState('unavailable');
  };

  function createFluid() {
    if (failed || !window.SmokeyFluid?.initFluid) return false;
    try {
      fluid = window.SmokeyFluid.initFluid({
        container: surface,
        id: 'infinair-smokey-fluid',
        className: 'liquid-smoke-canvas',
        position: 'absolute',
        zIndex: 0,
        pointerEvents: false,
        transparent: true,
        palette: ['#00562f', '#248255', '#59b781', '#a7e8bf'],
        colorIntensity: .24,
        colorUpdateSpeed: 10,
        simResolution: 96,
        dyeResolution: 512,
        maxDpr: 1,
        pressureIteration: 12,
        densityDissipation: 2.2,
        velocityDissipation: 2.4,
        curl: 18,
        splatRadius: .35,
        splatForce: 4200,
        shading: true,
        pauseOnHidden: true,
        respectReducedMotion: true,
      });
      // A no-WebGL device receives an inert handle from the upstream library.
      if (!fluid.canvas || fluid.isPaused()) { unavailable(); return false; }
      fluid.canvas.setAttribute('aria-hidden', 'true');
      fluid.canvas.addEventListener('webglcontextlost', unavailable, { once: true });
      return true;
    } catch {
      unavailable();
      return false;
    }
  }

  function wake(event) {
    if (event.pointerType !== 'mouse' || !eligible() || document.hidden || failed) return;
    if (!fluid && !createFluid()) return;
    clearTimers();
    if (fluid.isPaused()) fluid.resume();
    setState('running');
    idleTimer = setTimeout(settle, 5000);
  }

  const leave = (event) => { if (!event.relatedTarget) settle(); };
  const visibility = () => {
    document.body.classList.toggle('fluid-suspended', document.hidden);
    if (document.hidden) { clearTimers(); pause(); }
  };

  function unmount() {
    clearTimers();
    document.removeEventListener('pointermove', wake);
    document.removeEventListener('pointerout', leave);
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('blur', settle);
    releaseFluid();
    mounted = false;
    setState('disabled');
  }

  function sync() {
    if (!eligible()) { unmount(); return; }
    if (mounted || failed) return;
    mounted = true;
    setState('dormant');
    document.addEventListener('pointermove', wake, { passive: true });
    document.addEventListener('pointerout', leave, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('blur', settle);
  }

  desktop.addEventListener('change', sync);
  reduced.addEventListener('change', sync);
  window.addEventListener('pagehide', unmount);
  window.addEventListener('pageshow', (event) => { if (event.persisted) sync(); });
  sync();
})();
