// New story beats: song locks, the jar, Vale at the lantern, older saves and wrong notes.
start(4);S.flags.meet0=S.flags.trace0=S.flags.guard0=1;
crossing();assert(lockSong);assert.match(over.innerHTML,/Repeat the three notes/);
lockNote(0);assert.equal(lockSong.misses,1);lockNote(5);lockNote(0);assert.equal(lockSong.misses,2);
assert.equal(lockSong.picked.length,0);assert.match($('lockHelp').innerHTML,/Next note: G/);
closeUI();assert(!has('span'));
crossing();adaCall.forEach(lockNote);assert(reel.rows.some(r=>r[0]==='A man at the rail'));through();
assert(has('span'));assert.equal(S.flags.stranger,1);assert.equal(strangerRows().length,0);
for(const i of [3,5]){S.i=i;S.crests=i;S.area='coast';crossing();assert(lockSong,'lock '+i);[...lockSong.answer].forEach(lockNote);through();assert(has('span'))}
for(const i of [1,2,4,6,7]){S.i=i;crossing();assert(!lockSong);assert.match(over.innerHTML,/Review evidence/);closeUI()}
// The first tap asks about sound once. Closing it leaves the title as it was.
let began=0;soundAsked=false;assert(askSound(()=>began++));assert.match(over.innerHTML,/Play quietly/);esc();assert.equal(began,0);
assert(askSound(()=>began++));setSound(false);assert.equal(began,1);assert.equal(localStorage.getItem('ws.sound'),'off');assert(!askSound(()=>{}));
// Every answer follows its printed rule.
for(const [hi,lo] of [[5,2],[4,1],[3,0]])assert(pipes[hi]>pipes[lo]);
// The jar reaches a new game on Coral Key and an older save at its next crest.
assert.equal(jarMemory(0).length,0);assert.match(jarMemory(1)[0][1],/Neri sets/);assert.match(jarMemory(4)[0][1],/parcel from Neri/);
jarMemory(4)[3][2].choices[1][1]();assert.equal(S.jar,1);assert.equal(jarMemory(4).length,0);assert.equal(jarMemory(5).length,1);
assert.equal(loadGame().jar,1);
// Technique order.
S.crests=0;assert(!knows('rally'));S.crests=1;assert(knows('rally')&&!knows('burst'));assert.match(newTechnique(),/Rally/);
S.crests=3;assert(knows('relay'));S.crests=4;assert.equal(newTechnique(),'');
// An older champion who never met Orison is sent to Vale first. A finished save is not.
S.crests=8;S.choir=4;travel(7);assert(valeWaiting());assert.equal(taskName(),'Face Vale at the lantern');
S.team=[6,45,21,19,40].map(id=>joinCrew(make(id,58),'Bellhaven'));
interact('light');through();assert.equal(B.kind,'lantern');assert(gauntlet());
B.h=4;B.turn=2;const heavies=[...Array(24)].map((_,t)=>{B.turn=t+1;return heavyTurn()});B.turn=heavies.indexOf(true)+1;
B.guarding=false;tacticalDamage(false,20,false,moves.tap);assert.equal(B.h,0);
B.h=4;B.guarding=true;tacticalDamage(false,20,false,moves.tap);assert.equal(B.h,4);
B.guarding=false;tacticalDamage(false,20,false,moves.tap,true);assert.equal(B.h,4);
save();S=loadGame();resume();assert.equal(B.kind,'lantern');finish('loss');through();assert(valeWaiting());
interact('light');through();finish('win');assert(lockSong);assert(S.flags.lantern7);
closeUI();assert.equal(taskName(),'Answer Orison');interact('light');
while(lockSong){[...lockSong.answer].forEach(lockNote);if(S.caught.includes(50)&&!S.flags.coda){S=loadGame();resume()}through()}
assert(S.flags.coda);assert(!valeWaiting());
travel(7);interact('light');through(1);assert.equal(S.flags.orisonMate,2);assert(!S.team.concat(S.reserve).some(m=>m.id===50));
interact('light');assert.match(over.innerHTML,/Replay High Choir/);closeUI();
S.choir=4;S.flags.lantern7=0;assert(!valeWaiting());
console.log('Song locks, stranger, jar, techniques, Vale, Orison, old saves and reloads passed.');
