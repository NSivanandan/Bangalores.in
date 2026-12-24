(function() {
  'use strict';

  // 2027 Calibrated City Baselines
  const CITY_DB = {
    mumbai: {
      name: 'Mumbai',
      code: 'MH-01',
      bachelor: { rent: 44000, groceries: 11500, transit: 5500, utilities: 4200, lifestyle: 9500, services: 5800 },
      couple:   { rent: 72000, groceries: 18500, transit: 9000, utilities: 6500, lifestyle: 16000, services: 10500 },
      family:   { rent: 115000, groceries: 28000, transit: 14000, utilities: 9500, lifestyle: 22000, services: 18000 }
    },
    delhi: {
      name: 'Delhi-NCR (GGN)',
      code: 'HR-26',
      bachelor: { rent: 32000, groceries: 10500, transit: 5000, utilities: 5500, lifestyle: 8500, services: 5000 },
      couple:   { rent: 54000, groceries: 17000, transit: 8500, utilities: 8200, lifestyle: 15000, services: 9200 },
      family:   { rent: 82000, groceries: 25000, transit: 13000, utilities: 12500, lifestyle: 21000, services: 15500 }
    },
    hyderabad: {
      name: 'Hyderabad',
      code: 'TG-09',
      bachelor: { rent: 21000, groceries: 8500, transit: 4000, utilities: 3500, lifestyle: 6500, services: 4000 },
      couple:   { rent: 36000, groceries: 14500, transit: 7000, utilities: 5400, lifestyle: 11500, services: 7500 },
      family:   { rent: 58000, groceries: 21500, transit: 11000, utilities: 8000, lifestyle: 16000, services: 12500 }
    },
    pune: {
      name: 'Pune',
      code: 'MH-12',
      bachelor: { rent: 22000, groceries: 9000, transit: 3800, utilities: 3600, lifestyle: 6800, services: 4200 },
      couple:   { rent: 38000, groceries: 15000, transit: 6800, utilities: 5600, lifestyle: 12000, services: 7800 },
      family:   { rent: 60000, groceries: 22000, transit: 10500, utilities: 8200, lifestyle: 17000, services: 13000 }
    },
    chennai: {
      name: 'Chennai',
      code: 'TN-01',
      bachelor: { rent: 20000, groceries: 8200, transit: 3600, utilities: 4200, lifestyle: 6000, services: 3800 },
      couple:   { rent: 34000, groceries: 14000, transit: 6500, utilities: 6200, lifestyle: 10500, services: 7200 },
      family:   { rent: 54000, groceries: 21000, transit: 10000, utilities: 9200, lifestyle: 15000, services: 12000 }
    },
    dubai: {
      name: 'Dubai',
      code: 'DXB-AED',
      bachelor: { rent: 115000, groceries: 28000, transit: 18000, utilities: 16000, lifestyle: 32000, services: 18000 },
      couple:   { rent: 185000, groceries: 44000, transit: 28000, utilities: 24000, lifestyle: 52000, services: 32000 },
      family:   { rent: 295000, groceries: 68000, transit: 42000, utilities: 38000, lifestyle: 75000, services: 55000 }
    },
    sfbay: {
      name: 'SF Bay Area',
      code: 'US-SFO',
      bachelor: { rent: 195000, groceries: 42000, transit: 22000, utilities: 21000, lifestyle: 48000, services: 28000 },
      couple:   { rent: 310000, groceries: 68000, transit: 35000, utilities: 32000, lifestyle: 78000, services: 48000 },
      family:   { rent: 480000, groceries: 95000, transit: 52000, utilities: 46000, lifestyle: 110000, services: 85000 }
    }
  };

  const BLR_BASE = {
    bachelor: { rent: 26000, groceries: 9500, transit: 4500, utilities: 3800, lifestyle: 7500, services: 4500 },
    couple:   { rent: 44000, groceries: 16000, transit: 8000, utilities: 5800, lifestyle: 13500, services: 8500 },
    family:   { rent: 68000, groceries: 24000, transit: 12000, utilities: 8500, lifestyle: 18500, services: 14500 }
  };

  const NEIGHBORHOOD_MODIFIERS = {
    orr: 1.0,
    prime: 1.28,
    hsr: 1.12,
    whitefield: 1.02,
    ecity: 0.82,
    north: 0.94
  };

  const PROFILE_LABELS = {
    bachelor: 'Single Techie',
    couple: 'Tech Couple',
    family: 'Family of 3'
  };

  const CATS = ['Rent', 'Groceries', 'Transit', 'Utilities', 'Lifestyle', 'Services'];

  let activeCity = 'mumbai';
  let activeProfile = 'bachelor';

  // Currency Formatter
  const fmt = (v) => '₹' + Math.round(v).toLocaleString('en-IN');

  function updateAll() {
    const cityData = CITY_DB[activeCity];
    const targetCityName = cityData.name;

    let totalBlr = 0;
    let totalTgt = 0;
    const itemData = [];

    CATS.forEach(c => {
      const sBlr = document.getElementById('sliderBlr' + c);
      const sTgt = document.getElementById('sliderTgt' + c);
      const vBlr = parseFloat(sBlr.value) || 0;
      const vTgt = parseFloat(sTgt.value) || 0;

      // Update Slider Value Texts
      document.getElementById('valBlr' + c).textContent = fmt(vBlr);
      document.getElementById('valTgt' + c).textContent = fmt(vTgt);

      totalBlr += vBlr;
      totalTgt += vTgt;

      // Update Individual Category Differential Pill
      const diffTag = document.getElementById('diffTag' + c);
      if (diffTag) {
        if (vTgt === vBlr) {
          diffTag.textContent = 'Parity 0%';
          diffTag.className = 'bv-cat-diff-tag';
        } else if (vBlr < vTgt) {
          const p = (((vTgt - vBlr) / vTgt) * 100).toFixed(0);
          diffTag.textContent = `Bengaluru -${p}%`;
          diffTag.className = 'bv-cat-diff-tag is-cheaper';
        } else {
          const p = (((vBlr - vTgt) / vTgt) * 100).toFixed(0);
          diffTag.textContent = `Bengaluru +${p}%`;
          diffTag.className = 'bv-cat-diff-tag is-pricier';
        }
      }

      itemData.push({ name: c, blr: vBlr, tgt: vTgt });
    });

    // Update Totals
    document.getElementById('ledgerBlrTotal').textContent = fmt(totalBlr);
    document.getElementById('ledgerTgtTotal').textContent = fmt(totalTgt);
    document.getElementById('ledgerTgtLabel').textContent = targetCityName + ' Total';
    document.getElementById('chartTgtShare').textContent = targetCityName + ' Basket Share';
    document.getElementById('auditProfileSub').textContent = `Personalized for ${PROFILE_LABELS[activeProfile]}`;
    document.getElementById('auditCityCode').textContent = cityData.code;

    // Update Verdict Banner & Wealth Projection
    const banner = document.getElementById('verdictBanner');
    const verdictText = document.getElementById('verdictText');
    const monthlySavingsVal = document.getElementById('monthlySavingsVal');
    const wealthProjectionNote = document.getElementById('wealthProjectionNote');

    if (totalTgt > totalBlr) {
      const diff = totalTgt - totalBlr;
      const pct = (((totalTgt - totalBlr) / totalBlr) * 100).toFixed(1);
      banner.className = 'bv-verdict-banner is-cheaper';
      verdictText.textContent = `${targetCityName} is approximately ${pct}% more expensive than Bengaluru for this setup.`;
      monthlySavingsVal.textContent = `+${fmt(diff)} / mo`;
      monthlySavingsVal.style.color = '#34D399';

      // 5-Year SIP Calculation at 12% annual CAGR: FV = P * [((1 + r)^n - 1) / r] * (1 + r)
      const r = 0.12 / 12;
      const n = 60;
      const fv = diff * (((Math.pow(1 + r, n) - 1) / r) * (1 + r));
      const fvLakhs = (fv / 100000).toFixed(1);
      wealthProjectionNote.innerHTML = `Investing this retained monthly relocation surplus in an index SIP at 12% CAGR yields approximately <strong>₹${fvLakhs} Lakhs in 5 years</strong>.`;
    } else if (totalBlr > totalTgt) {
      const diff = totalBlr - totalTgt;
      const pct = (((totalBlr - totalTgt) / totalTgt) * 100).toFixed(1);
      banner.className = 'bv-verdict-banner is-pricier';
      verdictText.textContent = `Bengaluru is approximately ${pct}% more expensive than ${targetCityName} for this setup.`;
      monthlySavingsVal.textContent = `-${fmt(diff)} / mo`;
      monthlySavingsVal.style.color = '#F87171';
      wealthProjectionNote.innerHTML = `Represents the regional premium required for Bengaluru's premier tech cluster access and lifestyle.`;
    } else {
      banner.className = 'bv-verdict-banner is-equal';
      verdictText.textContent = `The cost of living in Bengaluru and ${targetCityName} is virtually identical.`;
      monthlySavingsVal.textContent = `₹0 / mo`;
      monthlySavingsVal.style.color = 'var(--slate-muted)';
      wealthProjectionNote.textContent = `Zero net cost discrepancy between hubs for your chosen lifestyle profile.`;
    }

    // Update Visual Chart 1: Housing Stress Radial Gauge
    const rentVal = parseFloat(document.getElementById('sliderBlrRent').value) || 0;
    const rentPct = totalBlr > 0 ? Math.min(Math.round((rentVal / totalBlr) * 100), 100) : 0;
    document.getElementById('radialPctLabel').textContent = rentPct + '%';
    // stroke-dasharray = 100; stroke-dashoffset = 100 - rentPct
    document.getElementById('radialRentFill').setAttribute('stroke-dashoffset', 100 - rentPct);
    
    const radialDescText = document.getElementById('radialDescText');
    if (rentPct > 50) {
      radialDescText.innerHTML = `Rent represents <strong>${rentPct}%</strong> of monthly outlay (<span style="color:#F87171;">Elevated burden</span>). Consider suburban metro corridors.`;
    } else {
      radialDescText.innerHTML = `Rent represents <strong>${rentPct}%</strong> of total Bengaluru monthly outlay (<span style="color:#34D399;">Healthy tech ratio</span>: &lt;50%).`;
    }

    // Update Visual Chart 2: Linear Proportional Basket Track
    const grand = totalBlr + totalTgt;
    if (grand > 0) {
      const pBlr = Math.round((totalBlr / grand) * 100);
      const pTgt = 100 - pBlr;
      document.getElementById('barBlrShare').style.width = pBlr + '%';
      document.getElementById('barTgtShare').style.width = pTgt + '%';
      document.getElementById('pctBlrLabel').textContent = `${pBlr}% Bengaluru Share`;
      document.getElementById('pctTgtLabel').textContent = `${pTgt}% ${targetCityName} Share`;
    }

    // Update CTC Equivalent Parity Matcher
    const baseCtc = parseFloat(document.getElementById('currentCtcInput').value) || 0;
    document.getElementById('labelCtcCity').textContent = targetCityName;
    if (totalTgt > 0 && baseCtc > 0) {
      const eqCtc = Math.round(baseCtc * (totalBlr / totalTgt));
      document.getElementById('neededCtcResult').textContent = fmt(eqCtc);
    } else {
      document.getElementById('neededCtcResult').textContent = fmt(baseCtc);
    }

    // Render Dual Progress Itemized Breakdown Rows
    const breakdownCont = document.getElementById('ledgerBreakdownRows');
    breakdownCont.innerHTML = '';
    itemData.forEach(item => {
      const maxVal = Math.max(item.blr, item.tgt, 1);
      const row = document.createElement('div');
      row.className = 'bv-item-line';
      row.innerHTML = `
        <div class="bv-line-labels">
          <span>${item.name}</span>
          <span>
            <span style="color:#2DD4BF;">${fmt(item.blr)}</span> vs 
            <span style="color:#FB923C;">${fmt(item.tgt)}</span>
          </span>
        </div>
        <div class="bv-dual-progress">
          <div style="background:#0D9488; width:${(item.blr / maxVal) * 50}%;"></div>
          <div style="background:#EA580C; width:${(item.tgt / maxVal) * 50}%;"></div>
        </div>
      `;
      breakdownCont.appendChild(row);
    });
  }

  function applySetup(cityKey, profileKey) {
    activeCity = cityKey;
    activeProfile = profileKey;

    const cityObj = CITY_DB[cityKey];
    const tgtPreset = cityObj[profileKey];
    const blrPreset = BLR_BASE[profileKey];
    const nbMod = NEIGHBORHOOD_MODIFIERS[document.getElementById('blrNeighborhoodSelect').value] || 1.0;

    document.getElementById('activeCityCode').textContent = `${cityObj.code} (${cityObj.name.toUpperCase()})`;

    // Update Target Labels
    document.getElementById('labelTgtRent').textContent = `${cityObj.name} Equivalent`;
    document.getElementById('labelTgtGroceries').textContent = cityObj.name;
    document.getElementById('labelTgtTransit').textContent = cityObj.name;
    document.getElementById('labelTgtUtilities').textContent = cityObj.name;
    document.getElementById('labelTgtLifestyle').textContent = cityObj.name;
    document.getElementById('labelTgtServices').textContent = cityObj.name;

    // Set Slider Values
    CATS.forEach(c => {
      const k = c.toLowerCase();
      let blrVal = blrPreset[k];
      if (k === 'rent') blrVal = Math.round(blrVal * nbMod);

      document.getElementById('sliderBlr' + c).value = blrVal;
      document.getElementById('sliderTgt' + c).value = tgtPreset[k];
    });

    updateAll();
  }

  // City Chips
  document.getElementById('citySelectorRail').addEventListener('click', (e) => {
    const pill = e.target.closest('button[data-city]');
    if (!pill) return;
    document.querySelectorAll('#citySelectorRail .bv-city-pill').forEach(p => p.classList.remove('is-active'));
    pill.classList.add('is-active');
    applySetup(pill.getAttribute('data-city'), activeProfile);
  });

  // Demographic Cards
  document.getElementById('demoSelectorGrid').addEventListener('click', (e) => {
    const card = e.target.closest('button[data-profile]');
    if (!card) return;
    document.querySelectorAll('#demoSelectorGrid .bv-demo-card').forEach(c => c.classList.remove('is-active'));
    card.classList.add('is-active');
    applySetup(activeCity, card.getAttribute('data-profile'));
  });

  // Neighborhood Change
  document.getElementById('blrNeighborhoodSelect').addEventListener('change', () => {
    applySetup(activeCity, activeProfile);
  });

  // Live Sliders & CTC Input
  document.querySelectorAll('.bv-slider, #currentCtcInput').forEach(el => {
    el.addEventListener('input', updateAll);
  });

  // View Mode Tabs (real view switching with ARIA + keyboard support)
  const tabs = [tabQuick, tabItemized, tabCtc];
  const panels = {
    tabQuick: document.getElementById('panelQuick'),
    tabItemized: document.getElementById('catSliderContainer'),
    tabCtc: document.getElementById('ctcSection')
  };
  const tablist = document.querySelector('.bv-segmented-tabs[role="tablist"]');

  function setTab(activeBtn, moveFocus = false) {
    tabs.forEach(b => {
      const active = b === activeBtn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
      b.tabIndex = active ? 0 : -1;
      const panel = panels[b.id];
      if (panel) panel.hidden = !active;
    });
    if (moveFocus) activeBtn.focus();
  }
  tabs.forEach(b => b.addEventListener('click', () => setTab(b)));
  tablist?.addEventListener('keydown', e => {
    const i = tabs.indexOf(document.activeElement);
    if (i === -1) return;
    const n = e.key === 'ArrowRight' ? (i + 1) % tabs.length
      : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length
      : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
    if (n === -1) return;
    e.preventDefault();
    setTab(tabs[n], true);
  });
  setTab(tabQuick);

  // Copy Breakdown Report
  document.getElementById('btnCopyReport').addEventListener('click', function() {
    const blrTot = document.getElementById('ledgerBlrTotal').textContent;
    const tgtTot = document.getElementById('ledgerTgtTotal').textContent;
    const tgtCity = CITY_DB[activeCity].name;

    const summary = `--- Bengaluru Living Cost Audit (2027) ---
Profile: ${PROFILE_LABELS[activeProfile]}
Comparison: Bengaluru vs ${tgtCity}
• Bengaluru Total: ${blrTot}/mo
• ${tgtCity} Total: ${tgtTot}/mo
Verdict: ${document.getElementById('verdictText').textContent}
Monthly Surplus: ${document.getElementById('monthlySavingsVal').textContent}
Parity Equivalent CTC: ${document.getElementById('neededCtcResult').textContent} in Bengaluru

Calculated via Bangalore Vibe Precision Engine:
https://bangalores.in/bangalore-cost-of-living-comparison-calculator/`;

    bvCopyText(summary).then(ok => { if (!ok) { alert('Copy failed. Please copy the report manually.'); return; }
      const span = this.querySelector('span');
      const orig = span.textContent;
      span.textContent = 'Copied to Clipboard!';
      setTimeout(() => span.textContent = orig, 2200);
    });
  });

  // Reset Button
  document.getElementById('btnResetTool').addEventListener('click', () => {
    document.querySelector('#citySelectorRail button[data-city="mumbai"]').click();
    document.querySelector('#demoSelectorGrid button[data-profile="bachelor"]').click();
    document.getElementById('blrNeighborhoodSelect').value = 'orr';
    document.getElementById('currentCtcInput').value = '2400000';
    applySetup('mumbai', 'bachelor');
  });

  // Interactive Leak Detector Checkboxes
  function updateLeakTotal() {
    let saved = 0;
    document.querySelectorAll('.bv-leak-check:checked').forEach(chk => {
      saved += parseFloat(chk.getAttribute('data-amt')) || 0;
    });
    document.getElementById('leakTotalSaved').textContent = fmt(saved);
  }

  document.querySelectorAll('.bv-leak-check').forEach(chk => {
    chk.addEventListener('change', updateLeakTotal);
  });

  // Initial Boot
  applySetup('mumbai', 'bachelor');
  updateLeakTotal();

})();
