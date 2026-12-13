// Disposable returning save, including two wildlings of the same species.
start(1);S.crests=3;travel(3);
const nest=[S.x,S.y];
for(let i=0;i<2;i++)S.team.push(joinCrew(make(133,26),'Fernwild',false,i));
const [a,b,c]=S.team;
assert.notEqual(b.heart.id,c.heart.id);
assert.notEqual(b.heart.trait,c.heart.trait);
companions(1,2);assert.match(over.innerHTML,/Companions/);
playAtCamp(1,2);playAtCamp(2,1);assert.equal(friendScore(c,b),4);
for(let j=0;j<2;j++){S.steps+=24;playAtCamp(1,2)}
assert.equal(friendScore(c,b),12);assert.equal(friendScore(b,a),0);
const prize=S.items.prism;
friendStory(1,2,1);friendStory(1,2,2);
assert.equal(b.heart.chapter,1);
travel(2);
let changes=[];growOne(b,changes);assert.ok(changes[0].memory.includes(name(c)));b.nick='Petal';
S.reserve.push(S.team.pop());save();quitGame();playSlot(0);
let m=S.team[1];assert.equal(m.heart.choice,1);assert.equal(m.id,134);assert.equal(m.nick,'Petal');
assert.equal(friendScore(m,S.reserve.at(-1)),12);
S.team.push(S.reserve.pop());travel(3);assert.ok(m.heart.returned);assert.ok(friendReaction(m).includes('Niblit'));
const before=m.bond;noticeNest();assert.equal(m.bond,before);
growBond(m,75);friendStory(1,2,2);friendStory(1,2,2);friendStory(1,2,2);
assert.equal(m.heart.chapter,3);assert.equal(S.items.prism,prize+1);
friendHome(1,2);assert.match(over.innerHTML,/Where we met/);closeUI();
const legacy=JSON.parse(JSON.stringify(S));
for(const u of legacy.team)delete u.heart;
delete legacy.friendships;upgrade(legacy);
assert.equal(legacy.team[0].heart.home.island,0);assert.equal(legacy.team[1].heart.home.island,3);
const hearts=JSON.stringify(legacy.team.map(u=>u.heart));upgrade(legacy);
assert.equal(JSON.stringify(legacy.team.map(u=>u.heart)),hearts);
S.team=[m,S.team[2],S.team[0]];healAll();
startBattle('wild',[10],4,'Chirrup');B.h=0;swapTo(1);assert.equal(B.h,1);swapTo(0);assert.equal(B.h,1);
finish('run');assert.equal(friendScore(...S.team),12);
S.crests=7;travel(5);assert.equal(skyHere(),'snow');
for(let k=0;k<temperaments.length;k++){
 const u=lead();u.heart.trait=k;assert.ok(friendReaction(u).includes(temperament(u).snow));
 u.hp=1;assert.ok(friendReaction(u).includes(temperament(u).danger));healAll()
}
travel(0);S.haven??={};S.haven.storm=true;assert.equal(skyHere(),'rain');
assert.ok(friendReaction(lead()).includes(temperament(lead()).rain));S.haven.storm=false;
rivalBoard();assert.match(over.innerHTML,/Eira/);closeUI();
for(let i=0;i<3;i++){
 const info=rivalRoster(i);assert.ok(info.unlocked);assert.ok(info.ids.every(v=>names[v]));
 meetRival(i);startRival(i);
 const rec=rivalRecord(i);assert.equal(B.rival,i);
 assert.ok(B.foes.every(f=>f.skills.every(k=>moves[k])));
 if(i===0)assert.equal(moves[B.intent].fx,'swift');
 if(i===2)assert.equal(moves[B.intent].fx,'hex');
 finish('loss');pass();nextScene();closeUI();assert.equal(rivalRecord(i).losses,rec.losses+1);
 meetRival(i);assert.ok(over.innerHTML.includes(rivals[i].won));startRival(i);
 const old=S.items.prism;
 finish('win');pass();nextScene();closeUI();
 meetRival(i);assert.ok(over.innerHTML.includes(rivals[i].lost));startRival(i);
 finish('win');pass();nextScene();closeUI();assert.equal(S.items.prism,old+1)
}
assert.ok(!has('counterMeet')&&!has('fieldMeet')&&!has('raceMeet'));
startRival(1);
B.foes=[make(20,24),make(22,24),make(7,24)];
B.index=0;B.turn=2;B.last='s1';B.intent=null;predict();
assert.equal(B.switchTo,1);save();S=loadGame();resume();
assert.equal(B.switchTo,1);assert.match(practiceHint(),/Switch/);
assert.match(forecastSlot('s1',1,1.6),/Resisted/);
const hp=ally().hp;await turn('move',ally().skills[0]);
assert.equal(ally().hp,hp);assert.equal(opponent().id,22);assert.equal(B.foes[1].id,20);
assert.equal(B.switchTo,undefined);finish('loss');pass();nextScene();closeUI();
for(let i=0;i<3;i++){
 S.team=[3,6,9,11,21,33].map(id=>joinCrew(make(id,48),'Bellhaven'));
 startRival(i);const result=await simulate();assert.ok(['win','loss'].includes(result))
}
console.log('Companion identities, camp limits, branch, homecoming, Harmony, weather, three rivals and Kit switch reload passed.');
// One letter per coast, even if the optional challenge is replayed.
for(let i=0;i<8;i++){
 S.crests=8;travel(i);const [j]=invitations[i];delete S.flags['rivalLetter'+i];
 const stock=S.items.brew;
 for(let attempt=0;attempt<2;attempt++){
  startRival(j);assert.ok(B&&B.rival===j);B.sang=true;B.participants=[0,1];B.itemsUsed=0;
  finish('win');pass();nextScene();closeUI();assert.ok(has('rivalLetter'));assert.equal(S.items.brew,stock+2)
 }
}
assert.match(lettersFromRivals(),/8\/8/);
assert.equal(new Set(keeperParts.map((_,i)=>JSON.stringify(keeperScore(i)))).size,8);
assert.equal(new Set(keeperParts.map(part=>part[1])).size,8);
let paths=0;
const canvas=new Proxy({},{get:(o,k)=>()=>{paths++}});
for(let id=1;id<=speciesTotal;id++){
 const before=paths;
 signatureStrike(canvas,id,100,100,50,.42);
 assert.ok(paths>before,'signature '+id)
}
startBattle('gym',[4,5],40,'Vale');strikeMark(true,moves.s6);save();S=loadGame();resume();
assert.equal(B.scuffs.enemy.t,2);assert.ok(groundMark(2,1).includes('path'));
finish('loss');pass();nextScene();
console.log('All island invitations, Keeper scores, signature paths and battle terrain persistence passed.');
