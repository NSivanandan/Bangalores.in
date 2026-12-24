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

  // 2. Interactive Top-10 Real Bengaluru AI Startups Directory
  const startups = [
    { rank: '01', name: 'Sarvam AI', cat: 'indic', label: 'Indic & Sovereign LLM', desc: 'Builds full-stack Indian-language foundation models (Sarvam-1, Bulbul TTS, Saaras STT) for enterprise and public-sector voice agents.', edge: 'Selected under IndiaAI Mission' },
    { rank: '02', name: 'Krutrim', cat: 'indic', label: 'LLM & GPU Cloud', desc: 'India’s first AI unicorn developing multilingual models across 22 scheduled Indian languages plus Krutrim Cloud GPU infrastructure.', edge: 'Sovereign Cloud + 22 Languages' },
    { rank: '03', name: 'Gnani.ai', cat: 'indic', label: 'Voice-First AI', desc: 'Specialises in low-latency Indic speech recognition, voice biometrics, and automated banking/civic voice assistants.', edge: 'Selected under IndiaAI Mission' },
    { rank: '04', name: 'Yellow.ai', cat: 'agents', label: 'Enterprise Agents', desc: 'Deploys autonomous, multilingual customer-service and employee-support AI agents across 135+ languages for global enterprises.', edge: '135+ Languages · Global SaaS' },
    { rank: '05', name: 'Observe.AI', cat: 'agents', label: 'Contact Centre AI', desc: 'Transforms voice-heavy contact centres with real-time agent assist, automated QA, and conversation intelligence.', edge: 'Real-Time Agentic QA' },
    { rank: '06', name: 'Murf AI', cat: 'indic', label: 'AI Voice Studio', desc: 'Bengaluru-born generative voice platform enabling enterprises to dub and produce studio-grade multilingual audio at scale.', edge: '20+ Languages · Dubbing Suite' },
    { rank: '07', name: 'Composio', cat: 'agents', label: 'Agent Infrastructure', desc: 'Provides the integration and tool-calling layer connecting AI agents reliably to 250+ enterprise apps like GitHub, Slack, and Salesforce.', edge: '250+ Agent Tool Integrations' },
    { rank: '08', name: 'Pixxel', cat: 'deeptech', label: 'Space & Earth AI', desc: 'Operates hyperspectral Earth-observation satellites paired with its Aurora AI analytics platform for climate, energy, and mining.', edge: 'Fireflies Constellation + Aurora AI' },
    { rank: '09', name: 'Niramai', cat: 'deeptech', label: 'HealthTech AI', desc: 'Pioneered Thermalytix—a radiation-free, non-invasive AI breast cancer screening platform deployed across hospitals and clinics.', edge: 'Low-Cost Non-Invasive Screening' },
    { rank: '10', name: 'Cropin', cat: 'deeptech', label: 'AgriTech AI', desc: 'Delivers satellite- and plot-level agricultural intelligence (Cropin Sage) to global agribusinesses, banks, and food brands.', edge: 'Global Crop & Climate Intelligence' }
  ];

  const dirTabs = [...shell.querySelectorAll('.bv-dir-tab')];
  const stGrid = shell.querySelector('#bv-startup-grid');

  function renderStartups(cat) {
    const list = cat === 'all' ? startups : startups.filter((s) => s.cat === cat);
    if (!stGrid) return;
    stGrid.innerHTML = list.map((s) => `
      <div class="bv-startup-card">
        <div>
          <div class="bv-st-top">
            <span class="bv-st-rank">#${s.rank}</span>
            <span class="bv-st-cat">${s.label}</span>
          </div>
          <div class="bv-st-name">${s.name}</div>
          <p class="bv-st-desc">${s.desc}</p>
        </div>
        <div class="bv-st-edge">${s.edge}</div>
      </div>
    `).join('');
  }

  dirTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      dirTabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      renderStartups(tab.dataset.cat);
    });
  });
  renderStartups('all');

  // 3. Interactive 4-Layer Isometric AI Stack Inspector
  const layersData = [
    {
      tag: 'LAYER 01 · TALENT & RESEARCH',
      title: 'IISc, IIIT-B, 400k+ Engineers & Global VCs',
      desc: 'Academic breakthroughs at IISc/ARTPARK paired with ~40%+ of India’s AI venture capital and deep engineering talent.'
    },
    {
      tag: 'LAYER 02 · INFRASTRUCTURE & COMPUTE',
      title: 'Composio Agent Tooling, Krutrim Cloud & IndiaAI GPUs',
      desc: 'Provides subsidised GPU clusters under the ₹10,371.92 Cr IndiaAI Mission alongside developer agent-integration layers.'
    },
    {
      tag: 'LAYER 03 · SOVEREIGN MODELS',
      title: 'Sarvam AI, Gnani.ai & Murf Voice Models',
      desc: 'Indigenous LLMs and low-latency Indic speech engines trained specifically for India’s 22 scheduled languages and accents.'
    },
    {
      tag: 'LAYER 04 · APPLIED VERTICAL AI',
      title: 'Yellow.ai, Observe.AI, Pixxel, Niramai & Cropin',
      desc: 'Translates core models into revenue-generating enterprise agents, hyperspectral earth analytics, non-invasive cancer screening, and global farm intelligence.'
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
