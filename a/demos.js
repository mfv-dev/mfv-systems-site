/* Démonstrations vidéo : renseigner une entrée ci-dessous pour afficher la section correspondante.
   Tant qu'une entrée est vide, la section reste masquée. Exemple :
   'stay-planning': { src: '/a/demo_stay_planning.mp4', poster: '/a/demo_stay_planning.jpg' } */
window.MFV_DEMOS = {
  'book-parcours': { src: '', poster: '' },
  'stay-planning': { src: '', poster: '' },
  'insight': { src: '', poster: '' },
  'prospect': { src: '', poster: '' },
  'estate': { src: '', poster: '' },
  'table': { src: '', poster: '' },
  'guest': { src: '', poster: '' }
};
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-demo]').forEach(function (sec) {
    var c = (window.MFV_DEMOS || {})[sec.getAttribute('data-demo')];
    if (!c || !c.src) return;
    var v = sec.querySelector('video');
    if (c.poster) v.setAttribute('poster', c.poster);
    sec.style.display = '';
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { v.src = c.src; io.disconnect(); } }, { rootMargin: '300px' });
      io.observe(v);
    } else { v.src = c.src; }
  });
});
