/**
 * MAIN.JS
 * Loader, cursor glow, mobile menu, theme toggle,
 * ambient sound toggle, contact form, and final polish
 */

(function () {

  // ─────────────────────────────────────────────────────────────
  // LOADER
  // ─────────────────────────────────────────────────────────────
  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loaderBar');

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 18 + 4;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      loaderBar.style.width = '100%';

      setTimeout(() => {
        gsap.to(loader, {
          opacity: 0,
          y: -30,
          duration: 0.9,
          ease: 'power3.in',
          onComplete: () => {
            loader.style.display = 'none';
            document.body.style.overflow = '';
            window.dispatchEvent(new Event('heroReady'));
          }
        });
      }, 400);
    } else {
      loaderBar.style.width = progress + '%';
    }
  }, 100);

  document.body.style.overflow = 'hidden';

  // ─────────────────────────────────────────────────────────────
  // CURSOR GLOW
  // ─────────────────────────────────────────────────────────────
  const cursorGlow = document.getElementById('cursor-glow');
  if (cursorGlow && window.innerWidth > 768) {
    let cx = 0, cy = 0;
    let tx = 0, ty = 0;

    document.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
    });

    function animateCursor() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      cursorGlow.style.left = cx + 'px';
      cursorGlow.style.top = cy + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Expand cursor on interactive elements
    const interactives = 'a, button, .project-card-3d, .skill-chip, .social-btn, .icon-btn, #skillsCanvas';
    document.querySelectorAll(interactives).forEach(el => {
      el.addEventListener('mouseenter', () => {
        gsap.to(cursorGlow, { width: 500, height: 500, duration: 0.4, ease: 'power2.out' });
      });
      el.addEventListener('mouseleave', () => {
        gsap.to(cursorGlow, { width: 300, height: 300, duration: 0.4, ease: 'power2.out' });
      });
    });

    // Click pulse
    document.addEventListener('mousedown', () => {
      gsap.to(cursorGlow, { scale: 0.7, duration: 0.15 });
    });
    document.addEventListener('mouseup', () => {
      gsap.to(cursorGlow, { scale: 1, duration: 0.3, ease: 'elastic.out(1,0.5)' });
    });
  }

  // ─────────────────────────────────────────────────────────────
  // MOBILE MENU
  // ─────────────────────────────────────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger?.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
    const spans = hamburger.querySelectorAll('span');
    const isOpen = mobileMenu.classList.contains('open');
    gsap.to(spans[0], { rotate: isOpen ? 45 : 0, y: isOpen ? 7 : 0, duration: 0.3 });
    gsap.to(spans[1], { opacity: isOpen ? 0 : 1, duration: 0.2 });
    gsap.to(spans[2], { rotate: isOpen ? -45 : 0, y: isOpen ? -7 : 0, duration: 0.3 });
  });

  document.querySelectorAll('.mob-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      const spans = hamburger.querySelectorAll('span');
      gsap.to(spans[0], { rotate: 0, y: 0, duration: 0.3 });
      gsap.to(spans[1], { opacity: 1, duration: 0.2 });
      gsap.to(spans[2], { rotate: 0, y: 0, duration: 0.3 });
    });
  });

  // ─────────────────────────────────────────────────────────────
  // THEME TOGGLE
  // ─────────────────────────────────────────────────────────────
  const themeBtn = document.getElementById('themeBtn');
  const themeIcon = themeBtn?.querySelector('i');
  let isLight = false;

  themeBtn?.addEventListener('click', () => {
    isLight = !isLight;
    document.body.classList.toggle('light-mode', isLight);
    themeIcon.className = isLight ? 'fa fa-moon' : 'fa fa-sun';
    gsap.fromTo(themeBtn, { scale: 0.8, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.4, ease: 'back.out(1.7)' });
  });

  // ─────────────────────────────────────────────────────────────
  // AMBIENT SOUND TOGGLE
  // ─────────────────────────────────────────────────────────────
  const soundBtn = document.getElementById('soundBtn');
  const soundIcon = soundBtn?.querySelector('i');
  let audioCtx = null;
  let isSoundOn = false;
  let droneNode = null;
  let gainNode = null;

  soundBtn?.addEventListener('click', () => {
    if (!isSoundOn) {
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

        // Create ambient drone: three layered oscillators
        gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 2);
        gainNode.connect(audioCtx.destination);

        const frequencies = [55, 82.5, 110];
        droneNode = frequencies.map(freq => {
          const osc = audioCtx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const oscGain = audioCtx.createGain();
          oscGain.gain.value = 0.5;
          osc.connect(oscGain);
          oscGain.connect(gainNode);
          osc.start();
          return osc;
        });

        isSoundOn = true;
        soundIcon.className = 'fa fa-volume-high';
      } catch (e) {
        console.warn('Audio not supported:', e);
      }
    } else {
      if (gainNode) gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
      setTimeout(() => {
        droneNode?.forEach(o => { try { o.stop(); } catch (_) { } });
      }, 1100);
      isSoundOn = false;
      soundIcon.className = 'fa fa-volume-xmark';
    }
    gsap.fromTo(soundBtn, { scale: 0.8 }, { scale: 1, duration: 0.4, ease: 'back.out(1.7)' });
  });

  // ─────────────────────────────────────────────────────────────
  // CONTACT FORM
  // ─────────────────────────────────────────────────────────────
  const form = document.getElementById('contactForm');
  const sendBtn = document.getElementById('sendBtn');
  const sendBtnText = document.getElementById('sendBtnText');
  const sendBtnIcon = document.getElementById('sendBtnIcon');
  const formSuccess = document.getElementById('formSuccess');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName')?.value.trim();
    const email = document.getElementById('contactEmail')?.value.trim();
    const message = document.getElementById('contactMessage')?.value.trim();

    if (!name || !email || !message) {
      // Shake invalid fields
      form.querySelectorAll(':invalid').forEach(input => {
        gsap.to(input, {
          x: [0, -6, 6, -4, 4, 0],
          duration: 0.4,
          ease: 'none'
        });
      });
      return;
    }

    // Animate send
    sendBtnText.textContent = 'Sending...';
    sendBtnIcon.className = 'fa fa-spinner fa-spin';
    sendBtn.disabled = true;
    gsap.to(sendBtn, { scale: 0.97, duration: 0.2 });

    // Simulate API call
    await new Promise(r => setTimeout(r, 1600));

    gsap.to(sendBtn, {
      scale: 1,
      duration: 0.3,
      ease: 'back.out(1.7)',
      onComplete: () => {
        sendBtnText.textContent = 'Message Sent!';
        sendBtnIcon.className = 'fa fa-check';
        formSuccess.classList.remove('hidden');
        gsap.from(formSuccess, { opacity: 0, y: 10, duration: 0.5 });
        setTimeout(() => {
          form.reset();
          sendBtnText.textContent = 'Send Message';
          sendBtnIcon.className = 'fa fa-paper-plane';
          sendBtn.disabled = false;
          formSuccess.classList.add('hidden');
        }, 4000);
      }
    });
  });

  // ─────────────────────────────────────────────────────────────
  // SECTION VISIBILITY: lazy init skills canvas on enter
  // ─────────────────────────────────────────────────────────────
  const skillsSection = document.getElementById('skills');
  if (skillsSection) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          // Skills canvas is already running; just remove observer
          io.disconnect();
        }
      });
    }, { threshold: 0.1 });
    io.observe(skillsSection);
  }

  // ─────────────────────────────────────────────────────────────
  // FOOTER YEAR
  // ─────────────────────────────────────────────────────────────
  const yearEl = document.querySelector('.footer-port p');
  if (yearEl) yearEl.textContent = yearEl.textContent.replace('2026', new Date().getFullYear());

})();