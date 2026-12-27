// Real thumb events, movement clock and visual curve. No game data is saved.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function run(){
 const nodes={};
 function el(){
  const listeners={};
  return {style:{},dataset:{},setAttribute(){},removeAttribute(){},
   getBoundingClientRect(){return {left:0,top:0,width:140,height:140}},
   addEventListener(k,f){listeners[k]=f},
   send(event,x,y){listeners['pointer'+event]({pointerId:7,button:0,clientX:x,clientY:y,pointerType:'touch',preventDefault(){}})}}
 }
 const $=id=>nodes[id]??=el(),document=el(),window=el(),canvas=el(),pad=$('thumbPad');
 const down=(x,y)=>pad.send('down',x,y),move=(x,y)=>pad.send('move',x,y),up=()=>pad.send('up',0,0);
 const keys=new Set(),dirs=[[0,1],[-1,0],[0,-1],[1,0]],mode='map',busy=false,reel=null,over={innerHTML:''};
 let blocked,near,opened;
 const mount=()=>'',passable=(x,y)=>!blocked||x!==blocked[0]||y!==blocked[1],routeFeedback=()=>{};
 const go=id=>opened=id,checkIn=()=>opened='partner',terrain=()=>':';
 let path,targetTile,S,clock,dir,tx,ty,buddyX,buddyY,oldX,oldY,stepMs,now=500,onArrival=null,map=[],motionLow=false;
 const setup=()=>{
  fieldHands.stop();blocked=near=opened=null;S={x:0,y:0,steps:0};tx=ty=buddyY=clock=0;buddyX=-1.26;path=[];targetTile=null;fieldStride.reset()
 };
 function launch(){
  const d=fieldHands.next(now);
  assert(d>=0,'expected immediate input');dir=d;
  oldX=S.x;oldY=S.y;S.x+=dirs[d][0];S.y+=dirs[d][1];S.steps++;
  clock=stepMs=fieldHands.stepTime();fieldStride.advance(now);return stepMs
 }
 function tick(ms){
  now+=ms;clock=Math.max(0,clock-ms);fieldStride.advance(now);
  assert([tx,ty,buddyX,buddyY,fieldStride.lift(now)].every(Number.isFinite))
 }
 fieldHands.bind();setup();
 down(121,70);const entering=launch();assert(entering>130&&entering<167);
 tick(entering);const full=launch();
 assert(full<entering,'held run follows the first stride without a pause');
 tick(full*.25);move(107,34);move(70,20);up();
 tick(full);launch();assert.equal(S.x,2);assert.equal(S.y,-1,'flick is buffered');
 tick(stepMs);assert.equal(fieldHands.next(now),-1,'flick only takes one step');
 setup();down(88,70);launch();tick(stepMs);assert(launch()>full*1.2,'gentle pressure');
 move(40,70);move(70,70);up();tick(stepMs);
 assert.equal(fieldHands.next(now),-1,'centring cancels a buffered turn');
 setup();down(108,32);launch();tick(stepMs);const diagonal=launch();
 assert(diagonal<full*.82);up();
 // Intermediate angles use their actual slope. Repeated visual prediction
 // must leave the step choice intact on every side of the stick.
 for(const sx of [-1,1])for(const sy of [-1,1])for(const [x,y] of [[4,1],[2,1],[1,2],[1,4],[1,1]]){
  setup();
  const reach=48/Math.max(x,y);
  down(70+sx*x*reach,70+sy*y*reach);
  const n=4*(x+y);
  for(let i=1;i<=n;i++){
   const prediction=fieldHands.peek();
   assert.equal(fieldHands.peek(),prediction);
   launch();assert.equal(S.x-oldX,dirs[prediction][0]);assert.equal(S.y-oldY,dirs[prediction][1]);
   assert(Math.abs(S.x-sx*i*x/(x+y))<=.501);
   assert(Math.abs(S.y-sy*i*y/(x+y))<=.501);
   tick(stepMs)
  }
  up();assert.equal(fieldHands.next(now),-1)
 }
 setup();down(118,70);launch();
 move(118,81);tick(stepMs);launch();tick(stepMs);launch();
 assert.equal(S.y,0,'thumb jitter stays on the road');up();
 setup();blocked=[1,0];down(118,94);launch();tick(stepMs);
 assert.equal(S.y,1);launch();tick(stepMs);launch();
 assert.equal(S.y,2,'no stored sideways drift after sliding clear');up();
 setup();path=[3,3];targetTile=[2,0];launch();tick(20);down(70,120);tick(stepMs);
 assert.equal(launch(),full,'switching to the stick keeps running speed');up();
 // A blocked first push is a facing change, not a step. A tiny pivot
 // should still take the open side, even if released between two frames.
 setup();blocked=[1,0];down(121,70);assert.equal(fieldHands.next(now),3);
 move(103,103);up();now+=28;launch();assert.equal(S.x,0);assert.equal(S.y,1);
 tick(stepMs);assert.equal(fieldHands.next(now),-1);
 // The game updates nearby people on landing. Until then, don't target
 // the old neighbour or skip a forced story encounter on the new tile.
 setup();down(121,70);launch();up();tick(30);fieldHands.action();
 assert.equal(opened,null);tick(stepMs);near={id:'shop'};fieldHands.next(now);
 assert.equal(opened,'shop');
 setup();down(121,70);launch();up();fieldHands.action();fieldHands.pause();
 tick(stepMs);near={id:'shop'};fieldHands.next(now);assert.equal(opened,null);
 const durations=[];
 for(const d of [false,true]){
  setup();targetTile=d?[5,5]:[10,0];path=d?[3,0,3,0,3,0,3,0,3,0]:Array(10).fill(3);
  const times=[];
  while(path.length){times.push(launch());tick(stepMs)}
  assert.equal(new Set(times).size,1,'pace stays steady through the last tile');
  durations.push(times[0]);assert.equal(S.steps,10);
  assert.equal(S.x,targetTile[0]);assert.equal(S.y,targetTile[1])
 }
 assert(durations[1]<durations[0]*.8);
 setup();path=[3,3,3];targetTile=[3,0];launch();tick(stepMs*.34);
 const prediction=[tx,ty];path=[2,2];targetTile=[1,-2];tick(0);
 assert.deepEqual([tx,ty],prediction,'retarget preserves the current visual position');
 tick(12);assert(ty<0,'start the curve towards the new location before landing');
 assert.equal(S.x,1);assert.equal(S.y,0,'only the visual pose moved');
 tick(stepMs);launch();assert.equal(S.y,-1);
 setup();path=Array(15).fill(3);targetTile=[15,0];
 const poses=[];
 while(path.length){
  launch();
  for(let i=1;i<=8;i++){
   tick(stepMs/8);poses.push(fieldStride.pose());
   assert(Math.hypot(buddyX-tx,buddyY-ty)>1.05)
  }
 }
 const passes=poses.filter((v,i)=>i>0&&v===1&&poses[i-1]!==1);
 assert(passes.length<15&&passes.length>5,'visible footfalls have a stable independent cadence');
 const gap=tx-buddyX;
 for(let i=0;i<30;i++)tick(16);
 assert(tx-buddyX<gap-.07,'the partner catches up after a stop');
 assert.equal(fieldStride.pose(),1);
 console.log('Travel feel passed. Continuous push, gentle steps, pivot buffering, wall slide, arrival interaction, diagonal pace, live redirection, gait and follower settling.')
}
const test=run.toString();
const body=test.slice(test.indexOf('{')+1,test.lastIndexOf('}'));
vm.runInNewContext([read('handling.js'),read('stride.js'),body].join('\n'),{assert,console,partnerBuild:()=>1});
