(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={base:$('#dpBase'),varc:$('#dpVar'),qty:$('#dpQty'),elast:$('#dpElast'),change:$('#dpChange')};
  function sim(ch){
    const P=Math.max(1,Number(f.base.value)||1), V=Math.max(0,Number(f.varc.value)||0), Q=Math.max(1,Number(f.qty.value)||1), e=Math.max(.1,Number(f.elast.value)||1);
    const p=P*(1+ch/100), q=Math.max(0,Q*Math.pow(p/P,-e));
    return {p,q,contrib:q*(p-V)};
  }
  function render(){
    const ch=Number(f.change.value)||0, s=sim(ch), b=sim(0), delta=s.contrib-b.contrib;
    $('#dpChangeOut').textContent=(ch>0?'+':'')+ch+'%';
    $('#dpPrice').textContent=fmtINR(s.p); $('#dpUnits').textContent=Math.round(s.q).toLocaleString('en-IN');
    $('#dpProfit').textContent=fmtINR(s.contrib); $('#dpProfit').style.color=delta>=0?'#34D399':'#FB7185';
    const tag=$('#dpTag'); tag.className='bv-tag '+(delta>=0?'':'bv-tag-warn'); tag.textContent=ch===0?'Baseline':(delta>=0?'Higher contribution':'Lower contribution');
    const opts=[-25,-15,-10,-5,0,5,10,15,25], vals=opts.map(o=>sim(o).contrib);
    const max=Math.max(0,...vals), min=Math.min(0,...vals), span=(max-min)||1;
    const zeroY=140-(0-min)/span*110;
    $('#dpChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 170" role="img" aria-label="Contribution across price changes"><line x1="18" y1="${zeroY.toFixed(1)}" x2="482" y2="${zeroY.toFixed(1)}" stroke="#94A3B8" stroke-width="1"/>${opts.map((o,k)=>{ const v=vals[k], x=25+k*50, h=Math.max(2,Math.abs(v)/span*110), y=v>=0?zeroY-h:zeroY; return `<rect x="${x}" y="${y.toFixed(1)}" width="30" height="${h.toFixed(1)}" rx="4" fill="${v<0?'#FB7185':(o===ch?'#34D399':(o===0?'#0A7E68':'rgba(10,126,104,.55)'))}"/><text x="${x+15}" y="158" text-anchor="middle" fill="#94A3B8" font-size="9">${o>0?'+':''}${o}%</text>`; }).join('')}</svg>`;
    $('#dpNote').innerHTML=`Changing price by <strong>${ch>0?'+':''}${ch}%</strong> to <strong>${fmtINR(s.p)}</strong> moves volume to about <strong>${Math.round(s.q).toLocaleString('en-IN')} units</strong>, changing monthly contribution by <strong>${delta>=0?'+':'-'}${fmtINR(Math.abs(delta))}</strong>. Find the sweet spot before changing menu or seat pricing.`;
    $('#dpTable').innerHTML=[-20,-10,0,10,20].map(o=>{ const x=sim(o); return `<tr><td>${o>0?'+':''}${o}%</td><td>${fmtINR(x.p)}</td><td>${Math.round(x.q).toLocaleString('en-IN')}</td><td>${fmtINR(x.contrib)}</td></tr>`; }).join('');
  }
  const dp={cafe:{base:320,varc:110,qty:1200,elast:1.2,change:0},cowork:{base:6500,varc:400,qty:90,elast:0.8,change:0},class:{base:2499,varc:600,qty:60,elast:1.6,change:0}};
  $$('#dpPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=dp[b.dataset.p]; $$('#dpPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
