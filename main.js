/* ═══════════════════════════════════════════
   NOVA RESTORATION — main.js
═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Navbar scroll ──────────────────────────
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // ── Hamburger ──────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  // Cierra el menú al hacer clic en un enlace
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // ── Reveal on scroll ───────────────────────
  const revealEls = document.querySelectorAll(
    '.service-card, .gallery-item, .why-feat, .stat-card, .testimonial-card, .contact-item, .section-header'
  );
  revealEls.forEach(el => el.classList.add('reveal'));

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const delay = e.target.dataset.delay || 0;
        setTimeout(() => e.target.classList.add('visible'), +delay);
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObs.observe(el));

  // ── Filtro galería ─────────────────────────
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      galleryItems.forEach(item => {
        const cat = item.dataset.cat;
        const show = filter === 'all' || cat === filter;
        item.classList.toggle('hidden', !show);
      });
    });
  });

  // ── Estadísticas animadas ──────────────────
  const statNums = document.querySelectorAll('.stat-num');
  const ringFills = document.querySelectorAll('.ring-fill');

  function animateStats() {
    statNums.forEach((el, i) => {
      const target = +el.dataset.target;
      const duration = 1600;
      const step = target / (duration / 16);
      let current = 0;
      const interval = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.round(current);
        if (current >= target) clearInterval(interval);
      }, 16);
    });

    // Anillos SVG
    const ringValues = document.querySelectorAll('.stat-ring');
    ringValues.forEach((wrap, i) => {
      const value = +wrap.dataset.value;
      const fill = wrap.querySelector('.ring-fill');
      const circumference = 264; // 2π * 42
      const offset = circumference - (value / 100) * circumference;
      requestAnimationFrame(() => {
        fill.style.strokeDashoffset = offset;
      });
    });
  }

  const statsSection = document.getElementById('nosotros');
  let statsAnimated = false;
  const statsObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !statsAnimated) {
      statsAnimated = true;
      animateStats();
      statsObs.disconnect();
    }
  }, { threshold: 0.3 });
  if (statsSection) statsObs.observe(statsSection);

  // ── Carrusel testimonios ───────────────────
  const track   = document.getElementById('carouselTrack');
  const dotsWrap = document.getElementById('carouselDots');
  const prevBtn  = document.getElementById('prevBtn');
  const nextBtn  = document.getElementById('nextBtn');

  if (track) {
    const cards = track.querySelectorAll('.testimonial-card');
    let current = 0;
    let autoTimer;

    // Crear dots
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Ir al testimonio ${i+1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });

    function getVisible() {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 600)  return 2;
      return 1;
    }

    function goTo(idx) {
      const visible = getVisible();
      const max = Math.max(0, cards.length - visible);
      current = Math.min(Math.max(idx, 0), max);
      const cardWidth = cards[0].offsetWidth + 24; // gap
      track.style.transform = `translateX(-${current * cardWidth}px)`;
      dotsWrap.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
    }

    prevBtn.addEventListener('click', () => { clearInterval(autoTimer); goTo(current - 1); startAuto(); });
    nextBtn.addEventListener('click', () => { clearInterval(autoTimer); goTo(current + 1); startAuto(); });

    function startAuto() {
      autoTimer = setInterval(() => {
        const visible = getVisible();
        const max = Math.max(0, cards.length - visible);
        goTo(current < max ? current + 1 : 0);
      }, 4500);
    }
    startAuto();
    window.addEventListener('resize', () => goTo(current), { passive: true });

    // Touch / swipe
    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        clearInterval(autoTimer);
        goTo(diff > 0 ? current + 1 : current - 1);
        startAuto();
      }
    }, { passive: true });
  }

  // ── Formulario de contacto ─────────────────
  const form  = document.getElementById('contactForm');
  const toast = document.getElementById('toast');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = document.getElementById('nombre').value.trim();
      const email  = document.getElementById('email').value.trim();
      if (!nombre || !email) return;

      // Aquí iría la llamada AJAX real al backend
      toast.classList.add('show');
      form.reset();
      setTimeout(() => toast.classList.remove('show'), 4000);
    });
  }

  // ── Active nav link on scroll ──────────────
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  const activeObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navAnchors.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === '#' + e.target.id) {
            a.style.color = 'var(--neon)';
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => activeObs.observe(s));

});
