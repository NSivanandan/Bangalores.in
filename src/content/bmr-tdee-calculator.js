(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={sex:$('#tdSex'),age:$('#tdAge'),kg:$('#tdKg'),cm:$('#tdCm'),act:$('#tdAct')};
  function render(){
    const w=Math.max(1,Number(f.kg.value)||1), h=Math.max(1,Number(f.cm.value)||1), a=Math.max(1,Number(f.age.value)||1);
    const bmr=10*w+6.25*h-5*a+(f.sex.value==='m'?5:-161), tdee=bmr*Number(f.act.value);
    const goals=[['Gentle cut (-300)',tdee-300,.32,.40,.28],['Maintain',tdee,.25,.48,.27],['Lean gain (+250)',tdee+250,.28,.50,.22]];
    $('#tdBmr').textContent=Math.round(bmr).toLocaleString('en-IN'); $('#tdTdee').textContent=Math.round(tdee).toLocaleString('en-IN'); $('#tdCut').textContent=Math.round(tdee-300).toLocaleString('en-IN');
    const cols=['#94A3B8','#34D399','#0369A1','#C84B1A'], bars=[['BMR',bmr],['TDEE',tdee],['Gentle cut',tdee-300],['Lean gain',tdee+250]], max=Math.max(...bars.map(x=>x[1]),1);
    $('#tdChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 135" role="img" aria-label="Calorie targets">${bars.map((x,i)=>{ const y=8+i*31, bw=x[1]/max*270; return `<text x="8" y="${y+14}" fill="#94A3B8" font-size="10">${x[0]}</text><rect x="100" y="${y}" width="${bw.toFixed(1)}" height="18" rx="4" fill="${cols[i]}"/><text x="${Math.min(430,107+bw).toFixed(1)}" y="${y+14}" fill="#F8FAFC" font-size="10">${Math.round(x[1])} kcal</text>`; }).join('')}</svg>`;
    $('#tdNote').innerHTML=`Your body burns about <strong>${Math.round(bmr).toLocaleString('en-IN')} kcal</strong> at rest and <strong>${Math.round(tdee).toLocaleString('en-IN')} kcal</strong> with your selected activity level. Bengaluru's heat and humidity can increase fluid needs even when calorie burn is modest.`;
    $('#tdTable').innerHTML=goals.map(([name,k,p,c,fa])=>`<tr><td>${name}</td><td>${Math.round(k).toLocaleString('en-IN')}</td><td>${Math.round(k*p/4)}</td><td>${Math.round(k*c/4)}</td><td>${Math.round(k*fa/9)}</td></tr>`).join('');
  }
  const tp={desk:1.2,hybrid:1.55,active:1.725};
  $$('#tdeePresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ $$('#tdeePresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); f.act.value=tp[b.dataset.p]; render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
