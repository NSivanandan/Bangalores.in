(function() {
  'use strict';

  // Base CTC Models by Role for 0-Years Baseline (in INR)
  const ROLE_BASE_CTC = {
    ai:        { base: 950000,  growthRate: 0.17, name: 'AI / Machine Learning Engineer' },
    sde:       { base: 750000,  growthRate: 0.14, name: 'Software Development Engineer' },
    backend:   { base: 820000,  growthRate: 0.15, name: 'Backend Systems Architect' },
    fullstack: { base: 720000,  growthRate: 0.13, name: 'Full Stack Developer' },
    frontend:  { base: 680000,  growthRate: 0.13, name: 'Frontend Engineer' },
    devops:    { base: 800000,  growthRate: 0.14, name: 'DevOps & SRE Specialist' },
    cloud:     { base: 850000,  growthRate: 0.15, name: 'Cloud Enterprise Architect' },
    pm:        { base: 800000,  growthRate: 0.16, name: 'Product Manager' },
    data:      { base: 740000,  growthRate: 0.14, name: 'Data Engineer & Analytics' },
    cyber:     { base: 780000,  growthRate: 0.14, name: 'Cybersecurity Specialist' }
  };

  const TIER_MULTIPLIERS = {
    service: 0.55,
    startup: 1.00,
    gcc:     1.35,
    product: 1.25,
    bigtech: 1.75
  };

  const TIER_NAMES = {
    service: 'IT SERVICES',
    startup: 'EARLY STARTUP',
    gcc:     'MNC GCC TIER-1',
    product: 'FUNDED PRODUCT',
    bigtech: 'TIER-1 BIG TECH'
  };

  const fmtLakhs = (val) => {
    if (val >= 10000000) {
      return '₹' + (val / 10000000).toFixed(2) + ' Cr';
    }
    return '₹' + (val / 100000).toFixed(1) + ' Lakhs';
  };

  const fmtInr = (val) => '₹' + Math.round(val).toLocaleString('en-IN');

  function calculateCompensation() {
    const expSlider = document.getElementById('expSlider');
    const expDirect = document.getElementById('expDirectInput');
    const exp = Math.max(0, parseFloat(expSlider.value) || 0);

    expDirect.value = exp;

    // Visual gradient on range track
    const pct = (exp / expSlider.max) * 100;
    expSlider.style.setProperty('--pct', `${pct}%`);

    const roleKey = document.getElementById('roleSelect').value;
    const tierKey = document.getElementById('tierSelect').value;

    const roleData = ROLE_BASE_CTC[roleKey] || ROLE_BASE_CTC.ai;
    const tierMult = TIER_MULTIPLIERS[tierKey] || 1.00;

    // Compound experience curve: Experience grows steeply in years 0-8, then stabilizes
    let expFactor = Math.pow(1 + roleData.growthRate, Math.min(exp, 10));
    if (exp > 10) {
      expFactor *= Math.pow(1 + (roleData.growthRate * 0.55), exp - 10);
    }

    // Active Skill Multipliers
    let skillBonus = 1.0;
    document.querySelectorAll('.bv-skill-chip.is-active').forEach(chip => {
      skillBonus *= parseFloat(chip.getAttribute('data-mult')) || 1.0;
    });

    // Total Estimated Gross CTC
    const totalCtc = Math.round(roleData.base * expFactor * tierMult * skillBonus);

    // Split components: Fixed vs Variable vs ESOPs
    let fixedPct = 0.78;
    let varPct = 0.12;
    let esopPct = 0.10;

    if (tierKey === 'bigtech') {
      fixedPct = 0.65;
      varPct = 0.15;
      esopPct = 0.20;
    } else if (tierKey === 'startup') {
      fixedPct = 0.70;
      varPct = 0.10;
      esopPct = 0.20;
    } else if (tierKey === 'service') {
      fixedPct = 0.88;
      varPct = 0.12;
      esopPct = 0.00;
    }

    const fixedAmt = totalCtc * fixedPct;
    const varAmt = totalCtc * varPct;
    const esopAmt = totalCtc * esopPct;

    // Net Monthly Take-Home Calculation (FY 2026-27 New Tax Regime)
    const standardDeduction = 75000;
    const epfAnnual = Math.min(fixedAmt * 0.40 * 0.12, 180000); // 12% of basic (basic ~40% of fixed)
    const grossCash = fixedAmt + varAmt; // Variable pay is taxable income too
    const taxableIncome = Math.max(0, grossCash - standardDeduction - epfAnnual);

    // FY 2026-27 New Tax Regime slabs (Finance Act 2025): 4/8/12/16/20/24L
    const slabs = [[400000,0],[400000,0.05],[400000,0.10],[400000,0.15],[400000,0.20],[400000,0.25],[Infinity,0.30]];
    let annualTax = 0, lower = 0;
    for (const [width, rate] of slabs) {
      const slice = Math.min(taxableIncome, lower + width) - lower;
      if (slice > 0) annualTax += slice * rate;
      lower += width;
      if (taxableIncome <= lower) break;
    }
    // Section 156 rebate: nil tax up to Rs 12L taxable income
    if (taxableIncome <= 1200000) annualTax = 0;

    // Cess 4%
    annualTax *= 1.04;
    const profTaxAnnual = 2400; // Karnataka PT
    const netAnnualCash = Math.max(0, grossCash - epfAnnual - annualTax - profTaxAnnual);
    const monthlyNetTakeHome = Math.round(netAnnualCash / 12);

    // Update Totals Display
    document.getElementById('ledgerGrossCtc').textContent = fmtLakhs(totalCtc);
    document.getElementById('ledgerTakeHome').textContent = fmtInr(monthlyNetTakeHome);
    document.getElementById('inhandProjectionVal').textContent = `~${fmtInr(monthlyNetTakeHome)} / mo`;
    document.getElementById('auditRoleSub').textContent = `${roleData.name} (${exp} Yrs Exp)`;
    document.getElementById('auditTierTag').textContent = TIER_NAMES[tierKey] || 'TECH HUB';

    // Percentile Calculation (0 to 100%)
    let percentile = 50;
    if (tierKey === 'bigtech') percentile = Math.min(96, 75 + exp * 1.5);
    else if (tierKey === 'gcc') percentile = Math.min(88, 65 + exp * 1.4);
    else if (tierKey === 'product') percentile = Math.min(82, 55 + exp * 1.4);
    else if (tierKey === 'service') percentile = Math.min(45, 20 + exp * 1.2);
    else percentile = Math.min(70, 40 + exp * 1.3);

    percentile = Math.round(percentile);
    document.getElementById('radialPercentileText').textContent = `${percentile}%`;
    document.getElementById('radialPercentileFill').setAttribute('stroke-dashoffset', 100 - percentile);
    document.getElementById('radialDescText').innerHTML = `Your profile sits at the <strong>${percentile}th Percentile</strong> for ${exp}-year ${roleData.name}s in Bengaluru.`;

    // Visual Component Progress Bar
    document.getElementById('barFixed').style.width = `${fixedPct * 100}%`;
    document.getElementById('barVar').style.width = `${varPct * 100}%`;
    document.getElementById('barEsop').style.width = `${esopPct * 100}%`;
    document.getElementById('pctFixedLabel').textContent = `${Math.round(fixedPct * 100)}% Fixed`;
    document.getElementById('pctVarLabel').textContent = `${Math.round(varPct * 100)}% Variable`;
    document.getElementById('pctEsopLabel').textContent = `${Math.round(esopPct * 100)}% Stocks`;

    // Itemized Breakdown Lines
    const breakdownCont = document.getElementById('ledgerBreakdownRows');
    breakdownCont.innerHTML = `
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>Fixed Base Cash Component</span>
          <span>${fmtLakhs(fixedAmt)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#0D9488; width:${fixedPct * 100}%;"></div></div>
      </div>
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>Performance Bonus / Variable</span>
          <span>${fmtLakhs(varAmt)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#EA580C; width:${varPct * 100}%;"></div></div>
      </div>
      ${esopAmt > 0 ? `
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>Annualized ESOPs / RSUs Grant</span>
          <span>${fmtLakhs(esopAmt)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#0284C7; width:${esopPct * 100}%;"></div></div>
      </div>` : ''}
      <div class="bv-item-line" style="border-top:1px dashed var(--slate-line); padding-top:0.4rem;">
        <div class="bv-line-labels">
          <span>Est. Monthly Income Tax (TDS)</span>
          <span style="color:#F87171;">-${fmtInr(annualTax / 12)}/mo</span>
        </div>
      </div>
    `;
  }

  // Stepper Buttons (+ / -)
  document.getElementById('btnExpMinus').addEventListener('click', () => {
    const s = document.getElementById('expSlider');
    s.value = Math.max(0, parseInt(s.value) - 1);
    calculateCompensation();
  });

  document.getElementById('btnExpPlus').addEventListener('click', () => {
    const s = document.getElementById('expSlider');
    s.value = Math.min(20, parseInt(s.value) + 1);
    calculateCompensation();
  });

  document.getElementById('expDirectInput').addEventListener('input', (e) => {
    const val = parseFloat(e.target.value) || 0;
    document.getElementById('expSlider').value = val;
    calculateCompensation();
  });

  // Presets Click Handler
  document.getElementById('presetGrid').addEventListener('click', (e) => {
    const card = e.target.closest('button[data-exp]');
    if (!card) return;
    document.querySelectorAll('#presetGrid .bv-demo-card').forEach(c => c.classList.remove('is-active'));
    card.classList.add('is-active');

    const exp = card.getAttribute('data-exp');
    const role = card.getAttribute('data-role');
    const tier = card.getAttribute('data-tier');
    const tag = card.getAttribute('data-tag');

    document.getElementById('expSlider').value = exp;
    document.getElementById('roleSelect').value = role;
    document.getElementById('tierSelect').value = tier;
    document.getElementById('activePresetTag').textContent = tag;

    calculateCompensation();
  });

  // Skills Toggles
  document.getElementById('skillsGrid').addEventListener('click', (e) => {
    const chip = e.target.closest('.bv-skill-chip');
    if (!chip) return;
    chip.classList.toggle('is-active');
    calculateCompensation();
  });

  // Event Listeners for Selects & Slider
  document.getElementById('expSlider').addEventListener('input', calculateCompensation);
  document.getElementById('roleSelect').addEventListener('change', calculateCompensation);
  document.getElementById('tierSelect').addEventListener('change', calculateCompensation);

  // Segmented Mode Navigation (Smooth Anchor Scrolls)
  const tabEstimate = document.getElementById('tabEstimate');
  const tabTakeHome = document.getElementById('tabTakeHome');
  const tabBenchmark = document.getElementById('tabBenchmark');

  function setTab(activeBtn) {
    [tabEstimate, tabTakeHome, tabBenchmark].forEach(b => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    activeBtn.classList.add('is-active');
    activeBtn.setAttribute('aria-selected', 'true');
  }

  tabEstimate.addEventListener('click', () => {
    setTab(tabEstimate);
    document.getElementById('expSlider').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  tabTakeHome.addEventListener('click', () => {
    setTab(tabTakeHome);
    document.getElementById('ledger-box').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  tabBenchmark.addEventListener('click', () => {
    setTab(tabBenchmark);
    document.querySelector('.bv-matrix-table').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // Copy Breakdown Report
  document.getElementById('btnCopyReport').addEventListener('click', function() {
    const ctc = document.getElementById('ledgerGrossCtc').textContent;
    const inhand = document.getElementById('ledgerTakeHome').textContent;
    const role = document.getElementById('roleSelect').selectedOptions[0].text;
    const tier = document.getElementById('tierSelect').selectedOptions[0].text;
    const exp = document.getElementById('expDirectInput').value;

    const summary = `--- Bengaluru Tech Salary & Comp Audit (2027) ---
Role: ${role} (${exp} Years Exp)
Employer Tier: ${tier}
• Estimated Gross CTC: ${ctc}
• Projected In-Hand Take-Home: ${inhand}/month
Percentile: ${document.getElementById('radialPercentileText').textContent} in Bengaluru

Calculated via Bangalore Vibe Tech Intelligence:
https://bangalores.in/bangalore-it-job-salary-estimator/`;

    bvCopyText(summary).then(ok => { if (!ok) { alert('Copy failed. Please copy the report manually.'); return; }
      const span = this.querySelector('span');
      const orig = span.textContent;
      span.textContent = 'Copied Comp Report!';
      setTimeout(() => span.textContent = orig, 2200);
    });
  });

  // Reset Button
  document.getElementById('btnResetTool').addEventListener('click', () => {
    document.querySelectorAll('.bv-skill-chip.is-active').forEach(c => c.classList.remove('is-active'));
    document.querySelector('#presetGrid button[data-exp="4"]').click();
  });

  // Interactive Leak Detector Checkboxes
  function updateLeak() {
    let saved = 0;
    document.querySelectorAll('.bv-leak-check:checked').forEach(chk => {
      saved += parseFloat(chk.getAttribute('data-amt')) || 0;
    });
    document.getElementById('leakTotalSaved').textContent = fmtInr(saved);
  }

  document.querySelectorAll('.bv-leak-check').forEach(chk => {
    chk.addEventListener('change', updateLeak);
  });

  // Initial Boot
  calculateCompensation();
  updateLeak();

})();
