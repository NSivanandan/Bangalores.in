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

  // 2. Interactive Stage Explorer
  const stageData = {
    s1: {
      marks: 'Tavarekere · 16th Main',
      metro: 'BTM Layout (Yellow)',
      rent: '₹24k–₹34k / mo',
      who: 'Singles & Young Techies',
      note: 'Lively, walkable lanes packed with PGs (₹8.5k–₹16k/bed), street food, 16th Main boutiques, and quick hops to Koramangala.'
    },
    s2: {
      marks: 'Udupi Garden · Madiwala Lake',
      metro: 'BTM / Jayadeva',
      rent: '₹28k–₹38k / mo',
      who: 'Families & Professionals',
      note: 'Better-planned residential streets with neighbourhood parks, Asha Tiffins, Vega City Mall nearby, and lakeside walking access.'
    },
    s4: {
      marks: 'Bilekahalli · Devarachikkanahalli',
      metro: 'Jayadeva / IIM-B (Pink 2027)',
      rent: '₹23k–₹32k / mo',
      who: 'Quiet Flat Seekers',
      note: 'Slightly calmer residential pocket tucked off Bannerghatta Road with newer gated apartment complexes.'
    }
  };

  const stTabs = [...shell.querySelectorAll('.bv-stage-tab')];
  const stMarks = shell.querySelector('#st-marks');
  const stMetro = shell.querySelector('#st-metro');
  const stRent = shell.querySelector('#st-rent');
  const stWho = shell.querySelector('#st-who');
  const stNote = shell.querySelector('#st-note');

  stTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const d = stageData[tab.dataset.stage];
      if (!d) return;
      stTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      stMarks.textContent = d.marks;
      stMetro.textContent = d.metro;
      stRent.textContent = d.rent;
      stWho.textContent = d.who;
      stNote.textContent = d.note;
    });
  });

  // 3. Interactive 4-Layer Isometric BTM Inspector
  const layersData = [
    {
      tag: 'LAYER 01 · GREEN RIM',
      title: '114-Hectare Madiwala Lake & Kuvempu Nagar Park',
      desc: 'Provides morning walking loops, birdwatching, and tree canopy just steps away from Stage 2 apartment blocks.'
    },
    {
      tag: 'LAYER 02 · HOUSING ECOSYSTEM',
      title: 'Stages 1, 2 & 4 Flats, Builder Floors & PGs',
      desc: 'Covers everything from ₹8.5k–₹16k PG beds in Tavarekere to ₹24k–₹38k family 2 BHKs near Udupi Garden.'
    },
    {
      tag: 'LAYER 03 · FOOD & RETAIL',
      title: '16th Main Food Street, Asha Tiffins & Vega City',
      desc: 'High-density culinary corridor mixing classic darshinis with Truffles, Meghana Foods, and street-fashion boutiques.'
    },
    {
      tag: 'LAYER 04 · RAPID TRANSIT',
      title: 'BTM Layout Yellow Line Station (Live Since Aug 2025)',
      desc: 'Direct metro links to Electronic City and RV Road, sitting one stop from Jayadeva (Pink Line 2027) and Central Silk Board (Blue Line 2027–28).'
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
