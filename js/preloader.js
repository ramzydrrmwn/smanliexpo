/* =========================================================
   preloader.js
   Mengatur durasi, keluar halus, dan click-to-skip untuk
   animasi pembuka logo ECS (#ecs-preloader).
   ========================================================= */

(function(){
  const preloader = document.getElementById('ecs-preloader');
  if (!preloader) return;

  // Jika ingin animasi hanya tampil 1x per sesi browser, ubah false -> true
  const SHOW_ONCE_PER_SESSION = false;
  const SESSION_KEY = 'ecs_preloader_seen';

  if (SHOW_ONCE_PER_SESSION){
    try{
      if (sessionStorage.getItem(SESSION_KEY) === '1'){
        preloader.remove();
        return;
      }
      sessionStorage.setItem(SESSION_KEY, '1');
    }catch(e){}
  }

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MIN_DURATION_MS = prefersReduced ? 250 : 1900;
  const MAX_DURATION_MS = 3500;
  const startTime = Date.now();
  let dismissed = false;

  document.body.classList.add('is-preloading');

  function dismiss(){
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add('is-done');
    preloader.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-preloading');

    setTimeout(() => {
      if (preloader.parentNode) preloader.remove();
    }, 750);
  }

  function scheduleDismiss(){
    const elapsed = Date.now() - startTime;
    const wait = Math.max(0, MIN_DURATION_MS - elapsed);
    setTimeout(dismiss, wait);
  }

  // Mulai hitungan keluar setelah halaman selesai dimuat
  if (document.readyState === 'complete'){
    scheduleDismiss();
  }else{
    window.addEventListener('load', scheduleDismiss, { once: true });
  }

  // Failsafe agar pengunjung tidak pernah tertahan di layar intro
  setTimeout(dismiss, MAX_DURATION_MS);

  // Klik di mana saja pada layar intro untuk langsung masuk
  preloader.addEventListener('click', dismiss, { once: true });
})();
