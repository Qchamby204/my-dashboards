// node tests/npc-gestures.cjs
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../visual-overhaul.js'),'utf8');
let marks=[],missing=false;
const state={S:Object.freeze({i:0,x:2,y:3}),tx:9,ty:3,quick:false,motionLow:false,
 islandDrawing:(key,dir)=>missing&&key==='16-side'?null:dir+'/'+key,
 c:{translate(){},transform(...v){assert(v.every(Number.isFinite));marks.push(v)}}};
const visual=vm.runInNewContext(source+'\nwildfrontVisual',state);
const person=(obj=16,attrs={})=>Object.freeze({who:true,id:'friend',obj,x:4,y:3,...attrs});
function frame(p,t,x=2,y=3){
 state.tx=x;state.ty=y;marks=[];
 const face=visual.facing(p,t),cel=visual.fieldPose(p.obj,face,0,0,p,t);
 visual.actor(p,t,125,354,60,79,36,face);
 for(const [a,b,c,d,e,f] of marks){
  assert.equal(b,0);assert.equal(e,0);assert.equal(f,0);
  assert(a>.96&&a<1.05&&d>.88&&d<1.07&&Math.abs(c)<.075)
 }
 return {face,cel,marks}
}
const nell=person();
assert.equal(frame(nell,5,0).face,0);
assert.equal(frame(nell,100).face,1);
assert.equal(frame(nell,204).cel,'people-map/16-side');
missing=true;
assert.equal(frame(nell,208).cel,'people-motion/16-side-idle');
missing=false;
assert.equal(frame(nell,432).marks.length,1);
assert.equal(frame(nell,1230).marks.length,0);
assert.equal(frame(nell,1450,1.3).face,0); // leave without rearming
assert.equal(frame(nell,1760).marks.length,0);
frame(nell,2050,0);
frame(nell,2200);
assert.equal(frame(nell,2480).marks.length,1);
const turn=person(17,{id:'skiff'});
assert.equal(frame(turn,50,4,1).face,3);
assert.equal(frame(turn,210,4,1).face,2);
const styles=new Set();
for(const p of [person(),person(17,{id:'skiff'}),person(27,{id:'villager'}),person(18,{id:'guard'})]){
 frame(p,50);styles.add(JSON.stringify(frame(p,358).marks))
}
assert.equal(styles.size,4);
for(let id=4;id<=83;id++){
 const p=person(id,{id:'citizen'});
 frame(p,100);
 assert.equal(frame(p,405).marks.length,1);
 assert.equal(frame(p,1210).marks.length,0)
}
for(const options of [{roadWatch:true},{challenge:true},{visitor:true}]){
 const p=person(5,{...options,facing:3});
 frame(p,40);const q=frame(p,242);assert.equal(q.face,3);assert.equal(q.marks.length,0)
}
for(const key of ['quick','motionLow']){
 state[key]=true;
 const p=person();
 frame(p,100);const f=frame(p,218);
 assert.equal(f.cel,'people-motion/16-side-idle');assert.equal(f.marks.length,0);
 state[key]=false
}
const walker=person(32,{local:true,face:1,near:true});
frame(walker,200);assert.equal(frame(walker,503).marks.length,1);
console.log('NPC gestures passed for 80 identities, four greetings, painted turns, missing cels, anchored feet, patrols, one-shot rearming, quick and reduced motion.');
