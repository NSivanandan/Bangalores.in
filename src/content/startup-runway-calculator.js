(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const rp={saas:{cash:10000000,burn:1200000,bg:2,rev:200000,rg:8,months:24},d2c:{cash:6000000,burn:900000,bg:3,rev:350000,rg:10,months:24},ai:{cash:20000000,burn:2500000,bg:4,rev:100000,rg:12,months:24}};
  const f={cash:$('#rCash'),burn:$('#rBurn'),bg:$('#rBurnG'),rev:$('#rRev'),rg:$('#rRevG'),months:$('#rMonths')};
  function render(){
    let cash=Number(f.cash.value)||0, burn=Number(f.burn.value)||0, bg=(Number(f.bg.value)||0)/100, rev=Number(f.rev.value)||0, rg=(Number(f.rg.value)||0)/100, N=clamp(Number(f.months.value)||24,6,48);
    const rows=[]; let zero=null, be=null;
    for(let m=1;m<=N;m++){
      const net=rev-burn; cash+=net;
      if(zero===null && cash<=0) zero=m;
      if(be===null && rev>=burn) be=m;
      rows.push({m,rev,burn,net,cash});
      burn*=(1+bg); rev*=(1+rg);
    }
    const terminal=rows[rows.length-1];
    $('#rMonthsOut').textContent=zero?zero+' mo':(terminal.cash>0?N+'+ mo':'0 mo');
    $('#rZero').textContent=zero?('Month '+zero):('Beyond '+N+' mo');
    $('#rBe').textContent=be?('Month '+be):'Not in window';
    const tag=$('#rTag');
    if(zero && zero<=9){ tag.className='bv-tag bv-tag-warn'; tag.textContent='Raise or cut burn'; }
    else if(zero){ tag.className='bv-tag bv-tag-warn'; tag.textContent='Plan next round'; }
    else { tag.className='bv-tag'; tag.textContent='Funded window'; }
    $('#rAdvice').innerHTML = zero
      ? `At this burn trajectory you run out of cash in <strong>month ${zero}</strong>. Start fundraising <strong>6 months earlier</strong>, or trim monthly burn by <strong>${fmtINR(Math.abs(terminal.net)*0.4)}</strong> to extend runway.`
      : `Cash stays positive through month ${N}, ending at <strong>${fmtINR(terminal.cash)}</strong>.${be?` Break-even arrives in <strong>month ${be}</strong>.`:' Revenue has not yet caught up to burn in this window.'}`;
    const maxC=Math.max(Number(f.cash.value)||1,1), W=460,H=140;
    const pts=rows.map((x,k)=>`${(20+k/(N-1)*W).toFixed(1)},${(H-clamp(x.cash/maxC,-0.15,1.15)*(H-20)).toFixed(1)}`).join(' ');
    const y0=(H-clamp(0/maxC,-0.15,1.15)*(H-20)).toFixed(1);
    $('#rChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 170" role="img" aria-label="Projected cash balance"><line x1="20" y1="${y0}" x2="480" y2="${y0}" stroke="#C84B1A" stroke-dasharray="4 4"/><text x="20" y="${Number(y0)-5}" fill="#FDBA74" font-size="10">Cash out (&#8377;0)</text><polyline fill="none" stroke="#34D399" stroke-width="3" points="${pts}"/><text x="20" y="162" fill="#94A3B8" font-size="10">Month 1</text><text x="420" y="162" fill="#94A3B8" font-size="10">Month ${N}</text></svg>`;
    $('#rTable').innerHTML=rows.filter(x=>x.m%3===0||x.m===N||x.m===zero).map(x=>`<tr><td>Month ${x.m}</td><td>${fmtINR(x.rev)}</td><td>${fmtINR(x.burn)}</td><td style="color:${x.net>=0?'#047857':'#B91C1C'}">${x.net>=0?'+':'-'}${fmtINR(Math.abs(x.net))}</td><td>${fmtINR(x.cash)}</td></tr>`).join('');
  }
  $$('#runPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=rp[b.dataset.p]; $$('#runPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
