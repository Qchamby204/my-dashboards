choice=7;newAdventure();pass();S.crests=8;S.choir=4;S.flags.coda=1;
S.team=[make(3,19),make(30,11),make(10,5),make(76,28),make(95,33),make(81,41)];
for(let i=0;i<=8;i++)rememberTeam(i);
S.team=[make(6,55),make(51,39),make(54,60),make(23,22),make(60,50),make(45,59)];
restoreCrew(S);S.team[0].nick='Flame';S.team[3].hp=0;S.team[2].used.s54=4;
const team=JSON.stringify(S.team),inv=JSON.stringify(S.items),archive=JSON.stringify(S.fleet);
for(let j=0;j<9;j++){
 album(j);draftEcho(j);[0,1,2].forEach(togglePick);beginEcho();assert.equal(B.kind,'echo');
 assert.equal(party().length,3);assert.ok(party().concat(B.foes).every(m=>m.lv===50&&m.hp===maxhp(m)));
 assert.equal(fieldId(),Math.min(7,j));const n=S.items.tonic;
 await turn('item','tonic',0);assert.equal(S.items.tonic,n);assert.equal(B.turn,1);
 await turn('move','s6');S=loadGame();resume();assert.equal(B.kind,'echo');assert.equal(party()[0].nick,'Flame');
 for(let t=0;B&&t<100;t++){
  if(!ally().hp){await turn('swap',party().findIndex(m=>m.hp));continue}
  if(heavyTurn()&&!(B.turn<B.restUntil)){await turn('guard');continue}
  let hits=ally().skills.filter(k=>moves[k].p&&useLeft(ally(),k)>0&&k!=='soft');
  hits.sort((a,b)=>previewDamage(true,b)[0]-previewDamage(true,a)[0]);await turn('move',hits[0]||'last')
 }
 assert.equal(B,null);assert.equal(JSON.stringify(S.team),team);assert.equal(JSON.stringify(S.fleet),archive);
 assert.ok(has('echo',j),'Echo match '+j);closeUI()
}
assert.equal(echoCount(),9);assert.ok(S.flags.cupWinner);
const earned=JSON.parse(inv);earned.prism+=27;assert.deepEqual(S.items,earned);
draftEcho(8);[2,4,3].forEach(togglePick);beginEcho();finishEcho('loss');
assert.equal(JSON.stringify(S.team),team);assert.deepEqual(S.items,earned);
delete S.fleet;restoreCrew(S);assert.ok(S.latePhoto);assert.equal(echoTeam(8)[0].nick,'Flame');
assert.equal(echoTeam(3)[0].id,areas[3].team[0]);rememberTeam(3);assert.equal(echoTeam(3)[0].nick,'Flame');
console.log('Passed nine played Echo Cup matches, suspension, loss, archive and party isolation, rewards, and legacy reunion.');
