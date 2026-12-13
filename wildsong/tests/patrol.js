choice=7;newAdventure();pass();
let original=JSON.parse(JSON.stringify(S));delete original.windways;original.crests=2;original.i=2;original.flags.span2=1;
storage[key]=JSON.stringify(original);S=loadGame();assert.equal(previousAdventure().windways,undefined);assert.equal(S.windways,1);assert.ok(routeClear());assert.equal(S.team[0].id,7);
S.crests=8;S.team=[make(7,60),make(4,60)];restoreCrew(S);
for(let i=0;i<8;i++){
 travel(i);flag('trace');flag('deep');showMap();
 for(let j of i%2?[5,6]:[5,6,7]){
  if(j===7)enterVault();
  const p=thingsMap.get('coach'+j);
  const steps=bestTrail(p);assert.ok(steps,i+' '+j);
  for(let d of steps){S.x+=dirs[d][0];S.y+=dirs[d][1]}
  assert.equal(trainerIntercept(),true);
  pass();assert.equal(B.routeId,j);assert.ok(B.foes.every(m=>m.skills.length===4));
  finish('win');pass();nextScene();closeUI();
 }
}
assert.ok(S.flags.watchCaptain);assert.equal(courierCount(),20);
travel(0);const m=make(2,23);m.used.s2=4;m.metAs=1;S.team=[m];m.xp=99;encounter(10);rewardXP(opponent(),false);finish('win');assert.ok(evolutionNext);
S=loadGame();resume();assert.equal(review.list.length,2);assert.equal(review.list[0].k,'s3');
resolveOffer(false,true);assert.equal(S.team[0].skills[0],'s2');assert.equal(useLeft(S.team[0],'s2'),10);
S.coins=1000;stitchRibbon(1);assert.equal(S.coins,580);stitchRibbon(1);assert.equal(S.coins,580);
assert.equal(loadGame().dye,1);
console.log('Passed 20 patrol interceptions, pre-update slot backup, old story access, evolution interruption, move uses and ribbon persistence.');

S.reserve=[make(1,5)];S.crests=4;
assert.ok(!canPractise());S.crests=5;assert.ok(canPractise());
restoreCrew(S);let apprentice=S.reserve[0];apprentice.nick='June';apprentice.used.s1=1;
const prior=apprentice.skills.slice();campRoster();trainingOffer(0);practise(0);
assert.equal(apprentice.lv,areas[5].l-1);assert.equal(apprentice.id,3);
assert.ok(evolutionNext);evolutionNext();assert.ok(evolutionNext);evolutionNext();
assert.ok(review.list.length>6);assert.ok(review.list.every(v=>v.m===apprentice));
assert.ok(loadGame().reserve[0].pending.includes('s2'));
resolveOffer(false,true);assert.deepEqual(prior,apprentice.skills);assert.equal(apprentice.used.s1,1);
S.team.push(S.reserve.pop());const mem=JSON.stringify(apprentice);rememberChange(1,2);pass();assert.equal(JSON.stringify(apprentice),mem);
for(let n of [10,11,12,14,16,18,20]){
 S.team=[make(n,20),make(40,20)];restoreCrew(S);S.team[1].hp=25;
 encounter(10);swapTo(1);
 if(n===10||n===11)assert.equal(B.h,1);
 if(n===11||n===12)assert.ok(B.us.tailwind);
 if(n===14)assert.ok(ally().hp>25);
 if(n===16)assert.equal(B.them.def,-1);
 if(n===18)assert.equal(B.us.def,1);
 if(n===20)assert.ok(B.them.slow);
 assert.ok(B.perks.gift0);swapTo(0);swapTo(1);assert.ok(!B.us.tailwind);
 finish('run');closeUI()
}
console.log('Reserve lessons, double evolution, replay and six switching abilities passed.')
