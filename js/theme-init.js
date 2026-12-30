/* Apply a saved/system theme before styles are painted to avoid a light-to-dark flash. */
(() => {
  'use strict';
  const root = document.documentElement;
  let preference = 'system';
  try {
    const stored = localStorage.getItem('gitsirop-portfolio-theme');
    if (stored === 'light' || stored === 'dark' || stored === 'system') preference = stored;
  } catch (_error) {
    // Storage can be unavailable in private or restricted browser contexts.
  }
  const prefersDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = preference;
  root.dataset.color = preference === 'system' ? (prefersDark ? 'dark' : 'light') : preference;
})();
