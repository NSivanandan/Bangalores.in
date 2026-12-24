(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={ctc:$('#eCtc'),basic:$('#eBasic'),pf:$('#ePf'),grat:$('#eGrat'),ins:$('#eIns'),setup:$('#eSetup'),perks:$('#ePerks'),util:$('#eUtil')};
  function render(){
    const ctc=Number(f.ctc.value)||0, basic=ctc*(Number(f.basic.value)||0)/100;
    $('#eUtilOut').textContent=f.util.value+'%';
    const items=[
      ['Annual CTC (gross)',ctc],
      ['Employer EPF',basic*(Number(f.pf.value)||0)/100],
      ['Gratuity accrual',basic*(Number(f.grat.value)||0)/100],
      ['Health insurance',Number(f.ins.value)||0],
      ['Perks &amp; allowances',(Number(f.perks.value)||0)*12],
      ['One-time setup',Number(f.setup.value)||0]
    ];
    const total=items.reduce((s,x)=>s+x[1],0), monthly=total/12;
    const util=clamp((Number(f.util.value)||80)/100,.1,1), hourly=monthly/(160*util);
    $('#eTotal').textContent=fmtINR(total);
    $('#eMonth').textContent=fmtINR(monthly);
    $('#eMult').textContent=(total/(ctc||1)).toFixed(2)+'x';
    $('#eNote').innerHTML=`At <strong>${f.util.value}%</strong> utilisation, effective cost is <strong>${fmtINR(hourly)}/hour</strong> or <strong>${fmtINR(monthly/util)}/productive month</strong>. Compare against the <a href="/bangalore-it-job-salary-estimator/" style="color:#34D399">Bangalore IT Salary Estimator</a> to benchmark offers.`;
    const colors=['#10B981','#0A7E68','#0369A1','#C84B1A','#94A3B8','#475569'];
    $('#eChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 175" role="img" aria-label="Employer cost breakdown">${items.map((x,k)=>{ const w=(x[1]/(total||1))*430; const y=12+k*25; return `<text x="8" y="${y+11}" fill="#94A3B8" font-size="10">${x[0].replace('&amp;','&')}</text><rect x="140" y="${y}" width="${Math.max(1,w).toFixed(1)}" height="15" rx="4" fill="${colors[k]}"/><text x="${Math.min(410,140+w+6).toFixed(1)}" y="${y+11}" fill="#F8FAFC" font-size="9">${fmtINR(x[1])}</text>`; }).join('')}</svg>`;
    $('#eTable').innerHTML=items.map(x=>`<tr><td>${x[0]}</td><td>${fmtINR(x[1])}</td><td>${fmtINR(x[1]/12)}</td></tr>`).join('')+`<tr><th>Total</th><th>${fmtINR(total)}</th><th>${fmtINR(monthly)}</th></tr>`;
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
