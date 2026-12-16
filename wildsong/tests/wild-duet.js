// Run actual battle markup as well as the turn engine. Commands, animation
// completion and persistence are independent of the music settings.
choice=4;newAdventure();pass();S.flags.taught=1;S.flags.firstWild=true;
const mainGoal=taskName();
go('shop');
assert(path.length>0);assert.equal(walkingTarget().id,'shop');assert.equal($('goalName').textContent,thingsMap.get('shop').label);
assert.match($('goKey').innerHTML,/Stop/);
path=[];clock=10;quickGo();assert.equal(onArrival,null);assert.equal($('goalName').textContent,mainGoal);
clock=0;go('shop');go('not-on-this-map');assert.equal(path.length,0);assert.equal(onArrival,null);
const rules=new Set();
for(let id=1;id<=speciesTotal;id++)for(const lv of [3,18,50]){
 const score=wildScore(id,lv,[3,3,3]);
 assert.equal(new Set(score.keys).size,3);rules.add(score.rule);
 assert(score.answer.every(x=>x>=0&&x<=2));
 assert.equal(score.answer.length,lv===3?3:lv===18?4:5);
 const expected=score.rule===2?score.phrase.map(k=>2-k):score.rule===1?[...score.phrase].reverse():score.phrase;
 assert.deepEqual(score.answer,expected)
}
assert.equal(rules.size,3);
function wildTest(id=12,rare=false,level=4){
 S.team[0]=joinCrew(make(4,42),'Bellhaven',true);
 S.team[0].skills=['s4','tap','soft','power'];
 startBattle('wild',[id],level,'Wild encounter',rare);
 assert(!duetReady());opponent().hp=Math.floor(maxhp(opponent())/2);updateBattle()
}
wildTest();
for(const [index,scene] of ['dawn/arena0.webp','bg/1.webp','bg/1.webp','surge/sunset.webp','dawn/arena0.webp'].entries()){
 portState().offset=index*165;assert.equal(duelStage(),scene)
}
portState().offset=0;
const initial=JSON.stringify(S);
assert.match($('commands').innerHTML,/data-move/);
togglePlan();for(const k of moveChoices()){
 pickMove(k);assert.equal(plannedMove,k);
 assert(!actionReadout().includes('undefined'));assert.match(actionReadout(),/commitMove/)
}
togglePlan();assert.equal(JSON.stringify(S),initial);
togglePlan();pickMove('soft');await commitMove();assert.equal(B.turn,2);assert.equal(ally().used.soft,1);
assert(!planning&&!plannedMove);assert(opponent().hp>0);
B.h=0;opponent().hp=8;B.them.burn=0;save();
const inventory=S.items.chime;
captureUI();assert.match(over.innerHTML,/Wild duet/);openWildDuet();singPitch(0);unsing();
assert.equal(currentDuet().picked.length,0);await turn('duet');assert.equal(B.turn,2);
captureUI();assert(!currentDuet());await turn('duet');assert.equal(B.turn,2);
openWildDuet();const wrong=currentDuet().score.answer.map(x=>(x+1)%3);wrong.forEach(singPitch);
const hp=ally().hp;B.intent='tap';await turn('duet');
assert(B.duetTried);assert.equal(B.turn,3);assert(ally().hp<hp);assert(!duetReady());
assert.equal(S.items.chime,inventory);
S=loadGame();resume();assert(B.duetTried);assert(!duetReady());captureUI();assert(!over.innerHTML.includes('Wild duet'));
await turn('run');closeUI();
wildTest(17,true);assert(canSingToWild());assert(duetOffer());await turn('run');closeUI();
for(const legend of [49,50,51,276]){startBattle('wild',[legend],20,'Ancient duet',true);assert(!canSingToWild());finish('run');closeUI()}
assert.deepEqual(wildScore(1,3,[0,2,4]).answer,wildScore(3,3,[0,2,4]).answer);
for(const [id,lv] of [[13,5],[16,16],[20,37]]){
 wildTest(id,false,lv);captureUI();openWildDuet();
 const d=currentDuet(),notes=d.score.answer.map(n=>d.score.keys[n]);
 d.score.answer.forEach(singPitch);singPitch(-1);assert.equal(d.picked.length,d.score.answer.length);
 const out=turn('duet');await turn('duet');await out;
 assert.equal(B,null);assert.equal(S.items.chime,inventory);
 const m=S.team.at(-1);assert.equal(m.id,id);assert(m.bond>=3);
 assert.deepEqual(m.firstDuet,notes);assert.match(duetMemory(m,1),/Our first duet/);
 nextScene();pass();S=loadGame();resume();closeUI();assert.deepEqual(S.team.at(-1).firstDuet,notes)
}
while(S.team.length<6)S.team.push(joinCrew(make(19,20),'Bellhaven'));
S.items.chime=0;S.items.prism=0;wildTest(18);openWildDuet();currentDuet().score.answer.forEach(singPitch);
await turn('duet');assert.equal(S.team.length,6);assert.equal(S.reserve.at(-1).id,18);assert(S.reserve.at(-1).firstDuet);
nextScene();pass();startBattle('gym',[146,147],11,'Piper');assert(!canSingToWild());assert(!duetOffer());
console.log('Preview, 846 wild scores, undo, repeat taps, turn loss, resume, ordinary catches and full party passed.')
