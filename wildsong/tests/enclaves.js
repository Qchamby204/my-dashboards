choice=4;newAdventure();pass();
S.flags.firstWild=S.flags.taught=true;S.crests=8;motionLow=true;
const clone=x=>JSON.parse(JSON.stringify(x));
const coords=n=>[n%7,Math.floor(n/7)],index=(x,y)=>x>=0&&x<7&&y>=0&&y<5?y*7+x:-1;
const sides=n=>{const [x,y]=coords(n);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].map(a=>index(...a)).filter(n=>n>=0)};
function solvePush(board){
 const q=[[board.pos,board.crates,[]]],seen=new Set();
 for(let i=0;i<q.length;i++){
  const [pos,crates,path]=q[i],key=pos+'|'+[...crates].sort((a,b)=>a-b).join(',');
  if(seen.has(key))continue;seen.add(key);
  if(board.targets.every(n=>crates.includes(n)))return path;
  for(const n of sides(pos)){
   if(board.walls.includes(n))continue;
   let next=[...crates];
   if(crates.includes(n)){
    const [a,b]=coords(pos),[x,y]=coords(n),dest=index(2*x-a,2*y-b);
    if(dest<0||crates.includes(dest)||board.walls.includes(dest))continue;
    next[next.indexOf(n)]=dest;
   }
   q.push([n,next,[...path,n]])
  }
 }
 return null
}
function solveSwitch(v){
 const masks=[3,7,14,12],q=[[v,[]]],seen=new Set([v]);
 for(let i=0;i<q.length;i++){
  const [n,steps]=q[i];if(n===15)return steps;
  masks.forEach((m,j)=>{if(!seen.has(n^m)){seen.add(n^m);q.push([n^m,[...steps,j]])}})
 }return null
}
let wins=0;
for(let i=0;i<8;i++){
 travel(i);S.ride='';S.intro=false;showMap();
 const data=enclaves.data(i),oldMap=JSON.stringify(map),oldSteps=S.steps,oldCrests=S.crests;
 assert.equal(enclaves.available(0),false);assert.equal(enclaves.enter(0),false,'remote entry prevented');
 function approach(j){const p=thingsMap.get(livingWorld.id(j));assert(p);S.x=tx=p.x;S.y=ty=p.y;clock=0;closeUI()}
 approach(2);assert(!enclaves.enter(1));assert(over.innerHTML.includes('concealed doorway'));
 approach(0);assert(enclaves.enter(0));assert(over.innerHTML.includes('enclaveStage'));assert.equal(enclaves.snapshot().pos,31);
 const pos=[S.x,S.y];assert(enclaves.tap(3));assert(!enclaves.unlocked(),'keeper needs both tasks');
 for(const n of [8,12,3])assert(enclaves.tap(n));
 assert(enclaves.unlocked());assert(enclaves.snapshot().note.includes(livingWorld.data(i,2)[0]));
 assert.deepEqual([S.x,S.y],pos,'inside movement leaves overworld unchanged');
 enclaves.leave();assert(!enclaves.tap(8),'stale room input ignored');
 assert.equal(S.steps,oldSteps);
 save();S=loadGame();resume();closeUI();assert(enclaves.unlocked(),'key persists');
 approach(2);assert(enclaves.enter(1));
 let b=enclaves.snapshot();assert.equal(b.kind,data[7]);
 const cash=S.coins,items=clone(S.items),bond=lead().bond||0,caught=clone(S.caught);
 if(b.kind==='sequence'){
  assert(enclaves.tap(b.switches[data[9][1]]));assert.equal(enclaves.snapshot().seq,0);
  for(const j of data[9])assert(enclaves.tap(b.switches[j]));
 }else if(b.kind==='switch'){
  const plan=solveSwitch(b.lights);assert(plan,'solvable switch matrix');
  for(const j of plan)assert(enclaves.tap(b.switches[j]));
 }else if(b.kind==='push'){
  const plan=solvePush(b);assert(plan,'solvable crate maze');console.log(data[1],plan.length+' moves');
  for(const n of plan)assert(enclaves.tap(n),'push or walk to '+n);
 }else{
  assert(enclaves.route(b,b.switches[1])===null,'second lever inaccessible initially');
  assert(enclaves.route(b,b.goal)===null,'treasure behind gates');
  for(const n of b.switches)assert(enclaves.tap(n));
 }
 b=enclaves.snapshot();assert(enclaves.solved(b),'solved '+data[1]);assert(!enclaves.claimed(),'must walk to treasure');
 assert(enclaves.tap(b.goal));assert(enclaves.claimed());wins++;
 assert.equal(S.coins,cash+60+20*i);assert.equal(S.items.prism,items.prism+2);assert.equal(S.items.brew,items.brew+1);assert.equal(lead().bond,Math.min(75,bond+2));
 assert.deepEqual(S.caught,caught);const after=JSON.stringify(S);
 assert(enclaves.tap(b.goal));assert.equal(JSON.stringify(S),after,'no repeat award');
 enclaves.reset();assert.equal(enclaves.snapshot().pos,31);assert(enclaves.claimed(),'reset cannot reset treasure flag');
 enclaves.leave();assert.equal(JSON.stringify(map),oldMap);assert.equal(S.crests,oldCrests);
 save();S=loadGame();resume();closeUI();assert(enclaves.claimed());enclaves.journal();assert(over.innerHTML.includes(data[6]));closeUI();
 console.log(areas[i].n,data[0],data[1],b.kind,'passed');
}
assert.equal(wins,8);assert.equal(enclaves.total(),8);
console.log('Eight workshop quests, eight physically reachable puzzles, reward, journal, no repeat reward, movement safety and save round-trip passed.');
