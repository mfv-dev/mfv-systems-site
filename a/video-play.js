/* Vidéos « au clic » : la vidéo ne démarre pas toute seule. Un bouton lecture s'affiche sur l'image ; un clic lance ou met en pause.
   S'applique aux vidéos marquées data-clic. */
(function () {
  [].forEach.call(document.querySelectorAll('video[data-clic]'), function (v) {
    v.removeAttribute('autoplay'); v.autoplay = false; v.pause();
    var box = v.parentElement; box.classList.add('vclic');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'vplay'; b.setAttribute('aria-label', 'Lire la vidéo');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
    box.appendChild(b);
    function sync() { box.classList.toggle('playing', !v.paused); b.setAttribute('aria-label', v.paused ? 'Lire la vidéo' : 'Mettre la vidéo en pause'); }
    function toggle() { if (v.paused) { if (v.hasAttribute('data-son') && !v.hasAttribute('data-vue')) v.muted = false; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    /* Fin de lecture : on revient à l'image d'attente claire (jamais d'écran noir), un clic relance */
    var end = null;
    function showEnd() { if (!end && v.getAttribute('poster')) { end = document.createElement('img'); end.className = 'vend'; end.alt = ''; end.src = v.getAttribute('poster'); box.insertBefore(end, b); } if (end) end.hidden = false; box.classList.add('ended'); }
    function hideEnd() { if (end) end.hidden = true; box.classList.remove('ended'); }
    v.addEventListener('ended', function () { showEnd(); sync(); });
    v.addEventListener('play', hideEnd);
    var tg = toggle; toggle = function () { if (v.ended) { v.currentTime = 0; } tg(); };
    b.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
    v.addEventListener('click', function () { toggle(); });
    if (box.addEventListener) box.addEventListener('click', function (e) { if (e.target.classList && e.target.classList.contains('vend')) toggle(); });
    v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
    /* data-vue : la vidéo démarre (sans le son, comme l'exigent les navigateurs) dès qu'on arrive dessus en scrollant ; un bouton active le son */
    if (v.hasAttribute('data-vue')) {
      v.muted = true; v.setAttribute('playsinline', '');
      var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'vsnd'; sb.setAttribute('aria-label', 'Activer le son');
      sb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="sp" d="M4 9v6h4l5 4V5L8 9z"/><path class="sw" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path class="sx" d="M16 9l5 6M21 9l-5 6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
      box.appendChild(sb);
      function syncSnd() { box.classList.toggle('muted', v.muted); sb.setAttribute('aria-label', v.muted ? 'Activer le son' : 'Couper le son'); }
      sb.addEventListener('click', function (e) { e.stopPropagation(); v.muted = !v.muted; syncSnd(); });
      syncSnd();
      var userPaused = false;
      v.addEventListener('pause', function () { if (!v.ended && document.visibilityState === 'visible' && v.__byUser) userPaused = true; });
      b.addEventListener('click', function () { v.__byUser = true; setTimeout(function () { v.__byUser = false; }, 50); });
      v.addEventListener('click', function () { v.__byUser = true; setTimeout(function () { v.__byUser = false; }, 50); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            if (en.isIntersecting) { if (v.paused && !userPaused && !v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
            else if (!v.paused) { v.pause(); }
          });
        }, { threshold: 0.55 }).observe(box);
      }
    }
  });
})();
