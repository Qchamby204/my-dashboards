// The same motion pass must work independently for a cutaway or in the
// projected island camera. Run with node tests/skyline.cjs.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const frames=[],stack=[];
function record(key,...args){
 for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),key);
 frames.push([key,...args])
}
const gradient=(...args)=>{record('gradient',...args);return {addColorStop:(...args)=>record('stop',...args)}};
const c={
 globalAlpha:1,canvas:{width:390,height:844},createLinearGradient:gradient,createRadialGradient:gradient,
 save(){stack.push(this.globalAlpha)},restore(){assert(stack.length);this.globalAlpha=stack.pop()},
 stroke(){assert(this.lineWidth>0);record('stroke',this.lineWidth,this.globalAlpha)},
 fill(){assert(this.globalAlpha>=0&&this.globalAlpha<=1);record('fill',this.globalAlpha)},
 ellipse(x,y,w,h,...args){assert(w>=0&&h>=0);record('ellipse',x,y,w,h,...args)}
};
for(const name of ['beginPath','moveTo','lineTo','quadraticCurveTo','closePath','rect','clip','translate','scale','rotate','transform','fillRect','drawImage'])
 c[name]=(...args)=>record(name,...args);
const ctx={
 c,motionLow:false,Image:class{},artLoad:src=>({src,naturalWidth:1774,naturalHeight:439}),
 coastHour:()=>1,skyHere:()=>'sun',darkVoltridge:()=>false,
 S:{i:0},innerWidth:390,innerHeight:844,camX:32,camY:42,unit:46,wideView:false,
 south:()=>32,onMainland:()=>true,document:{createElement:()=>({getContext:()=>c})}
};
const {paint,view}=vm.runInNewContext(source('skyline.js')+'\n'+source('horizon.js')+'\n({paint:skylineMotion.paint,view:coastlineCamera.view})',ctx);
function frame(t,i,opts,rect={x:-245,y:-8,width:990,height:267}){
 frames.length=0;paint(c,t,i,rect,opts);assert(!stack.length);assert.equal(c.globalAlpha,1);
 return frames.slice()
}
for(let i=0;i<8;i++){
 ctx.S.i=i;
 const before=JSON.stringify(ctx.S),first=frame(1100,i);
 assert(first.length>24);assert.deepEqual(frame(1100,i),first);assert.notDeepEqual(frame(3100,i),first);
 const still={still:true,hour:4,weather:'night'};
 assert.deepEqual(frame(17,i,still),frame(9820,i,still));
 assert.notDeepEqual(frame(1100,i,{hour:2,weather:'rain'}),first);
 for(const weather of ['mist','leaves','embers','snow','wind','sparks','night','rain','sun']){
  for(const [width,height] of [[1774,439],[854,112],[320,198]]){
   const output=frame(58273,i,{weather},{x:0,y:0,width,height});
   assert(output.length<1200,'unbounded drawing')
  }
 }
 for(const [w,h] of [[390,844],[844,390],[1363,936]]){
  ctx.innerWidth=c.canvas.width=w;ctx.innerHeight=h;
  const v=view();v.sky(1537);frames.length=0;v.sky(2581);
  const art=frames.find(f=>f[0]==='drawImage'),translation=frames.find(f=>f[0]==='translate');
  assert(art&&translation);assert.deepEqual(translation.slice(1),art.slice(2,4),'painting alignment');
  assert.equal(stack.length,0)
 }
 assert.equal(JSON.stringify(ctx.S),before)
}
assert.notDeepEqual(frame(1500,4,{dark:true}),frame(1500,4));
assert.deepEqual(frame(900,0,{},{x:0,y:0,width:0,height:0}),[]);
// Dimensions can arrive before a WebP decoder supplies pixels. An early
// gradient-only frame must not become the cached background indefinitely.
let decoded,requests=0;
const pending={naturalWidth:1774,complete:true,decode(){requests++;return {then(fn){decoded=fn}}}};
const scene=vm.runInNewContext(source('skyline.js')+'\n'+source('horizon.js')+'\ncoastlineCamera.view()',{
 ...ctx,artLoad:()=>pending
});
frames.length=0;scene.sky(30);scene.sky(60);
assert.equal(requests,1);assert(!frames.some(f=>f[0]==='drawImage'&&f[1]===pending));
decoded();scene.sky(90);scene.sky(120);
assert.equal(frames.filter(f=>f[0]==='drawImage'&&f[1]===pending).length,1);
console.log('Eight animated panoramas, nine weather states, blackout, reduced motion, viewport alignment and isolated rendering passed.')
