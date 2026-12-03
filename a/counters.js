/* Chiffres qui défilent : chaque chiffre compte jusqu'à sa valeur quand il apparaît à l'écran (une seule fois).
   Les valeurs à 0 restent fixes. Respecte « réduire les animations ». */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SEL = '.kf .k .tp b, .mbig b, .dk b, .dk em';
  var els = [].slice.call(document.querySelectorAll(SEL));
  if (!els.length) return;
  var st = document.createElement('style'); st.textContent = SEL.split(',').map(function (s) { return s.trim(); }).join(',') + '{font-variant-numeric:tabular-nums}'; document.head.appendChild(st);
  var RX = /^(\D*?)(\d(?:[\d   ]*\d)?(?:[.,]\d+)?)([\s\S]*)$/;
  var fmt = function (n, dec) { return n.toLocaleString(window.MFV_LOCALE || 'fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }).replace(/ /g, ' '); };
  var items = [];
  els.forEach(function (el) {
    var txt = el.textContent, m = RX.exec(txt.trim()); if (!m) return;
    var num = m[2], v = parseFloat(num.replace(/[\s  ]/g, '').replace(',', '.')); if (!(v > 0)) return;
    var dec = /[.,](\d+)$/.test(num) ? RegExp.$1.length : 0;
    var it = { el: el, txt: txt, pre: m[1], suf: m[3], v: v, dec: dec, done: false };
    el.textContent = it.pre + fmt(0, dec) + it.suf; items.push(it);
  });
  function run(it) {
    if (it.done) return; it.done = true;
    var t0 = null, D = 1700;
    (function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3);
      it.el.textContent = it.pre + fmt(it.v * e, it.dec) + it.suf;
      if (p < 1) requestAnimationFrame(step); else it.el.textContent = it.txt;
    })(performance.now());
  }
  if (!('IntersectionObserver' in window)) { items.forEach(run); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); items.forEach(function (it) { if (it.el === e.target) run(it); }); } });
  }, { threshold: 0.6 });
  items.forEach(function (it) { io.observe(it.el); });
})();
