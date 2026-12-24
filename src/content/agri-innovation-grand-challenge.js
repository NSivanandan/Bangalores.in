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

  // 2. Interactive 4-Layer Isometric Ecosystem Inspector
  const layersData = [
    {
      tag: 'LAYER 01 · GROUND VALIDATION',
      title: 'District Field Trials & FPO Pilots',
      desc: 'Startups validate technologies directly on Karnataka farms via C-CAMP’s agricultural sciences network, FPO trainings (e.g., Naragund FPC), and regional agritech summits.'
    },
    {
      tag: 'LAYER 02 · PROBLEM CURATION',
      title: '8 Farm & Allied-Sector Tracks',
      desc: 'Covers plastic mulching alternatives, arecanut/sandalwood protection, mechanisation, perishable safety, aquaculture/poultry monitoring, and precision water/nutrients.'
    },
    {
      tag: 'LAYER 03 · DEEP-TECH INCUBATION',
      title: 'C-CAMP Bengaluru Lab & 10 Edition 3 Winners',
      desc: 'Headquartered at GKVK Post, Bellary Road; incubates 10 selected Grand Challenge III winners alongside Bio for Climate and K-SAP cohorts.'
    },
    {
      tag: 'LAYER 04 · POLICY & CAPITAL',
      title: 'KITS, Dept. of IT, BT & S&T and Dept. of Agriculture (25:75 Split)',
      desc: 'Operates on a ₹15 crore 7-year CoE outlay (₹12.6 crore released) providing up to ₹50 lakh per startup alongside state budget alignment.'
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

  // 3. IntersectionObserver Scroll-Spy for Sticky Desktop TOC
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
