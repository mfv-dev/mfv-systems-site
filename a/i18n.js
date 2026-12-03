/* Langue : mémorisation du choix, locale des dates, traduction des textes injectés par JavaScript.
   Aucune redirection automatique : seul un visiteur ayant choisi lui-même une langue est ramené sur l'accueil dans cette langue. */
(function () {
  var L = window.MFV_LANG || 'fr';
  var LOC = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES' };
  window.MFV_LOCALE = LOC[L] || 'fr-FR';
  try {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.lsw a[data-lang]');
      if (a) localStorage.setItem('mfv_lang', a.getAttribute('data-lang'));
    }, true);
    var pref = localStorage.getItem('mfv_lang');
    if (L === 'fr' && (pref === 'en' || pref === 'es') && location.pathname === '/' && !/[?&]lang=fr/.test(location.search)) {
      location.replace('/' + pref);
    }
  } catch (e) {}
  if (L === 'fr') return;
  var D = window.MFV_JS || {};
  var KEYS = Object.keys(D).sort(function (a, b) { return b.length - a.length; });
  var norm = function (t) { return t.replace(/\s+/g, ' ').trim(); };
  function tx(n) {
    if (n.nodeType === 3) {
      var k = norm(n.nodeValue);
      if (!k) return;
      if (D[k]) { if (n.nodeValue.indexOf(D[k]) < 0) n.nodeValue = n.nodeValue.replace(k, D[k]); return; }
      var v = n.nodeValue, ch = false;
      KEYS.forEach(function (x) { if (x.length > 12 && v.indexOf(x) >= 0) { v = v.replace(x, D[x]); ch = true; } });
      if (ch) n.nodeValue = v;
    } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName)) {
      if (n.tagName === 'A') {
        var h = n.getAttribute('href') || '';
        if (h.charAt(0) === '/' && !/^\/(a\/|api\/|assets|en(\/|$|#)|es(\/|$|#))/.test(h) && !/\.[a-z0-9]{2,4}([?#]|$)/i.test(h.split('#')[0])) n.setAttribute('href', '/' + L + (h === '/' ? '' : h));
      }
      ['aria-label', 'placeholder', 'title'].forEach(function (a) { var v = n.getAttribute(a); if (v && D[norm(v)]) n.setAttribute(a, D[norm(v)]); });
      for (var c = n.firstChild; c; c = c.nextSibling) tx(c);
    }
  }
  function run() {
    tx(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') tx(m.target);
        else m.addedNodes.forEach(tx);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) run(); else document.addEventListener('DOMContentLoaded', run);
})();
