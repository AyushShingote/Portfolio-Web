/* ==========================================================================
   AYUSH SHINGOTE — INTERACTION & MODULE LAYER
   ========================================================================== */

(function () {
  'use strict';

  // EmailJS Configuration
  const EMAILJS_CONFIG = {
    serviceId: 'service_2ux2rwg',
    templateId: 'template_cpd412v',
    publicKey: 'r5SEaWXsQG-rW4aGp'
  };

  let emailJsInitialized = false;
  function initEmailJS() {
    if (emailJsInitialized) return true;
    if (window.emailjs && typeof window.emailjs.init === 'function') {
      try {
        window.emailjs.init({
          publicKey: EMAILJS_CONFIG.publicKey
        });
        emailJsInitialized = true;
        return true;
      } catch (initError) {
        console.error('[Contact] EmailJS initialization error:', {
          error: initError,
          status: initError && initError.status,
          text: initError && initError.text
        });
        return false;
      }
    }
    return false;
  }
  initEmailJS();

  /* ------------------------------------------------------------------------
     1. THEME TOGGLE & PERSISTENCE (DARK DEFAULT)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('theme-toggle');
  const rootEl = document.documentElement;

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('as-theme', theme);
    } catch (e) {
      // Ignore storage errors in restricted browsing contexts
    }
    if (themeToggle) {
      const nextMode = theme === 'dark' ? 'light' : 'dark';
      themeToggle.setAttribute('aria-label', `Switch to ${nextMode} mode`);
    }
  }

  // Ensure initial label matches active theme
  applyTheme(rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ------------------------------------------------------------------------
     2. STICKY HEADER, MOBILE NAVIGATION & ACTIVE SECTION TRACKING
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-link'));

  function setDrawerOpen(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !isOpen;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  function setActiveNav(sectionId) {
    [...navLinks, ...mobileLinks].forEach((link) => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });
  }

  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-38% 0px -52% 0px',
        threshold: 0
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. SCROLL REVEAL ANIMATIONS
     ------------------------------------------------------------------------ */
  const revealTargets = Array.from(document.querySelectorAll('.reveal-on-scroll'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. LEETCODE-INSPIRED 52-WEEK ILLUSTRATIVE HEATMAP
     ------------------------------------------------------------------------ */
  const heatmapGrid = document.getElementById('heatmap-grid');
  const heatmapMonths = document.getElementById('heatmap-months');
  const heatmapTooltip = document.getElementById('heatmap-tooltip');

  const ACTIVITY_LABELS = [
    'Inactive slot',
    'Low activity (illustrative)',
    'Moderate activity (illustrative)',
    'High activity (illustrative)',
    'Peak activity (illustrative)'
  ];

  // Deterministic PRNG so the illustrative grid renders consistently across reloads
  function mulberry32(seed) {
    let t = seed;
    return function () {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildHeatmap() {
    if (!heatmapGrid || !heatmapMonths) return;

    const totalWeeks = 52;
    const daysPerWeek = 7;
    const totalDays = totalWeeks * daysPerWeek;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Align grid end to current week's Saturday so rows match Sun..Sat
    const dayOfWeek = today.getDay(); // 0=Sun..6=Sat
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + (6 - dayOfWeek));

    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - (totalDays - 1));

    const rand = mulberry32(20261214);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dateFormatter = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    const monthsFragment = document.createDocumentFragment();
    const cellsFragment = document.createDocumentFragment();
    let lastPlacedMonth = -1;

    for (let week = 0; week < totalWeeks; week++) {
      const weekFirstDay = new Date(startDate);
      weekFirstDay.setDate(startDate.getDate() + week * daysPerWeek);
      const monthIdx = weekFirstDay.getMonth();

      if (monthIdx !== lastPlacedMonth && week < totalWeeks - 1) {
        const label = document.createElement('span');
        label.className = 'heatmap-month-label';
        label.style.gridColumnStart = String(week + 1);
        label.textContent = monthNames[monthIdx];
        monthsFragment.appendChild(label);
        lastPlacedMonth = monthIdx;
      }

      for (let day = 0; day < daysPerWeek; day++) {
        const cellDate = new Date(startDate);
        cellDate.setDate(startDate.getDate() + week * daysPerWeek + day);

        const isFuture = cellDate > today;
        let level = 0;

        if (!isFuture) {
          // Illustrative cadence wave + steady streaks (explicitly placeholder data)
          const wave = Math.sin(week * 0.32) * 0.14 + 0.62;
          const r = rand();
          if (r < wave) {
            const intensity = rand();
            if (intensity < 0.34) level = 1;
            else if (intensity < 0.66) level = 2;
            else if (intensity < 0.88) level = 3;
            else level = 4;
          }
        }

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'heatmap-cell';
        cell.dataset.level = String(level);
        cell.dataset.date = dateFormatter.format(cellDate);
        cell.dataset.status = isFuture ? 'Upcoming day' : ACTIVITY_LABELS[level];
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-label', `${cell.dataset.date}: ${cell.dataset.status}`);

        cellsFragment.appendChild(cell);
      }
    }

    heatmapMonths.innerHTML = '';
    heatmapGrid.innerHTML = '';
    heatmapMonths.appendChild(monthsFragment);
    heatmapGrid.appendChild(cellsFragment);
  }

  function showTooltip(cell) {
    if (!heatmapTooltip) return;
    heatmapTooltip.textContent = `${cell.dataset.date} · ${cell.dataset.status}`;
    heatmapTooltip.hidden = false;

    const rect = cell.getBoundingClientRect();
    const tipRect = heatmapTooltip.getBoundingClientRect();
    const top = Math.max(8, rect.top - tipRect.height - 10);
    const left = Math.min(
      window.innerWidth - tipRect.width - 10,
      Math.max(10, rect.left + rect.width / 2 - tipRect.width / 2)
    );

    heatmapTooltip.style.top = `${top}px`;
    heatmapTooltip.style.left = `${left}px`;
  }

  function hideTooltip() {
    if (heatmapTooltip) {
      heatmapTooltip.hidden = true;
    }
  }

  buildHeatmap();

  if (heatmapGrid) {
    heatmapGrid.addEventListener('mouseover', (e) => {
      const cell = e.target.closest('.heatmap-cell');
      if (cell) showTooltip(cell);
    });
    heatmapGrid.addEventListener('mouseout', (e) => {
      if (e.target.closest('.heatmap-cell')) hideTooltip();
    });
    heatmapGrid.addEventListener('focusin', (e) => {
      const cell = e.target.closest('.heatmap-cell');
      if (cell) showTooltip(cell);
    });
    heatmapGrid.addEventListener('focusout', hideTooltip);
    window.addEventListener('scroll', hideTooltip, { passive: true });
  }

  /* ------------------------------------------------------------------------
     5. CONTACT FORM VALIDATION & SUBMISSION HANDLER
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const formFeedback = document.getElementById('form-feedback');

  const fields = {
    name: {
      input: document.getElementById('contact-name'),
      error: document.getElementById('error-name'),
      validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter your full name.')
    },
    email: {
      input: document.getElementById('contact-email'),
      error: document.getElementById('error-email'),
      validate: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? '' : 'Please enter a valid email address.'
    },
    subject: {
      input: document.getElementById('contact-subject'),
      error: document.getElementById('error-subject'),
      validate: (val) => (val.trim().length >= 3 ? '' : 'Please include a short subject.')
    },
    message: {
      input: document.getElementById('contact-message'),
      error: document.getElementById('error-message'),
      validate: (val) =>
        val.trim().length >= 10 ? '' : 'Please write a message of at least 10 characters.'
    }
  };

  function validateField(key) {
    const field = fields[key];
    if (!field || !field.input || !field.error) return true;
    const message = field.validate(field.input.value);
    field.error.textContent = message;
    field.input.classList.toggle('is-invalid', Boolean(message));
    return !message;
  }

  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (!field.input) return;
    field.input.addEventListener('blur', () => validateField(key));
    field.input.addEventListener('input', () => {
      if (field.input.classList.contains('is-invalid')) {
        validateField(key);
      }
    });
  });

  function showFeedback(type, text) {
    if (!formFeedback) return;
    formFeedback.className = `form-feedback is-${type}`;
    formFeedback.textContent = text;
    formFeedback.hidden = false;
  }

  function setSubmitting(isLoading) {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle('is-loading', isLoading);
    const label = submitBtn.querySelector('.btn-label');
    if (label) {
      label.textContent = isLoading ? 'Sending...' : 'Send Message';
    }
  }

  function getDiagnosticHint(err) {
    if (!err) return 'Unknown error.';
    const status = err.status;
    const text = String(err.text || err.message || '').toLowerCase();

    if (!window.emailjs) {
      return 'EmailJS SDK not loaded (check CDN script tag, ad blocker, or network).';
    }
    if (status === 0 || text.includes('network') || text.includes('failed to fetch')) {
      return 'Network error or request blocked while reaching EmailJS API.';
    }
    if (status === 400) {
      if (text.includes('public key') || text.includes('user id')) {
        return 'Invalid Public Key configuration.';
      }
      if (text.includes('service')) {
        return 'Incorrect Service ID or email service configuration.';
      }
      if (text.includes('template')) {
        return 'Incorrect Template ID or template variable mismatch.';
      }
      return 'Bad request (check Public Key, Service ID, Template ID, and Gmail service scopes).';
    }
    if (status === 401 || status === 403) {
      return 'Unauthorized or blocked by EmailJS account/domain restrictions (verify Vercel origin allowlist).';
    }
    if (status === 412) {
      return 'Email service precondition failed (reconnect Gmail service and grant send permission in EmailJS).';
    }
    if (status === 429) {
      return 'EmailJS rate limit or monthly quota reached.';
    }
    return 'Check EmailJS service connection, template settings, and account status.';
  }

  function logContactError(context, err) {
    console.error(`[Contact] ${context}`, {
      error: err,
      status: err && typeof err.status !== 'undefined' ? err.status : null,
      text: err && (err.text || err.message) ? (err.text || err.message) : null,
      hint: getDiagnosticHint(err)
    });
  }

  if (contactForm) {
    const honeypotInput = document.getElementById('contact-company');
    let isSending = false;

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSending || (submitBtn && submitBtn.disabled)) return;
      if (formFeedback) formFeedback.hidden = true;

      // Honeypot spam protection: never send if filled
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        return;
      }

      const allValid = Object.keys(fields)
        .map((key) => validateField(key))
        .every(Boolean);
      if (!allValid) {
        showFeedback('error', 'Please review the highlighted fields before continuing.');
        return;
      }

      if (!initEmailJS() || !window.emailjs || typeof window.emailjs.sendForm !== 'function') {
        logContactError('EmailJS SDK is unavailable or failed to initialize.', new Error('SDK not loaded'));
        showFeedback(
          'error',
          'Unable to connect to the messaging service right now. Please try again later or email ayushshingote7@gmail.com.'
        );
        return;
      }

      isSending = true;
      setSubmitting(true);

      try {
        const response = await window.emailjs.sendForm(
          EMAILJS_CONFIG.serviceId,
          EMAILJS_CONFIG.templateId,
          contactForm,
          {
            publicKey: EMAILJS_CONFIG.publicKey
          }
        );

        if (!response || response.status < 200 || response.status >= 300) {
          throw response || new Error('EmailJS returned a non-success response.');
        }

        showFeedback('success', 'Thank you! Your message has been sent successfully. I will get back to you soon.');
        contactForm.reset();
        Object.keys(fields).forEach((key) => {
          if (fields[key].error) fields[key].error.textContent = '';
          if (fields[key].input) fields[key].input.classList.remove('is-invalid');
        });
      } catch (err) {
        logContactError('EmailJS sendForm failed.', err);
        showFeedback(
          'error',
          'Unable to send your message right now. Please try again in a moment or email ayushshingote7@gmail.com.'
        );
      } finally {
        isSending = false;
        setSubmitting(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. CURRENT FOOTER YEAR
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
