'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../presence.js'),'utf8');
let frames=[],intersection,mutation,watching=false,unobserved=0,draws=0,clears=0,visibility,now=100;
const cvs=[];
const doc={body:{},hidden:false,addEventListener(name,fn){if(name==='visibilitychange')visibility=fn},createElement(){
 const z={save(){},restore(){},transform(){},drawImage(){draws++},clearRect(){clears++}};
 const cv={classList:{},getContext:()=>z,setAttribute(){},isConnected:true,remove(){this.isConnected=false}};
 cvs.push(cv);return cv
}};
const context=vm.createContext({document:doc,motionLow:false,speciesTotal:282,ascendantArt:new Set(),
 requestAnimationFrame:fn=>frames.push(fn),
 IntersectionObserver:class{constructor(fn){intersection=fn}observe(){}unobserve(){unobserved++}},
 MutationObserver:class{constructor(fn){mutation=fn}observe(node,options){assert.equal(node,doc.body);assert.equal(options.childList,true);assert.equal(options.subtree,true);watching=true}disconnect(){watching=false}}
});
const rig=vm.runInContext(source+'\ncreatureMotion',context);
function mount(id){const ready=new Set(),box={append(){},classList:{add:k=>ready.add(k),remove:k=>ready.delete(k)},getClientRects:()=>[],clientWidth:0};const im={parentElement:box,naturalWidth:512,isConnected:true,closest:()=>null};rig.mount(im,id,false);return {box,im,ready,cv:cvs.at(-1)}}
const set=(r,shown)=>intersection([{target:r.box,isIntersecting:shown}]);
const tick=()=>{assert.equal(frames.length,1);now+=34;frames.shift()(now)};
const a=mount(10),b=mount(282);
assert.equal(frames.length,1);assert.equal(a.cv.width+b.cv.width,0);
set(a,false);set(b,false);tick();assert.equal(draws,0);assert.equal(frames.length,0);assert(watching);
set(a,true);assert.equal(frames.length,1);assert(!watching);set(a,true);assert.equal(frames.length,1);tick();
assert.equal(draws,14);assert.equal(a.cv.width,320);assert.equal(b.cv.width,0);assert(a.ready.has('motionRigReady'));
set(a,false);tick();assert.equal(frames.length,0);assert(watching);
set(b,true);tick();assert.equal(b.cv.width,320);assert.equal(draws,26);assert(b.ready.has('motionRigReady'));
doc.hidden=true;visibility();tick();assert(watching);assert.equal(frames.length,0);assert(!b.ready.has('motionRigReady'));
doc.hidden=false;visibility();tick();assert.equal(draws,38);assert(!watching);
set(b,false);tick();assert(watching);assert.equal(frames.length,0);
a.im.isConnected=b.im.isConnected=false;mutation();
assert.equal(unobserved,2);assert.equal(a.cv.width+b.cv.width,0);assert(!watching);assert.equal(frames.length,0);
assert(clears===3);
console.log('Hidden rig: lazy full-resolution backing, single wake, document suspension, visible painted poses, detached cleanup while asleep passed.');
