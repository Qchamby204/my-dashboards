// Run with node tests/meadow.cjs. Exercise the real pool, routes and battles
// with disposable saves and a recording canvas.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const index=read("index.html");
const elements={},storage=new Map();
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty(){}},dataset:{},classList:{toggle(){}},
 setAttribute(k,v){this[k]=v},append(){},getContext(){return this},fillRect(){},remove(){},animate(){return {}},querySelector(){return this}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 requestAnimationFrame(){},setTimeout:f=>f(),clearTimeout(){},document:{getElementById:id=>elements[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,script] of index.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
assert(index.includes('meadow.js'));
function simulate(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=()=>{};sizeMap=()=>{};animate=()=>({});popup=()=>{};updateBattle=()=>{};drawNotes=()=>{};Math.random=()=>.61;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 function nearbyList(){const list=[];wildMeadow.populate(list,null,1,1000,1000);return list}
 const ops=[];
 for(const fn of ['save','restore','scale','translate','moveTo','beginPath','ellipse','quadraticCurveTo','fill','stroke','drawImage','lineTo']){
  c[fn]=(...args)=>{
   assert(args.every(n=>typeof n!=='number'||Number.isFinite(n)),fn);
   ops.push([fn,...args])
  }
 }
 for(let i=1;i<=speciesTotal;i++){
  wildArt[i]={id:i,naturalWidth:125,naturalHeight:120};
  fieldSheets.set(i,{id:i,complete:true,naturalWidth:300,naturalHeight:300})
 }
 const local=(p,x,y)=>Math.abs(p.x-x)+Math.abs(p.y-y);
 assert.equal(nearbyList().length,0);
 S.safe=0;assert.equal(nearbyList().length,0,'First rescue protected');
 S.flags.firstWild=true;S.flags.taught=true;
 const count=[];
 for(let i=0;i<8;i++){
  S.crests=i;travel(i);
  assert.equal(nearbyList().length,0,'First steps safe');
  S.safe=0;
  const before=JSON.stringify(S),landmarksBefore=landmarks.slice();
  const list=nearbyList();
  count.push(list.length);assert(list.length>=8);
  assert.deepEqual(landmarks,landmarksBefore);
  for(const p of list){
   assert.equal(terrain(p.x,p.y),'g');
   assert(areas[i].w.includes(p.mon)&&stepPool(p.x,p.y).includes(p.mon));
   assert(!starters.includes(p.mon)&&!mythicArt(p.mon)&&!areas.some(a=>a.rare===p.mon));
   assert(!landmarks.some(a=>local(a,p.x,p.y)<3));
   assert(!list.some(a=>p!==a&&Math.hypot(a.x-p.x,a.y-p.y)<4.88));
  }
  assert.equal(JSON.stringify(S),before,'Looking leaves save and discovery untouched');
  S.quiet=3;assert.equal(nearbyList().length,0);S.quiet=0;
  S.grassSearch={i,id:longLines.find(f=>f.isle===i).first,misses:2};
  assert.equal(nearbyList().length,0);assert.equal(S.grassSearch.misses,2);delete S.grassSearch;
  onArrival='shop';assert.equal(nearbyList().length,0);onArrival=null;
  if(i>0){S.ride='run';assert.equal(nearbyList().length,0);S.ride=''}
  over.firstElementChild={};assert.equal(nearbyList().length,0);over.firstElementChild=null;
 }
 S.crests=0;travel(0);S.safe=0;
 const list=nearbyList().sort((a,b)=>local(a,S.x,S.y)-local(b,S.x,S.y));
 const p=list.find(a=>route(S.x,S.y,a.x,a.y,true)?.length>=2&&passable(a.x,a.y+1)&&passable(a.x,a.y+2));
 assert(p);
 S.x=tx=p.x;S.y=ty=p.y+2;
 prev=1;
 function paintSample(t){
  ops.length=0;
  wildMeadow.populate([],null,1,390,844);
  wildMeadow.draw(p,t,190,270,60);
  assert(ops.filter(a=>a[0]==='drawImage').length===1);
  assert.equal(ops.filter(a=>a[0]==='save').length,ops.filter(a=>a[0]==='restore').length);
  return JSON.stringify(ops)
 }
 const original=JSON.stringify(S);
 motionLow=true;assert.equal(paintSample(10),paintSample(801));
 motionLow=false;assert.notEqual(paintSample(500),paintSample(801));
 assert.equal(JSON.stringify(S),original,'No state changes while drawing');
 const tap=()=>mapTap({clientX:ops.find(op=>op[0]==='translate')[1],clientY:240});
 camX=tx;camY=ty;unit=60;hitSigns=[];guiding=false;
 tap();assert.equal(path.length,1,'one step to meet');
 assert.equal(onArrival,null);
 // Substituting an ordinary route must cancel the tap permanently.
 path=path.slice();assert(!wildMeadow.arrive());path=[];assert(!wildMeadow.arrive());
 tap();assert.equal(path.length,1);
 walk(path.shift());draw(1000);
 assert.equal(mode,'battle');assert.equal(B.title,'Wild encounter');assert(!B.rare);
 assert.equal(opponent().id,p.mon);assert.equal(opponent().lv,areas[0].l);
 assert.equal(S.seen.includes(p.mon),true);assert(!S.caught.includes(p.mon));
 assert.equal(B.resumeWalk,null);
 finish('run');closeUI();S.safe=0;
 assert.equal(mode,'map');assert(!nearbyList().includes(p),'Same patch rests after encounter');
 S.steps+=24;assert(nearbyList().includes(p));
 S.x=tx=p.x;S.y=ty=p.y+1;near=null;nearby();
 assert.equal(near,p);assert($('prompt').innerHTML.includes('Meet '+names[p.mon]));
 // A normal walk can cross the patch without forcing a battle.
 walk(2);draw(1400);assert.equal(mode,'map');assert.equal(near,p);
 onKey({key:'e',target:{matches:()=>false},preventDefault(){}});
 assert.equal(mode,'battle');assert.equal(opponent().id,p.mon);
 finish('run');closeUI();S.safe=0;S.steps+=24;
 S.x=tx=p.x;S.y=ty=p.y+1;near=null;nearby();
 Math.random=()=>.13;walk(2);draw(1900);
 assert.equal(mode,'battle');assert.equal(opponent().id,p.mon);assert(!B.rare);
 finish('run');closeUI();S.safe=0;S.steps+=24;
 S.x=tx=p.x;S.y=ty=p.y+1;near=null;nearby();
 Math.random=()=>.136;walk(2);draw(2400);assert.equal(mode,'map');
 assert.equal(near,p);assert(!wildMeadow.nearest(-1));
 flag('walked');quickGo();assert(onArrival);assert.equal(nearbyList().length,0);
 quickGo();assert.equal(onArrival,null);
 console.log('Visible grass passed on all eight islands ('+count.join(', ')+'). Checked discovery, search, protection, tap, movement, keyboard, ordinary roll, battle, rest and Go.');
}
vm.runInContext('('+simulate+')()',context)
