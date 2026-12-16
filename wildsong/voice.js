'use strict';
// Song locks, the stranger at the crossing, the player's own voice in a jar,
// Vale at the lantern, and Orison answered with a song instead of a chime.
const adaCall=[5,4,1];
let lockSong=null;
// Notes are always written out, so a muted game plays the same.
function songLock(o){
 lockSong={...o,picked:[],misses:0};
 modal(o.title,'<div class="stack songLock">'+(o.art||'')+'<p>'+o.text+'</p><div class="lockCall" role="img" aria-label="The call is '+o.phrase.map(n=>pipeNames[n]).join(', ')+'">'+lockDots(o.phrase)+'</div><b class="center">'+o.rule+'</b><div id="lockReply" class="lockCall" role="status"></div><div class="lockPipes">'+
  [3,4,5,0,1,2].map(n=>'<button style="--note:'+cols[[3,4,1,5,2,8][n]]+'" onclick="lockNote('+n+')" aria-label="Play '+pipeNames[n]+'">'+ico('note')+'<b>'+pipeNames[n]+'</b></button>').join('')+
  '</div><div class="line">'+btn('Hear it again','hearLock()','small sea')+btn('Start over','clearLock()','small')+'</div><div id="lockHelp"></div></div>',o.leave||closeUI);
 drawLock();hearLock()
}
function lockDots(ns){return ns.map(n=>'<span class="lockDot" style="--note:'+cols[[3,4,1,5,2,8][n]]+'">'+pipeNames[n]+'</span>').join('')}
function drawLock(){
 const d=lockSong;if(!d||!$('lockReply'))return;
 $('lockReply').innerHTML=lockDots(d.picked)+'<span class="lockDot empty"></span>'.repeat(d.answer.length-d.picked.length);
 $('lockHelp').innerHTML=d.misses>1?'<small>Next note: '+pipeNames[d.answer[d.picked.length]]+'</small>':d.misses?'<small>'+(d.hint||d.rule)+'</small>':''
}
function hearLock(){if(lockSong)whistle(lockSong.phrase,true)}
function clearLock(){if(lockSong){lockSong.picked=[];drawLock()}}
function lockNote(n){
 const d=lockSong;if(!d||!$('lockReply')||!pipes[n])return;
 if(n!==d.answer[d.picked.length]){d.misses++;d.picked=[];tone(130,.26);toast('Not quite. Listen once more.');drawLock();return}
 whistle([n],true);d.picked.push(n);drawLock();
 if(d.picked.length<d.answer.length)return;
 lockSong=null;closeUI();flash();d.done()
}
// Three crossings are played. The other five still turn on evidence.
function crossingSong(){
 const i=S.i,[who,,,,then]=ch().bridge;
 const locks={
  0:{text:'A boat has gone aground under the crossing. Its bell rope still runs through one of the pulleys, and the pulley is humming. Send the call back down the line.',rule:'Repeat the three notes.',phrase:adaCall,answer:adaCall},
  3:{text:'The well sings one high call and waits. It wants the other half of the story before it lets you over.',rule:'Answer each high note with the pipe below it.',phrase:[5,3,4],answer:[2,0,1],hint:'The low pipes sit directly under the high ones.'},
  5:{text:'A message trapped in ice plays the wrong way round. Say it the way the speaker meant it.',rule:'Play the notes from last to first.',phrase:[2,0,4,5],answer:[5,4,0,2]}
 };
 const l=locks[i];if(!l)return false;
 songLock({title:'The crossing',art:'<div class="dialogue">'+person(who)+'</div>',...l,done:()=>openCrossing([[who,then],...strangerRows()])});
 return true
}
function openCrossing(rows){
 fieldScene(rows,()=>{flag('span');if(!S.i)S.flags.stranger=1;save();flash();showMap();toast('Crossing open • '+taskName())},'Lower bridge',bgLocal(),false)
}
function strangerRows(){
 if(S.i||S.flags.stranger)return [];
 const him='A man at the rail';
 return [
  [him,'Careful. You nearly lost the rope. I’ve got this end.'],
  [4,'Thank you! Do you work on the boats?'],
  [him,'I washed pots on the ferry, when I was about your age. Who taught you that whistle?'],
  [4,'My mum. Everybody in town knows it.',{mood:1}],
  [him,'Then I expect that’s where I heard it.'],
  ['The crossing','He ties the rope off twice, the way sailors do when they’ve lost one. When you look back, there’s only a tin mug on the rail. The tea in it has gone cold.']
 ]
}
function knownFace(){
 if(S.i!==7||!S.flags.stranger)return [];
 return [[4,'You held the rope. At Bellhaven. You tied it twice.',{mood:1}],[15,'I wanted to see the old bell for myself. I hadn’t planned on anybody whistling at it.']]
}
// The player's stake. An older save picks it up at its next crest.
function jarMemory(i){
 if(i<1||i>6)return [];
 if(S.jar!==0&&S.jar!==1)return [
  ['One more jar',(i===1?'Neri sets a last jar on the table.':'A parcel from Neri is waiting. Inside it is a jar.')+' The label is in the Director’s neat hand. “Bellhaven. The night of the Squall. Child, about five. Do not play.” Underneath is a name. It’s yours.'],
  [4,()=>'That’s you. '+player()+', that’s your voice in there. What did you say?',{mood:1}],
  ['That night','You remember rain. You remember counting. Then a big warm hand on your shoulder, and somebody telling you to hush.'],
  [4,'It’s the tower’s own wax. If we crack it, we’ll lose whatever’s inside. Only Vale can open it. Who carries it?',{choices:[['Keep it in your pocket',()=>{S.jar=0;save()}],['Ask Mira to carry it',()=>{S.jar=1;save()}]]}]
 ];
 if(i===5)return [['The sealed jar',(S.jar?'Mira’s pack':'Your pocket')+' is humming. It started when Ada said “six boats clear”. You find that you’re counting under your breath.']];
 return []
}
const jarWords='“Four. Five. Six.” A very small voice, out of breath. “There’s one more. Mira’s mum is still out there. Why did you stop counting?”';
function valeWaiting(){return S.i===7&&S.crests===8&&S.choir===4&&!S.caught.includes(50)&&!S.flags.lantern7}
const valeTeam=[269,221,236,275];
function valeStand(){
 fieldScene([
  [15,'You won the vote and you have the key. I know. I counted.',{pair:[4,15],reaction:3}],
  [15,'Twelve years without a Squall. I’ve written down every boat that came home. Would you like to see the book?',{pair:[4,15],reaction:3}],
  [4,'You wrote down the ones that came back.',{pair:[4,15],mood:3}],
  [15,'Then you know why I can’t let you open it.',{pair:[4,15],reaction:3,mood:1}],
  ['The silent light','<span class="duelTeam">'+valeTeam.map(id=>img(id)).join('')+'</span>Vale’s heavy hits silence your whole Harmony meter. Guard them, or spend your notes first. Each of his partners starts with +1 attack.',{debut:275,keeper:15}]
 ],()=>startBattle('lantern',valeTeam,57,'Elias Vale'),'Stand up to him • Lv. 57',8)
}
function valeHeard(){
 const jar=S.jar===0||S.jar===1;
 fieldScene([
  [15,'I heard it roar before my ship went down. I’ve heard it every night since. I built all this so I wouldn’t have to.',{pair:[4,15],mood:1,reaction:1}],
  [4,'It wasn’t roaring at you. Neve’s pack worked it out. It was calling for help.',{pair:[4,15],reaction:1}],
  ['The silent light','He takes off one white glove, then the other. They’re a cook’s hands, covered in little burns.'],
  ...(jar?[
   [15,'That jar has my seal on it. I opened it once, the first winter. Hold out your hand.',{pair:[4,15],mood:1,reaction:1}],
   ['Your own voice',jarWords,{notes:[392,440,494]}],
   [4,'You knew. You were five years old and you were the only one still counting.',{mood:2}],
   [15,'I wrote “do not play” because it was the one voice that night that was right.',{mood:1}]
  ]:[]),
  [15,'Open it. I’d like to hear what I did.',{mood:1}]
 ],()=>{save();calmOrison()},'Open the lantern',8,false)
}
// Orison is answered. Nobody weakens it and nobody rings a chime.
function calmOrison(step=0){
 if(S.caught.includes(50))return finale();
 const crew=S.team.map(m=>name(m)),art='<div class="orisonView"><img src="'+wildlingSrc(50)+'" alt="Orison"><div>'+S.team.map(m=>img(m.id,'','')).join('')+'</div></div>';
 const later=()=>{closeUI();toast('Orison is still singing. Come back when you’re ready.')};
 const verses=[
  {text:'The lantern is open. The storm inside it has an eye, and it is looking at you. Under the thunder there are three notes. You know them.',rule:'Answer with Ada’s call.',phrase:adaCall,answer:adaCall},
  {text:crew[0]+' steps in front of you and holds the note. The wind drops. Orison sings higher, then stops and listens to the sea.',rule:'Sing Umbrelune’s part. Answer each high note with the pipe below it.',phrase:[5,4,3,5],answer:[2,1,0,2],hint:'The low pipes sit directly under the high ones.'}
 ];
 if(step<verses.length)return songLock({title:'The last verse',art,...verses[step],leave:later,done:()=>calmOrison(step+1)});
 register(50);save();
 fieldScene([['The last verse',(crew.length>1?crew.slice(0,-1).join(', ')+' and '+crew.at(-1)+' are':crew[0]+' is')+' singing now, every one on a different note. From under the floor, something enormous joins in.',{notes:[220,330,440,659]}]],finale,'Listen',8,false)
}
function orisonVisit(){
 fieldScene([['Orison','A gold eye opens above the lighthouse. You whistle. It whistles back, and then it waits, the way your first partner did.',{focus:[wildlingSrc(50)],wideShot:true}],
  [4,'Nobody’s asking it to stay. I think it’s asking you.',{choices:[['Travel with me',()=>{
   const m=joinCrew(make(50,58),'Sunspire lighthouse');(S.team.length<6?S.team:S.reserve).push(m);S.flags.orisonMate=1;save()
  }],['Look after the sea',()=>{S.flags.orisonMate=2;save()}]]}],
  ['Orison',()=>S.flags.orisonMate===1?'It folds itself small enough to follow you home.':'It turns north, towards the boats. You can hear it all the way back to the pier.']],()=>{save();hud()},'Wave',8)
}
function squallMemory(done){
 reelStart('Twelve years ago   /   The Great Squall',1,[
  ['Twelve years ago','On the night the sea climbed the cliffs, eight warning bells rang across the islands. Then a ninth answered from a boat with no bell.',{chimes:true}],
  [5,'Ada! Cut the line! If you keep towing us, you’ll go under too!'],
  ['A voice through the rain','Orlo, when you see my little girl, tell her I heard her whistle. Tell her I whistled back.',{shake:true,notes:[784,659,440]}],
  ['The last entry','They found a red pennant wrapped around the lighthouse rail. In the logbook, someone crossed out the boat’s name.']
 ],done,{skip:done,ok:'Back to the arch'})
}
// Battle ideas arrive one crest at a time. Old saves keep whatever they've earned.
const techniques={rally:[1,'Rally','Spend two notes to heal your lead.'],burst:[2,'Burst','Evolved partners can spend two notes on a free special ability.'],relay:[3,'Relay','Spend notes to switch for free and pass on your boosts.']};
const knows=k=>S.crests>=techniques[k][0];
function newTechnique(){
 const t=Object.values(techniques).find(([n])=>n===S.crests);
 return t?'<br><small>New technique · <b>'+t[1]+'</b> · '+t[2]+'</small>':''
}
let soundAsked=false;
function askSound(next){
 let chosen=true;try{chosen=localStorage.getItem('ws.sound')!==null}catch{}
 if(soundAsked||chosen||sound)return false;
 soundAsked=true;soundNext=next;
 modal('Before you set sail','<div class="stack center"><p>Wildsong is a game about listening. It’s best with sound.</p><small>Every note is also written on screen, so you can play it quietly.</small>'+btn(ico('sound')+' Play with sound','setSound(true)','primary')+btn('Play quietly','setSound(false)','small')+'</div>',()=>{closeUI();soundAsked=false});
 return true
}
let soundNext=null;
function setSound(on){
 if(on!==sound)toggleSound();else try{localStorage.setItem('ws.sound',on?'on':'off')}catch{}
 closeUI();soundNext?.()
}
