/* Références historiques (Meyer Développement). Pour ajouter un logo : déposer l'image dans /a/refs/ puis ajouter une ligne ici. */
window.MFV_REFS = [
  { name: 'Bvlgari', src: '/a/refs/bvlgari.png' },
  { name: 'Dior', src: '/a/refs/dior.png' },
  { name: 'Cifonelli', src: '/a/refs/cifonelli.png' },
  { name: 'Rolex Paris Masters', src: '/a/refs/rolexpm.png' },
  { name: 'Porsche', src: '/a/refs/porsche.png' },
  { name: 'McLaren', src: '/a/refs/mclaren.png' },
  { name: 'Jacquemus', src: '/a/refs/jacquemus.png' },
  { name: 'Vivacy', src: '/a/refs/vivacy.png' },
  { name: 'Orano', src: '/a/refs/orano.png' }
];
document.addEventListener('DOMContentLoaded', function () {
  var R = window.MFV_REFS || [];
  document.querySelectorAll('[data-refs]').forEach(function (el) {
    var one = R.map(function (r) { return '<span class="rl"><img src="' + r.src + '" alt="' + r.name + '" loading="lazy"></span>'; }).join('');
    el.innerHTML = one + one.replace(/ loading="lazy"/g, ' aria-hidden="true"').replace(/alt="[^"]*"/g, 'alt=""');
  });
});
