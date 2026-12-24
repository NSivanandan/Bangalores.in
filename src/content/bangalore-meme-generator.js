(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const CAPTIONS=[
    ['WHEN BENGALURU GETS 10 MM OF RAIN','AND THE ENTIRE CITY BOOKS A HOLIDAY'],
    ['MY 9 AM STANDUP','VS MY 9 AM ON ORR'],
    ['METRO: 12 MINUTES TO INDIRANAGAR','AUTO: 2 HOURS AND A PHILOSOPHY'],
    ['FILTER COFFEE ORDERED','FILTER COFFEE ARRIVED'],
    ['RENT IN BENGALURU','MY SALARY IN BENGALURU']
  ];
  const f={tpl:$('#mmTpl'),top:$('#mmTop'),bottom:$('#mmBottom'),size:$('#mmSize'),color:$('#mmColor'),stroke:$('#mmStroke'),file:$('#mmFile')};
  const c=$('#mmCanvas'), x=c?.getContext('2d'); let customImg=null;
  if(!c || !x) return;
  function bg(){
    const W=800,H=600, g=x.createLinearGradient(0,0,0,H);
    const v=f.tpl.value;
    if(v==='rain'){ g.addColorStop(0,'#1E293B'); g.addColorStop(1,'#334155'); x.fillStyle=g; x.fillRect(0,0,W,H); x.fillStyle='rgba(148,163,184,.25)';
      for(let i=0;i<120;i++){ const rx=(i*97)%W, ry=(i*53)%H; x.fillRect(rx,ry,2,18); }
      x.fillStyle='rgba(255,255,255,.08)'; x.beginPath(); x.ellipse(400,540,360,32,0,0,Math.PI*2); x.fill();
    } else if(v==='metro'){ g.addColorStop(0,'#0E1726'); g.addColorStop(1,'#162236'); x.fillStyle=g; x.fillRect(0,0,W,H);
      x.fillStyle='#0A7E68'; x.fillRect(0,290,W,14); x.fillStyle='#F59E0B'; x.fillRect(0,445,W,10);
      x.fillStyle='#E2E8F0'; x.fillRect(120,210,560,170); x.fillStyle='#0369A1'; x.fillRect(140,230,520,90);
      x.fillStyle='#0B1220'; [180,340,500,620].forEach(px=>x.fillRect(px,330,100,40));
      x.fillStyle='#C84B1A'; x.fillRect(0,350,W,8);
    } else if(v==='coffee'){ g.addColorStop(0,'#F4E7D3'); g.addColorStop(1,'#D9A272'); x.fillStyle=g; x.fillRect(0,0,W,H);
      x.fillStyle='#0E1726'; x.beginPath(); x.moveTo(240,260); x.lineTo(560,260); x.lineTo(520,470); x.lineTo(280,470); x.closePath(); x.fill();
      x.strokeStyle='#0E1726'; x.lineWidth=24; x.beginPath(); x.arc(560,340,60,-Math.PI/2,Math.PI/2); x.stroke();
      x.fillStyle='#F4E7D3'; x.beginPath(); x.ellipse(400,260,160,26,0,0,Math.PI*2); x.fill();
      x.strokeStyle='rgba(255,255,255,.6)'; x.lineWidth=8; [320,400,480].forEach(px=>{ x.beginPath(); x.moveTo(px,220); x.bezierCurveTo(px-25,180,px+25,150,px,110); x.stroke(); });
    } else { g.addColorStop(0,'#1E3A5F'); g.addColorStop(1,'#0E1726'); x.fillStyle=g; x.fillRect(0,0,W,H);
      x.fillStyle='#334155'; x.fillRect(0,360,W,240); x.fillStyle='#F59E0B'; for(let i=0;i<8;i++) x.fillRect(i*100+45,370,4,120);
      x.fillStyle='#C84B1A'; x.fillRect(80,300,150,75); x.fillStyle='#0A7E68'; x.fillRect(270,280,160,95);
      x.fillStyle='#0369A1'; x.fillRect(470,310,140,65); x.fillStyle='#F8FAFC';
      [[110,330],[300,310],[500,340]].forEach(([px,py])=>{ x.beginPath(); x.arc(px+35,py+70,14,0,Math.PI*2); x.arc(px+115,py+70,14,0,Math.PI*2); x.fill(); });
    }
  }
  function caption(text,y){
    const size=Number(f.size.value), words=text.toUpperCase().split(/\s+/), lines=[], maxW=720;
    x.font=`900 ${size}px "Plus Jakarta Sans", Impact, sans-serif`;
    let line=''; for(const w of words){ const test=line?line+' '+w:w; if(x.measureText(test).width>maxW&&line){ lines.push(line); line=w; } else line=test; } if(line) lines.push(line);
    lines.slice(0,4).forEach((l,i)=>{
      const yy=y+i*(size*1.15); x.textAlign='center'; x.lineJoin='round'; x.lineWidth=Math.max(5,size*.13);
      x.strokeStyle=f.stroke.value; x.fillStyle=f.color.value; x.strokeText(l,400,yy); x.fillText(l,400,yy);
    });
  }
  function draw(){
    if(f.tpl.value==='upload'&&customImg){ x.drawImage(customImg,0,0,800,600); }
    else { bg(); }
    $('#mmUploadWrap').classList.toggle('bv-hide',f.tpl.value!=='upload');
    $('#mmSizeOut').textContent=f.size.value+'px';
    if(f.top.value.trim()) caption(f.top.value,Number(f.size.value)+22);
    if(f.bottom.value.trim()) caption(f.bottom.value,600-28);
  }
  f.file.addEventListener('change',()=>{ const file=f.file.files[0]; if(!file) return; const r=new FileReader(); r.onload=e=>{ customImg=new Image(); customImg.onload=draw; customImg.src=e.target.result; }; r.readAsDataURL(file); });
  $('#mmRandom').addEventListener('click',()=>{ const p=CAPTIONS[Math.floor(Math.random()*CAPTIONS.length)]; f.top.value=p[0]; f.bottom.value=p[1]; draw(); });
  $('#mmDownload').addEventListener('click',()=>{ const a=document.createElement('a'); a.download='bangalore-vibe-meme.png'; a.href=c.toDataURL('image/png'); a.click(); });
  Object.values(f).forEach(el=>el.addEventListener('input',draw));
  draw();
})();
