(function(){
  var $=function(id){return document.getElementById(id);};
  var state={gradient:'linear-gradient(135deg, #0F2027, #203A43, #2C5364)',text:'#ffffff',layout:'horizontal',logo:null,logoSize:40};
  var preview=$('cardPreviewContainer'),front=$('cardFront');
  if(!preview||!front)return;
  function fields(){
    return {
      name:($('bc-name').value||'').trim(), title:($('bc-title').value||'').trim(),
      company:($('bc-company').value||'').trim(), email:($('bc-email').value||'').trim(),
      phone:($('bc-phone').value||'').trim(), website:($('bc-website').value||'').trim()
    };
  }
  function render(){
    var f=fields();
    $('bc-name-error').classList.toggle('show',!f.name);
    front.style.background=state.gradient;
    front.style.color=state.text;
    preview.className='bc-card-preview bc-card-'+state.layout;
    var contact=[f.email,f.phone,f.website].filter(Boolean).map(function(x){return '<div>'+bvEsc(x)+'</div>';}).join('');
    var logo=state.logo?'<img class="bc-card-logo" src="'+state.logo+'" alt="Logo" style="width:'+state.logoSize+'px">':'';
    var identity='<div class="bc-card-main"><div class="bc-card-name">'+bvEsc(f.name||'Your Name')+'</div>'+
      (f.title?'<div class="bc-card-title">'+bvEsc(f.title)+'</div>':'')+
      (f.company?'<div class="bc-card-company">'+bvEsc(f.company)+'</div>':'')+'</div>';
    var info='<div class="bc-card-contact">'+contact+'</div>';
    front.innerHTML=(state.layout==='horizontal'
      ? logo+identity+'<div>'+info+'</div>'
      : logo+identity+info);
  }
  function redrawWithCallback(cb){
    var f=fields(),c=document.createElement('canvas');c.width=1400;c.height=800;
    var ctx=c.getContext('2d'),m=state.gradient.match(/#[0-9a-fA-F]{6}/g);
    if(m&&m.length>=2){var g=ctx.createLinearGradient(0,0,c.width,c.height);g.addColorStop(0,m[0]);g.addColorStop(1,m[m.length-1]);ctx.fillStyle=g;}
    else ctx.fillStyle=(m&&m[0])||'#0F2027';
    ctx.fillRect(0,0,c.width,c.height);
    function text(){
      ctx.fillStyle=state.layout==='minimal'?'#0E1726':state.text;ctx.textBaseline='top';
      var center=state.layout==='classic'||state.layout==='vertical';
      ctx.textAlign=center?'center':'left';var x=center?c.width/2:96;
      ctx.font='800 66px Inter,system-ui,sans-serif';ctx.fillText(f.name||'Your Name',x,250,c.width-180);
      ctx.font='600 34px Inter,system-ui,sans-serif';ctx.fillText(f.title,x,350,c.width-180);
      ctx.font='400 28px Inter,system-ui,sans-serif';ctx.fillText(f.company,x,410,c.width-180);
      ctx.font='400 25px Inter,system-ui,sans-serif';
      [f.email,f.phone,f.website].filter(Boolean).forEach(function(t,i){ctx.fillText(t,x,590+i*38,c.width-180);});
      cb(c);
    }
    if(state.logo){var im=new Image();im.onload=function(){ctx.drawImage(im,96,90,state.logoSize*2,state.logoSize*2);text();};im.onerror=text;im.src=state.logo;}
    else text();
  }
  function exportImage(type){
    if(!fields().name){$('bc-name-error').classList.add('show');$('bc-name').focus();return;}
    $('bc-loading').classList.add('show');
    redrawWithCallback(function(c){
      var a=document.createElement('a');
      a.download='visiting-card.'+(type==='image/jpeg'?'jpg':'png');
      a.href=c.toDataURL(type,0.95);a.click();
      $('bc-loading').classList.remove('show');
    });
  }
  function exportPdf(){
    if(!fields().name){$('bc-name-error').classList.add('show');$('bc-name').focus();return;}
    $('bc-loading').classList.add('show');
    var loadJsPdf=function(){
      if(window.jspdf&&window.jspdf.jsPDF)return Promise.resolve();
      return new Promise(function(res,rej){
        var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        s.onload=function(){res();};s.onerror=rej;document.head.appendChild(s);
      });
    };
    loadJsPdf().then(function(){
      redrawWithCallback(function(c){
        var img=c.toDataURL('image/jpeg',0.95);
        var pdf=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
        pdf.addImage(img,'JPEG',0,0,297,210);
        pdf.save('visiting-card.pdf');
        $('bc-loading').classList.remove('show');
      });
    }).catch(function(){$('bc-loading').classList.remove('show');alert('PDF library unavailable. Opening print dialog instead.');window.print();});
  }
  // Bindings
  ['bc-name','bc-title','bc-company','bc-email','bc-phone','bc-website','bc-bg-color','bc-text-color'].forEach(function(id){
    var el=$(id);if(el)el.addEventListener('input',function(){
      if(id==='bc-bg-color'){state.gradient=el.value;document.querySelectorAll('.bc-color-option').forEach(function(o){o.classList.remove('active');});}
      if(id==='bc-text-color')state.text=el.value;
      render();
    });
  });
  $('bc-logo-size').addEventListener('input',function(){state.logoSize=Number(this.value);$('bc-logo-size-value').textContent=this.value;render();});
  $('bc-logo').addEventListener('change',function(e){
    var file=e.target.files[0];if(!file)return;
    if(file.size>1024*1024){alert('Please choose an image smaller than 1MB.');return;}
    var r=new FileReader();r.onload=function(ev){state.logo=ev.target.result;render();};r.readAsDataURL(file);
  });
  document.querySelectorAll('.bc-color-option').forEach(function(o){
    o.addEventListener('click',function(){
      document.querySelectorAll('.bc-color-option').forEach(function(x){x.classList.remove('active');});
      o.classList.add('active');state.gradient=o.getAttribute('data-gradient')||'#0F2027';render();
    });
  });
  document.querySelectorAll('.bc-layout').forEach(function(o){
    o.addEventListener('click',function(){
      document.querySelectorAll('.bc-layout').forEach(function(x){x.classList.remove('active');});
      o.classList.add('active');state.layout=o.getAttribute('data-layout')||'horizontal';render();
    });
  });
  $('bc-download-png').addEventListener('click',function(){exportImage('image/png');});
  $('bc-download-jpg').addEventListener('click',function(){exportImage('image/jpeg');});
  $('bc-download-pdf').addEventListener('click',exportPdf);
  $('bc-share').addEventListener('click',function(){
    if(navigator.share){navigator.share({title:'Visiting Card Maker',url:window.location.href}).catch(function(){});}
    else bvCopyText(window.location.href).then(function(ok){alert(ok?'Link copied to clipboard!':'Copy failed.');});
  });
  $('bc-reset').addEventListener('click',function(){
    ['bc-name','bc-title','bc-company','bc-email','bc-phone','bc-website'].forEach(function(id){$(id).value='';});
    $('bc-logo').value='';state.logo=null;state.gradient='linear-gradient(135deg, #0F2027, #203A43, #2C5364)';
    state.text='#ffffff';state.layout='horizontal';state.logoSize=40;
    $('bc-logo-size').value=40;$('bc-logo-size-value').textContent='40';
    document.querySelector('.bc-color-option.active').classList.remove('active');
    document.querySelector('.bc-color-option[data-gradient="linear-gradient(135deg, #0F2027, #203A43, #2C5364)"]').classList.add('active');
    document.querySelectorAll('.bc-layout').forEach(function(x){x.classList.remove('active');});
    document.querySelector('.bc-layout[data-layout="horizontal"]').classList.add('active');
    render();
  });
  render();
})();
