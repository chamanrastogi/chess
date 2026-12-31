(() => {
  'use strict';
  const progress = document.getElementById('readingProgress');
  const backTop = document.getElementById('backTop');
  const themeToggle = document.getElementById('themeToggle');
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) progress.style.width = `${pct}%`;
    if (backTop) backTop.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();
  backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  themeToggle?.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const dark = document.body.classList.contains('dark-mode');
    themeToggle.innerHTML = dark ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon-stars"></i>';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  });
  const scheduleSearch = document.getElementById('scheduleSearch');
  scheduleSearch?.addEventListener('input', () => {
    const query = scheduleSearch.value.trim().toLowerCase();
    document.querySelectorAll('#scheduleTable tbody tr').forEach(row => {
      row.hidden = !row.textContent.toLowerCase().includes(query);
    });
  });
  document.querySelectorAll('.sortable-table thead th[data-sort]').forEach(header => {
    header.addEventListener('click', () => {
      const table = header.closest('table');
      const tbody = table?.querySelector('tbody');
      if (!tbody) return;
      const index = Number(header.dataset.sort);
      const ascending = header.dataset.order !== 'asc';
      const rows = Array.from(tbody.querySelectorAll('tr'));
      rows.sort((a, b) => {
        const av = a.cells[index]?.textContent.trim() || '';
        const bv = b.cells[index]?.textContent.trim() || '';
        return av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' }) * (ascending ? 1 : -1);
      });
      rows.forEach(row => tbody.appendChild(row));
      table.querySelectorAll('thead th[data-sort]').forEach(th => delete th.dataset.order);
      header.dataset.order = ascending ? 'asc' : 'desc';
    });
  });
  const modalElement = document.getElementById('imageModal');
  const modalImage = document.getElementById('modalImage');
  if (modalElement && modalImage && window.bootstrap) {
    const imageModal = new bootstrap.Modal(modalElement);
    document.querySelectorAll('img.zoomable').forEach(image => {
      image.addEventListener('click', () => {
        modalImage.src = image.currentSrc || image.src;
        modalImage.alt = image.alt || 'Image preview';
        imageModal.show();
      });
    });
  }
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.site-nav .nav-link[href^="#"]'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(section => observer.observe(section));
  }
  navLinks.forEach(link => link.addEventListener('click', () => {
    const collapse = document.getElementById('mainNav');
    if (collapse?.classList.contains('show') && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(collapse).hide();
  }));
})();

/* ---- Hero chess clocks + share link ---- */
(() => {
  'use strict';

  const shareLink = document.getElementById('shareWhatsApp');
  if (shareLink) {
    const message = '♟ Shri Sanjay Agarwal Memorial International FIDE Rated Rapid Chess Tournament 2027 — 2–3 January 2027, Sparsh Hotel & Resort, Bareilly. ₹10,00,000 prize fund · 3 IMs confirmed. Register by 31 December 2026: https://forms.gle/E67gAFH8g87Jt9Yq7';
    shareLink.href = 'https://wa.me/?text=' + encodeURIComponent(message);
  }

  const deadlineDigits = document.getElementById('clockDeadline');
  const deadlineSub = document.getElementById('deadlineSub');
  const roundsDigits = document.getElementById('clockRounds');
  const roundsSub = document.getElementById('roundsSub');
  if (!deadlineDigits || !roundsDigits || !deadlineSub || !roundsSub) return;

  // All times in IST (UTC+5:30)
  const DEADLINE = new Date('2026-12-31T23:59:59+05:30').getTime();
  const ROUND_ONE = new Date('2027-01-02T10:00:00+05:30').getTime();
  const EVENT_END = new Date('2027-01-03T19:00:00+05:30').getTime();

  const pad = value => String(Math.max(0, value)).padStart(2, '0');
  const units = ['days', 'hrs', 'min', 'sec'];
  const clocks = {
    deadline: { host: deadlineDigits, mode: null, nums: null, message: null },
    rounds: { host: roundsDigits, mode: null, nums: null, message: null },
  };

  const buildUnits = host => units.map(unit => {
    const cell = document.createElement('span');
    cell.className = 'clock-cell';
    const num = document.createElement('span');
    num.className = 'clock-num';
    num.textContent = '00';
    const label = document.createElement('span');
    label.className = 'clock-unit';
    label.textContent = unit;
    cell.append(num, label);
    return num;
  });

  const renderUnits = (key, ms) => {
    const clock = clocks[key];
    if (clock.mode !== 'units' || !clock.nums) {
      const existing = clock.host.querySelectorAll('.clock-num');
      clock.nums = existing.length === units.length
        ? Array.from(existing)
        : buildUnits(clock.host);
      if (existing.length !== units.length) {
        clock.host.replaceChildren(...Array.from(clock.nums, num => num.parentElement));
      }
      clock.mode = 'units';
    }
    const total = Math.max(0, Math.floor(ms / 1000));
    const values = [
      pad(Math.floor(total / 86400)),
      pad(Math.floor((total % 86400) / 3600)),
      pad(Math.floor((total % 3600) / 60)),
      pad(total % 60),
    ];
    values.forEach((value, i) => {
      const num = clock.nums[i];
      if (!num || num.textContent === value) return;
      num.textContent = value;
      num.classList.remove('is-tick');
      void num.offsetWidth;
      num.classList.add('is-tick');
    });
  };

  const renderState = (key, message) => {
    const clock = clocks[key];
    if (clock.mode === 'state' && clock.message === message) return;
    clock.mode = 'state';
    clock.message = message;
    clock.nums = null;
    const state = document.createElement('p');
    state.className = 'clock-state';
    state.textContent = message;
    clock.host.replaceChildren(state);
  };

  const updateClocks = () => {
    const now = Date.now();

    // Registration clock
    if (now <= DEADLINE) {
      renderUnits('deadline', DEADLINE - now);
      deadlineSub.textContent = 'Closes 31 December 2026 · 11:59 PM IST';
    } else if (now <= EVENT_END) {
      renderState('deadline', 'Late entries open');
      deadlineSub.textContent = '+₹500 late fee · Confirm your entry today';
    } else {
      renderState('deadline', 'Tournament concluded');
      deadlineSub.textContent = 'Thank you to every player, parent and volunteer';
    }

    // First move clock
    if (now < ROUND_ONE) {
      renderUnits('rounds', ROUND_ONE - now);
      roundsSub.textContent = 'Round 1 · 2 January 2027 · 10:00 AM IST';
    } else if (now <= EVENT_END) {
      renderState('rounds', 'Rounds in play');
      roundsSub.textContent = '9 rounds · 2–3 January 2027 · Bareilly';
    } else {
      renderState('rounds', 'Tournament concluded');
      roundsSub.textContent = 'Final standings are with the organisers';
    }
  };

  updateClocks();
  window.setInterval(updateClocks, 1000);
})();

