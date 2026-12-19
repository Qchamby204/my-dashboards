'use strict';
// Regression checks for the performance-only release. No player records or
// network access. Run from any working directory with node.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const legacy=read('index.html'),branded=read('../wildfront/index.html');
const styles=[...legacy.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m=>m[1]);
const output=styles.map(link=>{const name=link.split('?')[0];return '/* '+name+' */\n'+read(name).trimEnd()+'\n'}).join('');
assert.equal(read('mobile-shell.css'),output,'exact original cascade and relative paths');
const hash=crypto.createHash('sha256').update(output).digest('hex').slice(0,12);
assert.equal((branded.match(/rel="stylesheet"/g)||[]).length,1);
assert(branded.includes('../wildsong/mobile-shell.css?v='+hash));
const data=vm.runInNewContext(read('catalog.js')+'\nGAME');
assert(data.wildfrontFiles.includes('mobile-shell.css?v='+hash));
assert(styles.every(p=>!data.wildfrontFiles.includes(p)&&data.files.includes(p)));
const inventory=JSON.parse(read('art-index.json'));
const retired=/^(?:(?:pose|mon|formed|chorus)\/[0-9]+|(?:fern|coral|cinder|haven)\/a[0-9]+|cinder\/r7)\.webp$/;
const expectedArt=Object.fromEntries(Object.entries(inventory.art).filter(([p])=>!('roster/282.webp' in inventory.art&&retired.test(p))));
const activePacks=new Set(Object.values(expectedArt).map(v=>v[0]));
assert.deepEqual(JSON.stringify(data.art),JSON.stringify(expectedArt));
assert.deepEqual(JSON.stringify(data.packs),JSON.stringify(Object.fromEntries(Object.entries(inventory.packs).filter(([p])=>activePacks.has(p)))));
// A reference BFS for identical path choice, adjacency, bounds, mount
// passability, unreachable spots and recursive predicates.
const routeCode=read('atlas.js').split('let routeScratch,routeInUse=false;')[1].split('function zoneName')[0];
const env={W:31,H:23,dirs:[[0,1],[-1,0],[0,-1],[1,0]],mount:()=>env.ride||'',terrain:(x,y)=>env.board[y]?.[x]||'~',passable:(x,y)=>env.terrain(x,y)!=='X'&&(env.ride==='fly'||env.terrain(x,y)!=='~')};
vm.createContext(env);vm.runInContext('let routeScratch,routeInUse=false;'+routeCode,env);
function reference(sx,sy,ex,ey,adj=false,match=null){
 const {W,H,dirs}=env,simple=!env.mount(),start=sy*W+sx,queue=[start],prev=new Map([[start,5]]);
 for(let j=0;j<queue.length;j++){
  let n=queue[j],x=n%W,y=n/W|0;
  if(match?match(x,y):Math.abs(x-ex)+Math.abs(y-ey)<=(adj?1:0)){
   const out=[];while(n!==start){const d=prev.get(n);out.push(d);n-=dirs[d][0]+dirs[d][1]*W}return out.reverse()
  }
  for(let d=0;d<4;d++){const u=x+dirs[d][0],v=y+dirs[d][1],k=u+v*W;
   if(u<0||u>=W||v<0||v>=H||prev.has(k)||(simple?'X~^'.includes(env.terrain(u,v)):!env.passable(u,v)))continue;
   prev.set(k,d);queue.push(k)
  }
 }return null
}
let seed=23;const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
for(const [W,H] of [[31,23],[155,109]])for(const ride of ['', 'fly']){
 env.W=W;env.H=H;env.ride=ride;
 env.board=Array.from({length:H},()=>Array.from({length:W},()=>rnd()<.22?'X':rnd()<.12?'~':'.'));
 for(let i=0;i<70;i++){
  const a=[rnd()*W|0,rnd()*H|0,rnd()*W|0,rnd()*H|0,i%3===0];
  assert.equal(JSON.stringify(env.route(...a)),JSON.stringify(reference(...a)));
 }
}
assert.equal(env.route(-1,0,3,3),null);
env.ride='';env.board=Array.from({length:env.H},()=>Array(env.W).fill('.'));
const nested=(x,y)=>{assert.equal(JSON.stringify(env.route(1,1,3,1)),JSON.stringify([3,3]));return x===4&&y===4};
assert.equal(JSON.stringify(env.route(2,2,4,4,false,nested)),JSON.stringify(reference(2,2,4,4,false,nested)));
assert.equal(vm.runInContext('routeInUse',env),false);
vm.runInContext('routeScratch.epoch=4294967295',env);
assert.equal(JSON.stringify(env.route(0,0,2,0)),JSON.stringify([3,3]));
// Region changes evict only previous island's decoded regional drawings.
// Shared architecture and hero are still warm; the art bytes remain on disk.
const imgs=[];class Image{constructor(){this.complete=true;this.naturalWidth=512;imgs.push(this)}}
const art=vm.createContext({Image});
vm.runInContext(read('architecture.js'),art);
vm.runInContext("retainIslandIllustrations(0);islandDrawing('0-gym');islandDrawing('hero-1','premium');islandDrawing('cast-4','premium');islandDrawing('lamp');islandDrawing('nature-0','premium');islandDrawing('4-back','people-motion');islandDrawing('4','people-map');islandDrawing('0-0-1','living');retainIslandIllustrations(0)",art);
assert.equal(vm.runInContext('harbourIllustrations.size',art),8);
vm.runInContext('retainIslandIllustrations(1)',art);
assert.equal(vm.runInContext('harbourIllustrations.size',art),2);
vm.runInContext("islandDrawing('0-gym');retainIslandIllustrations(0);islandDrawing('0-gym')",art);
assert.equal(imgs.length,9);
// Intersection observer skips drawing hidden rigs without changing the
// 320px backing resolution, active pose exposures or 12–14 strips.
let frames=[],observed,unobserved=0,draws=0,clears=0,layoutReads=0;
const z={save(){},restore(){},transform(){},drawImage(){draws++},clearRect(){clears++}};
const cv={classList:{},getContext:()=>z,setAttribute(){},isConnected:true,remove(){this.isConnected=false}};
const ready=new Set(),box={append(){},classList:{add:k=>ready.add(k),remove:k=>ready.delete(k)},getClientRects(){layoutReads++;return [{}]},clientWidth:320};
const im={parentElement:box,naturalWidth:512,isConnected:true,closest:()=>null};
const rig=vm.createContext({motionLow:false,speciesTotal:282,ascendantArt:new Set(),document:{createElement:()=>cv},requestAnimationFrame:fn=>frames.push(fn),
 IntersectionObserver:class{constructor(fn){observed=fn}observe(){}unobserve(){unobserved++}}});
