(function() {
  'use strict';

  // Official BBMP Unit Area Value (UAV) Base Rates in Rs./sq.ft./month
  const BASE_RATES = {
    'East':         { 'owner-residential': 5.0, 'tenanted-residential': 6.0, 'commercial': 12.0, 'industrial': 10.0 },
    'South':        { 'owner-residential': 5.0, 'tenanted-residential': 6.0, 'commercial': 12.0, 'industrial': 10.0 },
    'Mahadevapura': { 'owner-residential': 4.5, 'tenanted-residential': 5.5, 'commercial': 11.0, 'industrial': 9.0 },
    'West':         { 'owner-residential': 4.5, 'tenanted-residential': 5.5, 'commercial': 11.0, 'industrial': 9.0 },
    'Bommanahalli': { 'owner-residential': 4.0, 'tenanted-residential': 5.0, 'commercial': 10.0, 'industrial': 8.0 },
    'Yelahanka':    { 'owner-residential': 4.0, 'tenanted-residential': 5.0, 'commercial': 10.0, 'industrial': 8.0 },
    'RR_Nagar':     { 'owner-residential': 4.0, 'tenanted-residential': 5.0, 'commercial': 10.0, 'industrial': 8.0 },
    'Dasarahalli':  { 'owner-residential': 3.5, 'tenanted-residential': 4.5, 'commercial': 9.0,  'industrial': 7.0 }
  };

  const AGE_DEPRECIATION = {
    '0-5':   0.00,
    '6-10':  0.05,
    '11-20': 0.10,
    '21-30': 0.15,
    '31+':   0.20
  };

  const fmt = (v) => '₹' + Math.round(v).toLocaleString('en-IN');

  function calculateTax() {
    const areaSlider = document.getElementById('areaSlider');
    const areaDirect = document.getElementById('areaDirectInput');
    const area = Math.max(100, parseFloat(areaSlider.value) || 100);

    areaDirect.value = area;

    // Visual slider track gradient percentage
    const pct = ((area - areaSlider.min) / (areaSlider.max - areaSlider.min)) * 100;
    areaSlider.style.setProperty('--pct', `${pct}%`);

    const zoneKey = document.getElementById('zoneSelect').value;
    const propKey = document.getElementById('propertyTypeSelect').value;
    const constrKey = document.getElementById('constructionSelect').value;
    const ageKey = document.getElementById('ageSelect').value;
    const isRebateActive = document.getElementById('rebateToggle').checked;

    const zoneRates = BASE_RATES[zoneKey] || BASE_RATES['Mahadevapura'];
    const baseRate = zoneRates[propKey] || 4.5;
    const constructionFactor = constrKey === 'rcc' ? 1.0 : 0.8;
    const depRate = AGE_DEPRECIATION[ageKey] || 0.0;

    // 1. Gross Annual Rental Value (ARV) = Built-up Area × Monthly Base Rate × 12 × Construction Factor
    const grossArv = area * baseRate * constructionFactor * 12;

    // 2. Net ARV after Building Age Depreciation
    const depreciationAmt = grossArv * depRate;
    const netArv = grossArv - depreciationAmt;

    // 3. Base Property Tax = 20% of Net ARV (BBMP SAS Mandate)
    const basePropertyTax = netArv * 0.20;

    // 4. 24% Statutory Cesses (Library 6% + Beggary 3% + Urban Transport 15%)
    const statutoryCess = basePropertyTax * 0.24;

    // 5. Solid Waste Management (SWM) Annual Fee
    let swmAnnual = 480; // Standard 2BHK/3BHK
    if (area > 2000) swmAnnual = 720;
    else if (area < 800) swmAnnual = 360;

    // Gross Tax Due Before Rebate
    const grossTotalTax = basePropertyTax + statutoryCess + swmAnnual;

    // 6. 5% Early-Bird Rebate (Deducted from base property tax)
    let rebateDiscount = 0;
    if (isRebateActive) {
      rebateDiscount = basePropertyTax * 0.05;
    }

    const netPayableTax = Math.max(0, grossTotalTax - rebateDiscount);

    // Update Totals Display
    document.getElementById('ledgerNetPayable').textContent = fmt(netPayableTax);
    document.getElementById('ledgerArv').textContent = fmt(grossArv);
    document.getElementById('auditZoneSub').textContent = `${zoneKey} Zone (BBMP UAV System)`;
    document.getElementById('auditUavRate').textContent = `₹${baseRate.toFixed(2)} / SQ.FT.`;

    // 5-Year Outlay Projection
    document.getElementById('fiveYearOutlayVal').textContent = `~${fmt(netPayableTax * 5)}`;

    // Update Verdict Banner
    const verdictBanner = document.getElementById('verdictBanner');
    const verdictText = document.getElementById('verdictText');
    if (isRebateActive) {
      verdictBanner.className = 'bv-verdict-banner';
      verdictText.innerHTML = `🎉 <strong>5% Early-Bird Rebate Locked:</strong> You save <strong>${fmt(rebateDiscount)}</strong> by settling annual dues within the April window.`;
    } else {
      verdictBanner.className = 'bv-verdict-banner';
      verdictBanner.style.background = 'rgba(255, 255, 255, 0.06)';
      verdictBanner.style.borderColor = 'var(--slate-line)';
      verdictBanner.style.color = 'var(--slate-muted)';
      verdictText.innerHTML = `Standard payment selected. Settle before June 30th to shield against 2% monthly penal interest.`;
    }

    // Update Visual Chart 1: Radial Dial (Base Tax vs Total)
    const basePct = Math.round((basePropertyTax / grossTotalTax) * 100);
    document.getElementById('radialTaxPctText').textContent = `${basePct}%`;
    document.getElementById('radialTaxFill').setAttribute('stroke-dashoffset', 100 - basePct);
    document.getElementById('radialDescText').innerHTML = `Base civic tax comprises <strong>${basePct}% of total outlay</strong>, with statutory cesses and solid waste surcharge forming the remainder.`;

    // Update Visual Chart 2: Linear Proportional Progress Track
    const pBase = Math.round((basePropertyTax / grossTotalTax) * 100);
    const pCess = Math.round((statutoryCess / grossTotalTax) * 100);
    const pSwm = 100 - (pBase + pCess);
    document.getElementById('barBase').style.width = `${pBase}%`;
    document.getElementById('barCess').style.width = `${pCess}%`;
    document.getElementById('barSwm').style.width = `${pSwm}%`;
    document.getElementById('pctBaseLabel').textContent = `${pBase}% Base Tax`;
    document.getElementById('pctCessLabel').textContent = `${pCess}% Cesses`;
    document.getElementById('pctSwmLabel').textContent = `${pSwm}% SWM Fee`;

    // Render Itemized Rows
    const breakdownCont = document.getElementById('ledgerBreakdownRows');
    breakdownCont.innerHTML = `
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>Base Property Tax (20% of Net ARV)</span>
          <span>${fmt(basePropertyTax)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#0D9488; width:${pBase}%;"></div></div>
      </div>
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>24% Statutory Cesses (Library/Beggary/Transport)</span>
          <span>${fmt(statutoryCess)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#EA580C; width:${pCess}%;"></div></div>
      </div>
      <div class="bv-item-line">
        <div class="bv-line-labels">
          <span>Solid Waste Management (SWM) Annual Fee</span>
          <span>${fmt(swmAnnual)}</span>
        </div>
        <div class="bv-dual-progress"><div style="background:#0284C7; width:${pSwm}%;"></div></div>
      </div>
      ${depRate > 0 ? `
      <div class="bv-item-line" style="border-top:1px dashed var(--slate-line); padding-top:0.35rem;">
        <div class="bv-line-labels" style="color:var(--slate-muted);">
          <span>Building Age Depreciation (${Math.round(depRate * 100)}% on ARV)</span>
          <span>-${fmt(depreciationAmt)} ARV</span>
        </div>
      </div>` : ''}
      ${isRebateActive ? `
      <div class="bv-item-line" style="border-top:1px dashed var(--slate-line); padding-top:0.35rem;">
        <div class="bv-line-labels" style="color:#34D399;">
          <span>5% Early-Bird Payment Rebate</span>
          <span>-${fmt(rebateDiscount)}</span>
        </div>
      </div>` : ''}
    `;
  }

  // Stepper Buttons (+ / -)
  document.getElementById('btnAreaMinus').addEventListener('click', () => {
    const s = document.getElementById('areaSlider');
    s.value = Math.max(200, parseInt(s.value) - 100);
    calculateTax();
  });

  document.getElementById('btnAreaPlus').addEventListener('click', () => {
    const s = document.getElementById('areaSlider');
    s.value = Math.min(6000, parseInt(s.value) + 100);
    calculateTax();
  });

  document.getElementById('areaDirectInput').addEventListener('input', (e) => {
    const val = parseFloat(e.target.value) || 200;
    document.getElementById('areaSlider').value = val;
    calculateTax();
  });

  // Presets Click Handler
  document.getElementById('presetGrid').addEventListener('click', (e) => {
    const card = e.target.closest('button[data-zone]');
    if (!card) return;
    document.querySelectorAll('#presetGrid .bv-demo-card').forEach(c => c.classList.remove('is-active'));
    card.classList.add('is-active');

    const zone = card.getAttribute('data-zone');
    const type = card.getAttribute('data-type');
    const area = card.getAttribute('data-area');
    const tag = card.getAttribute('data-tag');

    document.getElementById('zoneSelect').value = zone;
    document.getElementById('propertyTypeSelect').value = type;
    document.getElementById('areaSlider').value = area;
    document.getElementById('activePresetTag').textContent = tag;

    calculateTax();
  });

  // Event Listeners for Selects & Slider
  document.getElementById('areaSlider').addEventListener('input', calculateTax);
  document.getElementById('zoneSelect').addEventListener('change', calculateTax);
  document.getElementById('propertyTypeSelect').addEventListener('change', calculateTax);
  document.getElementById('constructionSelect').addEventListener('change', calculateTax);
  document.getElementById('ageSelect').addEventListener('change', calculateTax);
  document.getElementById('rebateToggle').addEventListener('change', calculateTax);

  // Segmented Mode Navigation (Scroll to corresponding sections)
  const tabTax = document.getElementById('tabTax');
  const tabForms = document.getElementById('tabForms');
  const tabKhata = document.getElementById('tabKhata');

  function setTab(activeBtn) {
    [tabTax, tabForms, tabKhata].forEach(b => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    activeBtn.classList.add('is-active');
    activeBtn.setAttribute('aria-selected', 'true');
  }

  tabTax.addEventListener('click', () => {
    setTab(tabTax);
    document.getElementById('presetGrid').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  tabForms.addEventListener('click', () => {
    setTab(tabForms);
    document.querySelector('.bv-hacks-grid').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  tabKhata.addEventListener('click', () => {
    setTab(tabKhata);
    document.querySelector('.bv-matrix-table').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // Copy Breakdown Report
  document.getElementById('btnCopyReport').addEventListener('click', function() {
    const net = document.getElementById('ledgerNetPayable').textContent;
    const arv = document.getElementById('ledgerArv').textContent;
    const zone = document.getElementById('zoneSelect').selectedOptions[0].text;
    const prop = document.getElementById('propertyTypeSelect').selectedOptions[0].text;
    const area = document.getElementById('areaDirectInput').value;

    const summary = `--- BBMP Bengaluru Property Tax Audit (2027) ---
Zone: ${zone}
Classification: ${prop}
Built-up Area: ${area} Sq. Ft.
• Net Payable Tax: ${net}
• Annual Rental Value (ARV): ${arv}
Framework: Unit Area Value (UAV) Self-Assessment System

Calculated via Bangalore Vibe Civic Intelligence:
https://bangalores.in/bengaluru-bbmp-property-tax-calculator/`;

    bvCopyText(summary).then(ok => { if (!ok) { alert('Copy failed. Please copy the report manually.'); return; }
      const span = this.querySelector('span');
      const orig = span.textContent;
      span.textContent = 'Copied Tax Audit!';
      setTimeout(() => span.textContent = orig, 2200);
    });
  });

  // Reset Button
  document.getElementById('btnResetTool').addEventListener('click', () => {
    document.querySelector('#presetGrid button[data-zone="Mahadevapura"]').click();
    document.getElementById('constructionSelect').value = 'rcc';
    document.getElementById('ageSelect').value = '0-5';
    document.getElementById('rebateToggle').checked = true;
    calculateTax();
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

  // Initial Boot
  calculateTax();
  updateLeak();

})();
