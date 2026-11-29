/* Menu mobile (burger) : reprend les liens du menu du haut, affichés sous 600 px de large. */
(function () {
  var nav = document.querySelector('nav');
  var ul = nav && nav.querySelector('ul');
  var right = nav && nav.querySelector('.r');
  if (!nav || !ul || !right) return;

  /* Téléphone : la page garde la mise en page ordinateur (réduite) ; le menu burger est agrandi du même facteur pour rester lisible. */
  var sw = Math.min(screen.width || 0, screen.height || 0);
  var PHONE = !!(window.matchMedia && matchMedia('(hover: none)').matches && sw > 0 && sw <= 600);
  var K = PHONE ? Math.max(1, (window.innerWidth || 1280) / sw) : 1;
  if (PHONE) { document.documentElement.classList.add('phone'); document.documentElement.style.setProperty('--k', K.toFixed(3)); }
  var css = '' +
    '.mb{display:none;width:40px;height:40px;margin-left:8px;border:0;background:transparent;cursor:pointer;align-items:center;justify-content:center;flex-direction:column;gap:5px;padding:0;-webkit-tap-highlight-color:transparent}' +
    '.mb i{display:block;width:20px;height:1.5px;background:#fff;transition:transform .25s,opacity .2s}' +
    '.mb[aria-expanded=true] i:nth-child(1){transform:translateY(6.5px) rotate(45deg)}' +
    '.mb[aria-expanded=true] i:nth-child(2){opacity:0}' +
    '.mb[aria-expanded=true] i:nth-child(3){transform:translateY(-6.5px) rotate(-45deg)}' +
    '#mnav{text-align:left;display:none;position:fixed;left:0;right:0;top:64px;bottom:0;z-index:49;background:#131316;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 22px 48px}' +
    '#mnav.on{display:block}' +
    '#mnav a,#mnav .mh{display:block;color:#fff;text-decoration:none;font-size:20px;font-weight:500;letter-spacing:-.02em;padding:16px 0;border-bottom:1px solid rgba(255,255,255,.08)}' +
    '#mnav .mh{width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0;font-family:inherit;cursor:pointer;display:flex;justify-content:space-between;align-items:center}' +
    '#mnav .mh svg{width:12px;height:12px;transition:transform .25s;flex:none}' +
    '#mnav .mh[aria-expanded=true] svg{transform:rotate(180deg)}' +
    '#mnav .msub{display:none;padding:4px 0 10px 14px;border-bottom:1px solid rgba(255,255,255,.08)}' +
    '#mnav .msub.on{display:block}' +
    '#mnav .msub,#mnav .msub a,#mnav>a{text-align:left;justify-content:flex-start}' +
    '#mnav .msub a{font-size:16px;font-weight:400;color:#d4d4d9;padding:11px 0;border:0}' +
    '#mnav .msub .gh{font:400 11px GM,ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#8C8C94;padding:14px 0 4px}' +
    '#mnav .cta{display:flex;flex-direction:column;gap:10px;margin-top:26px}' +
    '#mnav .cta a{border:0;text-align:center;border-radius:999px;padding:14px 20px;font-size:16px;background:rgba(255,255,255,.1)}' +
    '#mnav .cta a.p{background:#fff;color:#0D0D0F}' +
    'body.mlock{overflow:hidden}' +
    '@media(max-width:600px){.mb{display:flex}}' +
    'html.phone nav{height:112px}html.phone nav ul{display:none}html.phone nav .r .btn{display:none}' +
    'html.phone .mb{display:flex;width:112px;height:112px;margin-left:0;gap:14px}' +
    'html.phone .mb i{width:56px;height:5px;border-radius:3px}' +
    'html.phone .mb[aria-expanded=true] i:nth-child(1){transform:translateY(19px) rotate(45deg)}' +
    'html.phone .mb[aria-expanded=true] i:nth-child(3){transform:translateY(-19px) rotate(-45deg)}' +
    'html.phone #mnav{top:112px;padding:calc(8px*var(--k)) calc(22px*var(--k)) calc(48px*var(--k))}' +
    'html.phone #mnav a,html.phone #mnav .mh{font-size:calc(20px*var(--k));padding:calc(16px*var(--k)) 0}' +
    'html.phone #mnav .mh svg{width:calc(12px*var(--k));height:calc(12px*var(--k))}' +
    'html.phone #mnav .msub{padding:calc(4px*var(--k)) 0 calc(10px*var(--k)) calc(14px*var(--k))}' +
    'html.phone #mnav .msub a{font-size:calc(16px*var(--k));padding:calc(11px*var(--k)) 0}' +
    'html.phone #mnav .msub .gh{font-size:calc(11px*var(--k));padding:calc(14px*var(--k)) 0 calc(4px*var(--k))}' +
    'html.phone #mnav .cta{gap:calc(10px*var(--k));margin-top:calc(26px*var(--k))}' +
    'html.phone #mnav .cta a{font-size:calc(16px*var(--k));padding:calc(14px*var(--k)) calc(20px*var(--k))}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var chev = '<svg viewBox="0 0 10 10"><path d="M2 3.5l3 3 3-3" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';
  var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var txt = function (a) { var b = a.querySelector('b'); return (b || a).textContent.replace(/\s+/g, ' ').trim(); };
  var html = '';
  [].forEach.call(ul.children, function (li) {
    if (li.classList.contains('tf')) return;
    var a = li.querySelector(':scope > a');
    if (!a) return;
    var label = (a.childNodes[0] && a.childNodes[0].textContent || a.textContent).replace(/\s+/g, ' ').trim();
    var items = li.querySelectorAll('.mn i, .mn a');
    if (!items.length) { html += '<a href="' + a.getAttribute('href') + '">' + esc(label) + '</a>'; return; }
    html += '<button type="button" class="mh" aria-expanded="false">' + esc(label) + chev + '</button><div class="msub">';
    if (a.getAttribute('href')) html += '<a href="' + a.getAttribute('href') + '">Tout voir</a>';
    [].forEach.call(items, function (n) {
      if (n.tagName === 'I') html += '<div class="gh">' + esc(n.textContent) + '</div>';
      else html += '<a href="' + n.getAttribute('href') + '">' + esc(txt(n)) + '</a>';
    });
    html += '</div>';
  });
  var btns = right.querySelectorAll('a.btn');
  html += '<div class="cta">';
  [].forEach.call(btns, function (b) { html += '<a class="' + (b.classList.contains('g') ? '' : 'p') + '" href="' + b.getAttribute('href') + '">' + esc(b.textContent.trim()) + '</a>'; });
  html += '</div>';

  var panel = document.createElement('div'); panel.id = 'mnav'; panel.innerHTML = html; document.body.appendChild(panel);
  var burger = document.createElement('button');
  burger.type = 'button'; burger.className = 'mb'; burger.setAttribute('aria-label', 'Menu'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-controls', 'mnav');
  burger.innerHTML = '<i></i><i></i><i></i>';
  right.appendChild(burger);

  function set(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.classList.toggle('on', open);
    document.body.classList.toggle('mlock', open);
  }
  burger.addEventListener('click', function () { set(!panel.classList.contains('on')); });
  panel.addEventListener('click', function (e) {
    var h = e.target.closest('.mh');
    if (h) {
      var open = h.getAttribute('aria-expanded') !== 'true';
      h.setAttribute('aria-expanded', open ? 'true' : 'false');
      h.nextElementSibling.classList.toggle('on', open);
      return;
    }
    if (e.target.closest('a')) set(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  window.addEventListener('resize', function () { if (!PHONE && window.innerWidth > 600) set(false); });
})();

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
