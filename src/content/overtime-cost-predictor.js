(function(){
  'use strict';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
  const fmtINR = n => '\u20B9' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
    const f={heads:$('#otHeads'),hours:$('#otHours'),rate:$('#otRate'),mult:$('#otMult'),weeks:$('#otWeeks'),budget:$('#otBudget')};
  function calc(h){ return Math.max(0,Number(f.heads.value)||0)*h*Math.max(0,Number(f.rate.value)||0)*Number(f.mult.value)*Math.max(1,Number(f.weeks.value)||1); }
  function render(){
    const h=Math.max(0,Number(f.hours.value)||0), H=Math.max(0,Number(f.heads.value)||0), W=Math.max(1,Number(f.weeks.value)||1), B=Math.max(0,Number(f.budget.value)||0);
    const total=calc(h), extra=H*h*W, over=total-B;
    $('#otTotal').textContent=fmtINR(total); $('#otTotal').style.color=over>0?'#FB7185':'#34D399';
    $('#otMonth').textContent=fmtINR(total/(W/4.345)); $('#otHrs').textContent=Math.round(extra).toLocaleString('en-IN')+' h';
    const tag=$('#otTag'); tag.className='bv-tag '+(over>0?'bv-tag-warn':''); tag.textContent=over>0?'Over budget':'Within budget';
    const max=Math.max(total,B,1);
    $('#otChart').innerHTML=`<svg class="bv-chart" viewBox="0 0 500 115" role="img" aria-label="Overtime cost against project budget"><text x="8" y="28" fill="#94A3B8" font-size="10">OT cost</text><rect x="95" y="14" width="${(total/max*275).toFixed(1)}" height="22" rx="5" fill="${over>0?'#C84B1A':'#34D399'}"/><text x="${Math.min(420,102+total/max*275).toFixed(1)}" y="29" fill="#F8FAFC" font-size="10">${fmtINR(total)}</text><text x="8" y="72" fill="#94A3B8" font-size="10">Budget</text><rect x="95" y="58" width="${(B/max*275).toFixed(1)}" height="22" rx="5" fill="#0369A1"/><text x="${Math.min(420,102+B/max*275).toFixed(1)}" y="73" fill="#F8FAFC" font-size="10">${fmtINR(B)}</text></svg>`;
    $('#otNote').innerHTML=over>0
      ? `Overtime exceeds the approved budget by <strong>${fmtINR(over)}</strong>. Adding <strong>${Math.ceil(over/(Number(f.rate.value)||1)/Number(f.mult.value))} contractor-hours</strong> or trimming ${h} weekly hours may protect margins.`
      : `<strong>${fmtINR(total)}</strong> for ${Math.round(extra).toLocaleString('en-IN')} extra hours over ${W} weeks leaves <strong>${fmtINR(B-total)}</strong> of the project budget intact. Plan comp-offs to avoid burnout.`;
    $('#otTable').innerHTML=[0,2,4,6,8,12,16].map(x=>`<tr><td>${x} h</td><td>${fmtINR(calc(x))}</td><td style="color:${calc(x)>B?'#B91C1C':'#047857'}">${calc(x)>B?'-':'+'}${fmtINR(Math.abs(B-calc(x)))}</td></tr>`).join('');
  }
  Object.values(f).forEach(el=>el.addEventListener('input',render));
  render();
})();
