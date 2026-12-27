/* =========================================================
   card-slider.js
   Slider horizontal reusable untuk bagian Berita (#berita)
   dan Info Lomba & Beasiswa (#info-lomba).
   Mendukung: tombol prev/next, swipe layar sentuh, drag mouse,
   dan indikator dot yang otomatis menyesuaikan jumlah halaman.
   ========================================================= */

(function(){
  const sliders = document.querySelectorAll('[data-card-slider]');
  if (!sliders.length) return;

  sliders.forEach(slider => {
    const track = slider.querySelector('[data-slider-track]');
    const prevBtn = slider.querySelector('[data-slider-prev]');
    const nextBtn = slider.querySelector('[data-slider-next]');
    const dotsWrap = slider.querySelector('[data-slider-dots]');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.update-card'));
    if (!cards.length) return;

    function getGap(){
      const style = window.getComputedStyle(track);
      return parseFloat(style.columnGap || style.gap) || 24;
    }

    function getStepWidth(){
      const cardWidth = cards[0].getBoundingClientRect().width;
      return cardWidth + getGap();
    }

    function getMaxScroll(){
      return Math.max(0, track.scrollWidth - track.clientWidth);
    }

    function getPageCount(){
      const maxScroll = getMaxScroll();
      if (maxScroll <= 4) return 1;
      return Math.ceil(maxScroll / getStepWidth()) + 1;
    }

    let dots = [];

    function buildDots(){
      if (!dotsWrap) return;
      const count = getPageCount();
      if (count === dots.length) return;

      dotsWrap.innerHTML = '';
      if (count <= 1){
        dots = [];
        return;
      }

      dots = Array.from({ length: count }, (_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'updates__dot';
        dot.setAttribute('aria-label', `Geser ke tampilan ${i + 1}`);
        dot.addEventListener('click', () => {
          const target = i === count - 1 ? getMaxScroll() : i * getStepWidth();
          track.scrollTo({ left: target, behavior: 'smooth' });
        });
        dotsWrap.appendChild(dot);
        return dot;
      });
    }

    function updateControls(){
      const maxScroll = getMaxScroll();
      const left = track.scrollLeft;

      if (prevBtn) prevBtn.disabled = left <= 4;
      if (nextBtn) nextBtn.disabled = left >= maxScroll - 4;

      if (dots.length){
        const step = getStepWidth();
        let activeIdx = Math.round(left / step);
        if (left >= maxScroll - 4) activeIdx = dots.length - 1;
        activeIdx = Math.max(0, Math.min(dots.length - 1, activeIdx));
        dots.forEach((d, i) => d.classList.toggle('is-active', i === activeIdx));
      }
    }

    function slideBy(direction){
      const step = getStepWidth();
      track.scrollBy({ left: direction * step, behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => slideBy(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => slideBy(1));

    // Update tombol & dots saat discroll
    let ticking = false;
    track.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateControls();
        ticking = false;
      });
    }, { passive: true });

    // Mouse drag-to-scroll di desktop
    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let moved = false;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (e.target.closest('a, button')) return;
      isDown = true;
      moved = false;
      startX = e.clientX;
      startScrollLeft = track.scrollLeft;
      track.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      track.scrollLeft = startScrollLeft - dx;
    });

    function endDrag(){
      if (!isDown) return;
      isDown = false;
      track.classList.remove('is-dragging');
    }

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Mencegah klik tautan tak sengaja setelah geser jauh
    track.addEventListener('click', (e) => {
      if (moved){
        e.preventDefault();
        moved = false;
      }
    }, true);

    // Rebuild dots saat ukuran layar berubah
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        buildDots();
        updateControls();
      }, 120);
    });

    buildDots();
    updateControls();
  });
})();
