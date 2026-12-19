// Run with node tests/landforms.cjs. Stream commands are checked separately
// from the terrain grid so a missing sheet cannot hide a gameplay change.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const fixture=[],calls=[];
let depth=0,seedCalls=0;
const c=new Proxy({
 save(){depth++},restore(){assert(--depth>=0)},
 createRadialGradient(){return {addColorStop(){}}},
 drawImage(image,x,y,w,h,...dst){
  assert(image.complete&&x>=0&&y>=0&&x+w<=image.naturalWidth&&y+h<=image.naturalHeight);
  assert.equal(dst.length,4);assert(dst.every(Number.isFinite));
  calls.push([image.src,x,y,w,h,...dst]);
 }
},{get(obj,k){return obj[k]??((...a)=>{assert(a.every(Number.isFinite));calls.push([k,...a])})}});
const game={c,S:{i:0},south:()=>30,bridgeX:34,innerWidth:390,innerHeight:740,R:32,
 motionLow:false,rd:(x,y)=>{seedCalls++;return (Math.sin(x*45.37+y*21.85)*23245%1+1)%1},
 Image:class {constructor(){fixture.push(this)}}};
const art=vm.runInNewContext(read('landforms.js')+'\nlandforms',game);
const catalog=vm.runInNewContext(read('catalog.js')+'\nGAME');
function draw(t){
 calls.length=0;
 art.river(t,u=>195+(u-34)*32,v=>420+(v-25)*32,32,{scale:()=>32,edge:104});
 assert.equal(depth,0);
 return calls.slice()
}
for(let i=0;i<8;i++){
 game.S.i=i;
 art.prepare(i);art.prepare(i);
 assert.equal(fixture.length,i+1);
 const im=fixture[i],url='landforms/'+i+'.webp';
 assert.equal(im.src,url);
 for(const list of [catalog.files,catalog.wildfrontFiles||catalog.files])
  assert(list.some(p=>p.startsWith(url+'?v=')));
 assert(!art.ready(i));assert.deepEqual(draw(100),[]);
 Object.assign(im,{complete:true,naturalWidth:384,naturalHeight:848});
 assert(art.ready(i));assert(!art.ready((i+7)%8));
 const x=34+([2,4,5,6].includes(i)?-4:4);
 assert(art.onLip({x,y:22,obj:4},i));
 assert(!art.onLip({x,y:22,obj:4,who:true},i));
 assert(!art.onLip({x,y:22,obj:4,id:'camp'},i));
 assert(!art.onLip({x:34,y:22,obj:4},i));
 assert(art.garden({x:30+([4,6,7].includes(i)?-3.8:3.8),y:38.4,dressing:'bloom'},i));
 assert(!art.garden({x:30,y:38.4,dressing:'bloom'},i));
 game.motionLow=true;
 seedCalls=0;const still=draw(101);
 assert.equal(seedCalls,i===0?107:68,'only the initial fixed waterfall seeds');seedCalls=0;
 assert(still.some(cmd=>cmd[0]===url&&cmd[4]===384));assert.deepEqual(draw(835),still);assert.equal(seedCalls,0,'warm river seed reuse');
 game.motionLow=false;
 assert.notDeepEqual(draw(101),draw(835));assert.equal(seedCalls,0,'moving river seed reuse');
 art.terrace(c,32,100,300,32,i);assert.equal(depth,0);
 art.release();assert.deepEqual(draw(905),[]);assert(!art.onLip({x,y:22,obj:4},i))
}
console.log('Eight coast sheets, offline catalog, motion modes, fallback and clear actor silhouettes passed.');
