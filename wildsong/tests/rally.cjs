'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const create=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','rally.js'),'utf8')+'\ncreateBeachRally');
function game(options={}){
 const log=[];
 const rally=create({id:3,onVolley:()=>log.push('v'),onCatch:n=>log.push(n),onMiss:n=>log.push('miss '+n),...options});
 return {rally,log}
}
{
 const {rally:r,log}=game();
 assert.equal(r.info.label,'Serve');r.tick(30);assert.deepEqual(log,[]);
 r.tap();r.tap();r.tick(.84);
 assert.deepEqual(log,['v']);assert.equal(r.info.jump,1);
 r.tick(.9);r.tap();assert.equal(r.info.label,'Wait');assert.equal(r.info.score,0);
 r.tick(.12);assert.equal(r.info.label,'Return');
 r.tap();r.tap();assert.deepEqual(log,['v',1]);assert.equal(r.info.score,1);
 r.tick(10);r.tick(10);assert.deepEqual(log,['v',1,'v','miss 1']);
 assert.equal(r.info.label,'Again');assert.equal(r.info.score,1);
 r.tap();assert.equal(r.info.score,0);
 r.tick(2.4);assert.deepEqual(log,['v',1,'v','miss 1','v','miss 0']);
 r.tap();r.tick(2.32);r.tap();assert.equal(r.info.score,1)
}
// Read the canvas coordinates of the sphere itself and check that drawing
// can't change a rally, even when the viewport changes mid-throw.
function frame(r,w,h){
 const state={...r.info},stack=[];
 let x,y,radius;
 const finite=(...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n))};
 const z={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){assert(stack.length);this.globalAlpha=stack.pop()},
  translate(a,b){finite(a,b);if(stack.length===2){x=a;y=b}},
  scale(a,b){finite(a,b);if(stack.length===2)radius=Math.max(a,b)},
  createRadialGradient(...args){finite(...args);return {addColorStop:finite}},
  stroke(){},fill(){},beginPath(){},closePath(){},arc:finite,ellipse:finite,lineTo:finite,moveTo:finite,
  quadraticCurveTo:finite,bezierCurveTo:finite,rotate:finite};
 r.paint(z,w,h);
 assert.equal(stack.length,0);assert.equal(z.globalAlpha,1);
 assert(x>=radius&&x<=w-radius&&y>=radius&&y<=h-radius,[x,y,radius,w,h].join(', '));
 assert.deepEqual({...r.info},state);assert(state.hint.length<=48);
 assert(state.jump>=0&&state.jump<=1&&Math.abs(state.shift)<=1);
 return [x,y,radius]
}
{
 const {rally:r,log}=game({low:true});
 for(let i=0;i<=8;i++){
  const picture=frame(r,390,844);
  r.tick(1000);assert.deepEqual(frame(r,390,844),picture);
  assert.equal(r.info.label,i?'Return':'Serve');r.tap();
  assert.equal(r.info.jump,0);assert.equal(r.info.score,i)
 }
 assert.equal(log.filter(q=>q==='v').length,9);
 assert.deepEqual(log.filter(q=>q!=='v'),[1,2,3,4,5,6,7,8])
}
const sizes=[[320,900],[1366,768],[844,390],[390,844],[640,640]];
for(const id of [1,3,11,21,282]){
 const {rally:r,log}=game({id});r.tap();
 for(let n=1;n<=25;n++){
  let frames=0;
  while(r.info.label==='Wait'){
   r.tick(1/30);frame(r,...sizes[frames%sizes.length]);
   assert(++frames<63)
  }
  assert.equal(r.info.label,'Return');
  r.tick(.095*(n%4));
  const pos=frame(r,375,812);
  r.tap();assert.equal(r.info.score,n);
  assert.deepEqual(frame(r,375,812),pos);
  assert.deepEqual(log.slice(-2),['v',n])
 }
 r.tick(3);assert.equal(log.at(-1),'miss 25');
 for(const size of sizes)frame(r,...size)
}
console.log('Rally timing, restart, reduced motion and viewport checks passed.');
