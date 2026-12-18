'use strict';
// The player's three notes return on the field, when Rally is used, and at the lantern.
const pipes=[392,440,494,587.33,659.25,784],pipeNames=['G','A','B','D','E','G⁺'];
const tunes=[[0,2,4],[3,1,5],[5,4,2]];
function motif(){return Array.isArray(S?.tune)&&S.tune.length===3&&S.tune.every(n=>Number.isInteger(n)&&n>=0&&n<6)?S.tune:tunes[Math.max(0,starters.indexOf(S?.starter))]}
let pitchClear;
function noteLabel(hz){
 const n=Math.round(69+12*Math.log2(hz/440));
 return ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][(n%12+12)%12]+(n>=79?'⁺':n<67?'⁻':'')
}
function showPitch(ns,spacing=.19,delay=0,hertz=false){
 if(typeof document==='undefined'||!document.body||!ns.length||over.querySelector('.wildScore,.firstNotes,.owlNotes,#lastVerse,#spanAct'))return;
 const ribbon=$('pitchRibbon')||document.createElement('div');
 ribbon.id='pitchRibbon';ribbon.setAttribute('role','status');
 ribbon.innerHTML=ns.map(k=>'<b>'+(hertz?noteLabel(k):pipeNames[k])+'</b>').join('');
 $('game').append(ribbon);
 if(!motionLow)Array.from(ribbon.children).forEach((el,j)=>el.animate?.([
   {backgroundColor:'#ffe4a0',color:'#102039',scale:1.12},
   {backgroundColor:'#ffe4a0',color:'#102039',scale:1.04,offset:.65},
   {backgroundColor:'transparent',color:'#d6f4ff',scale:1}
  ],{delay:(delay+j*spacing)*1000,duration:spacing*1350}));
 clearTimeout(pitchClear);pitchClear=setTimeout(()=>ribbon.remove(),(delay+spacing*ns.length+.72)*1000)
}
function whistle(ns=motif(),sample=false,delay=0){
 showPitch(ns,.19,delay);
 if(!sound)return;
 if(sample)audioInit();
 seaScore.duck(delay+ns.length*.19+.18);
 ns.forEach((k,j)=>seaScore.fx('whistle',pipes[k],j===ns.length-1?.44:.273,.118,delay+j*.19))
}
let draftTune=[],composerReturn;
function composer(back=teamUI){
 draftTune=[];composerReturn=back;
 modal('Your whistle','<div class="stack"><div class="songbook"><div class="staff" id="staff"></div><div class="songbird">'+img(lead().id)+'</div></div><p>Play three notes. Your partner will remember them on the trail and in battle.</p><div class="pipeKeys">'+pipes.map((_,i)=>'<button onclick="blowPipe('+i+')" style="--note:'+cols[[3,4,1,5,2,8][i]]+'">'+ico('note')+'<b>'+pipeNames[i]+'</b></button>').join('')+'</div><div class="line">'+btn('Undo','undoPipe()','small')+btn(ico('sound')+' Listen','rehearse()','small sea')+btn('Reset','resetPipe()','small')+'</div><div id="saveCall"></div></div>',back);
 showStaff()
}
function showStaff(){
 let sample=draftTune.length?draftTune:motif();
 $('staff').innerHTML=Array.from({length:3},(_,j)=>'<span style="--pitch:'+(sample[j]??0)+'">'+(j<sample.length?ico('note'):'·')+'</span>').join('');
 $('saveCall').innerHTML=btn(draftTune.length===3?'Keep this call':draftTune.length?'Add '+(3-draftTune.length)+' more':'Current call • '+motif().map(n=>pipeNames[n]).join(' '),'keepSong()','primary wide',draftTune.length!==3)
}
function blowPipe(n){
 if(draftTune.length===3)draftTune=[];
 draftTune.push(n);whistle([n],true);showStaff();
 if(typeof playVoiceNote==='function')playVoiceNote(n)
}
function undoPipe(){draftTune.pop();showStaff()}
function resetPipe(){draftTune=tunes[Math.max(0,starters.indexOf(S.starter))].slice();showStaff();rehearse()}
function rehearse(){whistle(draftTune.length?draftTune:motif(),true)}
function keepSong(){
 if(draftTune.length!==3)return;
 S.tune=[...draftTune];save();whistle(motif(),true);composerReturn();toast(lead().id?names[lead().id]+' learned your whistle.':'Whistle saved.')
}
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
  '<div class="airStaff" aria-hidden="true">'+ico('note')+'</div><h2 id="scoreTitle">Welcome to Wildfront</h2>'+
  '<p id="scoreHint">Listen for wildling calls or play in quiet mode. Every signal has an on-screen cue.</p>'+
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

