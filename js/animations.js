/**
 * ANIMATIONS.JS
 * GSAP ScrollTrigger reveals, project card tilts, counter animations,
 * hero fade-in, and scroll-driven lighting effects
 */

(function () {
  gsap.registerPlugin(ScrollTrigger);

  // ── Hero Cinematic Entrance ───────────────────────────────────
  function initHero() {
    const tl = gsap.timeline({ delay: 0.3 });
    tl.to('.hero-eyebrow', {
      opacity: 1, y: 0, duration: 0.9, ease: 'power3.out'
    })
      .to('.hero-headline', {
        opacity: 1, y: 0, duration: 1.1, ease: 'power4.out'
      }, '-=0.5')
      .to('.hero-sub', {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out'
      }, '-=0.7')
      .to('.hero-cta', {
        opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'
      }, '-=0.6')
      .to('.hero-scroll-indicator', {
        opacity: 0.5, duration: 0.8
      }, '-=0.3');
  }

  // ── Generic Scroll Reveals ────────────────────────────────────
  function initScrollReveals() {
    // Stagger batch reveals
    ScrollTrigger.batch('.reveal-up', {
      onEnter: (els) => {
        gsap.to(els, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform'
        });
        els.forEach(el => el.classList.add('revealed'));
      },
      start: 'top 88%',
      once: true
    });
  }

  // ── Depth Orb Parallax on Scroll ─────────────────────────────
  function initDepthOrbs() {
    gsap.to('.orb-1', {
      y: -120,
      scrollTrigger: { trigger: '#hero', scrub: 1.5 }
    });
    gsap.to('.orb-2', {
      y: 80,
      scrollTrigger: { trigger: '#hero', scrub: 2 }
    });
    gsap.to('.orb-3', {
      y: -60,
      scrollTrigger: { trigger: '#hero', scrub: 1 }
    });
  }

  // ── About Stats Counter ───────────────────────────────────────
  function initCounters() {
    const counters = document.querySelectorAll('.stat-num');
    counters.forEach((el) => {
      const target = parseInt(el.getAttribute('data-target'), 10);
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 2,
            ease: 'power2.out',
            onUpdate() {
              el.textContent = Math.round(obj.val);
            }
          });
        }
      });
    });
  }

  // ── Project Card 3D Tilt on Hover ────────────────────────────
  function initCardTilts() {
    const cards = document.querySelectorAll('.project-card-3d');

    cards.forEach((card) => {
      const inner = card.querySelector('.card-inner');

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);

        gsap.to(inner, {
          rotateY: dx * 14,
          rotateX: -dy * 10,
          scale: 1.04,
          z: 20,
          boxShadow: `
            ${-dx * 20}px ${-dy * 15}px 60px rgba(43,155,255,0.18),
            0 30px 60px rgba(0,0,0,0.4)
          `,
          duration: 0.4,
          ease: 'power2.out',
          transformPerspective: 1000
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(inner, {
          rotateY: 0, rotateX: 0,
          scale: 1, z: 0,
          boxShadow: 'none',
          duration: 0.6,
          ease: 'power3.out'
        });
      });
    });
  }

  // ── Scroll-Driven Background Color Shift ─────────────────────
  function initBgShift() {
    // Subtle background hue shift as user navigates sections
    const sections = [
      { id: '#hero', from: '#05060F', to: '#05060F' },
      { id: '#about', from: '#05060F', to: '#060B1A' },
      { id: '#skills', from: '#060B1A', to: '#080C1A' },
      { id: '#projects', from: '#080C1A', to: '#070A18' },
      { id: '#contact', from: '#070A18', to: '#06081A' },
    ];

    sections.forEach((s) => {
      ScrollTrigger.create({
        trigger: s.id,
        start: 'top 50%',
        end: 'bottom 50%',
        onEnter: () => gsap.to('body', { backgroundColor: s.to, duration: 1.2, ease: 'none' }),
        onLeaveBack: () => gsap.to('body', { backgroundColor: s.from, duration: 1.2, ease: 'none' })
      });
    });
  }

  // ── Nav Scroll Effect ─────────────────────────────────────────
  function initNav() {
    const nav = document.getElementById('navbar');
    ScrollTrigger.create({
      start: 'top -60',
      onUpdate: (self) => {
        nav.classList.toggle('scrolled', self.scroll() > 60);
      }
    });
  }

  // ── Navbar Section Highlighting ───────────────────────────────
  function initNavHighlight() {
    const sections = ['about', 'skills', 'projects', 'contact'];
    sections.forEach(id => {
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 60%',
        end: 'bottom 60%',
        onEnter: () => highlightNav(id),
        onLeave: () => clearNav(),
        onEnterBack: () => highlightNav(id),
        onLeaveBack: () => clearNav(),
      });
    });
  }

  function highlightNav(id) {
    document.querySelectorAll('.nav-links a').forEach(a => {
      a.style.color = a.getAttribute('href') === `#${id}` ? 'var(--blue)' : '';
    });
  }
  function clearNav() {
    document.querySelectorAll('.nav-links a').forEach(a => { a.style.color = ''; });
  }

  // ── Skill Section Reveal ───────────────────────────────────────
  function initSkillChips() {
    gsap.from('.skill-chip', {
      opacity: 0, y: 30, scale: 0.85,
      stagger: 0.06,
      duration: 0.6,
      ease: 'back.out(1.7)',
      scrollTrigger: {
        trigger: '.skills-grid',
        start: 'top 85%',
        once: true
      }
    });
  }

  // ── Floating Cards Cinematic Reveal ───────────────────────────
  function initProjectCards() {
    gsap.from('.project-card-3d', {
      opacity: 0,
      y: 80,
      rotateX: 15,
      scale: 0.92,
      stagger: 0.12,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.projects-grid',
        start: 'top 80%',
        once: true
      }
    });
  }

  // ── Contact Form Button Ripple ────────────────────────────────
  function initRipples() {
    document.querySelectorAll('.btn-primary-glow, .btn-ghost, .social-btn').forEach(btn => {
      btn.addEventListener('click', function (e) {
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.cssText = `
          width: ${size}px; height: ${size}px;
          left: ${e.clientX - rect.left - size / 2}px;
          top: ${e.clientY - rect.top - size / 2}px;
        `;
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
      });
    });
  }

  // ── Smooth Scroll for Anchor Links ───────────────────────────
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  // ── Init all ──────────────────────────────────────────────────
  window.addEventListener('DOMContentLoaded', () => {
    initDepthOrbs();
    initScrollReveals();
    initCounters();
    initCardTilts();
    initBgShift();
    initNav();
    initNavHighlight();
    initSkillChips();
    initProjectCards();
    initRipples();
    initSmoothScroll();
  });

  // Hero runs after loader clears
  window.addEventListener('heroReady', initHero);

})();