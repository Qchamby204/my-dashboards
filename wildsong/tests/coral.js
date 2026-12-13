start(1);S.crests=1;travel(1);S.team=[2,5,8,11].map(id=>make(id,14));healAll();
const s=reefState();
assert(keyCoast());assert.equal(keyProgress(),0);
keyBook();interact('divers');walkSpot(1);pass();
assert.equal(B.kind,'tavi');assert(B.current);assert.equal(await simulate(),'win');
assert(s.permit);assert.equal(keyProgress(),1);
visitKeyRoom(2);walkSpot(0);let a=(orders.count-4)/2;
for(let j=0;j<3;j++)for(let n=0;n<[2,a+2,a][j];n++)fruitStep(j,1);
orderCheck();pass();assert(s.trade);
visitKeyRoom(1);walkSpot(0);
for(let [k,v] of [[10,3],[11,2],[6,3],[7,3],[13,0],[18,3],[19,2]])while(sandRun.flow[k]!==v)shellTurn(k);
releaseTurtle();pass();assert(s.nest);
visitKeyRoom(3);walkSpot(1);
for(let n=0;aria&&n<25;n++)ariaHit(aria.phrase[aria.at]);pass();assert(s.song);
visitKeyRoom(4);walkSpot(1);
for(let j=0;j<3;j++)while(prismWheel&&prismWheel[j])twistLens(j);pass();
assert(s.lit);assert(s.dive.active);let d=s.dive;
function swimTo(j){
 reefAim(j);
 for(let tick=0;tick<400&&swimScreen.goal;tick++)diveAdvance(d,swimScreen,.05);
 assert(d.active,'Dive failed to reach '+j);assert.equal(swimScreen.near,j);diveUse()
}
swimTo(1);pass();assert(s.sub);
swimTo(2);pass();startPair('archive',0,-1);
for(let i=0;i<36&&s.pair;i++){
 const p=s.pair;orderPair(p.charge===3&&!p.orders.some(o=>o?.move===3)?3:0)
}
pass();assert(s.archive);
swimTo(3);pass();assert.equal(B.kind,'undertow');assert(B.under);const wave=waveType();valvePanel();flipValve();assert(wave!==waveType());flipValve();assert(wave!==waveType());assert.equal(B.turn,1);assert.equal(await simulate(),'win');assert(s.boss);assert(s.choice);
assert(!s.dive.active);closeUI();visitKeyRoom(3);walkSpot(1);pass();assert.equal(s.ending,1);nextScene();
console.log('Coral Key rescue',keyProgress(),s.pearls,'pearls')
const payout=s.pearls;reefFinal(true);pass();assert.equal(s.pearls,payout);
s.ending=null;s.choice=null;launchDive();d=s.dive;saveSol();through(1);assert.equal(s.choice,2);
reefFinal();pass();assert.equal(s.ending,2);nextScene();talkSol();pass();
spendPearls(2);spendPearls(3);assert(s.tank&&s.sight);
launchDive();d=s.dive;assert.equal(d.air,2850);reefChart();
diveAdvance(d,swimScreen,10);assert.equal(d.air,2850);
swimTo(5);raceStart();
for(let i=0;i<7;i++){
 swimScreen.goal=raceRings[i];
 for(let tick=0;tick<400&&d.race?.at===i;tick++)diveAdvance(d,swimScreen,.05)
}
assert(!d.race);assert(s.bestRace>0);openDive();swimTo(6);assert(B.under);finish('run');
for(let j of [10,11,12]){
 if(d.air<1500){surfaceKey();launchDive();d=s.dive}
 swimTo(j);nextScene()
}
assert.equal(starCount(),3);surfaceKey();launchDive();d=s.dive;swimTo(4);pass();assert(!B);
S.crests=2;starGate();pass();assert(legendFight());assert.equal(opponent().id,123);
assert.equal(chance('prism'),0);opponent().hp=1;B.h=4;assert.equal(chance('prism'),100);
await turn('catch','prism');assert(bookOwn(123));assert.equal(taleCount(),0);assert(d.active);
starGate();pass();assert(!B);openDive();
d.air=1;swimScreen.goal=reefSites[6];diveAdvance(d,swimScreen,.05);
assert(!d.active);assert.equal(reefState().stars,7);
S=loadGame();assert.equal(reefState().ending,2);assert(bookOwn(123));
console.log('Star gate, Astrava, dive recovery and seven-ring course passed');

// A new visitor should meet all three trainers even before talking to Kit.
S.crests=1;S.coral=undefined;S.flags={taught:1,firstWild:true};S.team=[2,5,8,11].map(id=>make(id,12));travel(1);S.quiet=0;
const meet=[];
for(const stop of ['divers','nursery','spices','shellstage','beamlamp']){
 go(stop);
 for(let i=0;path.length&&i<270;i++){
  const step=path.shift();walk(step);
  if(trainerIntercept()){
   through();meet.push(B.routeId);assert.equal(B.kind,'road');
   assert.equal(await simulate(),'win');
   assert.equal(onArrival,stop);
  }
 }
 assert.equal(path.length,0);arrive();closeUI()
}
console.log('Reef path trainers',meet,reefWins());assert.equal(reefWins(),3);assert(reefState().fins);

// Resume below the surface, with movement, individual equipment and a duel in progress.
const tide=reefState();tide.permit=tide.nest=tide.lit=true;
launchDive();const oxygen=tide.dive.air;
diveRide(true);diveUse();
for(let i=0;i<12;i++)diveAdvance(tide.dive,swimScreen,.05);
assert(tide.dive.x<756&&tide.dive.air<=oxygen);
save();closeUI();S=loadGame();resume();
assert(over.innerHTML.includes('depthView'));assert.equal(reefState().dive.x,tide.dive.x);assert.equal(reefState().dive.mode,'turtle');
const before=reefState().dive.air;divePause();assert.equal(before,reefState().dive.air);
openDive();keyDuel('undertow');assert(B.under);B.turn=3;flipValve();const battleTide=waveType();
save();B=null;S=loadGame();resume();assert.equal(B.kind,'undertow');assert.equal(waveType(),battleTide);assert.equal(B.valve,0);
finish('loss');assert(!reefState().dive.active);assert(!B);assert(reefState().fins);
console.log('Mid-dive and mid-battle reloads, valve state and rescue on loss passed');
