'use strict';

/* ──────────────────────────────────────────────────────────────
   GSAP SETUP
   ────────────────────────────────────────────────────────────── */
gsap.registerPlugin(ScrollTrigger);

window.history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ──────────────────────────────────────────────────────────────
   LENIS
   ────────────────────────────────────────────────────────────── */
let lenis;

function initLenis() {
  lenis = new Lenis({
    duration: 1.35,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
    touchMultiplier: 1.4,
  });

  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.on('scroll', ScrollTrigger.update);
}

/* ──────────────────────────────────────────────────────────────
   PRELOAD
   ────────────────────────────────────────────────────────────── */
function preloadImages(selector) {
  return Promise.all(
    Array.from(document.querySelectorAll(selector)).map(img =>
      img.complete
        ? Promise.resolve()
        : new Promise(r => { img.onload = r; img.onerror = r; })
    )
  );
}

/* ──────────────────────────────────────────────────────────────
   LOADER
   ────────────────────────────────────────────────────────────── */
function initLoader(onComplete) {
  const loader    = document.getElementById('loader');
  const bar       = document.querySelector('.loader__bar');
  const countEl   = document.getElementById('loader-count');
  const words     = Array.from(document.querySelectorAll('.loader__word'));

  if (prefersReducedMotion) {
    loader.style.display = 'none';
    onComplete();
    return;
  }

  // Animate words cycling
  words.forEach((w, i) => gsap.set(w, { y: i === 0 ? 0 : 30, opacity: i === 0 ? 1 : 0 }));

  let wordIdx = 0;
  const cycleWords = () => {
    const current = words[wordIdx];
    wordIdx = (wordIdx + 1) % words.length;
    const next = words[wordIdx];
    gsap.to(current, { opacity: 0, y: -28, duration: 0.38, ease: 'power2.in' });
    gsap.fromTo(next, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.38, ease: 'power2.out', delay: 0.3 });
  };
  const wordTimer = setInterval(cycleWords, 620);

  const counter = { val: 0 };

  const tl = gsap.timeline({
    onComplete() {
      clearInterval(wordTimer);
      gsap.to(loader, {
        yPercent: -100,
        duration: 1.15,
        ease: 'expo.inOut',
        onComplete() {
          loader.style.display = 'none';
          requestAnimationFrame(() => {
            ScrollTrigger.refresh();
            onComplete();
          });
        }
      });
    }
  });

  tl.to(bar, { width: '100%', duration: 2.1, ease: 'power2.inOut' })
    .to(counter, {
      val: 100,
      duration: 2.1,
      ease: 'power2.inOut',
      onUpdate() { countEl.textContent = Math.round(counter.val); }
    }, '<');
}

/* ──────────────────────────────────────────────────────────────
   CURSOR
   ────────────────────────────────────────────────────────────── */
function initCursor() {
  if ('ontouchstart' in window) return;

  const dot  = document.querySelector('.cursor__dot');
  const ring = document.querySelector('.cursor__ring');
  if (!dot || !ring) return;

  const qX = gsap.quickTo(ring, 'x', { duration: 0.52, ease: 'power3' });
  const qY = gsap.quickTo(ring, 'y', { duration: 0.52, ease: 'power3' });

  window.addEventListener('mousemove', e => {
    gsap.set(dot, { x: e.clientX, y: e.clientY });
    qX(e.clientX);
    qY(e.clientY);
  });

  document.querySelectorAll('a, button, .portfolio__card, select, input, textarea')
    .forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor--hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor--hover'));
    });
}

/* ──────────────────────────────────────────────────────────────
   NAVIGATION
   ────────────────────────────────────────────────────────────── */
function initNav() {
  const dots     = document.querySelectorAll('.nav__dot');
  const chapters = document.querySelectorAll('.chapter');

  gsap.from('#main-nav', { opacity: 0, y: -18, duration: 1, delay: 0.25, ease: 'power2.out' });

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const num = entry.target.id.split('-')[1];
      dots.forEach(d => d.classList.remove('active'));
      const active = document.querySelector(`[data-chapter="${num}"]`);
      if (active) active.classList.add('active');
    });
  }, { threshold: 0.3 });

  chapters.forEach(ch => io.observe(ch));
}

/* ──────────────────────────────────────────────────────────────
   HERO
   ────────────────────────────────────────────────────────────── */
