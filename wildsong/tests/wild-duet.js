// Run actual battle markup as well as the turn engine. Commands, animation
// completion and persistence are independent of the music settings.
choice=4;newAdventure();pass();S.flags.taught=1;S.flags.firstWild=true;
const mainGoal=taskName();
go('shop');
assert(path.length>0);assert.equal(walkingTarget().id,'shop');assert.equal($('goalName').textContent,thingsMap.get('shop').label);
assert.match($('goKey').innerHTML,/Stop/);
path=[];clock=10;quickGo();assert.equal(onArrival,null);assert.equal($('goalName').textContent,mainGoal);
clock=0;go('shop');go('not-on-this-map');assert.equal(path.length,0);assert.equal(onArrival,null);
const rules=new Set(),calls=new Map();
for(let id=1;id<=speciesTotal;id++)for(const lv of [3,18,50]){
 const score=wildScore(id,lv),root=ancestry(id)[0],phrase=score.phrase.slice(0,3).map(i=>score.keys[i]);
 assert.deepEqual(phrase,familyCall(root));assert.deepEqual(phrase,familyCall(id));
 calls.set(root,phrase.join(','));
 assert.equal(new Set(score.keys).size,3);rules.add(score.rule);
 assert(score.answer.every(x=>x>=0&&x<=2));
 assert.equal(score.answer.length,lv===3?3:lv===18?4:5);
 const expected=score.rule===2?score.phrase.map(k=>2-k):score.rule===1?[...score.phrase].reverse():score.phrase;
 assert.deepEqual(score.answer,expected)
}
assert.equal(rules.size,3);assert.equal(calls.size,114);assert.equal(new Set(calls.values()).size,114);
function wildTest(id=12,rare=false,level=4){
 S.team[0]=joinCrew(make(4,42),'Bellhaven',true);
 S.team[0].skills=['s4','tap','soft','power'];
 startBattle('wild',[id],level,'Wild encounter',rare);
 assert(duetReady());assert.equal(opponent().hp,maxhp(opponent()));
 assert.match($('commands').innerHTML,/openWildDuet\(\)/);assert.equal(catchLabel(),'Duet')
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
assert.equal(B.turn,3);assert(ally().hp<hp);assert(duetReady());
assert.equal(S.items.chime,inventory);
S=loadGame();resume();assert(duetReady());captureUI();assert(over.innerHTML.includes('Wild duet'));
openWildDuet();assert.equal(currentDuet().picked.length,0);assert.match(over.innerHTML,/Use a chime/);
await turn('run');closeUI();
wildTest(17,true);assert(canSingToWild());assert(duetOffer());
for(const tag of ['under','roof','cove','landmarkVisitor','sight']){
 B[tag]=1;assert(duetReady());delete B[tag]
}
await turn('run');
S.flags.taught=0;wildTest(10);openWildDuet();
const guide=currentDuet();singPitch((guide.score.answer[0]+1)%3);
assert.equal(guide.picked.length,0);assert.match($('duetHint').textContent,/Almost/);
guide.score.answer.forEach(singPitch);assert.equal($('sendDuet').disabled,false);
closeUI();await turn('run');S.flags.taught=1;
for(const [id,lv] of [[13,5],[16,16],[20,37]]){
 wildTest(id,id===13,lv);openWildDuet();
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
assert.match($('commands').innerHTML,/Harmony/);
harmonyAction();assert.match(over.innerHTML,/Heal/);assert.match(over.innerHTML,/Switch/);closeUI();
finish('loss');nextScene();pass();
startBattle('legend',[51],6,'Witness',true);assert(!duetReady());assert.equal(chance('chime'),0);
B.turn=legendById(51).beat;B.intent='tap';await turn('guard');
assert.equal(opponent().hp,maxhp(opponent()));assert(duetReady());assert.equal(chance('chime'),0);
S=loadGame();resume();assert(duetReady());openWildDuet();currentDuet().score.answer.forEach(singPitch);
await turn('duet');assert.equal(S.reserve.at(-1).id,51);assert(!S.reserve.at(-1).boss);
assert.equal(S.items.chime,0);assert.equal(S.items.prism,0);
console.log('114 unique family calls, 846 scores, guided notes, misses, retries, saves, special encounters and full-health legendary duet passed.');

// Use the actual turn engine for every keeper lesson. A forecast must
// neither complete the lesson nor change the next hit.
for(let i=0;i<8;i++){
 closeUI();B=S.battle=null;S.i=i;S.crests=i;showMap();
 S.team=[make(4,50),make(7,50)];restoreCrew(S);
 startBattle('gym',[10,12],25,'Keeper');B.intent='tap';
 assert(!B.lessonDone);assert(keeperPrompt());tacticsMenu();assert.match(over.innerHTML,/35%/);closeUI();
 const prior=JSON.stringify(S);previewDamage(true,'s4');assert.equal(JSON.stringify(S),prior);
 if(i===0||i===4){
  B.turn=rhythms[i][0];assert(heavyTurn());await turn('guard')
 }else if(i===5)await turn('swap',1);
 else{
  if(i===2)B.h=4;
  if(i===3)B.us.prior='tap';
  const key=[null,'b5','s4','s4',null,null,'tap','s9'][i];
  ally().skills[0]=key;await turn('move',key)
 }
 assert(B.lessonDone,'lesson '+i);assert(!keeperPrompt());
 S=loadGame();resume();assert(B.lessonDone)
}
console.log('Every keeper lesson resolves in battle and persists on reload.');
