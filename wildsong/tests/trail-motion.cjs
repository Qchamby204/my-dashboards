// Run with node tests/trail-motion.cjs. Use the real camera optics and a
// recording canvas so these checks also work in an unpacked offline build.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function check(){
 const ops=[],stack=[];
 for(const key of ['save','restore','translate','rotate','scale','beginPath','ellipse','fill','stroke','drawImage']){
  c[key]=(...args)=>{
   assert(args.every(v=>typeof v!=='number'||Number.isFinite(v)),key);
   if(key==='save')stack.push(c.globalAlpha);
   if(key==='restore'){assert(stack.length>0);c.globalAlpha=stack.pop()}
   ops.push([key,...args])
  }
 }
 const api=trailMotion,hero={x:16,y:23,hero:true},buddy={x:15,y:23,buddy:true};
 const count=key=>ops.filter(op=>op[0]===key).length;
 const reset=()=>{assert.equal(stack.length,0);assert.equal(c.globalAlpha,1);ops.length=0};
 const draw=t=>api.ground(t,x=>x*10,y=>y*10,10,null);
 const pose=(p,t)=>api.pose(p,t,160,230,10);
 const before=JSON.stringify(S);
 for(const [w,h] of [[320,568],[390,844],[844,390],[1440,900]]){
  innerWidth=w;innerHeight=h;
  const u=coastlineCamera.measure(w,h),v=coastlineCamera.optics(w,h,u,16,23);
  v.visible=()=>true;
  map=[];api.land(1000);api.ground(1040,v.X,v.Y,u,v);
  assert.deepEqual(ops[1],['translate',v.X(S.x,S.y+.34),v.Y(S.y+.34)]);
  assert.equal(count('ellipse'),7);reset();
  api.ground(2400,v.X,v.Y,u,v);assert(!ops.length)
 }
 assert.equal(JSON.stringify(S),before);
 // Direction and alternating feet change the bank. Contact compresses the
 // character, and a stopped follower glances towards its trainer.
 clock=50;pose(hero,1100);assert(ops.find(a=>a[0]==='rotate')[1]>0);reset();
 dir=1;pose(hero,1100);assert(ops.find(a=>a[0]==='rotate')[1]<0);reset();
 // A passing cel keeps its lean between footfalls and as the sprite
 // changes facing, then stands upright when the run ends.
 let lean=.9;
 globalThis.fieldStride={active:()=>true,lean:()=>lean,beat:()=>0,side:()=>1};
 pose(hero,1110);assert(ops.find(a=>a[0]==='rotate')[1]>0);reset();
 lean=-.7;pose(hero,1120);assert(ops.find(a=>a[0]==='rotate')[1]<0);reset();
 lean=0;pose(hero,1130);assert.equal(ops.length,0);reset();
 delete globalThis.fieldStride;
 clock=0;api.land(2500);pose(hero,2540);assert(ops.find(a=>a[0]==='scale')[2]<1);reset();
 pose(buddy,2970);assert(ops.find(a=>a[0]==='rotate')[1]>0);reset();
 pose(buddy,3400);assert(!ops.length);
 for(const [weather,tile,mountId,ellipses] of [
  ['sun','.', '',7],['rain','.', '',6],['sun','~','swim',6],
  ['sun','g','',5],['snow','g','',7],['embers','.', 'run',9],['sun','.', 'fly',0]
 ]){
  sky=weather;cell=tile;ride=mountId;map=[];
  api.land(3000);draw(3040);assert.equal(count('ellipse'),ellipses);reset();
  draw(3950);assert.equal(count('ellipse'),sky==='snow'?2:0);reset()
 }
 ride='';cell='.';map=[];
 targetTile=[S.x,S.y];api.land(3999);targetTile=null;
 draw(4030);assert.equal(count('ellipse'),8,'arrival accent on the last tile');reset();
 draw(4280);assert.equal(count('ellipse'),7,'arrival accent ends');reset();map=[];
 for(let i=0;i<22;i++)api.land(4000+i);
 draw(4025);assert.equal(count('ellipse'),9*7);reset();
 map=[];draw(4025);assert.equal(count('ellipse'),0);reset();
 // Bounds for the partner's lane when turning from east to north beside
 // open ground, then a cliff. No mutations of the actual follower tile.
 api.land(5000);assert.equal(api.followerX(),buddyX);
 oldX=16;oldY=23;S.y=22;dir=2;clock=50;
 assert(api.followerX()<buddyX&&api.followerX()>buddyX-.55);
 buddyX=16;clock=0;api.land(5100);assert(api.followerX()<buddyX-.7);
 cell='~';api.land(5200);assert(api.followerX()>buddyX-.5);
 assert.equal(buddyX,16);assert.equal(S.x,16);assert.equal(S.y,22);
 cell='g';clock=50;pose({x:tx,y:ty,obj:8},5230);assert(count('rotate'));reset();
 api.blades(hero,5230,160,100,10);assert.equal(count('drawImage'),2);
 assert.equal(ops[1][2],(hero.y+.43)*10+.8);reset();
 motionLow=true;api.land(5300);draw(5310);pose(hero,5320);pose(buddy,5320);
 pose({x:tx,y:ty,obj:8},5320);assert(!ops.length);
 api.blades(hero,5310,160,230,10);const quiet=JSON.stringify(ops);reset();
 clock=0;api.blades(hero,6000,160,230,10);assert.equal(JSON.stringify(ops),quiet);reset();
 motionLow=false;draw(5400);assert(!ops.length);
 console.log('Trail motion passed. Four viewport shapes, projection, stride, follower, grass, weather, mounts, contact limit and reduced motion.')
}
vm.runInNewContext(read('horizon.js')+'\n'+read('trail-motion.js')+'\nconst mount=()=>ride, terrain=()=>cell, skyHere=()=>sky;\n('+check.toString()+')()',{
 assert,console,c:{globalAlpha:1},targetTile:null,map:[],S:{x:16,y:23,steps:1,i:0},tx:16,ty:23,oldX:15,oldY:23,buddyX:15,buddyY:23,
 innerWidth:390,innerHeight:844,stepMs:100,clock:0,motionLow:false,dir:3,dirs:[[0,1],[-1,0],[0,-1],[1,0]],cell:'.',sky:'sun',ride:'',
 islandArchitecture:()=>({naturalWidth:140,naturalHeight:96}),
});
