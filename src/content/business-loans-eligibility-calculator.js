(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={turn:$('#elTurn'),profit:$('#elProfit'),existing:$('#elExisting'),vintage:$('#elVintage'),cibil:$('#elCibil'),gst:$('#elGst')};
  function render(){
    const T=Math.max(0,Number(f.turn.value)||0), P=Math.max(0,Number(f.profit.value)||0), E=Math.max(0,Number(f.existing.value)||0);
    const V=Number(f.vintage.value)||0, C=clamp(Number(f.cibil.value)||0,300,900), g=f.gst.value;
    const monthly=P/12, dscr=E>0?monthly/E:99;
    const cibilMult=C>=750?1.15:(C>=700?1:(C>=650?.65:.3));
    const vintageMult=V>=3?1:(V>=2?.85:(V>=1?.6:.35));
    const docMult=g==='yes'?1:(g==='no'?.45:.8);
    const cap=P*4*cibilMult*vintageMult*docMult;
    const freeCash=Math.max(0,monthly*0.6-E), est=freeCash*36;
    const amt=Math.max(0,Math.min(cap,est));
    let score=0; score+=clamp(T/20000000,0,1)*20; score+=clamp((C-600)/250,0,1)*30; score+=clamp(V/4,0,1)*20;
    score+=g==='yes'?20:(g==='no'?0:12); score+=clamp((dscr-1)/1.5,0,1)*10;
    score=Math.round(score);
    $('#elAmt').textContent=fmtINR(amt); $('#elDscr').textContent=E>0?dscr.toFixed(2)+'x':'No EMIs'; $('#elScore').textContent=score+' / 100';
    const tag=$('#elTag'); tag.className='bv-tag '+(score>=70?'':(score>=45?'bv-tag-sky':'bv-tag-warn')); tag.textContent=score>=70?'Strong profile':(score>=45?'Moderate profile':'Needs work');
    const checks=[['Turnover',clamp(T/20000000,0,1)],['CIBIL',clamp((C-600)/250,0,1)],['Vintage',clamp(V/4,0,1)],['Documentation',g==='yes'?1:(g==='no'?.25:.6)],['Debt service',clamp((dscr-1)/1.5,0,1)]];
    $('#elChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 145" role="img" aria-label="Eligibility factor scores">${checks.map((x,i)=>{ const y=8+i*27, w=x[1]*300; return `<text x="8" y="${y+13}" fill="#F8FAFC" font-size="10">${x[0]}</text><rect x="105" y="${y}" width="300" height="14" rx="4" fill="rgba(255,255,255,.07)"/><rect x="105" y="${y}" width="${w.toFixed(1)}" height="14" rx="4" fill="${x[1]>=.75?'#34D399':(x[1]>=.45?'#0369A1':'#C84B1A')}"/>`; }).join('')}</svg>`;
    const fixes=[]; if(C<700) fixes.push('improve the promoter CIBIL above 700'); if(V<2) fixes.push('build at least 2 years of business vintage'); if(g!=='yes') fixes.push('complete GST registration and ITR filings'); if(E>0&&dscr<1.5) fixes.push('reduce existing EMIs or grow monthly profit');
    $('#elNote').innerHTML=fixes.length?`<strong>To strengthen your application:</strong> ${fixes.join('; ')}.`:`Profile looks lender-ready. Compare actual offers with the <a href="/business-loan-comparison-calculator/" style="color:#34D399">Business Loan Comparison Calculator</a>.`;
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
