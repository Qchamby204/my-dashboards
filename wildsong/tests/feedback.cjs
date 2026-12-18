// A real Guard can produce a lesson, a Perfect and a damage number at
// once. Use the game's contact projection and deterministic browser clock.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const frames=[],timeouts=[],nodes={};
let observer,reads=0;
function node(){
 return {children:[],isConnected:true,style:{setProperty(k,v){this[k]=v}},
  append(item){this.children.push(item);item.parent=this},
  setAttribute(k,v){this[k]=v},
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this);this.isConnected=false}}
}
const ctx=vm.createContext({$:key=>nodes[key],document:{createElement:node},quick:false,motionLow:false,
 requestAnimationFrame:cb=>frames.push(cb),setTimeout:(fn,ms)=>timeouts.push({fn,ms}),
 ResizeObserver:class{
  constructor(cb){observer=this;this.resize=cb}
  observe(target){this.watching=target}
  disconnect(){this.watching=null}
 }});
for(const file of ['impact.js','feedback.js'])vm.runInContext(read(file),ctx,{filename:file});
vm.runInContext("Math.random=()=>{throw Error('Feedback consumed a combat roll')}",ctx);
const hit=ctx.battleFeedback,flush=()=>{assert.equal(frames.length,1);frames.shift()()};
function stage(w,h){
 const short=w>=535&&h<=420;
 const rect=(x,y,width,height)=>({left:23+x*w,top:12+y*h,width:width*w,height:h*height,bottom:12+(y+height)*h});
 const bounds=rect(0,0,1,1);
 nodes.field.getBoundingClientRect=()=>{reads++;return bounds};
 nodes.friend={getBoundingClientRect:()=>short?rect(.26,.15,.24,.77):rect(.01,.51,.53,.44)};
 nodes.enemy={getBoundingClientRect:()=>short?rect(.51,.09,.23,.72):rect(.476,.14,.51,.43)};
 return bounds
}
function check(layer,{width,height}){
 const stack=[];
 for(const {style,className} of layer.children){
  const x=parseFloat(style.left),y=parseFloat(style.top),w=parseFloat(style.maxWidth);
  const h=parseFloat(style.fontSize)*(className.includes('amount')?1.1:1.54);
  assert(x-w*.5>=0&&x+w*.5<=width);
  assert(y-h*.5>=0&&y+h*.5<=height);
  for(const p of stack)assert(Math.abs(x-p.x)>=w||Math.abs(y-p.y)>=(p.h+h)*.5);
  stack.push({x,y,h})
 }
}
for(const [w,h] of [[320,254],[390,480],[568,158],[844,200],[1363,690],[1728,912]]){
 nodes.field=node();
 const bounds=stage(w,h);
 reads=0;ctx.quick=false;ctx.motionLow=false;
 hit('Good timing!',true,'#fff');hit('Perfect!',true);hit('−3',true);hit('Defence down!',false);hit('−61',false);
 const [layer]=nodes.field.children;
 assert.equal(nodes.field.children.length,1);assert.equal(layer.children.length,0);
 assert.equal(layer.role,'status');assert.equal(layer['aria-relevant'],'additions');
 flush();assert.equal(reads,1);assert.equal(layer.children.length,5);
 assert.equal(layer.children[2]['aria-label'],'Your partner · lost 3 HP');
 assert.equal(layer.children[4]['aria-label'],'Opponent · lost 61 HP');
 assert.equal(layer.children[0].style.color,'#fff');
 check(layer,bounds);
 const dmg=layer.children[2],prior=dmg.style.top;
 timeouts.shift().fn();
 hit('Seed +12',true);flush();
 assert.equal(dmg.style.top,prior);
 check(layer,bounds);
 const portrait=stage(320,287);observer.resize();flush();check(layer,portrait);
 while(timeouts.length)timeouts.shift().fn();
 assert.equal(layer.children.length,0);assert(!observer.watching);
 ctx.quick=true;hit('+14',false);flush();
 assert(timeouts[0].ms<340);assert.equal(layer.children[0]['aria-label'],'Opponent · gained 14 HP');
 timeouts.shift().fn();ctx.motionLow=true;
 hit('Day lantern',true);flush();assert(layer.children[0].className.includes('still'));assert(timeouts[0].ms>800);
 timeouts.shift().fn();
 hit('Perfect!',true);layer.remove();nodes.field=node();flush();
 assert(!nodes.field.children.length);assert(!observer.watching);timeouts.shift().fn()
}
console.log('Simultaneous guard, damage, boosts, healing, resizing, stale frames, quick mode and reduced motion passed on six field sizes.');
