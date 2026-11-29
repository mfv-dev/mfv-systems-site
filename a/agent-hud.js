/* Agent MFV : interface tête haute (HUD), branchée sur le vrai agent (/api/chat).
   Le fonctionnement et les réponses de l'agent ne changent pas : seule l'interface est nouvelle. */
(function () {
  if (document.getElementById('mfvLaunch')) return;
  var DEMO_URL = '/demo';           /* page de prise de rendez-vous */
  var API = '/api/chat';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = '' +
    '#mfvLaunch,#mfvAgent{--or:#C83602;--ln:rgba(255,255,255,.14);font-family:G,system-ui,sans-serif;-webkit-font-smoothing:antialiased}' +
    '#mfvLaunch *,#mfvAgent *{box-sizing:border-box;margin:0}' +
    '#mfvLaunch{position:fixed;right:32px;bottom:32px;width:76px;height:76px;border:0;padding:0;background:none;cursor:pointer;z-index:40;transition:opacity .25s,transform .25s}' +
    '#mfvLaunch.hide{opacity:0;pointer-events:none;transform:scale(.85)}' +
    '#mfvLaunch svg{width:100%;height:100%;overflow:visible}' +
    '#mfvLaunch .spin{transform-origin:38px 38px;animation:mfvRot 12s linear infinite}' +
    '#mfvLaunch .arc{transform-origin:38px 38px;animation:mfvRot 3.2s linear infinite}' +
    '#mfvLaunch:hover .core{fill:#2a2a2e}' +
    '#mfvLaunch .tip{position:absolute;right:88px;top:50%;transform:translateY(-50%);white-space:nowrap;font:400 10.5px GM,ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#cfcfd4;opacity:0;transition:opacity .3s;pointer-events:none}' +
    '#mfvLaunch:hover .tip,#mfvLaunch:focus-visible .tip{opacity:1}' +
    '@keyframes mfvRot{to{transform:rotate(360deg)}}' +
    '#mfvAgent{position:fixed;right:32px;bottom:32px;width:420px;height:620px;max-height:calc(100vh - 112px);z-index:39;pointer-events:none;color:#fff;text-align:left}' +
    '#mfvAgent .pn{position:absolute;inset:0;background:rgba(14,14,16,.94);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid var(--ln);display:flex;flex-direction:column;overflow:hidden;clip-path:inset(calc(100% - 76px) 0 0 calc(100% - 76px) round 38px);transition:clip-path .6s cubic-bezier(.7,0,.2,1),visibility 0s linear .6s;visibility:hidden}' +
    '#mfvAgent.on{pointer-events:auto}' +
    '#mfvAgent.on .pn{clip-path:inset(0 0 0 0 round 0px);visibility:visible;transition:clip-path .6s cubic-bezier(.7,0,.2,1),visibility 0s}' +
    '#mfvAgent .pn>*:not(.scan){opacity:0;transition:opacity .2s}#mfvAgent.on .pn>*:not(.scan){opacity:1;transition:opacity .35s .3s}' +
    '#mfvAgent .cr{position:absolute;width:22px;height:22px;border-color:#fff;border-style:solid;opacity:0;transition:all .55s cubic-bezier(.7,0,.2,1)}' +
    '#mfvAgent .cr.a{left:calc(100% - 76px);top:calc(100% - 76px);border-width:1px 0 0 1px}#mfvAgent .cr.b{right:0;top:calc(100% - 76px);border-width:1px 1px 0 0}' +
    '#mfvAgent .cr.c{left:calc(100% - 76px);bottom:0;border-width:0 0 1px 1px}#mfvAgent .cr.d{right:0;bottom:0;border-width:0 1px 1px 0}' +
    '#mfvAgent.on .cr{opacity:1}#mfvAgent.on .cr.a{left:-8px;top:-8px}#mfvAgent.on .cr.b{right:-8px;top:-8px}#mfvAgent.on .cr.c{left:-8px;bottom:-8px}#mfvAgent.on .cr.d{right:-8px;bottom:-8px}' +
    '#mfvAgent .scan{position:absolute;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);top:-2px;opacity:0;pointer-events:none}' +
    '#mfvAgent.on .scan{animation:mfvScan 1.1s .35s ease-out 1}' +
    '@keyframes mfvScan{0%{top:0;opacity:1}100%{top:100%;opacity:0}}' +
    '#mfvAgent .grid{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.03) 0 1px,transparent 1px 40px),repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 40px)}' +
    '#mfvAgent .hd{position:relative;padding:16px 18px 14px;border-bottom:1px solid var(--ln);flex:none}' +
    '#mfvAgent .hd .row{display:flex;justify-content:space-between;align-items:center}' +
    '#mfvAgent .hd .id{display:flex;align-items:center;gap:12px}' +
    '#mfvAgent .hd .id i{width:34px;height:34px;border:1px solid rgba(255,255,255,.4);display:grid;place-items:center;font:400 9px GM,ui-monospace,monospace;letter-spacing:1px;font-style:normal}' +
    '#mfvAgent .hd b{font:500 15px G,system-ui,sans-serif;display:block;color:#fff}' +
    '#mfvAgent .hd small{display:block;font:400 9.5px GM,ui-monospace,monospace;letter-spacing:.13em;text-transform:uppercase;color:#8d8d95;margin-top:3px}' +
    '#mfvAgent .hd .x{background:none;border:1px solid var(--ln);color:#cfcfd4;font:400 10px GM,ui-monospace,monospace;letter-spacing:.12em;padding:6px 9px;cursor:pointer}' +
    '#mfvAgent .hd .x:hover{border-color:rgba(255,255,255,.4);color:#fff}' +
    '#mfvAgent .hud{position:relative;height:118px;margin-top:12px;display:grid;grid-template-columns:1fr 118px 1fr;align-items:center;gap:10px}' +
    '#mfvAgent .hud .side{font:400 9px GM,ui-monospace,monospace;letter-spacing:.13em;color:#8d8d95;text-transform:uppercase}' +
    '#mfvAgent .hud .side i{display:block;height:1px;background:rgba(255,255,255,.22);margin-top:7px}' +
    '#mfvAgent .hud .side i:nth-of-type(2){width:72%}#mfvAgent .hud .side i:nth-of-type(3){width:86%}' +
    '#mfvAgent .hud .side.r{text-align:right}#mfvAgent .hud .side.r i{margin-left:auto}' +
    '#mfvAgent .hud .side em{display:block;font-style:normal;color:#cfcfd4;margin-top:10px}' +
    '#mfvAgent .hud svg{width:118px;height:118px}' +
    '#mfvAgent .hud .d1{transform-origin:59px 59px;animation:mfvRot 18s linear infinite}' +
    '#mfvAgent .hud .arc{transform-origin:59px 59px}' +
    '#mfvAgent.think .hud .arc{animation:mfvRot 1.1s linear infinite}' +
    '#mfvAgent .hud .mst{position:absolute;left:0;bottom:-2px;font:400 9px GM,ui-monospace,monospace;letter-spacing:.13em;color:#8d8d95}' +
    '#mfvAgent.think .hud .mst{color:var(--or)}' +
    '#mfvAgent.think .hud .side i{animation:mfvFl .5s steps(2) infinite}' +
    '@keyframes mfvFl{50%{opacity:.3}}' +
    '#mfvAgent .ms{position:relative;flex:1;min-height:0;overflow-y:auto;padding:18px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}' +
    '#mfvAgent .m{max-width:84%;padding:10px 13px;border-radius:3px;font-size:14px;line-height:1.5;animation:mfvIn .35s ease-out;word-wrap:break-word}' +
    '#mfvAgent .m.a{background:#202024;border:1px solid rgba(255,255,255,.08);border-left:2px solid rgba(255,255,255,.5);color:#e8e8ec}' +
    '#mfvAgent .m.u{align-self:flex-end;background:#fff;color:#111}' +
    '#mfvAgent .m .t{display:block;font:400 8.5px GM,ui-monospace,monospace;letter-spacing:.13em;color:#77777e;margin-bottom:5px;text-transform:uppercase}' +
    '#mfvAgent .m.cta{background:none;border:0;padding:0;max-width:100%}' +
    '#mfvAgent .m.cta a{display:inline-block;border:1px solid var(--or);color:var(--or);font:400 10.5px GM,ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;padding:10px 14px;text-decoration:none}' +
    '#mfvAgent .m.cta a:hover{background:var(--or);color:#fff}' +
    '@keyframes mfvIn{from{opacity:0;transform:translateY(6px)}}' +
    '#mfvAgent .sg{display:flex;flex-wrap:wrap;gap:6px;padding:0 18px 12px;position:relative;flex:none}' +
    '#mfvAgent .sg button,#mfvAgent .sg a{background:none;border:1px solid var(--ln);color:#cfcfd4;font:400 10px GM,ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;padding:7px 10px;cursor:pointer;text-decoration:none}' +
    '#mfvAgent .sg button:hover,#mfvAgent .sg a:hover{border-color:rgba(255,255,255,.4);color:#fff}' +
    '#mfvAgent form{position:relative;margin:0 18px 18px;border:1px solid var(--ln);display:flex;align-items:center;padding:0 0 0 12px;flex:none}' +
    '#mfvAgent form span{font:400 12px GM,ui-monospace,monospace;color:var(--or)}' +
    '#mfvAgent form input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font:400 12px GM,ui-monospace,monospace;letter-spacing:.06em;padding:13px 10px}' +
    '#mfvAgent form input::placeholder{color:#6d6d74;text-transform:uppercase}' +
    '#mfvAgent form button{background:none;border:0;border-left:1px solid var(--ln);color:var(--or);font:400 10px GM,ui-monospace,monospace;letter-spacing:.14em;padding:13px 14px;cursor:pointer}' +
    '#mfvAgent form button:disabled{opacity:.4;cursor:default}' +
    '#mfvAgent .ft{position:relative;display:flex;justify-content:space-between;padding:0 18px 14px;font:400 8.5px GM,ui-monospace,monospace;letter-spacing:.13em;color:#5e5e65;text-transform:uppercase;flex:none}' +
    '@media(max-height:700px){#mfvAgent .hud{height:0;margin:0;overflow:hidden;visibility:hidden}#mfvAgent .sg{padding-bottom:8px}#mfvAgent .ms{padding:12px 18px}}' +
    '@media(max-width:900px),(pointer:coarse){#mfvAgent form input{font-size:16px;letter-spacing:.02em}}' +
    '@media(max-width:600px){#mfvAgent{right:12px;left:12px;width:auto;bottom:16px;height:min(620px,calc(100vh - 96px))}#mfvLaunch{right:14px;bottom:14px;width:60px;height:60px}}' +
    '@media(prefers-reduced-motion:reduce){#mfvLaunch .spin,#mfvLaunch .arc,#mfvAgent .hud .d1{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var html = '' +
    '<button id="mfvLaunch" type="button" aria-label="Ouvrir l\'agent MFV" aria-expanded="false" aria-controls="mfvAgent">' +
    '<span class="tip">Parler à l\'agent</span>' +
    '<svg viewBox="0 0 76 76" fill="none"><circle cx="38" cy="38" r="36" stroke="rgba(255,255,255,.18)"/>' +
    '<circle class="spin" cx="38" cy="38" r="30" stroke="rgba(255,255,255,.55)" stroke-dasharray="22 6"/>' +
    '<path class="arc" d="M14 38a24 24 0 0 1 24-24" stroke="#C83602" stroke-width="2"/>' +
    '<circle class="core" cx="38" cy="38" r="19" fill="#1d1d20" stroke="rgba(255,255,255,.35)"/>' +
    '<text x="38" y="42" text-anchor="middle" fill="#fff" font-family="GM,monospace" font-size="10" letter-spacing="1.5">IA</text>' +
    '<path d="M38 0v5M38 71v5M0 38h5M71 38h5" stroke="rgba(255,255,255,.4)"/></svg></button>' +
    '<div id="mfvAgent" role="dialog" aria-label="Agent MFV" aria-hidden="true">' +
    '<span class="cr a"></span><span class="cr b"></span><span class="cr c"></span><span class="cr d"></span>' +
    '<div class="pn"><div class="grid"></div><div class="scan"></div>' +
    '<div class="hd"><div class="row"><div class="id"><i>IA</i><div><b>Agent MFV</b><small>Système · en ligne · 24 h/24</small></div></div><button class="x" id="mfvClose" type="button">FERMER</button></div>' +
    '<div class="hud"><div class="side">Analyse<i></i><i></i><i></i><em id="hA">PRÊT</em></div>' +
    '<svg viewBox="0 0 118 118" fill="none"><circle cx="59" cy="59" r="56" stroke="rgba(255,255,255,.18)"/>' +
    '<circle class="d1" cx="59" cy="59" r="44" stroke="rgba(255,255,255,.5)" stroke-dasharray="34 7"/>' +
    '<path class="arc" d="M15 59a44 44 0 0 1 44-44" stroke="#C83602" stroke-width="2"/>' +
    '<path d="M59 0v10M59 108v10M0 59h10M108 59h10" stroke="rgba(255,255,255,.45)"/>' +
    '<text x="59" y="63" text-anchor="middle" fill="#fff" font-family="GM,monospace" font-size="10" letter-spacing="2">MFV · IA</text></svg>' +
    '<div class="side r">Contexte<i></i><i></i><i></i><em id="hC">MFV SYSTEMS</em></div>' +
    '<span class="mst" id="hS">● EN ATTENTE</span></div></div>' +
    '<div class="ms" id="mfvMsgs" aria-live="polite"></div>' +
    '<div class="sg" id="mfvSug"></div>' +
    '<form id="mfvForm" autocomplete="off"><span>&gt;</span><input id="mfvIn" placeholder="Votre message_" aria-label="Votre message" maxlength="400"><button type="submit" id="mfvSend">ENTRÉE</button></form>' +
    '<div class="ft"><span>MFV Systems · Paris</span><span id="mfvClock">00:00</span></div>' +
    '</div></div>';

  function mount() {
    var wrap = document.createElement('div'); wrap.innerHTML = html;
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    init();
  }

  function init() {
    var box = document.getElementById('mfvAgent'), msgs = document.getElementById('mfvMsgs'), inp = document.getElementById('mfvIn'),
        hS = document.getElementById('hS'), hA = document.getElementById('hA'), sug = document.getElementById('mfvSug'),
        launch = document.getElementById('mfvLaunch'), send = document.getElementById('mfvSend');
    var started = false, busy = false, history = [];
    var time = function () { return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
    var clock = document.getElementById('mfvClock'); clock.textContent = time(); setInterval(function () { clock.textContent = time(); }, 1000);

    /* Même accueil et mêmes questions rapides que l'agent déjà en place */
    var GREETING = 'Bonjour, je réponds à vos questions sur MFV : produits, fonctionnement, commissions. Que voulez-vous savoir ?';
    var SUGGEST = ['Combien coûtent les OTA ?', 'Que fait MFV Book ?', 'Mes outils actuels restent-ils ?'];
    var FAIL = 'Je ne peux pas répondre pour le moment. Écrivez-nous à contact@mfv-systems.fr ou réservez un call.';

    function type(el, txt, done) {
      if (reduce) { el.textContent = txt; msgs.scrollTop = 1e6; return done && done(); }
      var i = 0, step = txt.length > 260 ? 2 : 1;
      var s = setInterval(function () {
        i = Math.min(txt.length, i + step); el.textContent = txt.slice(0, i); msgs.scrollTop = 1e6;
        if (i >= txt.length) { clearInterval(s); done && done(); }
      }, 14);
    }
    function add(txt, who, done) {
      var d = document.createElement('div'); d.className = 'm ' + who;
      if (who === 'a') {
        d.innerHTML = '<span class="t">Agent · ' + time() + '</span><span class="x"></span>';
        msgs.appendChild(d); type(d.querySelector('.x'), txt, done);
      } else { d.textContent = txt; msgs.appendChild(d); done && done(); }
      msgs.scrollTop = 1e6; return d;
    }
    function addCta() {
      var d = document.createElement('div'); d.className = 'm cta';
      d.innerHTML = '<a href="' + DEMO_URL + '">Prendre rendez-vous</a>'; msgs.appendChild(d); msgs.scrollTop = 1e6;
    }
    function think(on) {
      box.classList.toggle('think', on);
      hS.textContent = on ? '● RÉPONSE EN COURS' : '● EN ATTENTE';
      hA.textContent = on ? 'TRAITEMENT' : 'PRÊT';
    }
    function suggestions(show) {
      sug.innerHTML = '';
      if (!show) return;
      SUGGEST.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.textContent = q; sug.appendChild(b); });
      var a = document.createElement('a'); a.href = DEMO_URL; a.textContent = 'Prendre rendez-vous'; sug.appendChild(a);
    }
    function lock(on) { busy = on; send.disabled = on; }

    /* Appel au vrai agent (même point d'accès et même format que l'agent déjà branché) */
    function ask(q) {
      q = q.trim(); if (!q || busy) return;
      lock(true); suggestions(false);
      add(q, 'u'); history.push({ role: 'user', content: q });
      think(true);
      var finish = function (text, cta) {
        think(false);
        add(text, 'a', function () {
          history.push({ role: 'assistant', content: text });
          if (cta) addCta();
          lock(false); inp.focus();
        });
      };
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { finish(j.reply || 'Je n\'ai pas de réponse pour le moment.', !!j.cta); })
        .catch(function () { finish(FAIL, true); });
    }

    function open() {
      box.classList.add('on'); box.setAttribute('aria-hidden', 'false'); launch.setAttribute('aria-expanded', 'true'); launch.classList.add('hide');
      if (!started) {
        started = true;
        setTimeout(function () { think(true); setTimeout(function () { think(false); add(GREETING, 'a', function () { if (!history.length) suggestions(true); }); }, 900); }, 500);
      }
      setTimeout(function () { inp.focus({ preventScroll: true }); }, 600);
    }
    function close() { box.classList.remove('on'); box.setAttribute('aria-hidden', 'true'); launch.setAttribute('aria-expanded', 'false'); setTimeout(function () { launch.classList.remove('hide'); launch.focus({ preventScroll: true }); }, 380); }
    launch.addEventListener('click', function () { box.classList.contains('on') ? close() : open(); });
    document.getElementById('mfvClose').addEventListener('click', close);
    document.getElementById('mfvForm').addEventListener('submit', function (e) { e.preventDefault(); var v = inp.value; inp.value = ''; ask(v); });
    sug.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) ask(b.textContent); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
    if (location.hash === '#ouvert') open();
    window.MFVAgent = { open: open, close: close };
  }

  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
