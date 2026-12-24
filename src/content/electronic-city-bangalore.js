(() => {
  const ecityData = {
    phases: [
      { name: 'Phase I (184 Acres Core)', sub: 'Infosys, Wipro, HP, IIIT-Bangalore', badge: 'West of NH44' },
      { name: 'Phase II (148 Acres Core)', sub: 'TCS, Tech Mahindra, HCL, Siemens', badge: 'East of NH44' },
      { name: 'ELCITA Township Governance', sub: 'Dedicated roads, power & IoT grid', badge: 'Since 2013' },
      { name: 'Startup & Co-Working', sub: 'STPI, IIIT-B Innovation, WeWork, Awfis', badge: '200+ Firms' }
    ],
    metro: [
      { name: 'Electronic City Metro Station', sub: 'Yellow Line · Konappana Agrahara', badge: 'Operational' },
      { name: 'Huskur Road & Hebbagodi', sub: 'Serving Phase II & Bommasandra', badge: 'Yellow Line' },
      { name: 'Silk Board & Jayadeva', sub: '20–30 min direct Metro ride', badge: 'Interchange' },
      { name: 'Elevated Expressway & NICE Rd', sub: '9.98-km express link + ring road', badge: 'Road Spine' }
    ],
    living: [
      { name: 'M5 Ecity Mall & NeoMall', sub: 'Multiplexes, retail & dining', badge: 'Veerasandra' },
      { name: 'Narayana Health City', sub: 'Flagship multi-specialty hospital', badge: '~15 min' },
      { name: 'IIIT-B & Indus International', sub: 'Tech university & IB/CBSE schools', badge: 'Education' },
      { name: '46 Ounces & Neeladri Rd', sub: 'Craft breweries, cafes & gyms', badge: 'Social Hub' }
    ]
  };

  const tabs = document.querySelectorAll('.bv-seg-btn');
  const listEl = document.getElementById('bv-ecity-list');

  function renderTab(key) {
    const items = ecityData[key];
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
