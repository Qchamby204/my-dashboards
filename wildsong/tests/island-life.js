// The map has to be playable without revisiting a menu or turning on audio.
choice=4;newAdventure();pass();S.flags.taught=1;S.flags.firstWild=1;
const stops=['friend','heal','shop','port','villager'],positions=stops.map(()=>new Set());
let outcomes=0;
for(let i=0;i<8;i++){
 S.crests=i;travel(i);S.ride='';assert(firstWalk());
 for(const [j,id] of stops.entries()){
  const p=thingsMap.get(id);assert(bestTrail(p));positions[j].add([p.x-south(),p.y].join('/'))
 }
 const current=taskId(),mark=thingsMap.get(current);
 assert(bestTrail(mark));quickGo();assert(path.length>0);assert(guiding);haltRoute()
 const trail=bestTrail(thingsMap.get('guard'));
 for(const k of trail){S.x+=dirs[k][0];S.y+=dirs[k][1];discoverTrail();if(!firstWalk())break}
 assert(!firstWalk());assert(has('walked'));
 const initial=JSON.stringify(S);
 for(const choice of [0,1]){
  S=JSON.parse(initial);
  chapterState().choice=choice;
  flag('freeTrail');
  for(const step of harbourOrders[i]){
   flag(step);
   const before=harbourOrders[i].map(k=>has(k));
   save();S=loadGame();
   assert.deepEqual(harbourOrders[i].map(k=>has(k)),before,'Order survives save on '+i)
  }
  showMap();assert.equal(objective(),'bridge');
  const guest=thingsMap.get('pierGuest'),wildling=thingsMap.get('roamerPier'+choice);
  assert.equal(guest.obj,pierStories[i][choice][0]);assert.equal(wildling.mon,pierStories[i][choice][1]);
  assert(townNews().includes(names[wildling.mon]));assert(stepPool().includes(wildling.mon));
  assert(bestTrail(guest));assert(bestTrail(wildling));assert(!bestTrail(thingsMap.get('vault')));
  const stock=S.items.prism;interact('pierGuest');pass();interact('pierGuest');pass();
  assert.equal(S.items.prism,stock+1);
  for(const at of thingsMap.get('villager').stops){
   assert(route(south(),42,...at));assert(!landmarks.some(q=>q.id!=='villager'&&at[0]===q.x&&at[1]===q.y))
  }
  if(i!==4){
   interact('bridge');assert(atBridge());assert(!bridgeOpen());back();tryBridge(0);assert(!bridgeOpen());
   interact('bridge');assert(atBridge());bridgeHint();assert(!bridgeOpen());
   assert(!/whistle|notes|beat|song|replay call/i.test(over.innerHTML));
   if(i===0){
    assert.deepEqual(bridgeRun.v,[0,1,0]);
    tryBridge(0);assert.deepEqual(bridgeRun.v,[1,1,0]);assert(!bridgeOpen());assert(!sound);
    crossing();assert.deepEqual(bridgeRun.v,[0,1,0])
   }
   for(let n=0;n<12&&bridgeRun;n++)tryBridge(bridgeAssist());
   assert(!bridgeOpen());pass();assert(bridgeOpen());assert(bestTrail(thingsMap.get('vault')));tryBridge(1)
  }
  outcomes++
 }
}
assert(positions.every(x=>x.size===8),'Eight distinct slots for each service '+positions.map(x=>x.size));
console.log(outcomes+' choice outcomes, daily harbour routes, chapter order after reload, first walk and bridge actions passed.')

// Every hall needs its own chart. An Echo stone starts an encounter without opening the hall.
for(let i=0;i<8;i++){
 S.crests=i;travel(i);delete S.flags['tune'+i];delete S.flags['deep'+i];
 puzzle('hall');assert(!currentChart());flag('deep');
 if(i===7){S.choir=3;puzzle('hall');assert(!currentChart());S.choir=4}
 puzzle('hall');assert(currentChart());chartHint();
 assert(!/notes|whistle|song/i.test(over.innerHTML));
 const n=routeChart.route.find(n=>chartTurns(n));
 assert($('chartProgress').textContent.includes('Turn'));
 back();turnChart(n);assert(!has('tune'));
 interact('stone');assert(routeChart.echo);
 const moves=routeChart.route.flatMap(n=>Array(chartTurns(n)).fill(n));
 moves.forEach(turnChart);assert.equal(B?.kind,'wild');assert.equal(B.foes[0].id,locationData().rare);
 assert(!has('tune'));finish('run')
}
console.log('All eight hall locks, hints, exit protection and independent rare encounters passed.')
