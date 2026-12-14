(() => {
  // Reveal animations only hide content when JS is actually running.
  document.documentElement.classList.add('js');
  window.addEventListener('error', () => document.documentElement.classList.remove('js'), { once: true });

  const header = document.getElementById('site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Keep in sync with the navigation breakpoint in styles.css (900px). */
  const NAV_BREAKPOINT = 900;

  /* ---------- Header shadow ---------- */
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  const closeNav = (returnFocus = false) => {
    const wasOpen = header.classList.contains('nav-open');
    header.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    if (returnFocus && wasOpen) navToggle.focus();
  };

  navToggle.addEventListener('click', () => {
    const open = header.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNav(true);
  });

  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) closeNav();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= NAV_BREAKPOINT) closeNav();
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = [...document.querySelectorAll('.reveal')];

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    // Reveal anything already on screen immediately (no faded above-the-fold content).
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add('is-visible');
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );

    revealEls
      .filter((el) => !el.classList.contains('is-visible'))
      .forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Scroll-spy (robust, position-based) ---------- */
  const navLinks = [...nav.querySelectorAll('a[href^="#"]:not(.nav-cta)')];
  const navTargets = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter((item) => item.section);

  let lastActiveId;
  let spyTicking = false;

  const setActiveSection = (id) => {
    if (id === lastActiveId) return;
    lastActiveId = id;
    navLinks.forEach((link) => {
      const active = id !== null && link.getAttribute('href') === `#${id}`;
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  const updateSpy = () => {
    spyTicking = false;
    const probe = window.scrollY + header.offsetHeight + 24;
    let currentId = null;

    for (const { section } of navTargets) {
      const rect = section.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const bottom = top + rect.height;
      if (probe >= top && probe < bottom) {
        currentId = section.id;
        break;
      }
    }

    setActiveSection(currentId);
  };

  const requestSpy = () => {
    if (spyTicking) return;
    spyTicking = true;
    requestAnimationFrame(updateSpy);
  };

  window.addEventListener('scroll', requestSpy, { passive: true });
  window.addEventListener('resize', requestSpy);
  window.addEventListener('hashchange', requestSpy);
  window.addEventListener('load', requestSpy);

  // Optimistic active state on section links, then close the drawer.
  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (!link.classList.contains('nav-cta')) {
        setActiveSection(link.getAttribute('href').slice(1));
      }
      closeNav();
    });
  });

  // Direct URL with a section hash.
  if (location.hash.length > 1) {
    const id = location.hash.slice(1);
    if (navTargets.some((item) => item.section.id === id)) setActiveSection(id);
  }
  requestSpy();

  // Some browsers restore the previous scroll position on reload instead of
  // jumping to the hash. Align the page once everything is laid out.
  const alignToHash = () => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 16;
    window.scrollTo(0, Math.max(0, top));
    requestSpy();
  };
  window.addEventListener('load', alignToHash);
  if (document.readyState === 'complete') alignToHash();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignToHash);

  /* ---------- Learning filters ---------- */
  const filterButtons = [...document.querySelectorAll('.filter-pill')];
  const learningCards = [...document.querySelectorAll('.learning-card')];
  const learningCount = document.getElementById('learning-count');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      let shown = 0;
      learningCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.hidden = !matches;
        if (matches) {
          shown += 1;
          // Filtered-in cards must never stay faded behind the reveal observer.
          card.classList.add('is-visible');
        }
      });

      if (learningCount) {
        learningCount.textContent = `Showing ${shown} of ${learningCards.length} events`;
      }
    });
  });

  /* ---------- Copy email + toast ---------- */
  const copyBtn = document.querySelector('[data-copy-email]');
  const toast = document.getElementById('toast');
  const toastText = toast ? toast.querySelector('.toast-text') : null;
  let toastTimer;
  let copyTimer;

  const showToast = (message) => {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch {
        /* fall through to the legacy path */
      }
    }
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.focus();
    field.select();
    field.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    field.remove();
    if (!ok) throw new Error('Copy command was rejected');
  };

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.copyEmail;
      try {
        await copyText(email);
        copyBtn.classList.add('is-copied');
        const label = copyBtn.querySelector('.copy-label');
        if (label) label.textContent = 'Copied';
        showToast('Email copied to clipboard');
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          if (label) label.textContent = 'Copy';
        }, 2200);
      } catch {
        showToast('Could not copy — please select the email manually');
      }
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
