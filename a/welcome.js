/* Pop-up d'accueil : « D'abord, apprenons à vous connaître ». Une question, sans donnée personnelle :
   le visiteur choisit son activité et le site l'envoie vers la page qui le concerne.
   Affiché une seule fois par visiteur (mémorisé sur son appareil), après le choix des cookies.
   Pour le revoir en démonstration : ajouter ?bienvenue=1 à l'adresse. */
(function () {
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  var KEY = 'mfv-bienvenue', force = /[?&]bienvenue=1/.test(location.search);
  try { if (!force && localStorage.getItem(KEY)) return; } catch (e) {}
  var CHOIX = [
    ['Hôtel', 'Réservation directe, gestion', '/hotels'],
    ['Agence immobilière', 'Prospection, mandats', '/immobilier'],
    ['Restaurant', 'Réservation, fichier clients', '/restauration'],
    ['Boutique', 'Vente en ligne, Google', '/boutiques'],
    ['Entreprise', 'Sites, CRM, logiciels', '/entreprises'],
    ['Startup', 'Lancer vite', '/startups']
  ];
  var css = '' +
    '#mfvBienvenue{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,8,10,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .4s,visibility .4s;font-family:G,system-ui,sans-serif;color:#fff}' +
    '#mfvBienvenue.on{opacity:1;visibility:visible}' +
    '#mfvBienvenue *{box-sizing:border-box;margin:0}' +
    '#mfvBienvenue .bx{position:relative;width:min(560px,100%);background:#17171a;border:1px solid rgba(255,255,255,.16);padding:34px 34px 26px;transform:translateY(14px);transition:transform .5s cubic-bezier(.2,.7,.2,1)}' +
    '#mfvBienvenue.on .bx{transform:none}' +
    '#mfvBienvenue .cr{position:absolute;width:20px;height:20px;border:solid #fff;opacity:.8}' +
    '#mfvBienvenue .cr.a{left:-8px;top:-8px;border-width:1px 0 0 1px}#mfvBienvenue .cr.b{right:-8px;top:-8px;border-width:1px 1px 0 0}' +
    '#mfvBienvenue .cr.c{left:-8px;bottom:-8px;border-width:0 0 1px 1px}#mfvBienvenue .cr.d{right:-8px;bottom:-8px;border-width:0 1px 1px 0}' +
    '#mfvBienvenue .k{display:block;font:400 11px GM,ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#a8a8b0;margin-bottom:16px}' +
    '#mfvBienvenue h2{font:500 clamp(28px,4.4vw,38px)/1.05 G,system-ui,sans-serif;letter-spacing:-.04em;margin-bottom:12px;text-align:left}' +
    '#mfvBienvenue p{font-size:15.5px;line-height:1.55;color:#b4b4bb;margin-bottom:24px}' +
    '#mfvBienvenue .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#mfvBienvenue .gr a{display:block;border:1px solid rgba(255,255,255,.16);padding:14px 16px;text-decoration:none;color:#fff;transition:border-color .2s,background .2s}' +
    '#mfvBienvenue .gr a:hover,#mfvBienvenue .gr a:focus-visible{border-color:rgba(255,255,255,.55);background:rgba(255,255,255,.05);outline:none}' +
    '#mfvBienvenue .gr b{display:block;font-weight:500;font-size:16px;letter-spacing:-.01em}' +
    '#mfvBienvenue .gr span{display:block;margin-top:4px;font:400 10.5px GM,ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#8C8C94}' +
    '#mfvBienvenue .ft{display:flex;justify-content:space-between;align-items:center;margin-top:22px}' +
    '#mfvBienvenue .ft button{background:none;border:0;color:#a8a8b0;font:400 11px GM,ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;padding:6px 0;text-decoration:underline;text-underline-offset:4px}' +
    '#mfvBienvenue .ft button:hover{color:#fff}' +
    '#mfvBienvenue .x{position:absolute;right:14px;top:12px;background:none;border:0;color:#a8a8b0;font-size:24px;line-height:1;cursor:pointer;padding:6px 10px}' +
    '#mfvBienvenue .x:hover{color:#fff}' +
    '@media(max-width:600px){#mfvBienvenue{align-items:flex-end;padding:0}#mfvBienvenue .bx{width:100%;max-height:calc(100vh - 20px);overflow-y:auto;padding:28px 20px 22px;border-width:1px 0 0}#mfvBienvenue .cr{display:none}#mfvBienvenue .gr{grid-template-columns:1fr}#mfvBienvenue .gr a{padding:12px 14px}}' +
    '@media(prefers-reduced-motion:reduce){#mfvBienvenue,#mfvBienvenue .bx{transition:none}}';

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'mfvBienvenue'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'mfvBvT');
    var g = CHOIX.map(function (c) { return '<a href="' + c[2] + '" data-c="' + c[0] + '"><b>' + c[0] + '</b><span>' + c[1] + '</span></a>'; }).join('');
    d.innerHTML = '<div class="bx"><span class="cr a"></span><span class="cr b"></span><span class="cr c"></span><span class="cr d"></span>' +
      '<button type="button" class="x" aria-label="Fermer">&times;</button>' +
      '<span class="k">&lt; Bienvenue &gt;</span><h2 id="mfvBvT">D’abord, apprenons à vous connaître.</h2>' +
      '<p>Vous êtes… ? Dites-nous votre activité, nous vous montrons directement ce qui vous concerne.</p>' +
      '<div class="gr">' + g + '</div>' +
      '<div class="ft"><button type="button" class="later">Je regarde d’abord</button></div></div>';
    document.body.appendChild(d);
    var last = document.activeElement;
    function mem() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
    function close() { mem(); d.classList.remove('on'); document.removeEventListener('keydown', key); setTimeout(function () { d.remove(); }, 500); if (last && last.focus) last.focus({ preventScroll: true }); }
    function key(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { var f = d.querySelectorAll('a,button'); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    }
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('.x') || e.target.closest('.later')) return close();
      if (e.target.closest('.gr a')) mem();
    });
    document.addEventListener('keydown', key);
    requestAnimationFrame(function () { d.classList.add('on'); var f = d.querySelector('.gr a'); if (f) f.focus({ preventScroll: true }); });
  }

  /* Attend que le visiteur ait répondu au bandeau de cookies, pour ne pas empiler deux fenêtres */
  var tries = 0;
  function wait() {
    if (document.querySelector('.ck') && tries++ < 240) return setTimeout(wait, 500);
    setTimeout(build, 1200);
  }
  if (document.readyState === 'complete') setTimeout(wait, 800); else window.addEventListener('load', function () { setTimeout(wait, 800); });
})();
