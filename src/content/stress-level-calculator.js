(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const factors=[['Work / study pressure','Deadlines, stand-ups, on-call'],['Financial concerns','Rent, EMIs, savings goals'],['Relationships','Family, partner, social load'],['Health &amp; energy','Sleep, fitness, diet'],['Time management','Commute, errands, screen time']];
  const f={sleep:$('#stSleep'),commute:$('#stCommute')}; let vals=[5,4,3,3,4];
  function renderSliders(){
    $('#stSliders').innerHTML=factors.map((x,i)=>`<div class="bv-field"><label for="stf${i}">${x[0]} <span id="stv${i}" class="bv-mono">${vals[i]}/10</span></label><input id="stf${i}" class="bv-range st-in" data-i="${i}" type="range" min="0" max="10" step="1" value="${vals[i]}"><small>${x[1]}</small></div>`).join('');
    $$('.st-in').forEach(el=>el.addEventListener('input',()=>{ vals[Number(el.dataset.i)]=Number(el.value); render(); }));
  }
  function render(){
    factors.forEach((x,i)=>$('#stv'+i).textContent=vals[i]+'/10');
    const avg=vals.reduce((a,b)=>a+b,0)/vals.length;
    const sleep=clamp(Number(f.sleep.value)||7,3,10), commute=clamp(Number(f.commute.value)||0,0,240);
    const score=clamp(Math.round(avg*6 + Math.max(0,8-sleep)*4 + commute/45),0,100);
    $('#stScore').textContent=score+' / 100';
    const tag=$('#stTag');
    if(score<35){ tag.className='bv-tag'; tag.textContent='Low stress'; }
    else if(score<65){ tag.className='bv-tag bv-tag-sky'; tag.textContent='Moderate stress'; }
    else { tag.className='bv-tag bv-tag-warn'; tag.textContent='High stress'; }
    const top=factors[vals.indexOf(Math.max(...vals))][0].replace('&amp;','&');
    $('#stTop').textContent=top;
    const cols=['#C84B1A','#0369A1','#8B5CF6','#0A7E68','#F59E0B'];
    $('#stChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 145" role="img" aria-label="Stress factor breakdown">${factors.map((x,i)=>{ const y=8+i*27, w=vals[i]/10*280; return `<text x="8" y="${y+13}" fill="#F8FAFC" font-size="10">${x[0].replace('&amp;','&')}</text><rect x="175" y="${y}" width="280" height="14" rx="4" fill="rgba(255,255,255,.07)"/><rect x="175" y="${y}" width="${w.toFixed(1)}" height="14" rx="4" fill="${cols[i]}"/><text x="465" y="${y+12}" fill="#94A3B8" font-size="10">${vals[i]}</text>`; }).join('')}</svg>`;
    const tips=[];
    if(sleep<7) tips.push(`Sleep is <strong>${sleep}h</strong> — aim for 7–8h; even 30 extra minutes helps.`);
    if(commute>60) tips.push(`A <strong>${commute}-minute</strong> commute is a major hidden stressor; consider metro or hybrid days.`);
    tips.push(`Your highest factor is <strong>${top}</strong>: pick one small boundary this week (a hard logout time, a no-meeting block or a 15-min walk).`);
    $('#stTips').innerHTML='<strong>What to try:</strong> '+tips.join(' ');
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  renderSliders(); render();
})();
