'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const index=read("index.html");
const elements={},storage=new Map();
const element=()=>({value:'Rowan',style:{setProperty(){}},dataset:{},classList:{toggle(){}},
 setAttribute(k,v){this[k]=v},append(){},getContext(){return this},fillRect(){},remove(){},animate(){return {}},querySelector(){return this}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 requestAnimationFrame(){},setTimeout:f=>f(),clearTimeout(){},document:{getElementById:id=>elements[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,script] of index.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
// Exercise the generated island gardens and both live projections. The
// recorder checks that decorations don't leak canvas state or mutate saves.
function check(){
 const ops=[],stack=[];
 c.globalAlpha=1;
 c.save=()=>stack.push(c.globalAlpha);
 c.restore=()=>{assert(stack.length);c.globalAlpha=stack.pop()};
 c.createRadialGradient=()=>({addColorStop(){}});
 for(const name of ['setTransform','translate','scale','rotate','moveTo','lineTo','quadraticCurveTo','beginPath','ellipse','arc','fill','stroke','fillRect']){
  c[name]=(...args)=>{assert(args.every(Number.isFinite),name);ops.push([name,...args])}
 }
 paint=()=>({});drawNotes=popup=renderMap=()=>{};Math.random=()=>.5;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.firstWild=S.flags.taught=true;S.safe=200;
 S.x=33;S.y=40;flag('meet');showMap();S.crests=8;
 function frame(t,patch=trees){
  const v=coastlineCamera.view(),u=unit;
  const X=v?.X||(x=>195+(x-tx)*u),Y=v?.Y||(y=>422+(y-ty)*u);
  ops.length=0;
  fieldNature.begin(t,X,Y,u,v);
  const water=ops.length;
  for(const p of patch){
   const row=p.y+.43,r=v?v.scale(row):u;
   fieldNature.plant(p,t,X(p.x,row),Y(row),r*p.w,r*p.h,r)
  }
  const ground=ops.length-water;
  fieldNature.finish(t,X,Y,u,v,buddyX);
  assert.equal(c.globalAlpha,1);assert.equal(stack.length,0);
  return {water,ground,air:ops.length-water-ground}
 }
 for(let i=0;i<8;i++){
  travel(i);S.x=south();S.y=42;showMap();motionLow=false;
  const saved=JSON.stringify(S);
  for(const wide of [true,false]){
   wideView=wide;sizeMap();
   const before=Math.random;Math.random=()=>assert.fail('decorations changed encounter RNG');
   const idle=frame(300);
   assert(idle.ground>0,'island '+i);assert(!idle.air&&!idle.water);
   assert.deepEqual(frame(700),idle);
   Math.random=before;
   assert.equal(JSON.stringify(S),saved)
  }
  // walk() commits a cell before its sprite has moved at all.
  const flower=Object.freeze({x:tx+3,y:ty,h:.8,w:1,obj:9,dressing:'flowers'});
  map=map.slice();trees=[flower];
  assert(frame(710).ground);
  oldX=tx;oldY=ty;S.x++;S.steps++;
  const first=frame(720);
  assert(!first.ground&&first.air);
  const perch=ops.find(op=>op[0]==='translate');
  assert(frame(1410).air);
  assert(ops.find(op=>op[0]==='translate')[2]<perch[2]);
  assert(!frame(3300).air&&frame(3390).ground);
  motionLow=true;frame(0);assert.equal(ops.length,0);
  motionLow=false
 }
 // A shower aimed at a street edge stays there after the next turn.
 map=map.map(row=>row.slice());map[S.y][S.x]=':';
 trees=[{x:tx+2,y:ty,h:3,w:2.2,obj:4}];
 frame(4000);S.steps++;frame(4020);
 assert(frame(4430).air);
 const petals=ops.filter(op=>op[0]==='ellipse');assert(petals.length);
 S.x--;frame(4430);S.x++;
 assert.deepEqual(ops.filter(op=>op[0]==='ellipse'),petals,'A change in direction moved an airborne petal');
 assert(!frame(6000).air);
 trees=[];map=map.map(row=>row.slice());
 for(const [x,y] of dirs)for(const n of [1,2])map[S.y+y*n][S.x+x*n]='.';
 map[S.y][S.x]='.';map[S.y][S.x+1]='~';
 frame(6100);S.steps++;assert(!frame(6200).water);
 map[S.y][S.x+2]='~';S.steps++;frame(6400);assert(frame(6820).water);
 assert.equal(ops.filter(op=>op[0]==='arc').length,2);
 assert.equal(ops.filter(op=>op[0]==='rotate').length,3);
 map=map.slice();assert(!frame(6890).water);
 console.log('Field life passed across all eight islands, both lenses, approach, return, canopy, shoreline and reduced motion.')
}
vm.runInContext('('+check.toString()+')()',context)
