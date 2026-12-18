'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const ctx=vm.createContext({document:{getElementById:()=>({getContext:()=>({})}),createElement:()=>({})},console,performance});
for(const [,src] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),ctx,{filename:src});
const {lineStrikes:fx,mythicArt,ancestry,speciesTotal,affinity}=vm.runInContext('({lineStrikes,mythicArt,ancestry,speciesTotal,affinity})',ctx);
let count=0,depth=0,ranks=[0,0,0,0],frames=0,draws=0;
function check(...args){for(const n of args)if(typeof n==='number')assert(Number.isFinite(n));draws++}
function gradient(...args){check(...args);return {addColorStop(t,c){assert(t>=0&&t<=1&&/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c))}}}
const z=new Proxy({save(){depth++},restore(){assert(--depth>=0)},
 ellipse(...args){check(...args);assert(args[2]>=0&&args[3]>=0)},
 createLinearGradient:gradient,createRadialGradient:gradient,
 get globalAlpha(){return 1},set globalAlpha(v){assert(v>=0&&v<=1)},set lineWidth(w){assert(w>0)}
},{get:(o,k)=>o[k]??check});
for(const k of [0,NaN,-1,10.5,Infinity,null,speciesTotal+1])assert(!fx.eligible(k));
for(let id=1;id<=speciesTotal;id++){
 assert.equal(fx.eligible(id),id>=10&&!mythicArt(id));
 if(!fx.eligible(id))continue;
 assert.equal(typeof fx.melee(id),'boolean');
 count++;ranks[ancestry(id).indexOf(id)]++;
 for(const [w,h] of [[320,409],[844,235]])for(const d of [-1,1])for(const blocked of [false,true]){
  const unit=Math.min(.416*w,.54*h);
  const left={x:w*.224,y:h*.65,floor:h*.65+.42*unit,size:unit};
  const right={x:w*.764,y:h*.40,floor:h*.40+.39*unit,size:.94*unit};
  const s={id,w,h,d,t:affinity[id],a:d===1?left:right,b:d===1?right:left,blocked,alt:false};
  const used=new Set(),snapshot=JSON.stringify(s);
  for(const v of [0,.062,.177,.26,.33,.41,.51,.57,.59,.62,.71,.8,.94,1]){
   const actor=fx.pose(s,v);
   for(const k of ['x','y','ground','rot','n','scale'])assert(Number.isFinite(actor[k]));
   assert(actor.x>0&&actor.x<w&&actor.y<=actor.ground&&actor.y>0);
   if(v===0||v===1){
    assert.equal(actor.n,0);assert.equal(s.a.x,actor.x);assert.equal(s.a.floor,actor.y)
   }
   if(v===.59)assert.equal(actor.n,3);
   used.add(actor.n);
   const before=draws;
   for(const layer of ['behind','front']){
    fx.paint(z,s,v,actor,layer);assert.equal(depth,0)
   }
   if(v===.51||v===.71)assert(draws>before);
   frames++
  }
  assert.equal(JSON.stringify(s),snapshot);assert.deepEqual([...used],[0,1,3])
 }
}
assert.deepEqual(ranks,[95,86,56,20]);
console.log(count+' signatures, both directions, guards, portrait and landscape fields, '+frames+' sampled frames and balanced canvas state passed.');
