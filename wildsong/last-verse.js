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
 if(id==='exit')return 'Leave the Prism vault. Take the route chart to the Crest League at the lighthouse.';
 if(id==='gym')return 'You have all four keys. Take them to Vale’s hall in '+wardNames(7)[5]+'. Rest at the spring before the match.';
 if(S.choir<4)return 'Meet '+league[S.choir][0].split(' • ').at(-1)+' at the lighthouse. You can rest and change partners between matches.';
 return 'Take your Dawn Crest to the lighthouse. You’ll need the three notes of your whistle.'
}
function visitLantern(){
 if(S.crests<8&&!has('deep'))return hint(18,'The Crest League is waiting for a sign from the lion in the Prism vault.');
 if(S.choir<4)return choirScene();
 if(S.crests<8)return hint(4,sunspireClue('gym'));
 if(!S.flags.coda)return beginLastVerse();
 modal('The open lantern','<div class="stack"><div class="dialogue">'+img(50)+'<p>Orison patrols the open crossing. You can change which migration route you guide at any time.</p></div>'+
  btn(passageLabel()+' · Change route','changePassage()','small sea')+
  btn(ico('note')+' Call Orison again','beginLastVerse()','primary')+
  btn('Replay Crest League','choirEncore()','small')+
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
  ['Behind the mirror','A narrow hatch opens above the gate. A single harness hangs beside it. The buckle is stamped A. LARK.'],
  [4,'Take that off. You were going to climb out there alone, weren’t you?',{pair,expression:'angry'}],
  [0,'Orison’s wing is slipping. I can get a line around the hinge.',{pair,expression:'hurt'}],
  [4,'And I’m supposed to stand on the pier again and wait for somebody to come back?',{pair,expression:'angry'}],
  [10,'She’s gone up to the fourth seat. Four keys will take the load off that hinge. You can start with mine.']
 ];
 if(S.choir===3&&S.flags.mirrorArgument&&!S.flags.mirrorRepaired)return [
  [0,'I put the harness back. I’m sorry, Mira. I should have asked for help.',{pair,expression:'hurt'}],
  [4,'Mum had a whole crew once. It took me eight islands to get one of my own.',{pair,expression:'guarded'}],
  [4,'Move over. You’ve tied that scarf wrong again.',{pair,expression:'open'}]
 ];
 return []
}
function mirrorScene(){
 return [
  ['The fourth key','The mirror swings out. A man sits on the floor, tying a bow with one gloved hand.'],
  [0,'You fixed my whistle. You filed through the chain in Bellhaven too.',{pair:[0,15],expression:'hurt'}],
  [15,'The tide reached the second step. I knew you’d ring that bell and open the floodgate. I couldn’t lose another crew.',{pair:[0,15],expression:'guarded'}],
  [0,'Come look through the glass. Count the tracks on our side of the gate.',{pair:[0,15],expression:'resolved'}],
  [15,'Little ones. All of them. I thought the adults had taken them through.',{pair:[0,15],expression:'hurt'}]
 ]
}
function valeYields(){
 const b=books[7];
 fieldScene([[15,crestLines[7],{changed:true,expression:'hurt'}],
  [15,b.finale[0],{changed:true}],
  ['The last order','Vale takes off his glove. On his palm he’s written three words in fading ink. “Cut the line.”'],
  ...crossingMemory(7),
  [15,b.finale[1],{changed:true,expression:'resolved'}],
  [18,S.choir<4?'The Crest League still has the keys. They’re expecting you downstairs.':'I held the door for you. Poppy put a brick under it. I keep forgetting we can do things like that.',{changed:true}]
 ],journal,'Find the lighthouse',8,false,'memory')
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
 reelStart('The last crossing',8,[
  ...unfinished,
  ['The lantern','The Dawn Crest turns. The side channels open and the water falls a foot. Orison keeps one wing wedged under the iron gate.'],
  [0,()=>{whistle();return firstMate()+' calls from the sill. Two groups answer. Chicks on the high ledge. A shoal in the spillway.'},{partner:originalMate(),expression:'open'}],
  [4,'I’ve got two crews. Pick the crossing you’ll lead. I’ll take the other. Both groups get home.',{pair:[4,0],expression:'resolved'}],
  ...chooseCrossingRows(),
  [4,()=>S.firstPassage===1?'I’ll get the chicks airborne. Show the shoal where the current bends.':'I’ll take the boats. Get the chicks clear of that updraft.',{partner:originalMate(),expression:'resolved'}],
  ['Orison','Orison looks back at the smallest one. Give your three-part rescue call. Let the crew take the weight before it lets go.',{focus:[wildlingSrc(50)]}]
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
 modal('The last crossing',`<div id="lastVerse" data-step="0">
  <div class="lanternDawn"><div class="lanternHalo" aria-hidden="true">${lights}</div>${img(50,'lanternSpirit')}<div class="lanternFriends">${faces}</div></div>
  <p id="answeringVoices"></p>
  <div class="lanternStaff" aria-label="Your whistle">${notes}</div>
  <p id="lanternPrompt" role="status"></p>
  <div id="lanternPlaying">
   <div class="lanternKeys">${keys}</div>
   <button class="lanternListen" onclick="listenLantern()">${ico('note')} My whistle</button><button id="lanternSound" class="lanternListen" onclick="toggleLanternSound()">${sound?ico('sound')+' Sound on':ico('mute')+' Quiet'}</button>
  </div>
  <div id="lanternDone" hidden>${btn(S.flags.coda?'Back to the sea':'Open the crossing','finishLastVerse()','primary wide')}</div>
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
 $('lanternPrompt').textContent=done?'The last family is across. Orison lets go.':(missed?'The others will wait. Try ':'Play ')+pipeNames[tune[step]]+' · '+(step+1)+' of 3';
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
 reelStart('The last crossing',8,[
  ['The last crossing','The chain catches. Orison eases out from under the gate. For the first time in twelve years it folds both wings.',{focus:[wildlingSrc(49),radianceArt(50)],wideShot:true,notes:[220,330,440,494,659,784,988]}],
  [4,()=>S.firstPassage===1?'You should have seen the first chick. It climbed onto Orison’s back and refused to get off.':'That little Bubbler led the boats home. Even the ones with engines.',{partner:originalMate(),expression:'resolved'}],
  ['Bellhaven','A line of wet footprints runs from the pier to the bakery. Beside each little print is a big one.',{bg:2}],
  [5,'I wrote “all safe” while your mother was still out there. I took her call out of the log because I’d told the fleet to turn back.',{bg:2,pair:[4,5],reaction:2,expression:'hurt'}],
  ['The harbour steps','Orlo folds his captain’s coat and lays it beside the log. Mira turns the book round so he can reach it.',{bg:2}],
  [4,'Then write it again. Properly, this time. Leave a page at the back for the names we don’t have yet.',{bg:2,pair:[4,5],reaction:1,changed:true,expression:'resolved'}],
  [4,()=>S.chapter[0]?.choice===0?'Look. That rubbing you gave me fits the nameplate exactly. I think I know what to call our boat.':'Nell recast the old bell. She left the scratch marks in. Mum always said good things ought to show where they’d been.',{bg:2}],
  ...(S.flags.harbourSafe?[[4,'Seven boats at the pier. Every one of them flying a scrap of our ribbon. Nell has hung a spoon from her mast.',{bg:2,partner:roofFamily()?.id||10}]]:[]),
  ...reunionLine(),...homeward(),...valeAfter(),...watchCoda(),
  ...(S.flags.flotilla?[[4,'We put the little boats out again last night. Eight lights, all the way home. I left one place at the front for yours.',{bg:2}]]:[]),
  ...(S.flags.lastRun?[[38,'We’ll get the families to the launch. Dad’s driving. He insists on slowing down for custard, even on the express.',{bg:stopArt(0)}]]:stamps()>=1?[[32,'I saved you the ninth envelope. When you get back, let’s finish the run together.',{bg:stopArt(0)}]]:[]),
  [0,()=> 'Mira writes two names in the harbour log. “Captains of the Lark, Mira and '+player()+'”.',{bg:2,pair:[4,0],changed:true,expression:'laughing'}],
  ['One year later',()=>player()+' and Mira set sail aboard the Lark. Behind them the new tide gates open. This time the young cross first.',{bg:2,focus:['dawn/ship.webp'],notes:motif().map(n=>pipes[n])}]
 ],()=>{
  S.flags.coda=1;travel(0);clearToast();save();
  msg('Crest League Champion','<h3>'+player()+'</h3><p class="mt">Eight crests • '+guideCount()+' wildlings recorded • '+S.won+' victories</p><p>'+passageReport()+'</p>'+encoreChoices(),closeUI,'Keep exploring')
 },{ok:'Set sail',feature:'home'})
}
