(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={amt:$('#blAmt'),tenure:$('#blTenure'),bank:$('#blBank'),nbfc:$('#blNbfc'),fin:$('#blFin'),bankFee:$('#blBankFee'),nbfcFee:$('#blNbfcFee'),finFee:$('#blFinFee')};
  function emi(P,r,N){ const i=r/1200; return i?P*i*Math.pow(1+i,N)/(Math.pow(1+i,N)-1):P/N; }
  function render(){
    const P=Math.max(0,Number(f.amt.value)||0), N=Math.round(clamp(Number(f.tenure.value)||36,6,84));
    const offers=[['Bank',Number(f.bank.value)||0,Number(f.bankFee.value)||0,'#10B981'],['NBFC',Number(f.nbfc.value)||0,Number(f.nbfcFee.value)||0,'#0369A1'],['Fintech',Number(f.fin.value)||0,Number(f.finFee.value)||0,'#C84B1A']]
      .map(([name,r,fee,c])=>{ const e=emi(P,r,N), tot=e*N, interest=tot-P, fees=P*fee/100; return {name,r,fee,c,e,interest,fees,total:tot+fees}; });
    const sorted=[...offers].sort((a,b)=>a.total-b.total), best=sorted[0], worst=sorted[sorted.length-1];
    $('#blBest').textContent=best.name+' wins';
    $('#blMinEmi').textContent=fmtINR(Math.min(...offers.map(o=>o.e)));
    $('#blSave').textContent=fmtINR(worst.total-best.total);
    $('#blNote').innerHTML=`Choosing <strong>${best.name}</strong> at <strong>${best.r}%</strong> saves <strong>${fmtINR(worst.total-best.total)}</strong> versus ${worst.name} over ${N} months. Banks are usually cheapest but take longer; NBFCs and fintech lenders approve faster at a higher rate.`;
    const max=Math.max(...offers.map(o=>o.total),1);
    $('#blChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 130" role="img" aria-label="Total loan outgo comparison">${offers.map((o,k)=>{ const y=12+k*36, w=o.total/max*290; return `<text x="8" y="${y+15}" fill="#F8FAFC" font-size="11">${o.name}</text><rect x="85" y="${y}" width="${w.toFixed(1)}" height="22" rx="5" fill="${o.c}"/><text x="${Math.min(430,92+w).toFixed(1)}" y="${y+15}" fill="#F8FAFC" font-size="10">${fmtINR(o.total)}</text>`; }).join('')}</svg>`;
    $('#blTable').innerHTML=offers.map(o=>`<tr><td>${o.name} (${o.r}%)</td><td>${fmtINR(o.e)}</td><td>${fmtINR(o.interest)}</td><td>${fmtINR(o.fees)}</td><td><strong>${fmtINR(o.total)}</strong></td></tr>`).join('');
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
