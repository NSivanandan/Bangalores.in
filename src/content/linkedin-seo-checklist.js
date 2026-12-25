(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const groups=[
    ['1. Searchable headline &amp; profile',[
      ['Write a headline with role + domain + Bengaluru','e.g. "Backend Engineer | Distributed Systems | Bengaluru"'],
      ['Include target keywords naturally in your About section','Skills, domains, tools and the problems you solve'],
      ['Use a clean headshot and a relevant banner','Banner can mention your specialisation or city'],
      ['Customise your LinkedIn URL','linkedin.com/in/firstname-lastname'],
      ['Add a featured section with a resume, project or article','Link to your <a href="/bangalore-it-resume-builder/">Bengaluru IT resume</a> or portfolio']
    ]],
    ['2. Experience &amp; skills',[
      ['Add measurable outcomes to each role','"Cut p99 latency 35% for 2M daily requests" beats "responsible for APIs"'],
      ['List 10–15 relevant skills in priority order','Top 3 skills drive most recruiter search matches'],
      ['Add Bengaluru-relevant locations and companies accurately','Helps local recruiters filter candidates'],
      ['Request 2–3 specific recommendations from peers','Mention a concrete project or strength'],
      ['Keep dates, titles and education current','Gaps and vague titles reduce search confidence']
    ]],
    ['3. Content &amp; engagement',[
      ['Post 1–2 practical insights a week','Share lessons from Bengaluru tech, hiring or product work'],
      ['Lead posts with a clear, searchable first line','First 2 lines decide whether people expand'],
      ['Comment thoughtfully on 3 local industry posts','Visible expertise without broadcasting'],
      ['Use 3–5 relevant hashtags, not 20','e.g. #BengaluruTech #SoftwareEngineering #Hiring'],
      ['Write 1 long-form article or case study a quarter','Gives recruiters a deeper proof of work']
    ]],
    ['4. Networking &amp; opportunities',[
      ['Follow Bengaluru tech communities, founders and recruiters','Engage consistently before messaging'],
      ['Send personalised connection notes','Reference a shared group, talk or project'],
      ['Turn on Open to Work discreetly if job hunting','Recruiter-only visibility keeps it low-key'],
      ['Check profile views and search appearances monthly','Adjust keywords if the wrong roles find you'],
      ['Align your <a href="/email-signature-designer/">email signature</a> and resume','Consistent personal brand across channels']
    ]]
  ];
  const KEY='bv_li_seo_v1'; let state={}; try{ state=JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ state={}; }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(state)); }catch(e){} }
  function render(){
    let total=0,done=0;
    $('#liGroups').innerHTML=groups.map((g,gi)=>{
      const items=g[1].map((it,ii)=>{ const id=gi+'-'+ii,on=!!state[id]; total++; if(on)done++; return `<label class="bv-check ${on?'is-done':''}"><input type="checkbox" data-id="${id}" ${on?'checked':''}><span><strong>${it[0]}</strong><br><span class="bv-muted">${it[1]}</span></span></label>`; }).join('');
      const gd=g[1].filter((_,ii)=>state[gi+'-'+ii]).length;
      return `<div><div class="bv-card-h" style="margin-bottom:.75rem;padding-bottom:.6rem"><h2 style="font-size:.98rem">${g[0]}</h2><span class="bv-kicker">${gd}/${g[1].length}</span></div><div class="bv-stack" style="gap:.5rem">${items}</div></div>`;
    }).join('');
    const pct=total?Math.round(done/total*100):0;
    $('#liPct').textContent=pct+'% complete'; $('#liDone').textContent=done+' / '+total; $('#liLeft').textContent=total-done; $('#liBar').style.width=pct+'%';
    $$('#liGroups input[type=checkbox]').forEach(cb=>cb.addEventListener('change',()=>{ state[cb.dataset.id]=cb.checked; save(); render(); }));
  }
  $('#liReset').addEventListener('click',()=>{ state={}; save(); render(); });
  $('#liPrint').addEventListener('click',()=>window.print());
  render();
})();
