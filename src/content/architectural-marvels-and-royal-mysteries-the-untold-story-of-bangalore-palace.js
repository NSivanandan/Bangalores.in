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

  // 2. Interactive 4-Layer Isometric Palace Inspector
  const layersData = [
    {
      tag: 'LAYER 01 · ESTATE, LEGAL & TRANSIT',
      title: '472-Acre Grounds, SC ₹3,011 Cr TDR Stay & 2027 Metro',
      desc: 'Bordered by Ballari and Jayamahal roads (subject to the 29 May 2025 Supreme Court TDR stay) and served by Sampige Road / Cubbon Park Metro, with Pink Line Cantonment due mid-2027.'
    },
    {
      tag: 'LAYER 02 · BOTANICAL LANDSCAPE',
      title: 'John Cameron Gardens & Cultural Event Grounds',
      desc: 'Landscaped by Lalbagh’s John Cameron with century-old trees and open lawns hosting cultural festivals, exhibitions, and historic rock concerts.'
    },
    {
      tag: 'LAYER 03 · ROYAL INTERIORS',
      title: 'Durbar Hall, ~30,000 Photographs & Ravi Varma Art',
      desc: '45,000 sq ft across two levels with 35 rooms, carved wooden staircases, Edwardian furnishings, royal armoury, and 19th-century mythological paintings.'
    },
    {
      tag: 'LAYER 04 · EXTERIOR SHELL',
      title: 'Tudor Revival & Scottish Gothic Skyline (1874–1887)',
      desc: 'Two-storey granite structure featuring fortified corner towers, crenellated battlements, turreted parapets, Roman entrance arches, and ivy-clad facades modelled after Windsor Castle.'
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
