(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={amt:$('#preAmt'),rate:$('#preRate'),yrs:$('#preYrs'),extra:$('#preExtra'),lump:$('#preLump')};
  function run(P,r,yrs,extra,lump){
    const i=r/1200, n=yrs*12, E=i===0?P/n:P*i*Math.pow(1+i,n)/(Math.pow(1+i,n)-1);
    let bal=P, m=0, totalExtra=0, out=[];
    while(bal>0.5 && m<600){
      m++; const it=bal*i; let pay=E+extra+(m===12?lump:0); if(m===12 && lump>0) totalExtra+=lump;
      let pr=pay-it; if(pr>bal){ pr=bal; pay=pr+it; }
      totalExtra+=extra; bal=Math.max(0,bal-pr);
      out.push({m,bal,it,pr,pay});
    }
    return {E,m,interest:out.reduce((s,x)=>s+x.it,0),extra:totalExtra,out};
  }
  function render(){
    const P=Number(f.amt.value)||0, r=Number(f.rate.value)||0, yrs=Number(f.yrs.value)||1, extra=Number(f.extra.value)||0, lump=Number(f.lump.value)||0;
    const base=run(P,r,yrs,0,0), fast=run(P,r,yrs,extra,lump);
    const saved=Math.max(0,base.interest-fast.interest), months=Math.max(0,base.m-fast.m);
    $('#preSave').textContent=fmtINR(saved);
    $('#preTime').textContent=months>=12?(Math.floor(months/12)+' yr '+(months%12)+' mo'):(months+' mo');
    $('#preNewYrs').textContent=(fast.m/12).toFixed(1)+' yrs';
    $('#preSummary').innerHTML=`Base EMI <strong>${fmtINR(base.E)}</strong> &middot; You pay an extra <strong>${fmtINR(fast.extra)}</strong> across the loan, and save <strong>${fmtINR(saved)}</strong> in interest. Loan closes <strong>${months} months earlier</strong>.`;
    const maxM=Math.max(base.m,fast.m), step=Math.max(1,Math.ceil(maxM/36)), ptsB=[],ptsF=[];
    for(let k=0;k<=maxM;k+=step){ const b=base.out[k-1]?base.out[k-1].bal:P, q=fast.out[k-1]?fast.out[k-1].bal:P; ptsB.push(`${(k/maxM*460).toFixed(1)},${(130-b/P*110).toFixed(1)}`); ptsF.push(`${(k/maxM*460).toFixed(1)},${(130-q/P*110).toFixed(1)}`); }
    $('#preChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 165" role="img" aria-label="Loan balance with and without prepayment"><line x1="20" y1="130" x2="480" y2="130" stroke="rgba(255,255,255,.14)"/><polyline fill="none" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="5 4" points="${ptsB.join(' ')}"/><polyline fill="none" stroke="#34D399" stroke-width="3" points="${ptsF.join(' ')}"/><text x="20" y="155" fill="#94A3B8" font-size="10">Start</text><text x="400" y="155" fill="#94A3B8" font-size="10">Payoff</text><rect x="20" y="8" width="10" height="10" rx="2" fill="#94A3B8"/><text x="36" y="17" fill="#F8FAFC" font-size="10">Original</text><rect x="120" y="8" width="10" height="10" rx="2" fill="#34D399"/><text x="136" y="17" fill="#F8FAFC" font-size="10">With prepayment</text></svg>`;
    let rows=''; const until=Math.max(base.m,fast.m)/12;
    for(let y=1;y<=Math.ceil(until);y++){ const b=base.out[Math.min(base.m,y*12)-1], q=fast.out[Math.min(fast.m,y*12)-1]; rows+=`<tr><td>Year ${y}</td><td>${fmtINR(b?b.bal:0)}</td><td>${fmtINR(q?q.bal:0)}</td><td>${fmtINR(y*extra*12+(y>=1?lump:0))}</td></tr>`; }
    $('#preTable').innerHTML=rows;
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
