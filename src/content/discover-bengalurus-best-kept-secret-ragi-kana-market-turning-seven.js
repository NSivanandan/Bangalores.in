(() => {
  const santheData = {
    stalls: [
      { name: 'Farm-Fresh Greens & Produce', sub: 'Direct from rural Karnataka growers', badge: 'Go by 11:30 AM' },
      { name: 'Khadi & Handloom Sarees', sub: 'Ilkal, Narayanpet & hand-spun kurtas', badge: 'Classrooms' },
      { name: 'Millets & Cold-Pressed Oils', sub: 'Ragi, navane, jaggery & raw honey', badge: 'Pesticide-Free' },
      { name: 'Terracotta & Village Crafts', sub: 'Pottery, bamboo baskets & cloth dolls', badge: 'Artisan Direct' }
    ],
    cafe: [
      { name: 'Ragi Mudde & Kaalu Saaru', sub: 'Steaming finger-millet balls & lentil curry', badge: 'Sunday Lunch' },
      { name: 'Millet Bisi Bele Bath', sub: 'Heirloom grain twist on a classic', badge: 'Hot & Fresh' },
      { name: 'Ragi Laddoo & Nippat', sub: 'Traditional jaggery & millet snacks', badge: 'Takeaway' },
      { name: 'Jackfruit Chips & Millet Kheer', sub: 'Seasonal sweets & crispy sides', badge: 'Wooden Benches' }
    ],
    planner: [
      { name: 'Sundays Only (10 AM – 4 PM)', sub: 'Closed Monday to Saturday', badge: 'Free Entry' },
      { name: 'Kalena Agrahara Metro', sub: 'Namma Metro Pink Line + short auto', badge: '~3.6 km' },
      { name: 'BMTC 365 / 215-H Buses', sub: 'Gottigere or Jambusavari Dinne stop', badge: '1 – 1.2 km walk' },
      { name: 'Cloth Bags + Cash & UPI', sub: 'Zero-plastic campus etiquette', badge: 'Checklist' }
    ]
  };

  const tabs = document.querySelectorAll('.bv-seg-btn');
  const listEl = document.getElementById('bv-santhe-list');

  function renderTab(key) {
    const items = santheData[key];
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
