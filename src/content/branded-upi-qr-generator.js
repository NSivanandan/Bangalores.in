(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const qp={upi:{mode:'upi',value:'bangalorevibe@okaxis',payee:'Bangalore Vibe',note:'Order payment'},menu:{mode:'url',value:'https://bangalores.in/tools/',payee:'',note:''},review:{mode:'url',value:'https://bangalores.in/contact-us/',payee:'',note:''},site:{mode:'url',value:'https://bangalores.in/',payee:'',note:''}};
  const f={mode:$('#qrMode'),value:$('#qrValue'),payee:$('#qrPayee'),note:$('#qrNote'),fg:$('#qrFg'),bg:$('#qrBg'),logo:$('#qrLogo'),size:$('#qrSize')};
  let qr=null, logoImg=null;
  function payload(){
    const v=(f.value.value||'').trim();
    if(f.mode.value==='upi'){
      if(!v) return '';
      const p=new URLSearchParams(); if(f.payee.value.trim()) p.set('pn',f.payee.value.trim()); if(f.note.value.trim()) p.set('tn',f.note.value.trim());
      return 'upi://pay?pa='+encodeURIComponent(v)+(p.toString()?'&'+p.toString():'');
    }
    if(f.mode.value==='url') return /^https?:\/\//i.test(v)||v.startsWith('upi://')?v:('https://'+v);
    return v;
  }
  function draw(){
    const txt=payload(); $('#qrPayload').textContent=txt||'Enter a valid value to generate a QR code.';
    $('#qrKind').textContent=f.mode.value.toUpperCase();
    $('#qrUpiFields').classList.toggle('bv-hide',f.mode.value!=='upi');
    $('#qrValueLabel').textContent=f.mode.value==='upi'?'UPI ID':(f.mode.value==='url'?'URL / link':'Text');
    const box=$('#qrPreview'); box.innerHTML='';
    if(!txt||typeof QRCode==='undefined') return;
    qr=new QRCode(box,{text:txt,width:240,height:240,colorDark:f.fg.value,colorLight:f.bg.value,correctLevel:QRCode.CorrectLevel.H});
    if(logoImg){
      const c=box.querySelector('canvas');
      if(c){ const x=c.getContext('2d'), s=c.width, lw=Math.round(s*.18), lx=(s-lw)/2;
        x.fillStyle=f.bg.value; x.fillRect(lx-4,lx-4,lw+8,lw+8); x.drawImage(logoImg,lx,lx,lw,lw); }
    }
  }
  f.logo.addEventListener('change',()=>{ const file=f.logo.files[0]; if(!file){ logoImg=null; draw(); return; } const r=new FileReader(); r.onload=e=>{ logoImg=new Image(); logoImg.onload=draw; logoImg.src=e.target.result; }; r.readAsDataURL(file); });
  $$('#qrPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=qp[b.dataset.p]; $$('#qrPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); draw(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',draw));
  $('#qrCopy').addEventListener('click',()=>{ const t=payload(); if(t&&navigator.clipboard) navigator.clipboard.writeText(t).then(()=>{ $('#qrCopy').textContent='Copied!'; setTimeout(()=>$('#qrCopy').textContent='Copy link',1500); }); });
  $('#qrDownload').addEventListener('click',()=>{
    const c=$('#qrPreview').querySelector('canvas'); if(!c) return;
    const size=Number(f.size.value)||512, out=document.createElement('canvas'); out.width=size; out.height=size;
    const x=out.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(c,0,0,size,size);
    const a=document.createElement('a'); a.download='bangalore-vibe-qr.png'; a.href=out.toDataURL('image/png'); a.click();
  });
  draw();
})();
