(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const gp={house:{save:400000,month:25000,ret:11,inf:6,yrs:10,target:3000000},edu:{save:150000,month:12000,ret:11,inf:7,yrs:15,target:4000000},fire:{save:800000,month:60000,ret:12,inf:6,yrs:20,target:30000000},fund:{save:100000,month:10000,ret:7,inf:6,yrs:3,target:500000}};
  const f={save:$('#gSave'),month:$('#gMonth'),ret:$('#gReturn'),inf:$('#gInflation'),yrs:$('#gYears'),target:$('#gTarget')};
  function project(P,PMT,r,yrs){ const i=r/1200, rows=[]; let bal=P,inv=P; for(let y=1;y<=yrs;y++){ for(let m=0;m<12;m++){ bal=bal*(1+i)+PMT; inv+=PMT; } rows.push({y,inv,bal}); } return rows; }
  function render(){
    const P=Number(f.save.value)||0,PMT=Number(f.month.value)||0,r=Number(f.ret.value)||0,inf=Number(f.inf.value)||0,yrs=Number(f.yrs.value)||1,target=Number(f.target.value)||0;
    $('#gYearsOut').textContent=yrs+' years';
    const rows=project(P,PMT,r,yrs), last=rows[rows.length-1], futureGoal=target*Math.pow(1+inf/100,yrs);
    const gain=Math.max(0,last.bal-last.inv);
    $('#gCorpus').textContent=fmtINR(last.bal);
    $('#gInvested').textContent=fmtINR(last.inv);
    $('#gGain').textContent=fmtINR(gain);
    const short=futureGoal-last.bal;
    const st=$('#gStatus');
    if(short<=0){ st.textContent='Goal achieved'; st.className='bv-tag'; } else { st.textContent='Shortfall'; st.className='bv-tag bv-tag-warn'; }
    const i=r/1200, reqPMT=(futureGoal-P*Math.pow(1+i,yrs*12))*i/(Math.pow(1+i,yrs*12)-1);
    $('#gAdvice').innerHTML = short<=0
      ? `You're set to exceed your inflation-adjusted goal of <strong>${fmtINR(futureGoal)}</strong> by <strong>${fmtINR(-short)}</strong>. Consider stepping up SIPs by 10% each year as Bengaluru salaries grow.`
      : `Your goal will cost about <strong>${fmtINR(futureGoal)}</strong> in ${yrs} years at ${inf}% inflation. Increase your SIP to <strong>${fmtINR(Math.max(0,reqPMT))}/month</strong> to close the <strong>${fmtINR(short)}</strong> gap.`;
    const maxV=Math.max(futureGoal,last.bal,1), W=460,H=140;
    const line=rows.map((x,k)=>`${(20+k/(rows.length-1||1)*W).toFixed(1)},${(H-x.bal/maxV*(H-18)).toFixed(1)}`).join(' ');
    const area=`20,${H} ${line} ${(20+W).toFixed(1)},${H}`;
    const goalY=(H-futureGoal/maxV*(H-18)).toFixed(1);
    $('#gChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 175" role="img" aria-label="Projected corpus growth"><defs><linearGradient id="gGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10B981" stop-opacity=".35"/><stop offset="1" stop-color="#10B981" stop-opacity="0"/></linearGradient></defs><line x1="20" y1="${goalY}" x2="480" y2="${goalY}" stroke="#C84B1A" stroke-dasharray="5 4" stroke-width="1.5"/><text x="20" y="${Math.max(12,Number(goalY)-5)}" fill="#FDBA74" font-size="10">Inflated goal ${fmtINR(futureGoal)}</text><polygon points="${area}" fill="url(#gGrad)"/><polyline fill="none" stroke="#34D399" stroke-width="3" points="${line}"/><text x="20" y="165" fill="#94A3B8" font-size="10">Today</text><text x="430" y="165" fill="#94A3B8" font-size="10">Year ${yrs}</text></svg>`;
    let tb=''; const step=Math.max(1,Math.ceil(yrs/10));
    rows.filter(x=>x.y%step===0||x.y===yrs).forEach(x=>{ tb+=`<tr><td>Year ${x.y}</td><td>${fmtINR(x.inv)}</td><td>${fmtINR(x.bal)}</td><td>${fmtINR(target*Math.pow(1+inf/100,x.y))}</td></tr>`; });
    $('#gTable').innerHTML=tb;
  }
  $$('#goalPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=gp[b.dataset.p]; $$('#goalPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
