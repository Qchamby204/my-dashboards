// node tests/route-rematch.cjs. Use the campaign's real roster and flag helpers.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const element=()=>({style:{setProperty(){}},classList:{toggle(){}},getContext(){return this},dataset:{}});
const env=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 setTimeout,clearTimeout,document:{getElementById:element,createElement:element,querySelectorAll:()=>[]},localStorage:{}});
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"?]+)/g),m=>m[1]);
for(const file of scripts)vm.runInContext(read(file),env,{filename:file});
function test(){
 S={flags:{},items:{tonic:0,brew:0,seed:0,prism:0},i:0};
 for(const n of [19,46,21.5,'20',NaN]){
  assert.equal(routeRematch.data(n),null);
  assert.equal(routeRematch.claim(n),'')
 }
 for(let i=0;i<8;i++){
  S.i=i;assert.equal(routeRematch.count(),0);
  const families=new Set([...areas[i].w,...areas[i].extra,...starBases(i),...longLines.filter(f=>f.isle===i).map(f=>f.first)].map(id=>ancestry(id)[0]));
  const pairs=new Set();
  for(let n=20;n<=45;n++){
   const original=roadPatrol.data(n),advanced=routeRematch.data(n);
   assert.equal(advanced.title,original.title);assert.equal(advanced.actor,original.actor);
   assert.equal(advanced.level,Math.min(original.level+2,60));
   assert(advanced.line.includes(names[advanced.ids[0]]));
   const roots=advanced.ids.map(id=>ancestry(id)[0]);
   assert(roots.every(id=>families.has(id)));assert.equal(new Set(roots).size,roots.length);
   assert.equal(roots.at(-1),ancestry(original.ids.at(-1))[0]);
   const pair=[roots[0],roots.at(-1)].sort().join();assert(!pairs.has(pair));pairs.add(pair);
   assert(!original.ids.some(id=>ancestry(id)[0]===roots[0]));
   assert.equal(advanced.ids.length,Math.max(2,original.ids.length));
   for(const [index,id] of advanced.ids.entries()){
    assert(names[id]&&moves['s'+id]&&!secretId(id));
    const level=advanced.level-Number(index<advanced.ids.length-1);
    assert(!ev[id-1]||ev[id-1]<=level);
    assert(!ev[id]||ev[id]>level)
   }
   assert.equal(routeRematch.claim(n),'');assert(!routeRematch.won(n));
   flag('trainer'+n+'-');
   const before={...S.items},text=routeRematch.claim(n),k=n-19;
   assert(text);assert(routeRematch.won(n));assert.equal(routeRematch.count(),k);
   assert.equal(S.items.tonic,before.tonic+1);assert.equal(S.items.brew,before.brew+Number(k===3));
   assert.equal(S.items.seed,before.seed+Number(k===6));assert.equal(S.items.prism,before.prism+({12:2,18:3,26:5}[k]||0));
   const snapshot=JSON.stringify(S);S=JSON.parse(snapshot);
   assert.equal(routeRematch.claim(n),'');assert.equal(JSON.stringify(S),snapshot);
   assert.deepEqual(routeRematch.data(n,i),advanced);assert.deepEqual(roadPatrol.data(n,i),original)
  }
 }
 for(let i=0;i<8;i++)assert.equal(routeRematch.count(i),26);
 console.log('PASS: 208 local rematch teams, legal evolutions, no duplicate families, independent flags and one-time prizes across eight islands.')
}
vm.runInContext('('+test.toString()+')()',env);
