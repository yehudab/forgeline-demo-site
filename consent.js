// Cookie consent + Google Consent Mode v2 (basic mode).
// Loaded synchronously in <head>, before anything from Google:
// 1. Every consent type defaults to "denied".
// 2. The Google tag container is loaded only after the visitor accepts
//    analytics, so nothing is sent to Google before that (and never after
//    "Reject all").
// 3. The choice is kept in localStorage for 6 months, then asked again.
// 4. "Cookie settings" (any [data-cookie-settings] button) reopens the banner;
//    withdrawing consent updates Consent Mode, disables GA and deletes _ga cookies.
(() => {
  const KEY = 'forgeline-consent';
  const VERSION = 1;
  const MAX_AGE = 182 * 24 * 60 * 60 * 1000; // about 6 months
  const GTM_ID = 'GTM-TTHCHSKB';
  const GA_ID = 'G-ZVKXDCW6DJ';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'denied',
  });

  const read = () => {
    try {
      const c = JSON.parse(localStorage.getItem(KEY));
      if (c && c.v === VERSION && typeof c.analytics === 'boolean' && Date.now() - c.at < MAX_AGE) return c;
    } catch { /* blocked storage or bad JSON: ask again */ }
    return null;
  };
  const save = (analytics) => {
    const c = { v: VERSION, analytics, at: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* the choice still applies to this page */ }
    return c;
  };

  let loaded = false;
  const loadTag = () => {
    if (loaded) return;
    loaded = true;
    gtag('js', new Date());
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    document.head.appendChild(s);
  };

  const deleteGaCookies = () => {
    const names = document.cookie.split(';').map((c) => c.split('=')[0].trim())
      .filter((n) => /^(_ga|_ga_.+|_gid|_gat.*)$/.test(n));
    const parts = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join('.')}`);
    for (const n of names) {
      for (const d of domains) document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
    }
  };

  const apply = (c) => {
    window[`ga-disable-${GA_ID}`] = !c.analytics;
    if (c.analytics) {
      gtag('consent', 'update', { analytics_storage: 'granted' });
      loadTag();
    } else {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      deleteGaCookies();
    }
  };

  let choice = read();
  if (choice) apply(choice);
  else window[`ga-disable-${GA_ID}`] = true;

  // ---------- Banner ----------
  const build = () => {
    const box = document.createElement('section');
    box.className = 'consent';
    box.id = 'cookie-consent';
    box.setAttribute('aria-labelledby', 'consent-title');
    box.hidden = true;
    box.innerHTML = `
      <h2 id="consent-title" class="consent-title" tabindex="-1">Cookies on this site</h2>
      <p class="consent-text">We use storage that is strictly necessary to remember your choice. With your consent, we also use Google Analytics cookies to count visits and see which pages are useful. You can change your mind at any time under “Cookie settings”. <a href="/privacy#cookies">Cookie details</a></p>
      <div class="consent-prefs" id="consent-prefs" hidden>
        <div class="consent-cat">
          <input type="checkbox" id="consent-necessary" checked disabled>
          <label for="consent-necessary"><strong>Necessary</strong> <span class="consent-always">Always on</span><span class="consent-desc">Remembers your cookie choice. No tracking.</span></label>
        </div>
        <div class="consent-cat">
          <input type="checkbox" id="consent-analytics">
          <label for="consent-analytics"><strong>Analytics</strong><span class="consent-desc">Google Analytics 4: anonymous visit counts and page views. Off unless you turn it on.</span></label>
        </div>
      </div>
      <div class="consent-actions">
        <button type="button" class="btn consent-btn" data-consent="accept">Accept all</button>
        <button type="button" class="btn consent-btn" data-consent="reject">Reject all</button>
        <button type="button" class="consent-link" data-consent="customize" aria-expanded="false" aria-controls="consent-prefs">Customize</button>
        <button type="button" class="btn consent-btn" data-consent="save" hidden>Save choices</button>
      </div>`;
    document.body.insertBefore(box, document.querySelector('.skip-link')?.nextSibling || document.body.firstChild);

    const prefs = box.querySelector('#consent-prefs');
    const analytics = box.querySelector('#consent-analytics');
    const customize = box.querySelector('[data-consent="customize"]');
    const saveBtn = box.querySelector('[data-consent="save"]');
    let returnFocus = null;

    const showPrefs = (open) => {
      prefs.hidden = !open;
      saveBtn.hidden = !open;
      customize.hidden = open;
      customize.setAttribute('aria-expanded', String(open));
    };
    // While the banner is open, keep focused page content scrolled clear of it.
    const pad = () => document.documentElement.style.setProperty('--obscured-bottom', box.hidden ? '' : `${box.offsetHeight + 72}px`);
    window.addEventListener('resize', () => { if (!box.hidden) pad(); });
    const open = (withFocus) => {
      analytics.checked = !!choice?.analytics;
      showPrefs(!!choice);
      box.hidden = false;
      pad();
      if (withFocus) {
        returnFocus = document.activeElement;
        box.querySelector('#consent-title').focus();
      }
    };
    const close = () => {
      box.hidden = true;
      pad();
      if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
      returnFocus = null;
    };
    const decide = (value) => { choice = save(value); apply(choice); close(); };

    box.addEventListener('click', (e) => {
      const action = e.target.closest('[data-consent]')?.dataset.consent;
      if (action === 'accept') decide(true);
      else if (action === 'reject') decide(false);
      else if (action === 'save') decide(analytics.checked);
      else if (action === 'customize') { showPrefs(true); pad(); analytics.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-cookie-settings]')) { e.preventDefault(); open(true); }
    });

    if (!choice) open(false);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
