'use strict';
// The first destination gives a rule. The second supplies the missing piece.
// Each incident has a different interaction and an optional guided solution.
const rescueCases=[
 {actor:4,goal:'Ring the warning',
 start:'A skiff is drifting straight for the rocks. The pilot can’t hear us. See those little pennants? The watch used them before we had bells.',
 a:['Red pennant','Two small red pennants have been stitched to the rope. A brass pin underneath reads “short pulls”.','Begin with two short pulls.'],
 b:['Boathouse','The skiff has lost its sail. Its pilot keeps holding one hand high, then pointing towards the bell.','Finish with a single long pull for a tow.'],
 prompt:'Signal the pilot for a tow.',labels:['Short','Long'],key:[0,0,1],
 solved:'A rope whistles past your ear. Mira catches it with both hands. Together you haul the little skiff into the lee of the bell.',
 end:'I spent all morning wishing Mum could hear me. That pilot heard me. I think I know what I want to do tomorrow.'},
 {actor:18,goal:'Raise the cradle',
 start:'The crane is slipping. There’s a diver in the basket and three flooded tanks at its base. If we balance them, I can get her up.',
 a:['Cargo manifest','One cage of glass has already dropped into the waves. The diver taps her helmet. She points left, then right, then holds two fingers apart.','Each lever transfers one unit from the centre tank to that side.'],
 b:['Depth gauge','You scrape away a crust of barnacles. Three blue lines mark the safe level on three brass gauges.','Leave two units in each tank.'],
 prompt:'Balance the crane. Both levers draw from the centre.',labels:['To port','To starboard'],
 solved:'The cage clears the surface. The diver points down. A second air hose runs straight into the refinery.',
 end:'Her partner is still down there. I’ll keep this pump running while you head inside.'},
 {actor:19,goal:'Fire the kiln',
 start:'The sea is climbing the steps. Vale’s machine might hold it back. Dad built a little one here so I could see what it does.',
 a:['Kiln clock','The first test is stamped at sunset. A ship’s horn was recorded hours later.','The kiln came on before the horn sounded.'],
 b:['Ash ledger','The log ends in a pool of blue glass. A half-melted gear is locked at midnight.','The sea broke the window after the horn. Put the three events in order.'],
 prompt:'Reconstruct the night in order to replay the test.',labels:['Window breaks','Kiln lights','Horn sounds'],key:[1,2,0],
 solved:'Vale presses his palm to the glass. The wall of water outside falls flat. A little boy runs out of the courtyard laughing.',
 end:'Dad, rewind it. Look behind the boy. That’s when the first gate came down.'},
 {actor:11,goal:'Join the memories',
 start:'The memory split down the middle when they cut the tree. Stand on one bank. I’ll stand on the other and read you the rings.',
 a:['West roots','Mira sees a rescue launch leave without Ada. The next ring holds a pen with a silver nib.','Mira saw a launch, then a pen. The first event belongs to her.'],
 b:['East roots','Kit hears the order to turn around and then the sound of paper tearing. Someone pulls a page from the harbour log.','Kit heard an order, then a tear. Alternate the two witnesses.'],
 prompt:'Switch witnesses to line up the two memories.',labels:['Mira','Kit'],key:[0,1,0,1],tape:['Launch departs','Order to turn','Orlo signs','Page torn out'],
 solved:'The halves fit. “All safe” in Orlo’s neat hand. In the margin, scratched out so hard the paper nearly splits, “Ada still calling.”',
 end:'Mira can decide when she wants to read this. Promise me you’ll let her decide.'},
 {actor:16,goal:'Reverse the mill',
 start:'I fitted a switch to every house on the hill. Trouble is, throwing one turns its neighbours on or off too. I should have written that down.',
 a:['West relay','A row of five copper lamps leads from the town to the weather station. The lamps are powered by a single loop of wire.','A switch flips itself and its immediate neighbours.'],
 b:['Blue needle','A blue current races against the gold. Beneath it you hear someone climbing a very long ladder, one rung at a time.','Light all five lamps so the signal can travel both ways.'],
 prompt:'Light the five lamps. Each one flips its neighbours too.',labels:['1','2','3','4','5'],
 solved:'A reply comes from the weather station. “I’ve got your signal! My hands are freezing. Send a rope!” You lower a coil through the trapdoor.',
 end:'That blue wire was meant for emergencies. Someone on that ship kept using it for twelve years.'},
 {actor:4,goal:'Read the ice',
 start:'I used to make Mum say our names backwards on the ferry. She could do the whole crew before we reached the first buoy.',
 a:['Ice lens','A warm hand against the ice wakes a voice. It calls the last passenger first. A brass tag trembles against the wall.','Read the roll in reverse.'],
 b:['Frozen ledger','The passenger list is stuck fast to a blue wall. Every time you blink, the letters move closer.','The written order is Mira, Kip, Orlo, Ada.'],
 prompt:'Call the names in the order the ice will answer.',labels:['Kip','Ada','Mira','Orlo'],key:[1,3,0,2],
 solved:'Four voices answer. Ada’s is the last to fade. Then comes a fifth sound, the little whistle a baby makes through two new teeth.',
 end:'That’s me. She kept a piece of my voice in her pocket. I’ve been sailing with her all this time.'},
 {actor:22,goal:'Lower the lamps',
 start:'We keep losing the tracks when the lighthouse sweeps past. Help me cover the lamps in the right order.',
 a:['Dark lantern','There are two bright beads on the first cord, followed by an empty loop. The flame bends towards the gap.','Start with two lights and a rest.'],
 b:['Moon glass','A trail of crescent prints vanishes under a lantern. You cup your hands over it. Another step appears.','End with a light and two rests.'],
 prompt:'Signal the path. Lower the lamp at each gap.',labels:['Light','Rest'],key:[0,0,1,0,1,1],
 solved:'The last light goes out. A path of golden footprints crosses the black water. For a few steps a second set runs beside your own.',
 end:'There. Umbrelune can see its way back to the channel.'},
 {actor:26,goal:'Launch the fleet',
 start:'The lighthouse is pulling every boat towards its lens. I’ve got one signal flag left. Tell the fleet where to go and I’ll fly it myself.',
 a:['Lower lift','Four rescue crews are waiting for orders. A line has fouled the lift, and the gate only opens from the tower side.','Kit opens the gate before Nell can start the lift.'],
 b:['Signal deck','Lio has the emergency lens. Mira stands on the bow of an orange boat with two hands on the rope of a very small bell.','Once the lift is running, send Lio up with the lens. Then launch Mira.'],
 prompt:'Give the four crews their orders.',labels:['Lio','Kit','Mira','Nell'],key:[1,3,0,2],
 solved:'The lift shudders to life. An orange hull cuts through the wave. Sable pulls off her white gloves and starts hauling people aboard.',
 end:'That’s the first order in twelve years I’d have followed without this uniform. You have my word. We’ll get everyone off the water.'}
];
function trailOpening(){
 const r=rescueCases[S.i];
 return [[r.actor,r.start,{mood:r.actor===4?1:0}],[0,()=>firstMate()+' tugs at the signal cord. The path splits ahead. The ridge has a trainer on watch. Something is moving down by the water.',{partner:lead().id}]]
}
function sceneOnTrail(rows,end=closeUI,label='Continue',leave=true){
 fieldScene(rows,end,label,vaultMode?ch().art:isPassage()?routeArt(S.i):bgLocal(),leave)
}
function lookoutLines(){
 const chosen=chapterState().choice===1?1:0;
 const pair=[
  ['I folded that rubbing into a boat. When we get our skiff home, I’ll float it out to Mum.','Nell pulled a little hook from the bell. It fits the winch on that skiff.'],
  ['Kit still has his uniform. One wave and the whole shift is running to help.','The shoal followed you to the crane. Watch where the bubbles rise.'],
  ['You trusted me with the dates. So here’s what I left out. I was in the kiln room that night.','Dad recognised his handwriting. He’s opened the old furnace for us.'],
  ['Kit’s sister heard us through the badge. She knows which bank holds the torn page.','Yara traced a footpath on the copy you made. It ends at a fresh stump.'],
  ['We saved the recording. Take my lamp for the way back.','The village lights make a map on the snow. One window keeps blinking in time.'],
  ['Thank you for staying. Wren followed the thread while we sat there. She found the missing line.','I’m ready to see that page now. Hold this corner down. My fingers keep shaking.'],
  ['Mira shaded the lantern. The shadow is moving again.','You carried that lamp nice and low. See the crescent in the sand?'],
  ['Mira brought her new boat. There’s room in it for every one of my patrol.','Kit jammed the gate with the spring from his badge. I may have trained him a little too well.']
 ][S.i];
 let lines=[[rescueCases[S.i].actor,pair[chosen],{mood:S.i===5?2:0}]];
 if(S.i===2)lines.push([15,'There were sixty people in that courtyard last time. See the water on the steps? Tell me what you’d give up to keep them dry.']);
 if(S.i===3)lines.push([18,'One tree remembers light. The other remembers sound. Let me take the east bank.']);
 if(S.i===7)lines.push([S.chapter[1]?.choice===0?18:4,S.chapter[1]?.choice===0?'I’ve still got that uniform. The lift guard even saluted.':'The shoal we freed in Coral Key is guiding the boats through the fog.']);
 lines.push([trainerData(0).actor,'I’ll take the first watch. Come practise at the next bend before you go higher. The same conditions apply in the Keeper’s hall.']);
 return lines
}
let fieldPuzzle;
function openRescue(){
 fieldPuzzle={moves:[],lit:[0,0,1,0,0],tanks:[0,6,0],msg:''};renderRescue()
}
function rescueHint(){
 const q=fieldPuzzle,n=S.i;
 if(n===1)return q.tanks[0]<2?0:1;
 if(n===4){
  const path=[[]],seen=new Set();
  while(path.length){
   const p=path.shift(),state=q.lit.slice();
   for(let j of p)for(let k=0;k<5;k++)if(Math.abs(j-k)<=1)state[k]^=1;
   if(state.every(Boolean))return p[0];
   if(seen.has(state.join()))continue;seen.add(state.join());
   for(let j=0;j<5;j++)path.push([...p,j])
  }
  return -1
 }
 return rescueCases[n].key[q.moves.length]
}
function hintRescue(){
 const j=rescueHint();if(j===-1)return openRescue();
 fieldPuzzle.msg='Try '+rescueCases[S.i].labels[j]+'.';renderRescue()
}
function renderRescue(){
 const q=fieldPuzzle,n=S.i,r=rescueCases[n];
 const history=n===1?q.tanks.map((v,j)=>['Port','Centre','Starboard'][j]+' · '+v):n===4?q.lit.map(x=>x?'Lit':'Off'):r.key.map((k,j)=>q.moves[j]==null?'·':r.tape?.[j]||r.labels[k]);
 modal(r.goal,'<div class="stack"><div class="journalArt crisis" style="background-image:linear-gradient(0deg,#061524eb,transparent),url('+routeArt(n)+')"><h3>'+r.prompt+'</h3></div><div class="signalStrip">'+history.map((v,j)=>'<span class="'+((n===4?q.lit[j]:v!=='·')?'lit':'')+'">'+v+'</span>').join('')+'</div><div class="actions">'+r.labels.map((x,j)=>btn(x,'rescueInput('+j+')',n===4&&q.lit[j]?'primary':'')).join('')+'</div><p role="status">'+q.msg+'</p><small>'+r.a[2]+' '+r.b[2]+'</small><div class="grid">'+btn('Start over','openRescue()','small')+btn('Suggest next step','hintRescue()','small sea')+'</div></div>')
}
function rescueInput(j){
 const q=fieldPuzzle,i=S.i,r=rescueCases[i];
 let solved=false;q.msg='';tone(265,.07,.025);
 if(i===1){
  const side=j===0?0:2;
  if(q.tanks[side]===2)q.msg='That side is level. Try the other lever.';
  else{q.tanks[side]++;q.tanks[1]--}
  solved=q.tanks.every(n=>n===2)
 }else if(i===4){
  for(let k=0;k<5;k++)if(Math.abs(j-k)<=1)q.lit[k]^=1;
  solved=q.lit.every(Boolean)
 }else if(r.key[q.moves.length]===j){
  q.moves.push(j);solved=q.moves.length===r.key.length
 }else{q.msg='The crew signals back. Keep your last step and try another.';tone(110)}
 if(!solved)return renderRescue();
 closeUI();fieldPuzzle=null;const rows=[[r.goal,r.solved]];
 if(i===2)rows.push([10,'I remember that little boy. I went straight out to check on him. I never looked past the gate.']);
 rows.push([r.actor,r.end,{mood:i===5?2:i===0?3:0}]);
 if(i===3)rows.push([0,'You slip the damp page into the lining of your coat. The silver ink stains your fingers.',{mood:1}]);
 if(i===5)rows.push([4,'I read what Orlo wrote. I don’t want to hear his reasons yet. First I want to fix the line so nobody can erase another warning.',{mood:3}]);
 sceneOnTrail(rows,()=>{if(!has('rescue')){S.items.brew+=2;S.items.prism+=2;flag('rescue');growBond(lead(),5)}healAll();save();showMap();fieldCue('water');toast('Crew safe • Party rested • Vault path open')},'Bring them home',false)
}
const trainerFaces=[[7,27,32,40,24],[30,41,17,33,23],[25,42,19,34,28],[20,35,11,43,24],[29,16,44,36,25],[21,31,45,37,7],[22,38,46,14,6],[26,18,47,39,23]];
const rosters=[
 [[58,24],[14],[12,10],[18,16],[26,12]],
 [[20,117],[18,7],[26,18],[10,20],[43,12]],
 [[38,128],[22,36],[34,22],[36,19,23],[12,39,20]],
 [[15,194],[30,2],[25,14,1],[32,17],[27,23,2]],
 [[13,150,46],[25,34],[39,13,37],[21,42,11],[35,25,13]],
 [[40,206,255],[21,28],[37,40,45],[27,11,29],[24,41,15]],
 [[33,17,246],[16,32],[42,27,49],[25,35,17],[47,39,33]],
 [[42,45,270],[47,35,23],[27,37,13],[48,44,25],[9,6,3]]
];
const challenges=[
 ['The pennant’s lifting! Try Quickstep in this wind. When I make my third cast, Guard it. That little pause after a perfect block is yours.','I’ve had dough rise faster than you climb. Beat me and I’ll pack two nectars.','I bet you can’t catch the post before breakfast.','I’m training my flight crew. Which of us will land first?','See the flowers bend? There’s a whole team asleep underneath.'],
 ['My sea friends heal on the third turn. Can you stop the tide?','If I win, you’re helping me scrape barnacles.','I keep my lantern lit until the last boat is in. Show me how you look after a crew.','My little swimmer wants to hear the waves again.','See those rocks? I used to count shipwrecks. Now I count rescues.'],
 ['Leave my team on a sliver of health and you’ll feel the heat.','I can balance a jar on my head for exactly three turns.','Dad taught me this one. You’ll have to interrupt me before I forget how it goes.','My best swimmer lives in a volcano. Go on, laugh.','This soot washes out. The look on your face might take longer.'],
 ['The trees learn your last attack. Try two different moves.','Nobody wins a race with the roots. They’ve been here longer.','All these rings remember my old team. Shall we give them a new memory?','Take your time. I have a pot of tea and a very patient ghost.','My little caravan picked up a stowaway. Mind the sparks.'],
 ['The coils drain Charge. Guard when they start to glow.','Rook banned me from the workshop. Apparently the new roof was expensive.','Put your ear to the track. Know what’s coming?','Can we finish before the wind changes direction?','I once ran the whole town on one good battle.'],
 ['My pack gets faster the slower you get. Change partners to shed the chill.','All my gloves are left gloves. I need a win today.','Don’t blink at the mirror or it’ll blink first.','I deliver letters to these glacier dens. They never write back.','Remember the third cast? I’ve learned a fourth.'],
 ['Every entrance has a moment of shelter. Use it to prepare.','Keep your voice low and your lantern lower.','My tickets only work in the moonlight.','I’ll lend you my shadow for one round. Don’t crease it.','I kept a copy of the order. It never said we had to take every voice.'],
 ['The sun strengthens every newcomer. Save Charge for a hit that heals.','Do you remember our first match? This time I want the whole patrol to see.','I’ve seen the summit through the windows for years. I’d rather see it with you.','There are messages left in the steps. I want to know who put them there.','Three friends, three weather fronts. Pick your lead carefully.']
];
function trainerData(j,i=S.i){
 if(j>=20)return roadPatrol.data(j,i);
 if(j>=14&&i===3)return fernCoach(j);
 if(j>=14&&i===2)return coalTrainer(j);
 if(j>=14&&i===1)return pearlTrainer(j);
 if(j>=8)return districtTrainer(j,i);
 if(j>=5)return coastalDuel(j,i);
 const actor=trainerFaces[i][j];return {actor,title:castNames[actor],ids:rosters[i][j],line:challenges[i][j]}
}
function roadScore(i){return [0,1,2,3,4].filter(n=>has('trainer'+n+'-',i)).length}
function totalRoad(){return areas.reduce((a,_,i)=>a+roadScore(i),0)}
function trainerApproach(j,forward=null){
 if(j>=20)return roadPatrol.approach(j,forward);
 const d=trainerData(j),rematch=has('trainer'+j+'-'),i=S.i;
 const level=rematch?lim(Math.max(lead().lv,locationData().l+4),1,60):locationData().l+(j>=14?j-14:j>=8?[0,1,2,3,2,2][j-8]:j===5?-1:j===6?3:j===7?1:j===0?1:j===1?0:j-1);
 const squad=rematch?[...d.ids,starBases(i)[j%starBases(i).length]].map(id=>{while(ev[id]&&ev[id]<=level)id++;return id}):d.ids;
 const chapter=chapterState();chapter.challenger=j;chapter.resumeRoute=forward||null;
 const welcome=j>=14&&i===3?(rows,end,label)=>fernStory(fernCoach(j).room,rows,end,label):j>=14&&i===2?(rows,end,label)=>coalScene(coalTrainer(j).room,rows,end,label):j>=14?(rows,end,label)=>reefStory(j-13,rows,end,label):sceneOnTrail;
 welcome([[d.actor,rematch?'Let’s see what we’ve both learned since last time. I’ve brought a new partner up from the station.':d.line],[d.title+' • Lv. '+level,()=>'<span class="duelTeam">'+squad.map(id=>img(id)).join('')+'</span>'+fields[i]+' • '+fieldRules[i],{choices:[['Battle',()=>{chapter.agreed=true}],[j===0&&!rematch?'Get ready':'Pass by',()=>{chapter.agreed=false}]]}]],()=>{
  if(chapter.agreed)startBattle('road',squad,level,d.title);
  else if(forward&&(!isPassage()||forward!==trailTarget()||j!==0))go(forward);
  else if(j===0&&!rematch)teamUI()
 },'Battle')
}
function trainerIntercept(t=null){
 if(railMode()||mount()==='fly')return false;
 if(typeof roadPatrol!=='undefined'&&roadPatrol.intercept(t))return true;
 const early=!isPassage()&&!vaultMode&&!has('trace')&&S.crests<=S.i;
 if(early&&!keyCoast()&&!cinderCoast()&&!atFern())return false;
 const p=landmarks.find(v=>v.trainer!==undefined&&v.trainer<20&&(!early||v.trainer>=14)&&Math.abs(S.x-v.x)+Math.abs(S.y-v.y)<=2&&!has('metCoach'+v.trainer+'-')&&!has('trainer'+v.trainer+'-')&&onArrival!==v.id);
 if(!p||p.trainer===0&&!has('lookout')||p.trainer===6&&!has('deep')&&S.crests<=S.i)return false;
 flag('metCoach'+p.trainer+'-');save();trainerApproach(p.trainer,onArrival);return true
}
function trailVictory(){
 const n=B.routeId;
 if(n>=20)return roadPatrol.victory(n);
 const d=trainerData(n),c=chapterState(),dest=c.resumeRoute;
 let fresh=!has('trainer'+n+'-'),before=totalRoad();
 flag('trainer'+n+'-');
 if(n===0&&has('lookout'))flag('pupil');
 if(n===1&&has('fork')&&!has('trailHelp'))flag('trailHelp');
 if(fresh){S.items.tonic+=2;S.items.brew++;growBond(ally(),3)}
 const all=totalRoad()===40&&before===39;if(all){S.flags.pathMaster=1;S.coins+=2000;S.items.prism+=12}
 if(n>=14&&S.i===3)return fernWin(n,d,fresh,dest);
 if(n>=14&&S.i===2)return coalWin(n,d,fresh,dest);
 if(n>=14&&S.i===1)return pearlWin(n,d,fresh,dest);
 if(n>=8)return districtVictory(n,d,fresh,dest);
 const patrol=n>=5&&fresh&&courierCount()===20;if(patrol){S.items.seed+=8;S.flags.watchCaptain=1}
 let title=patrol?'Captain of the watch':all?'Master of the Windways':d.title+' • Victory';
 let story=(fresh&&n===0&&!S.i?'Finn points to a red pennant. “Piper’s bird folds its wings just before a gust. Switch partners when the gust arrives and you’ll sail right over it.”<br>':'')+(fresh?'Two nectars and a moon nectar. ':'')+(all?'All 40 challengers defeated! You earned 2,000 coins and 12 prisms.':roadScore(S.i)+' of 5 challengers on this island.');
 if(n>=5)story=(fresh?'Two nectars and a moon nectar. ':'')+(patrol?'All 20 patrols complete! Eight wake seeds.':courierCount()+' of 20 watch patrols won.');
 const next=dest&&dest!==('coach'+n)&&typeof dest==='string'&&thingsMap.has(dest)?dest:null;
 return {title,story,after:next?()=>go(next):closeUI,button:next?'Resume walk':vaultMode?'Return to vault':'Return to trail'}
}
function passageAction(id){
 const c=chapterState(),i=S.i,r=rescueCases[i],p=thingsMap.get(id),done=has('rescue');
 if(!p)return;
 if(id==='base')return backToCoast();
 if(id==='heal'){healAll();fieldCue('water');return msg('Spring camp','<div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div>Your team recovered HP and move uses.')}
 if(id==='shop')return shopUI();
 if(id==='fork'){
  if(has('fork')&&has('trailHelp'))return windJournal();
  return modal('Two ways up','<div class="stack"><div class="journalArt" style="background-image:linear-gradient(0deg,#081735df,transparent),url('+routeArt(i)+')"><h3>'+pathNames[i][0]+'</h3></div><p>Both paths lead to the '+iconsByRoute[i].toLowerCase()+'. Come back for the other route whenever you like.</p><button class="row flex forkChoice" onclick="takePath(0)">'+person(trainerData(1).actor)+'<div><b>Take the ridge</b><small>'+trainerData(1).title+' • Battle for XP and nectar</small></div></button><button class="row flex forkChoice" onclick="takePath(1)">'+img(locationData().w[1])+'<div><b>Explore the reeds</b><small>A wild '+names[locationData().w[1]]+' • Befriend or feed</small></div></button></div>')
 }
 if(p.trainer!==undefined){
  if(p.trainer===0&&!has('lookout'))return msg(dTitle(p),'Meet the rescue crew first.',()=>go(trailTarget()),windTask());
  return trainerApproach(p.trainer)
 }
 if(id==='reeds'){
  let m=locationData().w[1];
  return modal('In the reeds','<div class="stack center">'+img(m,'resultMon')+'<p>'+lore[m]+'</p>'+btn('Meet '+names[m],'reedVisit(true)','primary')+btn('Share a berry and move on','reedVisit(false)','small')+'</div>')
 }
 if(id==='reef'||id==='roost'){
  const water=id==='reef',uid=(water?[20,43,21,7,43,21,20,9]:[11,24,45,25,11,27,47,45])[i];
  if(!has(id)){flag(id);S.items.prism+=2;growBond(lead(),4);save();fieldCue('water')}
  return talk(p.label,img(uid),lore[uid]+' A pair of Prism crystals was tucked inside the '+(water?'shells.':'feathers.')+' You can return here to meet '+names[uid]+' again.','Meet '+names[uid],()=>encounter(uid),closeUI)
 }
 if(id!==trailTarget()&&!done){
  if((id==='signalA'||id==='signalB')&&has(id))return windJournal();
  return msg('Windways',windHint(),()=>go(trailTarget()),windTask())
 }
 if(id==='far')return backToCoast(true);
 if(done)return windJournal();
 if(id==='lookout')return sceneOnTrail(lookoutLines(),()=>{healAll();refreshQuest('lookout')},'Rest with the crew');
 if(id==='signalA'||id==='signalB'){
  const k=id==='signalA'?r.a:r.b;
  return sceneOnTrail([[k[0],k[1]],[r.actor,k[2]]],()=>refreshQuest(id),'Record clue')
 }
 if(id==='rescue')return openRescue()
}
function dTitle(p){return trainerData(p.trainer).title}
function takePath(n){
 chapterState().track=n;flag('fork');save();hud();go(n?'reeds':'ridge')
}
function reedVisit(meet){
 closeUI();if(has('fork'))flag('trailHelp');
 if(!has('fed')){flag('fed');growBond(lead(),3);S.items.chime+=2}
 save();hud();if(meet)encounter(locationData().w[1]);else toast('A soft reply • '+windTask())
}

