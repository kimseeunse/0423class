/* =================================================
   Fresh Locker — Landing Page Scripts
   Toss-style interactions: text reveal, scroll progress,
   section dots, magnetic buttons, staggered reveals
   ================================================= */
(() => {
  'use strict';

  /* =====================================================
     0. TOSS-STYLE: Split .reveal-words into word masks
        Each word wrapped in .word-mask > .word-inner so
        the inner span can translateY from 110% → 0.
     ===================================================== */
  const revealEls = document.querySelectorAll('.reveal-words');
  revealEls.forEach((el) => {
    const text = el.textContent.trim();
    // Split by whitespace but preserve <br>-like breaks via text
    const words = text.split(/\s+/);
    el.innerHTML = '';
    words.forEach((word, idx) => {
      const mask = document.createElement('span');
      mask.className = 'word-mask';
      const inner = document.createElement('span');
      inner.className = 'word-inner';
      inner.textContent = word;
      // Stagger each word: 60ms apart
      inner.style.transitionDelay = (idx * 60) + 'ms';
      mask.appendChild(inner);
      el.appendChild(mask);
      if (idx < words.length - 1) {
        const space = document.createTextNode(' ');
        el.appendChild(space);
      }
    });
  });

  /* =====================================================
     1. GNB visibility
     ===================================================== */
  const gnb = document.getElementById('gnb');
  const HOVER_ZONE = 90;
  const HIDE_DELAY = 3000;
  let hideTimer = null;
  let currentSection = 1;

  function showGnb() {
    gnb.setAttribute('data-visible', 'true');
    clearTimeout(hideTimer);
  }

  function hideGnbNow() {
    if (currentSection === 1) return;
    gnb.setAttribute('data-visible', 'false');
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    if (currentSection === 1) return;
    hideTimer = setTimeout(hideGnbNow, HIDE_DELAY);
  }

  /* =====================================================
     2. TOSS-STYLE: Section tracking + dots
     ===================================================== */
  const sections = document.querySelectorAll('.section');
  const dots = document.querySelectorAll('.section-dots .dot');

  function setActiveDot(n) {
    dots.forEach((dot) => {
      const matches = parseInt(dot.dataset.section, 10) === n;
      dot.classList.toggle('active', matches);
    });
  }

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        const id = entry.target.id;
        if (!id) return;
        const n = parseInt(id.replace('section-', ''), 10);
        currentSection = n;
        setActiveDot(n);
        if (n === 1) {
          showGnb();
          clearTimeout(hideTimer);
        } else {
          hideGnbNow();
        }
      }
    });
  }, { threshold: [0.5] });

  sections.forEach((s) => sectionObserver.observe(s));

  /* Smooth scroll for section dots (prevent default hash jump) */
  dots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(dot.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* Mouse hover near top */
  document.addEventListener('mousemove', (e) => {
    if (currentSection === 1) return;
    if (e.clientY <= HOVER_ZONE) {
      showGnb();
    } else if (e.clientY > HOVER_ZONE + 40) {
      scheduleHide();
    }
  });

  gnb.addEventListener('mouseenter', showGnb);
  gnb.addEventListener('mouseleave', () => {
    if (currentSection !== 1) scheduleHide();
  });

  /* Scroll-up gesture (wheel) */
  let lastWheelAt = 0;
  document.addEventListener('wheel', (e) => {
    if (currentSection === 1) return;
    if (e.deltaY < 0) {
      const now = Date.now();
      if (now - lastWheelAt > 120) {
        showGnb();
        scheduleHide();
        lastWheelAt = now;
      }
    }
  }, { passive: true });

  /* Scroll-up gesture (touch) */
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (currentSection === 1) return;
    const deltaY = e.touches[0].clientY - touchStartY;
    if (deltaY > 20) {
      showGnb();
      scheduleHide();
    }
  }, { passive: true });

  /* =====================================================
     3. TOSS-STYLE: Top scroll progress bar
     ===================================================== */
  const progressBar = document.getElementById('scrollProgress');
  function updateProgress() {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight =
      (document.documentElement.scrollHeight || document.body.scrollHeight) -
      document.documentElement.clientHeight;
    const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    if (progressBar) {
      progressBar.style.setProperty('--progress', pct + '%');
    }
  }
  document.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* =====================================================
     4. Hamburger / mobile menu
     ===================================================== */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', () => {
    const open = !hamburger.classList.contains('active');
    hamburger.classList.toggle('active', open);
    mobileMenu.classList.toggle('active', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  /* =====================================================
     5. Reveal on scroll — .fade-in / .zoom-in / .stagger-children / .reveal-words
     ===================================================== */
  const revealTargets = document.querySelectorAll(
    '.fade-in, .zoom-in, .stagger-children, .reveal-words'
  );

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('visible'), delay);
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach((el) => revealObserver.observe(el));

  /* =====================================================
     6. Section 3 — Carousel
     ===================================================== */
  const track = document.getElementById('carouselTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');

  if (track && prevBtn && nextBtn) {
    const cards = Array.from(track.children);
    let activeIndex = 0;

    function updateCarousel() {
      const viewport = track.parentElement;
      const viewportWidth = viewport.clientWidth;
      const cardWidth = cards[0].offsetWidth;
      const gap = parseInt(getComputedStyle(track).gap, 10) || 24;

      const offset = (viewportWidth - cardWidth) / 2 - activeIndex * (cardWidth + gap);
      track.style.transform = `translateX(${offset}px)`;

      cards.forEach((c, i) => c.classList.toggle('active', i === activeIndex));

      prevBtn.disabled = activeIndex === 0;
      nextBtn.disabled = activeIndex === cards.length - 1;
    }

    prevBtn.addEventListener('click', () => {
      if (activeIndex > 0) { activeIndex--; updateCarousel(); }
    });
    nextBtn.addEventListener('click', () => {
      if (activeIndex < cards.length - 1) { activeIndex++; updateCarousel(); }
    });

    cards.forEach((card, i) => {
      card.addEventListener('click', () => {
        if (i !== activeIndex) {
          activeIndex = i;
          updateCarousel();
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (currentSection !== 3) return;
      if (e.key === 'ArrowLeft' && activeIndex > 0) { activeIndex--; updateCarousel(); }
      if (e.key === 'ArrowRight' && activeIndex < cards.length - 1) { activeIndex++; updateCarousel(); }
    });

    window.addEventListener('resize', updateCarousel);
    requestAnimationFrame(updateCarousel);
  }

  /* =====================================================
     7. Section 4 — Before/After comparison sliders
     ===================================================== */
  document.querySelectorAll('[data-slider]').forEach((box) => {
    const handle = box.querySelector('.comp-handle');
    let dragging = false;

    const setPos = (clientX) => {
      const rect = box.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      box.style.setProperty('--pos', pct + '%');
    };

    const startDrag = (e) => {
      dragging = true;
      e.preventDefault();
    };
    const onDrag = (e) => {
      if (!dragging) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      setPos(x);
    };
    const endDrag = () => { dragging = false; };

    handle.addEventListener('mousedown', startDrag);
    handle.addEventListener('touchstart', startDrag, { passive: false });
    window.addEventListener('mousemove', onDrag);
    window.addEventListener('touchmove', onDrag, { passive: false });
    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchend', endDrag);

    box.addEventListener('click', (e) => {
      if (e.target === handle) return;
      setPos(e.clientX);
    });
  });

  /* =====================================================
     8. Section 6 — Gallery hover expand
     ===================================================== */
  const gallery = document.getElementById('gallery');
  if (gallery) {
    const items = Array.from(gallery.querySelectorAll('.gallery-item'));
    const othersCount = items.length - 1;
    const otherGrow = (70 / othersCount).toFixed(3);
    const HOVER_GROW = 30;

    items.forEach((item) => {
      item.addEventListener('mouseenter', () => {
        items.forEach((el) => {
          if (el === item) {
            el.style.flexGrow = String(HOVER_GROW);
            el.style.transform = 'scale(1.06)';
            el.style.zIndex = '3';
            el.style.boxShadow = '0 16px 42px rgba(0, 0, 0, 0.14)';
          } else {
            el.style.flexGrow = otherGrow;
            el.style.transform = 'scale(0.95)';
            el.style.zIndex = '1';
            el.style.boxShadow = '';
          }
        });
      });
    });

    gallery.addEventListener('mouseleave', () => {
      items.forEach((el) => {
        el.style.flexGrow = '';
        el.style.transform = '';
        el.style.zIndex = '';
        el.style.boxShadow = '';
      });
    });
  }

  /* =====================================================
     9. Counter — real-time increment
     ===================================================== */
  const counterEl = document.getElementById('counterValue');
  let counterValue = 249041;

  function renderCounter() {
    if (!counterEl) return;
    counterEl.textContent = counterValue.toLocaleString('en-US');
    counterEl.classList.remove('tick');
    void counterEl.offsetWidth;
    counterEl.classList.add('tick');
  }

  function tickCounter() {
    counterValue += 1;
    renderCounter();
    const next = 500 + Math.random() * 1500;
    setTimeout(tickCounter, next);
  }

  if (counterEl) {
    renderCounter();
    setTimeout(tickCounter, 1200);
  }

  /* =====================================================
     10. TOSS-STYLE: Magnetic buttons
         On hover, button translates slightly toward cursor
     ===================================================== */
  const magneticBtns = document.querySelectorAll('.magnetic');
  const MAG_STRENGTH = 0.25;   // how much the button moves (0-1)
  const MAG_RADIUS = 120;      // px — zone around cursor to react

  magneticBtns.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < MAG_RADIUS) {
        btn.style.transform = `translate(${dx * MAG_STRENGTH}px, ${dy * MAG_STRENGTH}px)`;
      }
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  /* =====================================================
     11. Back to top
     ===================================================== */
  const btnTop = document.getElementById('btnTop');
  if (btnTop) {
    btnTop.addEventListener('click', () => {
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
