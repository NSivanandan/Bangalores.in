(function() {
  'use strict';

  // Base Monthly Deliverable Rates (in INR)
  const SERVICE_RATES = {
    seo:     { base: 34000, organic: true,  name: 'Generative SEO & GEO' },
    ppc:     { base: 26000, organic: false, name: 'Google & Meta Ads Mgmt' },
    smm:     { base: 22000, organic: true,  name: 'Social Media & Branding' },
    content: { base: 20000, organic: true,  name: 'Content & Case Studies' },
    email:   { base: 14000, organic: true,  name: 'CRM & WhatsApp Drips' },
    cro:     { base: 22000, organic: false, name: 'CRO & Landing Pages' }
  };

  const TIER_MULTIPLIERS = {
    freelancer: 0.58,
    agency:     1.00,
    enterprise: 2.30
  };

  const INDUSTRY_BENCHMARKS = {
    saas:        { mult: 1.15, roi: 4.2, cpl: '₹450 – ₹950',   name: 'SaaS / B2B Tech' },
    ecommerce:   { mult: 1.05, roi: 3.6, cpl: '₹220 – ₹550',   name: 'E-Commerce / D2C' },
    local:       { mult: 0.85, roi: 5.2, cpl: '₹180 – ₹400',   name: 'Local Healthcare / Studio' },
    realestate:  { mult: 1.25, roi: 5.8, cpl: '₹850 – ₹1,800', name: 'Real Estate & PropTech' },
    edtech:      { mult: 1.00, roi: 3.8, cpl: '₹300 – ₹650',   name: 'EdTech & Coaching' },
    hospitality: { mult: 0.90, roi: 4.5, cpl: '₹140 – ₹320',   name: 'F&B / Hospitality' }
  };

  const PROFILES = {
    startup: {
      services: ['seo', 'ppc'],
      adSpend: 25000,
      tier: 'agency',
      tag: 'BOOTSTRAPPED STARTUP'
    },
    sme: {
      services: ['seo', 'ppc', 'content', 'cro'],
      adSpend: 100000,
      tier: 'agency',
      tag: 'FUNDED SCALEUP / SME'
    },
    enterprise: {
      services: ['seo', 'ppc', 'smm', 'content', 'email', 'cro'],
      adSpend: 350000,
      tier: 'enterprise',
      tag: 'ENTERPRISE TECH / D2C'
    }
  };

  let activeTier = 'agency';
  let activeProfile = 'startup';

  const fmt = (v) => '₹' + Math.round(v).toLocaleString('en-IN');

  function calculate() {
    const indKey = document.getElementById('industrySelect').value;
    const indData = INDUSTRY_BENCHMARKS[indKey] || INDUSTRY_BENCHMARKS.saas;
    const tierMult = TIER_MULTIPLIERS[activeTier];
    const adSpend = parseFloat(document.getElementById('adSpendSlider').value) || 0;
    const goalFactor = { leads: 1.0, sales: 1.15, awareness: 0.88 }[document.getElementById('goalSelect').value] || 1.0;

    let retainerTotal = 0;
    let organicRetainer = 0;
    const selectedItems = [];

    document.querySelectorAll('.bv-svc-card.is-selected').forEach(card => {
      const key = card.getAttribute('data-svc');
      const item = SERVICE_RATES[key];
      if (item) {
        const cost = Math.round(item.base * tierMult * indData.mult);
        retainerTotal += cost;
        if (item.organic) organicRetainer += cost;
        selectedItems.push({ name: item.name, cost: cost });
      }
    });

    const allIn = retainerTotal + adSpend;

    // Update Totals
    document.getElementById('ledgerRetainer').textContent = fmt(retainerTotal);
    document.getElementById('ledgerAllIn').textContent = fmt(allIn);
    document.getElementById('adSpendText').textContent = fmt(adSpend);
    document.getElementById('auditSub').textContent = `Calibrated for ${indData.name}`;

    // Target ROI Calculation
    const targetRoi = indData.roi * goalFactor;
    document.getElementById('radialRoiText').textContent = targetRoi.toFixed(1) + 'x';
    // Stroke offset: range 1x to 8x mapped to 0-100%
    const gaugePct = Math.min(Math.max(Math.round(((targetRoi - 1) / 7) * 100), 10), 95);
    document.getElementById('radialRoiFill').setAttribute('stroke-dashoffset', 100 - gaugePct);
    document.getElementById('radialDesc').textContent = `Expected blended return of ₹${targetRoi.toFixed(1)}0 per ₹1 invested across marketing channels.`;

    // Asset Balance (Organic Equity vs Paid Ads)
    if (allIn > 0) {
      const pOrg = Math.round((organicRetainer / allIn) * 100);
      const pPaid = 100 - pOrg;
      document.getElementById('barOrganic').style.width = pOrg + '%';
      document.getElementById('barPaid').style.width = pPaid + '%';
      document.getElementById('pctOrganicLabel').textContent = `${pOrg}% Organic Asset Retainer`;
      document.getElementById('pctPaidLabel').textContent = `${pPaid}% Paid Ad Spend`;
    }

    // Pipeline Revenue Model
    const estPipeline = allIn * targetRoi;
    document.getElementById('pipelineVal').textContent = `~${fmt(estPipeline)} / mo`;
    document.getElementById('pipelineDesc').innerHTML = `Estimated qualified pipeline generated per month. Typical ${indData.name} CPL in Bengaluru: <strong>${indData.cpl}</strong>.`;

    // Itemized Breakdown Lines
    const breakdownCont = document.getElementById('ledgerBreakdownRows');
    breakdownCont.innerHTML = '';
    selectedItems.forEach(item => {
      const row = document.createElement('div');
      row.className = 'bv-item-line';
      row.innerHTML = `
        <div class="bv-line-labels">
          <span>${item.name}</span>
          <span>${fmt(item.cost)}/mo</span>
        </div>
        <div class="bv-dual-progress">
          <div style="background:#0D9488; width:${Math.min((item.cost / retainerTotal) * 100, 100)}%;"></div>
        </div>
      `;
      breakdownCont.appendChild(row);
    });

    if (adSpend > 0) {
      const adRow = document.createElement('div');
      adRow.className = 'bv-item-line';
      adRow.innerHTML = `
        <div class="bv-line-labels">
          <span style="color:#FB923C;">Direct Platform Ad Spend</span>
          <span>${fmt(adSpend)}/mo</span>
        </div>
        <div class="bv-dual-progress">
          <div style="background:#EA580C; width:100%;"></div>
        </div>
      `;
      breakdownCont.appendChild(adRow);
    }
  }

  // Profile Presets
  document.getElementById('profileGrid').addEventListener('click', (e) => {
    const card = e.target.closest('button[data-profile]');
    if (!card) return;
    document.querySelectorAll('#profileGrid .bv-demo-card').forEach(c => c.classList.remove('is-active'));
    card.classList.add('is-active');

    const key = card.getAttribute('data-profile');
    const prof = PROFILES[key];
    activeProfile = key;
    activeTier = prof.tier;

    document.getElementById('activeProfileTag').textContent = prof.tag;
    document.getElementById('adSpendSlider').value = prof.adSpend;

    // Toggle service selection
    document.querySelectorAll('#servicesGrid .bv-svc-card').forEach(svcCard => {
      const sKey = svcCard.getAttribute('data-svc');
      if (prof.services.includes(sKey)) {
        svcCard.classList.add('is-selected');
      } else {
        svcCard.classList.remove('is-selected');
      }
    });

    // Toggle tier buttons
    document.querySelectorAll('#tierStrip .bv-tier-btn').forEach(btn => {
      if (btn.getAttribute('data-tier') === activeTier) {
        btn.classList.add('is-active');
      } else {
        btn.classList.remove('is-active');
      }
    });

    document.getElementById('auditTierTag').textContent = activeTier.toUpperCase() + ' PARTNER';
    calculate();
  });

  // Service Card Click Toggles
  document.getElementById('servicesGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.bv-svc-card');
    if (!card) return;
    card.classList.toggle('is-selected');

    // Ensure at least 1 service is picked
    const selectedCount = document.querySelectorAll('.bv-svc-card.is-selected').length;
    if (selectedCount === 0) {
      card.classList.add('is-selected');
    }
    calculate();
  });

  // Agency Tier Buttons
  document.getElementById('tierStrip').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-tier]');
    if (!btn) return;
    document.querySelectorAll('#tierStrip .bv-tier-btn').forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    activeTier = btn.getAttribute('data-tier');
    document.getElementById('auditTierTag').textContent = activeTier.toUpperCase() + ' PARTNER';
    calculate();
  });

  // Selects & Sliders
  document.getElementById('industrySelect').addEventListener('change', calculate);
  document.getElementById('goalSelect').addEventListener('change', calculate);
  document.getElementById('adSpendSlider').addEventListener('input', calculate);

  // Tab Navigation (Scroll into view)
  const tabQuick = document.getElementById('tabQuick');
  const tabCustom = document.getElementById('tabCustom');
  const tabRoi = document.getElementById('tabRoi');

  function setTab(activeBtn) {
    [tabQuick, tabCustom, tabRoi].forEach(b => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    activeBtn.classList.add('is-active');
    activeBtn.setAttribute('aria-selected', 'true');
  }

  tabQuick.addEventListener('click', () => {
    setTab(tabQuick);
    document.getElementById('profileGrid').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  tabCustom.addEventListener('click', () => {
    setTab(tabCustom);
    document.getElementById('servicesGrid').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  tabRoi.addEventListener('click', () => {
    setTab(tabRoi);
    document.getElementById('ledger-box').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // Copy Proposal Button
  document.getElementById('btnCopyProposal').addEventListener('click', function() {
    const retainer = document.getElementById('ledgerRetainer').textContent;
    const allIn = document.getElementById('ledgerAllIn').textContent;
    const adSpend = document.getElementById('adSpendText').textContent;
    const pipeline = document.getElementById('pipelineVal').textContent;
    const indName = document.getElementById('industrySelect').selectedOptions[0].text;

    const summary = `--- Bengaluru Digital Marketing Budget Proposal (2027) ---
Vertical: ${indName}
Agency Partner Model: ${activeTier.toUpperCase()}
• Monthly Agency Retainer: ${retainer}/mo
• Direct Paid Ad Spend: ${adSpend}/mo
• Total All-In Monthly Investment: ${allIn}/mo
• Target Pipeline Gross Impact: ${pipeline}

Generated via Bangalore Vibe Marketing Engine:
https://bangalores.in/bangalore-digital-marketing-cost-calculator/`;

    bvCopyText(summary).then(ok => { if (!ok) { alert('Copy failed. Please copy the report manually.'); return; }
      const span = this.querySelector('span');
      const orig = span.textContent;
      span.textContent = 'Copied Proposal!';
      setTimeout(() => span.textContent = orig, 2200);
    });
  });

  // Reset Button
  document.getElementById('btnResetTool').addEventListener('click', () => {
    document.querySelector('#profileGrid button[data-profile="startup"]').click();
    document.getElementById('industrySelect').value = 'saas';
    document.getElementById('goalSelect').value = 'leads';
    calculate();
  });

  // Interactive Leak Detector Checkboxes
  function updateLeak() {
    let saved = 0;
    document.querySelectorAll('.bv-leak-checkbox:checked').forEach(chk => {
      saved += parseFloat(chk.getAttribute('data-amt')) || 0;
    });
    document.getElementById('leakTotalReclaimed').textContent = fmt(saved);
  }

  document.querySelectorAll('.bv-leak-checkbox').forEach(chk => {
    chk.addEventListener('change', updateLeak);
  });

  // Initialize
  calculate();
  updateLeak();

})();
