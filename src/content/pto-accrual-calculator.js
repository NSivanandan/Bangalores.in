(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={annual:$('#ptoAnnual'),carry:$('#ptoCarry'),used:$('#ptoUsed'),months:$('#ptoMonths'),carryIn:$('#ptoCarryIn'),daily:$('#ptoDaily')};
  function render(){
    const A=Math.max(0,Number(f.annual.value)||0), cap=Math.max(0,Number(f.carry.value)||0), used=Math.max(0,Number(f.used.value)||0);
    const M=Math.round(clamp(Number(f.months.value)||1,1,12)), carryIn=Math.max(0,Number(f.carryIn.value)||0), daily=Math.max(0,Number(f.daily.value)||0);
    const accrued=A*M/12, opening=Math.min(cap,carryIn), avail=Math.max(0,opening+accrued-used), encash=Math.min(avail,cap)*daily;
    $('#ptoAccrued').textContent=accrued.toFixed(1)+' d'; $('#ptoAvail').textContent=avail.toFixed(1)+' d'; $('#ptoValue').textContent=fmtINR(encash);
    const tag=$('#ptoTag'); tag.className='bv-tag '+(avail>A*.5?'bv-tag-sky':''); tag.textContent=avail<0?'Over-used':(avail>A*.5?'Plenty of leave':'On track');
    const pct=Math.min(100,avail/(A+cap||1)*100);
    $('#ptoChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 105" role="img" aria-label="Leave balance gauge"><rect x="20" y="24" width="440" height="28" rx="14" fill="rgba(255,255,255,.08)"/><rect x="20" y="24" width="${(440*pct/100).toFixed(1)}" height="28" rx="14" fill="#34D399"/><text x="20" y="78" fill="#94A3B8" font-size="10">0 days</text><text x="220" y="78" fill="#94A3B8" font-size="10">${(A+cap).toFixed(0)} day capacity</text><text x="20" y="96" fill="#F8FAFC" font-size="10">Accrued ${accrued.toFixed(1)}d + carried ${opening.toFixed(1)}d - used ${used.toFixed(1)}d = ${avail.toFixed(1)}d available</text></svg>`;
    $('#ptoNote').innerHTML=`After ${M} months you have accrued <strong>${accrued.toFixed(1)} days</strong>. With <strong>${opening.toFixed(1)} carried days</strong> and <strong>${used} used</strong>, you can take <strong>${avail.toFixed(1)} days</strong> off. Encashable balance (capped at ${cap} days) is worth about <strong>${fmtINR(encash)}</strong>.`;
    const per=A/12;
    $('#ptoTable').innerHTML=Array.from({length:12},(_,i)=>`<tr><td>Month ${i+1}</td><td>${per.toFixed(2)} d</td><td>${(per*(i+1)).toFixed(1)} d</td></tr>`).join('');
  }
  const pp={it:{annual:24,carry:30,used:9,months:7,carryIn:6,daily:6000},startup:{annual:18,carry:15,used:6,months:5,carryIn:0,daily:8000},retail:{annual:12,carry:10,used:4,months:4,carryIn:2,daily:1500}};
  $$('#ptoPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=pp[b.dataset.p]; $$('#ptoPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
