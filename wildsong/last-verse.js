'use strict';
// A player who earned the Dawn Crest before this story revision keeps it.
// Either route needs all four keys and the crest to reach the lantern.
const valeLevel=58;
function sunspireGoal(){
 if(S.choir<4)return 'light';
 if(S.crests<8)return 'gym';
 return S.flags.coda?'stone':'light'
}
function sunspireClue(id){
 if(id==='exit')return 'Leave the Prism vault. Take the memory to the High Choir at the lighthouse.';
 if(id==='gym')return 'You have all four keys. Take them to Vale’s hall in '+wardNames(7)[5]+'. Rest at the spring before the match.';
 if(S.choir<4)return 'Meet '+league[S.choir][0].split(' • ').at(-1)+' at the lighthouse. You can rest and change partners between matches.';
 return 'Take your Dawn Crest to the lighthouse. You’ll need the three notes of your whistle.'
}
function visitLantern(){
 if(S.crests<8&&!has('deep'))return hint(18,'The High Choir is waiting for a sign from the lion in the Prism vault.');
 if(S.choir<4)return choirScene();
 if(S.crests<8)return hint(4,sunspireClue('gym'));
 if(!S.flags.coda)return beginLastVerse();
 modal('The open lantern','<div class="stack"><div class="dialogue">'+img(50)+'<p>Orison comes and goes as the tide turns. This morning it’s here, waiting for your first note.</p></div>'+
  btn(ico('note')+' Sing again','beginLastVerse()','primary')+
  btn('Replay High Choir','choirEncore()','small')+
  '<small>Keep your title, party and first victory portrait.</small></div>')
}
function choirEncore(){
 if(!S.flags.coda||S.i!==7||B)return;
 S.choir=0;save();hud();interact('light')
}
function choirMemory(){
 if(S.crests===8)return [];
 const pair=[4,0];
 if(!S.choir&&!S.flags.mirrorArgument)return [
  ['Behind the mirror','The jars are wired in pairs. Yours hangs beside the one marked ADA. You start to wind the handle under her name.'],
  [4,'Get your hand off that. You were going to leave your voice in there and give me hers, weren’t you?',{pair,expression:'angry'}],
  [0,'I can still whistle. After the bell, I didn’t think anyone else missed it.',{pair,expression:'hurt'}],
  [4,'I’ve left your part empty every night since we sailed. Don’t you dare tell me I haven’t missed it.',{pair,expression:'angry'}],
  [10,'She’s gone up to the fourth seat. Here, try the first key. You’ll need all four to open both jars.']
 ];
 if(S.choir===3&&S.flags.mirrorArgument&&!S.flags.mirrorRepaired)return [
  [0,'I’m sorry. I thought if I could give your mum’s voice back to you, I’d mind a little less about mine.',{pair,expression:'hurt'}],
  [4,'It’s Mum’s voice. It belongs to her. I think it took me all eight islands to work that out.',{pair,expression:'guarded'}],
  [4,'I’m still cross with you. Move over. You’ve tied that scarf wrong again.',{pair,expression:'open'}]
 ];
 return []
}
function mirrorScene(){
 return [
  ['The fourth key','The mirror swings out. A man sits on the floor, tying a bow with one gloved hand.'],
  [0,'You fixed my whistle. You were standing right beside me when I tried to sing.',{pair:[0,15],expression:'hurt'}],
  [15,'I came to mend your bell. Then I saw the sea reach the second step of your pier. I left the line to the tower open.',{pair:[0,15],expression:'guarded'}],
  [0,'You told me to leave a space.',{pair:[0,15],expression:'resolved'}],
  [15,'So they’d know it was their turn. Yes. And I’ve been filling every inch of it.',{pair:[0,15],expression:'hurt'}]
 ]
}
function valeYields(){
 const b=books[7];
 fieldScene([[15,crestLines[7],{changed:true,expression:'hurt'}],
  [15,b.finale[0],{changed:true}],
  ['Two jars','Vale takes off his glove. On his palm he’s written three words in fading ink. “Cut the line.”'],
  ...crossingMemory(7),
  [15,b.finale[1],{changed:true,expression:'resolved'}],
  [18,S.choir<4?'The High Choir still has the keys. They’re expecting you downstairs.':'I held the door for you. Poppy put a brick under it. I keep forgetting we can do things like that.',{changed:true}]
 ],journal,'Find the lighthouse',8,false)
}
// A suspended old Orison encounter should open the song with the same party,
// inventory, earned crests and progress. Previous captures stay in their slots.
function resumeLantern(){
 if(S.crests!==8||S.flags.coda)return false;
 const battle=S.battle,oldFight=battle?.kind==='wild'&&battle.foes?.[0]?.id===50;
 if(battle&&!oldFight)return false;
 if(!oldFight&&!S.flags.orisonFreed&&!S.caught.includes(50))return false;
 if(oldFight){B=S.battle=null;busy=false;S.choir=4;healAll()}
 showMap();
 if(S.flags.orisonFreed||S.caught.includes(50))finale();
 else beginLastVerse();
 return true
}
function beginLastVerse(){
 if(B||mode!=='map'||S.i!==7||S.crests!==8||S.choir<4)return;
 if(S.flags.coda)return openLanternSong();
 if(S.flags.orisonFreed)return finale();
 // If a reload interrupted Vale’s choice, recover it at the lantern.
 const unfinished=typeof S.valeVisit!=='boolean'?crossingMemory(7):[];
 reelStart('The last verse',8,[
  ...unfinished,
  ['The lantern','The Dawn Crest turns in the lock. You fit your scarf pin into the little nick on the brass plate. The lid of your jar lifts.'],
  [0,()=>{whistle();return 'You try singing your name. It comes out as a cough. You take a breath. “'+player()+'.”'},{partner:originalMate(),expression:'open'}],
  [4,'Funny. I remembered it higher.',{pair:[4,0],expression:'laughing'}],
  [4,'I’m going to open Mum’s jar now. Could you hold my hand?',{pair:[4,0],expression:'hurt'}],
  ['Ada','There’s a sound like someone trying not to wake a sleeping child. A breath brushes Mira’s ear. Then it’s gone.'],
  [4,'I think I’d like to hear something she never heard. Will you start us off?',{partner:originalMate(),expression:'resolved'}],
  ['Orison','The glass is open. Orison is still trembling inside. Leave a space after each note. Let the others answer.',{focus:[wildlingSrc(50)]}]
 ],openLanternSong,{ok:'Raise your whistle',exit:closeUI})
}

