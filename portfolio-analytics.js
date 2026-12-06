/* Optional, consent-based portfolio traffic measurement. */
(() => {
  'use strict';
  const id = 'G-463EDMH7R7';
  const key = 'portfolio-analytics-consent-v1';
  const disable = 'ga-disable-' + id;
  let choice = null;
  try { choice = localStorage.getItem(key); } catch (_) {}
  const privacySignal = navigator.globalPrivacyControl === true;
  if (privacySignal) choice = 'no';
  window[disable] = choice !== 'yes';
  let loaded = false;
  function safeReferrer() {
    try {
      const u = new URL(document.referrer);
      return u.protocol === 'https:' || u.protocol === 'http:' ?
        (u.origin === location.origin ? u.origin + u.pathname : u.origin) : '';
    } catch (_) { return ''; }
  }
  function load() {
    if (loaded || privacySignal) return;
    loaded = true;
    window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    gtag('js', new Date());
    gtag('config', id, {allow_google_signals:false, allow_ad_personalization_signals:false,
      page_location: location.origin + location.pathname, page_referrer: safeReferrer()});
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(tag);
  }
  if (choice === 'yes') load();
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:1000;max-width:calc(100vw - 24px)';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
    :host{font:13px/1.45 system-ui,sans-serif;color:#e8f3ed}
    button{font:inherit;cursor:pointer;border:1px solid #49665c;background:#10251e;color:#e8f3ed;border-radius:6px;padding:7px 10px}
    button:focus-visible,a:focus-visible{outline:2px solid #69f5bd;outline-offset:3px}
    button:hover{border-color:#69f5bd} .panel{max-width:340px;background:#0c1917;border:1px solid #36574b;border-radius:9px;padding:13px;box-shadow:0 6px 24px #0005}
    p{margin:0 0 10px} a{color:#a1e8cd} .buttons{display:flex;gap:8px;flex-wrap:wrap} .settings{font-size:11px;opacity:.9}
    [hidden]{display:none!important}
  </style><section class="panel" aria-label="Analytics privacy settings" hidden>
    <p>This portfolio uses optional Google Analytics to understand page visits and engagement. Analytics cookies are used only if you allow them. No advertising personalization is enabled. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google privacy policy</a>.</p>
    <div class="buttons"><button type="button" class="yes">Allow analytics</button><button type="button" class="no">Decline</button></div>
  </section><button type="button" class="settings">Privacy settings</button>`;
  const panel = root.querySelector('.panel'), settings = root.querySelector('.settings');
  const yes = root.querySelector('.yes'), no = root.querySelector('.no');
  function show(open) { panel.hidden = !open; settings.hidden = open; }
  function save(value) {
    if (privacySignal) value = 'no';
    const wasLoaded = loaded;
    choice = value;
    try { localStorage.setItem(key, value); } catch (_) {}
    if (value === 'yes') load();
    else {
      window[disable] = true;
      if (window.gtag) window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (/^_ga(?:_|$)/.test(name)) {
          document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
          document.cookie = name + '=; Max-Age=0; path=/; domain=' + location.hostname + '; SameSite=Lax';
        }
      }
      if (wasLoaded) { location.reload(); return; }
    }
    show(false);
    settings.focus();
  }
  if (privacySignal) { yes.disabled = true; yes.textContent = 'Privacy signal active'; }
  yes.addEventListener('click', () => save('yes'));
  no.addEventListener('click', () => save('no'));
  settings.addEventListener('click', () => { show(true); no.focus(); });
  document.body.appendChild(host);
  show(choice === null);
})();
