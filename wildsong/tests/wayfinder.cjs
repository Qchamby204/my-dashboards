// Run with node tests/wayfinder.cjs. Exercise the real route and HUD state
// together, replacing only the canvas and browser storage.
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
function checkTrail(){
 const record=[];
 let depth=0;
 for(const name of ['setTransform','translate','rotate','beginPath','moveTo','quadraticCurveTo','lineTo','closePath','ellipse','arc','rect','stroke','fill','clip','setLineDash','save','restore']){
  c[name]=(...args)=>{
   if(name==='save')depth++;
   if(name==='restore')depth--;
   assert(args.every(v=>typeof v!=='number'||Number.isFinite(v)),name);
   record.push([name,...args])
  }
 }
 paint=()=>({});drawNotes=popup=()=>{};Math.random=()=>.5;
 renderMap=t=>{
  record.length=0;camX=tx;camY=ty;
  const v=coastlineCamera.view();
  const shown=wayfinder.draw(motionLow?0:t,v?.X||(x=>Math.round(innerWidth*.5+(x-camX)*unit)),v?.Y||(y=>Math.round(innerHeight*.5+(y-camY)*unit)),unit,v,walkingTarget());
  assert.equal(depth,0);assert.equal(shown,!!record.length);
  return shown
 };
 const marker=()=>{
  const k=record.findIndex(call=>call[0]==='arc');
  assert(k>0);
  const [,x,y]=record.slice(0,k).findLast(call=>call[0]==='translate');
  assert(x>=22&&x<=innerWidth-22&&y>=(coastlineCamera.active?.edge||0)+22&&y<=innerHeight-22);
  return {clientX:x,clientY:y}
 };
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.firstWild=S.flags.taught=true;S.safe=200;
 // First outing from Nell's side of Bell Square.
 S.x=33;S.y=40;flag('meet');showMap();
 assert(firstWalk());assert.equal(taskId(),'site');assert(!renderMap(400));
 quickGo();assert(guiding);assert(path.length);haltRoute();assert(renderMap(500));
 // A fresh press stops the original route before the finger is lifted.
 // Preserve the painted prefix and exclude the stride already underway.
 go('site',true);assert(path.length>6);draw(504);assert(clock);
 assert(renderMap(510));const firstRoute=path.slice(),bead=marker();
 const release=touchpoints.capture({...bead,pointerType:'touch'});
 haltRoute();draw(680);assert(!clock&&!path.length);release();
 assert(path.length>0&&path.length<firstRoute.length);assert(!onArrival);
 assert.deepEqual(path,firstRoute.slice(0,path.length));
 const end=path.reduce(([x,y],d)=>[x+dirs[d][0],y+dirs[d][1]],[S.x,S.y]);
 assert.deepEqual(targetTile,end);
 haltRoute();S.x=33;S.y=40;S.steps=0;showMap();assert(renderMap(700));
 // Trees stay behind the route, moving faces stay in front of it.
 const v=coastlineCamera.active;
 const face={x:v.X(tx,ty+.2),y:v.Y(ty+.2)+23.2,w:50,h:40};
 function clips(p){
  record.length=0;v.hit=[{...face,p}];
  wayfinder.draw(500,v.X,v.Y,unit,v,walkingTarget());
  return record.filter(op=>op[0]==='clip').length
 }
 assert.equal(clips({id:'shop'}),1);
 assert.equal(clips({mon:4}),2);
 assert.equal(clips({who:true}),2);
 assert(renderMap(500));
 const label=marker();
 hitSigns.push({left:label.clientX-10,top:label.clientY-10,w:40,h:20,p:thingsMap.get('shop')});
 mapTap(label);assert.equal(onArrival,'shop');quickGo();hitSigns=[];
 assert(renderMap(500));const old=marker();
 // The edge marker can project onto almost the same pixels in both
 // lenses. Reject an old press, but allow a fresh tap on the new marker.
 const priorPress=wayfinder.capture(old,false);
 assert(priorPress);
 changeLens();assert(!priorPress());assert(!path.length);
 assert(wayfinder.tap(marker(),false));haltRoute();changeLens();
 const route=bestTrail(walkingTarget());
 const projected=coastlineCamera.active;
 const oldCheckIn=checkIn;let greeted=false;checkIn=()=>{greeted=true};
 const companion={clientX:projected.X(buddyX,buddyY),clientY:projected.Y(buddyY)};
 projected.mark({buddy:true},companion.clientX,companion.clientY,35,48);
 mapTap(companion);assert(greeted);assert(!path.length);checkIn=oldCheckIn;
 const door={clientX:old.clientX+20,clientY:old.clientY};
 projected.mark(thingsMap.get('shop'),door.clientX,door.clientY,46,80);
 mapTap(door);assert.equal(onArrival,'shop');quickGo();renderMap(500);
 const atTurn={clientX:projected.X(S.x-2,S.y+.2),clientY:projected.Y(S.y+.2)};
 assert(wayfinder.tap(atTurn,false));assert.deepEqual(path,route.slice(0,2));
 assert.deepEqual(targetTile,[S.x-2,S.y]);haltRoute();
 renderMap(500);mapTap(marker());assert.deepEqual(path,route.slice(0,path.length));assert(path.length>2&&path.length<route.length);
 let t=1000;
 function finishWalk(){
  for(let i=0;i<100&&(path.length||clock);i++)draw(t+=180);
  assert.equal(clock,0);assert(!path.length);assert(!onArrival)
 }
 const length=path.length;finishWalk();
 assert.equal(S.steps,length);assert.deepEqual(bestTrail(walkingTarget()),route.slice(length));
 assert(firstWalk());assert(renderMap(t));guidePath();assert(!renderMap(t));
 S.crests=8;
 for(let island=0;island<8;island++){
  travel(island);
  // New coast arrivals can now open mandatory dialogue. Finish it before
  // checking ordinary movement and stop/retarget behavior.
  while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
  for(const p of landmarks)if(p.trainer!==undefined)flag('trainer'+p.trainer+'-');
  assert(!renderMap(t));
  quickGo();assert(onArrival);assert(path.length);
  for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]]){
   innerWidth=w;innerHeight=h;
   for(const wide of [false,true]){
    wideView=wide;sizeMap();motionLow=false;assert(renderMap(t));marker();
    const moving=JSON.stringify(record);renderMap(t+121);assert.notEqual(JSON.stringify(record),moving);
    motionLow=true;renderMap(t);const still=JSON.stringify(record);
    renderMap(t+121);assert.equal(JSON.stringify(record),still)
   }
  }
  const before=S.steps;
  draw(t+=180);assert(clock);assert.equal(S.steps,before+1);
  quickGo();assert(!onArrival);assert(!path.length);assert(!renderMap(t));
  finishWalk();assert.equal(S.steps,before+1);assert(!renderMap(t));
  go('shop',true);assert.equal(onArrival,'shop');assert(renderMap(t));
  go('heal',true);assert.equal(onArrival,'heal');assert.deepEqual(path,bestTrail(walkingTarget()));
  quickGo();assert(!renderMap(t))
 }
 console.log('Wayfinding passed. Bell arch taps, walked prefix, sign priority, two lenses, four layouts, motion, switching and stopping on eight islands.')
}
vm.runInContext('('+checkTrail.toString()+')()',context)
