// Run actual battle markup as well as the turn engine. Commands, animation
// completion and persistence are independent of the music settings.
choice=4;newAdventure();pass();S.flags.taught=1;S.flags.firstWild=true;
const mainGoal=taskName();
go('shop');
assert(path.length>0);assert.equal(walkingTarget().id,'shop');assert.equal($('goalName').textContent,thingsMap.get('shop').label);
assert.match($('goKey').innerHTML,/Stop/);
path=[];clock=10;quickGo();assert.equal(onArrival,null);assert.equal($('goalName').textContent,mainGoal);
clock=0;go('shop');go('not-on-this-map');assert.equal(path.length,0);assert.equal(onArrival,null);
const actions=new Set(),cues=new Set(),roots=new Set();
const priorSave=JSON.stringify(S),seedBefore=seed;
for(let id=1;id<=speciesTotal;id++)for(const lv of [3,18,50]){
 const m={id,lv},d=wildApproach(m),{answer,tell,offered}=d;
 const root=ancestry(id)[0];roots.add(root);actions.add(answer.id);cues.add(tell);
 assert.equal(new Set(offered).size,3);assert(offered.includes(answer));assert(answer.tells.includes(tell));
 assert.equal(answer,trustApproaches[newFriendTrait(S.nextCompanion,m)]);
 assert.deepEqual(wildApproach(m),d);
 assert(offered.every(a=>a.label&&a.act&&a.hint&&a.reply&&a.memory&&a.art));
 assert(!JSON.stringify(d).match(/whistle|notes|song|duet|singing/i))
}
assert.equal(roots.size,114);assert.equal(actions.size,6);assert.equal(cues.size,18);
assert.equal(seed,seedBefore);assert.equal(JSON.stringify(S),priorSave);
assert.match(duetMemory({firstDuet:[3,1,4]}),/When we met/);
assert.doesNotMatch(duetMemory({firstDuet:[3,1,4]}),/whistle|duet/i);
assert.equal(duetMemory({firstTrust:'<script>'}),'');
function wildTest(id=12,rare=false,level=4){
 S.team[0]=joinCrew(make(4,42),'Bellhaven',true);
 S.team[0].skills=['s4','tap','soft','power'];
 startBattle('wild',[id],level,'Wild encounter',rare);
 // Grown wildlings ask you to prove yourself. Every hatchling is ready at once.
 if(proudWild()){assert(!duetReady());B.stalked=true;updateBattle()}
 assert(duetReady());assert.equal(opponent().hp,maxhp(opponent()));
 assert.match($('commands').innerHTML,/openWildDuet\(\)/);assert.equal(catchLabel(),'Befriend')
}
wildTest();
for(const [index,scene] of ['arena/0.webp','arena/0.webp','arena/0.webp','arena/8.webp','arena/8.webp'].entries()){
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
captureUI();assert.match(over.innerHTML,/Befriend/);openWildDuet();
assert.doesNotMatch(over.innerHTML,/whistle|singPitch|duetKeys|song|repeat|note/i);
assert.equal((over.innerHTML.match(/approachWild\(/g)||[]).length,3);
assert(over.innerHTML.includes(currentDuet().tell));
const first=currentDuet();
for(const bad of [null,-1,'','constructor','never',trustApproaches.find(a=>!first.offered.includes(a)).id])await approachWild(bad);
assert(!first.choice);await turn('duet');assert.equal(B.turn,2);
captureUI();assert(!currentDuet());await approachWild(first.answer.id);await turn('duet');assert.equal(B.turn,2);
openWildDuet();const wrong=first.offered.find(a=>a!==first.answer);assert.equal(currentDuet().answer,first.answer);
const hp=ally().hp;B.intent='tap';await approachWild(wrong.id);
assert.equal(B.turn,3);assert(ally().hp<hp);assert(duetReady());assert(!opponent().firstTrust);
assert.equal(S.items.chime,inventory);
S=loadGame();resume();assert(duetReady());captureUI();assert(over.innerHTML.includes('Befriend'));
openWildDuet();assert(!currentDuet().choice);assert.equal(currentDuet().answer,first.answer);
assert(over.innerHTML.includes('Use '+things.chime[0]));
await turn('run');closeUI();
wildTest(17,true);assert(canBefriendWild());assert(duetOffer());
for(const tag of ['under','roof','cove','landmarkVisitor','sight']){
 B[tag]=1;assert(duetReady());delete B[tag]
}
await turn('run');
S.flags.taught=0;wildTest(10);openWildDuet();
const guide=currentDuet();assert(guide.guided);assert.equal(guide.answer.id,'crumb');
assert.match(over.innerHTML,/Share a crumb/);assert.match(over.innerHTML,/suggested/);
for(const a of guide.offered.filter(a=>a!==guide.answer)){
 await approachWild(a.id);assert.equal(B.turn,1);assert(!guide.choice);assert.match($('trustHint').textContent,/Try again/)
}
closeUI();await turn('run');S.flags.taught=1;
for(const [id,lv] of [[13,5],[16,16],[20,37]]){
 wildTest(id,id===13,lv);openWildDuet();
 const {answer}=currentDuet();
 const out=approachWild(answer.id);await approachWild(answer.id);await turn('duet');await out;
 assert.equal(B,null);assert.equal(S.items.chime,inventory);
 const m=S.team.at(-1);assert.equal(m.id,id);assert(m.bond>=3);
 assert.equal(m.firstTrust,answer.id);assert.equal(trustApproaches[m.heart.trait],answer);assert(!m.firstDuet);
 assert(duetMemory(m).includes(answer.memory));
 nextScene();pass();S=loadGame();resume();closeUI();assert.equal(S.team.at(-1).firstTrust,answer.id)
}
while(S.team.length<6)S.team.push(joinCrew(make(19,20),'Bellhaven'));
S.items.chime=0;S.items.prism=1;wildTest(18);openWildDuet();assert(over.innerHTML.includes('Use '+things.prism[0]));
closeUI();S.items.prism=0;openWildDuet();assert(!over.innerHTML.includes('captureUI()'));await approachWild(currentDuet().answer.id);assert.equal(S.team.length,6);assert.equal(S.reserve.at(-1).id,18);assert(S.reserve.at(-1).firstTrust);
nextScene();pass();startBattle('gym',[146,147],11,'Piper');assert(!canBefriendWild());assert(!duetOffer());
assert.match($('commands').innerHTML,/Charge/);
harmonyAction();assert.match(over.innerHTML,/Heal/);assert.match(over.innerHTML,/Switch/);closeUI();
finish('loss');nextScene();pass();
startBattle('legend',[51],6,'Witness',true);assert(!duetReady());assert.equal(chance('chime'),0);
B.turn=legendById(51).beat;B.intent='tap';await turn('guard');
assert.equal(opponent().hp,maxhp(opponent()));assert(duetReady());assert.equal(chance('chime'),0);
S=loadGame();resume();assert(duetReady());openWildDuet();await approachWild(currentDuet().answer.id);assert.equal(S.reserve.at(-1).id,51);assert(!S.reserve.at(-1).boss);
assert.equal(S.items.chime,0);assert.equal(S.items.prism,0);
console.log('114 families, 846 encounters, six temperaments, guided choices, misses, retries, saves, special encounters and legendary trust passed.');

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
