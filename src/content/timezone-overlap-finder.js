(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const CITIES={'America/Los_Angeles':'San Francisco / Seattle','America/New_York':'New York','America/Chicago':'Chicago','Europe/London':'London','Europe/Berlin':'Berlin / Munich','Asia/Dubai':'Dubai','Asia/Singapore':'Singapore','Asia/Sydney':'Sydney','Asia/Kolkata':'Bengaluru (IST)','America/Toronto':'Toronto','Asia/Tokyo':'Tokyo'};
  let cities=['America/Los_Angeles','Europe/London','Asia/Singapore'];
  const f={start:$('#tzStart'),end:$('#tzEnd')};
  function offsetMin(tz,d){
    const p=new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(d);
    const g=t=>Number(p.find(x=>x.type===t).value);
    return (Date.UTC(g('year'),g('month')-1,g('day'),g('hour')%24,g('minute'),g('second'))-Math.floor(d.getTime()/1000)*1000)/60000;
  }
  function hh(h){ h=((Math.round(h*60)%1440)+1440)%1440; return String(Math.floor(h/60)).padStart(2,'0')+':'+String(h%60).padStart(2,'0'); }
  function renderCities(){
    $('#tzCities').innerHTML=cities.map((tz,i)=>`<div class="bv-grid-2" style="align-items:center"><div class="bv-field"><label>Partner city ${i+1}</label><select class="bv-select tz-city" data-i="${i}">${Object.entries(CITIES).map(([k,v])=>`<option value="${k}" ${k===tz?'selected':''}>${v}</option>`).join('')}</select></div><div style="display:flex;gap:.5rem;align-items:flex-end;padding-bottom:.15rem"><button type="button" class="bv-btn tz-rm" data-i="${i}" ${cities.length<=1?'disabled':''} style="height:42px">Remove</button></div></div>`).join('');
    $$('.tz-city').forEach(el=>el.addEventListener('change',()=>{ cities[Number(el.dataset.i)]=el.value; renderCities(); render(); }));
    $$('.tz-rm').forEach(el=>el.addEventListener('click',()=>{ cities.splice(Number(el.dataset.i),1); renderCities(); render(); }));
  }
  function render(){
    const S=Number(f.start.value), E=Number(f.end.value), now=new Date();
    const data=cities.map(tz=>{
      const off=offsetMin(tz,now)/60, delta=off-(offsetMin('Asia/Kolkata',now)/60);
      const isWork=h=>((h+delta+24)%24)>=9&&((h+delta+24)%24)<18;
      let hrs=[]; for(let h=0;h<24;h++) if(isWork(h)) hrs.push(h);
      let inB=hrs.filter(h=>h>=S&&h<E);
      return {tz,name:CITIES[tz],delta,isWork,inB,local:h=>hh(h+delta)};
    });
    const scores=Array.from({length:24},(_,h)=>h>=S&&h<E?data.filter(d=>d.isWork(h)).length:0);
    const best=Math.max(...scores), bestHrs=scores.map((v,h)=>v===best&&v>0?h:-1).filter(h=>h>=0);
    $('#tzCount').textContent=data.length;
    $('#tzBest').textContent=bestHrs.length?(hh(bestHrs[0])+'–'+hh(bestHrs[bestHrs.length-1]+1)+' IST'):'No overlap';
    $('#tzBestTag').textContent=best>0?(best+'/'+data.length+' cities online'):'Adjust hours';
    const colors=['#10B981','#0369A1','#C84B1A','#8B5CF6','#F59E0B'];
    const cw=440/24;
    $('#tzChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 200" role="img" aria-label="Shared working hours timeline in IST"><text x="20" y="14" fill="#94A3B8" font-size="10">Bengaluru IST (0:00 – 24:00)</text>${Array.from({length:24},(_,h)=>`<rect x="${(20+h*cw).toFixed(1)}" y="24" width="${(cw-1).toFixed(1)}" height="${(scores[h]>=best&&scores[h]>0?30:20)}" rx="3" fill="${scores[h]>=best&&scores[h]>0?'#34D399':(scores[h]>0?'#0A7E68':'rgba(255,255,255,.07)')}"/>`).join('')}${data.map((d,i)=>`<text x="20" y="${66+i*24}" fill="#F8FAFC" font-size="10">${d.name}</text>${Array.from({length:24},(_,h)=>`<rect x="${(20+h*cw).toFixed(1)}" y="${56+i*24}" width="${(cw-1).toFixed(1)}" height="14" rx="2" fill="${d.isWork(h)?colors[i%colors.length]:'rgba(255,255,255,.06)'}"/>`).join('')}`).join('')}<text x="20" y="${66+data.length*24+12}" fill="#94A3B8" font-size="9">00:00</text><text x="220" y="${66+data.length*24+12}" fill="#94A3B8" font-size="9">12:00 IST</text><text x="432" y="${66+data.length*24+12}" fill="#94A3B8" font-size="9">24:00</text></svg>`;
    $('#tzNote').innerHTML=best>0?`<strong>Best sync:</strong> ${hh(bestHrs[0])}–${hh(bestHrs[bestHrs.length-1]+1)} IST overlaps with <strong>${best}</strong> of your ${data.length} partner locations. Avoid 22:00–07:00 IST calls for US teams.`:'No shared work window with these settings — widen work hours or choose a different city.';
    $('#tzTable').innerHTML=data.map(d=>{
      let win='No overlap';
      if(d.inB.length){ const a=d.inB[0],b=d.inB[d.inB.length-1]+1; win=hh(a)+'–'+hh(b); }
      return `<tr><td>${d.name}</td><td>${d.local(9)}</td><td>${d.local(14)}</td><td>${d.local(18)}</td><td>${win}</td></tr>`;
    }).join('');
  }
  $('#tzAdd').addEventListener('click',()=>{ const unused=Object.keys(CITIES).find(k=>!cities.includes(k)); if(unused){ cities.push(unused); renderCities(); render(); } });
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  renderCities(); render();
})();
