// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-header nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', nav.classList.contains('open'));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  }

  // Count-up stat animation
  const stats = document.querySelectorAll('.stat .num[data-target]');
  if (stats.length && 'IntersectionObserver' in window) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = (el) => {
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      if (reduce) { el.textContent = target + suffix; return; }
      const duration = 1200;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    stats.forEach(s => io.observe(s));
  }

  // Simple reveal-on-scroll for cards/sections
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.style.opacity = 1; e.target.style.transform = 'none'; io2.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => {
      el.style.opacity = 0;
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity .6s ease, transform .6s ease';
      io2.observe(el);
    });
  }

  // Hero carousel (Home page — UAE / KSA / Egypt)
  const carousel = document.querySelector('#heroCarousel');
  if (carousel) {
    const track = carousel.querySelector('.hc-track');
    const slides = Array.from(carousel.querySelectorAll('.hc-slide'));
    const tabs = Array.from(carousel.querySelectorAll('.hc-tab'));
    const prevBtn = carousel.querySelector('.hc-prev');
    const nextBtn = carousel.querySelector('.hc-next');
    let current = 0;
    let timer = null;
    const AUTO_MS = 5000;

    const goTo = (index) => {
      current = (index + slides.length) % slides.length;
      if (track) track.style.transform = `translateX(-${current * (100 / slides.length)}%)`;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
      tabs.forEach((t, i) => t.classList.toggle('is-active', i === current));
    };

    const restartAutoplay = () => {
      if (timer) clearInterval(timer);
      timer = setInterval(() => goTo(current + 1), AUTO_MS);
    };

    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); restartAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); restartAutoplay(); });
    tabs.forEach((tab, i) => tab.addEventListener('click', () => {
      goTo(i);
      restartAutoplay();
      const country = tab.dataset.country;
      if (country && window.MenascoSetRegion) window.MenascoSetRegion(country, { silent: true });
    }));

    // Basic swipe support for touch devices (no hover-pause — keeps sliding continuously)
    let touchStartX = 0;
    carousel.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diff) > 40) {
        goTo(diff > 0 ? current - 1 : current + 1);
        restartAutoplay();
      }
    }, { passive: true });

    goTo(0);
    restartAutoplay();
  }

  // ------------------------------------------------------------------
  // Country order (UAE / KSA / Egypt) — set by the hero tabs, applied
  // to the Projects grid so the selected country's work shows first.
  // ------------------------------------------------------------------
  (function countryOrder() {
    const COUNTRIES = ['uae', 'ksa', 'egypt'];
    const STORAGE_KEY = 'menasco_region';

    const applyProjectOrder = (country) => {
      const grid = document.querySelector('[data-project-grid]');
      if (!grid) return;
      const cards = Array.from(grid.children).filter(el => el.hasAttribute('data-country'));
      if (!cards.length) return;
      const matched = cards.filter(c => c.dataset.country === country);
      const rest = cards.filter(c => c.dataset.country !== country);
      // Re-append in order: matched country's projects first, then the rest —
      // relative order within each group is preserved.
      [...matched, ...rest].forEach(c => grid.appendChild(c));
    };

    const setCountry = (country) => {
      if (!COUNTRIES.includes(country)) return;
      sessionStorage.setItem(STORAGE_KEY, country);
      applyProjectOrder(country);
    };
    window.MenascoSetRegion = setCountry;

    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved && COUNTRIES.includes(saved)) applyProjectOrder(saved);
  })();

  // ------------------------------------------------------------------
  // Strategic partners marquee — continuous auto-scroll + user drag/scroll
  // (no pause-on-hover; visitor can grab and scroll freely at any time)
  // ------------------------------------------------------------------
  (function partnersMarquee() {
    const marquee = document.querySelector('.clients-marquee');
    const track = marquee ? marquee.querySelector('.clients-track') : null;
    if (!marquee || !track) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;
    let autoPaused = false;
    let resumeTimer = null;
    const AUTO_SPEED = 0.55; // px per frame

    const halfWidth = () => track.scrollWidth / 2;
    const wrap = () => {
      const half = halfWidth();
      if (marquee.scrollLeft >= half) marquee.scrollLeft -= half;
      if (marquee.scrollLeft < 0) marquee.scrollLeft += half;
    };

    const tick = () => {
      if (!isDown && !autoPaused && !reduceMotion) {
        marquee.scrollLeft += AUTO_SPEED;
        wrap();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const pauseThenResume = () => {
      autoPaused = true;
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { autoPaused = false; }, 2200);
    };

    marquee.addEventListener('mousedown', (e) => {
      isDown = true;
      marquee.classList.add('dragging');
      startX = e.pageX;
      scrollStart = marquee.scrollLeft;
    });
    window.addEventListener('mouseup', () => {
      if (isDown) { isDown = false; marquee.classList.remove('dragging'); pauseThenResume(); }
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      marquee.scrollLeft = scrollStart - (e.pageX - startX);
      wrap();
    });

    marquee.addEventListener('touchstart', (e) => {
      isDown = true; startX = e.touches[0].pageX; scrollStart = marquee.scrollLeft;
    }, { passive: true });
    marquee.addEventListener('touchmove', (e) => {
      if (!isDown) return;
      marquee.scrollLeft = scrollStart - (e.touches[0].pageX - startX);
      wrap();
    }, { passive: true });
    marquee.addEventListener('touchend', () => { isDown = false; pauseThenResume(); });

    marquee.addEventListener('wheel', (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta !== 0) {
        marquee.scrollLeft += delta;
        wrap();
        pauseThenResume();
      }
    }, { passive: true });
  })();

  // ------------------------------------------------------------------
  // View-only document viewer (Guidelines / Sustainability PDFs)
  // Opens PDFs in an in-page frame with the native toolbar/download
  // controls suppressed, rather than triggering a file download.
  // ------------------------------------------------------------------
  (function docViewer() {
    const triggers = document.querySelectorAll('[data-view-doc]');
    if (!triggers.length) return;

    const viewer = document.createElement('div');
    viewer.className = 'doc-viewer';
    viewer.id = 'docViewer';
    viewer.innerHTML = `
      <div class="doc-viewer-frame">
        <div class="doc-viewer-bar">
          <span class="dv-title" id="docViewerTitle">Document</span>
          <button type="button" id="docViewerClose" aria-label="Close">✕</button>
        </div>
        <div class="doc-viewer-body">
          <iframe id="docViewerFrame" title="Document viewer"></iframe>
        </div>
      </div>`;
    document.body.appendChild(viewer);

    const frame = document.getElementById('docViewerFrame');
    const titleEl = document.getElementById('docViewerTitle');
    const closeBtn = document.getElementById('docViewerClose');

    const open = (url, title) => {
      frame.src = url + '#toolbar=0&navpanes=0';
      titleEl.textContent = title || 'Document';
      viewer.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      viewer.classList.remove('is-open');
      document.body.style.overflow = '';
      frame.src = '';
    };

    triggers.forEach(t => t.addEventListener('click', (e) => {
      e.preventDefault();
      open(t.getAttribute('data-view-doc'), t.getAttribute('data-doc-title'));
    }));
    closeBtn.addEventListener('click', close);
    viewer.addEventListener('click', (e) => { if (e.target === viewer) close(); });
  })();

  // Contact form (static demo — no backend wired up)
  const form = document.querySelector('#contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const note = document.querySelector('#form-note');
      if (note) note.textContent = 'Thanks — this is a design preview, so the form isn\u2019t connected yet. Please email info@menascouae.com directly for now.';
    });
  }
});
