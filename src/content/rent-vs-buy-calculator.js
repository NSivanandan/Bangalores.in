/* Minimal dependency-free canvas line chart (replaces missing /assets/js/chart.min.js) */
(function(){
  function SimpleChart(ctx,cfg){this.ctx=ctx;this.cfg=cfg;this.render();}
  SimpleChart.prototype.destroy=function(){this.destroyed=true;};
  SimpleChart.prototype.render=function(){
    var ctx=this.ctx,c=ctx.canvas,W=c.width=Math.max(280,Math.min(640,c.parentElement?c.parentElement.clientWidth:640)),H=c.height=300;
    ctx.clearRect(0,0,W,H);
    var pad={l:68,r:24,t:38,b:36},ds=(this.cfg.data&&this.cfg.data.datasets)||[],labels=(this.cfg.data&&this.cfg.data.labels)||[];
    var cols=['#0D9488','#EA580C','#3B82F6','#8B5CF6'],lx=pad.l;
    ds.forEach(function(d,i){
      var col=d.borderColor||cols[i%cols.length];ctx.fillStyle=col;ctx.fillRect(lx,10,14,4);
      ctx.fillStyle='#334155';ctx.font='12px system-ui,sans-serif';ctx.fillText(d.label||'',lx+20,15);
      lx+=ctx.measureText(d.label||'').width+48;
    });
    var n=Math.max(1,labels.length-1),x0=pad.l,x1=W-pad.r,y0=H-pad.b,y1=pad.t;
    ctx.strokeStyle='#CBD5E1';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y0);ctx.stroke();
    ds.forEach(function(d,i){
      var data=d.data||[],vals=data.filter(function(v){return isFinite(v);});if(!vals.length)return;
      var min=Math.min.apply(null,vals),max=Math.max.apply(null,vals),span=(max-min)||1;
      ctx.strokeStyle=d.borderColor||cols[i%cols.length];ctx.lineWidth=2.4;ctx.beginPath();
      var started=false;
      data.forEach(function(v,j){
        if(!isFinite(v))return;
        var x=x0+(j/n)*(x1-x0),y=y0-((v-min)/span)*(y0-y1);
        if(!started){ctx.moveTo(x,y);started=true;}else ctx.lineTo(x,y);
      });
      ctx.stroke();
      ctx.fillStyle='#64748B';ctx.font='11px system-ui,sans-serif';
      ctx.fillText(Math.round(min).toLocaleString('en-IN'),4,y0+4);
      ctx.fillText(Math.round(max).toLocaleString('en-IN'),4,y1+10);
    });
    ctx.fillStyle='#64748B';ctx.font='11px system-ui,sans-serif';
    [0,Math.floor(n/2),n].forEach(function(j){
      var x=x0+(j/n)*(x1-x0);ctx.fillText(String(labels[j]==null?'':labels[j]),x-10,y0+18);
    });
  };
  window.Chart=SimpleChart;
})();
let chart;function calculate(){const propertyValue=parseFloat(document.getElementById('propertyValue').value);const downPayment=parseFloat(document.getElementById('downPayment').value)/100;const interestRate=parseFloat(document.getElementById('interestRate').value)/100;const loanTerm=parseFloat(document.getElementById('loanTerm').value);const monthlyRent=parseFloat(document.getElementById('monthlyRent').value);const rentIncrease=parseFloat(document.getElementById('rentIncrease').value)/100;const propertyAppreciation=parseFloat(document.getElementById('propertyAppreciation').value)/100;const maintenanceCosts=parseFloat(document.getElementById('maintenanceCosts').value)/100;const propertyTax=parseFloat(document.getElementById('propertyTax').value)/100;const loanAmount=propertyValue*(1-downPayment);const monthlyInterestRate=interestRate/12;const numberOfPayments=loanTerm*12;const monthlyMortgage=loanAmount<=0?0:(monthlyInterestRate===0?loanAmount/numberOfPayments:loanAmount*(monthlyInterestRate*Math.pow(1+monthlyInterestRate,numberOfPayments))/(Math.pow(1+monthlyInterestRate,numberOfPayments)-1));let totalBuyCost=propertyValue*downPayment;let totalRentCost=0;let propertyValue_t=propertyValue;let currentRent=monthlyRent;const buyData=[0];const rentData=[0];for(let year=1;year<=loanTerm;year++){totalBuyCost+=(monthlyMortgage*12)+(propertyValue_t*maintenanceCosts)+(propertyValue_t*propertyTax);propertyValue_t*=(1+propertyAppreciation);totalRentCost+=currentRent*12;currentRent*=(1+rentIncrease);buyData.push(totalBuyCost-propertyValue_t);rentData.push(totalRentCost)}
totalBuyCost-=propertyValue_t;const resultElement=document.getElementById('result');if(totalBuyCost<totalRentCost){resultElement.innerHTML=`After ${loanTerm} years, buying is cheaper by ₹${Math.round(totalRentCost - totalBuyCost).toLocaleString()}.`}else{resultElement.innerHTML=`After ${loanTerm} years, renting is cheaper by ₹${Math.round(totalBuyCost - totalRentCost).toLocaleString()}.`}
updateChart(buyData,rentData)}
function updateChart(buyData,rentData){const ctx=document.getElementById('comparisonChart').getContext('2d');if(!ctx)return;if(chart){chart.destroy()}
chart=new Chart(ctx,{type:'line',data:{labels:Array.from({length:buyData.length},(_,i)=>i),datasets:[{label:'Buy',data:buyData,borderColor:'rgb(75, 192, 192)',tension:0.1},{label:'Rent',data:rentData,borderColor:'rgb(255, 99, 132)',tension:0.1}]},options:{responsive:!0,scales:{y:{beginAtZero:!0,title:{display:!0,text:'Cost (₹)'}},x:{title:{display:!0,text:'Years'}}}}})}
document.querySelectorAll('#propertyValue,#downPayment,#interestRate,#loanTerm,#monthlyRent,#rentIncrease,#propertyAppreciation,#maintenanceCosts,#propertyTax').forEach(function(el){el.addEventListener('input',calculate);});
calculate()
