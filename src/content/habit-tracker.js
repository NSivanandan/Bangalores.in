(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const KEY='bv_habit_v1', DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  let habits=[{name:'Morning walk / movement',days:[1,1,0,1,0,0,0]},{name:'7.5 hours sleep',days:[1,0,1,1,0,0,0]},{name:'2 litres of water',days:[1,1,1,0,0,0,0]},{name:'Screen-free wind-down',days:[0,1,0,0,0,0,0]}];
  try{ const s=localStorage.getItem(KEY); if(s) habits=JSON.parse(s); }catch(e){}
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(habits)); }catch(e){} }
  function render(){
    let total=habits.length*7, done=0;
    $('#htGrid').innerHTML=habits.length?`<div style="overflow-x:auto"><table class="bv-table" style="min-width:420px"><thead><tr><th>Habit</th>${DAYS.map(d=>`<th style="text-align:center">${d}</th>`).join('')}<th>Week</th></tr></thead><tbody>${habits.map((h,i)=>{
      const n=h.days.filter(Boolean).length; done+=n;
      return `<tr><td style="white-space:normal">${String(h.name).replace(/</g,'&lt;')} <button type="button" class="bv-btn ht-del" data-i="${i}" style="min-width:24px;min-height:24px;padding:.15rem .4rem;font-size:.7rem;margin-left:.3rem" title="Remove">&times;</button></td>${h.days.map((v,d)=>`<td style="text-align:center"><button type="button" class="bv-btn ht-cell" data-i="${i}" data-d="${d}" style="width:26px;height:26px;padding:0;border-radius:7px;background:${v?'#0A7E68':'rgba(255,255,255,.06)'};border-color:${v?'#0A7E68':'rgba(255,255,255,.14)'}">${v?'&#10003;':''}</button></td>`).join('')}<td>${n}/7</td></tr>`;
    }).join('')}</tbody></table></div>`:'<p class="bv-muted">Add your first habit above.</p>';
    const pct=total?Math.round(done/total*100):0;
    $('#htPct').textContent=pct+'% this week'; $('#htBar').style.width=pct+'%'; $('#htStreak').textContent=done+' checks';
    $('#htNote').innerHTML=pct>=70?`<strong>${pct}% consistency!</strong> Keep the streak gentle — one missed day is not a reset.`:`You have <strong>${done}</strong> of <strong>${total}</strong> checks this week. Pick one tiny habit to anchor your Bengaluru routine first.`;
    $$('.ht-cell').forEach(b=>b.addEventListener('click',()=>{ const h=habits[Number(b.dataset.i)], d=Number(b.dataset.d); if(!h) return; h.days[d]=h.days[d]?0:1; save(); render(); }));
    $$('.ht-del').forEach(b=>b.addEventListener('click',()=>{ const i=Number(b.dataset.i); if(!habits[i]) return; habits.splice(i,1); save(); render(); }));
  }
  function add(name){ name=(name||'').trim(); if(!name) return; if(habits.some(h=>h.name.toLowerCase()===name.toLowerCase())) return; habits.push({name,days:[0,0,0,0,0,0,0]}); save(); render(); }
  $('#htAdd').addEventListener('click',()=>{ add($('#htNew').value); $('#htNew').value=''; });
  $('#htNew').addEventListener('keydown',e=>{ if(e.key==='Enter'){ add(e.target.value); e.target.value=''; } });
  $$('#htPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>add(b.dataset.h)));
  $('#htReset').addEventListener('click',()=>{ habits.forEach(h=>h.days=[0,0,0,0,0,0,0]); save(); render(); });
  $('#htPrint').addEventListener('click',()=>window.print());
  render();
})();
