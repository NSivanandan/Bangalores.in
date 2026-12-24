(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const groups=[
    ['1. Foundational setup',[
      ['Claim and verify your Google Business Profile','Use the exact Bengaluru pin; verify via video or postcard'],
      ['Use your real shop name (no keyword stuffing)','e.g. "Filter Coffee House - Indiranagar", not "Best Coffee Bengaluru"'],
      ['Set the correct primary + secondary categories','Categories drive which local searches you appear in'],
      ['Add complete address with landmark','Include area, pin code and a landmark locals recognise'],
      ['Add local phone number and website / UPI link','Link to your <a href="/branded-upi-qr-generator/">branded QR</a> or booking page'],
      ['Set accurate Bengaluru business hours','Update festive/holiday hours and late-night hours']
    ]],
    ['2. Photos &amp; media',[
      ['Upload a clean logo and storefront cover photo','Cover photo should show your actual Bengaluru facade'],
      ['Add 10+ real interior, product and team photos','Geo-tagged, well-lit photos improve map-pack clicks'],
      ['Add a short 20-30 second walkthrough video','Show the neighbourhood, parking and ambience'],
      ['Update photos every month','Fresh media signals an active business']
    ]],
    ['3. Reviews &amp; Q&amp;A',[
      ['Ask happy customers for a Google review','Share your review link via QR on the counter/bill'],
      ['Reply to every review within 48 hours','Thank regulars; respond calmly to complaints'],
      ['Seed 5-8 common Q&amp;As','Parking, UPI, parking valet, delivery areas, best time to visit'],
      ['Use real local keywords in replies','Mention Indiranagar, HSR Layout, Whitefield naturally']
    ]],
    ['4. Local content &amp; posts',[
      ['Publish a weekly Google Post','Offers, new menu items, monsoon specials, events'],
      ['Add products or services with INR pricing','Prices help Bengaluru buyers shortlist you'],
      ['Link posts to a page on your website','Drive map traffic to your blog/booking page'],
      ['Add attributes (UPI, Wi-Fi, wheelchair, outdoor seating)','Attributes appear as filters in Google Maps']
    ]],
    ['5. Tracking &amp; continuous improvement',[
      ['Check Insights monthly: calls, directions, website clicks','Directions matter most for Bengaluru footfall'],
      ['Track "near me" and neighbourhood keyword rankings','Compare against 3 local competitors'],
      ['Keep NAP identical across website, Justdial and social','Name, Address, Phone consistency builds trust'],
      ['Add local business FAQ schema to your site','Use the <a href="/faq-schema-generator/">FAQ Schema Generator</a>']
    ]]
  ];
  const KEY='bv_gmb_checklist_v1';
  let state={}; try{ state=JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ state={}; }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(state)); }catch(e){} }
  function render(){
    let total=0,done=0;
    $('#gmbGroups').innerHTML=groups.map((g,gi)=>{
      const items=g[1].map((it,ii)=>{
        const id=gi+'-'+ii, on=!!state[id]; total++; if(on) done++;
        return `<label class="bv-check ${on?'is-done':''}"><input type="checkbox" data-id="${id}" ${on?'checked':''}><span><strong>${it[0]}</strong><br><span class="bv-muted">${it[1]}</span></span></label>`;
      }).join('');
      const gDone=g[1].filter((_,ii)=>state[gi+'-'+ii]).length;
      return `<div><div class="bv-card-h" style="margin-bottom:.75rem;padding-bottom:.6rem"><h2 style="font-size:.98rem">${g[0]}</h2><span class="bv-kicker">${gDone}/${g[1].length}</span></div><div class="bv-stack" style="gap:.5rem">${items}</div></div>`;
    }).join('');
    const pct=total?Math.round(done/total*100):0;
    $('#gmbPct').textContent=pct+'% complete'; $('#gmbDone').textContent=done+' / '+total; $('#gmbLeft').textContent=total-done;
    $('#gmbBar').style.width=pct+'%';
    $$('#gmbGroups input[type=checkbox]').forEach(cb=>cb.addEventListener('change',()=>{ state[cb.dataset.id]=cb.checked; save(); render(); }));
  }
  $('#gmbReset').addEventListener('click',()=>{ state={}; save(); render(); });
  $('#gmbPrint').addEventListener('click',()=>window.print());
  render();
})();
