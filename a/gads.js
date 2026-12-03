/* Suivi Google Ads (Consent Mode v2) + bandeau de consentement.
   Valeurs publiques : elles figurent aussi dans .env.example, à garder identiques. */
(function () {
  var GADS_ID = 'AW-18514632138';
  var GA4_ID = 'G-36VS5LR1B5';
  var DEMO_SEND_TO = 'AW-18514632138/15tfCJ_7sbwdEMq7u_xE';       /* conversion « Démo réservée » */
  var CONTACT_SEND_TO = 'AW-18514632138/cga8CPeGsrwdEMq7u_xE';    /* conversion « Formulaire de contact » */
  var KEY = 'mfv-consent';
  var PREVIEW = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var MONTHS6 = 182 * 24 * 3600 * 1000;   /* le choix est conservé 6 mois, puis le bandeau revient */
  function read() {
    try {
      var raw = localStorage.getItem(KEY), v = raw, t = 0;
      if (raw && raw.charAt(0) === '{') { var o = JSON.parse(raw); v = o.v; t = o.t || 0; }
      if (v !== 'granted' && v !== 'denied') return null;
      if (!t || Date.now() - t > MONTHS6) { localStorage.removeItem(KEY); return null; }
      return v;
    } catch (e) { return null; }
  }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {} }
  function state(v) {
    var s = v === 'granted' ? 'granted' : 'denied';
    return { ad_storage: s, ad_user_data: s, ad_personalization: s, analytics_storage: s };
  }
  function purge() {
    var host = location.hostname.split('.').slice(-2).join('.');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^(_gcl|_ga|_gac|FPAU|FPLC)/.test(n)) {
        [location.hostname, '.' + host, ''].forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  /* 1. Mode strict : rien n'est chargé tant que le visiteur n'a pas accepté. */
  gtag('consent', 'default', state('denied'));
  var loaded = false;
  function activate() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'update', state('granted'));
    gtag('js', new Date());
    gtag('config', GADS_ID);
    gtag('config', GA4_ID);
    if (!PREVIEW) {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GADS_ID;
      document.head.appendChild(s);
    }
  }
  if (read() === 'granted') activate();

  /* 2. Conversions : appelées après une réponse OK du serveur, seulement si le visiteur a accepté. */
  function convert(sendTo, form) {
    if (PREVIEW || !loaded) return;
    gtag('event', 'conversion', { send_to: sendTo });
    gtag('event', 'generate_lead', { form: form });
  }
  window.mfvTrackDemo = function () { convert(DEMO_SEND_TO, 'demo'); };           /* book.js et agent, après /api/book */
  window.mfvTrackContact = function () { convert(CONTACT_SEND_TO, 'contact'); };  /* contact.html, après /api/lead */

  /* Clic sur un téléphone ou un e-mail : événement GA4 seulement (pas de conversion Ads), si le visiteur a accepté. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"],a[href^="mailto:"]');
    if (a && loaded && !PREVIEW) {
      var isTel = a.getAttribute('href').indexOf('tel:') === 0;
      gtag('event', 'contact_click', { method: isTel ? 'tel' : 'mailto' });
      if (isTel) gtag('event', 'conversion', { 'send_to': 'AW-18514632138/FgQMCP_Gz8QdEMq7u_xE' });
    }
  });

  /* 3. Bandeau : « Accepter » et « Refuser » de même poids. */
  var css = document.createElement('style');
  css.textContent =
    '.ck{position:fixed;left:16px;bottom:16px;z-index:2147483000;width:min(440px,calc(100vw - 32px));background:#fff;color:#1d1d20;' +
    'border:1px solid rgba(0,0,0,.12);border-radius:14px;padding:20px 20px 18px;box-shadow:0 24px 60px -24px rgba(0,0,0,.3);' +
    'font:14.5px/1.55 G,Geist,system-ui,sans-serif}' +
    '.ck p{margin:0 0 16px;color:#55555c}.ck p a{color:#1d1d20;text-decoration:underline;text-underline-offset:3px}' +
    '.ck b{display:block;font-weight:500;color:#1d1d20;font-size:16px;margin-bottom:6px}' +
    '.ck div{display:flex;gap:10px}' +
    '.ck button{flex:1 1 0;font:inherit;font-weight:500;padding:12px 14px;border-radius:999px;cursor:pointer;background:#fff;color:#1d1d20;border:1px solid rgba(0,0,0,.35);transition:background .15s,color .15s}' +
    '.ck button:hover{background:#1d1d20;color:#fff}' +
    '.ck button:focus-visible{outline:2px solid #1d1d20;outline-offset:3px}';
  document.head.appendChild(css);

  var box = null;
  function close() { if (box) { box.remove(); box = null; } }
  function choose(v) {
    write(v);
    if (v === 'granted') activate();
    else { if (loaded) gtag('consent', 'update', state('denied')); purge(); }
    close();
  }
  function open() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'ck';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookies');
    box.innerHTML =
      '<p><b>Cookies de mesure et de publicité</b>Nous utilisons Google Analytics et Google Ads pour mesurer l’audience du site et l’efficacité de nos annonces. ' +
      'Ces cookies ne sont déposés qu’avec votre accord. <a href="/confidentialite#cookies">En savoir plus</a></p>' +
      '<div><button type="button" data-v="denied">Refuser</button><button type="button" data-v="granted">Accepter</button></div>';
    box.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) choose(b.dataset.v); });
    document.body.appendChild(box);
  }

  /* Le bandeau s'affiche dès que <body> existe, sans attendre la fin du chargement des scripts de la page. */
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-gads-manage]')) { e.preventDefault(); open(); }
  });
  function init() { if (!read()) open(); }
  if (document.body) init();
  else {
    var mo = new MutationObserver(function () { if (document.body) { mo.disconnect(); init(); } });
    mo.observe(document.documentElement, { childList: true });
  }
})();
