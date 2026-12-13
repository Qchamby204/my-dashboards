// Finales share Harmony with catching and normal attacks, but are independent
// of learnt move uses, party swaps, speed, motion settings and reloads.
choice=1;newAdventure();pass();S.flags.taught=1;S.flags.firstWild=true;
function concertBattle(kind='wild',ids=[10],lv=16){
 closeUI();B=S.battle=null;showMap();
 S.team=[make(9,40),make(3,40)];restoreCrew(S);S.items.chime=9;
 startBattle(kind,ids,lv,'Concert',true);assert.equal(B.kind,kind)
}
concertBattle();B.h=4;
const typesSeen=new Set();
for(let id=1;id<=speciesTotal;id++){
 S.team[0]=make(id,40);
 const m=finaleMove(id),gift=codaGift(id),snap=JSON.stringify(S);
 assert(m.p>0&&m.name&&m.t&&m.key==='s'+id,'signature '+id);
 assert(gift[0]&&typeof gift[1]==='function');typesSeen.add(m.t);
 finaleMenu();assert(over.innerHTML.includes(m.name));assert.doesNotMatch(over.innerHTML,/undefined|NaN/);
 const [a,b]=codaRange();assert(a>=0&&b>=a&&b<opponent().hp);
 assert.equal(JSON.stringify(S),snap);
 // Execute every perk against the same opponent, then restore a clean state.
 const before=opponent().hp;
 await attack(true,'s'+id,true);
 assert.equal(B.finaleId,id);assert(opponent().hp>=1&&opponent().hp<before);
 assert(ally().hp>0&&ally().hp<=maxhp(ally()));
 S=JSON.parse(snap);B=S.battle
}
assert.equal(typesSeen.size,9);
assert.equal(Object.keys(specialGifts).length,19);
for(const id of [3,6,9,50,278,280]){
 concertBattle();S.team[0]=make(id,40);B.h=4;B.us.burn=2;B.us.slow=true;B.them.atk=1;S.team[1].hp=4;
 await attack(true,'s'+id,true);
 if(id===3||id===50)assert(S.team[1].hp>4);
 if(id===6)assert(B.us.atk===1&&!B.us.slow);
 if(id===9)assert(B.us.screen===.3&&!B.us.slow&&!B.us.burn);
 if(id===50||id===280)assert.equal(B.h,1);
 if(id===278)assert(B.them.def===-1&&B.us.charge===.15);
 if(id===280)assert.equal(B.them.atk,0)
}
concertBattle();B.h=3;await turn('finale',9,B.turn);assert.equal(B.turn,1);
B.h=4;B.us.stun=true;await turn('finale',9,B.turn);assert.equal(B.turn,1);
B.us.stun=false;await turn('finale',3,B.turn);await turn('finale',9,2);assert.equal(B.h,4);
assert.match(actionReadout(),/fullChord/);harmonyAction();assert.match(over.innerHTML,/Perform Finale/);
S.hold=false;toggleNotes(false);assert(S.hold);B.them.burn=2;opponent().hp=6;B.intent='tap';ally().skills=['tap'];ally().used.s9=99;
harmonyAction();assert.match(over.innerHTML,/Catch now/);assert.equal(chance('chime'),100);
assert.deepEqual(codaRange(),[5,5]);await turn('finale',9,1);
assert.equal(ally().used.s9,99);assert.equal(B.turn,2);assert.equal(B.h,0);assert.equal(B.finaleId,9);
assert(!B.burstUsed&&S.hold&&B.scuffs.enemy.hard);assert.equal(opponent().hp,1);assert.equal(B.them.burn,0);
save();S=loadGame();resume();assert.equal(B.finaleId,9);assert(B.scuffs.enemy.hard);
B.h=4;await turn('finale',9,2);assert.equal(B.turn,2);assert(!canFinishSong());assert(!actionReadout().includes('fullChord'));
swapTo(1);assert(!canFinishSong());assert.match(finaleLink(),/used this battle/);
concertBattle('counterMeet',[4,6],60);B.h=4;B.switchTo=1;
const outgoing=opponent(),current=outgoing.hp,leadHP=ally().hp;
finaleMenu();assert.match(over.innerHTML,/After switch/);
await turn('finale',9,1);assert.equal(outgoing.hp,current);assert.equal(ally().hp,leadHP);
assert.equal(B.moment.event,'finish');assert.equal(B.moment.turn,1);
for(let i=0;i<3;i++){
 concertBattle(rivals[i].kind,[2,3],30);B.turn=3;B.intent='tap';await turn('guard');
 assert.equal(B.moment.event,'block');assert(!B.scuffs?.friend);
 assert.match(settleRival('loss'),/farewell/);save();S=loadGame();resume();
 assert(rivalRecall(i,rivalRecord(i)).includes(names[9]));assert.equal(rivalRecord(i).memory.turn,3);
 S.team[1].hp=0;rememberMatch(true,moves.tap);assert.equal(B.moment.event,'last')
}
for(const id of [49,51,52,53,54,123,132,141,...crowns.map(m=>m.id)]){
 concertBattle('legend',[id],27);
 B.turn=legendById(id).beat;updateBattle();
 assert.match(legendGauge(),/Heavy now/);assert.equal($('field').dataset.legend,'strike');
 B.them.stun=true;updateBattle();assert.match(legendGauge(),/Dazed/);assert.notEqual($('field').dataset.legend,'strike');
 B.h=4;opponent().hp=3;B.them.burn=2;await turn('finale',9,B.turn);
 assert(opponent().hp>0&&B.lowCall);assert.equal(!!B.descent,id>=276);assert.equal(B.them.burn,0);
 assert.equal($('field').dataset.legend,'ebb');B.h=4;assert.equal(chance('chime'),100)
}
concertBattle('raceMeet',[10,11],10);B.h=4;ally().hp=1;B.us.slow=true;B.intent='s10';opponent().hp=1;
await turn('finale',9,1);assert.equal(ally().hp,1+Math.ceil(maxhp(ally())*.15));assert.equal(B.index,1);
assert.equal(B.finaleId,9);assert(!B.burstUsed);
B=S.battle=null;showMap();
assert(!familyStrip(ancestry(2),2).includes(wildlingSrc(3)));
assert(!familyStrip(ancestry(111),111).includes(wildlingSrc(110)));
let advances=0;
for(const [speed,reduced] of [[true,false],[false,true],[false,false]]){
 quick=speed;motionLow=reduced;showEvolution({from:2,id:3},()=>advances++);
 assert.match(over.innerHTML,/Forest cathedral/);const done=evolutionNext;skipRise();done()
}
assert.equal(advances,3);
console.log('Concert: 282 Finale previews and attacks, team limits, catch safety, switch priority, 15 legends, rival memories, evolution skip.');
