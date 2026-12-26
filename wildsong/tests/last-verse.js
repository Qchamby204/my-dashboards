// Exercise both the revised sequence and ships already at the old lighthouse.
choice=4;newAdventure();pass();S.crests=7;travel(7);
S.tune=[5,5,0];S.items.chime=S.items.prism=0;
S.reserve=[make(10,25),make(10,34),make(12,25),make(25,23)];
for(const k of ['meet','trace','guard','span','deep','tune','rescue'])flag(k);
assert.equal(objective(),'light');
interact('gym');assert(!B&&!reel);closeUI();
assert.equal(choirMemory()[1][2].expression,'angry');
S.choir=4;assert.equal(objective(),'gym');
interact('light');assert(!reel&&!B);closeUI();
interact('gym');pass();assert.equal(B.kind,'gym');assert.equal(B.foes.at(-1).lv,58);
finish('win');pass();nextScene();pass();closeUI();
assert.equal(S.crests,8);assert.equal(objective(),'light');
S.items.chime=S.items.prism=0;
const prior=JSON.stringify(S),partySize=S.team.length+S.reserve.length;
interact('light');pass();
assert(!B&&lanternRescue);assert.equal(lanternRescue.crew.length,partySize);
assert(!/whistle|note|song|melody/i.test(over.innerHTML));
rescueAtGate(2);assert.equal(lanternRescue.step,0);
rescueAtGate(0);rescueAtGate(0);assert.equal(lanternRescue.step,1);
leaveLantern();assert(!lanternRescue&&!S.flags.orisonFreed);
interact('light');pass();[0,1,2].forEach(rescueAtGate);
assert(S.flags.orisonFreed);assert(!S.flags.coda);assert.equal(S.items.chime+S.items.prism,0);
assert(!S.caught.includes(50)&&S.seen.includes(50)&&bookOwn(50));
assert.equal(guideCount(),S.caught.length+1);
lanternRescue=null;S=loadGame();resume();pass();assert(S.flags.coda);
assert.equal(S.i,0);assert.equal(S.team.length+S.reserve.length,partySize);
for(const k of [51,52,53])register(k);assert(skyKey());
travel(7);assert.equal(objective(),'stone');
const replay=JSON.stringify(S);beginLastVerse();[0,1,2].forEach(rescueAtGate);finishLastVerse();assert.equal(JSON.stringify(S),replay);
interact('light');assert(over.innerHTML.includes('Replay Crest League'));choirEncore();pass();assert.equal(B.kind,'choir');
S=JSON.parse(prior);B=null;S.choir=2;resume();assert.equal(objective(),'light');interact('light');pass();assert.equal(B.kind,'choir');
S=JSON.parse(prior);B=null;showMap();startBattle('wild',[50],58,'Ancient duet',true);
S=loadGame();B=null;resume();pass();assert(!S.battle&&lanternRescue);leaveLantern();
S=JSON.parse(prior);S.reserve.push(make(50,58));register(50);save();S=loadGame();resume();pass();
assert(S.flags.coda);assert.equal(S.reserve.at(-1).id,50);assert.equal(guideCount(),S.caught.length);
console.log('Crest League before Vale, gate rescue, retry, reserve helpers, replay, guide, postgame and old saves passed.');
// Existing champions can join either migration patrol without replaying the game.
travel(7);assert(!migratingGuest());
const original=JSON.stringify(S.team.concat(S.reserve));
for(const route of [1,0]){
 interact('light');changePassage();setPassage(route);nextScene();S=loadGame();resume();
 // A finished save is asked once whether it wants to sail for the Lee. Not today.
 while(reel)nextLine(reel.rows[reel.n][2]?.choices?1:undefined);
 assert.equal(S.patrolRoute,route);assert.equal(original,JSON.stringify(S.team.concat(S.reserve)));
 const beforeReplay=JSON.stringify(S);beginLastVerse();
 assert(over.innerHTML.includes(route?'Light the channel':'Extend the perch'));
 [0,1,2].forEach(rescueAtGate);finishLastVerse();assert.equal(JSON.stringify(S),beforeReplay);
 for(let i=0;i<8;i++){
  travel(i);let id=migratingGuest();
  assert(id>=142&&id<276&&bloomIndex[id].first===id);
  assert.notEqual(bloomIndex[id].isle,i);assert(trackable(id)&&regionsOf(id).includes(i));
  assert(stepPool(south(),37).includes(id));assert(!stepPool(40,12).includes(id));
  if(!bookOwn(id))assert(!!grassPatch(id));
  assert(!secretId(id));islandNotes();assert(over.innerHTML.includes(passageLabel()));closeUI()
 }
}
console.log('Both patrols passed with 16 harbour visits and no change to the party.');
