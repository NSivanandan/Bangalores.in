(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={rev:$('#bbRev'),pct:$('#bbBudget'),aov:$('#bbAov'),win:$('#bbWin'),cpl:$('#bbCpl')};
  function render(){
    const R=Math.max(0,Number(f.rev.value)||0), pct=clamp(Number(f.pct.value)||0,0,100), B=R*pct/100;
    const ACV=Math.max(1,Number(f.aov.value)||1), deals=Math.ceil(R/ACV), win=clamp((Number(f.win.value)||0)/100,.01,1), leads=Math.ceil(deals/win);
    const cpl=Math.max(1,Number(f.cpl.value)||1), leadCost=leads*cpl, gap=B-leadCost;
    $('#bbTotal').textContent=fmtINR(B); $('#bbMonth').textContent=fmtINR(B/12); $('#bbDeals').textContent=deals;
    $('#bbTag').textContent=leads+' leads / yr';
    $('#bbNote').innerHTML=`To hit <strong>${fmtINR(R)}</strong>, you need <strong>${deals} deals</strong> and roughly <strong>${leads} qualified leads</strong> at a ${(win*100).toFixed(0)}% win rate. Buying those leads at ${fmtINR(cpl)} costs <strong>${fmtINR(leadCost)}</strong>, leaving <strong>${fmtINR(Math.max(0,gap))}</strong> for brand, content and tools${gap<0?' (budget is tighter than target CPL — improve win rate or CPL)':''}.`;
    const ch=[['Content & SEO',.28,'#0A7E68'],['Paid search & social',.30,'#0369A1'],['Events & community',.18,'#C84B1A'],['LinkedIn & outbound',.16,'#8B5CF6'],['Tools & creative',.08,'#F59E0B']];
    $('#bbChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 95" role="img" aria-label="Budget share by channel">${(()=>{let x=20;return ch.map(c=>{const w=c[1]*440;const r=`<rect x="${x.toFixed(1)}" y="20" width="${(w-2).toFixed(1)}" height="34" rx="5" fill="${c[2]}"/>`;x+=w;return r;}).join('');})()}<text x="20" y="76" fill="#94A3B8" font-size="10">Content / SEO</text><text x="145" y="76" fill="#94A3B8" font-size="10">Paid</text><text x="280" y="76" fill="#94A3B8" font-size="10">Events</text><text x="360" y="76" fill="#94A3B8" font-size="10">Outbound</text><text x="440" y="76" fill="#94A3B8" font-size="10">Tools</text></svg>`;
    $('#bbTable').innerHTML=ch.map(c=>`<tr><td>${c[0]}</td><td>${Math.round(c[1]*100)}%</td><td>${fmtINR(B*c[1])}</td></tr>`).join('');
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
