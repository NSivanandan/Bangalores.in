(function(){
  var $=function(id){return document.getElementById(id);};
  var PETAL_MIN=13, PETAL_MAX=25;
  var petals=13, remaining=petals, lastLove=true;
  var TIPS=[
    'A small kindness says more than a grand gesture.',
    'Shared laughter is the quiet glue of lasting connection.',
    'Curiosity about each other keeps a story fresh.',
    'Listening fully is its own kind of affection.',
    'Trust grows in the ordinary moments, not just the big ones.',
    'Patience makes room for honesty.',
    'Remembering the little details is a love language of its own.',
    'A gentle check-in can brighten an entire day.',
    'Good words, said at the right time, stay with us.',
    'Being present is the rarest gift we can offer.',
    'Even disagreement can deepen respect when met with care.',
    'Every bloom begins with a single brave petal.'
  ];
  function tone(up){
    try{
      var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      var ac=new AC(),o=ac.createOscillator(),g=ac.createGain();
      o.type='sine';o.frequency.value=up?660:440;g.gain.setValueAtTime(.06,ac.currentTime);
      g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.18);
      o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.19);
    }catch(e){}
  }
  function setStatus(txt,cls){var h=$('daisy-status-header');if(h){h.textContent=txt;h.className='game-status '+(cls||'neutral');}}
  function showTip(i){
    var w=$('daisy-tip-wrapper');if(!w)return;
    $('daisy-tip-text').textContent=TIPS[i%TIPS.length];
    $('daisy-tip-badge').textContent='Petal '+(petals-remaining)+' of '+petals;
    w.style.transition='0.4s';
    w.style.opacity='1';
  }
  function showModal(id){var m=$(id);if(m)m.classList.add('open');}
  function hideModal(id){var m=$(id);if(m)m.classList.remove('open');}
  function pluck(btn){
    if(!btn||btn.classList.contains('plucked'))return;
    btn.classList.add('plucked');
    remaining--;
    lastLove=((petals-remaining)%2===1);
    if($('daisy-inp-sound')&&$('daisy-inp-sound').checked)tone(lastLove);
    setStatus(lastLove?'He loves me':'He loves me not',lastLove?'loves':'loves-not');
    showTip(petals-remaining-1);
    if(remaining===0)finish();
  }
  function finish(){
    var n1=($('daisy-inp-name1')&&$('daisy-inp-name1').value.trim())||'He';
    var n2=($('daisy-inp-name2')&&$('daisy-inp-name2').value.trim())||'Me';
    $('daisy-res-icon').textContent=lastLove?'💖':'🌸';
    $('daisy-res-title').textContent=lastLove?n1+' loves '+n2:n1+' loves '+n2+'… not today';
    $('daisy-res-desc').textContent=lastLove
      ? 'The oracle says the final petal landed on love. Take it as a playful invitation to be kind, curious, and genuine with each other.'
      : 'The final petal says not yet. Remember: a daisy is just for fun — real connection is built by listening, respect, and showing up.';
    setTimeout(function(){showModal('daisy-modal-result');},500);
  }
  window.daisyGame={
    reset:function(){
      var anchor=$('flower-anchor');if(!anchor)return;
      petals=Math.floor(Math.random()*(PETAL_MAX-PETAL_MIN+1))+PETAL_MIN;
      var wrap=document.querySelector('.flower-wrapper');
      if(wrap)wrap.style.setProperty('--petal-w',Math.max(15,Math.min(40,Math.round(2*Math.PI*70/petals*.85)))+'px');
      anchor.innerHTML='';remaining=petals;lastLove=true;
      anchor.style.position='absolute';anchor.style.inset='0';anchor.style.transformStyle='preserve-3d';
      for(var i=0;i<petals;i++){
        var b=document.createElement('button');
        b.type='button';b.className='daisy-petal';b.setAttribute('aria-label','Pluck petal '+(i+1));
        b.style.transform='rotate('+(i*(360/petals))+'deg)';
        b.style.zIndex=String(i+1);
        (function(btn){btn.addEventListener('click',function(){pluck(btn);});})(b);
        anchor.appendChild(b);
      }
      setStatus('Pluck a petal','neutral');
      var w=$('daisy-tip-wrapper');
      if(w){w.style.transition='none';w.style.opacity='0';}
      var tip=$('daisy-tip-text'),badge=$('daisy-tip-badge');
      if(tip)tip.textContent='';
      if(badge)badge.textContent='';
      hideModal('daisy-modal-result');hideModal('daisy-modal-settings');
    }
  };
  window.daisyUI={
    toggleSettings:function(){showModal('daisy-modal-settings');},
    saveSettings:function(){hideModal('daisy-modal-settings');window.daisyGame.reset();}
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',window.daisyGame.reset);
  else window.daisyGame.reset();
})();
