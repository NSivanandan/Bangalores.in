(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={rec:$('#wcReceiv'),pay:$('#wcPay'),inv:$('#wcInv'),cash:$('#wcCash'),rate:$('#wcRate'),months:$('#wcMonths')};
  function render(){
    const g=id=>Math.max(0,Number(f[id].value)||0);
    const need=g('rec')+g('inv')-g('pay'), gap=Math.max(0,need-g('cash')), r=(Number(f.rate.value)||0)/100, M=Math.round(clamp(Number(f.months.value)||1,1,24));
    const interest=gap*r*M/12;
    $('#wcNeed').textContent=fmtINR(need); $('#wcGap').textContent=fmtINR(gap); $('#wcInt').textContent=fmtINR(interest);
    const tag=$('#wcTag'); tag.className='bv-tag '+(gap>0?'bv-tag-sky':''); tag.textContent=gap>0?'Shortfall':'Self-funded';
    const items=[['Receivables',g('rec'),'#0A7E68'],['Inventory',g('inv'),'#0369A1'],['Payables',-g('pay'),'#C84B1A'],['Cash',-g('cash'),'#F59E0B']];
    const max=Math.max(g('rec'),g('inv'),g('pay'),g('cash'),1);
    $('#wcChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 130" role="img" aria-label="Working capital components">${items.map((x,i)=>{ const y=10+i*28, w=Math.abs(x[1])/max*280; return `<text x="8" y="${y+13}" fill="#94A3B8" font-size="10">${x[0]}</text><rect x="110" y="${y}" width="${w.toFixed(1)}" height="16" rx="4" fill="${x[2]}"/><text x="${Math.min(430,116+w).toFixed(1)}" y="${y+13}" fill="#F8FAFC" font-size="10">${x[1]<0?'-':''}${fmtINR(Math.abs(x[1]))}</text>`; }).join('')}</svg>`;
    $('#wcNote').innerHTML=gap>0
      ? `You have a <strong>${fmtINR(gap)}</strong> funding gap. A cash-credit or overdraft limit for ${M} months costs roughly <strong>${fmtINR(interest)}</strong> in interest (${f.rate.value}% p.a.). Shrink receivables first with clearer invoice terms and UPI/automated reminders.`
      : `Your cash covers the working-capital cycle. Compare short-term options with the <a href="/business-loan-comparison-calculator/" style="color:#34D399">Business Loan Comparison Calculator</a> so slow-paying clients do not create a sudden gap.`;
    $('#wcTable').innerHTML=[1,2,3,4,6,9,12].map(m=>`<tr><td>${m}</td><td>${fmtINR(gap*r*m/12)}</td><td>${fmtINR(gap*r/12)}</td></tr>`).join('');
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
