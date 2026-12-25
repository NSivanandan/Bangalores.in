(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={d:$('#eoqD'),s:$('#eoqS'),h:$('#eoqH'),lead:$('#eoqLead')};
  function render(){
    const D=Math.max(1,Number(f.d.value)||1), S=Math.max(1,Number(f.s.value)||1), H=Math.max(.01,Number(f.h.value)||1), L=Math.max(0,Number(f.lead.value)||0);
    const Q=Math.sqrt(2*D*S/H), N=D/Q, costOrder=N*S, costHold=Q/2*H, total=costOrder+costHold;
    const daily=D/365, reorder=Math.ceil(daily*L);
    $('#eoqQ').textContent=Math.round(Q).toLocaleString('en-IN')+' units'; $('#eoqN').textContent=N.toFixed(1); $('#eoqCost').textContent=fmtINR(total);
    $('#eoqTag').textContent=L>0?'Reorder @ '+reorder:'Cost-minimised';
    const maxQ=Q*2.2, curve=[]; for(let q=Math.max(10,Q/6);q<=maxQ;q+=maxQ/40){ const t=D/q*S+H*q/2; curve.push(`${(20+q/maxQ*430).toFixed(1)},${(140-t/(total*1.6)*115).toFixed(1)}`); }
    const markX=(20+Q/maxQ*430).toFixed(1), markY=(140-total/(total*1.6)*115).toFixed(1);
    $('#eoqChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 165" role="img" aria-label="Total inventory cost by order quantity"><polyline fill="none" stroke="#34D399" stroke-width="3" points="${curve.join(' ')}"/><line x1="${markX}" y1="18" x2="${markX}" y2="140" stroke="#F59E0B" stroke-dasharray="4 4"/><circle cx="${markX}" cy="${markY}" r="5" fill="#F59E0B"/><text x="${Math.min(380,Number(markX)+8).toFixed(1)}" y="28" fill="#FDBA74" font-size="10">EOQ ${Math.round(Q)}</text><text x="20" y="158" fill="#94A3B8" font-size="10">Small frequent orders</text><text x="330" y="158" fill="#94A3B8" font-size="10">Large orders</text></svg>`;
    $('#eoqNote').innerHTML=`Order about <strong>${Math.round(Q).toLocaleString('en-IN')} units</strong> roughly <strong>${N.toFixed(1)} times a year</strong> (every ${(365/N).toFixed(0)} days)${L>0?`, and reorder when stock hits <strong>${reorder} units</strong> (${L}-day supplier lead time)`:''}. Ordering and holding costs balance at <strong>${fmtINR(total)}/year</strong>.`;
    const qs=[.5,.75,1,1.5,2];
    $('#eoqTable').innerHTML=qs.map(k=>{ const q=Q*k; return `<tr><td>${Math.round(q).toLocaleString('en-IN')}${k===1?' (EOQ)':''}</td><td>${fmtINR(D/q*S)}</td><td>${fmtINR(q/2*H)}</td><td><strong>${fmtINR(D/q*S+q/2*H)}</strong></td></tr>`; }).join('');
  }
  const ep={cafe:{d:4800,s:1200,h:240,lead:7},retail:{d:9600,s:2500,h:180,lead:14},pharma:{d:2400,s:900,h:120,lead:5}};
  $$('#eoqPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=ep[b.dataset.p]; $$('#eoqPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