const motion=vm.runInContext(read('presence.js')+'\ncreatureMotion',rig);
motion.mount(im,10,false);assert.equal(cv.width,0);
observed([{target:box,isIntersecting:false}]);frames.shift()(100);assert.equal(draws,0);assert.equal(layoutReads,0);assert.equal(cv.width,0);
observed([{target:box,isIntersecting:true}]);frames.shift()(134);assert.equal(draws,14);assert.equal(clears,1);assert.equal(cv.width,320);assert(ready.has('motionRigReady'));assert.equal(layoutReads,0);
im.isConnected=false;frames.shift()(168);assert.equal(unobserved,1);assert.equal(cv.width,0);assert.equal(frames.length,0);assert(!ready.has('motionRigReady'));
console.log('Mobile CSS cascade, preserved artwork, 280 identical route searches (+ nested/epoch), cache lifecycle and 14-strip visible rig lifecycle passed.');

// Fast path for real Canvas 2D: all source/destination bands are the
// same, the caller's mirrored/rotated transform is restored, and state
// stack churn falls from 14 push/pop pairs to zero.
const base=[-.85,.07,.13,.9,290,10];
function combine([A,B,C,D,E,F],[a,b,c,d,e,f]){
 return [A*a+C*b,B*a+D*b,A*c+C*d,B*c+D*d,A*e+C*f+E,B*e+D*f+F]
}
function record(fast){
 let matrix=base.slice(),stack=[],calls=[],push=0,pop=0;
 const z={
  save(){push++;stack.push(matrix.slice())},
  restore(){pop++;matrix=stack.pop()},
  transform(...a){matrix=combine(matrix,a)},
  drawImage(_, ...a){calls.push([matrix.slice(),a])}
 };
 if(fast){z.getTransform=()=>Object.fromEntries('abcdef'.split('').map((k,i)=>[k,matrix[i]]));z.setTransform=(...a)=>{matrix=a}}
 motion.draw(z,{naturalWidth:512},256,0,256,256,20,20,220,220,10,1234,'strike');
 assert.deepEqual(matrix,base);return {calls,push,pop}
}
const slow=record(false),fast=record(true);
assert.deepEqual(fast.calls,slow.calls);assert.equal(slow.push,14);assert.equal(slow.pop,14);
assert.equal(fast.push+fast.pop,0);
console.log('Canvas fast path: exact 14 band source/destination and transformed geometry, no per-band push/pop.');

// The worker's RAM cache is separate from disk, with LRU byte accounting.
(async()=>{
 const root='https://example.test/wildfront/',base='https://example.test/wildsong/';
 const bins={a:1900000,b:1900000,c:1900000,d:700000};
 const diskEntries=new Map(Object.entries(bins).map(([name,size])=>[base+name,new Blob([new Uint8Array(size)])]));
 const store={match:async url=>({blob:async()=>diskEntries.get(url)}),delete(){assert.fail('Valid offline pack deleted')}};
 const worker=vm.createContext({URL,Blob,Response,self:{wildfrontAssets:base,registration:{scope:root},addEventListener(){}},
  GAME:{files:[],version:'test',packs:Object.fromEntries(Object.entries(bins).map(([name,size])=>[name,[size,'']]))},importScripts(){},
  caches:{},fetch(){assert.fail('Unexpected network request')}});
 vm.runInContext(read('sw.js'),worker);
 for(const name of ['a','b','a','c','d'])await vm.runInContext('book('+JSON.stringify(name)+',store)',Object.assign(worker,{store}));
 assert.equal(vm.runInContext('recentBytes',worker),2600000);
 assert.deepEqual([...vm.runInContext('recent.keys()',worker)],['c','d']);
 assert.equal(diskEntries.size,4);
 await vm.runInContext("book('a',store)",worker);
 assert(vm.runInContext('recentBytes<=recentLimit',worker));
 console.log('4 MiB RAM-only pack cap, LRU ordering, offline disk hits and unchanged persistent packs passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
