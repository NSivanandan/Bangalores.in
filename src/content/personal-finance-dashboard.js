(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={income:$('#pfIncome'),rent:$('#pfRent'),food:$('#pfFood'),trans:$('#pfTrans'),bills:$('#pfBills'),emi:$('#pfEmi'),life:$('#pfLife'),sip:$('#pfSip'),emergency:$('#pfEmergency')};
  function vals(){ const g=id=>Math.max(0,Number(f[id].value)||0); return {inc:g('income'),rent:g('rent'),food:g('food'),trans:g('trans'),bills:g('bills'),emi:g('emi'),life:g('life'),sip:g('sip'),months:clamp(Number(f.emergency.value)||6,1,24)}; }
  function render(){
    const v=vals(), spend=v.rent+v.food+v.trans+v.bills+v.emi+v.life, surplus=v.inc-spend-v.sip;
    const essentials=v.rent+v.food+v.trans+v.bills+v.emi, save=v.sip+Math.max(0,surplus);
    $('#pfSurplus').textContent=fmtINR(surplus); $('#pfSurplus').style.color=surplus>=0?'#34D399':'#FB7185';
    const rate=v.inc?save/v.inc*100:0; $('#pfRate').textContent=rate.toFixed(1)+'%';
    $('#pfEss').textContent=(v.inc?essentials/v.inc*100:0).toFixed(1)+'%';
    const tag=$('#pfTag'); tag.className='bv-tag '+(surplus<0?'bv-tag-warn':(rate>=30?'':'bv-tag-sky')); tag.textContent=surplus<0?'Over budget':(rate>=30?'Strong savings':'Room to optimise');
    const items=[['Rent',v.rent],['Food',v.food],['Commute',v.trans],['Utilities',v.bills],['EMIs',v.emi],['Lifestyle',v.life],['SIP',v.sip],['Free surplus',Math.max(0,surplus)]], max=Math.max(...items.map(x=>x[1]),1), cols=['#0A7E68','#10B981','#0369A1','#F59E0B','#C84B1A','#8B5CF6','#34D399','#64748B'];
    $('#pfChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 175" role="img" aria-label="Monthly budget split">${items.map((x,i)=>{ const y=8+i*20, w=x[1]/max*290; return `<text x="8" y="${y+11}" fill="#94A3B8" font-size="9">${x[0]}</text><rect x="100" y="${y}" width="${w.toFixed(1)}" height="12" rx="3" fill="${cols[i]}"/><text x="${Math.min(432,106+w).toFixed(1)}" y="${y+10}" fill="#F8FAFC" font-size="9">${fmtINR(x[1])}</text>`; }).join('')}</svg>`;
    $('#pfNote').innerHTML=surplus<0
      ? `<strong>${fmtINR(Math.abs(surplus))} shortfall.</strong> In Bengaluru, rent and commute are the fastest levers — consider metro pass savings or a 2BHK further along the Purple/Green Line.`
      : `You are saving <strong>${rate.toFixed(1)}%</strong> of take-home. An emergency fund of <strong>${v.months} months</strong> of essential expenses (<strong>${fmtINR(essentials*v.months)}</strong>) keeps you insulated from job transitions.`;
    $('#pfTable').innerHTML=[3,6,9,12].map(m=>`<tr><td>${fmtINR(essentials)} / month</td><td>${m} months</td><td>${fmtINR(essentials*m)}</td></tr>`).join('');
  }
  const pp={mid:{income:140000,rent:35000,food:14000,trans:6000,bills:5000,emi:18000,life:16000,sip:25000,emergency:6},senior:{income:260000,rent:55000,food:22000,trans:9000,bills:7500,emi:30000,life:25000,sip:60000,emergency:9},fresh:{income:65000,rent:18000,food:8000,trans:3000,bills:3000,emi:0,life:7000,sip:8000,emergency:3}};
  $$('#pfPresets .bv-chip').forEach(b=>b.addEventListener('click',()=>{ const p=pp[b.dataset.p]; $$('#pfPresets .bv-chip').forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); Object.keys(p).forEach(k=>f[k].value=p[k]); render(); }));
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
