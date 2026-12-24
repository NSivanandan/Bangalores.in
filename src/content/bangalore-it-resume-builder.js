(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const f={name:$('#cvName'),role:$('#cvRole'),email:$('#cvEmail'),phone:$('#cvPhone'),loc:$('#cvLoc'),link:$('#cvLink'),summary:$('#cvSummary'),skills:$('#cvSkills'),edu:$('#cvEdu'),cert:$('#cvCert')};
  let exp=[{company:'Bengaluru Product Labs',title:'Senior Backend Engineer',period:'2022 – Present',bullets:'Led migration of 40+ microservices to AWS EKS, cutting p99 latency by 35%.\nMentored 4 engineers; owned CI/CD and on-call reliability for 2M daily requests.'},{company:'Indiranagar FinTech Startup',title:'Software Engineer',period:'2019 – 2022',bullets:'Built UPI settlement APIs in Java/Spring Boot serving 1.5L monthly transactions.\nReduced PostgreSQL query time by 60% through indexing and partitioning.'}];
  function renderExp(){
    $('#cvExp').innerHTML=exp.map((e,i)=>`<div class="bv-card" style="box-shadow:none;background:var(--bg-surface-2);padding:1rem"><div class="bv-grid-2" style="margin-bottom:.6rem"><div class="bv-field"><label>Company</label><input class="bv-input cv-ec" data-i="${i}" value="${esc(e.company)}"></div><div class="bv-field"><label>Title</label><input class="bv-input cv-et" data-i="${i}" value="${esc(e.title)}"></div></div><div class="bv-field" style="margin-bottom:.6rem"><label>Period</label><input class="bv-input cv-ep" data-i="${i}" value="${esc(e.period)}"></div><div class="bv-field"><label>Achievements (one per line)</label><textarea class="bv-textarea cv-eb" data-i="${i}" rows="3">${esc(e.bullets)}</textarea></div>${exp.length>1?'<div class="bv-btn-row" style="margin-top:.5rem"><button type="button" class="bv-btn cv-ed" data-i="${i}">Remove role</button></div>':''}</div>`).join('');
    $$('.cv-ec,.cv-et,.cv-ep,.cv-eb').forEach(el=>el.addEventListener('input',()=>{ const k={ 'cv-ec':'company','cv-et':'title','cv-ep':'period','cv-eb':'bullets' }[el.className.split(' ').find(c=>c.startsWith('cv-e')&&c.length===5)]; exp[Number(el.dataset.i)][k]=el.value; renderPreview(); }));
    $$('.cv-ed').forEach(b=>b.addEventListener('click',()=>{ exp.splice(Number(b.dataset.i),1); renderExp(); }));
    renderPreview();
  }
  function resumePlain(){
    const contact=[f.loc.value,f.phone.value,f.email.value,f.link.value].filter(Boolean).join(' | ');
    const skills=f.skills.value.split(',').map(s=>s.trim()).filter(Boolean).join(' • ');
    const lines=[f.name.value.toUpperCase(),f.role.value,contact,'','SUMMARY',f.summary.value,'','SKILLS',skills,'','EXPERIENCE'];
    exp.forEach(e=>{ lines.push(e.title+' — '+e.company+' ('+e.period+')'); e.bullets.split('\n').filter(Boolean).forEach(b=>lines.push('• '+b)); });
    lines.push('','EDUCATION',f.edu.value); if(f.cert.value.trim()) lines.push('','CERTIFICATIONS',f.cert.value);
    return lines.join('\n');
  }
  function renderPreview(){
    const skills=f.skills.value.split(',').map(s=>s.trim()).filter(Boolean).map(s=>`<span class="bv-tag" style="margin:0 .3rem .3rem 0">${esc(s)}</span>`).join('');
    const expHtml=exp.map(e=>`<div class="bv-r-item"><strong>${esc(e.title)}</strong> &middot; ${esc(e.company)} <span class="bv-muted">(${esc(e.period)})</span><ul style="margin:.35rem 0 0 1.1rem">${e.bullets.split('\n').filter(Boolean).map(b=>`<li>${esc(b)}</li>`).join('')}</ul></div>`).join('');
    $('#cvPreview').innerHTML=`<h3>${esc(f.name.value)}</h3><div class="bv-r-role">${esc(f.role.value)}</div><div class="bv-r-contact">${[f.loc.value,f.phone.value,f.email.value,f.link.value].filter(Boolean).map(esc).join(' &middot; ')}</div><div class="bv-r-sec">Summary</div><p>${esc(f.summary.value)}</p><div class="bv-r-sec">Skills</div><div style="margin-top:.5rem">${skills}</div><div class="bv-r-sec">Experience</div>${expHtml}<div class="bv-r-sec">Education</div><div class="bv-r-item">${esc(f.edu.value)}</div>${f.cert.value.trim()?`<div class="bv-r-sec">Certifications</div><div class="bv-r-item">${esc(f.cert.value)}</div>`:''}`;
  }
  $$('#cvSkillPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const cur=f.skills.value.split(',').map(s=>s.trim()).filter(Boolean); const add=b.dataset.s.split('/').map(s=>s.trim()); add.forEach(s=>{ if(!cur.some(x=>x.toLowerCase()===s.toLowerCase())) cur.push(s); }); f.skills.value=cur.join(', '); renderPreview(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',renderPreview));
  $('#cvAddExp').addEventListener('click',()=>{ exp.push({company:'',title:'',period:'',bullets:''}); renderExp(); });
  $('#cvPrint').addEventListener('click',()=>window.print());
  $('#cvCopy').addEventListener('click',()=>{ if(navigator.clipboard) navigator.clipboard.writeText(resumePlain()).then(()=>{ $('#cvCopy').textContent='Copied!'; setTimeout(()=>$('#cvCopy').textContent='Copy plain text',1500); }); });
  renderExp();
})();
