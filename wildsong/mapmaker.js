'use strict';
function linnIntro(){
 const echo=S.chapter?.[3]?.choice;
 fernStory(0,[
  ['One house, two letters','Two envelopes lie open on the counter. They bear the same name, the same date and two different addresses.'],
  [75,'If you’re here for breakfast you’ll have to move the maps. If you’re here for the maps, have some breakfast.'],
  [0,'Which side of the river is this?'],
  [75,'West. Always has been. Only my brother sent me this. “Dear Linn, quit telling people I was born on the wrong bank.”'],
  [75,echo===0?'Kit tuned his half of this earring at the well. Now I can hear what the trees heard.':echo===1?'Yara showed me the rings you copied. One ran right through our kitchen.':'Kit wears one of Mum’s earrings on his uniform. When he’s close, mine picks up the most peculiar things.'],
  ['From the earring','A kettle whistles. A boy yells over the rain. “Linn, get your feet off the ground!”',{notes:[392,587,740,494],bg:canopyArt(6)}],
  [75,'That was the night of the Squall. I remember the kettle falling over. I don’t remember what happened after.'],
  [75,'Come up to the roof. I need to know you can handle the change. In the storm, the slower partner gets to go first.',{bg:canopyArt(5),partner:133}]
 ],()=>forestDuel(0),'Spar with Linn',()=>fernRoom(0))
}
function linnAfter(){
 const f=grove();healAll();save();
 if(f.linn>1)return msg('Linn’s rematch','Your team is rested. Four sunseeds are tucked under your cup.',fernBook,'Back to the grove');
 fernStory(0,[
  [75,'When the thunder started, I remember three things going missing. My spoon, Kit’s boat and a seed as big as a hen’s egg.'],
  [75,'Look for them at the farm, the nursery and the mill. Each one will let you into a different memory.'],
  [75,'Wear my earring. Where a tree shows its rings, you can step between today and the night of the Squall. If you find my brother up there, tell him I looked for him.']
 ],fernBook,'Choose a trail')
}
const lostVoices=[
 [[81,'One for the kettle. One for Kit. One more if he promises to stop whistling.'],[81,'If I tap this spoon on the chimney, maybe he’ll hear it.'],['On the roof','Bumblet lands on Linn’s hand. The brass rings three times. Something huge below the house taps back.',{notes:[587,587,587],partner:135}]],
 [[20,'An oak seed split the kitchen tiles right down the middle. I was here with a broom, trying to sweep up an entire tree.'],[77,'What did it grow into?'],[20,'Legs, I think. The last I saw of the place, I was standing in a very clean square of dirt.']],
 [[82,'I put my boat in the gutter. I thought if I followed it I’d get down to the mill.'],[82,'But the boat went up the drainpipe. Then the whole river went under the house.'],['Under the stairs','A small hand grabs the hem of a yellow scarf. The other holds a little wooden mast.']],
 [[82,'Linn, get your feet off the ground!'],[81,'Get up here, you idiot! Give me your hand.'],['At the window','The floor tips. Kit’s boat slips through a crack. Beneath the window a forest of pink flowers rises out of the river.',{shake:true,notes:[392,494,587,784]}],[82,'Look! It’s carrying the house!'],[81,'If Mum asks, you did this.'],[82,'Can I tell her twice?']]
];
const keepsakeText=['Linn tapped a silver spoon on the chimney. Three knocks came back.','Alder saw an oak seed put roots through the kitchen floor.','Kit’s toy boat went up the drainpipe as the river passed under the house.'];
function fernAlbum(){
 const f=grove();
 modal('Memory book','<div class="stack"><div class="fernCover"><h3>Night of the Squall</h3></div>'+
 keepsakeText.map((t,i)=>'<button class="caseLine" onclick="'+(f.clear&1<<i?'readGrove('+i+')':f.jobs&1<<i?'startSky('+i+')':'toFern('+(i+1)+')')+'"><img alt="" src="fern/p'+(i+1)+'.webp"><span>'+groves[i+1][1]+'<small>'+(f.clear&1<<i?t:'Reach the house on '+skyNames[i]+'.')+'</small></span>'+ico(f.clear&1<<i?'book':'pin')+'</button>').join('')+
 (f.clear&8?btn('See the crossing again','readGrove(3)','sea'):'')+btn('Return to grove','fernBook()','small')+'</div>',fernBook)
}
function readGrove(k){fernStory(6,lostVoices[k],fernAlbum,'Close memory',fernAlbum)}
let printList=[];
function sortTracks(){
 const f=grove();
 if((f.clear&7)!==7)return fernStory(4,[[79,'I was tracking a Spuddle when I found a set of prints big enough to sleep in.',{partner:139}],[79,'Bring me the memories from all three trails. I think your house made those prints.']],fernBook,'Look for memories');
 printList=[];
 fernStory(4,[[79,'Three things came loose when your house crossed the river. A piece of them stayed behind at each spot.'],[79,'Which thing belongs with which mark? My uncle Penn needs proof before he’ll let us up to the Crown.']],evidenceBoard,'Match the marks')
}
function evidenceBoard(bad=false){
 const n=printList.length;
 festivalPanel('The tracks','<div class="stack"><div class="fernCover cap"><h3>Three marks in the mud</h3></div>'+
 ['Splinter of a mast','Dent in the chimney','Crack in a floor tile'].map((m,i)=>'<div class="evidence '+(i===n?'next':'')+'"><b>'+m+'</b><span>'+(i<n?fernClues[printList[i]]:'?')+'</span></div>').join('')+
 '<p>'+(bad?'One is out of place. Check the memories and try again.':n===3?'Show Pipkin your matches.':'Pick the keepsake that left the highlighted mark.')+'</p>'+
 (n<3?fernClues.map((t,k)=>btn(['Silver spoon','Oak seed','Toy boat'][k],'setEvidence('+k+')','small sea',printList.includes(k))).join(''):btn('Show Pipkin','setEvidence(3)','primary'))+
 '<div class="grid">'+btn('Undo','setEvidence(-1)','small',n===0)+btn('Recall','recallProof()','small sea')+'</div></div>',()=>fernRoom(4))
}
function recallProof(){modal('Remember','<div class="stack">'+keepsakeText.map(t=>'<p>'+t+'</p>').join('')+btn('Return to the tracks','evidenceBoard()','primary')+'</div>',()=>evidenceBoard())}
function setEvidence(i){
 if(i<0)printList.pop();
 else if(i===3){
  if(printList.join('')!=='201'){printList=[];return evidenceBoard(true)}
  const f=grove();if(!f.proof){f.proof=true;addSun(5)}
  return fernStory(4,[[79,'One mast in the east. A dent on the west bank. And the seed right in the middle.'],[75,'There’s a fourth track. It looks like a hoof.'],[79,'Uncle Penn scratched it out. I put it back in. Tell him he’s terrible at drawing mud.']],()=>toFern(5),'Follow the tracks')
 }else if(!printList.includes(i))printList.push(i);
 evidenceBoard()
}
function pennIntro(){
 fernStory(5,[[80,'You’ve drawn a road through the middle of the river. A fine way to drown a traveller.'],[75,'I know that handwriting. You delivered both letters. You knew we’d moved.'],[80,'Vale wanted a route to the animal that carried you. I put the house on the other bank and gave him a map he could spend the rest of his life reading.'],[75,'Didn’t it occur to you to tell us?'],[80,'I went to the door three times. On the third visit your brother answered. He thanked me for saving his life.'],[80,'Go. Have a look at who saved him.']],()=>{grove().gate=1;save();startSky(3)},'Step through the tree')
}
function pennTrial(){
 fernStory(5,[[80,'I’d like you to keep the real map. I need to be sure you can get back across that river when the weather turns.'],[75,'Watch the little sun above his team. The storm reverses speed and strengthens every hit. Penn likes to bring out his slowest partner just before the change.']],()=>forestDuel(1),'Challenge Penn')
}
function pennAfter(){
 healAll();save();
 fernStory(5,[[80,'The animal’s name is Floravelle. When the river took the bank she carried your home across on her antlers.'],[75,'You let us think one of us was lying. Twelve birthdays and we couldn’t even agree on a return address.'],[80,'I was wrong, Linn. I’m sorry.'],[75,'You’d better come over for tea and say that to Kit. Bring your stamp. We’ve got some letters to send.']],()=>toFern(0),'Walk home')
}
function familyTable(){
 const f=grove();let selection;
 fernStory(0,[
  [18,'You found my boat?'],[75,'I went back for you. You know that, don’t you?'],
  [18,'You don’t remember? I held on to your scarf. You dragged me up the stairs by my ears.'],
  [83,'You are still paying for the window.'],
  [18,'Fair. I wrote a new address for us. “Kettle House, whichever bank is dry.”'],
  [80,'We can leave the route off the map and still mark the door. Who should find this place when the next storm comes?'],
  [75,'A shelter for travellers, or a refuge for wildlings? The choice will stay with the house.',{choices:[['Travellers • Free honey cake',()=>{selection=1}],['Wildlings • Glowing visitors',()=>{selection=2}]]}]
 ],()=>{
  if(f.ending||!selection)return fernBook();
  f.ending=selection;f.evening=true;healAll();S.items.prism+=4;
  if(selection===1)f.honey=true;else f.pink=true;
  addSun(10);hud();
  fernStory(0,[
   ['A week later',selection===1?'Every coat hook is taken. Penn is on his knees drawing the children a map of the cake cupboard.':'An Ottle has made a nest in the sugar bowl. Twelve little tails hang down the side.'],
   [18,'We got a letter. It says, “Dear Linn and Kit, please take the kettle off. I can hear it from here.”'],
   [83,'There’s no signature. Just a pink petal.'],
   [20,'Find one on each of the four high trails and take them to the Hollow Crown with Yara’s Grove Crest.'],
   [75,selection===1?'A warm honey cake will be ready after every trail. Take it to your next rematch.':'Every trail you finish will leave a petal whistle at the door. Call a glowing wildling from any habitat.']
  ],fernBook,'Visit the grove')
 },'Decide together')
}
function fernSiblings(){
 const f=grove();
 fernStory(0,[[18,S.chapter?.[3]?.choice===0?'I still tune my badge once a week. Some evenings I get a whole recipe through it.':S.chapter?.[3]?.choice===1?'I put a copy of Yara’s rings in the hall. Now I know where to stand when I’m talking into the badge.':'I wore Mum’s earring to work today. Someone at the tower tried to salute it.'],[83,f.ending===1?'I hope you’ve got room in that uniform for another slice.':'There’s a Spuddle asleep in your cap. You’re going to have to wear the teapot.']],()=>fernRoom(0),'Stay for tea')
}
const canMeetStag=()=>!!S.fern?.ending&&S.crests>=4&&(S.fern.petals&15)===15&&!bookOwn(141);
function fernLegend(){
 const got=bookOwn(141);
 return '<h3>Fernwild</h3><button class="row taleRow" onclick="'+(atFern()?'fernBook()':'entry(141,true)')+'" style="--gem:#f093ae"><span class="rune">'+(bookSeen(141)?img(141):ico('leaf'))+'</span><span><b>'+(bookSeen(141)?'Floravelle':'The walking house')+'</b><small>'+(got?'Caught • Hollow Crown':!S.fern?.linn?'Ask Linn about the two letters.':fernCount(S.fern.petals)+'/4 petals • Hollow Crown')+'</small></span>'+ico(got?'check':'pin')+'</button>'
}
function stagCall(){
 if(bookOwn(141))return fernStory(7,[[83,'She’s back. Every spring, another room on the house.',{partner:141}],[18,'Last year we had two kitchens. I’m hoping for a bath.']],fernBook,'Back to the grove');
 if(!canMeetStag()){
  const f=grove();
  return modal('The flowering crown','<div class="stack"><div class="fernHab hiddenStag" style="--wood:url(fern/r7.webp)">'+img(141)+'</div><p>Carry a pink petal home from each story trail. Finish Linn’s story and bring the Grove Crest.</p>'+
  [...skyNames.slice(0,4),'A home for the house','Grove Crest'].map((n,i)=>'<b>'+ico((i===4?f.ending:i===5?S.crests>=4:f.petals&1<<i)?'check':'pin')+' '+n+'</b>').join('')+btn('Treetop trails','skyList()','primary')+'</div>',()=>fernRoom(5))
 }
 fernStory(7,[['Moonwater','The four petals drift into the pool. The reflection of a tree lifts its head.'],[83,'That’s the sound the house made when I tapped the chimney.',{partner:141,notes:[587,587,587]}],[20,'Guard every third beat. Weaken Floravelle to half health and ring a chime with four Harmony notes.',{partner:141}]],()=>forestDuel(2),'Approach Floravelle')
}
function stagEnd(){
 fernStory(7,[[83,'Somebody’s at the door.'],['Three taps','The sound comes from the very top of the house.',{notes:[587,587,587],partner:141}],[18,'We’re going to need a much bigger door.']],fernBook,'Return home')
}

