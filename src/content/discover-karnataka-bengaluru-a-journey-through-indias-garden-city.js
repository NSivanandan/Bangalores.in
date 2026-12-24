(() => {
  const cityData = {
    gardens: [
      { name: 'Lalbagh Botanical Garden', sub: '1760 origin · Glasshouse & 3.4B-yr rock', badge: '240 Acres' },
      { name: 'Cubbon Park', sub: 'Central green lung & Attara Kacheri', badge: '300 Acres' },
      { name: 'Ulsoor Lake', sub: 'Kempe Gowda II era · Boating & trails', badge: '~125 Acres' },
      { name: 'Bannerghatta Biological Park', sub: 'Zoo, Butterfly Park & Safari', badge: 'South Fringe' }
    ],
    heritage: [
      { name: 'Vidhana Soudha', sub: '1956 Neo-Dravidian granite legislature', badge: 'Ambedkar Veedhi' },
      { name: 'Bangalore Palace', sub: '1887 Tudor-style Wodeyar palace', badge: 'Vasanth Nagar' },
      { name: 'Bangalore Fort & Tipu’s Palace', sub: '1537/1761 stone fort & teak palace', badge: 'KR Market' },
      { name: 'Bull Temple (Dodda Basavana)', sub: '16th-century monolithic Nandi shrine', badge: 'Basavanagudi' }
    ],
    food: [
      { name: 'VV Puram Food Street', sub: 'Evening street-food & obattu hub', badge: 'South Central' },
      { name: 'CTR & Vidyarthi Bhavan', sub: 'Legendary crispy masala dosas', badge: 'Heritage Tiffin' },
      { name: 'MTR 1924 (Lalbagh Rd)', sub: 'Iconic ragi mudde & filter coffee', badge: 'Since 1924' },
      { name: 'Commercial St & Indiranagar', sub: 'Bazaars, boutiques & craft cafes', badge: 'Shop & Dine' }
    ],
    metro: [
      { name: 'Purple Line (43.5 km)', sub: 'Whitefield (Kadugodi) – Challaghatta', badge: 'Active' },
      { name: 'Green Line (33.4 km)', sub: 'Madavara – Silk Institute', badge: 'Active' },
      { name: 'Yellow Line (19.1 km)', sub: 'RV Road – Electronic City – Bommasandra', badge: 'Active' },
      { name: 'Pink Line (Elevated + 2027 UG)', sub: 'Kalena Agrahara – Tavarekere open', badge: '2027 UG Trials' }
    ]
  };

  const tabs = document.querySelectorAll('.bv-seg-btn');
  const listEl = document.getElementById('bv-city-list');

  function renderTab(key) {
    const items = cityData[key];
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
