(() => {
  const hebbalData = {
    jobs: [
      { name: 'Manyata Tech Park (Nagawara)', sub: 'IBM, Philips, Cognizant, Target', badge: '~10–15 min' },
      { name: 'Kirloskar Business Park', sub: 'Right at Hebbal Junction', badge: '~5 min' },
      { name: 'Kempegowda Int’l Airport', sub: 'Signal-free NH44 Elevated Tollway', badge: '~30–40 min' },
      { name: 'JNCASR & GKVK Campus', sub: 'Premier research & agricultural hub', badge: '~10 min' }
    ],
    transit: [
      { name: 'Hebbal Flyover & NH44', sub: 'Airport Expressway & ORR Spine', badge: 'Key Node' },
      { name: 'Pink Line (Nagawara UG)', sub: '2027 underground commissioning target', badge: '~5 km' },
      { name: 'Blue Line (ORR–Airport)', sub: 'Upcoming Hebbal Metro Interchange', badge: 'Phase 2A/2B' },
      { name: 'BMTC Vayu Vajra & Rail', sub: '24/7 Airport AC buses & Hebbal Stn', badge: 'Active' }
    ],
    care: [
      { name: 'Manipal & Aster CMI Hospitals', sub: 'Multi-specialty & quaternary care', badge: 'NH44 Corridor' },
      { name: 'Phoenix Mall of Asia', sub: 'North Bengaluru’s flagship mega-mall', badge: '~10 min' },
      { name: 'Hebbal Lake & Lumbini Gardens', sub: 'Jogging trails, birding & boating', badge: 'Waterfront' },
      { name: 'KV Hebbal & Vidya Niketan', sub: 'Top CBSE & ICSE schools nearby', badge: 'Family Hub' }
    ]
  };

  const tabs = document.querySelectorAll('.bv-seg-btn');
  const listEl = document.getElementById('bv-hebbal-list');

  function renderTab(key) {
    const items = hebbalData[key];
    if (!items || !listEl) return;
    listEl.innerHTML = items.map(item => `
      <li class="bv-prox-item">
        <div><span class="bv-prox-name">${item.name}</span><span class="bv-prox-sub">${item.sub}</span></div>
        <span class="bv-prox-badge">${item.badge}</span>
      </li>
    `).join('');
  }

  tabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      tabs.forEach(t => {
        const active = t === btn;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderTab(btn.dataset.tab);
    });
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const next = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        tabs[next].focus();
        tabs[next].click();
      }
    });
  });

  // Copy Link Button
  const copyBtn = document.getElementById('bv-copy-link');
  const copyLabel = document.getElementById('bv-copy-label');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        const ok = await bvCopyText(window.location.href); if (!ok) return;
        copyLabel.textContent = 'Copied!';
        setTimeout(() => { copyLabel.textContent = 'Copy link'; }, 1800);
      } catch (_) {}
    });
  }
})();
