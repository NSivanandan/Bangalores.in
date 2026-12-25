(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={spend:$('#mrSpend'),other:$('#mrOther'),leads:$('#mrLeads'),close:$('#mrClose'),aov:$('#mrAov'),margin:$('#mrMargin')};
  function render(){
    const cost=Math.max(0,Number(f.spend.value)||0)+Math.max(0,Number(f.other.value)||0);
    const L=Math.max(0,Number(f.leads.value)||0), cr=clamp((Number(f.close.value)||0)/100,0,1);
    const sales=L*cr, rev=sales*(Number(f.aov.value)||0), profit=rev*clamp((Number(f.margin.value)||0)/100,0,1);
    const roi=(profit-cost)/(cost||1)*100, roas=rev/(cost||1), cpl=cost/(L||1), cac=cost/(sales||1);
    $('#mrRoi').textContent=(roi>=0?'+':'')+roi.toFixed(0)+'%'; $('#mrRoi').style.color=roi>=0?'#34D399':'#FB7185';
    $('#mrRoas').textContent=roas.toFixed(2)+'x'; $('#mrCpl').textContent=fmtINR(cpl);
    const tag=$('#mrTag'); tag.className='bv-tag '+(roi>=0?'':'bv-tag-warn'); tag.textContent=roi>=100?'Strong return':(roi>=0?'Break-even+':'Loss-making');
    const cols=['#94A3B8','#0369A1','#0A7E68'], bars=[['Total cost',cost],['Gross profit',profit],['Revenue',rev]];
    const max=Math.max(...bars.map(b=>b[1]),1);
    $('#mrChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 130" role="img" aria-label="Campaign cost, profit and revenue">${bars.map((b,i)=>{ const y=8+i*38, w=b[1]/max*275; return `<text x="8" y="${y+16}" fill="#94A3B8" font-size="10">${b[0]}</text><rect x="100" y="${y}" width="${Math.max(2,w).toFixed(1)}" height="24" rx="5" fill="${cols[i]}"/><text x="${Math.min(420,108+w).toFixed(1)}" y="${y+16}" fill="#F8FAFC" font-size="10">${fmtINR(b[1])}</text>`; }).join('')}</svg>`;
    const contrib=(Number(f.aov.value)||0)*clamp((Number(f.margin.value)||0)/100,0,1);
    const beSales=contrib>0?Math.ceil(cost/contrib):null, beConv=beSales!==null&&L>0?beSales/L*100:null;
    $('#mrNote').innerHTML=roi>=0
      ? `<strong>${Math.round(sales)} sales</strong> at <strong>${fmtINR(cac)} CAC</strong> produced <strong>${fmtINR(profit)}</strong> gross profit — a <strong>${roi.toFixed(0)}% ROI</strong> on ${fmtINR(cost)} spend.`
      : `At <strong>${fmtINR(cac)} CAC</strong>, this campaign loses <strong>${fmtINR(Math.abs(profit-cost))}</strong>. ${beConv!==null?`Raise conversion above <strong>${beConv.toFixed(1)}%</strong> or`:'Improve margin, order value, or'} cut spend per lead.`;
    $('#mrTable').innerHTML=[['Total campaign cost',fmtINR(cost)],['Leads',Math.round(L)],['Sales',Math.round(sales)],['Revenue',fmtINR(rev)],['Gross profit',fmtINR(profit)],['Cost per acquisition (CAC)',fmtINR(cac)],['Break-even sales',beSales!==null?beSales.toLocaleString('en-IN'):'—']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  }
  const mp={agency:{spend:150000,other:45000,leads:420,close:18,aov:28000,margin:45},cafe:{spend:20000,other:5000,leads:600,close:22,aov:650,margin:60},saas:{spend:250000,other:60000,leads:180,close:12,aov:85000,margin:75}};
  $$('#mrPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=mp[b.dataset.p]; $$('#mrPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
