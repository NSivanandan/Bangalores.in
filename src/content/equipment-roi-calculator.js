(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={cost:$('#eqCost'),life:$('#eqLife'),gain:$('#eqGain'),op:$('#eqOp'),rate:$('#eqRate'),salvage:$('#eqSalvage')};
  function render(){
    const C=Math.max(1,Number(f.cost.value)||0), Y=Math.round(clamp(Number(f.life.value)||1,1,20));
    const G=Math.max(0,Number(f.gain.value)||0), O=Math.max(0,Number(f.op.value)||0), r=(Number(f.rate.value)||0)/100, S=Math.max(0,Number(f.salvage.value)||0);
    const monthly=G-O, pay=monthly>0?C/monthly:Infinity;
    let cum=-C; const rows=[];
    for(let y=1;y<=Y;y++){ const net=monthly*12-(y===Y?0:C*r); cum+=net; rows.push([y,net,cum+(y===Y?S:0)]); }
    const finalNet=cum+S, roi=(finalNet-C)/C*100;
    $('#eqPay').textContent=isFinite(pay)?(pay>=12?(pay/12).toFixed(1)+' yr':Math.ceil(pay)+' mo'):'Never';
    $('#eqRoi').textContent=(roi>=0?'+':'')+roi.toFixed(0)+'%'; $('#eqRoi').style.color=roi>=0?'#34D399':'#FB7185';
    $('#eqNet').textContent=fmtINR(finalNet);
    const tag=$('#eqTag'); tag.className='bv-tag '+(roi>=0?'':'bv-tag-warn'); tag.textContent=roi>=0?'Positive return':'Not paying back';
    const bars=[['Investment',C,'#94A3B8'],['Net operating benefit',monthly*12*Y,'#0A7E68'],['Resale',S,'#F59E0B']], max=Math.max(...bars.map(b=>b[1]),1);
    $('#eqChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 115" role="img" aria-label="Equipment cash components">${bars.map((b,i)=>{ const y=8+i*34, w=b[1]/max*270; return `<text x="8" y="${y+14}" fill="#94A3B8" font-size="10">${b[0]}</text><rect x="155" y="${y}" width="${Math.max(2,w).toFixed(1)}" height="18" rx="4" fill="${b[2]}"/><text x="${Math.min(420,162+w).toFixed(1)}" y="${y+14}" fill="#F8FAFC" font-size="10">${fmtINR(b[1])}</text>`; }).join('')}</svg>`;
    $('#eqNote').innerHTML=monthly>0
      ? `At <strong>${fmtINR(monthly)}/month</strong> net benefit, the equipment pays back in <strong>${isFinite(pay)?(pay>=12?(pay/12).toFixed(1)+' years':Math.ceil(pay)+' months'):'over '+Y+' years'}</strong>, delivering <strong>${fmtINR(finalNet)}</strong> net value over ${Y} years including resale.`
      : `Monthly running costs exceed monthly benefit — this purchase does not pay back on its own. Factor in intangible value (brand, reliability) separately.`;
    $('#eqTable').innerHTML=rows.map(r=>`<tr><td>${r[0]}</td><td>${fmtINR(r[1])}</td><td style="color:${r[2]>=0?'#047857':'#B91C1C'}">${fmtINR(r[2])}</td></tr>`).join('');
  }
  const ep={espresso:{cost:450000,life:5,gain:35000,op:4000,rate:10,salvage:60000},laptop:{cost:180000,life:3,gain:22000,op:1500,rate:10,salvage:35000},solar:{cost:320000,life:7,gain:14000,op:1000,rate:9,salvage:40000}};
  $$('#eqPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=ep[b.dataset.p]; $$('#eqPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
