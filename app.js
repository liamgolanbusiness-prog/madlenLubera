/* מדלן לוברה — interactions & motion */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ───── shrink nav on scroll ───── */
  const nav = $('.nav');
  let lastScroll = 0;
  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('is-shrunk', y > 24);
    lastScroll = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ───── mobile menu ───── */
  const burger = $('.nav__burger');
  const mobileMenu = $('#mobile-menu');
  if (burger && mobileMenu) {
    const setOpen = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      mobileMenu.classList.toggle('is-open', open);
      mobileMenu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      setOpen(!open);
    });
    $$('.mobile-menu a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  /* ───── reveal on scroll (IntersectionObserver) ───── */
  const revealEls = $$('.reveal, .reveal-up, .reveal-word');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || '0', 10);
          setTimeout(() => el.classList.add('is-visible'), delay);
          io.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ───── parallax: hero orbs & visual card ───── */
  const orbs = $$('.hero .orb');
  const heroVisual = $('.hero__visual');
  let ticking = false;
  const onParallax = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      orbs.forEach((orb, i) => {
        const speed = (i + 1) * 0.08;
        orb.style.transform = `translateY(${y * speed}px)`;
      });
      if (heroVisual) {
        heroVisual.style.transform = `translateY(calc(-50% + ${y * 0.12}px))`;
      }
      ticking = false;
    });
  };
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', onParallax, { passive: true });
  }

  /* ───── 3D tilt on hero card (mouse) ───── */
  const card = $('.card3d');
  const visual = $('.hero__visual');
  if (card && visual && window.matchMedia('(hover: hover)').matches) {
    visual.addEventListener('mousemove', (e) => {
      const rect = visual.getBoundingClientRect();
      const cx = (e.clientX - rect.left) / rect.width - 0.5;
      const cy = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${-cx * 14 - 6}deg) rotateX(${cy * 14 + 6}deg)`;
      card.style.transition = 'transform .15s linear';
    });
    visual.addEventListener('mouseleave', () => {
      card.style.transition = 'transform .8s cubic-bezier(.22,.61,.36,1)';
      card.style.transform = '';
    });
  }

  /* ───── current year in footer ───── */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ───── smooth scroll for in-page links (offset for sticky nav) ───── */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const navH = nav ? nav.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 12;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ───── form: WhatsApp handoff ───── */
  const form = $('.contact__form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const phone = (data.get('phone') || '').toString().trim();
      const service = (data.get('service') || '').toString().trim();
      const message = (data.get('message') || '').toString().trim();
      const note = form.querySelector('.form-note');

      if (!name || !phone) {
        if (note) note.textContent = 'נא למלא שם וטלפון.';
        return;
      }

      const lines = [
        'היי מדלן! 👋',
        `שמי: ${name}`,
        `טלפון: ${phone}`,
        `מתעניינת ב: ${service}`,
        message ? `הודעה: ${message}` : ''
      ].filter(Boolean).join('\n');

      const url = `https://wa.me/972528895369?text=${encodeURIComponent(lines)}`;
      if (note) {
        note.classList.add('is-success');
        note.textContent = 'נהדר! פותחת לך וואטסאפ עם הפרטים…';
      }
      setTimeout(() => window.open(url, '_blank', 'noopener'), 350);
    });
  }

  /* ───── lazy scroll-progress accent (top of page) ───── */
  // (kept minimal — no extra DOM noise)

})();
