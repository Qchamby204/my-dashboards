// Check the real opening transitions, reload and story handoffs. No timers,
// currency, level thresholds or audio input are needed to learn a call.
for(const id of starters){
 titleScreen();opening();assert.equal(reel.rows.length,1);
 const hero=id===4?'D’Arcy':'Piper';
 $('heroInput').value=hero;if(id===4)skipReel();else nextLine();choose(id);newAdventure();
 assert.equal(mode,'map');assert.equal(S.hero,hero);assert(!reel&&!S.intro);
 assert(!firstShoreStep());S.steps=2;onArrival='friend';assert(firstShoreStep());
 assert(!($('speech').innerHTML.includes('Director Vale')));
 assert.match($('speech').innerHTML,/A man on the quay/);
 tapCall(0);tapCall(5);nextLine(0);assert.equal(reel.n,0);
 tapCall(1);nextLine(0);assert.match($('castFrame').className,/withPartner/);
 $('starterName').value='Echo';if(id===7)skipReel();else nextLine();through();
 assert(B&&duetReady()&&opponent().id===10);assert(S.flags.firstWild);
 assert.deepEqual(motif(),[0,5,1]);assert.equal(firstMate(),'Echo');
 const chimes=S.items.chime;
 S=loadGame();resume();assert.equal(opponent().id,10);
 assert.equal(S.hero,hero);assert.equal(firstMate(),'Echo');
 openWildDuet();assert(duetDraft.guided);
 duetDraft.score.answer.forEach(singPitch);await turn('duet');
 assert(S.caught.includes(10));assert.equal(S.items.chime,chimes);
 assert(!firstShoreStep());interact('friend');through();
 assert(has('meet')&&S.flags.emptyPlate);assert.equal(objective(),'site');
 const dest=taskId(),expected=bestTrail(thingsMap.get(dest));
 assert(firstWalk()&&expected.length>4);
 S.lastPlayed=Date.now()-3700000;recents();assert(over.innerHTML.includes('go(taskId(),true)'));closeUI();
 go(dest);assert.equal(onArrival,null);
 go(dest,true);
 for(const result of ['run','win']){
  encounter(10);assert.equal(B.resumeWalk,dest);finish(result);
  assert.equal(onArrival,dest);assert.deepEqual(path,expected)
 }
 const before=JSON.stringify(S);opening(true);through();assert.equal(JSON.stringify(S),before);
 closeUI();journal();assert(over.innerHTML.includes('A friend'));
 assert((over.innerHTML.match(/<button/g)||[]).length<=8);
 journalMemories();assert(over.innerHTML.includes('brass nameplate'));
 menu();assert(over.innerHTML.includes('Settings'));assert(!over.innerHTML.includes('Export save'));
 gameOptions();assert(over.innerHTML.includes('Export save'));
 voyageRecords();assert(over.innerHTML.includes('Charms'));
 closeUI()
}
const familyInstruments=new Set();
for(let id=1;id<=speciesTotal;id++){
 const habit=instrumentAction(id);
 assert(habit&&habit.endsWith('.'),names[id]);
 familyInstruments.add(instrumentAction(ancestry(id)[0]));
 S.seen=[id];entry(id,true);assert(over.innerHTML.includes(habit));assert(!over.innerHTML.includes('undefined'));
 S.seen=[];entry(id,true);assert(!over.innerHTML.includes(habit));closeUI()
}
assert.equal(familyInstruments.size,114);
for(let i=0;i<8;i++){
 S.crests=i;travel(i);journal();assert.match(over.innerHTML,/Local rumour/);
 assert(!over.innerHTML.includes('undefined'));islandNotes();assert(!over.innerHTML.includes('undefined'));closeUI()
}
console.log('Opening, all starters, first duet reload, bell memory, compact journal, options and 114 instrument entries passed.');
