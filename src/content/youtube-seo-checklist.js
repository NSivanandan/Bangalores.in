(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const groups=[
    ['1. Topic &amp; keyword research',[
      ['Pick one Bengaluru-specific search intent','e.g. "best filter coffee in Indiranagar" or "Namma Metro Purple Line route"'],
      ['Check YouTube autocomplete &amp; Google "near me" suggestions','Mine real phrases locals type, not generic title guesses'],
      ['Study 3 competing local videos','Note their titles, thumbnails, length and missing angles'],
      ['Choose a searchable title before filming','Write the working title in your script to frame the story']
    ]],
    ['2. Title, thumbnail &amp; packaging',[
      ['Front-load the neighbourhood or landmark in the title','Indiranagar, HSR Layout, Whitefield, Koramangala, Cubbon Park'],
      ['Keep title under 60 characters','Avoid clickbait that mismatches the video'],
      ['Design a high-contrast 1280&times;720 thumbnail','Face + one clear local landmark + max 3 words'],
      ['Add a 2–3 sentence description with local keywords','Include the exact area, date/season and a useful summary'],
      ['Add chapter timestamps','Helps viewers jump to the cafe, price or route section']
    ]],
    ['3. Content &amp; retention',[
      ['Hook in the first 5 seconds','Show the Bengaluru location or the payoff immediately'],
      ['Mention the area name aloud in the first 30 seconds','Speech is indexed by YouTube'],
      ['Add accurate Hindi/Kannada/English subtitles','Many Bengaluru viewers watch muted on commutes'],
      ['Include prices, timings and UPI/parking details','Practical specifics make local videos re-watchable'],
      ['End with one clear next action','Subscribe, view the pinned map link, or watch the nearby area guide']
    ]],
    ['4. Distribution &amp; measurement',[
      ['Pin a comment with the neighbourhood map link','Add a link to the matching bangalores.in guide'],
      ['Share to Bengaluru WhatsApp / Reddit / local groups','Only where relevant — avoid spam'],
      ['Embed the video in the corresponding blog post','Connect your YouTube channel to your site'],
      ['Review CTR, average view duration &amp; search traffic after 14 days','Double down on the local topics that actually rank']
    ]]
  ];
  const KEY='bv_yt_seo_v1'; let state={}; try{ state=JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ state={}; }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(state)); }catch(e){} }
  function render(){
    let total=0,done=0;
    $('#ytGroups').innerHTML=groups.map((g,gi)=>{
      const items=g[1].map((it,ii)=>{ const id=gi+'-'+ii,on=!!state[id]; total++; if(on)done++; return `<label class="bv-check ${on?'is-done':''}"><input type="checkbox" data-id="${id}" ${on?'checked':''}><span><strong>${it[0]}</strong><br><span class="bv-muted">${it[1]}</span></span></label>`; }).join('');
      const gd=g[1].filter((_,ii)=>state[gi+'-'+ii]).length;
      return `<div><div class="bv-card-h" style="margin-bottom:.75rem;padding-bottom:.6rem"><h2 style="font-size:.98rem">${g[0]}</h2><span class="bv-kicker">${gd}/${g[1].length}</span></div><div class="bv-stack" style="gap:.5rem">${items}</div></div>`;
    }).join('');
    const pct=total?Math.round(done/total*100):0;
    $('#ytPct').textContent=pct+'% complete'; $('#ytDone').textContent=done+' / '+total; $('#ytLeft').textContent=total-done; $('#ytBar').style.width=pct+'%';
    $$('#ytGroups input[type=checkbox]').forEach(cb=>cb.addEventListener('change',()=>{ state[cb.dataset.id]=cb.checked; save(); render(); }));
  }
  $('#ytReset').addEventListener('click',()=>{ state={}; save(); render(); });
  $('#ytPrint').addEventListener('click',()=>window.print());
  render();
})();
