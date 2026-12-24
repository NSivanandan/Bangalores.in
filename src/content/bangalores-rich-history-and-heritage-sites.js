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

  // 2. Interactive 4-Layer Isometric Heritage Inspector
  const layersData = [
    {
      tag: 'LAYER 01 · ANCIENT & VIJAYANAGARA CORE',
      title: '890 CE Begur Inscription, 1537 Mud Fort & Bull Temple',
      desc: 'Oldest documented roots of Bengaluru—including the Ganga-era Begur hero stone and Kempe Gowda I’s Chickpete market grid and Bull Temple.'
    },
    {
      tag: 'LAYER 02 · MYSURU SULTANATE ERA',
      title: '1761 Stone Fort, Tipu’s Teak Palace & Lalbagh',
      desc: 'Hyder Ali and Tipu Sultan rebuilt the fort in granite, completed the two-storey teak Summer Palace (1791), and expanded Lalbagh’s botanical terraces.'
    },
    {
      tag: 'LAYER 03 · COLONIAL, WADIYAR & REPUBLIC',
      title: 'Bangalore Palace, Cubbon Park, High Court & Vidhana Soudha',
      desc: 'Spans Greco-Roman Attara Kacheri (1867), Tudor-style Bangalore Palace (1887), and Karnataka’s Neo-Dravidian Vidhana Soudha (1956).'
    },
    {
      tag: 'LAYER 04 · MODERN ACCESS',
      title: 'Vidhana Soudha Public Tours & Purple/Pink Metro Links',
      desc: 'Weekend KSTDC guided tours inside Vidhana Soudha (launched 2025) and Namma Metro stations at KR Market, Lalbagh, and Vidhana Soudha simplify heritage visits.'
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

  // 3. Interactive Landmark Explorer
  const sitesByEra = {
    forts: [
      {
        era: '1537 / 1761 · KR MARKET METRO',
        name: 'Bangalore Fort (Delhi Gate)',
        desc: 'Originally built in mud by Kempe Gowda I (1537) and rebuilt in stone by Hyder Ali (1761); features the surviving Delhi Gate & bastions.',
        meta: '08:30–17:30 · Nominal ASI Entry'
      },
      {
        era: '1791 · KR MARKET METRO',
        name: 'Tipu Sultan’s Summer Palace',
        desc: 'Two-storey Indo-Islamic teakwood palace with floral frescoes, carved pillars, and a museum on Albert Victor Road.',
        meta: '08:30–17:30 · ~₹20 (IN) / ₹250 (INT)'
      }
    ],
    gardens: [
      {
        era: '1874–1887 · SAMPIGE RD / CUBBON PK',
        name: 'Bangalore Palace',
        desc: '45,000 sq ft Tudor Revival palace modelled on Windsor Castle with 30,000 archival photos, Raja Ravi Varma art, and Cameron gardens.',
        meta: '10:00–17:30 · ~₹240 (IN) / ₹460 (INT)'
      },
      {
        era: '1760 · LALBAGH METRO',
        name: 'Lalbagh Botanical Garden',
        desc: '240-acre garden begun by Hyder Ali with the 1889 Glass House, 1,000+ plant species, and 3-billion-year-old Lalbagh Rock.',
        meta: '06:00–19:00 · Free Morning Entry'
      }
    ],
    sacred: [
      {
        era: '1537 · NATIONAL COLLEGE METRO',
        name: 'Bull Temple (Dodda Basavana Gudi)',
        desc: 'Kempegowda-era Dravidian shrine in Basavanagudi housing a 15-ft monolithic granite Nandi and hosting the annual Kadalekai Parishe.',
        meta: '06:00–20:00 · Free Entry'
      },
      {
        era: '1882 · SHIVAJINAGAR (PINK 2027)',
        name: 'St. Mary’s Basilica',
        desc: 'Gothic-style church in Shivajinagar and Karnataka’s first Minor Basilica, famous for its 160-ft spire and September feast.',
        meta: '06:00–20:00 · Free Entry'
      }
    ],
    civic: [
      {
        era: '1956 · VIDHANA SOUDHA METRO',
        name: 'Vidhana Soudha & Attara Kacheri',
        desc: 'Karnataka’s Neo-Dravidian legislature facing the 1867 Greco-Roman red High Court; weekend public tours launched in 2025.',
        meta: 'Exterior 24/7 · Weekend Tour ~₹50'
      },
      {
        era: '1865 / 1870 · CUBBON PARK METRO',
        name: 'Cubbon Park & Government Museum',
        desc: '300-acre green lung housing the 1865 Government Museum (one of India’s oldest), Venkatappa Art Gallery, and State Central Library.',
        meta: 'Park 06:00–18:00 · Museum 10:00–17:00'
      }
    ]
  };

  const eraTabs = [...shell.querySelectorAll('.bv-era-tab')];
  const siteGrid = shell.querySelector('#bv-site-grid');

  function renderSites(era) {
    const list = sitesByEra[era] || [];
    if (!siteGrid) return;
    siteGrid.innerHTML = list.map((s) => `
      <div class="bv-site-card">
        <div class="bv-site-era">${s.era}</div>
        <div class="bv-site-name">${s.name}</div>
        <p class="bv-site-desc">${s.desc}</p>
        <div class="bv-site-meta">${s.meta}</div>
      </div>
    `).join('');
  }

  eraTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      eraTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      renderSites(tab.dataset.era);
    });
  });
  renderSites('forts');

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
