(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={dist:$('#rpDist'),level:$('#rpLevel'),h:$('#rpH'),m:$('#rpM'),s:$('#rpS')};
  function pfmt(minPerKm){ const s=Math.round(minPerKm*60); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
  function tfmt(min){ const s=Math.round(min*60), h=Math.floor(s/3600), m=Math.floor((s%3600)/60), ss=s%60; return h?`${h}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`:`${m}:${String(ss).padStart(2,'0')}`; }
  function render(){
    const d=Math.max(.1,Number(f.dist.value)||5), T=(Number(f.h.value)||0)*60+(Number(f.m.value)||0)+(Number(f.s.value)||0)/60;
    const pace=T/d, kmh=60/pace;
    $('#rpPace').textContent=pfmt(pace); $('#rpSpeed').textContent=kmh.toFixed(1); $('#rpMile').textContent=pfmt(pace*1.60934);
    const lvl=f.level.value, tag=$('#rpZoneTag'); tag.className='bv-tag '+(lvl==='advanced'?'':(lvl==='beginner'?'bv-tag-sky':'')); tag.textContent=lvl.toUpperCase();
    const races=[['5K',5],['10K',10],['Half Marathon',21.0975],['Full Marathon',42.195]];
    const pred=races.map(([n,dd])=>[n,dd,T*Math.pow(dd/d,1.06)]);
    const easy=pace*(lvl==='beginner'?1.28:1.22), tempo=pace*(lvl==='advanced'?.94:.97), interval=pace*(lvl==='advanced'?.85:.88);
    $('#rpTable').innerHTML=pred.map(x=>`<tr><td>${x[0]}</td><td>${x[1]} km</td><td>${tfmt(x[2])}</td></tr>`).join('')+`<tr><th>Easy run</th><th>Training</th><th>${pfmt(easy)} /km</th></tr><tr><th>Tempo</th><th>Training</th><th>${pfmt(tempo)} /km</th></tr><tr><th>Intervals</th><th>Training</th><th>${pfmt(interval)} /km</th></tr>`;
    const bars=[...pred.map(x=>[x[0],x[2]/x[1],'#34D399']),['Easy',easy,'#0A7E68'],['Tempo',tempo,'#0369A1'],['Interval',interval,'#C84B1A']], max=Math.max(...bars.map(x=>x[1]));
    $('#rpChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 175" role="img" aria-label="Predicted race paces">${bars.map((x,k)=>{ const w=x[1]/max*270, y=8+k*20; return `<text x="8" y="${y+11}" fill="#94A3B8" font-size="9">${x[0]}</text><rect x="105" y="${y}" width="${w.toFixed(1)}" height="12" rx="3" fill="${x[2]}"/><text x="${Math.min(430,110+w).toFixed(1)}" y="${y+10}" fill="#F8FAFC" font-size="9">${pfmt(x[1])}/km</text>`; }).join('')}</svg>`;
    $('#rpTip').innerHTML=`Try an easy 5K at <strong>${pfmt(easy)}/km</strong> around Cubbon Park, then 4 &times; 400m at <strong>${pfmt(interval)}/km</strong>. Hydrate well on Bengaluru's humid mornings.`;
  }
  const pp={'5k':[5,0,28,30],'10k':[10,0,59,0],half:[21.1,2,10,0],full:[42.2,4,30,0]};
  $$('#runpPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=pp[b.dataset.p]; $$('#runpPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); [f.dist,f.h,f.m,f.s].forEach((el,i)=>el.value=p[i]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
