// Use the actual Go paths, arrival actions and save slots for each vault.
// Keep the main campaign test independent by exercising skipped rescues too.
choice=4;newAdventure();pass();S.flags.firstWild=true;S.flags.taught=1;
const oldSave=JSON.stringify(S);
let walked=0;
function finishWalk(id){
 const p=thingsMap.get(id);
 assert(p&&bestTrail(p),'Missing walk to '+id+' on '+S.i);
 if(onArrival){
  assert.equal(onArrival,id);
  while(path.length){
   const d=path.shift(),[dx,dy]=dirs[d];
   assert(passable(S.x+dx,S.y+dy),'Blocked path to '+id);
   walk(d);clock=0;walked++
  }
  arrive()
 }
 assert(Math.abs(S.x-p.x)+Math.abs(S.y-p.y)<=1,'Did not reach '+id)
}
function reloadRescue(){save();S=loadGame();resume()}
const solutions=[[1,0],[0,1],[1,0],[1,1],[0,1],[0,0],[1,0],[0,1]];
assert.equal(guidedFamilies(),0);assert.equal(reunionLine().length,0);
for(let i=0;i<8;i++){
 S.crests=i;travel(i);
 const f=familyRoutes[i];
 flag('span');flag('rescue');flag('device');
 if(i===4)flag('voltEvidence');
 enterVault();
 for(const n of sealOrder()){
  assert(!familyAvailable());guideFamily(true);assert(!familyStop());
  assert.equal(objective(),'seal'+n);
  touchSeal(n);
  if(n===sealOrder().at(-1))assert(over.innerHTML.includes('guideFamily(true)'));
  nextScene()
 }
 assert.equal(objective(),'warden');assert(familyAvailable());
 const before=[S.items.seed,S.items.prism,lead().bond],party=JSON.stringify(S.caught);
 journal();assert(over.innerHTML.includes('guideFamily(true)'));guideFamily(true);
 assert.equal(objective(),f.path[0][0]);
 familyAnswer(i,0,solutions[i][0]);assert(!has('familyFound'));
 // Stop the automatic walk, re-open the journal and resume through Go.
 quickGo();assert.equal(onArrival,null);assert(!path.length);
 journal();assert(over.innerHTML.includes('guideFamily(false)'));closeUI();
 quickGo();
 for(const step of [0,1]){
  const [id,line,,,wrong,success]=f.path[step],answer=solutions[i][step];
  assert.equal(objective(),id);assert(taskName().includes(names[f.id]));
  assert(clue().includes(thingsMap.get(id).label.toLowerCase()));
  finishWalk(id);
  assert(over.innerHTML.includes(line));assert(over.innerHTML.includes('familyAnswer('+i+','+step+','+answer+')'));
  const unchanged=JSON.stringify(S);
  familyAnswer((i+1)%8,step,answer);familyAnswer(i,1-step,answer);
  familyAnswer(i,step,1-answer);assert(over.innerHTML.includes(wrong));
  assert.equal(JSON.stringify(S),unchanged,'Incorrect answers should be safe to retry');
  familyAnswer(i,step,answer);assert(over.innerHTML.includes(success));
  if(!step){
   assert.equal(S.items.seed,before[0]);assert.equal(S.items.prism,before[1]);
   nextScene();assert.equal(onArrival,f.path[1][0]);
   journal();guideFamily(false);assert(!familyStop());assert.equal(objective(),'warden');
   reloadRescue();assert.equal(objective(),'warden');assert(has('familyFound'));
   leaveVault();enterVault();journal();guideFamily(true);
   reloadRescue();assert.equal(familyStep(),1);assert.equal(objective(),f.path[1][0]);
   assert.match(checkpointDescription(S),/2\/2/);quickGo()
  }
 }
 assert(!familyStop());assert(has('familySafe'));assert.equal(objective(),'warden');
 assert.equal(guidedFamilies(),i+1);
 assert.deepEqual([S.items.seed,S.items.prism,lead().bond],[before[0]+1,before[1]+(i===7?8:0),before[2]+5]);
 assert(S.seen.includes(f.id));assert.equal(JSON.stringify(S.caught),party);
 const awarded=JSON.stringify(S);
 familyAnswer(i,1,solutions[i][1]);guideFamily(true);assert.equal(JSON.stringify(S),awarded);
 nextScene();reloadRescue();assert(!familyAvailable());assert.equal(guidedFamilies(),i+1);
 assert.equal(reunionLine().length,1);
 const restored=JSON.stringify(S);
 startBattle('deep',[ch().boss],areas[i].l+2,'Guardian');
 assert.equal(B.h,1);assert(B.log.includes(names[f.id]));reloadRescue();assert.equal(B.h,1);
 B=null;S=JSON.parse(restored);showMap();
 startBattle('warden',ch().foes,areas[i].l+1,'Warden');assert.equal(B.h,0);
 B=null;S=JSON.parse(restored);flag('deep');leaveVault();
 islandNotes();assert(over.innerHTML.includes(f.home));closeUI();
 const x=south(),y=37;assert.equal(wardAt(x,y),0);
 const pool=stepPool(x,y),far=stepPool(40,12);
 delete S.flags['familySafe'+i];
 assert.equal(pool.filter(n=>n===f.id).length,stepPool(x,y).filter(n=>n===f.id).length+2);
 assert.deepEqual(stepPool(40,12),far);flag('familySafe')
}
assert(S.flags.familyFleet);assert.equal(guidedFamilies(),8);
assert.match(reunionLine()[0][1],/Eight families/);
// An old postgame save has crests but no family flags. Rescue progress
// remains optional and each completed vault still points to the exit.
S=JSON.parse(oldSave);S.crests=8;S.choir=4;S.flags.coda=1;
reloadRescue();assert.equal(guidedFamilies(),0);
for(let i=0;i<8;i++){
 travel(i);journal();assert(over.innerHTML.includes('Rescue '+names[familyRoutes[i].id]));
 go('vault',true);finishWalk('vault');assert(over.innerHTML.includes('enterVault()'));
 enterVault();assert.equal(objective(),'exit');assert(familyAvailable());
 journal();guideFamily(true);
 for(const step of [0,1]){
  finishWalk(familyRoutes[i].path[step][0]);familyAnswer(i,step,solutions[i][step]);nextScene()
 }
 assert.equal(objective(),'exit');assert(S.flags.coda);assert.equal(S.crests,8);
 assert.equal(guidedFamilies(),i+1);reloadRescue();assert(!familyAvailable())
}
console.log('Eight family rescues and eight postgame returns passed over '+walked+' walking steps, including pauses, retries, saves, rewards, guardian support and harbour encounters.');
