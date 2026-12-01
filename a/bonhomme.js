/* Le petit bonhomme MFV (la bulle de l'agent) en grand : il flotte, cligne des yeux et suit le curseur.
   Utilisation : <div class="bonhomme" data-agent></div>  (data-agent : un clic ouvre l'agent) */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = '' +
    '.bonhomme{position:relative;width:min(300px,60vw);aspect-ratio:1;margin:0 auto;display:block;border:0;background:none;padding:0;-webkit-tap-highlight-color:transparent}' +
    '.bonhomme[data-agent]{cursor:pointer}' +
    '.bonhomme .bh-sh{position:absolute;left:16%;right:16%;bottom:-6%;height:5%;border-radius:50%;background:radial-gradient(closest-side,rgba(60,40,90,.28),transparent);animation:bhsh 4s ease-in-out infinite}' +
    '.bonhomme .bh-fl{position:absolute;inset:0;animation:bhfl 4s ease-in-out infinite}' +
    '.bonhomme:hover .bh-fl{animation-duration:1.8s}' +
    '.bonhomme .bh-bg{position:absolute;inset:4%;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(255,255,255,.7),rgba(240,232,250,.5) 60%,rgba(255,255,255,.7));box-shadow:0 24px 60px rgba(70,40,120,.25)}' +
    '.bonhomme .bh-f,.bonhomme .bh-s{position:absolute;inset:0;width:100%;height:100%}' +
    '.bonhomme .bh-r{position:absolute;left:-29%;top:-29%;width:158%;height:158%;overflow:visible;fill:none;stroke-linecap:round}' +
    '.bonhomme .bh-r path{stroke-width:3.2}.bonhomme .bh-r.b{opacity:.6}' +
    '.bonhomme .bh-face{will-change:transform}' +
    '.bonhomme .bh-eyes{transform-box:fill-box;transform-origin:50% 50%;animation:bhbl 4.6s infinite}' +
    '@keyframes bhfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}@keyframes bhsh{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.8);opacity:.6}}@keyframes bhbl{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}' +
    '@media(prefers-reduced-motion:reduce){.bonhomme *{animation:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var n = 0, faces = [];
  [].forEach.call(document.querySelectorAll('.bonhomme'), function (el) {
    var k = ++n, tag = el.hasAttribute('data-agent') ? 'button' : 'div';
    if (el.tagName.toLowerCase() !== tag) { var r = document.createElement(tag); r.className = el.className; if (tag === 'button') { r.type = 'button'; r.setAttribute('data-agent', ''); r.setAttribute('aria-label', 'Parler à l\'agent MFV'); } el.parentNode.replaceChild(r, el); el = r; }
    el.innerHTML = '<span class="bh-sh"></span><span class="bh-fl"><svg class="bh-r b" viewBox="-80 -80 160 160"><defs><linearGradient id="bhg' + k + '" x1="0" x2="1"><stop offset="0" stop-color="#F4B8C5"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#9EC3F2"/></linearGradient></defs><path stroke="url(#bhg' + k + ')" d="M-62 0 A62 15 0 0 1 62 0" transform="rotate(-14)"/></svg><span class="bh-bg"></span>' +
      '<svg class="bh-f" viewBox="-50 -50 100 100"><defs><radialGradient id="bhv' + k + '" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#4a4562"/><stop offset=".5" stop-color="#1d1a29"/><stop offset="1" stop-color="#07060c"/></radialGradient><clipPath id="bhc' + k + '"><circle r="47"/></clipPath><filter id="bhe' + k + '" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
      '<g clip-path="url(#bhc' + k + ')"><g class="bh-face"><ellipse cy="2" rx="33" ry="24" fill="url(#bhv' + k + ')"/><ellipse cx="-11" cy="-10" rx="13" ry="4" fill="#fff" opacity=".22"/><g class="bh-eyes" filter="url(#bhe' + k + ')"><ellipse cx="-11.5" cy="2" rx="4" ry="5.2" fill="#FFF1D9"/><ellipse cx="11.5" cy="2" rx="4" ry="5.2" fill="#FFF1D9"/></g></g></g></svg>' +
      '<img class="bh-s" src="/a/bulle_ia.png" alt=""><svg class="bh-r f" viewBox="-80 -80 160 160"><path stroke="url(#bhg' + k + ')" d="M62 0 A62 15 0 0 1 -62 0" transform="rotate(-14)"/></svg></span>';
    if (tag === 'button') el.addEventListener('click', function () { if (window.MFVAgent) window.MFVAgent.open(); });
    faces.push(el);
  });
  if (faces.length && !reduce) (function () {
    var mx = null, my = null, run = false, st = faces.map(function () { return { x: 0, y: 0 }; });
    function tick() {
      var moving = false;
      faces.forEach(function (el, i) {
        var f = el.querySelector('.bh-face'); if (!f) return;
        var r = el.getBoundingClientRect(), tx = 0, ty = 0;
        if (mx !== null) { var dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 400); tx = dx / d * m * 13; ty = dy / d * m * 11; }
        var s = st[i]; s.x += (tx - s.x) * .22; s.y += (ty - s.y) * .22;
        if (Math.abs(tx - s.x) > .03 || Math.abs(ty - s.y) > .03) moving = true;
        f.style.transform = 'translate3d(' + s.x.toFixed(2) + 'px,' + s.y.toFixed(2) + 'px,0)';
      });
      if (moving) requestAnimationFrame(tick); else run = false;
    }
    document.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; if (!run) { run = true; requestAnimationFrame(tick); } }, { passive: true });
  })();
})();
