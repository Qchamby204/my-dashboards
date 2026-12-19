start(1);S.crests=2;travel(2);S.team=[2,5,8,11,13].map(id=>make(id,18));S.flags.firstWild=1;healAll();save();
const getBest=(rows)=>{let p=[{lane:1,path:[],note:0,n:0}];for(let row of rows){
 const q=[];for(let r of p)for(let i of [0,1,2])if(Math.abs(i-r.lane)<=1&&row[i]!=='X')q.push({lane:i,path:[...r.path,i],note:r.note||row[i]==='N',n:r.n+Number(cargoGoal(row[i]))});
 p=q.sort((a,b)=>b.n-a.n).filter((v,i,a)=>a.findIndex(t=>t.lane===v.lane&&!!t.note===!!v.note)===i)
}return p.find(v=>v.note)||p[0]}
assert(cinderCoast());assert.equal(coalProgress(),0);cinderBook();
async function travelOnFoot(k){
 const stop=coalStops[k][0];go(stop);
 for(let i=0;path.length&&i<280;i++){
  walk(path.shift());
  if(trainerIntercept()){
   through();assert.equal(B.kind,'road');assert.equal(await simulate(),'win');
   assert.equal(onArrival,stop);
  }
 }
 assert(!path.length);arrive();assert.equal(inside.n,k+12);walkSpot(1);pass()
}
await travelOnFoot(0);assert.equal(B.kind,'jun');assert(B.boiler);
assert.equal(await simulate(),'win');assert.equal(coalProgress(),1);
function doWork(k){
 const before=shiftGame.state.join();
 const event=key=>({key,preventDefault(){},target:{matches(){return false}}});
 assert(workKey(event(['','1','ArrowUp','a'][k])));assert.notEqual(before,shiftGame.state.join());
 assert(workKey(event('z')));assert.equal(before,shiftGame.state.join());
 const solution=[];
 while(shiftGame&&solution.length<50){
  workHint();let n=(k===3?['down','left','up','right']:['left','middle','right']).findIndex(t=>shiftGame.hint.includes(t));assert(n>=0);
  if(k===2)n+=shiftGame.state.at(-1)-6;
  solution.push(n);workMove(n);
  if(solution.length===1){undoWork();workMove(n)}
 }
 assert(!shiftGame);pass();console.log('Workshop',k,solution.length,'turns')
}
for(let k of [1,2,3]){
 await travelOnFoot(k);doWork(k);assert(coals()[coalParts[k-1]]);
 beginWork(k);doWork(k);nextScene();closeUI()
}
assert.equal(lineWins(),3);assert.equal(coalProgress(),4);chefTable();pass();nextScene();mealBreak(1);nextScene();
function rideTest(k){
 const r=coals().run;
 const best=getBest(r.rows);assert(best.n>=dispatchPlans[k][2]);if(k<3)assert(best.note);
 for(let i=0;i<best.path.length;i++){
  const run=coals().run;changeTrack(best.path[i]);assert.equal(run.at,i+1);
  if(i===2){linePause();S=loadGame();resume();assert.equal(coals().run.at,3);assert(over.innerHTML.includes('lineTrack'))}
  advanceRail(coals().run,1.2)
 }
 assert(!coals().run);assert(coals()[dispatchPlans[k][3]]);
 nextScene();pass();console.log(dispatchPlans[k][0],coals().records[k])
}
lineMission();pass();departExpress(0);assert.equal(coals().run.hp,5);rideTest(0);
lineMission();pass();departExpress(1);rideTest(1);
assert.equal(coalProgress(),6);lineMission();pass();startPair('coach',1,-1);
for(let i=0;i<32&&coals().pair;i++){
 const p=coals().pair;orderPair(p.charge===3&&!p.orders.some(o=>o?.move===3)?3:0)
}
pass();assert(coals().duo);assert.equal(coalProgress(),7);
lineMission();pass();departExpress(2);rideTest(2);
assert.equal(noteTally(),3);lineMission();pass();assert.equal(B.kind,'silas');steamDesk();B.boiler.heat=3;fireSteam(1);assert.equal(B.boiler.boost,'drive');assert.equal(steamHit(true,100,moves.tap,true),145);assert(B.boiler.boost);S=loadGame();B=null;resume();assert.equal(B.boiler.boost,'drive');
assert.equal(await simulate(),'win');assert.equal(coalProgress(),9);
await travelOnFoot(4);assert.equal(lineWins(),4);assert(coals().lining);
const completion=JSON.stringify(S);
for(let ending of [0,1]){
 S=retainSlot(JSON.parse(completion));showMap();curtain();pass();
 assert.equal((over.innerHTML.match(/aria-pressed="false"/g)||[]).length,8);
 setStop(0);setStop(1);setStop(10);saveService();
 assert(!coals().stops);assert.equal(serviceDraft[0],1);
 for(let k of [3,5,7])setStop(k);
 assert.equal((over.innerHTML.match(/class="connected"/g)||[]).length,3);
 saveService();through(ending);
 assert.equal(savedStops({tune:[5,2,0,7]}).join(''),'1247');
 assert.equal(coals().ending,ending+1);assert.equal(coalProgress(),10);assert.equal(coals().stops.join(''),'1357');callCantara();assert(!B);
 visitStop(0);assert.equal(inside.n,12)
}
S.crests=3;callCantara();pass();assert(legendFight());assert.equal(opponent().id,132);
await turn('run');assert(!bookOwn(132));callCantara();pass();opponent().hp=1;B.h=4;assert.equal(chance('prism'),100);await turn('catch','prism');assert(bookOwn(132));assert.equal(taleCount(),0);assert.equal(legendTotal(),1);tales();assert(over.innerHTML.includes('Cantara'));closeUI();callCantara();assert(!B);pass();
buyCoal(2);buyCoal(3);assert(coals().bunker&&coals().magnet);lineDesk();departExpress(3);assert.equal(coals().run.hp,6);rideTest(3);
for(let j=0;j<25;j++)assert(getBest(makeNightMail()).n>=10);
departExpress(1);coals().run.hp=1;changeTrack(1);advanceRail(coals().run,2);assert(!coals().run);assert.equal(coals().second,1);
departExpress(0);
const pressRail=key=>expressKey({key,preventDefault(){},target:{matches(){return false}}});
pressRail('ArrowUp');assert.equal(coals().run.lane,0);
advanceRail(coals().run,1);pressRail('ArrowDown');assert.equal(coals().run.lane,1);
advanceRail(coals().run,1);assert.equal(coals().run.cargo,2);
pressRail('Escape');changeLinePace();advanceRail(coals().run,4);assert.equal(coals().run.at,3);
cancelRide();assert(!coals().run);

console.log('Cinder Cay complete • 4 trainers, 6 workshops, 4 routes, mid-switch reloads, 2 endings, Cantara');
