start(1);
assert.equal(Object.keys(ev).length,166);
for(const k of Object.keys(ev)){
 const id=Number(k)+1;
 assert.equal(wildlingSrc(id),[3,6,9].includes(id)?'front/'+id+'.webp':[5,13,164,165,207,208,209,271,272].includes(id)?'voices/'+id+'.webp':id<=9?'first/'+id+'.webp':id>=142?'chorus/'+id+'.webp':id>=133?'fern/a'+(id-133)+'.webp':id>123?'cinder/a'+(id-124)+'.webp':id>114?'coral/a'+(id-115)+'.webp':'formed/'+id+'.webp');
 assert.ok(bursts[affinity[id]]);
 showEvolution({from:id-1,id},()=>{});
 assert.match(over.innerHTML,/riseAfter/);evolutionNext();
 assert.equal(spiritFigure({id},true).includes('attackPose'),id<=9||!!(ev[id-2]&&ev[id-1]&&!ev[id]))
}
const saved=JSON.stringify(S);
for(let branch=0;branch<2;branch++){
 S=retainSlot(JSON.parse(saved));S.crests=8;
 for(let island=0;island<8;island++){
  const lines=crossingMemory(island);if(lines.length){reelStart('Ferry',2,lines,closeUI);through(branch)}
 }
 assert.equal(S.keptSound,branch);assert.equal(S.valeVisit,!branch);assert.equal(valeAfter().length,1);
 S.team=[6,3,9,11,17,41].map(m=>make(m,52));restoreCrew(S);travel(7);
 for(let i=0;i<8;i++){
  assert.equal(watchStep(),i);
  watchJournal();findWatch();assert.equal(S.i,i);
  assert.ok(bestTrail(thingsMap.get('watch')));assert.ok(path.length);
  const p=thingsMap.get('watch');
  while(path.length){const [dx,dy]=dirs[path.shift()];S.x+=dx;S.y+=dy}
  assert.ok(Math.abs(S.x-p.x)+Math.abs(S.y-p.y)<=1);
  arrive();through(branch);
  if(i%2===0){
   const board=threadChart(i);
   assert.equal(threadLit(board,board.goal).size,board.goal.length);
   assert.ok(threadLit(board,S.watch.tiles).size<board.goal.length);
   woven();assert.equal(watchStep(),i);
   turnThread(-1);
   const before=S.watch.tiles.slice();S=loadGame();showMap();visitWatch();
   assert.deepEqual(S.watch.tiles,before);
   for(const j of board.order){
    let moves=0;while(S.watch.tiles[j]!==board.goal[j]&&threadLit(board,S.watch.tiles).size<board.goal.length){
     assert.ok(moves++<4,'cannot turn tile '+i+' '+j);turnThread(j)
    }
   }
   woven();through();if(i===6){assert.ok(evolutionNext);evolutionNext()}nextScene();
  }else{
   assert.equal(B.kind,'watch');
   assert.equal(branch?B.us.atk:B.h,1);
   if(i===1){finish('loss');assert.equal(watchStep(),1);visitWatch();through()}
   B.h=2;let n=B.turn;useBurst();assert.ok(B.burstUsed);assert.equal(B.turn,n);assert.equal(B.h,0);
   S=loadGame();showBattle();B.h=3;useBurst();assert.equal(B.h,3);
   assert.equal(await simulate(),'win');healAll()
  }
  assert.equal(watchStep(),i+1);assert.ok(!thingsMap.has('watch'));
  finishWatch(i);assert.equal(watchStep(),i+1);
 }
 assert.equal(S.reserve.filter(m=>m.redKnot).length,1);
 assert.ok(watchCoda().length);assert.equal(S.watch.share,!!branch);
 watchScene(7);through(branch);assert.equal(S.watch.door,!branch);nextScene();watchScene(7,true);through();closeUI()
}
for(let t=1;t<=9;t++){
 let id=affinity.findIndex((a,j)=>a===t&&ev[j-1]);
 S.team=[make(id,38)];restoreCrew(S);showMap();startBattle('wild',[10],28,'Test');B.h=1;useBurst();assert.ok(!B.burstUsed);
 B.h=2;burstPreview();useBurst();assert.equal(B.h,0);assert.ok(B.burstUsed);
 finish('run')
}
console.log('Watch passed • both choices, 4 charts, 4 matches, retry and resumption, 9 Bursts, 166 evolutions.');
// Voice art is an independent presentation layer. All named poses must be
// valid for both normal and over-the-shoulder views, without touching a save.
const beforeVoice=JSON.stringify(S);
for(const id of [4,5,12,13,164,165,206,207,208,209,271,272]){
 assert.equal(wildlingSrc(id),'voices/'+id+'.webp');
 assert.equal(attackArt(id),[165,209,272].includes(id)?'front/'+id+'-attack.webp':wildlingSrc(id));
 assert(spiritFigure({id},true).includes('data-voice="'+id+'"'))
}
let dedicated=0;
for(let id=1;id<=speciesTotal;id++){
 const final=!!(ev[id-2]&&ev[id-1]&&!ev[id]);
 assert.equal(hasStrikePose(id),final,'attack art manifest #'+id);
 if(!final)continue;
 dedicated++;
 assert.equal(attackArt(id),'front/'+id+'-attack.webp');
 for(const own of [true,false]){
  const actor=spiritFigure({id},own);
  assert(actor.includes(attackArt(id))&&actor.includes(wildlingSrc(id)));
  assert.equal(actor.includes('coilPose'),id<=9);
  if(id<=9){
   assert(actor.includes(coilArt(id))&&!actor.includes('data-voice'));
   assert(risenFigure({id}).includes(awakeImg(id)));
   assert.equal(new Set([wildlingSrc(id),coilArt(id),attackArt(id),awakeImg(id)]).size,4)
  }
 }
}
assert.equal(dedicated,59);
assert(Object.keys(voiceRigs).filter(id=>/^\d+$/.test(id)).length>=40);
for(const id of Object.keys(voiceRigs)){
 const poses=['idle','attack','sing','hit'].map(a=>voiceDrawing(id,a,4,'data:image/webp;base64,AA==',300,282));
 assert.equal(new Set(poses).size,4);
 for(const svg of poses){
  assert(!/undefined|NaN/.test(svg));assert(svg.includes('prefers-reduced-motion'));
  assert((svg.match(/<clipPath /g)||[]).length>=2)
 }
 assert(poses[2].includes('class="note"'))
}
assert.equal(JSON.stringify(S),beforeVoice);
console.log('All painted voice rigs have idle, attack, sing and hit poses.');
