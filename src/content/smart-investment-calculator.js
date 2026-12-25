(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={mode:$('#siMode'),init:$('#siInit'),monthly:$('#siMonthly'),rate:$('#siRate'),years:$('#siYears'),infl:$('#siInflation')};
  function series(){
    const N=Math.round(clamp(Number(f.years.value)||1,1,40)), r=Math.pow(1+(Number(f.rate.value)||0)/100,1/12)-1;
    let bal=Number(f.init.value)||0, inv=bal, rows=[{y:0,inv,bal}];
    const m=Number(f.mode.value)==='lump'?0:(Number(f.monthly.value)||0);
    for(let y=1;y<=N;y++){ for(let k=0;k<12;k++){ bal=bal*(1+r)+m; inv+=m; } rows.push({y,inv,bal}); }
    return rows;
  }
  function render(){
    const rows=series(), last=rows[rows.length-1];
    const gain=Math.max(0,last.bal-last.inv), real=last.bal/Math.pow(1+(Number(f.infl.value)||0)/100,last.y);
    $('#siTag').textContent=last.y+' years';
    $('#siInvested').textContent=fmtINR(last.inv); $('#siGain').textContent=fmtINR(gain); $('#siReal').textContent=fmtINR(real);
    $('#siNote').innerHTML=`Your <strong>${fmtINR(last.inv)}</strong> could grow to <strong>${fmtINR(last.bal)}</strong> — gains of <strong>${fmtINR(gain)}</strong> (${(gain/(last.inv||1)*100).toFixed(0)}% of invested). Adjusted for ${f.infl.value}% inflation, that is <strong>${fmtINR(real)}</strong> in today's money.`;
    const W=430,H=125, max=Math.max(last.bal,1);
    const px=y=>20+y/last.y*W, py=v=>140-v/max*H;
    const line=rows.map(r=>`${px(r.y).toFixed(1)},${py(r.bal).toFixed(1)}`).join(' ');
    const area=`20,140 ${line} ${px(last.y).toFixed(1)},140`;
    $('#siChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 175" role="img" aria-label="Projected investment growth"><polygon points="${area}" fill="rgba(52,211,153,.12)"/><polyline fill="none" stroke="#34D399" stroke-width="3" points="${line}"/><polyline fill="none" stroke="#94A3B8" stroke-dasharray="4 4" stroke-width="2" points="${rows.map(r=>`${px(r.y).toFixed(1)},${py(r.inv).toFixed(1)}`).join(' ')}"/><text x="20" y="162" fill="#94A3B8" font-size="10">Today</text><text x="410" y="162" fill="#94A3B8" font-size="10">Year ${last.y}</text><text x="310" y="16" fill="#34D399" font-size="10">Corpus</text><text x="310" y="30" fill="#94A3B8" font-size="10">Invested</text></svg>`;
    const step=Math.max(1,Math.ceil(last.y/7));
    $('#siTable').innerHTML=rows.filter(r=>r.y===0||r.y%step===0||r.y===last.y).map(r=>`<tr><td>${r.y}</td><td>${fmtINR(r.inv)}</td><td>${fmtINR(r.bal)}</td><td style="color:#047857">+${fmtINR(Math.max(0,r.bal-r.inv))}</td></tr>`).join('');
  }
  const sp={sip:{mode:'sip',init:50000,monthly:25000,rate:12,years:15,infl:5.5},lump:{mode:'lump',init:500000,monthly:0,rate:11,years:10,infl:5.5},goal:{mode:'sip',init:100000,monthly:40000,rate:10,years:5,infl:5.5}};
  $$('#siPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=sp[b.dataset.p]; $$('#siPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
