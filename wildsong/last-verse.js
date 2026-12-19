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
 return 'Take your Dawn Crest to the lighthouse. Mira’s crew is waiting to help you free Orison.'
}
function visitLantern(){
 if(S.crests<8&&!has('deep'))return hint(18,'The Crest League is waiting for a sign from the lion in the Prism vault.');
 if(S.choir<4)return choirScene();
 if(S.crests<8)return hint(4,sunspireClue('gym'));
 if(!S.flags.coda)return beginLastVerse();
 modal('The open lantern','<div class="stack"><div class="dialogue">'+img(50)+'<p>Orison patrols the open crossing. You can change which migration route you guide at any time.</p></div>'+
  btn(passageLabel()+' · Change route','changePassage()','small sea')+
  btn(ico('crest')+' Replay the rescue','beginLastVerse()','primary')+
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
  [0,'That file. The teeth match the cuts on the chain in Bellhaven.',{pair:[0,15],expression:'hurt'}],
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
// A suspended old Orison encounter should resume the rescue with the same party,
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
 if(S.flags.coda)return openLanternRescue();
 if(S.flags.orisonFreed)return finale();
 // If a reload interrupted Vale’s choice, recover it at the lantern.
 const unfinished=typeof S.valeVisit!=='boolean'?crossingMemory(7):[];
 reelStart('The last crossing',8,[
  ...unfinished,
  ['The lantern','The Dawn Crest turns. The side channels open and the water falls a foot. Orison keeps one wing wedged under the iron gate.'],
  [0,()=>firstMate()+' spots two groups from the sill. Chicks on the high ledge. A shoal in the spillway.',{partner:originalMate(),expression:'open'}],
  [4,'I’ve got two crews. Pick the crossing you’ll lead. I’ll take the other. Both groups get home.',{pair:[4,0],expression:'resolved'}],
  ...chooseCrossingRows(),
  [4,()=>S.firstPassage===1?'I’ll get the chicks airborne. Show the shoal where the current bends.':'I’ll take the boats. Get the chicks clear of that updraft.',{partner:originalMate(),expression:'resolved'}],
  ['Orison','Orison looks back at the smallest one. Get the families clear, then brace the gate so Orison can pull its wing free.',{focus:[wildlingSrc(50)]}]
 ],openLanternRescue,{ok:'Lead the rescue',exit:closeUI})
}

// Every companion, including reserves and repeats, gets a light at the gate.
// The route chosen with Mira changes the rescue. A replay uses today's patrol.
let lanternRescue=null;
function openLanternRescue(){
 if(B||mode!=='map'||!onMainland()||S.i!==7||S.crests!==8||S.choir<4)return;
 const crew=S.team.concat(S.reserve).sort((a,b)=>Number(!!b.first)-Number(!!a.first));
 const sea=(S.flags.coda?S.patrolRoute:S.firstPassage)===1;
 const actions=sea?[
  ['drop','Open the sluice','The current is dragging the shoal under the gate. Open a way into the calm water.'],
  ['sun','Light the channel','The water is still. A little Bubbler circles the boat, waiting for a light to follow.']
 ]:[
  ['wind','Lower the sail','The wind pins the chicks to the ledge. Drop the sail across the gap to shelter them.'],
  ['leaf','Extend the perch','The last chick is too small to make the jump. Slide the oar out under its feet.']
 ];
 actions.push(['crest','Brace the gate','Both crews are clear. Take the weight off Orison’s wing and set the catch.']);
 lanternRescue={owner:S,crew,actions,step:0,replay:!!S.flags.coda};
 const lights=crew.map((m,i)=>{
  const angle=i*2.39996,dist=31+16*Math.sqrt((i+.5)/crew.length);
  const x=50+Math.cos(angle)*dist,y=50+Math.sin(angle)*dist;
  return '<i data-answer="'+i%3+'" title="'+safeText(name(m))+'" style="left:'+x+'%;top:'+y+'%;--hue:'+accents[affinity[m.id]]+';--lag:'+(i%15*.032)+'s"></i>'
 }).join('');
 const faces=crew.slice(0,6).map((m,i)=>'<span data-answer="'+i%3+'">'+img(m.id,'',safeText(name(m)))+'</span>').join('');
 const controls=actions.map(([icon,label],j)=>'<button id="rescueStep'+j+'" onclick="rescueAtGate('+j+')" disabled>'+ico(icon)+label+'</button>').join('');
 modal('The last crossing',`<div id="lastVerse" data-step="0">
  <div class="lanternDawn"><div class="lanternHalo" aria-hidden="true">${lights}</div>${img(50,'lanternSpirit')}
   <div class="lanternFlight ${sea?'seaRoute':'highRoute'}">${img(sea?20:10)}</div><div class="lanternFriends">${faces}</div>
  </div>
  <p id="rescueCrew"></p>
  <p id="lanternPrompt" role="status"></p>
  <div id="lanternPlaying">${controls}</div>
  <div id="lanternDone" hidden>${btn(S.flags.coda?'Back to the sea':'Open the crossing','finishLastVerse()','primary wide')}</div>
 </div>`,leaveLantern);
 showGateRescue()
}
function leaveLantern(){
 if(lanternRescue?.step===3)return finishLastVerse();
 lanternRescue=null;closeUI()
}
function showGateRescue(){
 const {step,crew,actions}=lanternRescue,done=step===3;
 $('lastVerse').dataset.step=step;
 const helpers=crew.filter((_,i)=>i%3<step).length;
 $('rescueCrew').textContent=step?helpers+' of '+crew.length+' helping at the gate':firstMate()+' takes the lead';
 $('lanternPrompt').textContent=done?'The chain holds. Orison folds its wings.':actions[step][2];
 $('lanternPlaying').hidden=done;
 $('lanternDone').hidden=!done;
 actions.forEach(([icon,label],i)=>{
  const el=$('rescueStep'+i);el.disabled=i!==step;
  if(i<step){el.innerHTML=ico('check')+label;el.classList.toggle('secured',true)}
 });
 if(step)(done?$('lanternDone').querySelector('button'):$('rescueStep'+step)).focus?.({preventScroll:true})
}
function rescueAtGate(step){
 const r=lanternRescue;
 if(!r||r.owner!==S||step!==r.step||step>=3||mode!=='map'||B||!onMainland()||S.i!==7||S.crests!==8||S.choir<4||!over.innerHTML.includes('id="lastVerse"'))return;
 if(++r.step===3&&!r.replay){register(50,false);S.flags.orisonFreed=1;save()}
 showGateRescue()
}
function finishLastVerse(){
 if(lanternRescue?.step!==3||lanternRescue.owner!==S||!over.innerHTML.includes('id="lastVerse"'))return;
 const replay=lanternRescue.replay;lanternRescue=null;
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
  ['One year later',()=>player()+' and Mira set sail aboard the Lark. Behind them the new tide gates open. This time the young cross first.',{bg:2,focus:['dawn/ship.webp']}]
 ],()=>{
  S.flags.coda=1;travel(0);clearToast();save();
  msg('Crest League Champion','<h3>'+player()+'</h3><p class="mt">Eight crests • '+guideCount()+' wildlings recorded • '+S.won+' victories</p><p>'+passageReport()+'</p>'+encoreChoices(),closeUI,'Keep exploring')
 },{ok:'Set sail',feature:'home'})
}
