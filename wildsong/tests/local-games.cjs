// Run with node tests/local-games.cjs. Exercise the shipped puzzle code
// without a DOM, timer, local storage or access to the player's save.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','local-games.js'),'utf8');
const {start,press,restore,hint,adjacent}=vm.runInNewContext(source+'\nlocalGames',{},{filename:'local-games.js'});
const state=b=>JSON.stringify(b.path??b.tiles??b.lit??[b.round,b.cursor]);
const buttons=b=>Array.from({length:b.count},(_,k)=>k);
const snapshot=b=>JSON.stringify({...b,miss:false});
const copy=b=>({...b,history:b.history.slice(),path:b.path?.slice(),tiles:b.tiles?.slice()});
const distance=(b,i,j)=>Math.abs(i%b.cols-j%b.cols)+Math.abs(Math.floor(i/b.cols)-Math.floor(j/b.cols));
const neighbours=(b,i)=>buttons(b).filter(j=>distance(b,i,j)===1);

// Derive connections from the pipe ports on both sides of each shared
// edge. A turned inlet, a dangling elbow and a closed outlet all matter.
function flowing(b){
 const live=new Set(b.tiles[0]&4?[0]:[]);
 const ports={1:1,'-1':4,[b.cols]:2,[-b.cols]:8};
 for(const i of live)for(const j of neighbours(b,i)){
  if((b.tiles[i]&ports[j-i])&&(b.tiles[j]&ports[i-j]))live.add(j)
 }
 assert.equal(b.live.length,live.size);
 assert.deepEqual(new Set(b.live),live);
 return live.has(b.count-1)&&!!(b.tiles.at(-1)&1)
}
function solved(b){
 switch(b.kind){
  case 'pipes':return flowing(b);
  case 'lights':return buttons(b).every(k=>!!(b.lit&(1<<k)));
  case 'marks':{
   const score=b.routes.flat(),played=b.history.length;
   assert.deepEqual(b.history,score.slice(0,played));
   assert.equal(played,b.routes.slice(0,b.round).flat().length+b.cursor);
   return played===score.length
  }
  case 'trail':
   assert.equal(b.path[0],8);
   assert.deepEqual(b.path.slice(1),b.history);
   assert.equal(new Set(b.path).size,b.path.length);
   assert(b.path.every((k,j)=>b.open.includes(k)&&(!j||distance(b,b.path[j-1],k)===1)));
   return b.path.at(-1)===b.goal&&b.path.length===b.open.length
 }
}
function legal(b,k){
 if(b.won)return false;
 switch(b.kind){
  case 'trail':return b.path.includes(k)||b.open.includes(k)&&distance(b,k,b.path.at(-1))===1&&
   (k!==b.goal||b.path.length===b.open.length-1);
  case 'marks':return b.routes.flat()[b.history.length]===k;
  case 'pipes':return !!b.tiles[k];
  case 'lights':return true
 }
}
function transition(b,k){
 const next=copy(b),ok=press(next,k);
 assert.equal(ok,legal(b,k),b.kind+' '+state(b)+' button '+k);
 if(!ok){
  assert.equal(snapshot(next),snapshot(b));
  assert.equal(next.miss,!b.won&&['trail','marks'].includes(b.kind));
  return null
 }
 assert(!next.miss);
 if(b.path?.includes(k)){
  assert.deepEqual(next.path,b.path.slice(0,b.path.indexOf(k)+1));
  assert.deepEqual(next.history,next.path.slice(1))
 }else{
  assert.equal(next.history.length,b.history.length+1);
  assert.equal(next.history.at(-1),k)
 }
 if(b.kind==='pipes'){
  const before=b.tiles[k];
  assert.equal(next.tiles[k],(before*2)%16+Math.floor(before/8));
  assert(b.tiles.every((v,j)=>k===j||next.tiles[j]===v))
 }
 if(b.kind==='lights')for(const j of buttons(b)){
  assert.equal(!!((next.lit^b.lit)&(1<<j)),distance(b,j,k)<=1)
 }
 return next
}
// Enumerate all reachable layouts, including the alternate trails. Check
// every button against the rules and every hint chain for a dead end or loop.
function explore(i,kind,count,wins){
 const b=start(i);
 assert.equal(b.kind,kind);assert(!b.won);
 for(const k of buttons(b))assert.deepEqual(Array.from(adjacent(k,b)).sort((a,b)=>a-b),neighbours(b,k));
 for(const k of [-1,b.count,NaN,Infinity,null,undefined,'1',true,1.5,{},[]]){
  const before=JSON.stringify(b);
  assert.equal(press(b,k),false);assert.equal(JSON.stringify(b),before)
 }
 const boards=new Map([[state(b),b]]),hints=new Map(),finished=new Set();
 for(const [id,board] of boards){
  const before=JSON.stringify(board),tip=hint(board);
  assert.equal(JSON.stringify(board),before,'hint must leave the current board intact');
  if(board.won){assert.equal(tip,-1);finished.add(id)}
  else assert(Number.isInteger(tip)&&tip>=0&&tip<board.count);
  for(const k of buttons(board)){
   const next=transition(board,k);
   if(!next)continue;
   const key=state(next);
   if(!boards.has(key))boards.set(key,next);
   assert.equal(next.won,boards.get(key).won,'win status must depend on actual layout');
   if(k===tip)hints.set(id,key)
  }
  assert.equal(board.won,solved(board),kind+' '+id);
  assert.equal(JSON.stringify(board),before,'trying another branch must not change the original')
 }
 assert.equal(boards.size,count);assert.equal(finished.size,wins);
 for(const id of boards.keys()){
  const route=new Set();let at=id;
  while(!finished.has(at)){
   assert(!route.has(at),'hint cycle in '+kind+' '+at);
   route.add(at);assert(hints.has(at),'no valid hint for '+kind+' '+at);at=hints.get(at)
  }
 }
 return [...boards.values()]
}

