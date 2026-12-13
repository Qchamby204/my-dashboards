assert.equal(new Set(names.slice(1)).size,282);
choice=4;newAdventure();pass();let old=JSON.parse(JSON.stringify(S));delete old.atlas;delete old.chapter;delete old.hero;delete old.charms;old.i=5;old.crests=5;old.x=11;old.y=12;
assert.ok(hasRoom());separateStory();assert.equal(S,null);skipReel();newAdventure();pass();assert.equal(slot,1);assert.ok(!hasRoom());selectSlot(0);resume();assert.equal(S.starter,4);
for(let id=1;id<=speciesTotal;id++){
 assert.ok(habitat(id));assert.ok(lore[id]&&affinity[id]&&moves['s'+id]);for(let lv of [1,11,27,60]){let m=make(id,lv);assert.equal(new Set(m.skills).size,4);assert.ok(m.skills.every(k=>moves[k]));assert.ok(learn(m).every(([k])=>moves[k]))}
}
let evs=0;
for(let [id,l]of Object.entries(ev)){
 S.team=[make(+id,l-1)];S.team[0].xp=99;encounter(10);rewardXP(opponent(),false);assert.equal(ally().id,+id+1);assert.ok(B.rewards[0].from);finish('win');assert.ok(evolutionNext);pass();nextScene();evs++
}
console.log('Passed',evs,'evolutions and 282 species move and habitat checks')
S.team=[make(4,5),make(7,5)];S.flags={};encounter(null,true);pass();await turn('move','soft');assert.equal(chance('chime'),100);await turn('catch','chime');pass();nextScene();pass();assert.equal(S.team.at(-1).id,10);
for(let i=0;i<8;i++){
 S.crests=i;travel(i);S.caught.push(sideJobs[i][2]);interact('villager');nextScene();assert.ok(has('villager'));flag('span');generate();
 interact('trial');pass();assert.equal(B.kind,'trial');finish('win');pass();nextScene();assert.ok(S.charms.includes(i));
 for(let p of landmarks.filter(x=>x.who))assert.ok(castNames[p.obj]);
}
console.log('Passed slot isolation, grab first Chirrup, 8 resident quests, 8 charm rewards')
S=upgrade(old);resume();assert.equal(S.x,hubs[5]);assert.equal(S.crests,5);closeUI();encounter(40);B.h=4;save();S=loadGame();resume();assert.ok(B.h===4);finish('run');
S.team=[make(7,30),make(40,27)];startBattle('deep',[41],38,'Deep');B.h=4;B.us.def=2;await turn('relay',1);assert.equal(B.us.def,2);assert.equal(B.h,2);assert.equal(B.turn,1);B.turn=4;B.intent='s41';await turn('guard');assert.ok(B.them.stun&&!B.barrier);assert.equal(B.h,4);await turn('rally');assert.equal(B.h,1);finish('loss');assert.ok(S.team.every(m=>m.hp===maxhp(m)));
console.log('Passed legacy save, mid-battle resume, Relay, Guard, Rally, recovery')
