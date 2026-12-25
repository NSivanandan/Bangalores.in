(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={hours:$('#saHours'),screen:$('#saScreen'),wake:$('#saWake'),caff:$('#saCaffeine'),race:$('#saRace'),late:$('#saLate')};
  function render(){
    const h=clamp(Number(f.hours.value)||7,3,10), sc=clamp(Number(f.screen.value)||0,0,240), wake=Number(f.wake.value)||0;
    const caff=clamp(Number(f.caff.value)||0,0,7), race=Number(f.race.value)||0, late=clamp(Number(f.late.value)||0,0,7);
    const parts=[['Short sleep',clamp((7.5-h)/2.5,0,1)*30],['Bedtime screens',clamp(sc/120,0,1)*20],['Night waking',wake/2*18],['Late caffeine',caff/7*14],['Racing thoughts',race/3*26],['Late work',late/7*18]];
    const score=Math.round(clamp(parts.reduce((s,x)=>s+x[1],0),0,100)), top=parts.slice().sort((a,b)=>b[1]-a[1])[0][0];
    $('#saScore').textContent=score+' / 100'; $('#saTop').textContent=top;
    const tag=$('#saTag'); tag.className='bv-tag '+(score>=60?'bv-tag-warn':(score>=35?'bv-tag-sky':'')); tag.textContent=score>=60?'High loop':(score>=35?'Moderate loop':'Low loop');
    const cols=['#C84B1A','#0369A1','#8B5CF6','#F59E0B','#0A7E68','#94A3B8'];
    $('#saChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 155" role="img" aria-label="Factors feeding the sleep anxiety loop">${parts.map((x,i)=>{ const y=8+i*24, w=x[1]/30*250; return `<text x="8" y="${y+12}" fill="#F8FAFC" font-size="10">${x[0]}</text><rect x="155" y="${y}" width="250" height="12" rx="4" fill="rgba(255,255,255,.07)"/><rect x="155" y="${y}" width="${w.toFixed(1)}" height="12" rx="4" fill="${cols[i]}"/>`; }).join('')}</svg>`;
    const tips=[]; if(h<7) tips.push(`Aim for 7–8 hours — you are averaging <strong>${h}h</strong>.`); if(sc>30) tips.push(`Cut bedtime screens from <strong>${sc} min</strong> to under 30.`); if(caff>0) tips.push(`Try a 3 PM caffeine cutoff (currently <strong>${caff} days/week</strong>).`); if(late>2) tips.push(`Set a hard logout on <strong>${late} late-work days</strong>.`);
    $('#saNote').innerHTML=`<strong>Where to start:</strong> ${tips.length?tips.join(' '):'Your habits look steady — keep the routine and watch for seasonal changes.'}`;
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
