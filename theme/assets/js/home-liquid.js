/* Framer Motion DOM 15.0.1; no React runtime or remote CDN required. */
(() => {
  'use strict';
  if (!document.body.classList.contains('liquid-home')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const wideScreen = matchMedia('(min-width: 761px)');
  const motion = window.Motion;
  const activeAnimations = new Set();
  const cleanups = [];
  const media = document.querySelector('[data-fluid-video]');
  const videoToggle = document.querySelector('[data-video-toggle]');
  let videoVisible = false;
  let userPaused = false;
  let userStarted = false;

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const header = document.querySelector('.site-header');
    if (!header?.matches('.is-mega-open, .is-mobile-nav-open')) return;
    const activeGroup = header.querySelector('.nav-group.is-open');
    if (wideScreen.matches && activeGroup?.contains(document.activeElement)) {
      activeGroup.querySelector('a')?.focus();
    } else if (!wideScreen.matches) {
      header.querySelector('.mobile-nav-toggle')?.focus();
    }
    header.classList.remove('is-mega-open', 'is-mobile-nav-open', 'is-menu-switching');
    header.querySelectorAll('.nav-group').forEach((group) => group.classList.remove('is-open'));
    header.querySelector('.mobile-nav-toggle')?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('mega-menu-open');
  });

  const syncVideoButton = () => {
    const playing = media && !media.paused;
    videoToggle?.classList.toggle('is-playing', playing);
    videoToggle?.setAttribute('aria-label', playing ? 'Pause brand film' : 'Play brand film');
  };
  const syncVideo = () => {
    if (!media) return;
    if (document.hidden || !videoVisible || userPaused || (!userStarted && (reduced.matches || !finePointer.matches || !wideScreen.matches))) {
      media.pause();
    } else {
      media.play().catch(syncVideoButton);
    }
  };
  if (media && videoToggle) {
    new IntersectionObserver(([entry]) => {
      videoVisible = entry.isIntersecting;
      syncVideo();
    }, { threshold: .2 }).observe(media);
    media.addEventListener('play', syncVideoButton);
    media.addEventListener('pause', syncVideoButton);
    media.addEventListener('error', () => {
      media.pause();
      videoToggle.setAttribute('aria-label', 'Brand film unavailable');
      videoToggle.disabled = true;
    });
    videoToggle.addEventListener('click', () => {
      if (media.paused) {
        userPaused = false;
        userStarted = true;
        media.play().catch(syncVideoButton);
      } else {
        userPaused = true;
        media.pause();
      }
    });
  }
  document.addEventListener('visibilitychange', syncVideo);

  // All content remains visible and all links work if the animation bundle fails.
  if (!motion?.springValue || !motion?.animate) return;
  const { animate, springValue, styleEffect, inView, scroll } = motion;

  function mountMotion() {
    if (reduced.matches) return;
    cleanups.push(inView('[data-fluid-reveal]', (element) => {
      const animation = animate(element, { opacity: [0, 1], y: [25, 0] }, { type: 'spring', stiffness: 100, damping: 23, mass: 1 });
      activeAnimations.add(animation);
      animation.then(() => activeAnimations.delete(animation));
    }, { amount: .12 }));

    // Deform the organic airflow with composite-only transforms, not path repainting.
    const organic = document.querySelector('.liquid-organic-lines');
    const art = document.querySelector('.liquid-hero-art');
    const progress = springValue(0, { stiffness: 60, damping: 22 });
    cleanups.push(scroll((value) => progress.set(value), { target: document.querySelector('.liquid-hero'), offset: ['start start', 'end start'] }));
    cleanups.push(progress.on('change', (value) => {
      if (organic) {
        organic.style.transformOrigin = '380px 380px';
        organic.style.transform = `rotate(${value * 29}deg) scale(${1 + value * .2}, ${1 - value * .15}) skewX(${value * 9}deg)`;
      }
      if (art) art.style.transform = `translate3d(0, ${value * 65}px, 0)`;
    }));
    cleanups.push(() => { progress.destroy(); if (organic) organic.style.transform = ''; if (art) art.style.transform = ''; });
  }

  function mountPointer() {
    if (reduced.matches || !finePointer.matches || !wideScreen.matches) return;
    const cursor = document.querySelector('.liquid-cursor');
    const springs = [];
    const makeSpring = (initial, config) => {
      const value = springValue(initial, config);
      springs.push(value);
      return value;
    };
    const windSpring = { stiffness: 150, damping: 25, mass: 1 };
    const cursorX = makeSpring(innerWidth / 2, { stiffness: 650, damping: 38 });
    const cursorY = makeSpring(innerHeight / 2, { stiffness: 650, damping: 38 });
    const cursorScale = makeSpring(1, { stiffness: 240, damping: 24 });
    cleanups.push(styleEffect(cursor, { x: cursorX, y: cursorY, scale: cursorScale }));

    const magnets = [...document.querySelectorAll('[data-magnetic], .site-nav > .nav-group > a, .search-button')].map((element) => {
      const x = makeSpring(0, windSpring);
      const y = makeSpring(0, windSpring);
      cleanups.push(styleEffect(element, { x, y }));
      return { element, x, y, rect: null, active: false };
    });
    const cards = [...document.querySelectorAll('.liquid-card')].map((element) => ({ element, rect: null }));
    let geometryDirty = true;
    let pointerFrame = 0;
    let currentX = innerWidth / 2;
    let currentY = innerHeight / 2;
    let pointerTarget = null;
    let started = false;
    let disposed = false;

    function updatePointer() {
      pointerFrame = 0;
      if (disposed || document.hidden) return;
      pointerTarget = document.elementFromPoint(currentX, currentY);
      // Read all geometry before writing styles. Cache until scrolling/resizing.
      if (geometryDirty) {
        magnets.forEach((item) => { item.rect = item.element.getBoundingClientRect(); });
        cards.forEach((item) => { item.rect = item.element.getBoundingClientRect(); });
        geometryDirty = false;
      }
      let snapX = currentX;
      let snapY = currentY;
      const clickable = pointerTarget?.closest('a, button, input, select, textarea, summary');
      cursorScale.set(clickable ? 3 : 1);
      cursor.style.backgroundColor = clickable ? 'rgb(179 239 208 / .18)' : '#b3efd0';
      cursor.style.outline = clickable ? '1px solid rgb(179 239 208 / .4)' : 'none';
      magnets.forEach((item) => {
        const rect = item.rect;
        const near = currentX > rect.left - 22 && currentX < rect.right + 22 && currentY > rect.top - 16 && currentY < rect.bottom + 16;
        if (near) {
          const dx = currentX - rect.left - rect.width / 2;
          const dy = currentY - rect.top - rect.height / 2;
          item.x.set(Math.max(-6, Math.min(6, dx * .12)));
          item.y.set(Math.max(-5, Math.min(5, dy * .15)));
          item.active = true;
          if (item.element.contains(pointerTarget)) { snapX -= dx * .12; snapY -= dy * .12; }
        } else if (item.active) {
          item.x.set(0); item.y.set(0); item.active = false;
        }
      });
      cursorX.set(snapX);
      cursorY.set(snapY);
      cards.forEach(({ element, rect }) => {
        const near = currentX > rect.left - 90 && currentX < rect.right + 90 && currentY > rect.top - 90 && currentY < rect.bottom + 90;
        if (near) {
          element.style.setProperty('--spot-x', `${currentX - rect.left}px`);
          element.style.setProperty('--spot-y', `${currentY - rect.top}px`);
        }
        element.style.setProperty('--spot-opacity', near ? '1' : '0');
      });
    }
    const queuePointer = () => { if (!pointerFrame) pointerFrame = requestAnimationFrame(updatePointer); };
    const movePointer = (event) => {
      if (event.pointerType !== 'mouse') { hidePointer(); return; }
      currentX = event.clientX;
      currentY = event.clientY;
      pointerTarget = event.target;
      if (!started) {
        cursorX.jump(currentX); cursorY.jump(currentY);
        started = true;
      }
      document.body.classList.add('has-fluid-pointer');
      cursor.style.opacity = '1';
      queuePointer();
    };
    const hidePointer = () => {
      cursor.style.opacity = '0';
      document.body.classList.remove('has-fluid-pointer');
      magnets.forEach(({ x, y }) => { x.set(0); y.set(0); });
      cards.forEach(({ element }) => element.style.setProperty('--spot-opacity', '0'));
    };
    const exitPointer = (event) => { if (!event.relatedTarget) hidePointer(); };
    const invalidateGeometry = () => { geometryDirty = true; if (started) queuePointer(); };
    const visibility = () => {
      document.body.classList.toggle('fluid-suspended', document.hidden);
      if (document.hidden) hidePointer();
    };
    document.addEventListener('pointermove', movePointer, { passive: true });
    document.addEventListener('pointerout', exitPointer, { passive: true });
    window.addEventListener('blur', hidePointer);
    window.addEventListener('scroll', invalidateGeometry, { passive: true });
    window.addEventListener('resize', invalidateGeometry, { passive: true });
    document.addEventListener('visibilitychange', visibility);

    const rippleCleanups = [];
    document.querySelectorAll('.liquid-button').forEach((button) => {
      const ripple = button.querySelector('.liquid-ripple');
      if (!ripple) return;
      let animation;
      const rippleIn = (event) => {
        const rect = button.getBoundingClientRect();
        ripple.style.left = `${event.clientX - rect.left}px`;
        ripple.style.top = `${event.clientY - rect.top}px`;
        animation?.stop();
        animation = animate(ripple, { opacity: [.65, 0], scale: [.15, 3] }, { duration: .85, ease: 'easeOut' });
      };
      button.addEventListener('pointerenter', rippleIn);
      rippleCleanups.push(() => { button.removeEventListener('pointerenter', rippleIn); animation?.stop(); });
    });
    cleanups.push(() => {
      disposed = true;
      cancelAnimationFrame(pointerFrame);
      hidePointer();
      document.removeEventListener('pointermove', movePointer);
      document.removeEventListener('pointerout', exitPointer);
      window.removeEventListener('blur', hidePointer);
      window.removeEventListener('scroll', invalidateGeometry);
      window.removeEventListener('resize', invalidateGeometry);
      document.removeEventListener('visibilitychange', visibility);
      rippleCleanups.forEach((cleanup) => cleanup());
      springs.forEach((value) => value.destroy());
      magnets.forEach(({ element }) => { element.style.transform = ''; });
    });
  }

  const resetMotion = () => {
    cleanups.splice(0).forEach((cleanup) => cleanup());
    activeAnimations.forEach((animation) => animation.stop());
    activeAnimations.clear();
    document.querySelectorAll('[data-fluid-reveal]').forEach((element) => {
      element.style.opacity = ''; element.style.transform = '';
    });
    mountMotion();
    mountPointer();
    syncVideo();
  };
  reduced.addEventListener('change', resetMotion);
  finePointer.addEventListener('change', resetMotion);
  wideScreen.addEventListener('change', resetMotion);
  window.addEventListener('pagehide', () => cleanups.splice(0).forEach((cleanup) => cleanup()));
  window.addEventListener('pageshow', (event) => { if (event.persisted) resetMotion(); });
  resetMotion();
})();
