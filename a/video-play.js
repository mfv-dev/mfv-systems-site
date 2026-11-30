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
    function toggle() { if (v.paused) { if (v.hasAttribute('data-son')) v.muted = false; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    b.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
    v.addEventListener('click', toggle);
    v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
  });
})();
