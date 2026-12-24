(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const f={name:$('#sigName'),role:$('#sigRole'),co:$('#sigCo'),loc:$('#sigLoc'),phone:$('#sigPhone'),email:$('#sigEmail'),web:$('#sigWeb'),color:$('#sigColor'),layout:$('#sigLayout'),tag:$('#sigTag')};
  function html(){
    const c=f.color.value, name=esc(f.name.value), role=esc(f.role.value), co=esc(f.co.value), loc=esc(f.loc.value), phone=esc(f.phone.value), email=esc(f.email.value), web=esc(f.web.value), tag=esc(f.tag.value);
    const contact=[loc?loc+' &nbsp;|&nbsp; ':'',phone?`<a href="tel:${phone.replace(/\s/g,'')}" style="color:#334155;text-decoration:none">${phone}</a> &nbsp;|&nbsp; `: '',email?`<a href="mailto:${email}" style="color:${c};text-decoration:none">${email}</a>`:''].join('');
    const links=[web?`<a href="${web}" style="color:${c};text-decoration:none">${web}</a>`:'',tag?`<span style="color:#64748B">${tag}</span>`:''].filter(Boolean).join(' &nbsp;|&nbsp; ');
    if(f.layout.value==='stack'){
      return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#334155"><tr><td style="border-top:2px solid ${c};padding-top:10px"><strong style="font-size:15px;color:#0B1220">${name}</strong><br><span style="color:${c};font-weight:bold">${role}</span> &middot; ${co}<br><span style="font-size:12px">${contact}</span>${links?'<br><span style="font-size:12px">'+links+'</span>':''}</td></tr></table>`;
    }
    return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#334155"><tr><td style="border-left:3px solid ${c};padding:2px 0 2px 14px"><strong style="font-size:15px;color:#0B1220">${name}</strong><br><span style="color:${c};font-weight:bold">${role}</span> &middot; ${co}<br><span style="font-size:12px">${contact}</span>${links?'<br><span style="font-size:12px">'+links+'</span>':''}</td></tr></table>`;
  }
  function render(){ const h=html(); $('#sigPreview').innerHTML=h; $('#sigCode').textContent=h; }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  $('#sigCopy').addEventListener('click',()=>{ if(navigator.clipboard) navigator.clipboard.writeText(html()).then(()=>{ $('#sigCopy').textContent='Copied HTML!'; setTimeout(()=>$('#sigCopy').textContent='Copy HTML for Gmail / Outlook',1500); }); });
  $('#sigRawToggle').addEventListener('click',()=>{ $('#sigCode').classList.toggle('bv-hide'); $('#sigRawToggle').textContent=$('#sigCode').classList.contains('bv-hide')?'Show code':'Hide code'; });
  render();
})();
