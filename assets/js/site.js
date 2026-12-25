/* Bangalore Vibe — shared progressive enhancement (no framework, no bundler). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* Toast + clipboard helper reused by page-scoped tools */
  const toastEl = $('#toast');
  let toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2200);
  }
  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch {}
    }
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    return ok;
  }
  const escHtml = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  window.bvToast = toast;
  window.bvEsc = window.bvEsc || escHtml;
  window.bvCopyText = window.bvCopyText || copyText;
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const ok = await copyText(btn.dataset.copy);
    toast(ok ? 'Copied to clipboard' : 'Copy unavailable — select the text manually');
  }));

  /* Sliding nav & dock indicators */
  const pairs = [
    [$('#top-nav-pills'), $('#nav-indicator'), '[aria-current="page"]'],
    [$('#bottom-dock'), $('#dock-indicator'), '[aria-selected="true"]']
  ];
  const move = (box, bar, el) => {
    if (!box || !bar || !el) return;
    const br = box.getBoundingClientRect(), er = el.getBoundingClientRect();
    if (!er.width) return;
    bar.style.width = `${er.width}px`;
    bar.style.transform = `translateX(${(er.left - br.left + box.scrollLeft).toFixed(1)}px)`;
  };
  const syncAll = () => pairs.forEach(([b, r, s]) => move(b, r, b?.querySelector(s)));
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(syncAll);
    pairs.forEach(([b]) => b && ro.observe(b));
  }
  window.addEventListener('resize', syncAll);
  document.fonts?.ready?.then(syncAll);
  syncAll();

  /* Scroll progress bar */
  const prog = $('#scroll-progress');
  let pRAF = null;
  const updateProg = () => {
    if (!prog) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.transform = `scaleX(${(max > 0 ? clamp(window.scrollY / max, 0, 1) : 0).toFixed(4)})`;
  };
  window.addEventListener('scroll', () => {
    if (!pRAF) pRAF = requestAnimationFrame(() => { pRAF = null; updateProg(); });
  }, { passive: true });
  updateProg();

  /* IST clock + footer year */
  const ist = $('#hero-ist');
  const tickIST = () => {
    if (!ist) return;
    try {
      ist.textContent = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false
      }).format(new Date()) + ' IST';
    } catch { ist.textContent = 'Bengaluru'; }
  };
  tickIST();
  if (ist) setInterval(tickIST, 30000);

  /* Arrow-key navigation for tablists */
  const bindTablistKeys = (box, sel) => box?.addEventListener('keydown', e => {
    const items = $$(sel, box), i = items.indexOf(document.activeElement);
    if (i === -1) return;
    const n = e.key === 'ArrowRight' ? (i + 1) % items.length
      : e.key === 'ArrowLeft' ? (i - 1 + items.length) % items.length
      : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : -1;
    if (n === -1) return;
    e.preventDefault();
    items[n].focus();
    if (items[n].click) items[n].click();
  });
  bindTablistKeys($('#bottom-dock'), '.dock-btn');

  /* Dialogs: command search (⌘K / Ctrl+K) & mobile menu */
  const cmdDlg = $('#cmd-dialog'), cmdInput = $('#cmd-input'), cmdList = $('#cmd-list');
  const menuDlg = $('#menu-dialog');
  const index = Array.isArray(window.BV_SEARCH_INDEX) ? window.BV_SEARCH_INDEX : [];

  function renderCmd(q = '') {
    if (!cmdList) return;
    const term = q.trim().toLowerCase();
    const hits = index.filter(e => !term ||
      e.title.toLowerCase().includes(term) || e.desc.toLowerCase().includes(term) || e.category.includes(term));
    cmdList.innerHTML = '';
    if (!hits.length) {
      const li = document.createElement('li');
      li.className = 'cmd-empty';
      li.textContent = 'No matching tools or guides.';
      cmdList.appendChild(li);
      return;
    }
    hits.slice(0, 12).forEach(e => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '/' + e.slug + '/';
      a.className = 'cmd-result';
      const label = document.createElement('span');
      label.className = 'cmd-result__title';
      label.textContent = e.title;
      const meta = document.createElement('span');
      meta.className = 'cmd-result__meta';
      meta.textContent = e.kind === 'tool' ? (e.categoryLabel || 'Tool')
        : e.kind === 'page' ? 'About' : (e.categoryLabel || 'Article');
      a.append(label, meta);
      li.appendChild(a);
      cmdList.appendChild(li);
    });
  }
  cmdInput?.addEventListener('input', () => renderCmd(cmdInput.value));
  const openCmd = () => {
    if (!cmdDlg?.showModal) return;
    cmdDlg.showModal();
    renderCmd('');
    cmdInput?.focus();
  };
  $('#open-cmd')?.addEventListener('click', openCmd);
  $('#close-cmd')?.addEventListener('click', () => cmdDlg?.close());
  /* Sitelinks SearchBox: /?q=... opens the site's quick-search dialog. */
  const initialQuery = new URLSearchParams(location.search).get('q');
  if (initialQuery && cmdDlg) {
    if (cmdDlg.showModal) cmdDlg.showModal(); else cmdDlg.setAttribute('open', '');
    if (cmdInput) cmdInput.value = initialQuery;
    renderCmd(initialQuery);
    cmdInput?.focus();
  }
  cmdDlg?.addEventListener('click', e => { if (e.target === cmdDlg) cmdDlg.close(); });

  $('#open-menu')?.addEventListener('click', () => menuDlg?.showModal?.());
  $('#close-menu')?.addEventListener('click', () => menuDlg?.close());
  menuDlg?.addEventListener('click', e => { if (e.target === menuDlg) menuDlg.close(); });

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdDlg?.open) cmdDlg.close(); else openCmd();
    }
  });

  /* Desktop Tool Categories / Articles dropdown state */
  $$('.nav-item').filter(el => el.querySelector('.nav-dropdown')).forEach(item => {
    const link = item.querySelector('.nav-pill');
    const setOpen = v => { item.classList.toggle('is-open', v); link?.setAttribute('aria-expanded', String(v)); };
    item.addEventListener('mouseenter', () => setOpen(true));
    item.addEventListener('mouseleave', () => setOpen(false));
    item.addEventListener('focusin', () => setOpen(true));
    item.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) setOpen(false); });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.activeElement?.blur?.();
  });

  /* Archive Grid / List view toggle */
  const archiveGrid = $('.archive-grid');
  const viewBtns = $$('[data-archive-view]');
  if (archiveGrid && viewBtns.length) {
    const setView = (view, persist = true) => {
      const list = view === 'list';
      archiveGrid.classList.toggle('is-list', list);
      viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.archiveView === view)));
      if (persist) { try { localStorage.setItem('bv-archive-view', view); } catch {} }
    };
    let saved = null;
    try { saved = localStorage.getItem('bv-archive-view'); } catch {}
    if (saved === 'list' || saved === 'grid') setView(saved, false);
    viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.archiveView)));
  }

  /* Tool-first home catalog: group filter + live search */
  const toolGrid = $('#tool-grid');
  const toolFilters = $$('[data-tool-filter]');
  const toolSearch = $('#tool-search');
  const toolCount = $('#tool-count');
  const toolEmpty = $('#tool-empty');
  if (toolGrid && toolFilters.length) {
    let activeGroup = 'all';
    const applyToolFilter = () => {
      const q = (toolSearch?.value || '').trim().toLowerCase();
      let shown = 0;
      for (const item of toolGrid.children) {
        const groupOk = activeGroup === 'all' || item.dataset.group === activeGroup;
        const queryOk = !q || (item.dataset.search || '').includes(q);
        const visible = groupOk && queryOk;
        item.hidden = !visible;
        if (visible) shown++;
      }
      toolFilters.forEach(b => {
        const active = b.dataset.toolFilter === activeGroup;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (toolCount) toolCount.textContent = `${shown} ${shown === 1 ? 'tool' : 'tools'}`;
      if (toolEmpty) toolEmpty.hidden = shown !== 0;
    };
    toolFilters.forEach(b => b.addEventListener('click', () => {
      activeGroup = b.dataset.toolFilter;
      applyToolFilter();
    }));
    toolSearch?.addEventListener('input', applyToolFilter);
    applyToolFilter();
  }

  /* Tools directory: category + keyword filter (all tool links stay in the
     static HTML by default so search engines crawl every tool without JS). */
  const catButtons = $$('[data-tool-cat]');
  const catSections = $$('.bv-cat-section[data-cat]');
  const toolCards = $$('.bv-tool-card[data-cat]');
  const dirSearch = $('#bvToolSearch');
  const catEmpty = $('#bvEmptyState');
  const catReset = $('#bvResetBtn');
  if (catButtons.length && catSections.length && toolCards.length) {
    let activeCat = 'all';
    const setCat = cat => {
      activeCat = cat;
      catButtons.forEach(b => {
        const on = b.dataset.toolCat === cat;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
    };
    const applyFilters = () => {
      const q = (dirSearch?.value || '').trim().toLowerCase();
      let shown = 0;
      toolCards.forEach(card => {
        const text = (card.textContent + ' ' + (card.dataset.keywords || '')).toLowerCase();
        const on = (activeCat === 'all' || card.dataset.cat === activeCat) && (!q || text.includes(q));
        card.classList.toggle('bv-hide', !on);
        if (on) shown++;
      });
      catSections.forEach(sec => {
        const hasVisible = !!sec.querySelector('.bv-tool-card:not(.bv-hide)');
        sec.classList.toggle('bv-hide', !hasVisible);
      });
      if (catEmpty) catEmpty.classList.toggle('bv-hide', shown !== 0);
    };
    catButtons.forEach(b => b.addEventListener('click', () => { setCat(b.dataset.toolCat); applyFilters(); }));
    dirSearch?.addEventListener('input', applyFilters);
    catReset?.addEventListener('click', () => {
      if (dirSearch) dirSearch.value = '';
      setCat('all');
      applyFilters();
      dirSearch?.focus();
    });
    $$('[data-jump-cat]').forEach(link => link.addEventListener('click', () => {
      if (dirSearch?.value || activeCat !== 'all') {
        if (dirSearch) dirSearch.value = '';
        setCat('all');
        applyFilters();
      }
    }));
  }

  /* Non-blocking font stylesheet activation (replaces inline onload attribute) */
  const fontPreload = $('link[data-font-preload]');
  if (fontPreload) {
    const activateFont = () => {
      fontPreload.rel = 'stylesheet';
      fontPreload.removeAttribute('data-font-preload');
    };
    fontPreload.addEventListener('load', activateFont, { once: true });
    const entries = performance.getEntriesByType?.('resource') || [];
    const alreadyLoaded = fontPreload.sheet || entries
      .some(r => r.name === fontPreload.href && r.responseEnd > 0);
    if (alreadyLoaded) activateFont();
  }

  /* Delegated click binding for legacy embedded tool buttons (no inline onclick) */
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('[data-bv-onclick]');
    if (!el) return;
    const expr = (el.getAttribute('data-bv-onclick') || '').trim();
    const m = expr.match(/^([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\((this)?\)$/);
    if (!m) return;
    const fn = m[1].split('.').reduce((obj, key) => obj?.[key], window);
    if (typeof fn === 'function') fn.call(el, ...(m[2] ? [el] : []));
  });

  /* Ensure every control (including dynamically added tool rows) has an
     accessible name — WCAG 1.3.1 / 3.3.2. */
  const humanize = s => String(s || '').replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());
  function nameControl(el) {
    if (el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') || el.title) return;
    const id = el.id;
    const safeId = window.CSS?.escape ? CSS.escape(id) : String(id).replace(/["\\]/g, '\\$&');
    if (id && document.querySelector(`label[for="${safeId}"]`)) return;
    if (el.closest('label')) return;
    const placeholder = el.getAttribute('placeholder');
    if (placeholder) { el.setAttribute('aria-label', placeholder.trim().slice(0, 140)); return; }
    const group = el.closest('.form-group, .field, .bv-field, .input-group') || el.parentElement;
    const near = group?.querySelector('label, .field-label, .bv-label');
    let name = near ? near.textContent.replace(/\s+/g, ' ').trim() : '';
    if (!name && id) name = humanize(id);
    if (!name && el.dataset.i != null) name = `${humanize((el.className || '').toString().trim().split(/\s+/).pop())} ${+el.dataset.i + 1}`;
    if (!name) name = humanize(el.tagName);
    el.setAttribute('aria-label', name.slice(0, 140));
  }
  function nameControls(root = document) {
    for (const el of root.querySelectorAll('input, textarea, select')) {
      if (!/^(hidden|submit|button|image|reset)$/.test(el.type || '')) nameControl(el);
    }
  }
  nameControls();
  document.addEventListener('focusin', e => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) nameControl(e.target);
  });
  if ('MutationObserver' in window) {
    let pending = false;
    new MutationObserver(() => {
      if (pending) return;
      pending = true;
      queueMicrotask(() => { pending = false; nameControls(); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* Active state for page tablists inside content */
  $$('[role="tablist"]').forEach(box => {
    if (box.id === 'bottom-dock' || box.dataset.keys === 'self') return;
    bindTablistKeys(box, '[role="tab"]');
  });
})();
