(() => {
  const geoData = {
    day: [
      { name: 'Nandi Hills', sub: '1,478 m sunrise fort & Amrita Sarovar', badge: '~60 km · 1.5h' },
      { name: 'Lepakshi Temple', sub: '16th-century Vijayanagara hanging pillar', badge: '~120 km · 2.5h' },
      { name: 'Shivanasamudra Falls', sub: 'Gaganachukki & Bharachukki Kaveri falls', badge: '~135 km · 3h' },
      { name: 'Mysuru (Expressway)', sub: 'Mysore Palace, Chamundi Hill & Zoo', badge: '~145 km · 2.5h' }
    ],
    weekend: [
      { name: 'Mysuru Royal Circuit', sub: 'Palace illumination, Zoo & Brindavan', badge: '~145 km · 2.5h' },
      { name: 'Coorg / Kodagu', sub: 'Coffee estates, Abbey Falls & Talakaveri', badge: '~250 km · 5–6h' },
      { name: 'MM Hills (Eastern Ghats)', sub: 'Sacred shrine, Nagamale trek & forest', badge: '~210 km · 4.5h' },
      { name: 'Chikmagalur', sub: 'Mullayanagiri peak & coffee hills', badge: '~245 km · 4.5h' }
    ],
    wild: [
      { name: 'Bandipur National Park', sub: '874 sq km Nilgiri Biosphere tiger reserve', badge: '~220 km · 4.5h' },
      { name: 'Hampi (UNESCO)', sub: 'Vijayanagara ruins, Vittala & Virupaksha', badge: '~350 km · 6–7h' },
      { name: 'Nagarhole (Kabini)', sub: 'Backwater safaris & black panther habitat', badge: '~220 km · 4.5h' },
      { name: 'Belur & Halebidu', sub: '12th-century Hoysala star-plan temples', badge: '~220 km · 4h' }
    ]
  };

  const tabs = document.querySelectorAll('.bv-seg-btn');
  const listEl = document.getElementById('bv-geo-list');

  function renderTab(key) {
    const items = geoData[key];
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
