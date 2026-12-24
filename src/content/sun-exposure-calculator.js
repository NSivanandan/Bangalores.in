(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={lat:$('#sunLat'),month:$('#sunMonth'),time:$('#sunTime'),skin:$('#sunSkin'),cloud:$('#sunCloud')};
  const uvAt=(t)=>{
    const lat=Number(f.lat.value)*Math.PI/180, N=Number(f.month.value)*30+15, dec=23.44*Math.PI/180*Math.sin(2*Math.PI*(284+N)/365);
    const solar=t+(4*(77.59-82.5))/60, H=(solar-12)*15*Math.PI/180;
    const sinA=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(H);
    if(sinA<=0) return 0;
    const cloud=1-0.6*(Number(f.cloud.value)||0)/100;
    return clamp(Math.pow(sinA,1.35)*12*cloud,0,12);
  };
  function fmtMin(m){ if(!isFinite(m)||m<=0) return '—'; return m>=60?Math.floor(m/60)+'h '+Math.round(m%60)+'m':Math.round(m)+' min'; }
  function render(){
    const t=Number(f.time.value), h=Math.floor(t), m=Math.round((t-h)*60);
    $('#sunTimeOut').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
    $('#sunCloudOut').textContent=f.cloud.value+'%';
    const u=uvAt(t), sf=Number(f.skin.value), med=Math.min(240,180/sf/Math.max(.35,u));
    const vitD=med*.25;
    $('#sunUvi').textContent=u.toFixed(1);
    $('#sunBurn').textContent=u<.3?'No meaningful UV':fmtMin(med);
    $('#sunVitD').textContent=u<.3?'—':fmtMin(vitD);
    const tag=$('#sunTag'); tag.className='bv-tag '+(u>=6?'bv-tag-warn':(u>=3?'bv-tag-sky':''));
    tag.textContent=u<3?'Low UV':(u<6?'Moderate UV':(u<8?'High UV':'Very high UV'));
    const pts=[]; for(let x=6;x<=18;x+=.25) pts.push(`${(20+(x-6)/12*440).toFixed(1)},${(140-Math.min(uvAt(x),12)/12*115).toFixed(1)}`);
    const markX=(20+(t-6)/12*440).toFixed(1), markY=(140-Math.min(u,12)/12*115).toFixed(1);
    $('#sunChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 175" role="img" aria-label="Estimated UV index across the Bengaluru day"><line x1="20" y1="140" x2="460" y2="140" stroke="rgba(255,255,255,.14)"/><polyline fill="none" stroke="#F59E0B" stroke-width="3" points="${pts.join(' ')}"/><line x1="${markX}" y1="20" x2="${markX}" y2="140" stroke="#34D399" stroke-dasharray="4 4"/><circle cx="${markX}" cy="${markY}" r="5" fill="#34D399"/><text x="20" y="160" fill="#94A3B8" font-size="10">06:00</text><text x="215" y="160" fill="#94A3B8" font-size="10">12:00</text><text x="420" y="160" fill="#94A3B8" font-size="10">18:00 IST</text></svg>`;
    $('#sunNote').innerHTML=u<.3
      ? 'Sun is below the horizon or too weak at this hour.'
      : `At <strong>${$('#sunTimeOut').textContent} IST</strong>, roughly <strong>${fmtMin(vitD)}</strong> of gentle exposure gives a modest vitamin-D-oriented window without approaching sunburn (<strong>${fmtMin(med)}</strong>). Cloud cover reduces UV but not completely.`;
  }
  $$('#sunPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p={blr:12.97,mysuru:12.30,nandi:13.37}[b.dataset.p]; $$('#sunPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); f.lat.value=p; render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