/* ---- Motion & depth: scroll reveal, 3D tilt, hero parallax ---- */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Scroll reveal — only elements below the initial viewport get delayed */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const selector = [
      '.sec-head', '.stats > .stat', '.split > *', '.playband', '.table-tools',
      '.table-wrap', '.note', '.prize-card', '.deadline-bar', '.fee-cards > .fee-card',
      '.reg-grid > *', '.card-grid > .rule-card', '.stack > .panel', '.people > .person',
      '.chief-bar', '.venue-address', '.venue-grid > *', '.gallery-figure', '.closing',
      '.site-footer .footer-top',
    ].join(',');

    const targets = Array.from(document.querySelectorAll(selector)).filter(el =>
      !(el.matches('.sec-head') && el.closest('.playband')) &&
      !(el.matches('.table-wrap') && el.closest('.prize-card'))
    );

    const grouped = new Map();
    targets.forEach(el => {
      el.setAttribute('data-reveal', '');
      const list = grouped.get(el.parentElement) || [];
      list.push(el);
      grouped.set(el.parentElement, list);
    });
    grouped.forEach(list => {
      if (list.length < 2) return;
      list.forEach((el, i) => {
        el.style.setProperty('--reveal-delay', `${Math.min(i, 5) * 70}ms`);
      });
    });

    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(el => io.observe(el));
  }

  if (reduceMotion || !finePointer) return;

  /* Pointer-driven 3D tilt + glare */
  document.querySelectorAll('[data-tilt]').forEach(el => {
    const max = parseFloat(el.dataset.tiltMax) || 8;
    const glare = document.createElement('span');
    glare.className = 'tilt-glare';
    glare.setAttribute('aria-hidden', 'true');
    el.appendChild(glare);
    el.classList.add('tilt');

    let rect = null;
    let raf = 0;

    const apply = e => {
      if (!rect) return;
      const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      el.style.setProperty('--tilt-x', ((0.5 - py) * max).toFixed(2) + 'deg');
      el.style.setProperty('--tilt-y', ((px - 0.5) * max).toFixed(2) + 'deg');
      glare.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      glare.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    };

    el.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      rect = el.getBoundingClientRect();
      el.classList.add('is-tilting');
      apply(e);
    });
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !el.classList.contains('is-tilting')) return;
      if (raf) return;
      const event = e;
      raf = requestAnimationFrame(() => { raf = 0; apply(event); });
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
      rect = null;
    });
  });

  /* Hero: floating pieces & orbs lean toward the pointer */
  const hero = document.querySelector('.hero');
  if (hero) {
    let raf = 0;
    let nextX = 0;
    let nextY = 0;
    const setShift = () => {
      hero.style.setProperty('--px', nextX.toFixed(3));
      hero.style.setProperty('--py', nextY.toFixed(3));
    };
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const rect = hero.getBoundingClientRect();
      nextX = (e.clientX - rect.left) / rect.width - 0.5;
      nextY = (e.clientY - rect.top) / rect.height - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; setShift(); });
    });
    hero.addEventListener('pointerleave', () => {
      nextX = 0;
      nextY = 0;
      setShift();
    });
  }
})();
