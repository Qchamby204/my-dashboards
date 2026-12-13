choice=1;newAdventure();pass();
const walkRoute=(p)=>{
 let steps=bestTrail(p);assert.ok(steps,p.id+' not reachable on '+S.i+' '+mount());
 let grass=0;
 for(let d of steps){S.x+=dirs[d][0];S.y+=dirs[d][1];assert.ok(passable(S.x,S.y));if(terrain(S.x,S.y)==='g')grass++}
 assert.ok(Math.abs(p.x-S.x)+Math.abs(p.y-S.y)<=1);return [steps.length,grass]
};
let tested=0,trip=0,meadow=0;
for(let i=0;i<8;i++){
 S.crests=i;travel(i);S.ride='';flag('span');showMap();
 assert.ok(bestTrail(thingsMap.get('windgate')));
 walkRoute(thingsMap.get('windgate'));interact('windgate');pass();
 assert.equal(S.area,'passage');assert.equal(objective(),'fork');
 for(let p of landmarks){
  if(p.special)continue;
  assert.ok(bestTrail(p),'No trail to '+[i,p.id]);tested++
 }
 for(let key of ['fork','reeds','lookout','coach0','signalA','signalB','rescue','far']){
  const [count,g]=walkRoute(thingsMap.get(key));trip+=count;meadow+=g
 }
 S.crests=8;S.ride='swim';walkRoute(thingsMap.get('reef'));interact('reef');assert.ok(has('reef'));closeUI();
 S.ride='fly';walkRoute(thingsMap.get('roost'));interact('roost');assert.ok(has('roost'));closeUI();
 save();let px=S.x,py=S.y;S=loadGame();resume();assert.equal(S.area,'passage');assert.equal(S.x,px);assert.equal(S.y,py);
 S.ride='';resetTrailPosition();showMap();takePath(0);interact('ridge');pass();assert.equal(B.kind,'road');
 finish('win');pass();nextScene();assert.equal(objective(),'lookout');
 interact('lookout');pass();
 for(let k of [0,2,3,4,4]){
  interact('coach'+k);pass();assert.equal(B.kind,'road');
  if(k===3){save();S=loadGame();resume();assert.equal(B.routeId,k)}
  finish('win');pass();nextScene()
 }
 assert.equal(roadScore(i),5);
 for(let id of ['signalA','signalB']){interact(id);pass()}
 assert.equal(objective(),'rescue');
 interact('rescue');let n=0;while(fieldPuzzle&&n++<12)rescueInput(rescueHint());assert.ok(!fieldPuzzle,'Rescue '+i);pass();
 assert.equal(objective(),'far');interact('far');assert.equal(S.area,'coast');closeUI();
}
assert.equal(totalRoad(),40);assert.ok(S.flags.pathMaster);
console.log('Windways',tested,'trail destinations,',trip,'guided steps,',meadow,'grass steps. All rescues, trainer records, swim/flight discoveries, rematches and mid-duel saves passed.');
S.team=[make(1,6)];let m=S.team[0];m.xp=99;let start=m.skills.slice();
travel(0);encounter(12);rewardXP(opponent(),false);finish('win');assert.equal(review.list[0].k,'b1');assert.deepEqual(m.skills,start);showOffer(1);resolveOffer(true);nextScene();assert.equal(m.skills[1],'b1');assert.equal(m.skills[2],'soft');
m.id=2;m.lv=23;m.xp=99;m.skills[0]='s2';m.hp=maxhp(m);encounter(10);rewardXP(opponent(),false);finish('win');evolutionNext();assert.equal(m.id,3);assert.equal(m.skills[0],'s2');assert.equal(review.list.length,2);showOffer(0);resolveOffer(true);resolveOffer(false);nextScene();
assert.equal(m.skills[0],'s3');assert.ok(learn(m).find(([k])=>k==='s1'));assert.equal(m.skills[2],'soft');
encounter(10);B.h=4;toggleNotes(false);assert.ok(!releaseReady());toggleNotes(false);assert.ok(releaseReady());finish('run');
console.log('Manual move acceptance, banking, dual unlock, catch safety and Harmony hold passed.');
S.i=1;S.crests=4;S.flags.span1=0;S.flags.deep1=0;S.crests=1;S.ride='swim';travel(1);assert.equal(bestTrail(thingsMap.get('vault')),null);
console.log('Water cannot bypass a closed crossing.');
