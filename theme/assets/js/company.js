(() => {
  const video = document.querySelector('[data-company-video]');
  const toggle = document.querySelector('[data-company-video-toggle]');
  if (!video || !toggle) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let manuallyPaused = false;
  let bannerVisible = true;

  const updatePlayback = () => {
    const playing = !video.paused && !video.error;
    video.classList.toggle('is-playing', playing);
    toggle.textContent = playing ? 'Pause video' : 'Play video';
  };

  const playVideo = async () => {
    if (reducedMotion.matches || manuallyPaused || document.hidden || !bannerVisible) return;
    if (!video.getAttribute('src')) video.src = video.dataset.src;
    video.muted = true;
    try {
      await video.play();
      toggle.hidden = reducedMotion.matches;
    } catch {
      // Keep the static cover when autoplay is blocked or media cannot load.
      toggle.hidden = reducedMotion.matches || Boolean(video.error);
    }
    updatePlayback();
  };

  video.addEventListener('playing', updatePlayback);
  video.addEventListener('pause', updatePlayback);
  video.addEventListener('error', () => {
    video.classList.remove('is-playing');
    toggle.hidden = true;
  });
  toggle.addEventListener('click', () => {
    manuallyPaused = !video.paused;
    if (manuallyPaused) video.pause();
    else playVideo();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      toggle.hidden = true;
    } else playVideo();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    else playVideo();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      bannerVisible = entry.isIntersecting;
      if (bannerVisible) playVideo();
      else video.pause();
    }).observe(video.closest('.company-banner'));
  }
  playVideo();
})();
