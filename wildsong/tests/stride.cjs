// Exercise visual interpolation independently of the rendering framerate.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const src=name=>fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8');
function check(){
 const api=fieldStride;
 const close=(a,b,why)=>assert(Math.abs(a-b)<1e-6,why||a+' vs '+b);
 let t=100;
 function begin(){
  map=[];S={x:30,y:40,steps:0};clock=0;tx=S.x;ty=S.y;
  buddyX=tx-1.26;buddyY=ty;intent=[0,0];blocked=null;motionLow=false;
  api.reset();assert(!api.active());assert(!api.advance(t))
 }
 function frame(dt){
  t+=dt;
  const before=JSON.stringify([S,path,clock,intent]);api.advance(t);
  assert.equal(before,JSON.stringify([S,path,clock,intent]));
  assert([tx,ty,buddyX,buddyY].every(Number.isFinite));
  if(!motionLow&&api.active()){
   close(trailMotion.followerX(),buddyX,'drawing and tap centre');
   const gap=Math.hypot(tx-buddyX,ty-buddyY);
   assert(gap>1.05&&gap<1.55,'follower spacing '+gap)
  }
 }
 function step(){
  dir=path.shift();oldX=S.x;oldY=S.y;
  S.x+=dirs[dir][0];S.y+=dirs[dir][1];S.steps++;clock=stepMs;frame(0)
 }
 for(const horizontal of [1,3])for(const vertical of [0,2])for(const first of [horizontal,vertical]){
  begin();
  path=Array.from({length:12},(_,i)=>i%2?first===horizontal?vertical:horizontal:first);
  const samples=[];
  for(let j=0;j<12;j++){
   step();assert.equal(dir,horizontal,'keep one heading on a diagonal');
   const mark=api.contact();
   if(j!==11){
    close(Math.abs(mark.x-S.x),.25);close(Math.abs(mark.y-S.y),.25)
   }
   close(mark.dx,dirs[horizontal][0]/Math.SQRT2,'diagonal heading x');
   close(mark.dy,dirs[vertical][1]/Math.SQRT2,'diagonal heading y');
   for(let k=1;k<=8;k++){
    if(j>0&&j<11)samples.push([tx,ty]);
    if(k===8&&j<11){t+=15;continue}
    clock=stepMs*(1-k/8);frame(15)
   }
  }
  for(let k=1;k<samples.length;k++){
   close(samples[k][0]-samples[k-1][0],dirs[horizontal][0]/16,'even diagonal x');
   close(samples[k][1]-samples[k-1][1],dirs[vertical][1]/16,'even diagonal y')
  }
  close(tx,S.x);close(ty,S.y);assert.equal(S.steps,12)
 }
 begin();path=[3,2];blocked=[30,39];step();clock=0;frame(stepMs);
 assert(tx>30.85&&ty>39.85,'stay on the path at a tight corner');
 const corner=[tx,ty];step();close(tx,corner[0]);close(ty,corner[1]);
 clock=0;frame(stepMs);close(tx,31);close(ty,39);
 // A sustained diagonal survives the held-input delay, then a cancelled
 // turn settles on the selected tile without a logical extra step.
 begin();path=[3];intent=[1,-1];step();clock=0;frame(stepMs);
 const held=tx;frame(33);close(tx,held);
 intent=[0,0];frame(12);frame(40);assert(tx>held&&tx<31);frame(44);
 close(tx,31);close(ty,40);assert.equal(S.steps,1);
 // The partner arcs behind the player on a reversal.
 begin();path=[3,1,1,1];let behind=false;
 for(let j=0;j<4;j++){
  step();
  for(let k=1;k<=6;k++){
   clock=stepMs*(1-k/6);frame(20);
   if(j>0&&buddyY<ty-1)behind=true
  }
 }
 assert(behind);assert(buddyX>tx+.9);
 for(let i=0;i<30;i++)frame(30);
 assert(!api.advance(t+30),'idle updates stop');close(tx,S.x);close(ty,S.y);
 // Reduced motion and teleports leave the native camera untouched.
 motionLow=true;clock=60;tx=10;ty=20;frame(16);close(tx,10);close(ty,20);assert(!api.active());
 begin();path=[0,3];step();map=[];clock=0;S.x=tx=52;S.y=ty=41;frame(22);
 close(tx,52);close(ty,41);assert(!api.active());
 console.log('Stride passed. Eight diagonal approaches, obstacle corners, camera settling, direction changes, follower clearance and motion preferences.')
}
vm.runInNewContext(src('stride')+'\n'+src('trail-motion')+'\nconst fieldHands={intent:()=>intent}, passable=(x,y)=>!blocked||blocked[0]!==x||blocked[1]!==y;\n('+check.toString()+')()',{
 assert,console,dirs:[[0,1],[-1,0],[0,-1],[1,0]],stepMs:120,clock:0,S:{},map:[],intent:null,blocked:null,
 tx:0,ty:0,buddyX:0,buddyY:0,oldX:0,oldY:0,path:[],motionLow:false,dir:0
});
