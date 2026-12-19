// Walk real tile routes, including mounted returns. Resolve combat separately.
start(4);
const blank=JSON.stringify(S);
function walkTo(id){
 closeUI();assert.ok(thingsMap.has(id),id);
 go(id);
 let n=0;
 while(path.length){
  if(++n>160)throw Error('Route loop '+id);
  walk(path.shift());driftWildling()
 }
 if(onArrival)arrive();
 assert.ok(!onArrival);
}
function follow(id){assert.equal(objective(),id);walkTo(id)}
function resumeHere(){
 const pos=[S.i,S.area,S.soundings?.floor,S.x,S.y];
 save();quitGame();playSlot(slot);closeUI();
 assert.deepEqual([S.i,S.area,S.soundings?.floor,S.x,S.y],pos)
}
function checkPaths(){
 for(const p of landmarks)if(!p.special)assert.ok(bestTrail(p),surveyPlace()+' unreachable '+p.id);
 assert.ok(active(thingsMap.get(objective())));journal();assert.ok(over.innerHTML.includes(surveyPlace()));closeUI()
}
function solve(){
 let d=startingDials(),k=S.soundings.index;
 const plan=k===0?[1,0,1]:k===1?d[0]?[3]:d[3]?[0,1,2,3]:[0,1,2]:k===2?[...(d[0]?[0]:[]),1,...(d[2]===2?[2,2]:[])]:[0,1,0,0].slice(d[0]===2?1:0);
 assert.doesNotMatch(over.innerHTML,/Tap the notes|whistle|Low, knock|sing a duet/i);
 if(k===0){assert.match(over.innerHTML,/Swap left pair/);tapDial([2,1,0],0,false);assert.ok(!notebook().tuned)}
 if(k===3){
  assert.match(over.innerHTML,/Jump 2/);const before=d[0];
  tapDial(d,before===2?0:1,true);assert.equal(d[0],before);assert.match(over.innerHTML,/No footing there/);assert(!notebook().tuned)
 }
 for(const j of plan)tapDial(d,j,true);
 assert.ok(notebook().tuned,'dials '+k+' '+d);closeUI()
}
for(const pickRoute of [0,1]){
 S=JSON.parse(blank);S.chapter[4]={choice:pickRoute};S.crests=5;travel(5);sailSurvey(3);assert.ok(onMainland());
 for(let k=0;k<4;k++){
  if(k===3){S.choir=3;S.crests=8;travel(0);sailSurvey(3);assert.ok(onMainland());S.choir=4}
  else{S.crests=k+5;travel(S.crests)}
  const port=S.i,oldGoal=objective();
  surveyBrief(k);assert.ok(over.innerHTML.includes(surveys[k].title));sailSurvey(k);checkPaths();
  const wander=thingsMap.get('wanderer');
  S.steps=3;driftWildling();assert.ok(wander.x!==wander.ox||wander.y!==wander.oy);
  walkTo('weather');turnSky();assert.equal(notebook().sky,0);assert.ok(!thingsMap.has('hole'));
  if(!pickRoute){follow('guide');follow('trace0');resumeHere();follow('trace1')}
  else{walkTo('trace1');resumeHere();follow('trace0')}
  assert.equal(notebook().found,3);
  follow('weather');turnSky();assert.ok(thingsMap.has('hole'));checkPaths();
  turnSky();resumeHere();assert.ok(!thingsMap.has('hole'));follow('weather');turnSky();
  resetQuestRoute();follow('hole');checkPaths();walkTo('down');assert.equal(S.soundings.floor,1);
  follow('device');solve();resumeHere();follow('down');checkPaths();resumeHere();resetQuestRoute();
  if(k===3){
   follow('heart');assert.match(over.innerHTML,/choose Befriend/);callStarTide();assert.ok(B.starTide&&opponent().boss);finish('run');assert.ok(!notebook().pact);
   follow('heart');callStarTide();finish('loss');assert.ok(!notebook().pact);checkPaths();
   follow('heart');callStarTide();resumeHere();assert.ok(B.starTide);assert.equal(chance('prism'),0);
   opponent().hp=1;B.h=4;await turn('catch','prism');assert.ok(notebook().pact);assert.equal(B,null);
   const star=S.team.concat(S.reserve).find(m=>m.starTide);
   assert.equal(star.id,49);assert.ok(!star.boss);assert.equal(star.heart.home.survey,3);
   assert.equal(star.heart.home.floor,2);
  }else{
   walkTo('hatchling');assert.equal(opponent().id,survey().young);finish('caught')
  }
  follow('heart');
  if(k<3){
   finishSurvey(pickRoute);assert.ok(!finishedSurvey(notebook()));
   if(k===0){
    for(const dir of ['Right','Up','Right','Up','Left','Down']){
     const call=Array.from(over.innerHTML.matchAll(/onclick="(iceBoard[^"]+)"[^>]*>([^<]+)/g)).find(m=>m[2]===dir);
     assert.ok(call,dir);eval(call[1])
    }
   }
   if(k===1){
    for(const load of [3,1,12,2,3]){
     for(let i=0;i<4;i++)if(load&1<<i){
      const rows=Array.from(over.innerHTML.matchAll(/onclick="(nightBoat[^"]+)"/g));eval(rows[i][1])
     }
     const cross=Array.from(over.innerHTML.matchAll(/onclick="(nightBoat[^"]+)"/g))[4];eval(cross[1])
    }
   }
   if(k===2){
    seedGuardian();finish('loss');assert.ok(!notebook().trial);follow('heart');seedGuardian();resumeHere();finish('win')
   }
   assert.ok(notebook().trial);resumeHere();follow('heart')
  }
  finishSurvey(pickRoute);pass();closeUI();
  const prize=S.items.prism;finishSurvey(1-pickRoute);assert.equal(S.items.prism,prize);assert.equal(notebook().choice,pickRoute);
  follow('up');follow('up');
  if(k!==3){
   assert.ok(!thingsMap.has('relicBay'));follow('homeDock');assert.equal(S.i,port);assert.equal(objective(),oldGoal);
   S.crests++;sailSurvey(k)
  }
  assert.equal(mount(),'');assert.equal(bestTrail(thingsMap.get('relicBay')),null);
  follow('relicBay');assert.equal(mount(),k===1?'swim':'fly');assert.match(over.innerHTML,/Treasure map/);
  digChart(4);assert.ok(!notebook().cache);digChart(survey().dig);assert.ok(notebook().cache);
  const coins=S.coins;digChart(survey().dig);assert.equal(S.coins,coins);
  if(k!==3){
   const i=S.team.findIndex(m=>m.id===survey().young),m=S.team[i];m.bond=7;
   stoneChange(i);assert.equal(m.id,survey().young);growBond(m,1);stoneChange(i);pass();closeUI();
   assert.equal(m.id,survey().young+1);assert.ok(m.glow)
  }
  resumeHere();assert.ok(notebook().cache);
  follow('homeDock');assert.ok(onMainland());assert.equal(S.i,port);assert.equal(mount(),'')
 }
}
sailSurvey(3);walkTo('pavilion');assert.match(over.innerHTML,/Battle Frontier/);
S.team=[3,6,9,49,50,35].map(id=>joinCrew(make(id,60),'Bellhaven'));healAll();
const victories=S.crests,choir=S.choir,medalOrder=[6,0,4,3,7,1,5,2];
for(const i of medalOrder){
 keeperList();matchCard('returnHall',i);startExhibition('returnHall',i);
 assert.equal(fieldId(),i);assert.equal(B.foes.length,6);assert.equal(B.foes.at(-1).lv,60);
 assert.ok(B.foes.every(m=>m.skills.every(k=>moves[k])));
 if(i===6){resumeHere();assert.equal(fieldId(),6);const res=await simulate();if(res==='loss')startExhibition('returnHall',i)}
 if(B)finish('win');
 assert.ok(S.soundings.medals&1<<i);assert.equal(S.crests,victories);assert.equal(S.choir,choir)
}
assert.equal(medalTotal(),8);
for(let i=0;i<8;i++){
 matchCard('frontier');startExhibition('frontier');assert.equal(B.event,'frontier');
 const turnNo=B.turn;await turn('item','tonic',0);assert.equal(B.turn,turnNo);
 finish('win')
}
startExhibition('frontier');finish('loss');assert.equal(S.soundings.best,8);assert.equal(S.soundings.streak,0);
startExhibition('cup');finish('win');startExhibition('cup');finish('loss');assert.equal(S.soundings.round,0);
for(let i=0;i<3;i++){
 matchCard('cup');startExhibition('cup');assert.equal(B.rival,i);resumeHere();assert.equal(B.event,'cup');finish('win')
}
assert.equal(S.soundings.cups,1);assert.equal(S.soundings.round,0);
resumeHere();assert.equal(S.soundings.cups,1);assert.equal(S.soundings.medals,255);
const broken=JSON.parse(JSON.stringify(S));broken.soundings={index:99,round:-5,books:[null]};upgrade(broken);
assert.equal(broken.area,'coast');assert.equal(broken.soundings.round,0);
// Import a champion on the ninth island and make sure no other slot changes.
localStorage.removeItem=k=>{delete storage[k]};
quitGame();
const original=storage[saveKey(0)];
await restoreFile({size:original.length,text:async()=>original},1);
assert.ok(over.innerHTML.includes('Stillwater'));nextScene();
assert.equal(slot,1);assert.ok(onSounding());assert.equal(S.soundings.cups,1);
assert.equal(S.soundings.medals,255);assert.equal(S.soundings.books[3].choice,1);
assert.equal(storage[saveKey(0)],original);
assert.equal(readJourney(checkpointKey(1)).d.soundings.cups,1);
// An existing champion can do each route without a previous expedition.
for(let k=1;k<4;k++){
 S=JSON.parse(blank);S.crests=8;S.choir=4;S.flags.coda=1;travel(Math.min(7,k+5));
 sailSurvey(k);walkTo('trace1');walkTo('trace0');turnSky();follow('hole');follow('device');solve();
 follow('down');resumeHere();checkPaths();assert.equal(S.soundings.floor,2)
}
console.log('Expeditions passed · 12 floors, both clue orders and endings, weather, retries, evolutions, mounts, star tide, 8 Keeper seals, Frontier and Stillwater Cup.');

