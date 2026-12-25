(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={stock:$('#ihStock'),storage:$('#ihStorage'),cap:$('#ihCap'),shrink:$('#ihShrink'),ins:$('#ihIns')};
  function render(){
    const V=Math.max(0,Number(f.stock.value)||0);
    const items=[['Storage & rent',Number(f.storage.value)||0,'#0A7E68'],['Working capital',Number(f.cap.value)||0,'#0369A1'],['Shrinkage & damage',Number(f.shrink.value)||0,'#C84B1A'],['Insurance & admin',Number(f.ins.value)||0,'#F59E0B']];
    const total=items.reduce((s,x)=>s+V*x[1]/100,0), pct=items.reduce((s,x)=>s+x[1],0);
    $('#ihYear').textContent=fmtINR(total); $('#ihMonth').textContent=fmtINR(total/12); $('#ihPct').textContent='\u20B9'+pct.toFixed(1);
    const tag=$('#ihTag'); tag.className='bv-tag '+(pct>25?'bv-tag-warn':''); tag.textContent=pct>25?'High carrying cost':'Healthy';
    const max=Math.max(...items.map(x=>V*x[1]/100),1);
    $('#ihChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 135" role="img" aria-label="Inventory carrying cost components">${items.map((x,i)=>{ const y=8+i*30, w=x[1]/100*V/max*275; return `<text x="8" y="${y+14}" fill="#94A3B8" font-size="10">${x[0]}</text><rect x="155" y="${y}" width="${Math.max(2,w).toFixed(1)}" height="18" rx="4" fill="${x[2]}"/><text x="${Math.min(430,162+w).toFixed(1)}" y="${y+14}" fill="#F8FAFC" font-size="10">${fmtINR(V*x[1]/100)}</text>`; }).join('')}</svg>`;
    $('#ihNote').innerHTML=`<strong>${fmtINR(total)}/year</strong> (${pct.toFixed(1)}% of <strong>${fmtINR(V)}</strong> stock value) is tied up just in holding inventory. Reducing average stock by 20% frees about <strong>${fmtINR(total*.2)}/year</strong>. Pair with the <a href="/economic-order-quantity-finder/" style="color:#34D399">EOQ Finder</a>.`;
    $('#ihTable').innerHTML=items.map(x=>`<tr><td>${x[0]}</td><td>${x[1].toFixed(2)}%</td><td>${fmtINR(V*x[1]/100)}</td></tr>`).join('')+`<tr><th>Total</th><th>${pct.toFixed(2)}%</th><th>${fmtINR(total)}</th></tr>`;
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
