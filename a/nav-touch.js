/* Écrans tactiles : les menus déroulants (Services, Solutions, Produits) s'ouvrent au toucher, comme au survol sur ordinateur.
   Un premier toucher ouvre le menu, un second suit le lien du titre ; un toucher ailleurs le referme. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: none)').matches) return;
  var items = [].slice.call(document.querySelectorAll('nav li.dd'));
  if (!items.length) return;
  var st = document.createElement('style');
  st.textContent = 'nav li.dd.open .mn{opacity:1;visibility:visible;transform:none}nav li.dd.open>a svg{transform:rotate(180deg)}';
  document.head.appendChild(st);
  function closeAll(except) { items.forEach(function (li) { if (li !== except) li.classList.remove('open'); }); }
  items.forEach(function (li) {
    var a = li.querySelector(':scope > a'); if (!a) return;
    a.addEventListener('click', function (e) {
      if (!li.classList.contains('open')) { e.preventDefault(); closeAll(li); li.classList.add('open'); }
      else if (!a.getAttribute('href')) { e.preventDefault(); li.classList.remove('open'); }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('nav li.dd')) closeAll(); });
})();
