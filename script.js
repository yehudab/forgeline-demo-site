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

  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  const setActive = (id) =>
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));

  const updateActive = () => {
    const probe = window.scrollY + window.innerHeight * 0.35;
    let current = sections[0].id;
    for (const s of sections) if (s.offsetTop <= probe) current = s.id;
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    setActive(current);
  };
  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();

  // ---------- Testimonials carousel ----------
  const carousel = document.querySelector('.carousel');
  const track = carousel.querySelector('.carousel-track');
  const slides = [...track.children];
  const dotsWrap = carousel.querySelector('.carousel-dots');
  let index = 0;
  let timer = null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', `Show testimonial ${i + 1}`);
    b.addEventListener('click', () => { go(i); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });

  const go = (i) => {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((s, n) => s.setAttribute('aria-hidden', String(n !== index)));
    dots.forEach((d, n) => d.setAttribute('aria-selected', String(n === index)));
  };

  const start = () => { if (!reduceMotion) timer = setInterval(() => go(index + 1), 6000); };
  const stop = () => { clearInterval(timer); timer = null; };
  const restart = () => { stop(); start(); };

  carousel.querySelector('.prev').addEventListener('click', () => { go(index - 1); restart(); });
  carousel.querySelector('.next').addEventListener('click', () => { go(index + 1); restart(); });
  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);
  carousel.addEventListener('focusin', stop);
  carousel.addEventListener('focusout', start);

  // Swipe
  let startX = null;
  const viewport = carousel.querySelector('.carousel-viewport');
  viewport.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  viewport.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); restart(); }
    startX = null;
  });
  viewport.addEventListener('pointercancel', () => { startX = null; });

  go(0);
  start();

  // ---------- Contact form: intentionally does nothing ----------
  document.querySelector('.contact-form').addEventListener('submit', (e) => e.preventDefault());
})();
