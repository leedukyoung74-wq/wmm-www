/* 첫 화면의 도는 지구와 멈춤 단추. 영상은 화면이 다 뜬 뒤에만 받고, 데이터 절약·움직임 줄이기 설정이면 받지 않는다. */
(function () {
  var root = document.documentElement, button = document.querySelector('.w-still'), film = document.querySelector('.w-lens video');
  if (!button || !film) return;
  var calm = matchMedia('(prefers-reduced-motion:reduce)'), link = navigator.connection || {}, seen = true;
  function still() { return root.classList.contains('still') || calm.matches; }
  function play() { if (!film.src || still() || !seen) film.pause(); else film.play().then(function () { film.classList.add('on'); }, function () {}); }
  function load() {
    if (film.src || calm.matches || link.saveData || /2g/.test(link.effectiveType || '')) return;
    film.src = matchMedia('(max-width:800px)').matches ? film.dataset.srcM : film.dataset.src; play();
  }
  button.hidden = calm.matches;
  button.addEventListener('click', function () { button.setAttribute('aria-pressed', String(root.classList.toggle('still'))); play(); });
  calm.addEventListener('change', function () { button.hidden = calm.matches; load(); play(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (x) { seen = x[0].isIntersecting; play(); }).observe(film);
  if (document.readyState === 'complete') setTimeout(load, 400); else addEventListener('load', function () { setTimeout(load, 400); });
})();
