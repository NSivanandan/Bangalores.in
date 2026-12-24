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

  // 2. Interactive 5-Hub Night Food Explorer
  const hubsData = {
    vvpuram: {
      hours: '18:30–23:00',
      diet: '100% Vegetarian',
      cost: '₹250–₹450',
      metro: 'National College',
      note: 'Must-order: Akki rotti, holige (obbattu), floating pani puri, gobi manchurian, rose gulkand, and winter avarekai specials (Dec–Feb).'
    },
    mosque: {
      hours: '19:00–00:30+',
      diet: 'Non-Veg & Sweets',
      cost: '₹400–₹700',
      metro: 'MG Rd / Pink 2027',
      note: 'Must-order: Patthar ka gosht, seekh kebabs, mutton samosas, shawarma, and chilled rose falooda along Mosque Road & Russell Market.'
    },
    indiranagar: {
      hours: '19:00–01:00 AM',
      diet: 'Global & Fusion',
      cost: '₹600–₹1,200',
      metro: 'Indiranagar (Purple)',
      note: 'Must-order: Late-night Korean BBQ, artisanal gelato, wood-fired pizza, burger joints, and speciality coffee along 100 Ft Rd & Koramangala 80 Ft Rd.'
    },
    cbd: {
      hours: '19:00–01:00 AM',
      diet: 'Cafes & Rolls',
      cost: '₹400–₹800',
      metro: 'MG Road / Cubbon Pk',
      note: 'Must-order: Street rolls, warm waffles, ice creams, and late-evening bistro plates along Church Street and Brigade Road.'
    },
    midnight: {
      hours: '23:00–02:00 AM',
      diet: 'Veg & Non-Veg',
      cost: '₹350–₹700',
      metro: 'Cab / Auto (Post-11 PM)',
      note: 'Must-order: Empire ghee rice & coin parotta, Rameshwaram Cafe ghee podi idli, and Koramangala dessert parlours.'
    }
  };

  const hubTabs = [...shell.querySelectorAll('.bv-hub-tab')];
  const hbHours = shell.querySelector('#hb-hours');
  const hbDiet = shell.querySelector('#hb-diet');
  const hbCost = shell.querySelector('#hb-cost');
  const hbMetro = shell.querySelector('#hb-metro');
  const hbNote = shell.querySelector('#hb-note');

  hubTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const d = hubsData[tab.dataset.hub];
      if (!d) return;
      hubTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      hbHours.textContent = d.hours;
      hbDiet.textContent = d.diet;
      hbCost.textContent = d.cost;
      hbMetro.textContent = d.metro;
      hbNote.textContent = d.note;
    });
  });

  // 3. Interactive 4-Layer Isometric Night Map Inspector
  const layersData = [
    {
      tag: 'LAYER 01 · EARLY EVENING VEG',
      title: 'V.V. Puram Food Street (18:30–23:00)',
      desc: 'Cobbled pure-vegetarian food lane near National College Metro serving akki rotti, holige, winter avarekai specials, and rose gulkand.'
    },
    {
      tag: 'LAYER 02 · CHARCOAL & KEBABS',
      title: 'Mosque Road (Frazer Town) & Shivajinagar',
      desc: 'Aromatic grill stalls dishing out patthar ka gosht, seekh kebabs, mutton samosas, and falooda from dusk past midnight.'
    },
    {
      tag: 'LAYER 03 · 1 AM COSMOPOLITAN',
      title: 'Indiranagar, Koramangala & Church Street',
      desc: 'Extended 1:00 AM hospitality hubs packed with global fusion kitchens, burgers, Korean grills, and cosy bistros.'
    },
    {
      tag: 'LAYER 04 · PAST MIDNIGHT',
      title: 'Empire, Rameshwaram Cafe & Artisanal Dessert Bars',
      desc: 'For post-midnight cravings, locals head to Empire (ghee rice & coin parotta), Rameshwaram Cafe (ghee podi idli), or Koramangala gelato parlours.'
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