// Each real companion, including repeats and the reserve, contributes a star.
// Group them into a few simultaneous parts so a full collection stays musical.
let lanternSong=null;
function openLanternSong(){
 const crew=S.team.concat(S.reserve).slice().sort((a,b)=>Number(!!b.first)-Number(!!a.first));
 const tune=motif().slice();
 lanternSong={crew,tune,step:0,replay:!!S.flags.coda};
 const lights=crew.map((m,i)=>{
  const angle=i*2.39996,dist=31+16*Math.sqrt((i+.5)/crew.length);
  const x=50+Math.cos(angle)*dist,y=50+Math.sin(angle)*dist;
  return '<i data-answer="'+i%3+'" title="'+safeText(name(m))+'" style="left:'+x+'%;top:'+y+'%;--hue:'+accents[affinity[m.id]]+';--lag:'+(i%15*.032)+'s"></i>'
 }).join('');
 const faces=crew.slice(0,6).map((m,i)=>'<span data-answer="'+i%3+'">'+img(m.id,'',safeText(name(m)))+'</span>').join('');
 const keys=pipeNames.map((label,j)=>'<button onclick="singToOrison('+j+')" aria-label="Play '+label+'">'+label+'</button>').join('');
 const notes=tune.map(n=>'<span>'+pipeNames[n]+'</span>').join('');
 modal('The last verse',`<div id="lastVerse" data-step="0">
  <div class="lanternDawn"><div class="lanternHalo" aria-hidden="true">${lights}</div>${img(50,'lanternSpirit')}<div class="lanternFriends">${faces}</div></div>
  <p id="answeringVoices"></p>
  <div class="lanternStaff" aria-label="Your whistle">${notes}</div>
  <p id="lanternPrompt" role="status"></p>
  <div id="lanternPlaying">
   <div class="lanternKeys">${keys}</div>
   <button class="lanternListen" onclick="listenLantern()">${ico('note')} My whistle</button><button id="lanternSound" class="lanternListen" onclick="toggleLanternSound()">${sound?ico('sound')+' Sound on':ico('mute')+' Quiet'}</button>
  </div>
  <div id="lanternDone" hidden>${btn(S.flags.coda?'Back to the sea':'Leave the lantern open','finishLastVerse()','primary wide')}</div>
 </div>`,leaveLantern);
 drawLanternSong();listenLantern()
}
function leaveLantern(){
 if(lanternSong?.step===3)return finishLastVerse();
 lanternSong=null;closeUI()
}
function toggleLanternSound(){
 setSound(!sound);
 $('lanternSound').innerHTML=sound?ico('sound')+' Sound on':ico('mute')+' Quiet';
 if(sound)listenLantern()
}
function listenLantern(){
 if(!lanternSong||lanternSong.step===3)return;
 whistle(lanternSong.tune);
 if(!motionLow)over.querySelectorAll?.('.lanternStaff span')?.forEach((el,j)=>{
  el.animate([{transform:'scale(1)'},{transform:'scale(1.18)',background:'#fff4a8',color:'#142d43'},{transform:'scale(1)'}],{duration:230,delay:j*190})
 })
}
function drawLanternSong(missed=false){
 const {step,crew,tune}=lanternSong,done=step===3;
 $('lastVerse').dataset.step=step;
 const voices=crew.filter((_,i)=>i%3<step).length;
 $('answeringVoices').textContent=step?voices+' of '+crew.length+' '+(crew.length===1?'voice':'voices')+' answering':firstMate()+' is listening';
 $('lanternPrompt').textContent=done?'The glass falls away. Orison sings back.':(missed?'The others will wait. Try ':'Play ')+pipeNames[tune[step]]+' · '+(step+1)+' of 3';
 $('lanternPlaying').hidden=done;
 $('lanternDone').hidden=!done;
 over.querySelectorAll?.('.lanternStaff span')?.forEach((el,i)=>{
  el.dataset.played=i<step?'yes':i===step?'next':'no';
  el.textContent=(i<step?'✓ ':'')+pipeNames[tune[i]]
 })
}
function singToOrison(note){
 if(!lanternSong||!Number.isInteger(note)||!pipes[note]||lanternSong.step>=3)return;
 const {crew,tune,step,replay}=lanternSong;
 whistle([note]);
 if(tune[step]!==note){drawLanternSong(true);return}
 // The lead breathes alone, then three ranges sing back in fifths and octaves.
 const parts=[0,0,0];
 crew.forEach((m,i)=>{if(i%3<=step)parts[affinity[m.id]%3]++});
 const total=parts.reduce((s,v)=>s+v,0);
 parts.forEach((n,i)=>{if(n)seaScore.fx('voices',pipes[note]*[.5,.75,1][i],.76,.083*Math.sqrt(n/total),.23+i*.05)});
 lanternSong.step++;
 if(lanternSong.step===3){
  if(!replay){register(50,false);S.flags.orisonFreed=1;save()}
  whistle(tune,false,.65);
  seaScore.fx('strings',pipes[note]/4,1.85,.058,.69)
 }
 drawLanternSong()
}
function finishLastVerse(){
 if(lanternSong?.step!==3)return;
 const replay=lanternSong.replay;lanternSong=null;
 if(replay)return closeUI();
 finale()
}
function finale(){
 reelStart('The last verse',8,[
  ['Two voices','Orison takes one bright step into the air. Below, Umbrelune rolls onto its back. Between them there’s just enough room for your name.',{focus:[wildlingSrc(49),wildlingSrc(50)],wideShot:true,notes:[220,330,440,494,659,784,988]}],
  [4,'Leave a space. That’s how they know it’s their turn.',{partner:originalMate(),expression:'resolved'}],
  ['The Singing Sea','The glass comes apart like a dandelion. Across eight islands, voices fall like seeds. In Bellhaven a baker hears his daughter laugh for the first time in three mornings.',{bg:2}],
  [5,'I wrote “all safe” while your mother was still out there. I took her call out of the log because I’d told the fleet to turn back.',{bg:2,pair:[4,5],reaction:2,expression:'hurt'}],
  ['The harbour steps','Orlo folds his captain’s coat and lays it beside the log. Mira turns the book round so he can reach it.',{bg:2}],
  [4,'Then write it again. Properly, this time. Leave a page at the back for the names we don’t have yet.',{bg:2,pair:[4,5],reaction:1,changed:true,expression:'resolved'}],
  [4,()=>S.chapter[0]?.choice===0?'Look. That rubbing you gave me fits the nameplate exactly. I think I know what to call our boat.':'Nell recast the old bell. She left the scratch marks in. Mum always said good things ought to show where they’d been.',{bg:2}],
  ...(S.flags.harbourSafe?[[4,'Seven boats at the pier. Every one of them flying a scrap of our ribbon. Nell has hung a spoon from her mast.',{bg:2,partner:roofFamily()?.id||10}]]:[]),
  ...homeward(),...valeAfter(),...watchCoda(),
  ...(S.flags.flotilla?[[4,'We put the little boats out again last night. Eight lights, all the way home. I left one place at the front for yours.',{bg:2}]]:[]),
  ...(S.flags.lastRun?[[38,'We’ll get the families to the launch. Dad’s driving. He insists on slowing down for custard, even on the express.',{bg:stopArt(0)}]]:stamps()>=1?[[32,'I saved you the ninth envelope. When you get back, let’s finish the run together.',{bg:stopArt(0)}]]:[]),
  [0,()=> 'Mira takes a breath and leaves a gap. You start together. For once there are two of you singing “'+player()+'”.',{bg:2,pair:[4,0],changed:true,expression:'laughing'}],
  ['One year later',()=>player()+' and Mira set sail aboard the Lark. Behind them the town rings eight bells. The ninth comes from below the waves.',{bg:2,focus:['dawn/ship.webp'],notes:motif().map(n=>pipes[n])}]
 ],()=>{
  S.flags.coda=1;travel(0);clearToast();save();
  msg('High Choir Champion','<h3>'+player()+'</h3><p class="mt">Eight crests • '+guideCount()+' wildlings recorded • '+S.won+' victories</p><p>The festival is yours. Who will you visit first?</p>'+encoreChoices(),closeUI,'Keep exploring')
 },{ok:'Set sail'})
}
