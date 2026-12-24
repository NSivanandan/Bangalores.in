(function() {
  'use strict';

  // 2027 KERC Tariff Slabs for BESCOM
  const TARIFFS = {
    'domestic-urban': {
      slabs: [
        { max: 100, rate: 5.90 },
        { max: Infinity, rate: 7.00 }
      ],
      fixedPerKw: 110,
      facRate: 0.28,
      taxPct: 0.09,
      eligibleSubsidy: true
    },
    'domestic-rural': {
      slabs: [
        { max: 100, rate: 5.40 },
        { max: Infinity, rate: 6.50 }
      ],
      fixedPerKw: 90,
      facRate: 0.25,
      taxPct: 0.09,
      eligibleSubsidy: true
    },
    'commercial': {
      slabs: [
        { max: Infinity, rate: 8.50 }
      ],
      fixedPerKw: 160,
      facRate: 0.35,
      taxPct: 0.09,
      eligibleSubsidy: false
    },
    'industrial': {
      slabs: [
        { max: 500, rate: 7.10 },
        { max: Infinity, rate: 7.90 }
      ],
      fixedPerKw: 210,
      facRate: 0.38,
      taxPct: 0.09,
      eligibleSubsidy: false
    }
  };

  const LOAD_PHASE_MAP = {
    'single-2': 2,
    'single-3': 3,
    'single-4': 4,
    'three-6': 6
  };

  const fmt = (v) => '₹' + Math.round(v).toLocaleString('en-IN');

  function calculateBill() {
    const unitsSlider = document.getElementById('unitsSlider');
    const unitsDirect = document.getElementById('unitsDirectInput');
    const units = Math.max(0, parseFloat(unitsSlider.value) || 0);

    unitsDirect.value = units;

    // Visual slider gradient percentage track
    const pct = ((units - unitsSlider.min) / (unitsSlider.max - unitsSlider.min)) * 100;
    unitsSlider.style.setProperty('--pct', `${pct}%`);

    const catKey = document.getElementById('tariffCategorySelect').value;
    const phaseKey = document.getElementById('meterPhaseSelect').value;
    const isGruhaJyotiActive = document.getElementById('gruhaJyotiToggle').checked;
    const avgUnits = parseFloat(document.getElementById('avgUnitsInput').value) || 120;

    // Factual Gruha Jyoti Entitlement formula: (12-Mo Avg + 10%), max 200 units
    const entitledUnits = Math.min(Math.round(avgUnits * 1.10), 200);
    document.getElementById('entitlementUnitsLabel').textContent = `${entitledUnits} Units Max Free`;

    const tariff = TARIFFS[catKey] || TARIFFS['domestic-urban'];
    const loadKw = LOAD_PHASE_MAP[phaseKey] || 2;

    // 1. Calculate Slab Energy Charges
    let rem = units;
    let energyTotal = 0;
    let slab1Units = 0;
    let slab2Units = 0;

    if (tariff.slabs.length === 1) {
      energyTotal = rem * tariff.slabs[0].rate;
      slab1Units = rem;
    } else {
      // Slab 1 (0 to 100)
      const u1 = Math.min(rem, 100);
      energyTotal += u1 * tariff.slabs[0].rate;
      slab1Units = u1;
      rem -= u1;

      // Slab 2 (101+)
      if (rem > 0) {
        energyTotal += rem * tariff.slabs[1].rate;
        slab2Units = rem;
      }
    }

    // 2. Fixed Demand Charges
    const fixedTotal = loadKw * tariff.fixedPerKw;

    // 3. Fuel Adjustment Charge (FAC)
    const facTotal = units * tariff.facRate;

    // 4. Electricity Duty (9%)
    const taxTotal = (energyTotal + fixedTotal) * tariff.taxPct;

    // Gross Bill Total
    const grossBill = energyTotal + fixedTotal + facTotal + taxTotal;

    // 5. Subsidy Evaluation (Factual Karnataka 2027 Gruha Jyoti rules)
    let netPayable = grossBill;
    let subsidyStatus = 'none'; // 'full', 'partial', 'void'

    if (tariff.eligibleSubsidy && isGruhaJyotiActive) {
      if (units <= entitledUnits) {
        // Complete Subsidy (100% Free Bill)
        netPayable = 0;
        subsidyStatus = 'full';
      } else if (units <= 200) {
        // Partial Subsidy: User only pays for the delta beyond entitlement
        const extraUnits = units - entitledUnits;
        const extraEnergy = extraUnits * (tariff.slabs[1] ? tariff.slabs[1].rate : 7.00);
        const extraFac = extraUnits * tariff.facRate;
        const extraTax = extraEnergy * tariff.taxPct;
        netPayable = extraEnergy + extraFac + extraTax;
        subsidyStatus = 'partial';
      } else {
        // Exceeded 200 units: Full gross bill payable without subsidy
        netPayable = grossBill;
        subsidyStatus = 'void';
      }
    }

    // Update Totals Display
    document.getElementById('ledgerNetPayable').textContent = fmt(netPayable);
    document.getElementById('ledgerGrossBill').textContent = fmt(grossBill);
    document.getElementById('auditCategorySub').textContent = document.getElementById('tariffCategorySelect').selectedOptions[0].text;

    // Update Verdict Banner
    const banner = document.getElementById('verdictBanner');
    const verdictText = document.getElementById('verdictText');
    const statusTag = document.getElementById('auditStatusTag');

    if (subsidyStatus === 'full') {
      banner.className = 'bv-verdict-banner is-subsidized';
      verdictText.innerHTML = `🎉 <strong>100% Zero Bill Applied!</strong> Usage (${units} U) is within your entitlement (${entitledUnits} U).`;
      statusTag.textContent = '100% FREE BILL';
      statusTag.style.color = '#2DD4BF';
      statusTag.style.borderColor = 'rgba(45, 212, 191, 0.3)';
      document.getElementById('annualSavingsVal').textContent = `${fmt(grossBill * 12)} / yr`;
      document.getElementById('annualSavingsDesc').textContent = 'Annual electricity expenditure absorbed by Karnataka state under Gruha Jyoti.';
    } else if (subsidyStatus === 'partial') {
      banner.className = 'bv-verdict-banner is-partial';
      const extra = units - entitledUnits;
      verdictText.innerHTML = `⚡ <strong>Partial Subsidy Active:</strong> You pay only for <strong>${extra} extra units</strong> beyond your ${entitledUnits}U entitlement.`;
      statusTag.textContent = 'PARTIAL SUBSIDY';
      statusTag.style.color = '#FBBF24';
      statusTag.style.borderColor = 'rgba(245, 158, 11, 0.35)';
      document.getElementById('annualSavingsVal').textContent = `${fmt((grossBill - netPayable) * 12)} / yr`;
      document.getElementById('annualSavingsDesc').textContent = 'Annual government subsidy credit retained on your consumer meter.';
    } else if (tariff.eligibleSubsidy && isGruhaJyotiActive && units > 200) {
      banner.className = 'bv-verdict-banner is-payable';
      verdictText.innerHTML = `⚠️ <strong>Subsidy Voided:</strong> Usage exceeds 200 units (${units} U). Full gross bill is payable without Gruha Jyoti.`;
      statusTag.textContent = 'CEILING EXCEEDED';
      statusTag.style.color = '#F87171';
      statusTag.style.borderColor = 'rgba(248, 113, 113, 0.3)';
      document.getElementById('annualSavingsVal').textContent = `₹0 / yr`;
      document.getElementById('annualSavingsDesc').textContent = `Trim ${units - 200} units to re-qualify for zero-bill Gruha Jyoti benefits.`;
    } else {
      banner.className = 'bv-verdict-banner is-payable';
      verdictText.textContent = tariff.eligibleSubsidy
        ? 'Gruha Jyoti is switched off. Standard residential BESCOM slab rates apply.'
        : 'Standard commercial/industrial metered rate applied. Not eligible for residential subsidies.';
      statusTag.textContent = tariff.eligibleSubsidy ? 'RESIDENTIAL TARIFF' : 'COMMERCIAL TARIFF';
      statusTag.style.color = '#FB923C';
      statusTag.style.borderColor = 'rgba(251, 146, 60, 0.3)';
      document.getElementById('annualSavingsVal').textContent = `₹0 / yr`;
      document.getElementById('annualSavingsDesc').textContent = 'Commercial tariffs are billed without residential state credits.';
    }

    // Update SVG Radial Dial (0 to 200 units mapped to 0-100%)
    const radialFill = document.getElementById('radialSubsidyFill');
    const radialUnitText = document.getElementById('radialUnitText');
    const radialDescText = document.getElementById('radialDescText');

    radialUnitText.textContent = `${units} U`;
    const pct200 = Math.min(Math.round((units / 200) * 100), 100);
    radialFill.setAttribute('stroke-dashoffset', 100 - pct200);

    if (subsidyStatus === 'full') {
      radialFill.style.stroke = '#2DD4BF';
      radialDescText.innerHTML = `You are <strong>${entitledUnits - units} units below</strong> your free entitlement cap (${entitledUnits}U).`;
    } else if (subsidyStatus === 'partial') {
      radialFill.style.stroke = '#FBBF24';
      radialDescText.innerHTML = `You are <strong>${200 - units} units below</strong> the 200-unit ceiling, but above your average entitlement.`;
    } else if (subsidyStatus === 'void') {
      radialFill.style.stroke = '#F87171';
      radialDescText.innerHTML = `You are <strong>${units - 200} units above</strong> the 200-unit Gruha Jyoti ceiling. Full slab rate active.`;
    } else {
      radialFill.style.stroke = '#FB923C';
      radialDescText.innerHTML = `Billed at standard ${document.getElementById('tariffCategorySelect').selectedOptions[0].text} slab rates.`;
    }

    // Update Slab Progress Track
    const totalSlabUnits = slab1Units + slab2Units;
    if (totalSlabUnits > 0) {
      const p1 = Math.round((slab1Units / totalSlabUnits) * 100);
      const p2 = 100 - p1;
      document.getElementById('barSlab1').style.width = p1 + '%';
      document.getElementById('barSlab2').style.width = p2 + '%';
      document.getElementById('pctSlab1Label').textContent = `${slab1Units} U (Tier 1)`;
      document.getElementById('pctSlab2Label').textContent = `${slab2Units} U (Tier 2)`;
    }

    // Render Itemized Rows
    const breakdownCont = document.getElementById('ledgerBreakdownRows');
    breakdownCont.innerHTML = `
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>Energy Charges (${units} units)</span>
          <span>${fmt(energyTotal)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#0D9488; width:${Math.min((energyTotal / grossBill) * 100, 100)}%;"></div></div>
      </div>
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>Fixed Demand Charges (${loadKw} kW @ ₹${tariff.fixedPerKw})</span>
          <span>${fmt(fixedTotal)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#2DD4BF; width:${Math.min((fixedTotal / grossBill) * 100, 100)}%;"></div></div>
      </div>
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>Fuel Adjustment Surcharge (FAC @ ₹${tariff.facRate}/U)</span>
          <span>${fmt(facTotal)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#FB923C; width:${Math.min((facTotal / grossBill) * 100, 100)}%;"></div></div>
      </div>
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>Electricity Duty & Tax (9%)</span>
          <span>${fmt(taxTotal)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#EA580C; width:${Math.min((taxTotal / grossBill) * 100, 100)}%;"></div></div>
      </div>
      ${(subsidyStatus === 'full' || subsidyStatus === 'partial') ? `
      <div class="bv-item-line" style="border-top:1px dashed var(--slate-line); padding-top:0.4rem;">
        <div class="bv-line-labels" style="color:#34D399;">
          <span>Gruha Jyoti Subsidy Credit</span>
          <span>-${fmt(grossBill - netPayable)}</span>
        </div>
      </div>` : ''}
    `;

    // Update Roommate Split
    const splitCount = Math.max(1, parseInt(document.getElementById('splitCountInput').value) || 1);
    document.getElementById('splitPerPersonLabel').textContent = fmt(netPayable / splitCount);
  }

  // Stepper Buttons (+ / -)
  document.getElementById('btnStepMinus').addEventListener('click', () => {
    const s = document.getElementById('unitsSlider');
    s.value = Math.max(0, parseInt(s.value) - 10);
    calculateBill();
  });

  document.getElementById('btnStepPlus').addEventListener('click', () => {
    const s = document.getElementById('unitsSlider');
    s.value = Math.min(700, parseInt(s.value) + 10);
    calculateBill();
  });

  document.getElementById('unitsDirectInput').addEventListener('input', (e) => {
    const val = parseFloat(e.target.value) || 0;
    document.getElementById('unitsSlider').value = val;
    calculateBill();
  });

  // Presets Click Handler
  document.getElementById('presetGrid').addEventListener('click', (e) => {
    const card = e.target.closest('button[data-units]');
    if (!card) return;
    document.querySelectorAll('#presetGrid .bv-demo-card').forEach(c => c.classList.remove('is-active'));
    card.classList.add('is-active');

    const u = card.getAttribute('data-units');
    const avg = card.getAttribute('data-avg');
    const load = card.getAttribute('data-load');
    const tag = card.getAttribute('data-tag');

    document.getElementById('unitsSlider').value = u;
    document.getElementById('avgUnitsInput').value = avg;
    document.getElementById('activePresetTag').textContent = tag;

    if (load === '2') document.getElementById('meterPhaseSelect').value = 'single-2';
    else if (load === '3') document.getElementById('meterPhaseSelect').value = 'single-3';
    else if (load === '4') document.getElementById('meterPhaseSelect').value = 'single-4';
    else document.getElementById('meterPhaseSelect').value = 'three-6';

    calculateBill();
  });

  // Controls Change Listeners
  document.getElementById('unitsSlider').addEventListener('input', calculateBill);
  document.getElementById('avgUnitsInput').addEventListener('input', calculateBill);
  document.getElementById('tariffCategorySelect').addEventListener('change', calculateBill);
  document.getElementById('meterPhaseSelect').addEventListener('change', calculateBill);
  document.getElementById('gruhaJyotiToggle').addEventListener('change', calculateBill);
  document.getElementById('splitCountInput').addEventListener('input', calculateBill);

  // Sync from Appliance Estimator
  document.getElementById('btnSyncAppliances').addEventListener('click', () => {
    const acH = parseFloat(document.getElementById('appAcHours').value) || 0;
    const geyserH = parseFloat(document.getElementById('appGeyserHours').value) || 0;
    const fanH = parseFloat(document.getElementById('appFanHours').value) || 0;

    // AC: 1.1 kW * h * 30; Geyser: 2.0 kW * h * 30; Fridge: 1.5 kWh/day * 30 = 45; Fans: 0.18 kW * h * 30; Lighting: ~25 units
    const totalAppUnits = Math.round(
      (acH * 1.1 * 30) +
      (geyserH * 2.0 * 30) +
      45 +
      (fanH * 0.18 * 30) +
      25
    );

    const syncedUnits = Math.max(10, Math.min(totalAppUnits, 700));
    document.getElementById('unitsSlider').value = syncedUnits;
    document.getElementById('activePresetTag').textContent = `APPLIANCE AUDIT (${syncedUnits} UNITS)`;
    document.querySelectorAll('#presetGrid .bv-demo-card').forEach(c => c.classList.remove('is-active'));
    calculateBill();
  });

  // Segmented Mode Navigation
  const tabBill = document.getElementById('tabBill');
  const tabAppliance = document.getElementById('tabAppliance');
  const tabSplit = document.getElementById('tabSplit');
  const billContainer = document.getElementById('billModeContainer');
  const appContainer = document.getElementById('applianceModeContainer');
  const splitContainer = document.getElementById('splitModeContainer');

  function setTab(activeBtn) {
    [tabBill, tabAppliance, tabSplit].forEach(b => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    activeBtn.classList.add('is-active');
    activeBtn.setAttribute('aria-selected', 'true');
  }

  function showMode(mode, target) {
    billContainer.style.display = mode === 'bill' ? 'block' : 'none';
    appContainer.style.display = mode === 'appliance' ? 'flex' : 'none';
    splitContainer.style.display = mode === 'split' ? 'flex' : 'none';
    if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  tabBill.addEventListener('click', () => { setTab(tabBill); showMode('bill', billContainer); });
  tabAppliance.addEventListener('click', () => { setTab(tabAppliance); showMode('appliance', appContainer); });
  tabSplit.addEventListener('click', () => { setTab(tabSplit); showMode('split', splitContainer); });

  // Copy Breakdown Report
  document.getElementById('btnCopyReport').addEventListener('click', function() {
    const units = document.getElementById('unitsDirectInput').value;
    const net = document.getElementById('ledgerNetPayable').textContent;
    const gross = document.getElementById('ledgerGrossBill').textContent;
    const cat = document.getElementById('tariffCategorySelect').selectedOptions[0].text;
    const verdict = document.getElementById('verdictText').textContent.trim();

    const summary = `--- BESCOM Bengaluru Electricity Bill Audit (2027) ---
Connection: ${cat}
Monthly Consumption: ${units} Units
• Net Payable Amount: ${net}
• Gross Bill (Pre-Subsidy): ${gross}
Status: ${verdict}

Calculated via Bangalore Vibe Energy Engine:
https://bangalores.in/bangalore-electricity-bill-calculator/`;

    bvCopyText(summary).then(ok => { if (!ok) { alert('Copy failed. Please copy the report manually.'); return; }
      const span = this.querySelector('span');
      const orig = span.textContent;
      span.textContent = 'Copied Bill Audit!';
      setTimeout(() => span.textContent = orig, 2200);
    });
  });

  // Reset Button
  document.getElementById('btnResetTool').addEventListener('click', () => {
    document.querySelector('#presetGrid button[data-units="135"]').click();
    document.getElementById('tariffCategorySelect').value = 'domestic-urban';
    document.getElementById('gruhaJyotiToggle').checked = true;
    document.getElementById('appAcHours').value = '4';
    document.getElementById('appGeyserHours').value = '1';
    document.getElementById('appFanHours').value = '10';
    calculateBill();
  });

  // Interactive Leak Detector Checkboxes
  function updateLeak() {
    let saved = 0;
    document.querySelectorAll('.bv-leak-check:checked').forEach(chk => {
      saved += parseFloat(chk.getAttribute('data-amt')) || 0;
    });
    document.getElementById('leakTotalSaved').textContent = fmt(saved);
  }

  document.querySelectorAll('.bv-leak-check').forEach(chk => {
    chk.addEventListener('change', updateLeak);
  });

  // Initialize
  calculateBill();
  updateLeak();

})();