function initHero() {
  const bg       = document.querySelector('.hero__bg');
  const eyebrow  = document.querySelector('.hero__eyebrow');
  const lines    = document.querySelectorAll('.hero__line');
  const tagline  = document.querySelector('.hero__tagline');
  const cta      = document.querySelector('.hero__cta');
  const hint     = document.querySelector('.hero__scroll-hint');

  if (prefersReducedMotion) {
    gsap.set([eyebrow, lines, tagline, cta, hint], { opacity: 1 });
    return;
  }

  gsap.set([eyebrow, lines, tagline, cta, hint], { opacity: 0 });
  gsap.set([eyebrow, lines, tagline, cta], { yPercent: 28 });

  gsap.timeline({ delay: 0.1 })
    .to(bg,      { scale: 1.0, duration: 2.8, ease: 'power2.out' })
    .to(eyebrow, { opacity: 1, yPercent: 0, duration: 1, ease: 'power3.out' }, '-=2.5')
    .to(lines,   { opacity: 1, yPercent: 0, duration: 1.2, stagger: 0.14, ease: 'power3.out' }, '-=1.9')
    .to(tagline, { opacity: 1, yPercent: 0, duration: 1, ease: 'power3.out' }, '-=0.9')
    .to(cta,     { opacity: 1, yPercent: 0, duration: 0.8, ease: 'power3.out' }, '-=0.7')
    .to(hint,    { opacity: 1, duration: 0.8 }, '-=0.4');

  // BG parallax
  gsap.to(bg, {
    yPercent: 22,
    ease: 'none',
    scrollTrigger: {
      trigger: '#chapter-0',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    }
  });

  // Content fades as user starts scrolling
  gsap.to('.hero__content', {
    opacity: 0, yPercent: -10,
    ease: 'none',
    scrollTrigger: {
      trigger: '#chapter-0',
      start: 'top top',
      end: '38% top',
      scrub: true,
    }
  });
}

/* ──────────────────────────────────────────────────────────────
   INTRO
   ────────────────────────────────────────────────────────────── */
function initIntro() {
  if (prefersReducedMotion) return;

  gsap.timeline({
    scrollTrigger: {
      trigger: '#chapter-1',
      start: 'top 72%',
      toggleActions: 'play none none reverse',
    }
  })
    .from('.intro__image-frame',          { xPercent: -7, opacity: 0, duration: 1.2, ease: 'power3.out' })
    .from('.intro__text-col .chapter-label', { yPercent: 18, opacity: 0, duration: 0.75 }, '-=0.8')
    .from('.intro__text-col .section-title', { yPercent: 18, opacity: 0, duration: 1, ease: 'power3.out' }, '-=0.55')
    .from('.body-text',                   { yPercent: 15, opacity: 0, duration: 0.85 }, '-=0.5')
    .from('.stat',                        { yPercent: 18, opacity: 0, stagger: 0.12, duration: 0.65 }, '-=0.4');

  // Portrait parallax
  gsap.to('.intro__image-frame img', {
    yPercent: -10,
    ease: 'none',
    scrollTrigger: {
      trigger: '#chapter-1',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    }
  });
}

/* ──────────────────────────────────────────────────────────────
   PORTFOLIO — horizontal filmstrip
   ────────────────────────────────────────────────────────────── */
