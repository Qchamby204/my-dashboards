'use strict';
// A draft lives only while its score is open. Only submitting spends a turn.
let duetDraft=null;
function canSingToWild(){
 return !!B&&wild()&&!B.event&&opponent().id!==50&&!!ally().hp&&!!opponent().hp
}
function duetReady(){
 // A legend listens after a perfect Guard, even at full health. Chimes
 // still require half HP. Regular and rare wildlings listen immediately.
 return canSingToWild()&&(!legendFight()||B.them.staggered||opponent().hp<=maxhp(opponent())/2)
}
// There are 6 × 5 × 4 distinct three-note calls on the whistle. Assign
// one to each family in root-ID order. Changing the player’s whistle or
// meeting a later evolution never changes the opening notes.
let familyCalls;
function familyCall(id){
 if(!familyCalls){
  familyCalls=new Map();
  const calls=[];
  for(let a=0;a<6;a++)for(let b=0;b<6;b++)for(let c=0;c<6;c++)
   if(a!==b&&b!==c&&a!==c)calls.push([a,b,c]);
  for(let k=1;k<=speciesTotal;k++){
   const root=ancestry(k)[0];
   // 37 and 120 are coprime. Neighbouring families get different contours.
   if(!familyCalls.has(root))familyCalls.set(root,calls[(familyCalls.size*37+6)%calls.length])
  }
 }
 return familyCalls.get(ancestry(id)[0]).slice()
}
function wildScore(id,level){
 const root=ancestry(id)[0],call=familyCall(root);
 const keys=call.slice().sort((a,b)=>a-b);
 const phrase=call.map(k=>keys.indexOf(k));
 // Older singers add an answering turn to the same tune.
 if(level>=12)phrase.push(phrase[root%2]);
 if(level>=30)phrase.push(phrase[2]);
 const rule=level<12?0:1+root%2;
 const answer=rule===1?[...phrase].reverse():rule===2?phrase.map(x=>2-x):phrase.slice();
 return {keys,phrase,rule,answer}
}
const duetRules=[
 ['Echo','Play the notes from left to right.'],
 ['Backwards','Start at the right and play back to the left.'],
 ['Mirror','Swap high and low. Keep the middle note.']
];
const rangeWords=['Low','Mid','High'];
function replyDots(notes,keys){
 return notes.map(n=>'<span class="replyNote n'+n+'">'+ico('note')+'<b>'+pipeNames[keys[n]]+'</b></span>').join('')
}
function duetOffer(){
 if(!canSingToWild())return '';
 const ready=duetReady();
 return '<div class="wildOffer">'+btn(ico('note')+' Wild duet','openWildDuet()','wide sea',!ready)+
  '<small>'+(ready?'Match the song to make a friend without using a chime.':'Guard a heavy hit or reach half HP to sing together.')+'</small></div>'
}
function openWildDuet(){
 if(busy||!duetReady())return;
 const m=opponent(),score=wildScore(m.id,m.lv);
 const [title,tip]=duetRules[score.rule];
 const guided=!S.flags.taught&&!legendFight()&&!score.rule;
 duetDraft={battle:B,foe:m,turn:B.turn,score,picked:[],guided};
 modal('Wild duet','<div class="wildScore">'+
  '<div class="duetView" style="--view:url('+duelStage()+');--aura:'+accents[affinity[m.id]]+'">'+
  img(m.id,'singing '+(m.glow?'prismatic':''))+'<div><b>'+name(m)+'</b><button class="singReplay" onclick="hearPhrase()">'+ico('note')+' Replay</button></div></div>'+
  '<div class="scoreCall" role="group" aria-label="Wildling’s notes">'+replyDots(score.phrase,score.keys)+'</div>'+
  '<p><b>'+title+'</b> · '+tip+'</p>'+
  '<div id="duetNotes" role="status" aria-label="Your answer"></div>'+
  '<div class="duetKeys">'+score.keys.map((k,j)=>'<button class="n'+j+'" onclick="singPitch('+j+')"><b>'+pipeNames[k]+'</b> '+rangeWords[j]+'</button>').join('')+'</div>'+
  '<small id="duetHint" role="status">Match to make a friend. A miss gives '+name(m)+' a turn.</small>'+
  '<div class="duetSend">'+btn(ico('undo')+' Undo','unsing()','small')+
  '<button class="btn primary" id="sendDuet" onclick="turn(\'duet\')" disabled>Sing together</button></div>'+
  '<div class="duetAlt">'+btn(ico('chime')+' Use a chime','captureUI()','small')+
  (legendFight()?btn('Leave battle',"turn('run')",'small'):'')+'</div></div>');
 writeAnswer();hearPhrase()
}
function currentDuet(){
 const d=duetDraft;
 return !busy&&d&&d.battle===B&&duetReady()&&d.turn===B.turn&&d.foe===opponent()&&over.innerHTML.includes('id="duetNotes"')?d:null
}
function hearPhrase(){
 const d=currentDuet();if(!d)return;
 const {phrase,keys}=d.score;
 whistle(phrase.map(n=>keys[n]));
 over.querySelectorAll?.('.scoreCall .replyNote').forEach((el,i)=>{
  el.getAnimations?.().forEach(a=>a.cancel());
  const glow={filter:'brightness(1.3)',boxShadow:'0 0 0 3px #fff4be,0 0 12px #fff4be'};
  if(!motionLow)glow.scale=1.1;
  el.animate?.([{},glow,{}],{duration:280,delay:190*i})
 })
}
function writeAnswer(missed=false){
 const d=currentDuet();if(!d)return;
 const remaining=d.score.phrase.length-d.picked.length;
 $('duetNotes').innerHTML=replyDots(d.picked,d.score.keys)+'<span class="replyNote empty" aria-hidden="true"></span>'.repeat(remaining);
 $('sendDuet').disabled=remaining!==0;
 const undo=over.querySelector('.duetSend button');if(undo)undo.disabled=d.picked.length===0;
 const next=d.score.answer[d.picked.length];
 over.querySelectorAll?.('.duetKeys button').forEach((el,j)=>{
  el.disabled=!remaining;el.classList.toggle('nextPitch',d.guided&&j===next)
 });
 if(d.guided)$('duetHint').textContent=remaining?(missed?'Almost. Try ':'Play ')+pipeNames[d.score.keys[next]]+' next.':'You found the tune! Sing together to make a friend.'
}
function singPitch(n){
 const d=currentDuet();
 if(!d||![0,1,2].includes(n)||d.picked.length>=d.score.answer.length)return;
 whistle([d.score.keys[n]]);
 voiceMotion(over.querySelector('.duetView img'),'sing',500,d.score.keys[n]);
 if(d.guided&&d.score.answer[d.picked.length]!==n)return writeAnswer(true);
 d.picked.push(n);writeAnswer()
}
function unsing(){
 const d=currentDuet();if(!d)return;
 d.picked.pop();writeAnswer()
}
function submitDuet(){
 const d=currentDuet();if(!d||d.picked.length!==d.score.answer.length)return;
 const success=d.picked.every((k,i)=>k===d.score.answer[i]);
 duetDraft=null;
 return {success,notes:d.picked.map(k=>d.score.keys[k])}
}
async function resolveDuet(reply){
 const m=opponent();
 whistle(reply.notes);
 tell(name(ally())+' whistles back…');
 if(!motionLow){
  relayLight(true,accents[affinity[ally().id]]);
  voiceMotion($('friend'),'sing',reply.notes.length*190+105,reply.notes.at(-1))
 }
 // Fast mode can shorten a gesture, but overlapping the two melodies
 // makes it impossible to hear the wildling answering the player.
 if(sound)await new Promise(resolve=>setTimeout(resolve,reply.notes.length*190+105));
 else await wait(reply.notes.length*190+105);
 if(!reply.success){
  tell(name(m)+' tilts its head. Try the duet again next turn.');await wait(840);return false
 }
 m.firstDuet=reply.notes;
 tell(name(m)+' sings the last note with you!');
 if(!motionLow){
  relayLight(false,accents[affinity[m.id]]);
  voiceMotion($('enemy'),'sing',795,motif()[2])
 }
 whistle(motif());
 if(sound)await new Promise(resolve=>setTimeout(resolve,795));
 else await wait(795);
 return true
}
function duetMemory(m,i){
 if(!Array.isArray(m.firstDuet)||m.firstDuet.length<3||m.firstDuet.length>5||
  !m.firstDuet.every(n=>Number.isInteger(n)&&pipes[n]))return '';
 return btn(ico('note')+' Our first duet · '+m.firstDuet.map(n=>pipeNames[n]).join(' '),'whistle(party()['+i+'].firstDuet)','small sea')
}
