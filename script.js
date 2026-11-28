(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menú móvil ---------- */
  const menuButton = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('#mobile-menu');
  const menuLabel = menuButton ? menuButton.querySelector('.sr-only') : null;

  const setMenu = (open) => {
    if (!menuButton || !mobileMenu) return;
    menuButton.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (menuLabel) menuLabel.textContent = open ? 'Cerrar menú' : 'Abrir menú';
  };

  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', () => {
      setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    });
    mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuButton.focus();
      }
    });
    window.matchMedia('(min-width: 921px)').addEventListener('change', (e) => {
      if (e.matches) setMenu(false);
    });
  }

  /* ---------- Animaciones de entrada ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- FAQ (acordeón accesible) ---------- */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const button = item.querySelector('.faq-q');
    if (!button) return;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      item.classList.toggle('is-open', open);
    });
  });

  /* ---------- Demo con pestañas ---------- */
  const tablist = document.querySelector('.demo-tabs');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

    const activate = (tab, focus) => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
        t.classList.toggle('is-active', selected);
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (!panel) return;
        panel.hidden = !selected;
        panel.classList.toggle('is-active', selected);
      });
      if (focus) tab.focus();
      if (!focus && tablist.scrollWidth > tablist.clientWidth) {
        tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab, false));
      tab.addEventListener('keydown', (e) => {
        const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        if (e.key in keys) {
          e.preventDefault();
          activate(tabs[(i + keys[e.key] + tabs.length) % tabs.length], true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          activate(tabs[0], true);
        } else if (e.key === 'End') {
          e.preventDefault();
          activate(tabs[tabs.length - 1], true);
        }
      });
    });
  }

  /* ---------- CTA fijo inferior (móvil) ---------- */
  const stickyCta = document.querySelector('.mobile-sticky-cta');
  const hero = document.querySelector('.hero');
  const offer = document.querySelector('#oferta');
  const finalCta = document.querySelector('.final-cta');

  if (stickyCta && hero && 'IntersectionObserver' in window) {
    const state = { hero: true, offer: false, final: false };
    const stickyLink = stickyCta.querySelector('a');

    const update = () => {
      const visible = !state.hero && !state.offer && !state.final;
      stickyCta.classList.toggle('is-visible', visible);
      stickyCta.setAttribute('aria-hidden', String(!visible));
      if (stickyLink) stickyLink.setAttribute('tabindex', visible ? '0' : '-1');
    };

    const watch = (el, key) => {
      if (!el) return;
      new IntersectionObserver(
        ([entry]) => {
          state[key] = entry.isIntersecting;
          update();
        },
        { threshold: 0.15 }
      ).observe(el);
    };

    // El hero se considera "visible" mientras el botón principal sigue en pantalla.
    const heroCta = hero.querySelector('.hero-actions') || hero;
    new IntersectionObserver(
      ([entry]) => {
        state.hero = entry.isIntersecting || entry.boundingClientRect.top > 0;
        update();
      },
      { threshold: 0 }
    ).observe(heroCta);
    watch(offer, 'offer');
    watch(finalCta, 'final');
  }

  /* ---------- Enlaces de checkout: garantizar apertura segura ---------- */
  document.querySelectorAll('a[data-checkout]').forEach((link) => {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });
})();