function initPortfolio() {
  const section  = document.getElementById('chapter-2');
  const pinEl    = document.getElementById('portfolio-pin');
  const track    = document.getElementById('portfolio-track');
  const progress = document.getElementById('portfolio-progress');
  const label    = document.getElementById('portfolio-label');
  const cards    = gsap.utils.toArray('.portfolio__card');

  function getScrollAmt() {
    return -(track.scrollWidth - window.innerWidth);
  }

  function setSectionHeight() {
    section.style.height = window.innerHeight + Math.abs(getScrollAmt()) + 'px';
  }

  setSectionHeight();

  const st = gsap.to(track, {
    x: getScrollAmt,
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${Math.abs(getScrollAmt())}`,
      pin: pinEl,
      scrub: 1.1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate(self) {
        progress.style.width = self.progress * 100 + '%';
        const idx = Math.min(Math.round(self.progress * (cards.length - 1)), cards.length - 1);
        label.textContent =
          String(idx + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
      }
    }
  });

  // Per-card image zoom triggered by containerAnimation
  if (!prefersReducedMotion) {
    cards.forEach(card => {
      const img = card.querySelector('img');
      ScrollTrigger.create({
        trigger: card,
        containerAnimation: st,
        start: 'left right',
        end: 'left 50%',
        onEnter:     () => gsap.to(img, { scale: 1.0, duration: 0.9, ease: 'power2.out' }),
        onLeaveBack: () => gsap.to(img, { scale: 1.12, duration: 0.75, ease: 'power2.out' }),
      });
    });
  } else {
    cards.forEach(c => { c.querySelector('img').style.transform = 'scale(1)'; });
  }

  // Recalculate on resize
  let resizeId;
  window.addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(() => {
      setSectionHeight();
      ScrollTrigger.refresh();
    }, 200);
  });
}

/* ──────────────────────────────────────────────────────────────
   JOURNAL
   ────────────────────────────────────────────────────────────── */
function initJournal() {
  if (prefersReducedMotion) return;

  gsap.from('.journal__card', {
    y: 55, opacity: 0, stagger: 0.14, duration: 0.9, ease: 'power3.out',
    scrollTrigger: {
      trigger: '#chapter-3',
      start: 'top 72%',
      toggleActions: 'play none none reverse',
    }
  });
}

/* ──────────────────────────────────────────────────────────────
   CONTACT
   ────────────────────────────────────────────────────────────── */
function initContact() {
  if (prefersReducedMotion) return;

  const bgImg = document.querySelector('.contact__bg-wrapper img');

  gsap.timeline({
    scrollTrigger: {
      trigger: '#chapter-4',
      start: 'top 65%',
      toggleActions: 'play none none reverse',
    }
  })
    .from(bgImg,                            { scale: 1.18, duration: 1.5, ease: 'power2.out' })
    .from('.contact__inner .chapter-label', { opacity: 0, yPercent: 18, duration: 0.75 }, '-=1')
    .from('.contact__inner .section-title', { opacity: 0, yPercent: 18, duration: 1 }, '-=0.6')
    .from('.form__field',                   { opacity: 0, yPercent: 16, stagger: 0.09, duration: 0.72 }, '-=0.5')
    .from('#submit-btn',                    { opacity: 0, yPercent: 16, duration: 0.6 }, '-=0.3');

  gsap.to(bgImg, {
    yPercent: 12,
    ease: 'none',
    scrollTrigger: {
      trigger: '#chapter-4',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    }
  });
}

/* ──────────────────────────────────────────────────────────────
   TIMELINE — scroll journey
   ────────────────────────────────────────────────────────────── */
function initTimeline() {
  const section = document.getElementById('chapter-timeline');
  if (!section) return;

  // Line fill: grows from 0% to 100% as the section scrolls through the center
  gsap.to('.timeline__fill', {
    height: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      scrub: 0.6,
    }
  });

  // Per-item: one scrubbed timeline covers enter → hold → exit
  // This avoids two competing ScrollTriggers fighting over opacity.
  gsap.utils.toArray('.timeline__item').forEach(item => {
    const photo = item.querySelector('.timeline__photo');
    const node  = item.querySelector('.timeline__node');
    const isLeft = item.classList.contains('timeline__item--left');

    if (!photo) return;

    if (!prefersReducedMotion) {
      // Keyframes: 0-30% enter, 30-75% hold, 75-100% exit
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: photo,
          start: 'top 95%',   // photo bottom enters viewport
          end: 'top -20%',    // photo top is 20% above viewport
          scrub: 0.8,
        }
      });

      tl.fromTo(photo,
        { opacity: 0, x: isLeft ? -55 : 55 },
        { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out' }
      )
      .to(photo, { duration: 0.45 })             // hold visible
      .to(photo, { opacity: 0, y: -20, duration: 0.25, ease: 'power1.in' });
    }

    // Node lights up while the photo is in its visible zone
    if (node) {
      ScrollTrigger.create({
        trigger: photo,
        start: 'top 72%',
        end: 'top -20%',
        onEnter:     () => node.classList.add('is-lit'),
        onLeave:     () => node.classList.remove('is-lit'),
        onEnterBack: () => node.classList.add('is-lit'),
        onLeaveBack: () => node.classList.remove('is-lit'),
      });
    }
  });
}

/* ──────────────────────────────────────────────────────────────
   FORM
   ────────────────────────────────────────────────────────────── */
function initForm() {
  document.querySelectorAll('.form__field input, .form__field select, .form__field textarea')
    .forEach(field => {
      const line = field.nextElementSibling;
      if (!line || !line.classList.contains('field__line')) return;

      field.addEventListener('focus', () =>
        gsap.to(line, { width: '100%', duration: 0.42, ease: 'power2.out' })
      );
      field.addEventListener('blur', () => {
        if (!field.value)
          gsap.to(line, { width: 0, duration: 0.3, ease: 'power2.in' });
      });
    });

  document.getElementById('contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const btn = document.getElementById('submit-btn');
    gsap.to(btn, {
      scale: 0.95, duration: 0.08, yoyo: true, repeat: 1,
      onComplete() {
        btn.textContent = 'Bericht verzonden — dank je!';
        btn.disabled = true;
      }
    });
  });
}

/* ──────────────────────────────────────────────────────────────
   SCROLL-TO
   ────────────────────────────────────────────────────────────── */
function initScrollTo() {
  document.querySelectorAll('[data-scroll-to]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.scrollTo);
      if (target && lenis) lenis.scrollTo(target, { duration: 2, easing: t => 1 - Math.pow(1 - t, 4) });
    });
  });

  document.querySelectorAll('.nav__dot').forEach(dot => {
    dot.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById(`chapter-${dot.dataset.chapter}`);
      if (target && lenis) lenis.scrollTo(target, { duration: 1.8, easing: t => 1 - Math.pow(1 - t, 3) });
    });
  });

  const logoLink = document.querySelector('.logo__link');
  if (logoLink) {
    logoLink.addEventListener('click', e => {
      e.preventDefault();
      if (lenis) lenis.scrollTo(0, { duration: 2 });
    });
  }
}

/* ──────────────────────────────────────────────────────────────
   BOOT
   ────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initLenis();

  preloadImages('.hero__bg').then(() => {
    initLoader(() => {
      initCursor();
      initNav();
      initHero();
      initIntro();
      initPortfolio();
      initJournal();
      initContact();
      initTimeline();
      initForm();
      initScrollTo();
    });
  });
});
