(() => {
  const proxData = {
    metro: [
      { name: 'BTM Layout Metro', sub: 'Namma Metro Yellow Line', dist: '~1.8 km' },
      { name: 'Jayadeva Hospital Metro', sub: 'Yellow & Pink Line Interchange', dist: '~2.5 km' },
      { name: 'Arehalli BMTC Bus Depot', sub: 'Local Feeder & City Routes', dist: '~1.2 km' },
      { name: 'Bannerghatta Rd (IIMB)', sub: 'Pink Line Elevated Corridor', dist: '~3.0 km' }
    ],
    hubs: [
      { name: 'Silk Board Junction', sub: 'ORR & Hosur Rd Gateway', dist: '~3.2 km' },
      { name: 'Koramangala 4th–8th Block', sub: 'Startup & Dining Belt', dist: '~5.5 km' },
      { name: 'Electronic City Phase 1', sub: 'Via Yellow Line Metro', dist: '~13.5 km' },
      { name: 'Bellandur / EcoSpace', sub: 'Outer Ring Road IT Corridor', dist: '~11.0 km' }
    ],
    essentials: [
      { name: 'Sri Jayadeva Hospital', sub: 'Cardiac & Multi-Specialty', dist: '~2.5 km' },
      { name: 'Fortis & Apollo Hospitals', sub: 'Bannerghatta Road', dist: '~3.5 km' },
      { name: 'Vega City Mall', sub: 'Shopping, Cinema & Dining', dist: '~2.8 km' },
      { name: 'IIM Bangalore Campus', sub: 'Landmark Green Campus', dist: '~3.0 km' }
    ]
  };

  const tabs = document.querySelectorAll('.bv-seg-btn');
  const listEl = document.getElementById('bv-prox-list');

  function renderProx(cat) {
    const items = proxData[cat];
    if (!items || !listEl) return;
    listEl.innerHTML = items.map(item => `
      <li class="bv-prox-item">
        <div><span class="bv-prox-name">${item.name}</span><span class="bv-prox-sub">${item.sub}</span></div>
        <span class="bv-prox-dist">${item.dist}</span>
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
      renderProx(btn.dataset.cat);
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