function forestDuel(k){
 if(!atFern()||B)return;
 const f=grove(),strongest=Math.max(...S.team.map(m=>m.lv));
 if(k===2){if(canMeetStag())startBattle('legend',[141],lim(strongest+2,33,60),'Floravelle',true);return}
 if(k===1){if(f.clear&8&&!f.penn)startBattle('penn',[136,140,138,134],lim(strongest,26,60),'Penn');return}
 startBattle('linn',f.linn?[140,136,134]:[135,133],f.linn?lim(strongest+2,31,60):lim(strongest-2,21,51),'Linn')
}
function forestBattle(){
 if(!atFern())return;
 if(B.kind==='road'&&B.routeId>=14)B.fernView=fernCoach(B.routeId).room;
 if(B.kind==='gym')B.fernView=5;
 if(legendFight()&&opponent().id===141)B.fernView=7;
 if(!['linn','penn'].includes(B.kind))return;
 const f=grove();B.squall={shift:0,ready:1,charges:B.kind==='linn'?2:3};
 if(f.honey){B.h=Math.min(4,B.h+1);delete f.honey}
 B.fernView=B.kind==='linn'?0:5;
 if(B.kind==='penn'){const ace=B.foes.at(-1);ace.ace=true;ace.hp=maxhp(ace)}
 B.log='The storm arrives on turn 3. Tap the sun to change time.'
}
function forestVictory(kind){
 const f=grove();
 if(kind==='penn'){
  f.penn=true;addSun(8);return {title:'The true map',story:'Penn turns his chart over. A house sits among the branches. You earned eight sunseeds.',label:'Take the map',after:pennAfter}
 }
 f.linn=(f.linn||0)+1;addSun(4);return {title:'An ear for thunder',story:'Linn slips four sunseeds into your pocket.',label:'Talk to Linn',after:linnAfter}
}
const inSquall=(t=B?.turn)=>!!B?.squall&&!!((Math.floor((t-1)/2)+B.squall.shift)%2);
function branchPill(){
 const rain=inSquall();
 return '<button class="statusPill eraPill '+(rain?'wet':'')+'" onclick="eraDesk()">'+ico(rain?'volt':'sun')+(rain?'Storm':'Day')+' • '+(B.turn%2?2:1)+'t</button>'
}
function eraDesk(){
 const g=B?.squall;if(!g||busy)return;
 const rain=inSquall();
 modal('Linn’s earring','<div class="stack"><div class="fernCover '+(rain?'wet':'')+'"><h3>'+(rain?'Night of the Squall':'Present day')+'</h3></div>'+
 '<p>The weather changes every two turns. In the storm, slower wildlings act first and both sides deal 35% more damage. Priority moves still go first.</p>'+
 '<div class="eraStrip">'+Array.from({length:4},(_,i)=>'<div class="'+(inSquall(B.turn+i)?'wet':'')+'">'+ico(inSquall(B.turn+i)?'volt':'sun')+(i?'Turn '+(B.turn+i):'Now')+'</div>').join('')+
 '<small>You can flip the weather without spending a turn. The same two-turn rhythm continues. '+g.charges+' uses left.</small>'+
 btn(g.ready>B.turn?'Ready on turn '+g.ready:rain?'Bring back sunlight':'Call the storm','shiftWeather()','primary',!g.charges||g.ready>B.turn)+btn('Back to battle','closeUI()','small')+'</div>')
}
function shiftWeather(){
 const g=B?.squall;if(busy||!g?.charges||g.ready>B.turn)return;
 g.shift++;g.charges--;g.ready=B.turn+2;closeUI();paintEra();flash();song(inSquall()?[587,494,330]:[330,494,587]);
 tell(inSquall()?'Storm • Slower wildlings act first. Hits are stronger.':'Daylight • Normal speed and damage.');save()
}
function paintEra(){
 if(!B?.squall)return;
 const pic=canopyArt(inSquall()?6:B.fernView);
 if($('field').dataset.era!==pic){$('field').dataset.era=pic;$('field').style.backgroundImage='url('+pic+')'}
}
