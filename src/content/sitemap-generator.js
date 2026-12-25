(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={domain:$('#smDomain'),freq:$('#smFreq'),pri:$('#smPriority'),urls:$('#smUrls')};
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  function build(){
    const origin=(f.domain.value||'https://bangalores.in').trim().replace(/\/+$/,'');
    const today=new Date().toISOString().slice(0,10);
    const lines=f.urls.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(s=>{
      let loc; try{ loc=new URL(s,origin+'/').href; }catch(e){ loc=origin+'/'; }
      return `  <url>\n    <loc>${esc(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${f.freq.value}</changefreq>\n    <priority>${Number(f.pri.value).toFixed(1)}</priority>\n  </url>`;
    });
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join('\n')}\n</urlset>`;
  }
  function render(){
    $('#smPriOut').textContent=Number(f.pri.value).toFixed(1);
    const n=f.urls.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).length;
    $('#smCount').textContent=n+' URL'+(n===1?'':'s'); $('#smCode').textContent=build();
  }
  $('#smSample').addEventListener('click',()=>{ f.urls.value='/\n/tools/\n/flames-calculator/\n/branded-bill-generator/\n/name-numerology-calculator/\n/indiranagar-unpacked/\n/bangalore-real-estate-hotspots/'; render(); });
  $('#smClear').addEventListener('click',()=>{ f.urls.value=''; render(); });
  $('#smCopy').addEventListener('click',()=>{ if(navigator.clipboard) navigator.clipboard.writeText(build()).then(()=>{ $('#smCopy').textContent='Copied XML!'; setTimeout(()=>$('#smCopy').textContent='Copy XML',1500); }); });
  $('#smDownload').addEventListener('click',()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([build()],{type:'application/xml'})); a.download='sitemap.xml'; a.click(); });
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
