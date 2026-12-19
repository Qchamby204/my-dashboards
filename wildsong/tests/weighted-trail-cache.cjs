'use strict';
// Exercise the production weighted route code on a deterministic grid. The
// oracle preserves the pre-optimization priority buckets and neighbour order.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const g=vm.createContext({console,assert,W:56,H:40,dirs:[[0,1],[-1,0],[0,-1],[1,0]],S:{x:2,y:2,i:0,area:'coast',quiet:0},ride:'',open:false,checks:0,queries:0,mountCalls:0});
vm.runInContext(`
let map=Array.from({length:H},()=>Array(W).fill('.'));
function terrain(x,y){queries++;return map[y]?.[x]||'~'}
function mount(){mountCalls++;return ride}
function bridgeOpen(){return open}
function passable(x,y){
 checks++;
 if(x<0||x>=W||y<0||y>=H)return false;
 const k=terrain(x,y);
 return !'~X^'.includes(k)||ride==='fly'&&open
}
`,g);
vm.runInContext(read('field.js').split('function walkFrame')[0],g);
vm.runInContext(read('islands.js').match(/function setCell[^\n]+/)[0],g);
vm.runInContext(`
function oracle(p){
 const cost=new Int32Array(W*H).fill(1e7),from=new Int8Array(W*H).fill(-1),delta=[W,-1,-W,1];
 const start=S.x+S.y*W,open=[[start]],free=S.quiet>0;cost[start]=0;
 for(let value=0;value<open.length;value++){
  for(let idx of open[value]||[]){
   if(cost[idx]!==value)continue;
   const x=idx%W,y=idx/W|0;
   if(Math.abs(x-p.x)+Math.abs(y-p.y)<=1){
    const steps=[];while(idx!==start){let d=from[idx];steps.push(d);idx-=delta[d]}return steps.reverse()
   }
   for(let d=0;d<4;d++){
    let nx=x+dirs[d][0],ny=y+dirs[d][1],cell=terrain(nx,ny),next=idx+delta[d];
    if(!passable(nx,ny))continue;
    let weight=value+(cell==='g'&&!free?5:cell==='.'?6:cell==='~'||cell==='X'||cell==='^'?7:4);
    if(weight>=cost[next])continue;
    cost[next]=weight;from[next]=d;(open[weight]??=[]).push(next)
   }
  }
 }
 return null
}
const target={id:'far',x:50,y:30};
for(let y=0;y<H;y++)setCell(28,y,'X');
assert.equal(bestTrail(target),null);
const count=queries,mc=mountCalls;
for(let i=0;i<120;i++)assert.equal(bestTrail(target),null);
assert.equal(queries,count,'unchanged unreachable searches visit no additional terrain');
assert.equal(mountCalls-mc,120,'one mount check per cached query');
setCell(28,30,':');const first=bestTrail(target);
assert(first?.length);assert.deepEqual(first,oracle(target));first.pop();
assert.deepEqual(bestTrail(target),oracle(target),'caller cannot mutate cached route');
setCell(28,30,'X');assert.equal(bestTrail(target),null);
ride='fly';assert.equal(bestTrail(target),null);
open=true;assert.deepEqual(bestTrail(target),oracle(target));
open=false;assert.equal(bestTrail(target),null);
ride='';map=Array.from({length:H},()=>Array(W).fill('.'));assert(bestTrail(target)?.length);
let seed=876;const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
for(let trial=0;trial<100;trial++){
 ride=['','run','fly'][trial%3];open=trial%2===0;S.quiet=trial%4===0?1:0;
 map=Array.from({length:H},()=>Array.from({length:W},()=>['.','.',':','g','X','~','^'][rnd()*7|0]));
 S.x=rnd()*W|0;S.y=rnd()*H|0;target.x=rnd()*W|0;target.y=rnd()*H|0;
 assert.deepEqual(bestTrail(target),oracle(target),'identical weighted choice '+trial);
}
console.log('100 exact weighted routes, blocked-route reuse, dynamic terrain, bridge/mount invalidation, defensive copies passed.');
`,g);
