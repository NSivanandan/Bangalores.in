(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const PASS={
    metro:'Bengaluru moves on four wheels and two rails. When the Namma Metro train glides above thesignal at Indiranagar, the city briefly breathes easy. Plan your route, keep your UPI ready, and enjoy the ride across the Purple Line.',
    coffee:'Morning in Bengaluru begins with the sound of a steel tumbler and a brisk pour of filter coffee. From Indiranagar lanes to Malleswaram messes, the froth, the aroma and the conversation turn a quick break into a small ritual.',
    tech:'Good morning team, quick standup. Today we are shipping the payments API, reviewing the staging latency alerts, and syncing with the product group across time zones. Please flag blockers before the afternoon review.'
  };
  const f={pass:$('#ttPassage'),dur:$('#ttDur'),input:$('#ttInput')};
  let text='', started=false, endAt=0, timer=null, done=false;
  function renderTarget(typed=''){
    $('#ttTarget').innerHTML=text.split('').map((c,i)=>{
      const cls=i<typed.length?(typed[i]===c?'color:#34D399':'color:#FB7185;background:rgba(251,113,133,.18)'):'color:#94A3B8';
      return `<span style="${cls}">${c===' '?'&nbsp;':c.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span>`;
    }).join('');
  }
  function stop(){ done=true; if(timer){ clearInterval(timer); timer=null; } f.input.disabled=true; update(); }
  function update(){
    const typed=f.input.value, correct=typed.split('').filter((c,i)=>c===text[i]).length;
    const elapsed=started?(done?Number(f.dur.value):Math.min(Number(f.dur.value),(Date.now()-endAt+Number(f.dur.value)*1000)/1000)):0;
    $('#ttChars').textContent=typed.length;
    $('#ttAcc').textContent=(typed.length?Math.round(correct/typed.length*100):100)+'%';
    const wpm=elapsed>1?Math.round((correct/5)/(elapsed/60)):0;
    $('#ttWpm').textContent=wpm;
    const grade=wpm>=70?'Fast &amp; accurate':(wpm>=45?'Strong typing':(wpm>=25?'Getting there':'Keep practicing'));
    $('#ttGrade').textContent=grade;
    const pct=started?clamp((Date.now()-(endAt-Number(f.dur.value)*1000))/(Number(f.dur.value)*1000),0,1)*100:0;
    $('#ttBar').style.width=pct+'%';
    $('#ttTimer').textContent=done?'Finished':started?Math.max(0,Math.ceil((endAt-Date.now())/1000))+'s left':f.dur.value+'s';
    const a=Math.min(wpm/100,1)*2*Math.PI*48;
    $('#ttGauge').innerHTML=`<svg class="bv-chart" viewBox="0 0 300 120" role="img" aria-label="Typing speed gauge"><g transform="translate(150,85)"><circle r="48" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12"/><circle r="48" fill="none" stroke="#34D399" stroke-width="12" stroke-linecap="round" stroke-dasharray="${a.toFixed(1)} ${(2*Math.PI*48).toFixed(1)}" transform="rotate(-90)"/><text y="4" text-anchor="middle" fill="#fff" font-family="Plus Jakarta Sans,sans-serif" font-size="22" font-weight="800">${wpm}</text><text y="22" text-anchor="middle" fill="#94A3B8" font-size="10">WPM</text></g></svg>`;
    if(done) $('#ttNote').innerHTML=`You typed <strong>${correct}</strong> correct characters at <strong>${wpm} WPM</strong> with <strong>${$('#ttAcc').textContent}</strong> accuracy. ${typed.length>=text.length?'You completed the whole passage!':'Try again for a cleaner run.'}`;
  }
  function reset(){
    text=PASS[f.pass.value]; f.input.value=''; f.input.disabled=false; done=false; started=false;
    if(timer) clearInterval(timer); timer=null; endAt=0; renderTarget(''); $('#ttBar').style.width='0%'; $('#ttTimer').textContent=f.dur.value+'s left'; $('#ttNote').textContent='Great for Bengaluru IT applicants and anyone practicing fast, accurate typing.'; update(); f.input.focus();
  }
  f.input.addEventListener('input',()=>{
    if(!started){ started=true; endAt=Date.now()+Number(f.dur.value)*1000; timer=setInterval(()=>{ if(Date.now()>=endAt) stop(); else update(); },200); }
    renderTarget(f.input.value); if(f.input.value.length>=text.length) stop(); else update();
  });
  $('#ttReset').addEventListener('click',reset);
  Object.values(f).forEach(el=>{ if(el!==f.input) el.addEventListener('change',reset); });
  reset();
})();
