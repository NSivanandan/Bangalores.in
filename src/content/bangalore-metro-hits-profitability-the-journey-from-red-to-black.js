(() => {
  const shell = document.querySelector('.bv-article-shell');
  if (!shell) return;

  // 1. Copy Link & Native Web Share
  const copyBtn = shell.querySelector('#bv-copy-link');
  const shareBtn = shell.querySelector('#bv-native-share');
  const canonicalUrl = document.querySelector('link[rel="canonical"]')?.href || window.location.href;

  if (navigator.share && shareBtn) {
    shareBtn.hidden = false;
    shareBtn.addEventListener('click', () => {
      navigator.share({ title: document.title, url: canonicalUrl }).catch(() => {});
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        const ok = await bvCopyText(canonicalUrl); if (!ok) throw new Error('copy failed');
        copyBtn.textContent = 'Link copied';
        setTimeout(() => { copyBtn.textContent = 'Copy link'; }, 2000);
      } catch {
        copyBtn.textContent = 'Copy failed';
      }
    });
  }

  // 2. Interactive 4-Layer Isometric Metro Inspector
  const layersData = [
    {
      tag: 'LAYER 01 · 2026–2027 NETWORK',
      title: '96.1 km Operational → Pink Underground & Blue Line 2027',
      desc: 'Yellow Line (Aug 2025) and elevated Pink Line (Nov 2026) are live; Pink Line underground to Nagawara and Blue Line Airport–ORR segments target 2027+.'
    },
    {
      tag: 'LAYER 02 · CAPITAL STRUCTURE',
      title: '₹763 Cr Annual Depreciation & Phase 2 Loan Servicing',
      desc: 'Explains why BMRCL posts a strong daily operating profit while reporting a net accounting loss until newly commissioned corridors mature.'
    },
    {
      tag: 'LAYER 03 · TECH & CLEAN ENERGY',
      title: 'CBTC Driverless, NCMC/UPI QR & Regenerative Braking',
      desc: 'Automated train control, mobile QR ticketing, and regenerative braking + station solar keep per-passenger operating costs lean.'
    },
    {
      tag: 'LAYER 04 · REVENUE ENGINE',
      title: '₹796.76 Cr Operating Revenue & Semi-Naming Rights',
      desc: 'Combines 8–10.48L daily riders with ₹131.60 crore in non-fare streams (station co-branding, retail, parking, and commercial leasing).'
    }
  ];

  const svgLayers = [...shell.querySelectorAll('.bv-iso-layer')];
  const segBtns = [...shell.querySelectorAll('[data-select-layer]')];
  const explodeRange = shell.querySelector('#bv-explode-range');
  const explodeToggle = shell.querySelector('#bv-explode-toggle');
  const inspTag = shell.querySelector('#bv-insp-tag');
  const inspTitle = shell.querySelector('#bv-insp-title');
  const inspDesc = shell.querySelector('#bv-insp-desc');

  function applyExplode(pct) {
    const t = Number(pct) / 100;
    const offsets = [22, 8, -8, -22];
    svgLayers.forEach((el) => {
      const idx = Number(el.dataset.layer);
      el.style.transform = `translateY(${(offsets[idx] * t).toFixed(1)}px)`;
    });
    if (explodeToggle) explodeToggle.textContent = pct > 10 ? 'Assemble' : 'Explode';
  }

  function selectLayer(idx) {
    const item = layersData[idx];
    if (!item) return;
    inspTag.textContent = item.tag;
    inspTitle.textContent = item.title;
    inspDesc.textContent = item.desc;
    segBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.selectLayer) === idx));
    });
    svgLayers.forEach((el) => {
      el.style.opacity = Number(el.dataset.layer) === idx ? '1' : '0.82';
    });
  }

  svgLayers.forEach((el) => {
    const idx = Number(el.dataset.layer);
    el.addEventListener('click', () => selectLayer(idx));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectLayer(idx);
      }
    });
  });

  segBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectLayer(Number(btn.dataset.selectLayer)));
  });

  if (explodeRange) {
    applyExplode(explodeRange.value);
    explodeRange.addEventListener('input', (e) => applyExplode(e.target.value));
  }

  if (explodeToggle && explodeRange) {
    explodeToggle.addEventListener('click', () => {
      const next = Number(explodeRange.value) > 10 ? 0 : 80;
      explodeRange.value = String(next);
      applyExplode(next);
    });
  }

  // 3. Interactive Line Explorer
  const linesData = {
    purple: {
      route: 'Challaghatta ↔ Whitefield',
      len: '43.49 km',
      status: 'Fully Operational',
      hubs: 'Majestic · MG Rd · ITPL',
      note: 'BMRCL’s highest-revenue spine, connecting West Bengaluru directly to CBD, Indiranagar, KR Puram, and Whitefield tech parks.'
    },
    green: {
      route: 'Madavara ↔ Silk Institute',
      len: '33.46 km',
      status: 'Fully Operational',
      hubs: 'Yeshwanthpur · Majestic · BSK',
      note: 'Extended to BIEC/Madavara in Nov 2024; anchors North–South industrial, market, and Banashankari–Jayanagar residential commutes.'
    },
    yellow: {
      route: 'RV Road ↔ Bommasandra',
      len: '19.15 km',
      status: 'Live (Aug 2025)',
      hubs: 'Jayadeva · Silk Board · E-City',
      note: 'Opened August 2025 with CBTC driverless tech, driving Namma Metro’s 10.48 lakh single-day ridership record.'
    },
    pink: {
      route: 'Kalena Agrahara ↔ Nagawara',
      len: '21.26 km',
      status: 'Elevated Live · UG 2027',
      hubs: 'Jayadeva · MG Rd · Cantonment',
      note: '7.5 km elevated section opened Nov 2026; 13.76 km underground CBD–Cantonment–Nagawara stretch targeted mid-2027.'
    },
    blue: {
      route: 'Silk Board ↔ KR Puram ↔ Airport',
      len: '58.19 km',
      status: 'Staged 2027–2028',
      hubs: 'Bellandur · KR Puram · KIA',
      note: 'Outer Ring Road IT corridor and Kempegowda International Airport express link—poised to become BMRCL’s largest revenue driver.'
    }
  };

  const lineTabs = [...shell.querySelectorAll('.bv-line-tab')];
  const lnRoute = shell.querySelector('#ln-route');
  const lnLen = shell.querySelector('#ln-len');
  const lnStatus = shell.querySelector('#ln-status');
  const lnHubs = shell.querySelector('#ln-hubs');
  const lnNote = shell.querySelector('#ln-note');

  lineTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const data = linesData[tab.dataset.line];
      if (!data) return;
      lineTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      lnRoute.textContent = data.route;
      lnLen.textContent = data.len;
      lnStatus.textContent = data.status;
      lnHubs.textContent = data.hubs;
      lnNote.textContent = data.note;
    });
  });

  // 4. IntersectionObserver Scroll-Spy for Sticky Desktop TOC
  const sections = [...shell.querySelectorAll('.bv-prose-section[id]')];
  const tocLinks = [...shell.querySelectorAll('.bv-toc-link')];

  if ('IntersectionObserver' in window && sections.length && tocLinks.length) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          tocLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        }
      }
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 });

    sections.forEach((sec) => observer.observe(sec));
  }
})();
