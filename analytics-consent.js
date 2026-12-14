/* Optional Google Analytics for microsystems.services; no Google tag before consent. */
(function () {
  'use strict';
  if (location.hostname !== 'microsystems.services' && location.hostname !== 'www.microsystems.services') return;
  var id = 'G-J6NFFLSTRW', key = 'mss-analytics-choice-v1', loaded = false;
  var disableKey = 'ga-disable-' + id;
  window[disableKey] = true;
  function read() {
    try {
      var item = JSON.parse(localStorage.getItem(key) || 'null');
      if (item && (item.choice === 'accept' || item.choice === 'reject') && Date.now() < item.expires) return item.choice;
    } catch (_) {}
    return null;
  }
  function store(choice) {
    try { localStorage.setItem(key, JSON.stringify({choice:choice, expires:Date.now()+180*86400000})); } catch (_) {}
  }
  function clearCookies() {
    document.cookie.split(';').forEach(function (entry) {
      var name = entry.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) return;
      ['', location.hostname, 'microsystems.services', '.microsystems.services'].forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; path=/; Secure; SameSite=Lax' + (domain ? '; domain=' + domain : '');
      });
    });
  }
  function activate() {
    if (loaded) return;
    loaded = true;
    window[disableKey] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    var ref = '';
    try { if (document.referrer) ref = new URL(document.referrer).origin + '/'; } catch (_) {}
    window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:ref,cookie_expires:15552000,cookie_update:false});
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(tag);
  }
  var style = document.createElement('style');
  style.textContent = '#mss-cookie-panel{position:fixed;left:50%;transform:translateX(-50%);bottom:84px;width:min(560px,calc(100% - 24px));max-height:65vh;overflow:auto;box-sizing:border-box;background:#fff;color:#122238;border:1px solid #dce5ef;border-radius:14px;padding:18px;box-shadow:0 10px 40px #08142640;z-index:2147483000;font:14px/1.55 system-ui,sans-serif;text-align:left}#mss-cookie-panel[hidden]{display:none!important}#mss-cookie-panel h2{font:700 18px/1.3 system-ui,sans-serif;margin:0 0 8px;letter-spacing:normal;color:#122238}#mss-cookie-panel p{margin:0 0 12px;color:#35465a}#mss-cookie-panel a{color:#075b70;text-decoration:underline}#mss-cookie-panel .mss-cookie-actions{display:flex;gap:8px;flex-wrap:wrap}#mss-cookie-panel button{flex:1;min-width:130px;background:#fff;color:#102b4c;border:1px solid #102b4c;border-radius:8px;padding:10px 12px;font:600 14px system-ui,sans-serif;cursor:pointer}#mss-cookie-panel button:hover{background:#edf5f8}#mss-cookie-panel button:focus-visible,#mss-cookie-settings:focus-visible{outline:3px solid #0e9f9a;outline-offset:3px}#mss-cookie-settings{background:transparent;border:0;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;padding:6px;margin:5px auto;display:block}';
  document.head.appendChild(style);
  var panel = document.createElement('section');
  panel.id = 'mss-cookie-panel';
  panel.hidden = true;
  panel.setAttribute('role','region');
  panel.setAttribute('aria-labelledby','mss-cookie-heading');
  panel.innerHTML = '<h2 id="mss-cookie-heading">Analytics cookies</h2><p>With your permission, we use Google Analytics to measure page visits and scrolling. You can accept or reject optional analytics without affecting our services. See our <a href="/privacy.html">Privacy Policy</a>.</p><div class="mss-cookie-actions"><button type="button" data-choice="reject">Reject analytics</button><button type="button" data-choice="accept">Accept analytics</button></div>';
  document.body.appendChild(panel);
  var settings = document.createElement('button');
  settings.id = 'mss-cookie-settings';
  settings.type = 'button';
  settings.textContent = 'Cookie settings';
  settings.setAttribute('aria-controls',panel.id);
  settings.setAttribute('aria-expanded','false');
  (document.querySelector('footer') || document.body).appendChild(settings);
  function show(open, focus) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded',String(open));
    if (open && focus) panel.querySelector('button').focus();
  }
  settings.addEventListener('click',function () { show(panel.hidden,true); });
  panel.addEventListener('click',function (event) {
    var choice = event.target.getAttribute('data-choice');
    if (choice !== 'accept' && choice !== 'reject') return;
    store(choice);
    if (choice === 'accept') activate();
    else {
      window[disableKey] = true;
      clearCookies();
      if (loaded) { location.reload(); return; }
    }
    show(false,false);
    settings.focus();
  });
  window.addEventListener('storage',function (event) {
    if (event.key !== key && event.key !== null) return;
    if (read() === 'accept') { activate(); show(false,false); }
    else { window[disableKey] = true; clearCookies(); if (loaded) location.reload(); else show(!read(),false); }
  });
  var choice = read();
  if (choice === 'accept') activate();
  else { clearCookies(); if (!choice) show(true,false); }
})();
