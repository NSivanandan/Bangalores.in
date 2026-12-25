(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={src:$('#mdIn')};
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function inline(s){
    let t=esc(s);
    t=t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,'<img src="$2" alt="$1" style="max-width:100%;border-radius:10px">');
    t=t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,'<a href="$2">$1</a>');
    t=t.replace(/`([^`]+)`/g,'<code style="font-family:var(--f-mono);background:var(--bg-stage);padding:.1rem .3rem;border-radius:4px">$1</code>');
    t=t.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
    return t;
  }
  function convert(src){
    const lines=src.replace(/\r\n/g,'\n').split('\n'), out=[]; let list=null, code=false;
    const closeList=()=>{ if(list){ out.push('</'+list+'>'); list=null; } };
    for(const raw of lines){
      if(/^```/.test(raw.trim())){ closeList(); code=!code; out.push(code?'<pre><code>':'</code></pre>'); continue; }
      if(code){ out.push(esc(raw)); continue; }
      if(!raw.trim()){ closeList(); continue; }
      const h=raw.match(/^(#{1,6})\s+(.*)$/);
      if(h){ closeList(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); continue; }
      if(/^---+$/.test(raw.trim())){ closeList(); out.push('<hr>'); continue; }
      const bq=raw.match(/^>\s?(.*)$/);
      if(bq){ closeList(); out.push(`<blockquote>${inline(bq[1])}</blockquote>`); continue; }
      const ul=raw.match(/^[-*+]\s+(.*)$/);
      if(ul){ if(list!=='ul'){ closeList(); out.push('<ul>'); list='ul'; } out.push(`<li>${inline(ul[1])}</li>`); continue; }
      const ol=raw.match(/^\d+\.\s+(.*)$/);
      if(ol){ if(list!=='ol'){ closeList(); out.push('<ol>'); list='ol'; } out.push(`<li>${inline(ol[1])}</li>`); continue; }
      closeList(); out.push(`<p>${inline(raw)}</p>`);
    }
    closeList(); if(code) out.push('</code></pre>');
    return out.join('\n');
  }
  const samples={
    guide:'# A Weekend in Indiranagar\n\nIndiranagar is one of **Bengaluru\'s** most walkable neighbourhoods, with *filter coffee*, metro access and lively 100 Feet Road.\n\n## Quick stops\n\n- **Morning:** filter coffee near CMH Road\n- **Afternoon:** boutiques on 12th Main\n- **Evening:** live music off 100 Feet Road\n\n> Tip: Take the **Purple Line** and skip the parking hunt.\n\n[Explore more Bengaluru guides](https://bangalores.in/)',
    faq:'## Bengaluru BBMP Property Tax FAQ\n\n### How is property tax calculated?\n\nBBMP uses the **annual rental value** of the property, adjusted for zone, age and built-up area.\n\n### Where can I pay?\n\n1. Visit the BBMP eAasthi portal\n2. Enter your assessment number\n3. Pay online and save the receipt\n\n[Learn more](https://bangalores.in/bengaluru-bbmp-property-tax-calculator/)',
    blank:''
  };
  // Preview headings are shifted down one level so user markdown never injects a
  // second top-level heading; exported HTML keeps the original levels.
  const previewLevels = h => h.replace(/<h([1-5])(\s[^>]*)?>([\s\S]*?)<\/h\1>/g,
    (_, n, attrs = '', inner) => `<h${+n + 1}${attrs}>${inner}</h${+n + 1}>`);
  function render(){ const h=convert(f.src.value); $('#mdCode').textContent=h; $('#mdPreview').innerHTML=previewLevels(h); $('#mdCount').textContent=h.length+' characters'; }
  $$('#mdPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ f.src.value=samples[b.dataset.p]; $$('#mdPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); render(); }));
  $('#mdCopy').addEventListener('click',()=>{ if(navigator.clipboard) navigator.clipboard.writeText(convert(f.src.value)).then(()=>{ $('#mdCopy').textContent='Copied HTML!'; setTimeout(()=>$('#mdCopy').textContent='Copy HTML',1500); }); });
  $('#mdDownload').addEventListener('click',()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([convert(f.src.value)],{type:'text/html'})); a.download='content.html'; a.click(); });
  f.src.addEventListener('input',render);
  render();
})();
