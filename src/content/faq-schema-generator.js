(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const templates={
    area:[['Is Indiranagar a good place to live in Bengaluru?','Indiranagar is one of the most walkable Bengaluru neighbourhoods, with metro access, cafes, restaurants and established residential streets. It suits professionals who want a short commute to ORR, Domlur and Koramangala, though rents are higher than outer areas.'],['How is the metro connectivity in Indiranagar?','Indiranagar sits on the Purple Line of Namma Metro, connecting directly to MG Road, Majestic, Whitefield and KR Puram, with bus and auto-rickshaw feeders for nearby layouts.']],
    tax:[['How is BBMP property tax calculated in Bengaluru?','BBMP calculates annual property tax using the assessed annual rental value of the property, multiplied by the applicable tax rate and any rebates. Factors include built-up area, zone, age of the building and whether the property is owner-occupied.'],['Where can I pay Bengaluru BBMP property tax?','You can pay online through the BBMP eAasthi portal or at designated BBMP offices and citizen service centres. Keep the acknowledgement receipt for your records.']],
    blank:[['','']]
  };
  let rows=JSON.parse(JSON.stringify(templates.area));
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  function renderRows(){
    $('#faqRows').innerHTML=rows.map((r,i)=>`<div class="bv-card" style="box-shadow:none;background:var(--bg-surface-2);padding:1rem"><div class="bv-field" style="margin-bottom:.7rem"><label>Question ${i+1}</label><input class="bv-input faq-q" data-i="${i}" type="text" placeholder="e.g. What is the rent in Koramangala?" value="${esc(r[0])}"></div><div class="bv-field"><label>Answer ${i+1}</label><textarea class="bv-textarea faq-a" data-i="${i}" rows="3" placeholder="Write a clear, self-contained answer">${esc(r[1])}</textarea></div>${rows.length>1?'<div class="bv-btn-row" style="margin-top:.6rem"><button type="button" class="bv-btn faq-del" data-i="${i}">Remove</button></div>':''}</div>`).join('');
    $$('.faq-q,.faq-a').forEach(el=>el.addEventListener('input',()=>{ rows[Number(el.dataset.i)][el.classList.contains('faq-q')?0:1]=el.value; renderCode(); }));
    $$('.faq-del').forEach(b=>b.addEventListener('click',()=>{ rows.splice(Number(b.dataset.i),1); renderRows(); }));
    renderCode();
  }
  function build(){
    const valid=rows.filter(r=>r[0].trim()&&r[1].trim());
    return {'@context':'https://schema.org','@type':'FAQPage',mainEntity:valid.map(r=>({'@type':'Question',name:r[0].trim(),acceptedAnswer:{'@type':'Answer',text:r[1].trim()}}))};
  }
  function renderCode(){
    const data=build(), json=JSON.stringify(data,null,2);
    $('#faqCode').textContent='<script type="application/ld+json">\n'+json+'\n<\/script>';
    $('#faqCount').textContent=data.mainEntity.length+' question'+(data.mainEntity.length===1?'':'s');
    const warn=[]; if(data.mainEntity.length<2) warn.push('Add at least 2 complete Q&A pairs.');
    if(data.mainEntity.some(q=>q.acceptedAnswer.text.length<40)) warn.push('Some answers are short - aim for 40+ characters.');
    $('#faqCheck').innerHTML=warn.length?'<strong>Checklist:</strong> '+warn.join(' '):'Looks good: paste into the page that displays these exact questions and answers.';
  }
  $$('#faqPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ rows=JSON.parse(JSON.stringify(templates[b.dataset.p])); $$('#faqPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); renderRows(); }));
  $('#faqAdd').addEventListener('click',()=>{ rows.push(['','']); renderRows(); });
  $('#faqCopy').addEventListener('click',()=>{ const t=JSON.stringify(build(),null,2); if(navigator.clipboard) navigator.clipboard.writeText(t).then(()=>{ $('#faqCopy').textContent='Copied JSON-LD!'; setTimeout(()=>$('#faqCopy').textContent='Copy JSON-LD',1600); }); });
  $('#faqDownload').addEventListener('click',()=>{ const b=new Blob([JSON.stringify(build(),null,2)],{type:'application/json'}), a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='faq-schema.json'; a.click(); });
  renderRows();
})();
