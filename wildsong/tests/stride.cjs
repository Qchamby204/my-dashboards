// Exercise visual interpolation independently of the rendering framerate.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const src=name=>fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8');
function check(){
 const api=fieldStride;
 const close=(a,b,why)=>assert(Math.abs(a-b)<1e-6,why||a+' vs '+b);
 let t=100;
 function begin(){
  map=[];S={x:30,y:40,steps:0};clock=0;tx=S.x;ty=S.y;stepMs=120;targetTile=null;
  buddyX=tx-1.26;buddyY=ty;intent=[0,0];blocked=null;motionLow=false;
  api.reset();assert(!api.active());assert(!api.advance(t))
 }
 function frame(dt){
  t+=dt;
  const before=JSON.stringify([S,path,clock,intent,targetTile]);api.advance(t);
  assert.equal(before,JSON.stringify([S,path,clock,intent,targetTile]));
  assert([tx,ty,buddyX,buddyY].every(Number.isFinite));
  if(!motionLow&&api.active()){
   close(trailMotion.followerX(),buddyX,'drawing and tap centre');
   const gap=Math.hypot(tx-buddyX,ty-buddyY);
   assert(gap>1.05&&gap<1.55*Math.max(1,1+(globalThis.girth-1)*.52),'follower spacing '+gap)
  }
 }
 // Use the game's ground tap planner for open and blocked routes.
 function point(x,y){
  const plan=touchpoints.plan(x,y);assert(plan);
  path=plan.steps;targetTile=[x,y]
 }
 // Small, medium and large partners.
 for(globalThis.girth of [.74,1.42,1])for(const sx of [-1,1])for(const sy of [-1,1]){
  for(const [w,h] of [[9,2],[8,4],[6,6],[3,7],[1,10]]){
   begin();const x=sx*w,y=sy*h,len=w+h,dist=Math.hypot(x,y);
   point(S.x+x,S.y+y);
   stepMs=Math.round(110*dist/len);
   const facing=w>=h?sx>0?3:1:sy>0?0:2;
   for(let i=0;i<len;i++){
    step();assert.equal(dir,facing,'same pose across shallow cross-steps');
    const mark=api.contact();
    close(mark.dx,x/dist);close(mark.dy,y/dist);
    close(mark.x,30+x*(i+1)/len);close(mark.y,40+y*(i+1)/len);
    for(let k=1;k<=8;k++){
     const prev=[tx,ty];
     clock=stepMs*(1-k/8);frame(stepMs/8);
     close((tx-30)*y,(ty-40)*x,'shallow route has no sideways motion');
     if(i&&i<len-1){
      close(tx-prev[0],x/(len*8));close(ty-prev[1],y/(len*8))
     }
    }
   }
   close(tx,targetTile[0]);close(ty,targetTile[1]);
   for(let i=0;i<35;i++)frame(16);
   // Measure against the largest touch ellipse used for the companion,
   // including its full vertical bob, on the actual phone projection.
   const v=coastlineCamera.optics(390,844,coastlineCamera.measure(390,844),tx,ty);
   const row=buddyY+.43,u=v.scale(row),height=1.29*1.21*u*globalThis.girth,reach=Math.min(22,height*.28);
   for(const bob of [-.06,0,.06])for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const px=v.X(tx+a,ty+b)-v.X(buddyX,row);
    const py=v.Y(ty+b)-v.Y(row)+.31*height+bob*u;
    assert(Math.hypot(px,py)>reach,'resting follower clears nearby tile centres')
   }
  }
 }
 // The tap planner chooses a legal alternative at an inside wall.
 // Its projection must also avoid clipping through the blocked corner.
 begin();blocked=[30,39];point(31,39);step();
 assert.equal(S.x,31);assert.equal(S.y,40);
 clock=0;frame(stepMs);
 assert(tx>30.85&&ty>39.85,'tight corner wins over straight-line interpolation');
 // A tap made late in a cross-step refits the remaining path in place.
 begin();point(38,44);step();clock=0;frame(stepMs);step();
 clock=stepMs*.2;frame(stepMs*.8);
 const midTurn=[tx,ty];
 point(S.x-4,S.y-1);frame(0);
 close(tx,midTurn[0]);close(ty,midTurn[1]);
 clock=0;frame(stepMs*.2);
 const bent=[tx,ty];stepMs=96;step();close(tx,bent[0]);close(ty,bent[1]);
 while(path.length){clock=0;frame(stepMs);step()}
 clock=0;frame(stepMs);close(tx,targetTile[0]);close(ty,targetTile[1]);
 // A change of speed must leave the outgoing world velocity intact.
 begin();path=[3,3,3];stepMs=100;step();clock=.01;frame(99.99);
 const before=tx;clock=0;frame(.01);
 const boundary=tx;stepMs=130;step();clock-=.01;frame(.01);
 assert(Math.abs(tx-boundary-(boundary-before))<1e-6,'matched speed across unequal step clocks');
 // The same world distance gives the same foot phase at different rates.
 const cadence=[];
 for(const [ms,fps] of [[90,4],[110,8],[140,11]]){
  begin();stepMs=ms;path=Array(10).fill(3);
  for(let i=0;i<7;i++){
   step();
   for(let k=1;k<=fps;k++){clock=ms*(1-k/fps);frame(ms/fps)}
  }
  cadence.push(api.beat());assert(api.lean()>.98)
 }
 close(cadence[0],cadence[1]);close(cadence[1],cadence[2]);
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
 console.log('Stride passed. Open tap runs, diagonal approaches, gait cadence, tight corners, speed changes, follower clearance and reduced motion.')
}
vm.runInNewContext(src('stride')+'\n'+src('trail-motion')+'\n'+src('touchpoints')+'\n'+src('horizon')+'\nconst fieldHands={intent:()=>intent}, partnerBuild=()=>globalThis.girth, passable=(x,y)=>!blocked||blocked[0]!==x||blocked[1]!==y;\n('+check.toString()+')()',{
 assert,console,dirs:[[0,1],[-1,0],[0,-1],[1,0]],stepMs:120,clock:0,S:{},map:[],intent:null,blocked:null,
 tx:0,ty:0,buddyX:0,buddyY:0,oldX:0,oldY:0,path:[],targetTile:null,W:100,H:100,motionLow:false,dir:0
});
