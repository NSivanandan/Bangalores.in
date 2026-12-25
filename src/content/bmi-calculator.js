(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={kg:$('#bmiKg'),cm:$('#bmiCm'),lb:$('#bmiLb'),ft:$('#bmiFt'),inch:$('#bmiIn'),age:$('#bmiAge'),sex:$('#bmiSex')};
  let unit='metric';
  function measure(){ if(unit==='metric') return {kg:Math.max(1,Number(f.kg.value)||1),cm:Math.max(50,Number(f.cm.value)||1)}; const lb=Math.max(1,Number(f.lb.value)||1), ft=Math.max(1,Number(f.ft.value)||1), inch=Math.max(0,Number(f.inch.value)||0); return {kg:lb*.453592,cm:(ft*12+inch)*2.54}; }
  function render(){
    const {kg,cm}=measure(), h=cm/100, bmi=kg/(h*h);
    const cat=bmi<18.5?'Underweight':(bmi<23?'Healthy range':(bmi<25?'Overweight (Asian-Indian)':'Obese (Asian-Indian)'));
    const lo=18.5*h*h, hi=22.9*h*h;
    $('#bmiVal').textContent=bmi.toFixed(1); $('#bmiCat').textContent=cat;
    $('#bmiRange').textContent=Math.round(lo)+'–'+Math.round(hi)+' kg';
    const target=23*h*h, diff=kg-target;
    $('#bmiDelta').textContent=(diff>0?'-':'+')+Math.abs(diff).toFixed(1)+' kg';
    const tag=$('#bmiCat'); tag.className='bv-tag '+(bmi>=23?'bv-tag-warn':'');
    const pos=clamp((bmi-14)/(36-14),0,1)*420;
    $('#bmiChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 110" role="img" aria-label="BMI scale"><rect x="20" y="30" width="100" height="22" rx="4" fill="#0369A1"/><rect x="120" y="30" width="${(23-18.5)/22*420}" height="22" fill="#10B981"/><rect x="${(120+(23-18.5)/22*420).toFixed(1)}" y="30" width="${(25-23)/22*420}" height="22" fill="#F59E0B"/><rect x="${(120+(25-18.5)/22*420).toFixed(1)}" y="30" width="${(36-25)/22*420}" height="22" rx="4" fill="#C84B1A"/><line x1="${(20+pos).toFixed(1)}" y1="18" x2="${(20+pos).toFixed(1)}" y2="62" stroke="#fff" stroke-width="3"/><circle cx="${(20+pos).toFixed(1)}" cy="18" r="5" fill="#fff"/><text x="20" y="80" fill="#94A3B8" font-size="10">14</text><text x="190" y="80" fill="#94A3B8" font-size="10">18.5</text><text x="300" y="80" fill="#94A3B8" font-size="10">25</text><text x="430" y="80" fill="#94A3B8" font-size="10">36</text><text x="20" y="100" fill="#F8FAFC" font-size="10">Your BMI: ${bmi.toFixed(1)} (${cat})</text></svg>`;
    $('#bmiNote').innerHTML=bmi<18.5
      ? `At <strong>${bmi.toFixed(1)}</strong>, you are below the Asian-Indian healthy band. Focus on strength training and adequate protein; consult a clinician for unexplained weight loss.`
      : (bmi<23
        ? `At <strong>${bmi.toFixed(1)}</strong>, you sit inside the Asian-Indian healthy band (<strong>${Math.round(lo)}–${Math.round(hi)} kg</strong> at ${Math.round(cm)} cm). Pair with a <a href="/running-pace-calculator/" style="color:#34D399">Cubbon Park run</a> or strength work.`
        : `At <strong>${bmi.toFixed(1)}</strong>, reaching the lower-risk 23.0 mark means about <strong>${Math.abs(diff).toFixed(1)} kg</strong> change. Combine steady movement with a Bengaluru-friendly diet; waist circumference and blood markers matter too.`);
    $('#bmiTable').innerHTML=[['< 18.5','Underweight','Underweight'],['18.5 – 22.9','Healthy','Normal'],['23.0 – 24.9','Overweight','Normal'],['25.0 – 29.9','Obese class I','Overweight'],['30.0 +','Obese class II+','Obese']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
  }
  $$('#bmiPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ unit=b.dataset.p; $$('#bmiPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); $('#bmiMetric').classList.toggle('bv-hide',unit!=='metric'); $('#bmiImperial').classList.toggle('bv-hide',unit!=='imperial'); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
