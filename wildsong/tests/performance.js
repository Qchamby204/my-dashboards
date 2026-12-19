// The ports and their mechanics are optional and compatible with an older slot.
choice=4;newAdventure();pass();S.crests=8;
const layoutsSeen=new Set();
for(let i=0;i<8;i++){
 travel(i);
 const h=thingsMap.get('heal'),m=thingsMap.get('shop');
 assert(bestTrail(h)?.length&&bestTrail(m)?.length);
 assert(passable(h.x,h.y+1));assert(passable(m.x,m.y+1));
 for(const p of [h,m]){
  for(let j=-1;j<=1;j++)assert(!passable(p.x+j,p.y));
  assert(!landmarks.some(q=>q!==p&&p.x===q.x&&p.y===q.y))
 }
 layoutsSeen.add([h.y,m.y].join('-'));
 assert.equal(thingsMap.has('dockLift'),i===2);
 assert.equal(thingsMap.has('copperLift'),i===2)
}
assert.equal(layoutsSeen.size,8);
travel(2);S.crests=2;
const walkLift=id=>{
 const p=thingsMap.get(id),steps=bestTrail(p);assert(steps);
 steps.forEach(d=>{S.x+=dirs[d][0];S.y+=dirs[d][1]});interact(id);
 assert.equal(liftDraft.id,id)
};
openHoist('copperLift');assert(!liftDraft);
walkLift('dockLift');
const before=JSON.stringify(S);
for(let j=0;j<4;j++)setLift(j);
takeHoist();assert.equal(JSON.stringify(S),before);
closeUI();assert(!liftDraft);takeHoist();assert.equal(JSON.stringify(S),before);
const solutions=[];
for(let k=0;k<16;k++)if(liftWeight(k)===6)solutions.push(k);
assert.deepEqual(solutions,[7,9]);
for(const mask of solutions){
 S=JSON.parse(before);showMap();walkLift('dockLift');assert(!has('kilnBalanced'));
 for(let i=0;i<4;i++)if(mask>>i&1)setLift(i);
 takeHoist();assert(has('kilnBalanced'));assert(atHoist('copperLift'));assert(!bridgeOpen());
 assert.equal(bestTrail(thingsMap.get('vault')),null);
 const after=JSON.stringify(S);takeHoist();assert.equal(JSON.stringify(S),after);
 S=loadGame();resume();closeUI();assert(has('kilnBalanced'));assert(atHoist('copperLift'));
 interact('copperLift');takeHoist();assert(atHoist('dockLift'));assert(!bridgeOpen());
 assert.equal(S.crests,2)
}
console.log('Eight service layouts and both counterweights, failed balance, cancel, double tap, save, lift return and locked crossing passed.');
const panel=$('castFrame'),left={dataset:{}},right={dataset:{}};
panel.querySelector=k=>k==='.sceneLeft'?left:right;
for(let i=0;i<8;i++){
 S.crests=i;flagFor(i);
 function flagFor(j){S.flags['trace'+j]=1;S.chapter[j]={choice:0}}
 assert(!calledBack(i));S.crests=i+1;
 const words=new Set();
 for(let n=0;n<2;n++){
  S.chapter[i].choice=n;assert(calledBack(i));passport(i);assert($('awardDetails').innerHTML.includes('playReflection('+i+')'));
  const prior=JSON.stringify(S);
  playReflection(i);assert.equal(panel.className.trim(),'propShot');assert(panel.innerHTML.includes('architecture/'+i+'-site.webp'),'Replay the exact site shown on the coast');
  nextLine();assert.equal(panel.className,'castPair');
  words.add(reel.rows[reel.n][1]);assert.equal(left.dataset.speaking,'true');assert.equal(right.dataset.speaking,'false');
  nextLine();assert.equal(left.dataset.speaking,'false');assert.equal(right.dataset.speaking,'true');
  nextLine();assert(!reel);assert.equal(JSON.stringify(S),prior);
  playReflection(i);exitReel();assert(!reel);assert.equal(JSON.stringify(S),prior)
 }
 assert.equal(words.size,2)
}
closeUI();assert(!calledBack(8));assert(!calledBack(-1));
console.log('All 16 post-crest scenes, speaker changes and award-free replays passed.');
const styles=new Set(),movesSeen=new Set();
for(let i=1;i<=speciesTotal;i++){
 const a=strideFor(i);assert(strides[a]);styles.add(a);
 const frames=motionFrames(i,1);
 assert.equal(frames.at(0).offset,0);assert.equal(frames.at(-1).offset,1);
 assert.equal(frames.at(0).transform,frames.at(-1).transform);
 for(let j=1;j<frames.length;j++){
  assert(frames[j].offset>frames[j-1].offset);assert(!/NaN|undefined/.test(frames[j].transform))
 }
 if(i<=9)movesSeen.add(a);
 for(let d of [-1,1]){
  assert.notDeepEqual(recoilFrames(i,d,true,true),recoilFrames(i,d,true,false));
  assert.notDeepEqual(recoilFrames(i,d,true,false),recoilFrames(i,d,false,false))
 }
}
assert.equal(movesSeen.size,9);assert.equal(styles.size,13);
const unseen=S.seen;S.seen=[282];entry(282,true);assert(over.innerHTML.includes('guideStride'));entry(28,true);assert(!over.innerHTML.includes('guideStride'));
motionLow=true;entry(282,true);assert(!over.innerHTML.includes('guideStride'));playStride({animate(){throw Error('reduced motion')}},1,1,'sprout',400);
S.seen=unseen;motionLow=false;closeUI();
console.log('All 282 movement profiles, 9 starter actions, 13 attack styles, bracing, heavy hits, hidden species and reduced motion passed.');
let didMove=[];
for(const dep of ['friend','enemy','field']){
 $(dep).animate=(frames,opts)=>{didMove.push({dep,frames,opts});return {}}
}
for(const [a,b] of [[1,19],[4,28],[7,35],[141,282],[276,50]]){
 S.team=[make(a,20)];startBattle('wild',[b],20,'Test');
 didMove=[];await fx(true,moves['s'+a]);assert.equal(didMove.find(m=>m.dep!=='field')?.dep,'friend');
 didMove=[];B.guarding=true;await fx(false,moves.tap);
 const fighters=didMove.filter(m=>m.dep==='friend'||m.dep==='enemy');
 assert.equal(fighters[0]?.dep,'enemy');
 const guarded=fighters.find(m=>m.dep==='friend');assert(guarded,'guarded defender animates');
 assert.deepEqual(guarded.frames,recoilFrames(a,-1,false,true));
 B=null;S.battle=null;showMap()
}
motionLow=true;startBattle('wild',[20],5,'Test');didMove=[];await fx(true,moves.tap);
assert.equal(didMove.length,1);assert(didMove[0].frames[0].outline);
console.log('Battle animations ran for both teams, Guard, crowned forms and reduced motion.');
