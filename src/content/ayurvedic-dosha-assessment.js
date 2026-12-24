(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const QS=[
    ['Body frame','Thin, light or tall','Medium, athletic build','Sturdy, broader frame'],
    ['Skin tendency','Dry, rough','Warm, sensitive or reddish','Thick, smooth, cool'],
    ['Appetite','Irregular, varies daily','Strong, gets irritable if delayed','Steady, slow digestion'],
    ['Energy pattern','Bursts then crashes','Intense, driven','Slow and sustained'],
    ['Sleep','Light, easily disturbed','Moderate, wake up warm','Deep, heavy sleeper'],
    ['Weather preference','Warm and dry','Cool and breezy','Warm, dry, sunny'],
    ['Stress response','Anxious, scattered','Irritable, short-tempered','Withdraws, sluggish'],
    ['Bengaluru monsoon effect','Feels unsettled / bloated','Feels sluggish or heavy','Feels heaviest, congested'],
    ['Activity style','Quick walks, yoga, varied','Intense workouts, competitive','Steady jogging, strength'],
    ['Food preference','Warm, cooked, slightly oily','Cool, fresh, mild','Light, warm, spiced'],
    ['Speech &amp; thinking','Fast, ideas jump around','Sharp, precise, assertive','Calm, deliberate'],
    ['Recovery after a long week','Needs routine and rest','Needs a cool break / time off','Needs movement and light food']
  ];
  const NOTES={
    Vata:'Bengaluru traffic unpredictability and late-night screen time can aggravate Vata. Keep fixed meal and sleep times, prefer warm filter-coffee-free evenings, oil massage (abhyanga) and gentle walks in Cubbon Park.',
    Pitta:'Bengaluru afternoon heat, spicy Udupi meals and high-pressure IT deadlines can heat up Pitta. Favour cooling foods, early lunches, breaks from caffeine and evening walks around Lalbagh when the sun drops.',
    Kapha:'Bengaluru monsoon humidity and long desk hours can increase Kapha. Prioritise brisk morning movement before the traffic builds, lighter evening meals and a dry, warm home environment.'
  };
  const KEY='bv_dosha_v1'; let ans={}; try{ ans=JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ ans={}; }
  function render(){
    $('#doshaQs').innerHTML=QS.map((q,i)=>`<div style="padding-bottom:.8rem;border-bottom:1px solid var(--line)"><div style="font-weight:700;font-size:.88rem;margin-bottom:.55rem">${i+1}. ${q[0]}</div><div class="bv-grid-3">${[1,2,3].map(v=>`<label class="bv-check ${ans[i]===v?'is-done':''}" style="font-size:.8rem"><input type="radio" name="dq${i}" value="${v}" ${ans[i]===v?'checked':''}><span>${q[v]}</span></label>`).join('')}</div></div>`).join('');
    $$('input[name^=dq]').forEach(r=>r.addEventListener('change',()=>{ ans[Number(r.name.slice(2))]=Number(r.value); try{localStorage.setItem(KEY,JSON.stringify(ans));}catch(e){} render(); }));
    const scores=[0,0,0]; Object.entries(ans).forEach(([i,v])=>{ scores[Number(v)-1]++; });
    const answered=Object.keys(ans).length; $('#doshaProgress').textContent=answered+' / '+QS.length+' answered';
    const order=scores.map((s,i)=>[s,['Vata','Pitta','Kapha'][i]]).sort((a,b)=>b[0]-a[0]);
    $('#doshaMain').textContent=answered?order[0][1]:'—'; $('#doshaSub').textContent=answered?order[1][1]:'—';
    const total=scores.reduce((a,b)=>a+b,0)||1, cols=['#0369A1','#C84B1A','#0A7E68'];
    $('#doshaChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 120" role="img" aria-label="Dosha balance">${scores.map((s,i)=>{ const y=12+i*34, w=s/total*330; return `<text x="8" y="${y+14}" fill="#F8FAFC" font-size="11">${['Vata','Pitta','Kapha'][i]}</text><rect x="70" y="${y}" width="330" height="18" rx="5" fill="rgba(255,255,255,.08)"/><rect x="70" y="${y}" width="${Math.max(2,w).toFixed(1)}" height="18" rx="5" fill="${cols[i]}"/><text x="410" y="${y+14}" fill="#94A3B8" font-size="10">${Math.round(s/total*100)}%</text>`; }).join('')}</svg>`;
    $('#doshaAdvice').innerHTML=answered<QS.length
      ? `Answer the remaining <strong>${QS.length-answered}</strong> questions for a complete prakriti snapshot.`
      : `<strong>${order[0][1]}-dominant with ${order[1][1]} influence:</strong> ${NOTES[order[0][1]]}`;
  }
  $('#doshaReset').addEventListener('click',()=>{ ans={}; try{localStorage.removeItem(KEY);}catch(e){} render(); });
  render();
})();
