/* =========================================================
   ASHFORD & VALE — MAIN.JS
   Lenis + GSAP ScrollTrigger + SplitType + Cursor + Particles
========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  gsap.registerPlugin(ScrollTrigger);

  /* ---------------------------------------------------------
     1. PRELOADER
  --------------------------------------------------------- */
  const preloader = document.getElementById('preloader');
  const preloaderBar = preloader.querySelector('.preloader-bar span');

  const preloadTl = gsap.timeline({
    onComplete: () => {
      preloader.style.pointerEvents = 'none';
      initHeroIntro();
    }
  });
  preloadTl
    .to(preloaderBar, { width: '100%', duration: 1.2, ease: 'power2.inOut' })
    .to(preloader.querySelector('.preloader-mark'), { opacity: 0, duration: .3 }, '-=.2')
    .to(preloader, { yPercent: -100, duration: .8, ease: 'power4.inOut' }, '-=.1');

  /* ---------------------------------------------------------
     2. LENIS SMOOTH SCROLL
  --------------------------------------------------------- */
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.2,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  // Anchor link support
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        lenis.scrollTo(id, { offset: 0, duration: 1.4 });
        mobileMenu.classList.remove('open');
      }
    });
  });

  /* ---------------------------------------------------------
     3. CUSTOM CURSOR
  --------------------------------------------------------- */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    gsap.set(cursorDot, { x: mouseX, y: mouseY });
  });

  gsap.ticker.add(() => {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    gsap.set(cursorRing, { x: ringX, y: ringY });
  });

  document.querySelectorAll('[data-cursor="link"]').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hover-link'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover-link'));
  });
  document.querySelectorAll('[data-cursor="cta"]').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hover-cta'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover-cta'));
  });

  /* Button ripple */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.left = (e.clientX - rect.left) + 'px';
      ripple.style.top = (e.clientY - rect.top) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------------------------------------------------------
     4. HEADER SCROLL STATE + MOBILE MENU
  --------------------------------------------------------- */
  const siteHeader = document.getElementById('siteHeader');
  ScrollTrigger.create({
    start: 60,
    end: 99999,
    onUpdate: (self) => {
      siteHeader.classList.toggle('scrolled', self.scroll() > 60);
    }
  });

  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  navToggle.addEventListener('click', () => mobileMenu.classList.toggle('open'));

  /* ---------------------------------------------------------
     5. GRAIN CANVAS
  --------------------------------------------------------- */
  const grainCanvas = document.getElementById('grain');
  const gctx = grainCanvas.getContext('2d');
  function resizeGrain() {
    grainCanvas.width = window.innerWidth;
    grainCanvas.height = window.innerHeight;
  }
  resizeGrain();
  window.addEventListener('resize', resizeGrain);

  function drawGrain() {
    const w = grainCanvas.width, h = grainCanvas.height;
    const imageData = gctx.createImageData(w, h);
    const buffer = new Uint32Array(imageData.data.buffer);
    for (let i = 0; i < buffer.length; i++) {
      const v = (Math.random() * 255) | 0;
      buffer[i] = (255 << 24) | (v << 16) | (v << 8) | v;
    }
    gctx.putImageData(imageData, 0, 0);
  }
  let grainFrame = 0;
  function grainLoop() {
    grainFrame++;
    if (grainFrame % 3 === 0) drawGrain(); // throttle for perf
    requestAnimationFrame(grainLoop);
  }
  grainLoop();

  /* ---------------------------------------------------------
     6. FLOATING PARTICLES
  --------------------------------------------------------- */
  const pCanvas = document.getElementById('particles');
  const pctx = pCanvas.getContext('2d');
  let particles = [];

  function resizeParticles() {
    pCanvas.width = window.innerWidth;
    pCanvas.height = window.innerHeight;
  }
  resizeParticles();
  window.addEventListener('resize', resizeParticles);

  function initParticles() {
    particles = [];
    const count = window.innerWidth < 768 ? 25 : 55;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * pCanvas.width,
        y: Math.random() * pCanvas.height,
        r: Math.random() * 1.6 + 0.4,
        speedY: Math.random() * 0.25 + 0.05,
        speedX: (Math.random() - 0.5) * 0.15,
        alpha: Math.random() * 0.4 + 0.1,
      });
    }
  }
  initParticles();
  window.addEventListener('resize', initParticles);

  function drawParticles() {
    pctx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    particles.forEach(p => {
      p.y -= p.speedY;
      p.x += p.speedX;
      if (p.y < -10) { p.y = pCanvas.height + 10; p.x = Math.random() * pCanvas.width; }
      pctx.beginPath();
      pctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      pctx.fillStyle = `rgba(199,167,106,${p.alpha})`;
      pctx.fill();
    });
    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  /* ---------------------------------------------------------
     7. HERO INTRO TIMELINE
  --------------------------------------------------------- */
  function initHeroIntro() {
    const heroLines = document.querySelectorAll('.hero-headline .line');
    const splitLines = heroLines.forEach(line => {
      const split = new SplitType(line, { types: 'lines,words' });
      gsap.set(split.words, { yPercent: 120, opacity: 0 });
    });

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.to('.hero-smoke', { opacity: 1, duration: 1.6 }, 0)
      .to('.gavel', { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 0.2)
      .to('.hero-type-line', {
        opacity: 1, duration: 1.4, stagger: 0.15,
        onStart: function () { gsap.set(this.targets(), { '--stroke-opacity': 1 }); }
      }, 0.1);

    heroLines.forEach((line, i) => {
      const words = line.querySelectorAll('.word');
      tl.to(words, {
        yPercent: 0, opacity: 1, duration: 1, stagger: 0.04, ease: 'power4.out'
      }, 0.5 + i * 0.12);
    });

    tl.fromTo('.hero-sub', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1 }, 0.9)
      .fromTo('.hero-actions', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1 }, 1.05)
      .fromTo('.scroll-cue', { opacity: 0 }, { opacity: 1, duration: 1 }, 1.2);
  }

  gsap.set('.hero-type-line', { opacity: 0 });

  /* ---------------------------------------------------------
     8. HERO SCROLL PARALLAX
  --------------------------------------------------------- */
  gsap.to('.gavel', {
    rotateY: 360,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
  });
  gsap.to('.gavel', {
    y: 120, scale: 0.85, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
  });
  document.querySelectorAll('.hero-type-line').forEach(line => {
    const speed = parseFloat(line.dataset.speed) || 0.5;
    gsap.to(line, {
      yPercent: -30 * speed, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
  });
  gsap.to('.hero-foot', {
    opacity: 0, y: -60, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: 1 }
  });

  /* ---------------------------------------------------------
     9. GENERIC HEADING / TEXT SPLIT REVEALS
  --------------------------------------------------------- */
  document.querySelectorAll('.reveal-heading').forEach(heading => {
    const split = new SplitType(heading, { types: 'lines', tagName: 'span' });
    gsap.set(split.lines, { overflow: 'hidden', display: 'block' });
    gsap.from(split.lines, {
      yPercent: 110, opacity: 0, duration: 1, stagger: 0.1, ease: 'power4.out',
      scrollTrigger: { trigger: heading, start: 'top 85%' }
    });
  });

  document.querySelectorAll('.eyebrow, .who-desc, .why-text p, .form-note').forEach(el => {
    gsap.fromTo(el, { opacity: 0, y: 24 }, {
      opacity: 1, y: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%' }
    });
  });

  /* ---------------------------------------------------------
     10. WHO WE ARE — MASK REVEAL + PARALLAX
  --------------------------------------------------------- */
  gsap.fromTo('.who-image-mask', { clipPath: 'inset(0 0 100% 0)' }, {
    clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'power4.inOut',
    scrollTrigger: { trigger: '.who', start: 'top 70%' }
  });
  gsap.to('.who-image', {
    yPercent: -12, ease: 'none',
    scrollTrigger: { trigger: '.who', start: 'top bottom', end: 'bottom top', scrub: 1 }
  });
  gsap.fromTo('.who-frame', { opacity: 0, x: -20, y: -20 }, {
    opacity: 1, x: 0, y: 0, duration: 1, delay: .3,
    scrollTrigger: { trigger: '.who', start: 'top 70%' }
  });
  gsap.fromTo('.btn-outline', { opacity: 0, y: 20 }, {
    opacity: 1, y: 0, duration: .8,
    scrollTrigger: { trigger: '.who-text .btn-outline', start: 'top 92%' }
  });

  /* ---------------------------------------------------------
     11. PRACTICE CARDS STAGGER
  --------------------------------------------------------- */
  gsap.fromTo('.practice-card', { opacity: 0, y: 50 }, {
    opacity: 1, y: 0, duration: .9, stagger: 0.08, ease: 'power3.out',
    scrollTrigger: { trigger: '.practice-grid', start: 'top 85%' }
  });

  /* ---------------------------------------------------------
     12. ATTORNEYS — HORIZONTAL SCROLL (PINNED)
  --------------------------------------------------------- */
  const track = document.getElementById('attorneysTrack');
  function initAttorneysScroll() {
    const scrollDist = track.scrollWidth - window.innerWidth + (window.innerWidth * 0.06);
    gsap.to(track, {
      x: -scrollDist, ease: 'none',
      scrollTrigger: {
        trigger: '.attorneys',
        start: 'top top',
        end: () => '+=' + scrollDist,
        scrub: 1,
        pin: true,
        invalidateOnRefresh: true
      }
    });
  }
  initAttorneysScroll();

  gsap.fromTo('.attorney-card', { opacity: 0, y: 30 }, {
    opacity: 1, y: 0, duration: .8, stagger: 0.1,
    scrollTrigger: { trigger: '.attorneys', start: 'top 60%' }
  });

  /* ---------------------------------------------------------
     13. CASE RESULTS — COUNTERS
  --------------------------------------------------------- */
  document.querySelectorAll('.stat-num').forEach(num => {
    const target = parseFloat(num.dataset.target);
    const suffix = num.dataset.suffix || '';
    const prefix = num.dataset.prefix || '';
    const counter = { val: 0 };
    ScrollTrigger.create({
      trigger: num,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(counter, {
          val: target, duration: 2, ease: 'power2.out',
          onUpdate: () => { num.textContent = prefix + Math.floor(counter.val) + suffix; }
        });
      }
    });
  });

  /* ---------------------------------------------------------
     14. WHY CHOOSE US — ALTERNATING CLIP REVEAL
  --------------------------------------------------------- */
  document.querySelectorAll('.why-row').forEach(row => {
    const visual = row.querySelector('.why-visual');
    const text = row.querySelector('.why-text');
    gsap.fromTo(visual, { clipPath: 'inset(0 0 100% 0)' }, {
      clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power4.inOut',
      scrollTrigger: { trigger: row, start: 'top 75%' }
    });
    gsap.fromTo(text, { opacity: 0, y: 40 }, {
      opacity: 1, y: 0, duration: 1, delay: .2, ease: 'power3.out',
      scrollTrigger: { trigger: row, start: 'top 75%' }
    });
    gsap.to(visual.querySelector('.why-image'), {
      yPercent: -10, ease: 'none',
      scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: 1 }
    });
  });

  /* ---------------------------------------------------------
     15. TESTIMONIALS — STAGGER
  --------------------------------------------------------- */
  gsap.fromTo('.testi-card', { opacity: 0, y: 50, scale: .97 }, {
    opacity: 1, y: 0, scale: 1, duration: .9, stagger: 0.15, ease: 'power3.out',
    scrollTrigger: { trigger: '.testi-grid', start: 'top 85%' }
  });

  /* ---------------------------------------------------------
     16. INSIGHTS — REVEAL
  --------------------------------------------------------- */
  gsap.fromTo('.insight-card', { opacity: 0, y: 50 }, {
    opacity: 1, y: 0, duration: .9, stagger: 0.12, ease: 'power3.out',
    scrollTrigger: { trigger: '.insights-grid', start: 'top 85%' }
  });

  /* ---------------------------------------------------------
     17. TIMELINE — LINE GROWTH + ITEM REVEAL
  --------------------------------------------------------- */
  gsap.to('.timeline-line-fill', {
    height: '100%', ease: 'none',
    scrollTrigger: { trigger: '.timeline-track', start: 'top 60%', end: 'bottom 80%', scrub: 1 }
  });
  document.querySelectorAll('.timeline-item').forEach(item => {
    gsap.fromTo(item, { opacity: 0, x: -30 }, {
      opacity: 1, x: 0, duration: .8, ease: 'power3.out',
      scrollTrigger: { trigger: item, start: 'top 85%' }
    });
  });

  /* ---------------------------------------------------------
     18. CONTACT — FORM + MAP REVEAL
  --------------------------------------------------------- */
  gsap.fromTo('.contact-form', { opacity: 0, y: 40 }, {
    opacity: 1, y: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.contact-form', start: 'top 85%' }
  });
  gsap.fromTo('.contact-map', { opacity: 0, scale: .95 }, {
    opacity: 1, scale: 1, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.contact-map', start: 'top 90%' }
  });
  gsap.fromTo('.office-info > div', { opacity: 0, y: 20 }, {
    opacity: 1, y: 0, duration: .8, stagger: 0.1,
    scrollTrigger: { trigger: '.office-info', start: 'top 90%' }
  });

  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('.btn-gold span');
    const original = btn.textContent;
    btn.textContent = 'Inquiry Sent';
    gsap.fromTo(contactForm.querySelector('.btn-gold'), { scale: 1 }, { scale: 1.03, duration: .2, yoyo: true, repeat: 1 });
    setTimeout(() => { btn.textContent = original; contactForm.reset(); }, 2600);
  });

  /* ---------------------------------------------------------
     19. SECTION BLEND TRANSITIONS (fade/blur between sections)
  --------------------------------------------------------- */
  document.querySelectorAll('main > section').forEach(section => {
    gsap.fromTo(section,
      { opacity: 0.4, filter: 'blur(6px)', scale: 0.985 },
      {
        opacity: 1, filter: 'blur(0px)', scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top bottom', end: 'top 55%', scrub: true,
        }
      }
    );
  });

  /* ---------------------------------------------------------
     20. REFRESH ON LOAD
  --------------------------------------------------------- */
  window.addEventListener('load', () => ScrollTrigger.refresh());
});
