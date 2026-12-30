(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const STORAGE_KEY = 'gitsirop-portfolio-theme';
  const CONSENT_COOKIE = 'gitsirop_portfolio_consent';
  const validThemes = new Set(['light', 'dark', 'system']);
  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function readCookie(name) {
    return document.cookie.split('; ').some((part) => part.startsWith(`${name}=`));
  }

  function setCookie(name, value, days) {
    const maxAge = Math.max(0, Math.floor(days * 24 * 60 * 60));
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`;
  }

  function safeReadTheme() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return validThemes.has(stored) ? stored : 'system';
    } catch (_error) {
      return 'system';
    }
  }

  let themePreference = safeReadTheme();

  function effectiveTheme(preference = themePreference) {
    if (preference === 'system') return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
    return preference;
  }

  function applyTheme(preference, persist = true) {
    if (!validThemes.has(preference)) preference = 'system';
    themePreference = preference;
    const color = effectiveTheme(preference);
    root.dataset.theme = preference;
    root.dataset.color = color;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute('content', color === 'dark' ? '#202722' : (body.dataset.page === 'premium' ? '#424943' : body.dataset.page === 'mellow' ? '#f7f0f1' : '#f2f0eb'));
    }
    document.querySelectorAll('[data-theme-value]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.themeValue === preference));
    });
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, preference); } catch (_error) { /* private browsing can disable storage */ }
    }
  }

  applyTheme(themePreference, false);
  if (mediaQuery) {
    const onSystemThemeChange = () => {
      if (themePreference === 'system') applyTheme('system', false);
    };
    if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', onSystemThemeChange);
    else if (mediaQuery.addListener) mediaQuery.addListener(onSystemThemeChange);
  }

  document.querySelectorAll('[data-theme-value]').forEach((button) => {
    button.addEventListener('click', () => applyTheme(button.dataset.themeValue));
  });

  // Drawer: theme settings are the only desktop content; mobile also gets site navigation.
  const drawer = document.getElementById('theme-drawer');
  const trigger = document.getElementById('menu-trigger');
  const closeButton = document.getElementById('drawer-close');
  const backdrop = document.getElementById('menu-backdrop');
  let previousFocus = null;

  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    drawer.inert = true;
    backdrop.classList.remove('is-open');
    body.classList.remove('drawer-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    window.setTimeout(() => { if (backdrop) backdrop.hidden = true; }, 360);
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  }

  function openDrawer() {
    if (!drawer || !backdrop) return;
    previousFocus = document.activeElement;
    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
    drawer.classList.add('is-open');
    drawer.inert = false;
    drawer.setAttribute('aria-hidden', 'false');
    body.classList.add('drawer-open');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    const firstFocusable = drawer.querySelector('button, a[href]');
    if (firstFocusable) window.setTimeout(() => firstFocusable.focus(), 120);
  }

  if (trigger) trigger.addEventListener('click', () => drawer && drawer.classList.contains('is-open') ? closeDrawer() : openDrawer());
  if (closeButton) closeButton.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDrawer();
    if (event.key === 'Tab' && drawer && drawer.classList.contains('is-open')) {
      const focusables = [...drawer.querySelectorAll('a[href], button:not([disabled])')];
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  if (drawer) drawer.querySelectorAll('.drawer-nav a').forEach((link) => link.addEventListener('click', closeDrawer));

  // Essential consent record only; no analytics, advertising or tracking scripts are used.
  const cookieNote = document.getElementById('cookie-note');
  const cookieOk = document.getElementById('cookie-ok');
  if (cookieNote && !readCookie(CONSENT_COOKIE)) cookieNote.hidden = false;
  if (cookieOk) cookieOk.addEventListener('click', () => {
    setCookie(CONSENT_COOKIE, 'ok', 365);
    if (cookieNote) cookieNote.hidden = true;
  });

  // Reveal sections as they enter the viewport; reduced motion falls back to immediate visibility.
  const revealItems = [...document.querySelectorAll('[data-reveal]')];
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Preloader: fonts and critical images are already requested from <head>/<HTML>.
  const preloader = document.getElementById('preloader');
  const percent = document.getElementById('preloader-percent');
  if (preloader) {
    const started = performance.now();
    let progress = 0;
    const reduced = reduceMotion;
    const target = 96;
    const tick = window.setInterval(() => {
      progress = Math.min(target, progress + (progress < 55 ? 7 : progress < 82 ? 3 : 1));
      const bar = preloader.querySelector('.preloader__track span');
      if (bar) bar.style.width = `${progress}%`;
      if (percent) percent.textContent = String(progress).padStart(2, '0');
      if (progress >= target) window.clearInterval(tick);
    }, reduced ? 8 : 35);

    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => undefined) : Promise.resolve();
    const imagesReady = Promise.all([...document.images].filter((image) => image.loading !== 'lazy').map((image) => {
      if (image.complete) return Promise.resolve();
      return new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      });
    }));
    const timeout = new Promise((resolve) => window.setTimeout(resolve, reduced ? 250 : 1750));
    Promise.race([Promise.all([fontsReady, imagesReady]), timeout]).then(() => {
      const minDuration = reduced ? 160 : 620;
      const wait = Math.max(0, minDuration - (performance.now() - started));
      window.setTimeout(() => {
        window.clearInterval(tick);
        const bar = preloader.querySelector('.preloader__track span');
        if (bar) bar.style.width = '100%';
        if (percent) percent.textContent = '100';
        preloader.classList.add('is-done');
        window.setTimeout(() => preloader.remove(), reduced ? 30 : 620);
      }, wait);
    });
  }

  // Internal links with hashes are allowed to navigate normally, but close the mobile drawer first.
  document.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', closeDrawer));
})();
