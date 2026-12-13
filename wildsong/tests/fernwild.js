start(1);S.crests=3;travel(3);S.flags.firstWild=1;
S.team=[2,5,8,21,11,13].map(id=>make(id,23));healAll();save();
assert.equal(fernProgress(),0);fernBook();assert(over.innerHTML.includes('Kettle House'));
// Every step before the exit must still have a path to both children AND the bonus.
for(let k=0;k<skyTrails.length;k++){
 const open=[[13,0]],visited=new Set();
 for(const [p,b] of open){
  const key=p+30*b;
  if(visited.has(key)||skyHome(p,b))continue;
  visited.add(key);
  const route=skySolve(k,p,b);
  assert(route?.length,skyNames[k]+' dead end at '+p+' holding '+b);
  assert(skyPaths(k,p).includes(route[0]));
  for(let q of skyPaths(k,p))open.push([q,b|skyGain(k,q)])
 }
 console.log(skyNames[k],visited.size,'playable positions tested')
}
async function wander(k){
 const dest=groves[k][0];toFern(k);
 let safety=320;
 while(path.length&&safety--){
  walk(path.shift());
  if(trainerIntercept()){
   through();assert.equal(B.kind,'road');assert.equal(await simulate(),'win');
   assert.equal(onArrival,dest)
  }
 }
 assert(safety>0);arrive();assert.equal(inside.n,18+k);walkSpot(1);pass()
}
await wander(0);assert.equal(B.kind,'linn');assert(!inSquall());const hit=previewDamage(true,ally().skills[0])[1];
eraDesk();shiftWeather();assert(inSquall());assert(previewDamage(true,ally().skills[0])[1]>hit);assert.equal(B.squall.charges,1);
shiftWeather();assert(inSquall());assert.equal(B.squall.charges,1);S=loadGame();B=null;resume();assert(inSquall());
assert.equal(await simulate(),'win');assert(grove().linn);
function job(k){
 let n=0;
 assert(glade&&glade.k===k);
 // Undo, leave, reload and resume from a partially solved puzzle.
 clueGlade();let i=glade.light;gladeMove(i);gladeMove(-1);gladeMove(i);
 const expected=JSON.stringify(glade.state);S=loadGame();showMap();beginGlade(k);
 assert.equal(JSON.stringify(glade.state),expected);
 while(glade&&++n<50){clueGlade();assert.notEqual(glade.light,undefined);gladeMove(glade.light)}
 assert(!glade);assert(grove().jobs&1<<k)
}
function climb(k,all=true){
 const path=skySolve(k,13,0,all);assert(path?.length>0);
 for(let p of path){
  const r=grove().route;
  if(!r.steps){skyStep(p);undoSky();assert.equal(r.p,13);skyPause();openSky()}
  if(all){skyHint();assert.equal(r.hint,p);assert.match($('skyHint').textContent,/Cross|Change time/);}
  if(Math.abs(p-r.p)===15){
   skyTime();assert.equal(r.p,p);S=loadGame();resume();assert.equal(grove().route.p,p);assert(over.innerHTML.includes('skyWalk'))
  }else tapLand(p%15)
 }
 assert(!grove().route);assert(grove().clear&1<<k);
 if(all)assert.equal(grove().records[k],path.length);
 console.log('Crossed',skyNames[k],path.length,'steps')
}
for(const k of [0,1,2]){
 await wander(k+1);job(k);pass();if(!grove().route)beginTrail(k);
 climb(k);nextScene();pass();beginGlade(k);assert(glade.hard);job(k);nextScene();closeUI()
}
assert.equal(fernProgress(),7);await wander(4);assert(!grove().proof);
for(let i of [0,1,2,3])setEvidence(i);assert(!grove().proof);
for(let i of [2,0,1,3])setEvidence(i);assert(grove().proof);
await wander(5);assert(grove().gate);assert.equal(fernWins(),5);assert(grove().medal);
climb(3);nextScene();pass();assert.equal(B.kind,'penn');assert.equal(B.foes.length,4);
assert.equal(await simulate(),'win');assert(grove().penn);assert.equal(fernProgress(),9);
const homeState=JSON.stringify(S);
for(let choice of [0,1]){
 S=retainSlot(JSON.parse(homeState));showMap();familyTable();through(choice);
 assert.equal(grove().ending,choice+1);assert.equal(fernProgress(),10);assert.equal(grove().petals,15);assert(!canMeetStag());
 S.crests=4;assert(canMeetStag());startSky(4);climb(4);nextScene();assert(grove().pink)
}
stagCall();pass();assert(legendFight());await turn('run');assert(!bookOwn(141));
healAll();S.items.prism=5;S.hold=true;stagCall();pass();
for(let i=0;B&&i<100;i++){
 if(!ally().hp){await turn('swap',S.team.findIndex(m=>m.hp));continue}
 if(chance('prism')===100){await turn('catch','prism');break}
 if((heavyTurn()||chance('prism')>0)&&!(B.turn<B.restUntil)){await turn('guard');continue}
 const m=ally(),ks=m.skills.filter(k=>useLeft(m,k)>0&&moves[k].p&&k!=='soft');
 await turn('move',ks.sort((a,b)=>previewDamage(true,b)[0]-previewDamage(true,a)[0])[0]||'last')
}
assert(bookOwn(141));assert.equal(legendTotal(),1);assert.equal(taleCount(),0);assert(!canMeetStag());stagCall();pass();assert(!B);
healAll();callFern(3,137,true);assert(opponent().glow);assert(!grove().pink);await turn('run');
buyFern(3);assert(grove().compass);startSky(0);climb(0,false);assert.equal(grove().petals,15);
console.log('Fernwild passed • 5 trainers, 6 jobs, both endings, storm reload, petal hunt, glowing visitor and legendary capture.')
