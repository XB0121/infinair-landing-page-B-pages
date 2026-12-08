(() => {
  const header = document.querySelector('.site-header');
  const dialog = document.querySelector('[data-infinair-dialog]');
  const openButtons = document.querySelectorAll('[data-infinair-open-dialog]');
  const closeButtons = document.querySelectorAll('[data-infinair-close-dialog]');
  const form = document.querySelector('[data-infinair-enquiry]');
  const toast = document.querySelector('[data-infinair-toast]');
  let toastTimer;

  const setDialog = (isOpen) => {
    if (!dialog) return;
    dialog.classList.toggle('is-open', isOpen);
    dialog.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('dialog-active', isOpen);
    if (isOpen) dialog.querySelector('input')?.focus();
  };

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
  };

  openButtons.forEach((button) => button.addEventListener('click', () => setDialog(true)));
  closeButtons.forEach((button) => button.addEventListener('click', () => setDialog(false)));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setDialog(false); });
  window.addEventListener('scroll', () => header?.classList.toggle('is-scrolled', window.scrollY > 16), { passive: true });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    setDialog(false);
    showToast(document.documentElement.lang.startsWith('en') ? 'Enquiry saved for CRM connection.' : '咨询信息已记录，待接入邮箱或 CRM。');
  });

  const heroVideo = document.querySelector('[data-hero-video]');
  if (heroVideo) {
    const reduceHeroMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const playVideo = () => {
      if (document.hidden || reduceHeroMotion.matches) return;
      heroVideo.play().catch(() => {});
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) heroVideo.pause();
      else playVideo();
    });
    reduceHeroMotion.addEventListener?.('change', () => {
      if (reduceHeroMotion.matches) heroVideo.pause();
      else playVideo();
    });
    playVideo();
  }

  const navGroups = [...document.querySelectorAll('.nav-group')];
  const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
  const touchNavigation = window.matchMedia('(hover: none), (pointer: coarse)');
  const compactNavigation = window.matchMedia('(max-width: 760px)');
  let megaCloseTimer;
  let megaSwitchTimer;
  let megaClosingTimer;
  let currentMenuExitDuration = 250;
  let currentMenuSwitchGap = 0;
  let currentMenuEnterDuration = 350;

  // Keep the full reveal cadence compact, like Tesla's navigation: a small
  // menu can use the chosen rhythm, while a six-item menu must not make the
  // final item arrive noticeably late.
  const setAdaptiveMenuStagger = (group) => {
    const dropdown = group.querySelector('.nav-dropdown');
    const itemCount = dropdown?.querySelectorAll('a').length ?? 0;
    const rootStagger = Number.parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-item-stagger'), 10) || 170;
    const adaptiveStagger = itemCount <= 3
      ? rootStagger
      : Math.min(rootStagger, Math.max(70, Math.round(500 / (itemCount - 1))));

    dropdown?.style.setProperty('--nav-item-stagger', `${adaptiveStagger}ms`);
  };

  const updateMegaHeight = (group) => {
    const dropdown = group?.querySelector('.nav-dropdown');
    if (!dropdown) return;
    const headerHeight = 86;
    const requiredHeight = Math.max(456, headerHeight + Math.ceil(dropdown.scrollHeight));
    document.documentElement.style.setProperty('--nav-mega-height', `${requiredHeight}px`);
  };

  const closeMega = () => {
    window.clearTimeout(megaCloseTimer);
    window.clearTimeout(megaSwitchTimer);
    window.clearTimeout(megaClosingTimer);
    header?.classList.add('is-menu-closing');
    navGroups.forEach((group) => {
      group.classList.remove('is-open');
    });
    // Do not wait for the panel animation before clearing the page blur: it
    // must disappear with the menu, otherwise the underlying page looks like
    // it is briefly "covered" after the white panel has gone.
    document.body.classList.remove('mega-menu-open');
    header?.classList.remove('is-mega-open', 'is-menu-switching');
    megaClosingTimer = window.setTimeout(() => header?.classList.remove('is-menu-closing'), 560);
  };

  const closeMobileNav = () => {
    header?.classList.remove('is-mobile-nav-open');
    navGroups.forEach((group) => group.classList.remove('is-open'));
    mobileNavToggle?.setAttribute('aria-expanded', 'false');
  };

  const searchToggle = document.querySelector('[data-search-toggle]');
  const searchForm = document.querySelector('.site-search-form');
  const searchInput = searchForm?.querySelector('input[name="s"]');
  const setSearchOpen = (isOpen) => {
    if (!searchForm) return;
    const focusWasInside = searchForm.contains(document.activeElement);
    if (isOpen) {
      closeMega();
      closeMobileNav();
      if (searchInput && !searchInput.value.trim()) searchInput.value = '';
    }
    header?.classList.toggle('is-search-open', isOpen);
    searchForm.inert = !isOpen;
    searchForm.setAttribute('aria-hidden', String(!isOpen));
    searchToggle?.setAttribute('aria-expanded', String(isOpen));
    searchToggle?.setAttribute('aria-label', isOpen ? 'Submit search' : 'Open search');
    if (isOpen) searchInput?.focus();
    else if (focusWasInside) searchToggle?.focus();
  };

  searchToggle?.addEventListener('click', () => {
    if (!header?.classList.contains('is-search-open')) setSearchOpen(true);
    else if (searchInput?.value.trim()) searchForm?.requestSubmit();
  });
  document.querySelectorAll('.site-search-form, .site-search-results-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      const input = form.querySelector('input[name="s"]');
      if (input && !input.value.trim()) {
        event.preventDefault();
        input.value = '';
      }
    });
  });
  const searchFilterBar = document.querySelector('.site-search-filter-bar');
  if (searchFilterBar) {
    const filterLinks = [...searchFilterBar.querySelectorAll('[data-search-type]')];
    const resultGroups = [...document.querySelectorAll('[data-search-group]')];
    const filterStatus = document.querySelector('[data-search-filter-status]');
    const showSearchType = (type) => {
      const activeLink = filterLinks.find((link) => link.dataset.searchType === type);
      if (!activeLink) return;
      filterLinks.forEach((link) => {
        const active = link === activeLink;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      resultGroups.forEach((group) => {
        group.hidden = type !== 'all' && group.dataset.searchGroup !== type;
      });
      resultGroups.filter((group) => !group.hidden).forEach((group, index) => {
        group.classList.toggle('is-first-visible', index === 0);
      });
      if (filterStatus) filterStatus.hidden = Number(activeLink.dataset.searchCount) > 0;
    };
    searchFilterBar.addEventListener('click', (event) => {
      const link = event.target.closest('[data-search-type]');
      if (!link || !searchFilterBar.contains(link) || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showSearchType(link.dataset.searchType);
      window.history.pushState({ searchType: link.dataset.searchType }, '', link.href);
    });
    window.addEventListener('popstate', () => {
      const type = new URLSearchParams(window.location.search).get('content_type') || 'all';
      showSearchType(type);
    });
  }
  document.addEventListener('click', (event) => {
    if (header?.classList.contains('is-search-open') && !event.target.closest('.header-utilities')) setSearchOpen(false);
  });

  const openMega = (targetGroup) => {
    targetGroup.querySelectorAll('img[data-menu-src]').forEach((image) => {
      // Product thumbnails are hidden in the compact menu.
      if (compactNavigation.matches && image.closest('.nav-product-preview')) return;
      image.src = image.dataset.menuSrc;
      image.removeAttribute('data-menu-src');
    });
    window.clearTimeout(megaCloseTimer);
    window.clearTimeout(megaClosingTimer);
    setAdaptiveMenuStagger(targetGroup);
	updateMegaHeight(targetGroup);
    if (compactNavigation.matches) {
      navGroups.forEach((group) => group.classList.toggle('is-open', group === targetGroup));
      header?.classList.add('is-mobile-nav-open');
      return;
    }
    header?.classList.remove('is-menu-closing');
    const activeGroup = navGroups.find((group) => group.classList.contains('is-open'));
    const isSwitching = Boolean(activeGroup && activeGroup !== targetGroup);

    if (isSwitching) {
      header?.classList.add('is-menu-switching');
      window.clearTimeout(megaSwitchTimer);
      megaSwitchTimer = window.setTimeout(() => header?.classList.remove('is-menu-switching'), currentMenuExitDuration + currentMenuSwitchGap + currentMenuEnterDuration + 60);
    }

    navGroups.forEach((group) => {
      if (group !== targetGroup) {
        group.classList.remove('is-open');
      }
    });
    targetGroup.classList.add('is-open');
    header?.classList.add('is-mega-open');
    document.body.classList.add('mega-menu-open');
  };

  if ('ResizeObserver' in window) {
    const megaMenuResizeObserver = new ResizeObserver(() => {
      const activeGroup = navGroups.find((group) => group.classList.contains('is-open'));
      if (activeGroup) updateMegaHeight(activeGroup);
    });
    navGroups.forEach((group) => {
      const inner = group.querySelector('.nav-dropdown-inner');
      if (inner) megaMenuResizeObserver.observe(inner);
    });
  }

  window.addEventListener('resize', () => {
    const activeGroup = navGroups.find((group) => group.classList.contains('is-open'));
    if (activeGroup) updateMegaHeight(activeGroup);
  });

  navGroups.forEach((group) => {
    group.addEventListener('mouseenter', () => {
      if (header?.classList.contains('is-search-open')) return;
      if (!compactNavigation.matches) openMega(group);
    });
    group.addEventListener('focusin', () => {
      if (header?.classList.contains('is-search-open')) return;
      if (!touchNavigation.matches && !compactNavigation.matches) openMega(group);
    });
    group.querySelector(':scope > a')?.addEventListener('click', (event) => {
      // Some mobile browsers report a fine pointer even on a touch screen.
      // The compact layout is the authoritative signal: first tap opens the
      // group, and only a second tap follows the section link.
      if ((!touchNavigation.matches && !compactNavigation.matches) || group.classList.contains('is-open')) return;
      event.preventDefault();
      if (compactNavigation.matches) header?.classList.add('is-mobile-nav-open');
      openMega(group);
    });
  });

  mobileNavToggle?.addEventListener('click', () => {
    setSearchOpen(false);
    const willOpen = !header?.classList.contains('is-mobile-nav-open');
    if (willOpen) {
      header?.classList.add('is-mobile-nav-open');
      mobileNavToggle.setAttribute('aria-expanded', 'true');
    } else {
      closeMobileNav();
    }
  });

  document.addEventListener('click', (event) => {
    if (!touchNavigation.matches || !header?.classList.contains('is-mega-open')) return;
    if (!header.contains(event.target)) closeMega();
  });

  // Header and panel form one continuous hover region. Moving upward or to
  // either side keeps the panel open; only leaving beneath it closes it.
  header?.addEventListener('mouseenter', () => window.clearTimeout(megaCloseTimer));
  header?.addEventListener('mouseleave', (event) => {
    if (!header.classList.contains('is-mega-open')) return;
    if (event.clientY >= header.getBoundingClientRect().bottom - 1) {
      megaCloseTimer = window.setTimeout(closeMega, 90);
    }
  });

  const toggleCatalogSeries = (toggle, event) => {
    event.preventDefault();
    event.stopPropagation();
    const group = toggle.closest('.product-catalog-source-group');
    const isExpanded = group?.classList.toggle('is-expanded');
    toggle.setAttribute('aria-expanded', String(Boolean(isExpanded)));
  };
  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('.product-catalog-source-toggle');
    if (toggle) toggleCatalogSeries(toggle, event);
  });
  document.addEventListener('keydown', (event) => {
    const toggle = event.target.closest('.product-catalog-source-toggle');
    if (toggle && (event.key === 'Enter' || event.key === ' ')) toggleCatalogSeries(toggle, event);
  });

  const catalogMain = document.querySelector('main.product-catalog-source');
  if (catalogMain) {
    let pendingCatalogRequest;
    let catalogRequestId = 0;
    const loadCatalog = async (url, addHistory) => {
      pendingCatalogRequest?.abort();
      const controller = new AbortController();
      pendingCatalogRequest = controller;
      const requestId = ++catalogRequestId;
      catalogMain.querySelector('#catalog-results')?.classList.remove('is-catalog-fading-out');
      catalogMain.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(url, {
          credentials: 'same-origin',
          headers: { Accept: 'text/html' },
          signal: controller.signal,
        });
        if (!response.ok || new URL(response.url).origin !== location.origin) throw new Error('Catalog page unavailable');
        const nextPage = new DOMParser().parseFromString(await response.text(), 'text/html');
        const nextMain = nextPage.querySelector('main.product-catalog-source');
        const nextCrumbs = nextMain?.querySelector('.product-catalog-crumbs');
        const nextLayout = nextMain?.querySelector('.product-catalog-layout');
        if (!nextCrumbs || !nextLayout || requestId !== catalogRequestId) throw new Error('Invalid catalog page');
        const currentResults = catalogMain.querySelector('#catalog-results');
        const animateResults = currentResults && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (animateResults) {
          currentResults.classList.add('is-catalog-fading-out');
          await new Promise((resolve) => window.setTimeout(resolve, 180));
          if (requestId !== catalogRequestId) return;
        }
        catalogMain.querySelector('.product-catalog-crumbs').replaceWith(nextCrumbs);
        catalogMain.querySelector('.product-catalog-layout').replaceWith(nextLayout);
        if (animateResults) {
          const nextResults = catalogMain.querySelector('#catalog-results');
          if (nextResults) {
            const cards = nextResults.querySelectorAll('.product-catalog-card');
            const stagger = 125;
            cards.forEach((card, index) => {
              card.style.setProperty('--catalog-card-fade-delay', `${index * stagger}ms`);
            });
            nextResults.classList.add('is-catalog-fading-in');
            window.requestAnimationFrame(() => {
              nextResults.getBoundingClientRect();
              nextResults.classList.remove('is-catalog-fading-in');
            });
          }
        }
        document.title = nextPage.title;
        const canonical = document.head.querySelector('link[rel="canonical"]');
        const nextCanonical = nextPage.head.querySelector('link[rel="canonical"]');
        if (canonical && nextCanonical) canonical.href = nextCanonical.href;
        const description = document.head.querySelector('meta[name="description"]');
        const nextDescription = nextPage.head.querySelector('meta[name="description"]');
        if (description && nextDescription) description.content = nextDescription.content;
        if (addHistory) history.pushState({ catalog: true }, '', url);
      } catch (error) {
        if (error.name !== 'AbortError' && requestId === catalogRequestId) {
          if (addHistory) location.assign(url);
          else location.reload();
        }
      } finally {
        if (requestId === catalogRequestId) {
          catalogMain.removeAttribute('aria-busy');
          pendingCatalogRequest = undefined;
        }
      }
    };
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('.product-catalog-nav a[href], .catalog-certification-actions a[href]');
      if (!link || !catalogMain.contains(link) || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || !url.pathname.includes('/products/')) return;
      event.preventDefault();
      loadCatalog(url.href, true);
    });
    window.addEventListener('popstate', () => {
      if (location.pathname.includes('/products/')) loadCatalog(location.href, false);
    });
  }

  const detailMainImage = document.querySelector('[data-product-detail-main-image]');
  const detailThumbs = Array.from(document.querySelectorAll('[data-product-detail-thumb]'));
  const selectDetailImage = (thumb) => {
    if (!detailMainImage || !thumb) return;
    const source = thumb.getAttribute('data-image');
    const alt = thumb.getAttribute('data-alt');
    if (source) detailMainImage.setAttribute('src', source);
    if (alt) detailMainImage.setAttribute('alt', alt);
    detailThumbs.forEach((item) => {
      const selected = item === thumb;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
  };
  detailThumbs.forEach((thumb) => {
    const select = () => selectDetailImage(thumb);
    thumb.addEventListener('mouseenter', select);
    thumb.addEventListener('click', select);
  });
  document.querySelectorAll('[data-product-gallery-step]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!detailThumbs.length) return;
      const direction = Number(button.getAttribute('data-product-gallery-step')) || 1;
      const activeIndex = Math.max(0, detailThumbs.findIndex((thumb) => thumb.classList.contains('is-active')));
      selectDetailImage(detailThumbs[(activeIndex + direction + detailThumbs.length) % detailThumbs.length]);
    });
  });

  const detailNavLinks = Array.from(document.querySelectorAll('[data-product-detail-nav]'));
  const detailSections = Array.from(document.querySelectorAll('[data-product-detail-section]'));
  const detailNav = document.querySelector('.product-detail-tablist');
  let detailNavLockedUntil = 0;
  let pendingDetailSection = '';
  let detailNavFallbackTimer = 0;
  const setActiveDetailSection = (name) => {
    let newlyActiveLink = null;
    detailNavLinks.forEach((link) => {
      const selected = link.getAttribute('data-product-detail-nav') === name;
      if (selected && !link.classList.contains('is-active')) newlyActiveLink = link;
      link.classList.toggle('is-active', selected);
    });
    if (detailNav && newlyActiveLink) {
      const targetLeft = newlyActiveLink.offsetLeft - (detailNav.clientWidth - newlyActiveLink.offsetWidth) / 2;
      detailNav.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  };
  const finishDetailNavScroll = () => {
    if (!pendingDetailSection) return;
    window.clearTimeout(detailNavFallbackTimer);
    const requestedSection = pendingDetailSection;
    pendingDetailSection = '';
    detailNavLockedUntil = 0;
    setActiveDetailSection(requestedSection);
  };
  detailNavLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      pendingDetailSection = link.getAttribute('data-product-detail-nav');
      detailNavLockedUntil = Number.POSITIVE_INFINITY;
      window.clearTimeout(detailNavFallbackTimer);
      detailNavFallbackTimer = window.setTimeout(finishDetailNavScroll, 10000);
      setActiveDetailSection(pendingDetailSection);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  if (detailSections.length) {
    const updateActiveDetailSection = () => {
      if (pendingDetailSection) {
        window.clearTimeout(detailNavFallbackTimer);
        detailNavFallbackTimer = window.setTimeout(finishDetailNavScroll, 180);
        return;
      }
      if (Date.now() < detailNavLockedUntil) return;
      const activationLine = window.innerHeight * .32;
      let activeSection = detailSections[0];
      const isAtPageBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      if (isAtPageBottom) {
        activeSection = detailSections[detailSections.length - 1];
      } else {
        detailSections.forEach((section) => {
          if (section.getBoundingClientRect().top <= activationLine) activeSection = section;
        });
      }
      setActiveDetailSection(activeSection.getAttribute('data-product-detail-section'));
    };
    window.addEventListener('scroll', updateActiveDetailSection, { passive: true });
    updateActiveDetailSection();
  }

  const certificateLightbox = document.querySelector('[data-certificate-lightbox]');
  const certificateLightboxImage = certificateLightbox?.querySelector('[data-certificate-lightbox-image]');
  const certificateLightboxCaption = certificateLightbox?.querySelector('[data-certificate-lightbox-caption]');
  const certificateLightboxClose = certificateLightbox?.querySelector('[data-certificate-close]');
  let certificateTrigger = null;

  const closeCertificateLightbox = () => {
    if (!certificateLightbox || certificateLightbox.hidden) return;
    certificateLightbox.hidden = true;
    document.body.classList.remove('certificate-lightbox-open');
    if (certificateLightboxImage) certificateLightboxImage.src = '';
    certificateTrigger?.focus();
  };

  document.querySelectorAll('[data-certificate-preview]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!certificateLightbox || !certificateLightboxImage) return;
      window.getSelection()?.removeAllRanges();
      certificateTrigger = button;
      const label = button.getAttribute('data-certificate-label') || 'Certificate';
      certificateLightboxImage.src = button.getAttribute('data-certificate-preview') || '';
      certificateLightboxImage.alt = label;
      if (certificateLightboxCaption) certificateLightboxCaption.textContent = label;
      certificateLightbox.hidden = false;
      document.body.classList.add('certificate-lightbox-open');
      certificateLightboxClose?.focus();
    });
  });

  certificateLightboxClose?.addEventListener('click', closeCertificateLightbox);
  certificateLightbox?.addEventListener('click', (event) => {
    if (event.target === certificateLightbox) closeCertificateLightbox();
  });

  document.querySelector('[data-copy-product-url]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const productUrl = button.getAttribute('data-url');
    if (!productUrl) return;
    try {
      await navigator.clipboard.writeText(productUrl);
      button.textContent = '✓';
      window.setTimeout(() => { button.textContent = '↗'; }, 1200);
    } catch (error) {
      window.prompt('Copy product link', productUrl);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setSearchOpen(false);
      closeCertificateLightbox();
      closeMega();
    }
  });
})();
