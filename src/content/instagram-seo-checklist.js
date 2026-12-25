(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const groups=[
    ['1. Profile &amp; handle',[
      ['Use a searchable, readable display name','e.g. "Filter Coffee House | Indiranagar" — keyword + locality'],
      ['Keep username short and consistent across platforms','Avoid random numbers that break word-of-mouth'],
      ['Write a keyword-rich bio with Bengaluru landmarks','Mention area, metro station and what you sell'],
      ['Add a link-in-bio to your menu, booking or bangalores.in page','Pair with your <a href="/branded-upi-qr-generator/">branded QR</a> for offline traffic'],
      ['Switch to a Business / Creator account for Insights','Free analytics on reach, saves and profile visits']
    ]],
    ['2. Captions &amp; searchable text',[
      ['Front-load the neighbourhood in the first line','"Indiranagar" / "HSR Layout" / "Whitefield" appears in search'],
      ['Write captions of 2–4 useful sentences','Describe prices, timings, parking and UPI acceptance'],
      ['Use 5–8 specific, mixed-size hashtags','Combine #IndiranagarCafe with #BengaluruFood, not just #viral'],
      ['Add alt text to every image','Accessibility plus contextual search signals'],
      ['Use on-screen text keywords in Reels','Instagram reads spoken and visible words']
    ]],
    ['3. Content &amp; local signals',[
      ['Post 3–5 times a week on a steady schedule','Consistency beats occasional viral spikes'],
      ['Geotag every post with your actual Bengaluru pin','Local tags surface in neighbourhood explore feeds'],
      ['Mix Reels, carousels and stories','Reels for reach, carousels for saves, stories for regulars'],
      ['Show real faces, storefront and landmarks','Authentic local imagery outperforms stock photos'],
      ['Create 2–3 save-worthy guides','"5 rainy-day cafes in Indiranagar" earns saves and shares']
    ]],
    ['4. Community &amp; conversion',[
      ['Reply to comments and DMs within 24 hours','Fast replies build local trust'],
      ['Collaborate with 2 nearby complementary businesses','Cafe + bookstore, salon + coffee bar'],
      ['Ask customers to tag you and reshare UGC','Local word-of-mouth compounds quickly'],
      ['Review Insights weekly: saves, shares, profile visits','Saves signal high local intent'],
      ['Keep NAP (name, address, phone) consistent with Google','Match your <a href="/google-business-profile-checklist/">Google Business Profile</a>']
    ]]
  ];
  const KEY='bv_ig_seo_v1'; let state={}; try{ state=JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ state={}; }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(state)); }catch(e){} }
  function render(){
    let total=0,done=0;
    $('#igGroups').innerHTML=groups.map((g,gi)=>{
      const items=g[1].map((it,ii)=>{ const id=gi+'-'+ii,on=!!state[id]; total++; if(on)done++; return `<label class="bv-check ${on?'is-done':''}"><input type="checkbox" data-id="${id}" ${on?'checked':''}><span><strong>${it[0]}</strong><br><span class="bv-muted">${it[1]}</span></span></label>`; }).join('');
      const gd=g[1].filter((_,ii)=>state[gi+'-'+ii]).length;
      return `<div><div class="bv-card-h" style="margin-bottom:.75rem;padding-bottom:.6rem"><h2 style="font-size:.98rem">${g[0]}</h2><span class="bv-kicker">${gd}/${g[1].length}</span></div><div class="bv-stack" style="gap:.5rem">${items}</div></div>`;
    }).join('');
    const pct=total?Math.round(done/total*100):0;
    $('#igPct').textContent=pct+'% complete'; $('#igDone').textContent=done+' / '+total; $('#igLeft').textContent=total-done; $('#igBar').style.width=pct+'%';
    $$('#igGroups input[type=checkbox]').forEach(cb=>cb.addEventListener('change',()=>{ state[cb.dataset.id]=cb.checked; save(); render(); }));
  }
  $('#igReset').addEventListener('click',()=>{ state={}; save(); render(); });
  $('#igPrint').addEventListener('click',()=>window.print());
  render();
})();
