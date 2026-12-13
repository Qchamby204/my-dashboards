choice=1;newAdventure();pass();
let totalCells=0,duels=0,visits=0;
function walkTo(id){
 const p=thingsMap.get(id);
 assert.ok(p&&active(p),'inactive '+id+' on '+S.i);
 const trail=bestTrail(p);
 assert.ok(trail,'No walking route to '+id+' on '+S.i);
 for(let k of trail){S.x+=dirs[k][0];S.y+=dirs[k][1];assert.ok(passable(S.x,S.y));if(onMainland())visitDistrict()}
 assert.ok(Math.hypot(S.x-p.x,S.y-p.y)<=1);visits++;return trail.length
}
const scene=()=>{let n=0;while(reel){assert.ok(n++<15);nextLine(0)}};
const take=id=>{walkTo(id);interact(id);scene()};
for(let i=0;i<8;i++){
 S.crests=i;travel(i);S.flags.firstWild=1;S.flags.taught=1;
 S.team=[make(6,60),make(3,60),make(9,60)];restoreCrew(S);
 assert.equal(W,155);assert.equal(H,109);
 assert.ok(!bestTrail(thingsMap.get('gym')));for(let ride of ['swim','fly']){S.ride=ride;assert.ok(!route(S.x,S.y,thingsMap.get('gym').x,thingsMap.get('gym').y,true))}S.ride='';
 let start=centres()[0];airTravel(5);assert.equal(S.x,start[0]);assert.equal(S.y,start[1]);
 coastChart();discoveryBook();openAir();closeUI();
 flag('meet');flag('trace');walkTo('site');const approach=walkTo('guard');assert.ok(approach>18);walkTo('bridge');flag('span');flag('deep');showMap();walkTo('windgate');
 const terrainCount=map.flat().filter(k=>!('X~^'.includes(k))).length;assert.ok(terrainCount>8500);totalCells+=terrainCount;
 take('worksite');assert.ok(fieldTracking());assert.equal(objective(),'print0');
 if(i%2===0)take('winch');
 function solve(){
  let turns=0;
  assert.ok(!fixedDevice(deviceRun.m,deviceRun.v),'already solved '+i);
  while(!fixedDevice(deviceRun.m,deviceRun.v)){assert.ok(++turns<24);fitDevice()}
  saveDevice();assert.ok(has('repaired'));closeUI()
 }
 if(i%2===0)solve();
 for(let n=0;n<3;n++){take('print'+n);assert.equal(trackStage(),n+1);save();S=loadGame();resume();closeUI()}
 if(i%2){take('winch');solve()}
 assert.equal(fieldTarget(),'worksite');take('worksite');assert.ok(has('restored'));assert.ok(!fieldTracking());closeUI();
 groveEncounter();assert.ok(opponent().glow);finish('run');assert.ok(!has('crownCaught'));
 take('worksite');closeUI();groveEncounter();finish('caught');pass();nextScene();scene();closeUI();assert.ok(has('crownCaught'));
 walkTo('guild');walkTo('gym');
 assert.equal(wildGlowChance(),1/85);
 kiteAlbum();closeUI();
 const prizes=S.items.prism;take('paperKite');assert.equal(kitesFound(),i+1);closeUI();
 takeKite();assert.equal(S.items.prism,prizes+2);assert.equal(wildGlowChance(),2/85);
 save();S=loadGame();resume();closeUI();assert.ok(!active(thingsMap.get('paperKite')));
 assert.equal(stopCount(),6,'missing stop on '+i);
 for(let j=0;j<6;j++){airTravel(j);const [x,y]=centres()[j];assert.deepEqual([S.x,S.y],[x,y]);assert.equal(wardAt(),j)}
 for(let j=0;j<6;j++){
  if(j===4)enterVault();
  take('satchel'+j);assert.equal(cacheScore(),j+1);
  const coins=S.coins;interact('satchel'+j);assert.equal(S.coins,coins);closeUI()
 }
 assert.equal(W,78);assert.equal(H,52);
 take('mural');take('deepLift');assert.equal(S.y,5);take('tunnel');assert.equal(S.y,10);leaveVault();
 for(let n=8;n<=13;n++){
  if(n===13)enterVault();
  const id='coach'+n;take(id);assert.equal(B.routeId,n);
  save();S=loadGame();resume();assert.equal(B.routeId,n);finish('win');pass();nextScene();scene();closeUI();duels++;assert.equal(districtScore(),n-7)
 }
 leaveVault();assert.equal(courierCount(),0);
 console.log(areas[i].n,terrainCount,'coast tiles,',approach,'steps to mentor from story site. Workshop, stops, trainers, caches, lift passed.')
}
assert.ok(S.flags.goldenCompass);
 nightMail();scene();closeUI();assert.ok(S.flags.nightMail);
 enterVault();assert.equal(wildGlowChance(),2/85);
console.log(duels,'district matches and',visits,'walks validated on',totalCells,'coast tiles.');
