(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Reading progress and back-to-top visibility.
  const progress = $('#readingProgress');
  const backTop = $('#backTop');
  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    backTop.classList.toggle('visible', window.scrollY > 500);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Active section highlighting for the sticky navigation.
  const navLinks = $$('.site-nav .nav-link[href^="#"]');
  const sections = $$('main > section[id]');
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

  // Light/dark theme, persisted locally where browser storage is available.
  const themeToggle = $('#themeToggle');
  const setTheme = dark => {
    document.body.classList.toggle('dark-mode', dark);
    themeToggle.innerHTML = dark ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon-stars"></i>';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    try { localStorage.setItem('maharathi-theme', dark ? 'dark' : 'light'); } catch (_) { /* Storage may be blocked. */ }
  };
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('maharathi-theme') || 'light'; } catch (_) { /* Storage may be blocked. */ }
  setTheme(savedTheme === 'dark');
  themeToggle.addEventListener('click', () => setTheme(!document.body.classList.contains('dark-mode')));

  // Reusable table search and sorting.
  const attachTableSearch = (inputId, tableId) => {
    const input = $(`#${inputId}`);
    const table = $(`#${tableId}`);
    if (!input || !table) return;
    input.addEventListener('input', () => {
      const term = input.value.trim().toLocaleLowerCase();
      $$('tbody tr', table).forEach(row => { row.hidden = !row.textContent.toLocaleLowerCase().includes(term); });
    });
  };
  attachTableSearch('scheduleSearch', 'scheduleTable');
  $$('[data-table-filter]').forEach(input => {
    const table = $(`#${input.dataset.tableFilter}`);
    if (!table) return;
    input.addEventListener('input', () => {
      const term = input.value.trim().toLocaleLowerCase();
      $$('tbody tr', table).forEach(row => { row.hidden = !row.textContent.toLocaleLowerCase().includes(term); });
    });
  });

  $$('.sortable-table thead th').forEach((th, index) => {
    th.tabIndex = 0;
    th.setAttribute('role', 'button');
    th.setAttribute('aria-label', `Sort by ${th.textContent.trim()}`);
    th.addEventListener('click', () => sortTable(th, index));
    th.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); sortTable(th, index); }
    });
  });

  function sortTable(th, index) {
    const table = th.closest('table');
    const tbody = $('tbody', table);
    const ascending = th.dataset.direction !== 'asc';
    const rows = $$('tr', tbody);
    rows.sort((a, b) => a.children[index].textContent.trim().localeCompare(b.children[index].textContent.trim(), undefined, { numeric: true }) * (ascending ? 1 : -1));
    rows.forEach(row => tbody.appendChild(row));
    $$('thead th', table).forEach(cell => delete cell.dataset.direction);
    th.dataset.direction = ascending ? 'asc' : 'desc';
  }

  // Document-wide search: section-level results with matching excerpts.
  const searchPanel = $('#docSearchPanel');
  const searchInput = $('#documentSearch');
  const results = $('#searchResults');
  const resultsMeta = $('#searchResultsMeta');
  const openSearch = () => {
    searchPanel.classList.add('open');
    searchPanel.setAttribute('aria-hidden', 'false');
    window.setTimeout(() => searchInput.focus(), 30);
  };
  const closeSearch = () => {
    searchPanel.classList.remove('open');
    searchPanel.setAttribute('aria-hidden', 'true');
  };
  $('#openSearch').addEventListener('click', openSearch);
  $('#closeSearch').addEventListener('click', closeSearch);
  searchPanel.addEventListener('click', event => { if (event.target === searchPanel) closeSearch(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeSearch(); });
  const escapeHTML = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const buildExcerpt = (text, term) => {
    const index = text.toLocaleLowerCase().indexOf(term.toLocaleLowerCase());
    const start = Math.max(0, index - 65);
    const excerpt = text.slice(start, Math.min(text.length, index + term.length + 105)).replace(/\s+/g, ' ').trim();
    const safe = escapeHTML(excerpt);
    const safeTerm = escapeHTML(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${safeTerm})`, 'ig'), '<mark>$1</mark>');
  };
  const searchSections = () => {
    const term = searchInput.value.trim();
    results.innerHTML = '';
    if (term.length < 2) { resultsMeta.textContent = 'Enter at least 2 characters to search all sections.'; return; }
    const matches = sections.map(section => ({ section, text: section.innerText || section.textContent }))
      .filter(item => item.text.toLocaleLowerCase().includes(term.toLocaleLowerCase()));
    resultsMeta.textContent = `${matches.length} section${matches.length === 1 ? '' : 's'} found`;
    matches.forEach(({ section, text }) => {
      const heading = $('h1,h2,h3', section)?.textContent.trim() || section.id;
      const link = document.createElement('a');
      link.className = 'search-result';
      link.href = `#${section.id}`;
      link.innerHTML = `<strong>${escapeHTML(heading)}</strong><span>${buildExcerpt(text, term)}</span>`;
      link.addEventListener('click', closeSearch);
      results.appendChild(link);
    });
    if (!matches.length) results.innerHTML = '<p class="text-secondary small mb-0">No matching content found. Try another keyword.</p>';
  };
  searchInput.addEventListener('input', searchSections);

  // Bootstrap image preview modal for extracted PDF photographs and QR codes.
  const imageModalElement = $('#imageModal');
  const imageModal = window.bootstrap ? new bootstrap.Modal(imageModalElement) : null;
  $$('.zoomable').forEach(image => {
    image.addEventListener('click', () => {
      if (!imageModal) return;
      $('#modalImage').src = image.currentSrc || image.src;
      $('#modalImage').alt = image.alt;
      imageModal.show();
    });
  });
})();