// Trainers on the approach to the bridge and the climb to each hall.
const coastalFaces=[
 [40,41,42,43,44,45,46,47],[33,27,35,34,37,38,39,32],[23,0,28,0,29,0,21,0]
];
const coastalInvites=[
 ['Want a tip before you face Mira? Switch on a free handoff and let the new partner take the next hit.','My little crab hides in its shell when it hears a jar. Can you coax it out?','I deliver glass. Every pothole is an adventure.','The roots have caught my cart again. While we wait for them to let go, care for a match?','I count the lightning flashes on my way to work. Can you count the heavy hits?','My pack guards the hot springs. Nothing gets by a warm nose.','The road disappears every time I close my eyes. Keep me company for a round?','Every time the tower shines, my partners scratch at the gate. I think it’s a challenge.'],
 ['Tap the full Charge meter to hold your Surge for the right moment.','I took the long way round to bring you something warm. Let’s earn our lunch.','Pick a partner that can take the heat. My first one throws sparks.','Your footprints go halfway up that tree. I have to see how you did it.','The last train is late. Let’s see if my team can get the line running.','You get one warning before the frost hits. Watch the first move.','I have a theory about the silence. Give every partner one turn to speak.','The last letter is addressed to you. All it says is “good luck”.'],
 ['Three different elements, three very strong opinions. Can you keep up?','','Every member of my team knows the way out of the smoke.','','I can feel the hum in the soles of my boots. The current is growing.','','The dark is full of things we used to call stars.']
];
function coastalDuel(n,i){
 const j=n-5,actor=coastalFaces[j][i],a=areas[i];
 let ids=[[a.w[0],a.w[2]],[a.w[3],a.team[0],a.w[4]],[a.extra[0],a.w[1],a.rare]][j];
 if(!i&&n===5)ids=[14];
 return {actor,title:castNames[actor],line:coastalInvites[j][i],ids}
}
function postScout(n,x,y){
 const coach=trainerData(n);
 let spot;
 for(let r=0;!spot&&r<=12;r++){
  for(let dx=-r;dx<=r&&!spot;dx++)for(let dy=-r;dy<=r;dy++){
   const a=x+dx,b=y+dy;
   if(Math.abs(dx)+Math.abs(dy)!==r||a<2||b<2||a>=W-2||b>=H-2||(!vaultMode&&(n===5?b<29:b>20)))continue;
   if(!['.',':','g'].includes(terrain(a,b))||landmarks.some(p=>Math.hypot(p.x-a,p.y-b)<2.15))continue;
   if(!route(a,b,...(vaultMode?[17,23]:n===5?[south(),42]:[bridgeX,22])))continue;
   spot={id:'coach'+n,x:a,y:b,obj:coach.actor,w:1.42,h:1.68,label:coach.title,who:true,radius:0,trainer:n};break
  }
 }
 if(spot){landmarks.push(spot);thingsMap.set(spot.id,spot)}
}
function coastTrainers(){
 if(!vaultMode){
  const [ax,gx,bx,dx,kx]=layouts[S.i];
  postScout(5,Math.round((ax+gx)/2),33);
  postScout(6,Math.round((dx+kx)/2),15)
 }else if(S.i%2===0)postScout(7,17,16)
}
function courierCount(){
 return areas.reduce((n,a,i)=>n+Number(has('trainer5-',i))+Number(has('trainer6-',i))+Number(!(i%2)&&has('trainer7-',i)),0)
}
function courierButtons(){
 if(isPassage()||railMode())return '';
 let pairs=landmarks.filter(p=>p.trainer!==undefined&&p.trainer<8);
 if(!pairs.length)return '';
 return '<div class="line"><h3>Watch patrol</h3><small>'+courierCount()+'/20</small></div><div class="waypoints">'+pairs.map(p=>'<button onclick="go(\''+p.id+'\')" '+(p.trainer===6&&!bridgeOpen()?'disabled':'')+'>'+ico(has('trainer'+p.trainer+'-')?'check':'team')+' '+p.label+'</button>').join('')+'</div>'
}
