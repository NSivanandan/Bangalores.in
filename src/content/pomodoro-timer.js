(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={focus:$('#pmFocus'),brk:$('#pmBreak'),task:$('#pmTask')};
  let mode='focus', left=25*60, total=25*60, running=false, tick=null, rounds=0, mins=0;
  function ring(){
    const C=2*Math.PI*70, done=1-left/total, a=C*done;
    $('#pmRing').innerHTML=`<svg viewBox="0 0 210 210" style="width:200px;max-width:100%" role="img" aria-label="Pomodoro timer"><circle cx="105" cy="105" r="70" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="14"/><circle cx="105" cy="105" r="70" fill="none" stroke="${mode==='focus'?'#34D399':'#F59E0B'}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${a.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 105 105)"/><text x="105" y="108" text-anchor="middle" fill="#fff" font-family="JetBrains Mono,monospace" font-size="34" font-weight="800">${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}</text><text x="105" y="132" text-anchor="middle" fill="#94A3B8" font-size="11">${mode==='focus'?'FOCUS':'BREAK'}</text></svg>`;
  }
  function chime(){ try{ const A=new (window.AudioContext||window.webkitAudioContext)(); const o=A.createOscillator(), g=A.createGain(); o.frequency.value=660; g.gain.setValueAtTime(.08,A.currentTime); g.gain.exponentialRampToValueAtTime(.001,A.currentTime+.5); o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime+.5); }catch(e){} }
  function paint(){ ring(); $('#pmBar').style.width=((1-left/total)*100).toFixed(1)+'%'; $('#pmPhase').textContent=running?(mode==='focus'?'Focusing':'On break'):(mode==='focus'?'Ready':'Break ready'); $('#pmRound').textContent='Round '+(rounds+1); $('#pmDone').textContent=rounds; $('#pmMins').textContent=mins; }
  function stop(){ running=false; if(tick){ clearInterval(tick); tick=null; } }
  function setMode(m){ stop(); mode=m; total=Math.round((Number(f[m==='focus'?'focus':'brk'].value)||25)*60); left=total; paint(); }
  function start(){
    if(!running){ if(left<=0) setMode(mode); running=true; tick=setInterval(()=>{ left--; if(left<=0){ stop(); chime(); if(mode==='focus'){ rounds++; mins+=Math.round(total/60); $('#pmTip').innerHTML=`<strong>Round ${rounds} done!</strong> Step away from the screen, sip water, and take a ${f.brk.value}-minute break.`; setMode('break'); } else { $('#pmTip').innerHTML='<strong>Break over.</strong> Ready for the next focus round — silence notifications and pick up where you left off.'; setMode('focus'); } paint(); return; } paint(); },1000); }
    paint();
  }
  const pp={classic:[25,5],deep:[50,10],commute:[15,3]};
  $$('#pmPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=pp[b.dataset.p]; $$('#pmPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); f.focus.value=p[0]; f.brk.value=p[1]; setMode('focus'); }));
  f.focus.addEventListener('input',()=>{ if(mode==='focus'&&!running) setMode('focus'); });
  f.brk.addEventListener('input',()=>{ if(mode==='break'&&!running) setMode('break'); });
  $('#pmStart').addEventListener('click',start);
  $('#pmPause').addEventListener('click',stop);
  $('#pmReset').addEventListener('click',()=>{ stop(); setMode('focus'); });
  paint();
})();
