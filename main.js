/* =========================================================
   AREPITA FAST FOOD — Interacciones (sin dependencias)
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = reduceMotion ? 'auto' : 'smooth';

  /* ---------- Año en el pie ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Encabezado fijo: sombra al desplazarse ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menú móvil ---------- */
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');

  const closeNav = () => {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });

    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------- Animaciones de entrada ---------- */
  const revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        entry.target.style.transitionDelay = (delay * 110) + 'ms';
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealables.forEach(el => revealObserver.observe(el));
  } else {
    revealables.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Enlace activo del encabezado ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  /* ---------- Carrusel del menú ---------- */
  const track = document.getElementById('carouselTrack');
  const prev = document.getElementById('carouselPrev');
  const next = document.getElementById('carouselNext');
  const dotsWrap = document.getElementById('carouselDots');

  if (track && prev && next) {
    const cards = Array.from(track.querySelectorAll('.menu-card'));
    let pages = 1;

    const cardStep = () => {
      const first = cards[0];
      if (!first) return 220;
      const style = getComputedStyle(track);
      return first.getBoundingClientRect().width + parseFloat(style.columnGap || style.gap || 18);
    };

    const visibleCards = () => Math.max(1, Math.floor(track.clientWidth / cardStep()));
    const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);

    const buildDots = () => {
      if (!dotsWrap) return;
      pages = Math.max(1, Math.ceil(cards.length / visibleCards()));
      dotsWrap.innerHTML = '';
      for (let i = 0; i < pages; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Ir a la página ' + (i + 1) + ' de ' + pages);
        dot.addEventListener('click', () => {
          track.scrollTo({ left: maxScroll() * (i / Math.max(1, pages - 1)), behavior: smooth });
        });
        dotsWrap.appendChild(dot);
      }
      updateControls();
    };

    const updateControls = () => {
      const position = track.scrollLeft;
      const last = maxScroll();
      prev.disabled = position <= 4;
      next.disabled = position >= last - 4;
      if (dotsWrap) {
        const active = pages <= 1 ? 0 : Math.round((position / Math.max(1, last)) * (pages - 1));
        Array.from(dotsWrap.children).forEach((dot, i) => {
          dot.classList.toggle('is-active', i === active);
          dot.setAttribute('aria-current', i === active ? 'true' : 'false');
        });
      }
    };

    const move = (direction) => {
      track.scrollBy({ left: direction * cardStep() * Math.max(1, visibleCards() - 1), behavior: smooth });
    };

    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));

    track.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', buildDots);

    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    });

    /* Arrastre con ratón */
    let dragging = false;
    let startX = 0;
    let startScroll = 0;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true;
      startX = e.clientX;
      startScroll = track.scrollLeft;
      track.style.cursor = 'grabbing';
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
      track.style.cursor = '';
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const delta = e.clientX - startX;
      if (Math.abs(delta) > 4) track.scrollLeft = startScroll - delta;
    });
    track.addEventListener('dragstart', e => e.preventDefault());

    buildDots();
    updateControls();
  }
})();
