// Resolve both choices through the same turn and save paths as a trainer fight.
choice=4;newAdventure();pass();S.flags.taught=1;S.flags.firstWild=true;
const initial=JSON.stringify(S);
function fight(ids=[1,6,9],modeName='story',kind='gym'){
 closeUI();B=null;mode='map';S=JSON.parse(initial);
 S.standard=modeName==='standard';S.veteran=modeName==='veteran';
 S.team=[6,9,3].map(id=>joinCrew(make(id,40),'Bellhaven'));
 S.team[0].nick='Spark';S.team[2].hp=0;
 startBattle(kind,ids,14,'Practice',false,null,kind==='echo'?{field:0}:{});
 assert.doesNotMatch(over.innerHTML,/Choose your lead/)
}
async function knockOut(){
 opponent().hp=1;B.intent='tap';
 await turn('move','s'+ally().id)
}
function checkPrompt(){
 assert(swapFree());assert.match(over.innerHTML,/Choose your lead/);
 assert(over.innerHTML.includes(name(opponent())));
 assert(over.innerHTML.includes('Up next · Lv. '+opponent().lv));
 assert(over.innerHTML.includes(types[affinity[opponent().id]]));
 assert.match(over.innerHTML,/chooseLead\(0\)/);assert.match(over.innerHTML,/chooseLead\(1\)/);
 assert.doesNotMatch(over.innerHTML,/chooseLead\(2\)|undefined|NaN/);
 assert(screenEl.inert)
}
function state(){return JSON.stringify([B.turn,B.h,B.intent,B.index,opponent().hp,party().map(m=>m.hp),B.gains])}
fight();
await knockOut();checkPrompt();assert.equal(B.turn,2);
assert.match(over.innerHTML,/Strong move/);
const first=state();
S=loadGame();resume();checkPrompt();assert.equal(state(),first);
await chooseLead(2);checkPrompt();
await chooseLead(1);
assert.equal(state(),first);assert.equal(B.ally,1);assert(B.participants.includes(1));
assert(!swapFree()&&!over.innerHTML&&!screenEl.inert);
assert.equal(loadGame().battle.ally,1);assert(!loadGame().battle.handoff);
await chooseLead(0);assert.equal(B.ally,1);assert.equal(state(),first);
await knockOut();checkPrompt();
const second=state();await chooseLead(1);
assert.equal(state(),second);assert.equal(B.ally,1);assert(!over.innerHTML);
S=loadGame();resume();assert(!swapFree()&&!over.innerHTML);
await knockOut();assert(!B);assert.doesNotMatch(over.innerHTML,/Choose your lead/);

// Standard chooses its counter before the player sees the incoming opponent.
fight([1,3,9],'standard');await knockOut();assert.equal(opponent().id,9);checkPrompt();
back();assert.equal(B.ally,0);assert(!swapFree()&&!over.innerHTML);
const n=B.turn;await turn('swap',1);assert.equal(B.turn,n+1);

fight();S.team[1].hp=0;await knockOut();assert(!swapFree()&&!over.innerHTML);
fight([1,9],'veteran');await knockOut();assert(!swapFree()&&!over.innerHTML);
fight([1,9],'story','echo');await knockOut();assert(!swapFree()&&!over.innerHTML);
fight([1,9]);ally().hp=1;B.intent='tap';await turn('move','soft');
assert.match(over.innerHTML,/Choose a replacement/);assert.doesNotMatch(over.innerHTML,/Choose your lead/);
const forced=B.turn;await turn('swap',1);assert.equal(B.turn,forced);assert.equal(B.ally,1);
console.log('Free lead choice, Standard counters, save and resume, repeated KOs, ordinary swaps, forced replacements and exclusions passed.');
