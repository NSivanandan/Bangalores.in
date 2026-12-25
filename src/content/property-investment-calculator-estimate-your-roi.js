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
let chart;function calculate(){const propertyValue=parseFloat(document.getElementById('propertyValue').value);const downPayment=parseFloat(document.getElementById('downPayment').value)/100;const interestRate=parseFloat(document.getElementById('interestRate').value)/100;const loanTerm=parseFloat(document.getElementById('loanTerm').value);const monthlyRent=parseFloat(document.getElementById('monthlyRent').value);const rentIncrease=parseFloat(document.getElementById('rentIncrease').value)/100;const propertyAppreciation=parseFloat(document.getElementById('propertyAppreciation').value)/100;const maintenanceCosts=parseFloat(document.getElementById('maintenanceCosts').value)/100;const propertyTax=parseFloat(document.getElementById('propertyTax').value)/100;const occupancyRate=parseFloat(document.getElementById('occupancyRate').value)/100;const loanAmount=propertyValue*(1-downPayment);const monthlyInterestRate=interestRate/12;const numberOfPayments=loanTerm*12;const monthlyMortgage=loanAmount<=0?0:(monthlyInterestRate===0?loanAmount/numberOfPayments:loanAmount*(monthlyInterestRate*Math.pow(1+monthlyInterestRate,numberOfPayments))/(Math.pow(1+monthlyInterestRate,numberOfPayments)-1));const totalInvestment=propertyValue;let cumulativeCashFlow=0;let currentPropertyValue=propertyValue;let currentRent=monthlyRent;const cashFlowData=[];const propertyValueData=[];const roiData=[];for(let year=1;year<=loanTerm;year++){const annualMortgage=monthlyMortgage*12;const annualMaintenance=currentPropertyValue*maintenanceCosts;const annualPropertyTax=currentPropertyValue*propertyTax;const annualRentalIncome=currentRent*12*occupancyRate;const cashFlow=annualRentalIncome-(annualMortgage+annualMaintenance+annualPropertyTax);cashFlowData.push(cashFlow);cumulativeCashFlow+=cashFlow;currentPropertyValue*=(1+propertyAppreciation);propertyValueData.push(currentPropertyValue);const totalReturn=cumulativeCashFlow+(currentPropertyValue-propertyValue);const roi=(totalReturn/totalInvestment)*100;roiData.push(roi);currentRent*=(1+rentIncrease)}
const finalROI=roiData[roiData.length-1];const resultElement=document.getElementById('result');resultElement.innerHTML=`After ${loanTerm} years, your estimated ROI is ${finalROI.toFixed(2)}%.`;updateChart(roiData,cashFlowData,propertyValueData)}
function updateChart(roiData,cashFlowData,propertyValueData){const ctx=document.getElementById('roiChart').getContext('2d');if(!ctx)return;if(chart){chart.destroy()}
chart=new Chart(ctx,{type:'line',data:{labels:Array.from({length:roiData.length},(_,i)=>i+1),datasets:[{label:'ROI (%)',data:roiData,borderColor:'rgb(75, 192, 192)',yAxisID:'y',},{label:'Annual Cash Flow (₹)',data:cashFlowData,borderColor:'rgb(255, 99, 132)',yAxisID:'y1',},{label:'Property Value (₹)',data:propertyValueData,borderColor:'rgb(54, 162, 235)',yAxisID:'y2',}]},options:{responsive:!0,interaction:{mode:'index',intersect:!1,},scales:{y:{type:'linear',display:!0,position:'left',title:{display:!0,text:'ROI (%)'}},y1:{type:'linear',display:!0,position:'right',title:{display:!0,text:'Annual Cash Flow (₹)'},grid:{drawOnChartArea:!1,},},y2:{type:'linear',display:!0,position:'right',title:{display:!0,text:'Property Value (₹)'},grid:{drawOnChartArea:!1,},},}}})}
document.querySelectorAll('#propertyValue,#downPayment,#interestRate,#loanTerm,#monthlyRent,#rentIncrease,#propertyAppreciation,#maintenanceCosts,#propertyTax,#occupancyRate').forEach(function(el){el.addEventListener('input',calculate);});
calculate()
