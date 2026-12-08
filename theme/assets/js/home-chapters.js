/* Native scrolling: one pinned company chapter, a film expansion and reading cues. */
(() => {
  'use strict';
  const root = document.querySelector('.liquid-chapters');
  const boundary = document.querySelector('#home-content-boundary');
  if (!root || !boundary) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const story = document.querySelector('.chapter-story');
  const photo = document.querySelector('[data-chapter-photo]');
  const film = document.querySelector('[data-chapter-film]');
  const filmSection = document.querySelector('.chapter-film');
  const steps = [...document.querySelectorAll('[data-chapter-step]')];
  const cleanups = [];
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const easeOut = (value) => 1 - Math.pow(1 - clamp(value), 3);
  let boundaryTop = 0;
  let frame = 0;

  function updateSurface() {
    frame = 0;
    document.body.classList.toggle('is-in-chapters', scrollY + innerHeight * .4 >= boundaryTop);
  }
  function queueSurface() {
    if (!frame) frame = requestAnimationFrame(updateSurface);
  }
  function measureBoundary() {
    boundaryTop = boundary.getBoundingClientRect().top + scrollY;
    queueSurface();
  }

  function reset() {
    cleanups.splice(0).forEach((cleanup) => cleanup());
    story?.classList.remove('has-chapter-motion');
    if (photo) photo.style.transform = '';
    if (film) { film.style.transform = ''; film.style.opacity = ''; }
    steps.forEach((step) => step.classList.remove('is-current'));
    measureBoundary();
    if (!window.Motion?.scroll || reduced.matches) return;

    story?.classList.add('has-chapter-motion');
    measureBoundary();
    const { scroll } = window.Motion;
    if (story && photo) {
      cleanups.push(scroll((progress) => {
        const p = easeOut(progress);
        const distance = compact.matches ? 8 : 18;
        photo.style.transform = `translate3d(0, ${(1 - p) * distance}px, 0) scale(${1.1 - p * .08})`;
      }, { target: story, offset: ['start 90%', 'end 65%'] }));
    }
    if (filmSection && film) {
      cleanups.push(scroll((progress) => {
        const p = easeOut(progress);
        film.style.transform = `scale(${.93 + p * .07})`;
        film.style.opacity = `${.82 + p * .18}`;
      }, { target: filmSection, offset: ['start 95%', 'start 20%'] }));
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('is-current', entry.isIntersecting));
    }, { rootMargin: '-20% 0px -18% 0px', threshold: .3 });
    steps.forEach((step) => observer.observe(step));
    cleanups.push(() => observer.disconnect());
  }

  addEventListener('scroll', queueSurface, { passive: true });
  addEventListener('resize', measureBoundary, { passive: true });
  reduced.addEventListener('change', reset);
  compact.addEventListener('change', reset);
  document.fonts?.ready.then(measureBoundary);
  addEventListener('pagehide', () => { cancelAnimationFrame(frame); frame = 0; cleanups.splice(0).forEach((cleanup) => cleanup()); });
  addEventListener('pageshow', (event) => { if (event.persisted) reset(); });
  reset();
})();
