(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={start:$('#grStart'),end:$('#grEnd'),months:$('#grMonths'),proj:$('#grProj')};
  function render(){
    const A=Math.max(0,Number(f.start.value)||0), B=Math.max(0,Number(f.end.value)||0), N=Math.round(clamp(Number(f.months.value)||1,1,120)), P=Math.round(clamp(Number(f.proj.value)||0,0,60));
    const ratio=A>0?B/A:0, cmgr=Math.pow(Math.max(ratio,0),1/N)-1, cagr=Math.pow(1+cmgr,12)-1;
    const future=B*Math.pow(1+cmgr,P);
    $('#grCmgr').textContent=(cmgr*100).toFixed(1)+'%'; $('#grCagr').textContent=(cagr*100).toFixed(1)+'%'; $('#grFuture').textContent=fmtINR(future);
    const tag=$('#grTag'); tag.className='bv-tag '+(cmgr>=0?'':'bv-tag-warn'); tag.textContent=cmgr>=0?'Growing':'Declining';
    const pts=[]; const total=N+P;
    for(let m=0;m<=total;m++) pts.push([m,m<=N?A*Math.pow(1+cmgr,m):B*Math.pow(1+cmgr,m-N)]);
    const max=Math.max(...pts.map(x=>x[1]),1);
    const line=pts.map(([m,v])=>`${(20+m/total*440).toFixed(1)},${(140-v/max*115).toFixed(1)}`).join(' ');
    $('#grChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 165" role="img" aria-label="Revenue growth and projection"><line x1="20" y1="140" x2="460" y2="140" stroke="rgba(255,255,255,.14)"/><line x1="${(20+N/total*440).toFixed(1)}" y1="15" x2="${(20+N/total*440).toFixed(1)}" y2="140" stroke="#F59E0B" stroke-dasharray="4 4"/><polyline fill="none" stroke="#34D399" stroke-width="3" points="${line}"/><text x="20" y="158" fill="#94A3B8" font-size="10">Start</text><text x="${Math.min(390,20+N/total*440)}" y="158" fill="#FDBA74" font-size="10">Today</text><text x="405" y="158" fill="#94A3B8" font-size="10">+${P} mo</text></svg>`;
    $('#grNote').innerHTML=cmgr>=0
      ? `Revenue grew from <strong>${fmtINR(A)}</strong> to <strong>${fmtINR(B)}</strong> in ${N} months — <strong>${(cmgr*100).toFixed(1)}% per month</strong> (${(cagr*100).toFixed(0)}% annualised). Holding that pace for ${P} more months reaches <strong>${fmtINR(future)}/month</strong>.`
      : `Revenue declined <strong>${(Math.abs(cmgr)*100).toFixed(1)}% per month</strong>. Check pricing, client churn and seasonality before extrapolating.`;
    const step=Math.max(1,Math.ceil(P/6));
    const rows=[]; for(let m=step;m<=P;m+=step) rows.push(m); if(P&&rows[rows.length-1]!==P) rows.push(P);
    $('#grTable').innerHTML=rows.map(m=>`<tr><td>+${m}</td><td>${fmtINR(B*Math.pow(1+cmgr*.7,m))}</td><td>${fmtINR(B*Math.pow(1+cmgr,m))}</td></tr>`).join('')||'<tr><td colspan="3">Set projection months above 0</td></tr>';
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
