/* Agent MFV : interface tête haute (HUD), branchée sur le vrai agent (/api/chat).
   Le fonctionnement et les réponses de l'agent ne changent pas : seule l'interface est nouvelle. */
(function () {
  if (document.getElementById('mfvLaunch')) return;
  var DEMO_URL = '/demo';           /* page de prise de rendez-vous */
  var API = '/api/agent', API_OLD = '/api/chat';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = '' +
    '#mfvLaunch,#mfvAgent{--or:#C83602;--ln:rgba(255,255,255,.14);font-family:G,system-ui,sans-serif;-webkit-font-smoothing:antialiased}' +
    '#mfvLaunch *,#mfvAgent *{box-sizing:border-box;margin:0}' +
    '#mfvLaunch{position:fixed;right:28px;bottom:28px;width:72px;height:72px;border:0;padding:0;background:none;cursor:pointer;z-index:9999;transition:opacity .25s,transform .25s;-webkit-tap-highlight-color:transparent}' +
    '#mfvLaunch.hide{opacity:0;pointer-events:none;transform:scale(.85)}' +
    '#mfvLaunch .fl{position:absolute;inset:0;animation:mfvbfl 4s ease-in-out infinite}' +
    '#mfvLaunch .bg{position:absolute;inset:4%;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(255,255,255,.55),rgba(240,232,250,.45) 60%,rgba(255,255,255,.6));backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 10px 30px rgba(40,20,80,.25)}' +
    '#mfvLaunch .f,#mfvLaunch .s{position:absolute;inset:0;width:100%;height:100%}' +
    '#mfvLaunch .r{position:absolute;left:-29%;top:-29%;width:158%;height:158%;overflow:visible;fill:none;stroke-linecap:round}' +
    '#mfvLaunch .r path{stroke:url(#mfvbrg);stroke-width:3.2}#mfvLaunch .r.b{opacity:.6}' +
    '#mfvLaunch .sh{position:absolute;left:14%;right:14%;bottom:-16px;height:9px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.22),transparent);animation:mfvbsh 4s ease-in-out infinite}' +
    '#mfvLaunch .face{will-change:transform}' +
    '#mfvLaunch .eyes{transform-box:fill-box;transform-origin:50% 50%;animation:mfvbbl 4.6s infinite}' +
    '#mfvLaunch:hover .fl{animation-duration:1.6s}' +
    '@keyframes mfvbfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}@keyframes mfvbsh{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.8);opacity:.6}}@keyframes mfvbbl{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}' +
    '#mfvLaunch .tip{position:absolute;right:96px;top:50%;transform:translateY(-50%);white-space:nowrap;font:400 10.5px GM,ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#cfcfd4;opacity:0;transition:opacity .3s;pointer-events:none}' +
    '#mfvLaunch:hover .tip,#mfvLaunch:focus-visible .tip{opacity:1}' +
    '@keyframes mfvRot{to{transform:rotate(360deg)}}' +
    '/* Panneau */' +
    '#mfvAgent{position:fixed;right:28px;bottom:28px;width:400px;height:min(620px,calc(100vh - 56px));z-index:9998;border-radius:28px;background:linear-gradient(160deg,rgba(34,32,42,.94),rgba(20,19,26,.95));box-shadow:0 30px 80px rgba(20,10,30,.35);color:#ececf0;display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(16px) scale(.96);transform-origin:100% 100%;pointer-events:none;transition:opacity .35s ease,transform .45s cubic-bezier(.2,.8,.2,1);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}' +
    '#mfvAgent.on{opacity:1;transform:none;pointer-events:auto}' +
    '#mfvAgent:before{content:"";position:absolute;inset:0;border-radius:28px;padding:1px;background:linear-gradient(120deg,#F4B8C5,#F7D36B,#9EC3F2,#C6B4F2,#F4B8C5);background-size:200% 200%;animation:xirs 8s linear infinite;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:.95;pointer-events:none}' +
    '@keyframes xirs{to{background-position:200% 0}}' +
    '#mfvAgent .top{display:flex;align-items:center;justify-content:space-between;padding:22px 22px 0;position:relative;z-index:1}' +
    '#mfvAgent .top b{font:500 15px G5,sans-serif;display:block}' +
    '#mfvAgent .top small{display:block;font:400 10.5px GM,monospace;letter-spacing:.1em;color:#8e8e95;margin-top:3px;text-transform:uppercase}' +
    '#mfvClose{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#cfcfd4;font-size:15px;cursor:pointer}' +
    '#mfvClose:hover{background:rgba(255,255,255,.14)}' +
    '#mfvAgent .hero{position:relative;display:flex;flex-direction:column;align-items:center;padding:10px 0 6px}' +
    '#mfvAgent .hero .glow{position:absolute;top:-6px;width:200px;height:180px;border-radius:50%;background:radial-gradient(closest-side,rgba(198,180,242,.32),transparent);filter:blur(6px);transition:transform .6s,opacity .6s}' +
    '#mfvAgent.think .hero .glow{transform:scale(1.15);opacity:1;background:radial-gradient(closest-side,rgba(244,184,197,.38),transparent)}' +
    '#mfvAgent .hero .hb{position:relative;width:104px;height:104px;margin-top:22px;animation:xmbfl 4s ease-in-out infinite}' +
    '#mfvAgent .hero .mst{position:relative;font:400 10.5px GM,monospace;letter-spacing:.12em;text-transform:uppercase;color:#8e8e95;margin-top:22px}' +
    '#mfvAgent .hero .mst i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#C6B4F2;margin-right:8px;vertical-align:1px}' +
    '#mfvAgent.think .hero .mst i{background:#F4B8C5;animation:xpl .8s ease-in-out infinite}' +
    '@keyframes xpl{50%{opacity:.3}}' +
    '#mfvMsgs{flex:1;overflow-y:auto;padding:16px 22px 8px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}' +
    '#mfvAgent .m{max-width:86%;padding:11px 14px;font-size:14px;line-height:1.5;animation:xin .35s ease-out}' +
    '#mfvAgent .m.a{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);border-radius:16px 16px 16px 6px}' +
    '#mfvAgent .m.u{align-self:flex-end;background:#f4f1f7;color:#18181c;border-radius:16px 16px 6px 16px}' +
    '@keyframes xin{from{opacity:0;transform:translateY(6px)}}' +
    '#mfvSug{display:flex;flex-wrap:wrap;gap:8px;padding:6px 22px 0}' +
    '#mfvSug button{font:400 13px G,sans-serif;color:#dcdce2;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:99px;padding:8px 13px;cursor:pointer;transition:background .2s,border-color .2s}' +
    '#mfvSug button:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.3)}' +
    '#mfvForm{display:flex;align-items:center;gap:10px;margin:12px 22px 6px;background:rgba(255,255,255,.08);border-radius:99px;padding:6px 6px 6px 18px}' +
    '#mfvIn{flex:1;background:none;border:0;outline:0;color:#fff;font:400 14px G,sans-serif}' +
    '#mfvIn::placeholder{color:#8e8e95}' +
    '#mfvForm button{width:38px;height:38px;border-radius:50%;border:0;background:linear-gradient(135deg,#F4B8C5,#F7D36B 35%,#9EC3F2 70%,#C6B4F2);color:#18181c;font-size:16px;font-weight:600;cursor:pointer;box-shadow:0 4px 14px rgba(198,180,242,.35);transition:transform .2s}#mfvForm button:hover{transform:scale(1.06)}' +
    '/* Bulle */' +
    '#mfvAgent .mb{position:relative;display:block}' +
    '#mfvAgent .mb-bg{position:absolute;inset:4%;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(255,255,255,.55),rgba(240,232,250,.42) 60%,rgba(255,255,255,.62))}' +
    '#mfvAgent .mb-f,#mfvAgent .mb-s{position:absolute;inset:0;width:100%;height:100%}' +
    '#mfvAgent .mb-r{position:absolute;left:-29%;top:-29%;width:158%;height:158%;overflow:visible;fill:none;stroke-linecap:round}' +
    '#mfvAgent .mb-r path{stroke:url(#mfvbrg);stroke-width:3.2}.mb-r.b{opacity:.6}' +
    '#mfvAgent .mb-face{transition:transform .45s cubic-bezier(.2,.8,.2,1)}' +
    '#mfvAgent .mb-eyes{transform-box:fill-box;transform-origin:50% 50%;animation:xmbbl 4.6s infinite}' +
    '@keyframes xmbbl{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}' +
    '@keyframes xmbfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
    '#mfvAgent .hb .mb-face{transform:translate(0,7px)}' +
    '#mfvAgent.typing .hb .mb-face{transform:translate(0,12px)}' +
    '#mfvAgent.think .hb .mb-face{animation:xmblook 1.4s ease-in-out infinite}' +
    '@keyframes xmblook{0%,100%{transform:translate(-11px,-3px)}50%{transform:translate(11px,-3px)}}' +
    '#mfvAgent .hb .mb-r{transition:transform .4s}' +
    '#mfvAgent.think .hb .mb-r{animation:xmbsp 1s linear infinite}' +
    '@keyframes xmbsp{to{transform:rotate(360deg)}}' +
    '@media (max-width:700px){#mfvAgent{right:10px;left:10px;width:auto;bottom:12px;height:calc(100vh - 24px)}}' +
    '@media (prefers-reduced-motion:reduce){#mfvAgent *,#mfvAgent{animation:none!important;transition:none!important}}' +
    '#mfvAgent #mfvSug a,#mfvAgent .m.cta a{font:400 13px G,sans-serif;color:#dcdce2;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:99px;padding:8px 13px;text-decoration:none;display:inline-block}' +
    '#mfvAgent #mfvSug a:hover,#mfvAgent .m.cta a:hover{background:rgba(255,255,255,.12)}' +
    '#mfvAgent .m.cta{background:none;border:0;padding:0}' +
    '#mfvAgent #mfvForm button:disabled{opacity:.5;cursor:default}' +
    '#mfvAgent #mfvForm #mfvAtt{width:30px;height:30px;background:none;box-shadow:none;color:#b9b9c2;display:flex;align-items:center;justify-content:center;padding:0;flex:none}' +
    '#mfvAgent #mfvForm #mfvAtt:hover{color:#fff}' +
    '#mfvChips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 22px 0}#mfvChips:empty{display:none}' +
    '#mfvChips span{font:400 12px G,sans-serif;color:#dcdce2;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:99px;padding:5px 6px 5px 11px;display:inline-flex;gap:6px;align-items:center;max-width:100%}' +
    '#mfvChips span b{font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:200px}' +
    '#mfvChips span button{all:unset;cursor:pointer;color:#9a9aa3;padding:0 4px;font-size:13px}' +
    '#mfvPriv{padding:4px 22px 16px;font:400 11px/1.5 G,sans-serif;color:#8e8e95}' +
    '#mfvPriv label{cursor:pointer;display:inline-flex;gap:6px;align-items:center}#mfvPriv input{accent-color:#9EC3F2}' +
    '#mfvPriv button,#mfvPriv a{all:unset;cursor:pointer;color:#b9b9c2;text-decoration:underline;text-underline-offset:2px}' +
    '#mfvPriv button:hover,#mfvPriv a:hover{color:#fff}' +
    '' +
    '@media(hover:none){#mfvIn{font-size:16px}}' +
    '#mfvAgent .hero,#mfvAgent .hb,#mfvAgent .glow{transition:all .45s cubic-bezier(.2,.8,.2,1)}' +
    '#mfvAgent.compact .hb{width:60px;height:60px;margin-top:12px}' +
    '#mfvAgent.compact .hero .mst{display:none}' +
    '#mfvAgent.compact .hero .glow{width:130px;height:110px}' +
    '#mfvAgent.compact .hero{padding-bottom:2px}' +
    '#mfvAgent .xbk{align-self:stretch;display:flex;flex-direction:column;gap:8px;animation:xin .35s ease-out}' +
    '#mfvAgent .xbk .ch{display:flex;flex-wrap:wrap;gap:8px}' +
    '#mfvAgent .xbk .ch button{font:400 13px G,sans-serif;color:#dcdce2;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:99px;padding:8px 13px;cursor:pointer}' +
    '#mfvAgent .xbk .ch button:hover{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.3)}' +
    '#mfvAgent .xbk input{width:100%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1);border-radius:12px;color:#fff;font:400 14px G,sans-serif;padding:10px 12px;outline:0}' +
    '#mfvAgent .xbk input::placeholder{color:#8e8e95}#mfvAgent .xbk input:focus{border-color:rgba(198,180,242,.7)}' +
    '#mfvAgent .xbk .hp{position:absolute;left:-9999px;opacity:0;height:0;width:0}' +
    '#mfvAgent .xbk .go{align-self:flex-start;font:500 14px G,sans-serif;color:#18181c;background:linear-gradient(135deg,#F4B8C5,#F7D36B 35%,#9EC3F2 70%,#C6B4F2);border:0;border-radius:99px;padding:10px 18px;cursor:pointer}' +
    '#mfvAgent .xbk .go:disabled{opacity:.5}#mfvAgent .xbk .er{color:#F4B8C5;font-size:13px}' +
    '@media(hover:none){#mfvAgent .xbk input{font-size:16px}}';

  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var LAUNCH_INNER = '<span class="sh"></span><span class="fl"><svg class="r b" viewBox="-80 -80 160 160"><path d="M-62 0 A62 15 0 0 1 62 0" transform="rotate(-14)"/></svg><span class="bg"></span>' +
    '<svg class="f" viewBox="-50 -50 100 100"><defs><radialGradient id="mfvbv" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#4a4562"/><stop offset=".5" stop-color="#1d1a29"/><stop offset="1" stop-color="#07060c"/></radialGradient><clipPath id="mfvbc"><circle r="47"/></clipPath><filter id="mfvbg" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><linearGradient id="mfvbrg" x1="0" x2="1"><stop offset="0" stop-color="#F4B8C5"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#9EC3F2"/></linearGradient></defs>' +
    '<g clip-path="url(#mfvbc)"><g class="face"><ellipse cy="2" rx="33" ry="24" fill="url(#mfvbv)"/><ellipse cx="-11" cy="-10" rx="13" ry="4" fill="#fff" opacity=".22"/><g class="eyes" filter="url(#mfvbg)"><ellipse cx="-11.5" cy="2" rx="4" ry="5.2" fill="#FFF1D9"/><ellipse cx="11.5" cy="2" rx="4" ry="5.2" fill="#FFF1D9"/></g></g></g></svg>' +
    '<img class="s" src="/a/bulle_ia.png" alt=""><svg class="r f2" viewBox="-80 -80 160 160"><path d="M62 0 A62 15 0 0 1 -62 0" transform="rotate(-14)"/></svg></span>';
  var html = '' +
    '<button id="mfvLaunch" type="button" aria-label="Parler à l\'agent MFV" aria-expanded="false" aria-controls="mfvAgent">' + LAUNCH_INNER + '</button>' +
    '<div id="mfvAgent" role="dialog" aria-label="Agent MFV" aria-hidden="true">' +
    '<div class="top"><div><b>Agent MFV</b><small>En ligne · 24 h/24</small></div><button id="mfvClose" type="button" aria-label="Fermer">✕</button></div>' +
    '<div class="hero"><span class="glow"></span><span class="hb mb"><svg class="mb-r b" viewBox="-80 -80 160 160"><path d="M-62 0 A62 15 0 0 1 62 0" transform="rotate(-14)"/></svg><span class="mb-bg"></span><svg class="mb-f" viewBox="-50 -50 100 100"><defs><radialGradient id="vh" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#4a4562"/><stop offset=".5" stop-color="#1d1a29"/><stop offset="1" stop-color="#07060c"/></radialGradient><clipPath id="ch"><circle r="47"/></clipPath><filter id="gh" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g clip-path="url(#ch)"><g class="mb-face"><ellipse cy="2" rx="33" ry="24" fill="url(#vh)"/><ellipse cx="-11" cy="-10" rx="13" ry="4" fill="#fff" opacity=".22"/><g class="mb-eyes" filter="url(#gh)"><ellipse cx="-11.5" cy="2" rx="4" ry="5.2" fill="#FFF1D9"/><ellipse cx="11.5" cy="2" rx="4" ry="5.2" fill="#FFF1D9"/></g></g></g></svg><img class="mb-s" src="/a/bulle_ia.png" alt=""><svg class="mb-r f" viewBox="-80 -80 160 160"><path d="M62 0 A62 15 0 0 1 -62 0" transform="rotate(-14)"/></svg></span><span class="mst" id="hS"><i></i>En ligne</span></div>' +
    '<div id="mfvMsgs" aria-live="polite"></div>' +
    '<div id="mfvSug"></div>' +
    '<div id="mfvChips"></div>' +
    '<form id="mfvForm" autocomplete="off"><button type="button" id="mfvAtt" aria-label="Joindre un fichier (PDF, image, 3 Mo maximum)" title="Joindre un fichier (PDF, image, 3 Mo maximum)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/></svg></button><input type="file" id="mfvFile" accept="application/pdf,image/png,image/jpeg,image/webp" hidden><input id="mfvIn" placeholder="Votre message" aria-label="Votre message" maxlength="2000"><button type="submit" id="mfvSend" aria-label="Envoyer">↑</button></form>' +
    '<div id="mfvPriv"><label><input type="checkbox" id="mfvKeep"> Me reconnaître à ma prochaine visite</label><br>Conversation conservée 30 jours pour vous répondre. <button type="button" id="mfvErase">Effacer mes données</button> · <a href="/confidentialite" target="_blank" rel="noopener">Confidentialité</a></div>' +
    '</div>';

  function mount() {
    (function () {
      var mx = null, my = null, run = false, cx = 0, cy = 0;
      function tick() {
        var b = document.getElementById('mfvLaunch'), f = b && b.querySelector('.face'); if (!f) { run = false; return; }
        var tx = 0, ty = 0;
        if (mx !== null) { var r = b.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 300); tx = dx / d * m * 13; ty = dy / d * m * 11; }
        cx += (tx - cx) * .22; cy += (ty - cy) * .22;
        f.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)';
        if (Math.abs(tx - cx) > .03 || Math.abs(ty - cy) > .03) requestAnimationFrame(tick); else run = false;
      }
      document.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; if (!run) { run = true; requestAnimationFrame(tick); } }, { passive: true });
    })();
    var wrap = document.createElement('div'); wrap.innerHTML = html;
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    init();
  }

  function init() {
    var box = document.getElementById('mfvAgent'), msgs = document.getElementById('mfvMsgs'), inp = document.getElementById('mfvIn'),
        hS = document.getElementById('hS'), sug = document.getElementById('mfvSug'),
        launch = document.getElementById('mfvLaunch'), send = document.getElementById('mfvSend');
    var started = false, busy = false, history = [];
    var time = function () { return new Date().toLocaleTimeString(window.MFV_LOCALE || 'fr-FR', { hour: '2-digit', minute: '2-digit' }); };

    /* Même accueil et mêmes questions rapides que l'agent déjà en place */
    var GREETING = 'Bonjour, je réponds à vos questions sur MFV Systems : sites web, logiciels et solutions pour votre métier. Que voulez-vous savoir ?';
    var SUGGEST = ['Que pouvez-vous faire pour mon métier ?', 'Pouvez-vous créer mon site web ?', 'Comment se passe une démonstration ?'];
    var FAIL = 'Je ne peux pas répondre pour le moment. Écrivez-nous à contact@mfv-systems.fr ou réservez un call.';

    function type(el, txt, done) {
      if (reduce) { el.textContent = txt; msgs.scrollTop = 1e6; return done && done(); }
      var i = 0, step = txt.length > 260 ? 2 : 1;
      var s = setInterval(function () {
        i = Math.min(txt.length, i + step); el.textContent = txt.slice(0, i); msgs.scrollTop = 1e6;
        if (i >= txt.length) { clearInterval(s); done && done(); }
      }, 14);
    }
    /* Mise en forme sûre des réponses : le texte est d'abord échappé, puis seuls le gras, les puces, les retours à la ligne et les liens https sont rendus */
    function fmt(t) {
      var h = String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      h = h.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/^#{1,4}\s*(.+)$/gm, '<strong>$1</strong>');
      h = h.replace(/^\s*[-*]\s+/gm, '• ');
      h = h.replace(/(https:\/\/[^\s<)]+[^\s<).,;:!?])/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
      return h.replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
    }
    function add(txt, who, done) {
      var d = document.createElement('div'); d.className = 'm ' + who;
      if (who === 'a') {
        msgs.appendChild(d); type(d, txt, function () { d.innerHTML = fmt(txt); msgs.scrollTop = 1e6; done && done(); });
      } else { d.textContent = txt; msgs.appendChild(d); done && done(); }
      msgs.scrollTop = 1e6; return d;
    }
    function addCta() {
      var d = document.createElement('div'); d.className = 'm cta';
      d.innerHTML = '<a href="' + DEMO_URL + '" data-rdv="1">Prendre rendez-vous</a>'; msgs.appendChild(d); msgs.scrollTop = 1e6;
    }
    function think(on) {
      box.classList.toggle('think', on);
      hS.innerHTML = '<i></i>' + (on ? 'Réfléchit' : 'En ligne');
    }
    function suggestions(show) {
      sug.innerHTML = '';
      if (!show) return;
      SUGGEST.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.textContent = q; sug.appendChild(b); });
      var a = document.createElement('button'); a.type = 'button'; a.setAttribute('data-rdv', '1'); a.textContent = 'Prendre rendez-vous'; sug.appendChild(a);
    }
    function lock(on) { busy = on; send.disabled = on; }

    /* Identifiant de conversation : gardé le temps de l'onglet. Il n'est gardé entre deux visites que si le visiteur l'a demandé (case « Me reconnaître »). */
    var SK = 'mfv_agent_session';
    function newId() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }); }
    function session() {
      try {
        var v = localStorage.getItem(SK) || sessionStorage.getItem(SK);
        if (!v) { v = newId(); sessionStorage.setItem(SK, v); }
        return v;
      } catch (e) { return window.__mfvSid || (window.__mfvSid = newId()); }
    }
    function post(path, body) { return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._ok = r.ok; return j; }); }); }
    var pending = [], uploading = false;
    function renderChips() {
      var c = document.getElementById('mfvChips'); c.innerHTML = '';
      pending.forEach(function (f, i) { var sp = document.createElement('span'); var b = document.createElement('b'); b.textContent = f.name; var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Retirer ' + f.name); x.textContent = '✕'; x.onclick = function () { pending.splice(i, 1); renderChips(); }; sp.appendChild(b); sp.appendChild(x); c.appendChild(sp); });
    }

    /* Appel au vrai agent (même point d'accès et même format que l'agent déjà branché) */
    function ask(q) {
      q = q.trim(); if ((!q && !pending.length) || busy || uploading) return;
      var files = pending.slice(); pending = []; renderChips();
      var shown = q || ('Fichier joint : ' + files.map(function (f) { return f.name; }).join(', '));
      lock(true); suggestions(false); box.classList.add('compact');
      add(q ? q + (files.length ? '\n(Fichier joint : ' + files.map(function (f) { return f.name; }).join(', ') + ')' : '') : shown, 'u'); history.push({ role: 'user', content: q || shown });
      think(true);
      var finish = function (text, cta) {
        think(false);
        add(text, 'a', function () {
          history.push({ role: 'assistant', content: text });
          if (cta) addCta();
          lock(false); inp.focus();
        });
      };
      var sid = session();
      var legacy = function () {
        return fetch(API_OLD, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }) })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
      };
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session: sid, message: q, attachments: files.map(function (f) { return f.id; }) }) })
        .then(function (r) { if (r.status === 429) throw new Error('rate'); if (!r.ok) return legacy(); return r.json(); })
        .then(function (j) { finish(j.reply || 'Je n\'ai pas de réponse pour le moment.', !!j.cta); })
        .catch(function () { finish(FAIL, true); });
    }

    /* Prise de rendez-vous dans l'agent : créneaux lus sur le vrai agenda (/api/slots), réservation vérifiée côté serveur (/api/book) */
    var DOW = ({ en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] })[window.MFV_LANG] || ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    function dayLabel(d) { var t = new Date(d + 'T12:00:00'); return DOW[t.getDay()] + ' ' + t.getDate() + '/' + ('0' + (t.getMonth() + 1)).slice(-2); }
    function panel(html) { var d = document.createElement('div'); d.className = 'xbk'; d.innerHTML = html; msgs.appendChild(d); msgs.scrollTop = 1e6; return d; }
    function say(t) { add(t, 'a'); }
    function startBooking() {
      if (busy) return; suggestions(false); box.classList.add('compact'); busy = true; think(true);
      fetch('/api/slots').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
        think(false); busy = false;
        var days = Object.keys(j.days || {}).sort().slice(0, 8);
        if (!days.length) return say('Aucun créneau libre pour le moment. Écrivez-nous à contact@mfv-systems.fr.');
        say('Avec plaisir. Voici les prochains jours disponibles pour un appel de 30 minutes.');
        var p = panel('<div class="ch">' + days.map(function (d) { return '<button type="button" data-day="' + d + '">' + dayLabel(d) + '</button>'; }).join('') + '</div>');
        p.addEventListener('click', function (e) { var b = e.target.closest('[data-day]'); if (!b) return; pickDay(j.days, b.getAttribute('data-day'), p); });
      }).catch(function () { think(false); busy = false; window.location.href = DEMO_URL; });
    }
    function pickDay(all, day, prev) {
      prev.remove(); add(dayLabel(day), 'u');
      var p = panel('<div class="ch">' + all[day].map(function (t) { return '<button type="button" data-time="' + t + '">' + t + '</button>'; }).join('') + '</div>');
      p.addEventListener('click', function (e) { var b = e.target.closest('[data-time]'); if (!b) return; pickTime(day, b.getAttribute('data-time'), p); });
    }
    function pickTime(day, time, prev) {
      prev.remove(); add(time, 'u'); say('Parfait. Il me faut quelques informations pour confirmer.');
      var p = panel('<input name="name" placeholder="Votre nom" autocomplete="name" maxlength="120"><input name="hotel" placeholder="Votre établissement" autocomplete="organization" maxlength="160"><input name="phone" type="tel" placeholder="Téléphone" autocomplete="tel" maxlength="30"><input name="email" type="email" placeholder="E-mail (pour recevoir l\'invitation)" autocomplete="email" maxlength="160"><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="er" role="alert"></div><button type="button" class="go">Confirmer le rendez-vous</button>');
      var go = p.querySelector('.go'), er = p.querySelector('.er');
      function val(n) { return p.querySelector('[name=' + n + ']').value.trim(); }
      go.addEventListener('click', function () {
        if (!val('name')) { er.textContent = 'Indiquez votre nom.'; return; }
        if (val('phone').replace(/\D/g, '').length < 8) { er.textContent = 'Indiquez un numéro de téléphone valide.'; return; }
        er.textContent = ''; go.disabled = true; go.textContent = 'Envoi…';
        fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ day: day, time: time, name: val('name'), hotel: val('hotel'), phone: val('phone'), email: val('email'), website: val('website') }) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (x) {
            if (x.ok && x.j.ok) { if (window.mfvTrackDemo) window.mfvTrackDemo(); p.remove(); say('C\'est confirmé : ' + (x.j.when || dayLabel(day) + ' à ' + time) + '. ' + (val('email') ? 'Une invitation vous est envoyée par e-mail.' : 'Nous vous rappelons à ce numéro.') + ' À très vite.'); return; }
            go.disabled = false; go.textContent = 'Confirmer le rendez-vous';
            var m = { taken: 'Ce créneau vient d\'être pris. Choisissez-en un autre.', rate: 'Trop de demandes. Réessayez plus tard ou écrivez à contact@mfv-systems.fr.', email: 'Cet e-mail ne semble pas valide.', phone: 'Ce numéro ne semble pas valide.' };
            er.textContent = m[x.j.error] || 'La réservation n\'a pas abouti. Réessayez ou écrivez à contact@mfv-systems.fr.';
            if (x.j.error === 'taken') { p.remove(); startBooking(); }
          }).catch(function () { go.disabled = false; go.textContent = 'Confirmer le rendez-vous'; er.textContent = 'Connexion impossible. Réessayez.'; });
      });
      p.querySelector('input').focus({ preventScroll: true });
    }
    msgs.addEventListener('click', function (e) { var a = e.target.closest('[data-rdv]'); if (a) { e.preventDefault(); startBooking(); } });

    /* Fichiers joints */
    var fileIn = document.getElementById('mfvFile');
    document.getElementById('mfvAtt').addEventListener('click', function () { if (!busy && !uploading) fileIn.click(); });
    fileIn.addEventListener('change', function () {
      var f = fileIn.files && fileIn.files[0]; fileIn.value = ''; if (!f) return;
      if (f.size > 3000000) return say('Ce fichier dépasse 3 Mo. Vous pouvez l\'alléger ou nous l\'envoyer à contact@mfv-systems.fr.');
      if (!/^(application\/pdf|image\/(png|jpeg|webp))$/.test(f.type)) return say('Format non accepté : PDF, PNG, JPEG ou WebP uniquement.');
      if (pending.length >= 3) return say('Trois fichiers au maximum par message.');
      uploading = true; send.disabled = true; hS.innerHTML = '<i></i>Envoi du fichier';
      var rd = new FileReader();
      rd.onload = function () {
        post('/api/agent-upload', { session: session(), name: f.name, data: String(rd.result) }).then(function (j) {
          uploading = false; send.disabled = busy; hS.innerHTML = '<i></i>En ligne';
          if (j.ok) { pending.push({ id: j.id, name: j.name }); renderChips(); inp.focus(); } else say(j.message || 'Le fichier n\'a pas pu être envoyé.');
        }).catch(function () { uploading = false; send.disabled = busy; hS.innerHTML = '<i></i>En ligne'; say('Le fichier n\'a pas pu être envoyé. Réessayez.'); });
      };
      rd.onerror = function () { uploading = false; send.disabled = busy; say('Le fichier n\'a pas pu être lu.'); };
      rd.readAsDataURL(f);
    });

    /* Confidentialité : reconnaissance à la prochaine visite, effacement */
    var keep = document.getElementById('mfvKeep'), erase = document.getElementById('mfvErase');
    try { keep.checked = !!localStorage.getItem(SK); } catch (e) {}
    keep.addEventListener('change', function () {
      var id = session();
      try {
        if (keep.checked) { localStorage.setItem(SK, id); } else { localStorage.removeItem(SK); sessionStorage.setItem(SK, id); }
      } catch (e) {}
      post('/api/agent', { session: id, action: 'consent', value: keep.checked });
    });
    var eraseArmed = null;
    erase.addEventListener('click', function () {
      if (!eraseArmed) { erase.textContent = 'Confirmer l\'effacement'; eraseArmed = setTimeout(function () { eraseArmed = null; erase.textContent = 'Effacer mes données'; }, 5000); return; }
      clearTimeout(eraseArmed); eraseArmed = null; erase.textContent = 'Effacer mes données';
      var id = session();
      post('/api/agent', { session: id, action: 'delete' }).then(function (j) {
        try { localStorage.removeItem(SK); sessionStorage.removeItem(SK); } catch (e) {}
        keep.checked = false; history = []; pending = []; renderChips(); msgs.innerHTML = ''; box.classList.remove('compact');
        say(j._ok ? 'Votre conversation et vos fichiers ont été effacés. Si vous aviez demandé à être recontacté, écrivez à contact@mfv-systems.fr pour faire supprimer aussi cette demande.' : 'L\'effacement n\'a pas abouti. Écrivez-nous à contact@mfv-systems.fr.');
      });
    });
    function restore(done) {
      var has = false; try { has = !!localStorage.getItem(SK); } catch (e) {}
      if (!has) return done(false);
      post('/api/agent', { session: session(), action: 'history' }).then(function (j) {
        var m = j.messages || [];
        if (!m.length) return done(false);
        m.forEach(function (x) {
          var d = document.createElement('div'); d.className = 'm ' + (x.role === 'user' ? 'u' : 'a');
          d.innerHTML = x.role === 'user' ? '' : fmt(x.content); if (x.role === 'user') d.textContent = x.content;
          msgs.appendChild(d); history.push({ role: x.role, content: x.content });
        });
        box.classList.add('compact'); msgs.scrollTop = 1e6; done(true);
      }).catch(function () { done(false); });
    }

    function open() {
      box.classList.add('on'); box.setAttribute('aria-hidden', 'false'); launch.setAttribute('aria-expanded', 'true'); launch.classList.add('hide');
      if (!started) {
        started = true;
        restore(function (back) {
          if (back) { add('Rebonjour ! Nous avions commencé à échanger. Souhaitez-vous reprendre là où nous en étions ?', 'a'); return; }
          setTimeout(function () { think(true); setTimeout(function () { think(false); add(GREETING, 'a', function () { if (!history.length) suggestions(true); }); }, 900); }, 500);
        });
      }
      setTimeout(function () { inp.focus({ preventScroll: true }); }, 600);
    }
    function close() { box.classList.remove('on'); box.setAttribute('aria-hidden', 'true'); launch.setAttribute('aria-expanded', 'false'); launch.classList.remove('hide'); }
    launch.addEventListener('click', function () { box.classList.contains('on') ? close() : open(); });
    document.getElementById('mfvClose').addEventListener('click', close);
    inp.addEventListener('input', function () { box.classList.add('typing'); clearTimeout(inp._t); inp._t = setTimeout(function () { box.classList.remove('typing'); }, 900); });
    document.getElementById('mfvForm').addEventListener('submit', function (e) { e.preventDefault(); var v = inp.value; inp.value = ''; ask(v); });
    sug.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-rdv')) startBooking(); else ask(b.textContent); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
    if (location.hash === '#ouvert') open();
    window.MFVAgent = { open: open, close: close };
  }

  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
