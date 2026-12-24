(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const bp={cafe:{fixed:250000,price:350,var:120,target:100000,sales:950},cowork:{fixed:400000,price:6500,var:400,target:150000,sales:90},bakery:{fixed:45000,price:450,var:190,target:60000,sales:260}};
  const f={fixed:$('#beFixed'),price:$('#bePrice'),var:$('#beVar'),target:$('#beTarget'),sales:$('#beSales')};
  function render(){
    const F=Number(f.fixed.value)||0,P=Number(f.price.value)||0,V=Number(f.var.value)||0,T=Number(f.target.value)||0,S=Number(f.sales.value)||0;
    const cm=P-V, cmPct=cm/(P||1)*100;
    const units=cm>0?Math.ceil(F/cm):0, beRev=units*P, targetUnits=cm>0?Math.ceil((F+T)/cm):0;
    const mos=cm>0?Math.max(0,S-units):0, safety=S>0?mos/S*100:0, profit=S*cm-F;
    $('#beUnits').textContent=cm>0?units.toLocaleString('en-IN'):'No margin';
    $('#beRev').textContent=fmtINR(beRev);
    $('#beCm').textContent=cmPct.toFixed(1)+'%';
    const tag=$('#beTag'); tag.className='bv-tag '+(profit>=0?'':'bv-tag-warn'); tag.textContent=profit>=0?'Above breakeven':'Below breakeven';
    $('#beNote').innerHTML=`You need <strong>${units.toLocaleString('en-IN')} units/month</strong> (${fmtINR(beRev)}) to cover costs, and <strong>${targetUnits.toLocaleString('en-IN')} units</strong> for ${fmtINR(T)} profit. At ${S} units, margin of safety is <strong>${safety.toFixed(1)}%</strong> (${mos.toLocaleString('en-IN')} units).`;
    const maxU=Math.max(units*1.8,S*1.35,targetUnits*1.15,10), W=440,H=150;
    const x=u=>20+u/maxU*W, y=v=>H-clamp(v/(F+P*maxU||1),0,1)*(H-18);
    $('#beChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 175" role="img" aria-label="Revenue, total cost and breakeven point"><line x1="20" y1="${y(F)}" x2="460" y2="${y(F)}" stroke="#94A3B8" stroke-dasharray="4 4"/><line x1="${x(units).toFixed(1)}" y1="12" x2="${x(units).toFixed(1)}" y2="${H}" stroke="#F59E0B" stroke-dasharray="4 4"/><line x1="20" y1="${y(F)}" x2="${x(maxU)}" y2="${y(F+V*maxU)}" stroke="#C84B1A" stroke-width="2.5"/><line x1="20" y1="${y(0)}" x2="${x(maxU)}" y2="${y(P*maxU)}" stroke="#34D399" stroke-width="3"/><circle cx="${x(units).toFixed(1)}" cy="${y(F+V*units).toFixed(1)}" r="5" fill="#F59E0B"/><text x="${Math.min(380,x(units)+8).toFixed(1)}" y="26" fill="#FDBA74" font-size="10">Breakeven ${units}</text><text x="20" y="165" fill="#94A3B8" font-size="10">0 units</text><text x="400" y="165" fill="#94A3B8" font-size="10">${Math.round(maxU)} units</text></svg>`;
    const rowU=[Math.round(units*.6),units,Math.round((units+S)/2),S,targetUnits].filter((v,i,a)=>v>0&&a.indexOf(v)===i).sort((a,b)=>a-b).slice(0,6);
    $('#beTable').innerHTML=rowU.map(u=>`<tr><td>${u.toLocaleString('en-IN')}</td><td>${fmtINR(u*P)}</td><td>${fmtINR(F+u*V)}</td><td style="color:${u*cm-F>=0?'#047857':'#B91C1C'}">${u*cm-F>=0?'+':'-'}${fmtINR(Math.abs(u*cm-F))}</td></tr>`).join('');
  }
  $$('#bePresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=bp[b.dataset.p]; $$('#bePresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
