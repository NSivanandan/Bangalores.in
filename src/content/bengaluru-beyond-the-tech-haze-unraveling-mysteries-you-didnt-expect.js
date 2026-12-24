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

  // 2. Interactive 5-Category Cultural Explorer
  const expData = {
    temples: [
      {
        tag: 'GAVIPURAM · NATIONAL COLLEGE METRO',
        name: 'Gavi Gangadhareshwara Cave Temple',
        desc: 'Monolithic rock-cut Shiva shrine aligned so Makar Sankranti sunbeams illuminate the inner Linga.',
        meta: 'Best: Jan 14–15 Sunset · Free'
      },
      {
        tag: 'BASAVANAGUDI · 1537',
        name: 'Bull Temple & Kadalekai Parishe',
        desc: 'Kempegowda-era temple with a 15-ft monolithic granite Nandi and annual Nov–Dec groundnut fair.',
        meta: '06:00–20:00 · Free'
      }
    ],
    food: [
      {
        tag: 'MALLESWARAM · EST. 1920s',
        name: 'CTR (Central Tiffin Room)',
        desc: 'Iconic heritage spot for crisp butter-fried benne masala dosa and filter coffee on 7th Cross.',
        meta: '07:30–12:30 & 16:00–21:30'
      },
      {
        tag: 'VISVESVARAPURAM · NATIONAL COLLEGE METRO',
        name: 'V.V. Puram Food Street & Brahmin’s',
        desc: 'Evening vegetarian street-food corridor (akki rotti, holige) plus 1965 Brahmin’s Coffee Bar nearby.',
        meta: 'V.V. Puram: 18:30–23:00'
      }
    ],
    art: [
      {
        tag: 'KASTURBA RD · CUBBON PARK METRO',
        name: 'MAP & NGMA (Vasanth Nagar)',
        desc: 'Museum of Art & Photography (MAP) and National Gallery of Modern Art inside Manikyavelu Mansion.',
        meta: 'Tue–Sun · 10:00–18:00'
      },
      {
        tag: 'KUMARA KRUPA RD & JP NAGAR',
        name: 'Chitra Santhe & Ranga Shankara',
        desc: 'Karnataka Chitrakala Parishath’s January open-street art fair and JP Nagar’s landmark theatre.',
        meta: 'Chitra Santhe: Every January'
      }
    ],
    lakes: [
      {
        tag: '240 + 300 ACRES · GREEN/PURPLE LINE',
        name: 'Lalbagh & Cubbon Park',
        desc: '18th-century Glass House & 3B-year-old rock at Lalbagh; bamboo groves & library at Cubbon Park.',
        meta: '06:00–18:00 · Free Morning Walks'
      },
      {
        tag: 'MALLESWARAM & HALASURU',
        name: 'Sankey Tank, Ulsoor & Hebbal Lakes',
        desc: 'Scenic sunrise walking loops, boating at Ulsoor, and wetland birdwatching.',
        meta: 'Best: 06:00–08:30 AM'
      }
    ],
    markets: [
      {
        tag: 'CITY MARKET · KR MARKET METRO',
        name: 'KR Market Dawn Flower Auction',
        desc: 'Sensory explosion of jasmine, marigold, and rose garlands traded at wholesale prices.',
        meta: 'Peak: 05:00–08:00 AM'
      },
      {
        tag: '400+ YRS OLD & CANTONMENT',
        name: 'Chickpete Silk & Commercial Street',
        desc: 'Handloom Kanjeevaram/Mysuru silk lanes in Chickpete paired with bustling Commercial Street alleys.',
        meta: '10:30–21:00 · Avoid Peak Cars'
      }
    ]
  };

  const expTabs = [...shell.querySelectorAll('.bv-exp-tab')];
  const expGrid = shell.querySelector('#bv-exp-grid');

  function renderExp(cat) {
    const list = expData[cat] || [];
    if (!expGrid) return;
    expGrid.innerHTML = list.map((item) => `
      <div class="bv-exp-card">
        <div class="bv-exp-tag">${item.tag}</div>
        <div class="bv-exp-name">${item.name}</div>
        <p class="bv-exp-desc">${item.desc}</p>
        <div class="bv-exp-meta">${item.meta}</div>
      </div>
    `).join('');
  }

  expTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      expTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      renderExp(tab.dataset.exp);
    });
  });
  renderExp('temples');

  // 3. Interactive 4-Layer Isometric Cultural Inspector
  const layersData = [
    {
      tag: 'LAYER 01 · SACRED STONE',
      title: 'Bull Temple, Gavi Gangadhareshwara & Someshwara',
      desc: 'Ancient monolithic shrines, Chola–Vijayanagara carvings, and Makar Sankranti solar astronomy preserved in South and East Bengaluru.'
    },
    {
      tag: 'LAYER 02 · GREEN LUNGS & WATERFRONTS',
      title: 'Lalbagh (240 Ac), Cubbon Park (300 Ac) & Sankey Tank',
      desc: 'Century-old botanical gardens, Peninsular Gneiss outcrops, and urban lakes anchoring Bengaluru’s biodiversity and morning walk culture.'
    },
    {
      tag: 'LAYER 03 · FOOD & DAWN COMMERCE',
      title: 'KR Market 5 AM Flowers, CTR, Brahmin’s & V.V. Puram',
      desc: 'Historic tiffin rooms, 400-year-old Chickpete silk lanes, and pure-vegetarian night food streets.'
    },
    {
      tag: 'LAYER 04 · ARTS & CULTURE',
      title: 'MAP, NGMA, Chitra Santhe & Ranga Shankara Theatre',
      desc: 'From Kasturba Road’s Museum of Art & Photography (MAP) and NGMA’s heritage mansion to JP Nagar’s Ranga Shankara theatre and January’s Chitra Santhe street art fair.'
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
