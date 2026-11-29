/* MFV Insight : animation de face (recherche Google, position, clics, courbe). Exemple illustratif. */
(function () {
  var css = '' +
    '.isim{container-type:inline-size;position:relative;width:100%;height:100%;background:#1c1c1f;overflow:hidden;font-family:Geist,system-ui,sans-serif;color:#fff}' +
    '.isim *{box-sizing:border-box}' +
    '.isim .in{position:absolute;inset:6cqw 6cqw 5cqw;display:flex;flex-direction:column;gap:4cqw}' +
    '.isim .top{display:flex;align-items:center;justify-content:space-between}' +
    '.isim .brand{display:flex;align-items:center;gap:2.4cqw;font-size:4.4cqw;font-weight:500}' +
    '.isim .brand img{display:block;width:8cqw;height:8cqw}' +
    '.isim .goo{font-size:6.2cqw;font-weight:500;letter-spacing:-.02em}' +
    '.isim .goo b:nth-child(1){color:#4285f4}.isim .goo b:nth-child(2){color:#ea4335}.isim .goo b:nth-child(3){color:#fbbc05}.isim .goo b:nth-child(4){color:#4285f4}.isim .goo b:nth-child(5){color:#34a853}.isim .goo b:nth-child(6){color:#ea4335}' +
    '.isim .goo b{font-weight:500}' +
    '.isim .card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:4cqw;padding:4cqw}' +
    '.isim .lab{font-size:3cqw;color:#8C8C94;margin-bottom:2.4cqw}' +
    '.isim .q{display:flex;align-items:center;justify-content:space-between;border:1px solid rgba(255,255,255,.14);border-radius:3cqw;padding:2.6cqw 3.2cqw;font-size:3.9cqw;height:11cqw}' +
    '.isim .q .t{white-space:nowrap}.isim .q .t:after{content:"";display:inline-block;width:.3cqw;height:4.6cqw;background:#fff;margin-left:.5cqw;vertical-align:-.9cqw;animation:isb 1s steps(1) infinite}' +
    '@keyframes isb{50%{opacity:0}}' +
    '.isim .pos{background:#fff;color:#0D0D0F;border-radius:1.8cqw;font-size:3.2cqw;padding:1cqw 2.2cqw;opacity:0;transition:opacity .4s}' +
    '.isim .pos.on{opacity:1}' +
    '.isim .res{position:relative;margin-top:3cqw;height:60cqw;opacity:0;transition:opacity .5s}' +
    '.isim .res.on{opacity:1}' +
    '.isim .r{position:absolute;left:0;right:0;height:7cqw;transition:transform 1.1s cubic-bezier(.65,0,.25,1),background .6s;padding:0 2cqw;border-radius:2cqw;display:flex;flex-direction:column;justify-content:center}' +
    '.isim .r small{font-size:2.3cqw;color:#8C8C94;line-height:1.1}' +
    '.isim .r span{font-size:3.2cqw;color:#e4e4e8;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.isim .r.me span{color:#fff}' +
    '.isim .r.me.hi{background:rgba(255,255,255,.09)}' +
    '.isim .stats{display:flex;gap:2.6cqw;margin:2cqw 0 3cqw}' +
    '.isim .st{background:rgba(255,255,255,.06);border-radius:2.4cqw;padding:2.2cqw 3cqw;min-width:24cqw}' +
    '.isim .st small{display:block;font-size:2.4cqw;color:#8a8a94}' +
    '.isim .st b{display:block;font-size:6.4cqw;font-weight:500;color:#fff;margin-top:.6cqw;font-variant-numeric:tabular-nums}' +
    '.isim .st b.v{color:#fff}' +
    '.isim svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.isim .note{font-size:2.4cqw;color:#7a7a82;text-align:right;margin-top:1cqw}';

  var ROWS = [
    ['hotel-paris-opera.fr', 'Hôtel Paris Opéra · Site officiel'],
    ['comparateur-hotels.fr', 'Hôtels à Paris Opéra : comparez les prix'],
    ['plateforme-voyage.com', 'Les 10 meilleurs hôtels boutique de Paris'],
    ['guide-paris.fr', 'Où dormir près de l’Opéra Garnier ?'],
    ['reserver-hotel.com', 'Hôtel Opéra Paris · Offres du moment'],
    ['avis-voyageurs.com', 'Hôtels boutique Paris : avis et photos'],
    ['blog-escapade.fr', 'Un week-end à Paris côté Opéra'],
    ['annuaire-hotels.fr', 'Hôtels du 9e arrondissement']
  ];
  var QUERY = 'hôtel boutique paris opéra';
  var PTS = [[0, 92], [8, 90], [16, 91], [24, 86], [32, 87], [40, 80], [48, 78], [56, 70], [64, 72], [72, 60], [80, 56], [88, 44], [94, 34], [100, 18]];

  function mount(box) {
    if (box.__isim) return; box.__isim = 1;
    if (!document.getElementById('isim-css')) { var st = document.createElement('style'); st.id = 'isim-css'; st.textContent = css; document.head.appendChild(st); }
    var rowsHtml = ROWS.map(function (r, i) { return '<div class="r' + (i === 0 ? ' me' : '') + '"><small>' + r[0] + '</small><span>' + r[1] + '</span></div>'; }).join('');
    var path = 'M' + PTS.map(function (p) { return p[0] * 3 + ' ' + p[1]; }).join(' L');
    var area = path + ' L300 100 L0 100 Z';
    box.innerHTML = '<div class="isim"><div class="in">' +
      '<div class="top"><div class="brand"><img src="/a/icl_insight.png" alt="">MFV Insight</div><div class="goo"><b>G</b><b>o</b><b>o</b><b>g</b><b>l</b><b>e</b></div></div>' +
      '<div class="card"><div class="lab">Référencement Google</div><div class="q"><span class="t"></span><span class="pos">#8</span></div><div class="res">' + rowsHtml + '</div></div>' +
      '<div class="card"><div class="lab">Clics Google par mois</div><div class="stats"><div class="st"><small>Position Google</small><b class="p">#8</b></div><div class="st"><small>Clics / mois</small><b class="v c">120</b></div></div>' +
      '<svg viewBox="0 0 300 100" preserveAspectRatio="none"><defs><linearGradient id="isg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="isc"><rect class="clip" x="0" y="-10" width="0" height="120"/></clipPath></defs>' +
      '<path d="' + area + '" fill="url(#isg)" clip-path="url(#isc)"/><path class="ln" d="' + path + '" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>' +
      '<div class="note">Exemple illustratif</div></div></div></div>';

    var $ = function (s) { return box.querySelector(s); };
    var t = $('.t'), pos = $('.pos'), res = $('.res'), rows = [].slice.call(box.querySelectorAll('.r')),
      pb = $('.p'), cb = $('.c'), clip = $('.clip'), ln = $('.ln'), RH = 7.4;

    function place(rank) { // rank = position de la ligne « officiel » (0..7)
      var others = 1;
      rows.forEach(function (r, i) {
        var p = i === 0 ? rank : (others++ <= rank ? others - 2 : others - 1);
        r.style.transform = 'translateY(' + (p * RH) + 'cqw)';
      });
    }
    function draw(k) { ln.style.strokeDashoffset = String(1 - k); clip.setAttribute('width', String(300 * k)); }
    function reset() {
      t.textContent = ''; pos.classList.remove('on'); res.classList.remove('on');
      rows[0].classList.remove('hi'); place(7); pb.textContent = '#8'; cb.textContent = '120'; draw(0);
    }
    function finalState() {
      t.textContent = QUERY; pos.textContent = '#1'; pos.classList.add('on'); res.classList.add('on');
      rows[0].classList.add('hi'); place(0); pb.textContent = '#1'; cb.textContent = '1 840'; draw(1);
    }
    var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    var ease = function (x) { return 1 - Math.pow(1 - x, 3); };

    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { finalState(); return; }

    var LOOP = 10000, start = null, vis = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(box);
    reset();
    function frame(now) {
      requestAnimationFrame(frame);
      if (!vis) { start = null; return; }
      if (start === null) start = now;
      var el = (now - start) % LOOP;
      if (el < 80) { reset(); }
      // frappe de la requête
      var n = Math.max(0, Math.min(QUERY.length, Math.floor((el - 300) / 55)));
      t.textContent = QUERY.slice(0, n);
      // résultats : l'officiel arrive 8e
      if (el > 1900) { res.classList.add('on'); pos.textContent = '#8'; pos.classList.add('on'); }
      // montée à la 1re place
      if (el > 3000) { place(0); }
      if (el > 3500 && el < 3600) { pos.textContent = '#1'; pb.textContent = '#1'; rows[0].classList.add('hi'); }
      if (el > 4000) { pos.textContent = '#1'; pb.textContent = '#1'; rows[0].classList.add('hi'); }
      // clics et courbe
      var k = ease(Math.max(0, Math.min(1, (el - 3200) / 3800)));
      cb.textContent = fmt(120 + (1840 - 120) * k);
      draw(k);
      // fondu de fin
      box.firstChild.style.opacity = el > 9300 ? String(Math.max(0, 1 - (el - 9300) / 600)) : '1';
    }
    requestAnimationFrame(frame);
  }

  function init() { [].forEach.call(document.querySelectorAll('[data-insight-sim]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
