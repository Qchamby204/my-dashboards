'use strict';
// A voluntary alternative to ringing a chime. An unfinished answer is local
// to the open score. A submitted answer goes through the normal turn engine.
let duetDraft=null;
function canSingToWild(){
 return !!B&&B.kind==='wild'&&!B.event&&!secretId(opponent().id)&&![49,50].includes(opponent().id)&&
  !B.starTide&&!B.duetTried&&!!ally().hp&&!!opponent().hp
}
function duetReady(){
 return canSingToWild()&&opponent().hp<=Math.floor(maxhp(opponent())/2)
}
function wildScore(species,level,call){
 // The whole family shares one call, so a player can learn it by ear.
 const id=ancestry(species)[0];
 // Use the player's pitch set. Repeated notes in a custom call still need
 // three distinct keys. Every species has a repeatable phrase.
 const keys=Array.from(new Set([...call,0,3,5])).slice(0,3).sort((a,b)=>a-b);
 const len=level<12?3:level<30?4:5;
 const rule=level<12?0:level<30?1+id%2:id%3;
 const phrase=[id%3];
 for(let i=1;i<len;i++)phrase.push((phrase[i-1]+1+((id*37+affinity[id]*11)>>i&1))%3);
 const answer=rule===1?[...phrase].reverse():rule===2?phrase.map(x=>2-x):phrase.slice();
 return {keys,phrase,rule,answer}
}
const duetRules=[
 ['Echo','Play the notes from left to right.'],
 ['Backwards','Play from right to left. Start with the last note.'],
 ['Mirror','Swap high and low. Keep the middle note the same.']
];
const rangeWords=['Low','Mid','High'];
function replyDots(notes,keys){
 return notes.map(n=>'<span class="replyNote n'+n+'">'+ico('note')+'<b>'+pipeNames[keys[n]]+'</b></span>').join('')
}
function duetOffer(){
 if(!canSingToWild())return '';
 const ready=duetReady(),threshold=Math.floor(maxhp(opponent())/2);
 return '<div class="wildOffer duetLead">'+btn(ico('note')+' Wild duet','openWildDuet()','wide primary',!ready)+
  '<small>'+(ready?'Answer its song to make a friend without spending a chime.':'At '+threshold+' HP or less you can sing together instead.')+'</small></div>'
}
function openWildDuet(){
 if(busy||!duetReady())return;
 const m=opponent(),score=wildScore(m.id,m.lv,motif());
 const [title,tip]=duetRules[score.rule];
 duetDraft={battle:B,foe:m,turn:B.turn,score,picked:[]};
 modal('Wild duet','<div class="wildScore">'+
  '<div class="duetView" style="--view:url('+duelStage()+');--aura:'+accents[affinity[m.id]]+'">'+
  img(m.id,m.glow?'prismatic':'')+'<div><b>'+name(m)+'</b><button class="singReplay" onclick="hearPhrase()">'+ico('note')+' Replay</button></div></div>'+
  '<div class="scoreCall" aria-label="Wildling’s notes">'+replyDots(score.phrase,score.keys)+'</div>'+
  '<p><b>'+title+'</b> · '+tip+'</p>'+
  '<div id="duetNotes" role="status" aria-label="Your answer"></div>'+
  '<div class="duetKeys">'+score.keys.map((k,j)=>'<button class="n'+j+'" onclick="singPitch('+j+')"><b>'+pipeNames[k]+'</b> '+rangeWords[j]+'</button>').join('')+'</div>'+
  '<small>One try. A match wins a friend. A miss gives '+name(m)+' a turn.</small>'+
  '<div class="duetSend">'+btn(ico('undo')+' Undo','unsing()','small')+
  '<button class="btn primary" id="sendDuet" onclick="turn(\'duet\')" disabled>Sing together</button></div></div>',captureUI);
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
 if(motionLow)return;
 over.querySelectorAll?.('.scoreCall .replyNote').forEach((el,i)=>{
  el.getAnimations?.().forEach(a=>a.cancel());
  el.animate?.([{scale:1},{scale:1.19,filter:'brightness(1.4)'},{scale:1}],{duration:340,delay:190*i})
 })
}
function writeAnswer(){
 const d=currentDuet();if(!d)return;
 const remaining=d.score.phrase.length-d.picked.length;
 $('duetNotes').innerHTML=replyDots(d.picked,d.score.keys)+'<span class="replyNote empty" aria-hidden="true"></span>'.repeat(remaining);
 $('sendDuet').disabled=remaining!==0;
 const undo=over.querySelector('.duetSend button');if(undo)undo.disabled=d.picked.length===0;
 over.querySelectorAll?.('.duetKeys button').forEach(el=>el.disabled=!remaining)
}
function singPitch(n){
 const d=currentDuet();
 if(!d||![0,1,2].includes(n)||d.picked.length>=d.score.answer.length)return;
 d.picked.push(n);whistle([d.score.keys[n]]);writeAnswer()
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
 B.duetTried=true;
 const m=opponent();
 whistle(reply.notes);
 tell(name(ally())+' whistles back…');
 if(!motionLow)relayLight(true,accents[affinity[ally().id]]);
 await wait(quick?500:reply.notes.length*190+105);
 if(!reply.success){
  tell(name(m)+' tilts its head. The notes didn’t match.');await wait(840);return false
 }
 m.firstDuet=reply.notes;
 tell(name(m)+' sings the last note with you!');
 if(!motionLow)relayLight(false,accents[affinity[m.id]]);
 whistle(motif());await wait(795);return true
}
function duetMemory(m,i){
 if(!Array.isArray(m.firstDuet)||m.firstDuet.length<3||m.firstDuet.length>5||
  !m.firstDuet.every(n=>Number.isInteger(n)&&pipes[n]))return '';
 return btn(ico('note')+' Our first duet · '+m.firstDuet.map(n=>pipeNames[n]).join(' '),'whistle(party()['+i+'].firstDuet,true)','small sea')
}
