// Player choices, returning saves, both wind puzzles and the new single-battle rules.
opening();assert.equal(reel.rows.length,1);nextLine();assert.equal(mode,'choose');
choice=7;newAdventure();assert.equal(mode,'map');assert(!reel);S.steps=1;
assert(!firstShoreStep());S.steps++;assert(firstShoreStep());
S.tune=[4,3,1];nextLine(1);through();assert.equal(S.flags.shoreRescue,'plank');assert.equal(opponent().id,10);finish('run');
assert.deepEqual(S.tune,[4,3,1]);assert.deepEqual(loadGame().tune,[4,3,1]);
opening(true);through();assert.deepEqual(S.tune,[4,3,1]);closeUI();
// Catch Chirrup west of the landing, where the ordinary goal button only hints.
assert(!roofAvailable());S.x-=2;
const friendTrail=bestTrail(thingsMap.get('friend'));
assert(firstWalk()&&friendTrail.length>4);
go('friend',true);encounter(10);fm('caught');nextScene();through(1);
assert.equal(onArrival,'friend');assert.deepEqual(path,friendTrail);
assert(roofAvailable());interact('studio');assert(over.innerHTML.includes('A thread under the door'));
roofStory();through();assert(flight);const chimes=S.items.prism;
steerFlight(2);assert.equal(flight.step,0);assert(flight.miss);
for(const i of [0,1,2])steerFlight(i);through();
assert(S.flags.roofNest);assert.equal(S.items.prism,chimes+2);
startFlight(false);assert(!flight);assert.equal(S.items.prism,chimes+2);
meetPaperBird();assert.equal(opponent().id,146);assert(B.roof);
finish('run');assert(!S.flags.roofFriend);meetPaperBird();
S=loadGame();resume();assert.equal(opponent().id,146);finish('caught');through();nextScene();
assert(S.flags.roofFriend);assert.equal(roofFamily().origin,'Kip’s roof');meetPaperBird();assert(!B);
S.crests=4;startFlight(true);assert(!flight);
S.crests=5;roofStory();through();assert(flight.storm);
for(const i of [1,2,0,1,1])steerFlight(i);through();
assert(S.flags.harbourSafe);assert.equal(S.items.prism,chimes+5);
startFlight(true);assert(!flight);assert(loadGame().flags.harbourSafe);closeUI();
S.crests=8;S.reserve=[make(142,1)];trainingOffer(0);
for(const text of ['3 evolutions','Lv. 9 · Pippaw','Lv. 20 · Russetail','Lv. 36 · Pomaraja'])assert(over.innerHTML.includes(text),text);
const roots=new Set(),pools=new Set();
for(let i=1;i<=speciesTotal;i++){
 const root=ancestry(i)[0];roots.add(root);
 const keys=learn({id:i,metAs:root}).map(([k])=>k);
 assert.equal(keys.filter(k=>k.startsWith('lesson_')).length,3,names[i]);
 assert.equal(keys.length,new Set(keys).size);
 if(root===i)pools.add(keys.filter(k=>!/^s[0-9]/.test(k)).sort().join('/'))
}
assert.equal(roots.size,114);assert.equal(pools.size,114);assert.equal(Object.keys(lineGifts).length,12);
for(const [i,a] of areas.entries()){
 assert(!a.team.some(id=>trainerData(0,i).ids.includes(id)),a.n);
 assert(a.team.some(id=>id>=142));
 for(let lv=10;lv<=60;lv++){
  const full=keeperEncore(i,lv);assert.equal(full.length,new Set(full).size,a.n+' rematch')
 }
}
console.log('Bellhaven prologue, rooftop retry, catch, save, rescue, training, 114 family move lists and 8 unique Keeper squads passed.');
function fresh(ids){
 if(B){finish('loss');nextScene()}closeUI();S.team=ids.map(id=>make(id,12));S.charm='';S.standard=false;S.veteran=false;S.hold=false;restoreCrew(S);
 S.flags.taught=1;S.i=0;S.area='coast';showMap()
}
for(const method of ['guard','swap','relay','move']){
 fresh([4,7]);startBattle('gym',[146],8,'Piper');assert.equal(windBeat(),'fold');assert(!heavyTurn());
 await turn('guard');assert.equal(windBeat(),'gust');assert(heavyTurn());assert(B.turn>=B.restUntil);
 B.h=2;save();S=loadGame();resume();assert.equal(windBeat(),'gust');
 const before=ally().hp;const other=party()[1].hp;
 await turn(method,method==='move'?'tap':1);
 if(method==='swap'||method==='relay'){
  assert.equal(ally().hp,other);assert(B.us.tailwind);assert.equal(B.us.charge,.2);
  if(method==='relay'){assert.equal(B.turn,2);assert.equal(previewDamage(false,B.intent)[1],0);await turn('move','soft');assert.equal(ally().hp,other)}
 }else if(method==='guard'){assert(B.them.stun);assert.equal(B.h,4)}
 else assert(before>ally().hp);
 assert.equal(B.turn,3);assert(!heavyTurn());
}
fresh([146,10,4]);startBattle('gym',[10,146],8,'Keeper Piper');opponent().hp=1;await turn('move','tap');
assert.equal(windBeat(),'fold');assert(swapFree());await turn('swap',1);assert.equal(windBeat(),'fold');assert(B.us.def>=1);
await turn('move','soft');assert.equal(windBeat(),'gust');
console.log('Piper’s warning, switching, Relay, Guard, attack, free handoff, saved gust and recovery beat passed.');
for(const id of [64,158,7]){
 fresh([id,4]);startBattle('wild',[20],14,'Tide lesson');
 const move='s'+id;await turn('move',move);
 if(id===7){assert(B.them.slow);assert(!livePass());continue}
 assert.equal(livePass(),id===64?'bubble':'pearl');
 save();S=loadGame();resume();assert(livePass());
 B.them.stun=true;await turn('swap',1);
 assert(!livePass());
 const k=id===64?'screen':'charge';assert.equal(B.us[k],.5);
 const snapshot=JSON.stringify(S);previewDamage(id===158,'tap');assert.equal(snapshot,JSON.stringify(S));
 const boosted=tacticalDamage(id===158,20,false,moves.tap,true);
 assert.equal(tacticalDamage(id===158,20,false,moves.tap),boosted);assert(!B.us[k]);
 const normal=tacticalDamage(id===158,20,false,moves.tap,true);
 assert(id===64?boosted<normal:boosted>normal)
}
fresh([158,64]);startBattle('wild',[20],14,'Pearl expiry');
await turn('move','s158');await turn('move','soft');assert(!livePass());
await turn('move','s158');await turn('swap',1);assert(!B.us.charge);
fresh([1,4]);startBattle('wild',[10],3,'Mercy');
assert(forecastSlot('soft',1,1).includes('Safe'));assert(!previewMoves().includes('Leaves 1 HP'));
opponent().hp=1;await turn('move','soft');assert.equal(opponent().hp,1);
for(const key of Object.keys(lessons)){
 fresh([1,4]);startBattle('wild',[18],15,'Lessons');const k='lesson_'+key;
 ally().skills[1]=k;B.intent='tap';let old=JSON.stringify(S);previewDamage(true,k);assert.equal(old,JSON.stringify(S));
 await turn('move',k);assert.equal(ally().used[k],1);assert(Number.isFinite(ally().hp)&&Number.isFinite(opponent().hp))
}
console.log('16 techniques, three Tide signatures, timed switches, safe damage forecasts and Gentle tap passed.');
fresh([1,7]);
const sprig=S.team[0], priorSet=sprig.skills.slice();sprig.lv=30;sprig.hp=maxhp(sprig);
const picks=lessonSet(1);familyDesk(0);assert(over.innerHTML.includes('Choose this move'));
familyDesk(0,picks[0][0]);assert(over.innerHTML.includes('Choose which move'));
equip(0,1,picks[0][0]);assert.equal(loadGame().team[0].skills[1],picks[0][0]);
priorSet[1]=picks[0][0];assert.deepEqual(sprig.skills,priorSet);
console.log('Existing high-level partner can pick a family technique directly and save the choice.');
S.standard=true;S.choir=3;S.crests=8;travel(7);
for(const vet of [false,false,true,false]){
 S.veteran=vet;choirScene();through();
 assert.equal(B.foes.at(-1).id,rivalId(S.starter,57));
 assert.equal(B.them.def,vet?1:0);
 assert.equal(B.h,!vet&&S.flags.miraRehearsals===2?4:0);
 if(B.h===4){finish('win');assert(!S.flags.miraRehearsals)}
 else finish('loss');
 nextScene()
}
console.log('Mira’s ace, repeat attempt bonus, Veteran rules and win reset passed.');
