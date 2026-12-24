(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const presets = {
    home:{type:'home',amt:7500000,rate:8.45,yrs:20,alt:8.75},
    bt:{type:'bt',amt:5000000,rate:8.35,yrs:15,alt:8.60},
    car:{type:'car',amt:1200000,rate:9.20,yrs:5,alt:9.45},
    edu:{type:'edu',amt:2500000,rate:9.50,yrs:7,alt:9.25}
  };
  const inp = {type:$('#emiType'),amt:$('#emiAmt'),rate:$('#emiRate'),yrs:$('#emiYears'),start:$('#emiStart'),ins:$('#emiIns'),altRate:$('#emiAltRate'),altYrs:$('#emiAltYears')};
  inp.start.value = new Date().toISOString().slice(0,7);
  function emi(P,r,n){ const i=r/1200; return i===0 ? P/n : P*i*Math.pow(1+i,n)/(Math.pow(1+i,n)-1); }
  function schedule(P,r,yrs){ const n=yrs*12, E=emi(P,r,n), i=r/1200; let bal=P; const rows=[]; for(let m=1;m<=n;m++){ const it=bal*i, pr=Math.min(bal,E-it); bal=Math.max(0,bal-pr); rows.push({m,pr,it,bal,pay:pr+it}); } return {E,rows,totalInt:rows.reduce((s,x)=>s+x.it,0)}; }
  function donut(p,i){ const t=p+i, pct=p/t*100, C=2*Math.PI*54, a=C*pct/100; return `<svg class="bv-chart" viewBox="0 0 260 150" role="img" aria-label="Principal vs interest split"><g transform="translate(130,74)"><circle r="54" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="18"/><circle r="54" fill="none" stroke="#10B981" stroke-width="18" stroke-dasharray="${a} ${C}" transform="rotate(-90)"/><circle r="54" fill="none" stroke="#C84B1A" stroke-width="18" stroke-dasharray="${C-a} ${C}" stroke-dashoffset="${-a}" transform="rotate(-90)"/><text y="-2" text-anchor="middle" fill="#fff" font-family="Plus Jakarta Sans,sans-serif" font-size="20" font-weight="800">${pct.toFixed(0)}%</text><text y="16" text-anchor="middle" fill="#94A3B8" font-size="10">PRINCIPAL</text></g><g font-size="11" fill="#F8FAFC" font-family="Inter,sans-serif"><rect x="8" y="132" width="10" height="10" rx="3" fill="#10B981"/><text x="24" y="141">Principal ${fmtINR(p)}</text><rect x="150" y="132" width="10" height="10" rx="3" fill="#C84B1A"/><text x="166" y="141">Interest ${fmtINR(i)}</text></g></svg>`; }
  let showAll=false;
  function render(){
    const P=Number(inp.amt.value)||0, r=Number(inp.rate.value)||0, yrs=Number(inp.yrs.value)||1;
    const ins=(Number(inp.ins.value)||0)/100*P;
    $('#emiYearsOut').textContent = yrs+' years';
    const A=schedule(P,r,yrs), B=schedule(P,Number(inp.altRate.value)||r,Number(inp.altYrs.value)||yrs);
    $('#emiOut').textContent=fmtINR(A.E);
    $('#emiIntOut').textContent=fmtINR(A.totalInt);
    $('#emiTotOut').textContent=fmtINR(P+A.totalInt+ins);
    $('#emiDonut').innerHTML=donut(P,A.totalInt);
    const diff=A.E-B.E;
    $('#emiCompare').innerHTML = `<strong>Offer comparison:</strong> At ${inp.altRate.value}% for ${inp.altYrs.value} yrs, EMI is <strong>${fmtINR(B.E)}</strong> (${diff>=0?'save':'extra'} ${fmtINR(Math.abs(diff))}/month, ${fmtINR(Math.abs(A.totalInt-B.totalInt))} total interest ${diff>=0?'lower':'higher'}).${ins?' Includes one-time processing/insurance of '+fmtINR(ins)+'.':''}`;
    let rows='';
    if(showAll){ A.rows.forEach(x=>{ rows+=`<tr><td>Month ${x.m}</td><td>${fmtINR(x.pr)}</td><td>${fmtINR(x.it)}</td><td>${fmtINR(x.bal)}</td></tr>`; }); }
    else { for(let y=1;y<=yrs;y++){ const seg=A.rows.slice((y-1)*12,y*12); if(!seg.length) break; rows+=`<tr><td>Year ${y}</td><td>${fmtINR(seg.reduce((s,x)=>s+x.pr,0))}</td><td>${fmtINR(seg.reduce((s,x)=>s+x.it,0))}</td><td>${fmtINR(seg[seg.length-1].bal)}</td></tr>`; } }
    $('#emiTable').innerHTML=rows;
  }
  $$('#emiPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=presets[b.dataset.p]; $$('#emiPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); inp.type.value=p.type; inp.amt.value=p.amt; inp.rate.value=p.rate; inp.yrs.value=p.yrs; inp.altRate.value=p.alt; inp.altYrs.value=p.yrs; render(); }));
  Object.values(inp).forEach(el=>el.addEventListener('input',render));
  $('#emiToggle').addEventListener('click',()=>{ showAll=!showAll; $('#emiToggle').textContent=showAll?'Show yearly summary':'Show all months'; render(); });
  render();
})();
