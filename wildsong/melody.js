'use strict';
// A stored choice belongs to the device, independently of the two journeys.
let musicOnlyOff=false;
function music(){
 if(typeof document==='undefined'||!document.body)return;
 let saved;
 try{saved=localStorage.getItem('ws.sound')}catch{}
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)seaScore.cut();
  else if(sound&&ctx)audioInit()
 });
 document.addEventListener('keydown',()=>{if(sound)audioInit()});
 if(saved==='on'||saved==='off')return;
 focusOverlay(true);
 over.innerHTML='<section class="journeyStart" id="scoreGate" role="dialog" aria-modal="true" aria-labelledby="scoreTitle" aria-describedby="scoreHint">'+
  '<div class="airStaff" aria-hidden="true">'+ico('crest')+'</div><h2 id="scoreTitle">Welcome to Wildfront</h2>'+
  '<p id="scoreHint">The tide gates have closed. Help stranded wildlings find their way home.</p>'+
  '<div class="scoreChoices"><button onclick="beginSound(true)">'+ico('sound')+' Sound on</button>'+
  '<button onclick="beginSound(false)">'+ico('mute')+' Quiet</button></div></section>'
}
function beginSound(on){
 if(!$('scoreGate'))return;
 closeUI();setSound(on)
}
function toggleMusic(){
 musicOnlyOff=!musicOnlyOff;
 if(musicOnlyOff)seaScore.cut();
 try{localStorage.setItem('ws.noMusic',musicOnlyOff?'on':'off')}catch{}
 menu()
}