// Seeded sampling covers non-minimal histories too, including repeated
// rotations, retracing a branch and undoing the end of a route.
let seed=19452;
function pick(items){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return items[seed%items.length]}
function replay(i,boards){
 for(const initial of [...boards.filter(b=>b.won),...Array.from({length:32},()=>pick(boards))]){
  const moves=Object.freeze([...initial.history]),b=restore(i,moves);
  assert.equal(snapshot(b),snapshot(initial));
  if(moves.length){
   const undo=restore(i,moves.slice(0,-1));
   assert(!undo.won);assert(press(undo,moves.at(-1)));
   assert.equal(snapshot(undo),snapshot(b))
  }
  for(let n=0;n<17&&!b.won;n++)assert(press(b,pick(buttons(b).filter(k=>legal(b,k)))));
  const loaded=restore(i,b.history);
  assert.equal(snapshot(loaded),snapshot(b));
  for(let n=0;!loaded.won&&n<64;n++)assert(press(loaded,hint(loaded)));
  assert(loaded.won&&solved(loaded),'hints must solve a resumed game');
  assert.equal(snapshot(restore(i,[...loaded.history,0,1,2])),snapshot(loaded));
  assert.equal(snapshot(restore(i,moves)),snapshot(initial))
 }
 // A mistaken mark or blocked tile gives transient feedback. The next
 // legal press clears it, and the failed input never becomes an undo step.
 const fresh=start(i),bad=buttons(fresh).find(k=>!legal(fresh,k));
 if(bad!==undefined){
  const good=hint(fresh),retry=restore(i,[bad]);
  assert.equal(retry.miss,fresh.kind!=='pipes');
  assert.equal(hint(retry),good);
  assert(press(retry,good));assert(!retry.miss);
  assert.deepEqual(retry,restore(i,[good]))
 }
 assert.equal(snapshot(restore(i,{})),snapshot(start(i)));
 assert.equal(snapshot(restore(i,[-1,1.2,'2',null,200])),snapshot(start(i)))
}
// Older saves store only the valid presses made at the kiln and pier.
for(const [isle,history] of [[2,[0,2,1,1,0,2,2]],[6,[2,0,1,3,1,3,2,0,2]]]){
 for(let n=0;n<=history.length;n++){
  const prior=history.slice(0,n),board=restore(isle,prior);
  assert.deepEqual(Array.from(board.history),prior);
  assert.equal(board.won,n===history.length);
  assert.equal(hint(board),history[n]??-1)
 }
}
const cases=[['trail',20,1],['pipes',2048,1],['marks',8,1],['lights',16,1],
 ['pipes',8192,1],['trail',161,4],['marks',10,1],['lights',512,1]];
for(const [i,args] of cases.entries())replay(i,explore(i,...args));
const capped=restore(7,[...Array(512).fill(0),1]);
assert.equal(capped.history.length,512);assert.equal(capped.lit,start(7).lit);
console.log('Local games passed. Eight islands, '+cases.reduce((n,a)=>n+a[1],0)+' reachable layouts, all hint paths, legal moves, win checks, branches, undo and replay.');
