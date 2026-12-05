(() => {
  // ---------- Mobile nav ----------
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const navLinks = [...nav.querySelectorAll('a')];

  const setNav = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  navLinks.forEach((a) => a.addEventListener('click', () => setNav(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });

  // ---------- Header border + active link ----------
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Only in-page links (#team) take part; on the legal pages they are /#team.
  const inPage = navLinks.filter((a) => a.getAttribute('href').startsWith('#'));
  const sections = inPage
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  const setActive = (id) =>
    inPage.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));

  const updateActive = () => {
    const probe = window.scrollY + window.innerHeight * 0.35;
    let current = sections[0].id;
    for (const s of sections) if (s.offsetTop <= probe) current = s.id;
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    setActive(current);
  };
  if (sections.length) {
    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
  }

  // ---------- Testimonials carousel ----------
  // Auto-advances every 6 s, with a visible pause/play button (WCAG 2.2.2).
  // It starts paused for visitors who prefer reduced motion, and it holds
  // still while hovered or focused.
  const carousel = document.querySelector('.carousel');
  if (carousel) {
    const track = carousel.querySelector('.carousel-track');
    const slides = [...track.children];
    const dotsWrap = carousel.querySelector('.carousel-dots');
    const viewport = carousel.querySelector('.carousel-viewport');
    const pauseBtn = carousel.querySelector('.carousel-pause');
    let index = 0;
    let timer = null;
    let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let holding = false; // hover or focus inside the carousel

    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Show testimonial ${i + 1}`);
      b.addEventListener('click', () => go(i));
      dotsWrap.appendChild(b);
      return b;
    });

    const go = (i) => {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      slides.forEach((s, n) => {
        s.setAttribute('aria-hidden', String(n !== index));
        s.inert = n !== index;
      });
      dots.forEach((d, n) => d.setAttribute('aria-current', String(n === index)));
      sync();
    };

    const sync = () => {
      clearInterval(timer);
      timer = null;
      const running = !paused && !holding;
      if (running) timer = setInterval(() => go(index + 1), 6000);
      // Announce slide changes only when they are not automatic.
      viewport.setAttribute('aria-live', running ? 'off' : 'polite');
      pauseBtn.classList.toggle('is-paused', paused);
      pauseBtn.setAttribute('aria-label', paused ? 'Play testimonials' : 'Pause testimonials');
    };

    pauseBtn.addEventListener('click', () => { paused = !paused; sync(); });
    carousel.querySelector('.prev').addEventListener('click', () => go(index - 1));
    carousel.querySelector('.next').addEventListener('click', () => go(index + 1));
    carousel.addEventListener('mouseenter', () => { holding = true; sync(); });
    carousel.addEventListener('mouseleave', () => { holding = carousel.contains(document.activeElement); sync(); });
    carousel.addEventListener('focusin', () => { holding = true; sync(); });
    carousel.addEventListener('focusout', (e) => {
      if (!carousel.contains(e.relatedTarget)) { holding = carousel.matches(':hover'); sync(); }
    });

    // Swipe
    let startX = null;
    viewport.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    viewport.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
    viewport.addEventListener('pointercancel', () => { startX = null; });

    go(0);
  }

  // ---------- Contact form: intentionally does nothing ----------
  document.querySelector('.contact-form')?.addEventListener('submit', (e) => e.preventDefault());
})();
