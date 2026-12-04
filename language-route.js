/* Choose a language on the homepage; direct language URLs stay authoritative. */
(() => {
  const key = 'yupland.site.language.v1';
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested === 'ru' || requested === 'en') {
    try { localStorage.setItem(key, requested); } catch {}
  }
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;

  let language = requested === 'ru' || requested === 'en' ? requested : null;
  if (!language) {
    try { language = localStorage.getItem(key); } catch {}
  }
  if (language !== 'ru' && language !== 'en') {
    const browserLanguage = (navigator.languages?.[0] || navigator.language || '').toLowerCase();
    language = !browserLanguage || /^(ru|be)(-|$)/.test(browserLanguage) ? 'ru' : 'en';
  }
  if (language !== 'en') return;

  const destination = new URL('/en/', location.origin);
  destination.search = location.search;
  destination.searchParams.delete('lang');
  destination.hash = location.hash;
  location.replace(destination.href);
})();
