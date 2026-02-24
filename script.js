(function () {
  'use strict';

  // ----- Scroll-triggered animations -----
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -8% 0px',
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Optional: stop observing after visible for performance
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  function initScrollAnimations() {
    document.querySelectorAll('[data-animate]').forEach((el) => {
      observer.observe(el);
    });
  }

  // ----- Testimonial slider -----
  function initTestimonials() {
    const track = document.querySelector('.testimonial-track');
    const dots = document.querySelectorAll('.testimonial-dots button');
    const cards = document.querySelectorAll('.testimonial-card');
    if (!track || !dots.length) return;

    let index = 0;
    const total = cards.length;

    function goTo(i) {
      index = ((i % total) + total) % total;
      const card = cards[index];
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      }
      dots.forEach((dot, d) => {
        dot.setAttribute('aria-selected', d === index ? 'true' : 'false');
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => goTo(i));
    });

    let autoplay = setInterval(() => goTo(index + 1), 6000);

    function onScroll() {
      const cardWidth = (cards[0]?.offsetWidth ?? 420) + 24;
      index = Math.round(track.scrollLeft / cardWidth);
      index = Math.max(0, Math.min(index, total - 1));
      dots.forEach((dot, d) => {
        dot.setAttribute('aria-selected', d === index ? 'true' : 'false');
      });
      clearInterval(autoplay);
      autoplay = setInterval(() => goTo(index + 1), 6000);
    }
    track.addEventListener('scroll', onScroll, { passive: true });
  }

  // ----- Mobile menu + close on nav link click -----
  function initMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');
    if (!toggle || !nav) return;

    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
      document.body.classList.remove('menu-open');
    }

    function openMenu() {
      toggle.setAttribute('aria-expanded', 'true');
      nav.classList.add('is-open');
      document.body.classList.add('menu-open');
    }

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      if (expanded) closeMenu();
      else openMenu();
    });

    // Close menu when any nav or footer link is clicked
    document.querySelectorAll('.nav a, .footer-nav a').forEach((link) => {
      link.addEventListener('click', () => {
        if (nav.classList.contains('is-open')) closeMenu();
      });
    });
  }

  // ----- Contact form: submit via mailto -----
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = (form.querySelector('[name="name"]') || {}).value || '';
      const email = (form.querySelector('[name="email"]') || {}).value || '';
      const subject = (form.querySelector('[name="subject"]') || {}).value || 'Project Inquiry';
      const message = (form.querySelector('[name="message"]') || {}).value || '';
      const body = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message;
      const mailto = 'mailto:hello@codizn.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      window.location.href = mailto;
    });
  }

  // ----- Hero parallax on scroll -----
  function initParallax() {
    const heroBg = document.querySelector('.hero-bg');
    if (!heroBg) return;

    let ticking = false;

    function update() {
      const y = window.scrollY || window.pageYOffset || 0;
      const clamped = Math.max(0, Math.min(y, 500));
      const translate = clamped * 0.2 * -1;
      heroBg.style.transform = `translateY(${translate}px)`;
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // ----- Stat counters -----
  function initStatCounters() {
    const stats = document.querySelectorAll('.stat-value[data-count]');
    if (!stats.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (el.dataset.animated === 'true') {
            obs.unobserve(el);
            return;
          }
          el.dataset.animated = 'true';
          const target = parseInt(el.dataset.count, 10) || 0;
          const hasPlus = el.textContent.trim().endsWith('+');
          const duration = 1200;
          const start = performance.now();

          function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const value = Math.floor(progress * target);
            const padded = value.toString().padStart(2, '0');
            el.textContent = padded + (hasPlus ? '+' : '');
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              el.textContent =
                target.toString().padStart(2, '0') + (hasPlus ? '+' : '');
            }
          }

          requestAnimationFrame(tick);
          obs.unobserve(el);
        });
      },
      { threshold: 0.6 }
    );

    stats.forEach((el) => obs.observe(el));
  }

  // ----- Header scroll state -----
  function initHeader() {
    const header = document.querySelector('.header');
    if (!header) return;
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > 60) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
      lastY = y;
    }, { passive: true });
  }

  // ----- Global scroll variable for CSS (futuristic effects) -----
  function initScrollVariables() {
    const root = document.documentElement;
    if (!root) return;

    let ticking = false;

    function update() {
      const max = root.scrollHeight - window.innerHeight;
      const y = window.scrollY || window.pageYOffset || 0;
      const progress = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      root.style.setProperty('--scroll', progress.toString());
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );

    update();
  }

  // ----- Run on DOM ready -----
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }

  function run() {
    initScrollAnimations();
    initTestimonials();
    initMenu();
    initHeader();
    initContactForm();
    initParallax();
    initStatCounters();
    initScrollVariables();
    initScrollFx();
  }

  // ----- Advanced card scroll FX -----
  function initScrollFx() {
    const cards = document.querySelectorAll(
      '.service-card, .testimonial-card, .project-card, .project-card-full, .blog-card'
    );
    if (!cards.length) return;

    cards.forEach((card) => card.classList.add('scroll-fx'));

    const fxObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.25 }
    );

    cards.forEach((c) => fxObserver.observe(c));
  }
})();
