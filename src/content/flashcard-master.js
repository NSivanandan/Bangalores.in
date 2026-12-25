(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const DECKS={
    blr:[['Which Namma Metro line serves Indiranagar?','Purple Line (Baiyappanahalli – Mysuru Road / Whitefield extension)'],['What is Bengaluru\'s approximate elevation?','About 920 metres above sea level'],['Which lake is near Manyata Tech Park?','Nagawara Lake / Kacharahalli area lakes'],['What does BBMP stand for?','Bruhat Bengaluru Mahanagara Palike'],['Which park is known as the lungs of central Bengaluru?','Cubbon Park'],['Which hill is a popular sunrise escape north of Bengaluru?','Nandi Hills'],['What is the local name for Bengaluru\'s iconic filter coffee steel cup set?','Dabara set (tumbler + dabara)']],
    tech:[['What is the time complexity of binary search?','O(log n)'],['What does ACID stand for in databases?','Atomicity, Consistency, Isolation, Durability'],['What is the difference between a process and a thread?','A process has its own memory space; threads share memory within a process'],['What is idempotency in REST APIs?','Repeating the same request produces the same state as a single call'],['What does Kubernetes primarily manage?','Containerised application deployment, scaling and orchestration'],['What is a deadlock?','Two or more tasks waiting indefinitely on resources held by each other']],
    gst:[['What are the main GST components?','CGST, SGST (intra-state) and IGST (inter-state)'],['What is the standard GST rate for most services?','18%'],['Is GST applicable to exports from India?','Exports are zero-rated under GST (with documentation)'],['What is a GSTIN?','A 15-digit Goods and Services Tax Identification Number'],['What is TDS?','Tax Deducted at Source, deducted before payment to a payee'],['What is CIBIL primarily used for?','Assessing creditworthiness of individuals and businesses']]
  };
  let cards=[], idx=0, flipped=false;
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function load(key){ cards=DECKS[key].map(x=>[...x]); idx=0; flipped=false; render(); }
  function render(){
    if(!cards.length){ $('#fcCard').textContent='Add a card to begin'; $('#fcPos').textContent='0 / 0'; $('#fcCount').textContent='0 cards'; $('#fcBar').style.width='0%'; $('#fcList').innerHTML=''; return; }
    const c=cards[idx]; $('#fcCard').innerHTML=`<div><div class="bv-kicker" style="margin-bottom:.7rem">${flipped?'ANSWER':'QUESTION'}</div>${esc(flipped?c[1]:c[0])}</div>`;
    $('#fcPos').textContent=(idx+1)+' / '+cards.length; $('#fcCount').textContent=cards.length+' cards'; $('#fcBar').style.width=((idx+1)/cards.length*100).toFixed(1)+'%';
    $('#fcList').innerHTML=cards.map((x,i)=>`<div style="font-size:.8rem;padding:.4rem .55rem;border-radius:8px;background:${i===idx?'rgba(10,126,104,.25)':'rgba(255,255,255,.04)'};color:#E2E8F0"><strong>${i+1}.</strong> ${esc(x[0])}</div>`).join('');
  }
  const flip=()=>{ flipped=!flipped; render(); };
  $('#fcFlip').addEventListener('click',flip); $('#fcCard').addEventListener('click',flip);
  $('#fcNext').addEventListener('click',()=>{ flipped=false; idx=(idx+1)%cards.length; render(); });
  $('#fcPrev').addEventListener('click',()=>{ flipped=false; idx=(idx-1+cards.length)%cards.length; render(); });
  $('#fcShuffle').addEventListener('click',()=>{ for(let i=cards.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [cards[i],cards[j]]=[cards[j],cards[i]]; } idx=0; flipped=false; render(); });
  $('#fcAdd').addEventListener('click',()=>{ const q=$('#fcQ').value.trim(), a=$('#fcA').value.trim(); if(!q||!a) return; cards.push([q,a]); $('#fcQ').value=''; $('#fcA').value=''; idx=cards.length-1; flipped=false; render(); });
  $$('#fcDecks .bv-chip').forEach(b=>b.addEventListener('click',()=>{ $$('#fcDecks .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); load(b.dataset.d); }));
  load('blr');
})();
