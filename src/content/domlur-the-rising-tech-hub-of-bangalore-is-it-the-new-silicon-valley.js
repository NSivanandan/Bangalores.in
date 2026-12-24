(() => {
  const domlurData = {
    egl: [
      { name: 'Embassy Golf Links (EGL)', sub: 'IBM, Microsoft, Goldman Sachs, JP Morgan', badge: 'In Domlur' },
      { name: 'WeWork & Hilton EGL', sub: 'Co-working & 247-key business hotel', badge: 'IRR Campus' },
      { name: 'Divyasree Technopolis', sub: 'Yemalur / HAL Airport Rd corridor', badge: '~10 min' },
      { name: 'Bagmane Tech Park', sub: 'CV Raman Nagar IT campus', badge: '~15 min' }
    ],
    commute: [
      { name: 'Indiranagar Metro Station', sub: 'Namma Metro Purple Line', badge: '~2–3 km' },
      { name: 'MG Road (CBD)', sub: 'Direct Old Airport Rd / Trinity link', badge: '~6 km' },
      { name: 'Koramangala', sub: 'Via Intermediate Ring Road', badge: '~3.5 km' },
      { name: 'Kempegowda Int’l Airport', sub: 'Via Hebbal / BMTC Vayu Vajra', badge: '~60–85 min' }
    ],
    essentials: [
      { name: 'Manipal & Cloudnine Hospitals', sub: 'Old Airport Road healthcare belt', badge: '~5–10 min' },
      { name: 'Chokkanathaswamy Temple', sub: '10th-century Chola heritage shrine', badge: 'Domlur Core' },
      { name: 'KGA Golf Course', sub: '18-hole green lung bordering EGL', badge: 'Adjacent' },
      { name: 'Toit & 100 Feet Rd Cafes', sub: 'Indiranagar dining & nightlife', badge: '~5–10 min' }
    ]
  };

  const tabs = document.querySelectorAll('.bv-seg-btn');
  const listEl = document.getElementById('bv-domlur-list');

  function renderTab(key) {
    const items = domlurData[key];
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
