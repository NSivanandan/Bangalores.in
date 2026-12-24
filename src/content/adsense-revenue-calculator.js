(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={views:$('#adViews'),rpm:$('#adRpm'),fill:$('#adFill'),view:$('#adView'),ctr:$('#adCtr'),cpc:$('#adCpc'),niche:$('#adNiche')};
  function baseRpm(){ return (Number(f.rpm.value)||0)>0 ? Number(f.rpm.value) : (Number(f.ctr.value)||0)*(Number(f.cpc.value)||0)*10; }
  function calc(mult,views){ const eff=baseRpm()*clamp((Number(f.fill.value)||0)/100,0,1)*clamp((Number(f.view.value)||0)/100,0,1)*Number(f.niche.value)*mult; return {eff,rev:views/1000*eff}; }
  function render(){
    const V=Number(f.views.value)||0, b=calc(1,V);
    $('#adMonth').textContent=fmtINR(b.rev); $('#adYear').textContent=fmtINR(b.rev*12); $('#adEff').textContent=fmtINR(b.eff);
    $('#adNote').innerHTML=`At <strong>${V.toLocaleString('en-IN')}</strong> pageviews/month and an effective <strong>${fmtINR(b.eff)} RPM</strong>, a site earns roughly <strong>${fmtINR(b.rev)}/month</strong>. Growing to <strong>${(V*3).toLocaleString('en-IN')}</strong> views could reach <strong>${fmtINR(b.rev*3)}/month</strong>.`;
    const bars=[['Conservative',calc(.75,V).rev],['Base case',b.rev],['2x traffic',calc(1,V*2).rev],['3x + optimisation',calc(1.2,V*3).rev]], max=Math.max(...bars.map(x=>x[1]),1);
    $('#adChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 165" role="img" aria-label="AdSense earnings scenarios">${bars.map((x,k)=>{ const w=x[1]/max*300, y=14+k*36; return `<text x="8" y="${y+13}" fill="#94A3B8" font-size="10">${x[0]}</text><rect x="130" y="${y}" width="${Math.max(2,w).toFixed(1)}" height="20" rx="5" fill="${k===1?'#34D399':'#0A7E68'}"/><text x="${Math.min(436,136+w).toFixed(1)}" y="${y+14}" fill="#F8FAFC" font-size="10">${fmtINR(x[1])}</text>`; }).join('')}</svg>`;
    $('#adTable').innerHTML=[.25,.5,1,2,3].map(m=>`<tr><td>${(V*m).toLocaleString('en-IN')}</td><td>${fmtINR(calc(.75,V*m).rev)}</td><td>${fmtINR(calc(1,V*m).rev)}</td><td>${fmtINR(calc(1.2,V*m).rev)}</td></tr>`).join('');
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
