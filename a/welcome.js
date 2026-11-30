/* Questionnaire d'accueil : « D'abord, apprenons à vous connaître ». Quatre questions, sans donnée personnelle :
   besoin, secteur, situation, délai. À la fin, le site propose la page du service correspondant et pré-remplit le formulaire de contact.
   Les réponses restent sur l'appareil du visiteur (elles ne sont envoyées que s'il écrit lui-même à l'équipe).
   Affiché une seule fois par visiteur, après le choix des cookies. Pour le revoir en démonstration : ajouter ?bienvenue=1 à l'adresse. */
(function () {
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  var KEY = 'mfv-bienvenue', PROFIL = 'mfv-profil', force = /[?&]bienvenue=1/.test(location.search);
  try { if (!force && localStorage.getItem(KEY)) return; } catch (e) {}

  var BESOINS = [
    ['Un site web', 'Vitrines, e-commerce, refontes', '/service-sites-web'],
    ['Un logiciel sur mesure', 'SaaS, CRM, outils métier', '/service-logiciels'],
    ['Une application', 'Toutes plateformes', '/service-applications'],
    ['Un agent IA', 'Automatiser vos tâches', '/service-agents-ia'],
    ['Être mieux trouvé sur Google', 'SEO et visibilité IA', '/service-referencement'],
    ['Du contenu IA', 'Images et vidéos', '/service-contenu-ia']
  ];
  var SECTEURS = [
    ['Hôtellerie et hébergement', '/hotels', 'Solutions pour les hôtels'],
    ['Immobilier', '/immobilier', 'Solutions pour l’immobilier'],
    ['Restauration', '/restauration', 'Solutions pour la restauration'],
    ['Commerce et boutique', '/boutiques', 'Solutions pour les boutiques'],
    ['Entreprise de services', '/entreprises', 'Solutions pour les entreprises'],
    ['Startup', '/startups', 'Solutions pour les startups'],
    ['Autre', '', '']
  ];
  var SITUATIONS = ['Je pars de zéro', 'J’ai déjà un site ou un outil, à améliorer', 'Je veux tout refaire', 'Je me renseigne d’abord'];
  var DELAIS = ['Dès que possible', 'Dans les 1 à 3 prochains mois', 'Plus tard, je prépare'];
  var ETAPES = [
    { t: 'D’abord, apprenons à vous connaître.', p: 'De quoi avez-vous besoin ?', o: BESOINS.map(function (b) { return [b[0], b[1]]; }) },
    { t: 'Dans quel secteur travaillez-vous ?', o: SECTEURS.map(function (s) { return [s[0]]; }), last: true },
    { t: 'Où en êtes-vous ?', o: SITUATIONS.map(function (s) { return [s]; }) },
    { t: 'Pour quand ?', o: DELAIS.map(function (s) { return [s]; }) }
  ];

  var css = '' +
    '#mfvBienvenue{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,8,10,.6);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .4s,visibility .4s;font-family:G,system-ui,sans-serif;color:#1f1f22}' +
    '#mfvBienvenue.on{opacity:1;visibility:visible}' +
    '#mfvBienvenue *{box-sizing:border-box;margin:0}' +
    '#mfvBienvenue .bx{position:relative;width:min(580px,100%);background:#f2f2f0;border:1px solid rgba(0,0,0,.14);padding:34px 34px 24px;transform:translateY(14px);transition:transform .5s cubic-bezier(.2,.7,.2,1)}' +
    '#mfvBienvenue.on .bx{transform:none}' +
    '#mfvBienvenue .cr{position:absolute;width:20px;height:20px;border:solid #fff;opacity:.8}' +
    '#mfvBienvenue .cr.a{left:-8px;top:-8px;border-width:1px 0 0 1px}#mfvBienvenue .cr.b{right:-8px;top:-8px;border-width:1px 1px 0 0}' +
    '#mfvBienvenue .cr.c{left:-8px;bottom:-8px;border-width:0 0 1px 1px}#mfvBienvenue .cr.d{right:-8px;bottom:-8px;border-width:0 1px 1px 0}' +
    '#mfvBienvenue .k{display:block;font:400 11px GM,ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#6a6a72;margin-bottom:12px}' +
    '#mfvBienvenue .pg{display:flex;gap:6px;margin-bottom:22px}#mfvBienvenue .pg i{flex:1;height:2px;background:rgba(0,0,0,.14);transition:background .3s}#mfvBienvenue .pg i.on{background:#1f1f22}' +
    '#mfvBienvenue h2{font:500 clamp(26px,4.2vw,36px)/1.06 G,system-ui,sans-serif;letter-spacing:-.04em;margin-bottom:10px;text-align:left;color:#1f1f22}' +
    '#mfvBienvenue p{font-size:15.5px;line-height:1.55;color:#55555c;margin-bottom:22px}' +
    '#mfvBienvenue .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#mfvBienvenue .gr.one{grid-template-columns:1fr}' +
    '#mfvBienvenue .gr button{display:block;width:100%;text-align:left;font:inherit;background:none;border:1px solid rgba(0,0,0,.18);padding:14px 16px;color:#1f1f22;cursor:pointer;transition:border-color .2s,background .2s}' +
    '#mfvBienvenue .gr button:hover,#mfvBienvenue .gr button:focus-visible{border-color:#1f1f22;background:#fff;outline:none}' +
    '#mfvBienvenue .gr button.sel{border-color:#1f1f22;background:#fff}' +
    '#mfvBienvenue .gr b{display:block;font-weight:500;font-size:16px;letter-spacing:-.01em}' +
    '#mfvBienvenue .gr span{display:block;margin-top:4px;font:400 10.5px GM,ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#6a6a72}' +
    '#mfvBienvenue .gr .full{grid-column:1/-1}' +
    '#mfvBienvenue .ft{display:flex;justify-content:space-between;align-items:center;margin-top:20px;gap:14px}' +
    '#mfvBienvenue .ft button{background:none;border:0;color:#55555c;font:400 11px GM,ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;padding:6px 0;text-decoration:underline;text-underline-offset:4px}' +
    '#mfvBienvenue .ft button:hover{color:#1f1f22}' +
    '#mfvBienvenue .x{position:absolute;right:14px;top:12px;background:none;border:0;color:#55555c;font-size:24px;line-height:1;cursor:pointer;padding:6px 10px}#mfvBienvenue .x:hover{color:#1f1f22}' +
    '#mfvBienvenue .rc{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:22px}#mfvBienvenue .rc span{border:1px solid rgba(0,0,0,.2);border-radius:99px;padding:5px 11px;font-size:13px;color:#3a3a40}' +
    '#mfvBienvenue .cta{display:flex;flex-direction:column;gap:10px}' +
    '#mfvBienvenue .cta a{display:block;text-align:center;text-decoration:none;border-radius:99px;padding:14px 18px;font-size:15px;font-weight:500;border:1px solid #1f1f22;color:#1f1f22;transition:background .2s,color .2s}' +
    '#mfvBienvenue .cta a.p{background:#1f1f22;color:#fff}#mfvBienvenue .cta a:hover{background:#1f1f22;color:#fff}#mfvBienvenue .cta a.p:hover{background:#000}' +
    '#mfvBienvenue .more{display:block;margin-top:16px;text-align:center;font-size:14px;color:#55555c;text-decoration:underline;text-underline-offset:4px}#mfvBienvenue .more:hover{color:#1f1f22}' +
    '@media(max-width:600px){#mfvBienvenue{align-items:flex-end;padding:0}#mfvBienvenue .bx{width:100%;max-height:calc(100vh - 20px);overflow-y:auto;padding:26px 20px 20px;border-width:1px 0 0}#mfvBienvenue .cr{display:none}#mfvBienvenue .gr{grid-template-columns:1fr}#mfvBienvenue .gr button{padding:12px 14px}}' +
    '@media(prefers-reduced-motion:reduce){#mfvBienvenue,#mfvBienvenue .bx{transition:none}}';

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'mfvBienvenue'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'mfvBvT');
    d.innerHTML = '<div class="bx"><span class="cr a"></span><span class="cr b"></span><span class="cr c"></span><span class="cr d"></span><button type="button" class="x" aria-label="Fermer">&times;</button><div id="mfvBvC"></div></div>';
    document.body.appendChild(d);
    var c = d.querySelector('#mfvBvC'), last = document.activeElement, rep = [], etape = 0;
    var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    function mem() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
    function save() {
      var p = { besoin: rep[0] || '', secteur: rep[1] || '', situation: rep[2] || '', delai: rep[3] || '' };
      try { localStorage.setItem(PROFIL, JSON.stringify(p)); } catch (e) {}
    }
    function close() { mem(); d.classList.remove('on'); document.removeEventListener('keydown', key); setTimeout(function () { d.remove(); }, 500); if (last && last.focus) last.focus({ preventScroll: true }); }
    function bar(n) { var h = '<div class="pg" aria-hidden="true">'; for (var i = 0; i < 4; i++) h += '<i' + (i <= n ? ' class="on"' : '') + '></i>'; return h + '</div>'; }
    function question(n) {
      var e = ETAPES[n], g = e.o.map(function (o, i) {
        var cls = (e.last && i === e.o.length - 1) ? ' class="full"' : '';
        return '<button type="button" data-i="' + i + '"' + cls + (rep[n] === o[0] ? ' ' : '') + '><b>' + esc(o[0]) + '</b>' + (o[1] ? '<span>' + esc(o[1]) + '</span>' : '') + '</button>';
      }).join('');
      var one = n >= 2 ? ' one' : '';
      c.innerHTML = '<span class="k">&lt; Bienvenue · ' + (n + 1) + ' / 4 &gt;</span>' + bar(n) + '<h2 id="mfvBvT">' + esc(e.t) + '</h2>' + (e.p ? '<p>' + esc(e.p) + '</p>' : '<p style="margin-bottom:18px"></p>') +
        '<div class="gr' + one + '">' + g + '</div><div class="ft">' + (n > 0 ? '<button type="button" class="back">← Retour</button>' : '<span></span>') + '<button type="button" class="later">Je regarde d’abord</button></div>';
      var f = c.querySelector('.gr button'); if (f) f.focus({ preventScroll: true });
    }
    function fin() {
      save();
      var b = BESOINS.filter(function (x) { return x[0] === rep[0]; })[0] || BESOINS[0];
      var s = SECTEURS.filter(function (x) { return x[0] === rep[1]; })[0];
      c.innerHTML = '<span class="k">&lt; Merci &gt;</span>' + bar(3) + '<h2 id="mfvBvT">C’est noté, merci.</h2><p>Voici la page qui correspond à votre besoin. Vous pouvez aussi en parler directement avec l’équipe : vos réponses seront déjà dans le formulaire.</p>' +
        '<div class="rc">' + rep.map(function (r) { return '<span>' + esc(r) + '</span>'; }).join('') + '</div>' +
        '<div class="cta"><a class="p" href="' + b[2] + '">Voir : ' + esc(b[0].toLowerCase()) + '</a><a href="/contact">En parler avec l’équipe</a><a href="/demo">Réserver un appel de 30 minutes</a></div>' +
        (s && s[1] ? '<a class="more" href="' + s[1] + '">' + esc(s[2]) + '</a>' : '') +
        '<div class="ft"><button type="button" class="back">← Modifier mes réponses</button><button type="button" class="later">Fermer</button></div>';
      var f = c.querySelector('.cta a'); if (f) f.focus({ preventScroll: true });
    }
    function key(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { var f = d.querySelectorAll('a,button'); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    }
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('.x') || e.target.closest('.later')) return close();
      var back = e.target.closest('.back');
      if (back) { etape = Math.max(0, Math.min(etape, 3)); if (!c.querySelector('.cta')) etape = Math.max(0, etape - 1); question(etape); return; }
      var ch = e.target.closest('.gr button');
      if (ch) { rep[etape] = ETAPES[etape].o[+ch.getAttribute('data-i')][0]; if (etape < 3) { etape++; question(etape); } else fin(); return; }
      if (e.target.closest('a')) { mem(); save(); }
    });
    document.addEventListener('keydown', key);
    question(0);
    requestAnimationFrame(function () { d.classList.add('on'); });
  }

  /* Attend que le visiteur ait répondu au bandeau de cookies (pour ne pas empiler deux fenêtres), puis s'affiche presque aussitôt */
  var tries = 0, shown = false;
  function wait() {
    if (shown) return;
    if (document.querySelector('.ck') && tries++ < 1200) return setTimeout(wait, 150);
    shown = true; setTimeout(build, document.querySelector('.ck') ? 0 : 250);
  }
  /* sans bandeau de cookies : la fenêtre arrive après une demi-seconde, sans attendre la fin du chargement de la page (vidéos, images) */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(wait, 500); }); else setTimeout(wait, 500);
})();
