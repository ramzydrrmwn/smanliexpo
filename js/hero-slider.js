/* =========================================================
   hero-slider.js
   Slideshow otomatis untuk bagian paling atas homepage.
   Setiap .hero__slide memiliki foto, judul, deskripsi, dan tombolnya sendiri.
   Tambah/kurangi slide cukup dengan duplikasi/hapus blok
   <div class="hero__slide">...</div> di index.html — progress bar
   di bawah akan otomatis menyesuaikan jumlahnya.
   ========================================================= */

(function(){
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const slides = Array.from(hero.querySelectorAll('.hero__slide'));
  const dotsWrap = hero.querySelector('.hero__dots');
  const prevBtn = hero.querySelector('[data-hero-prev]');
  const nextBtn = hero.querySelector('[data-hero-next]');
  if (slides.length === 0) return;

  let current = Math.max(0, slides.findIndex(s => s.classList.contains('is-active')));
  if (current === -1) current = 0;
  const AUTOPLAY_MS = 7000;
  let timer = null;
  let isPaused = false;
  let slideStartTime = 0;
  let remainingMs = AUTOPLAY_MS;

  // Bangun progress bar dots sesuai jumlah slide
  let dots = [];
  if (dotsWrap){
    dotsWrap.innerHTML = '';
    dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.className = 'hero__dot';
      b.type = 'button';
      b.setAttribute('aria-label', `Ke slide ${i + 1}`);
      b.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(b);
      return b;
    });
  }

  function render(){
    slides.forEach((s, i) => {
      const active = i === current;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', String(!active));
    });

    dots.forEach((d, i) => {
      d.classList.remove('is-active');
      if (i === current){
        // Trigger reflow supaya animasi progress bar mulai dari 0 lagi
        void d.offsetWidth;
        d.classList.add('is-active');
      }
      d.setAttribute('aria-current', i === current ? 'true' : 'false');
    });
  }

  function stopAutoplay(){
    if (timer){
      clearTimeout(timer);
      timer = null;
    }
  }

  function startAutoplay(resetRemaining){
    stopAutoplay();
    if (resetRemaining) remainingMs = AUTOPLAY_MS;
    if (slides.length <= 1 || isPaused) return;
    slideStartTime = Date.now();
    timer = setTimeout(next, remainingMs);
  }

  function goTo(index){
    current = (index + slides.length) % slides.length;
    render();
    startAutoplay(true);
  }

  function next(){ goTo(current + 1); }
  function prev(){ goTo(current - 1); }

  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  // Jeda autoplay & animasi progress saat mouse berada di atas hero
  hero.addEventListener('mouseenter', () => {
    if (isPaused) return;
    isPaused = true;
    hero.classList.add('is-paused');
    if (slideStartTime){
      remainingMs = Math.max(200, remainingMs - (Date.now() - slideStartTime));
    }
    stopAutoplay();
  });

  hero.addEventListener('mouseleave', () => {
    if (!isPaused) return;
    isPaused = false;
    hero.classList.remove('is-paused');
    startAutoplay(false);
  });

  // Dukungan geser (swipe) di layar sentuh
  let touchStartX = 0;
  let touchStartY = 0;
  hero.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, { passive: true });

  hero.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)){
      if (dx < 0) next();
      else prev();
    }
  }, { passive: true });

  // Dukungan tombol panah keyboard saat hero sedang fokus
  hero.setAttribute('tabindex', '-1');
  hero.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
  });

  render();
  startAutoplay(true);
})();
