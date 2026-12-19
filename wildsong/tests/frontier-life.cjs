'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const elements={},storage=new Map();
const canvasMethods={save(){},restore(){},translate(){},rotate(){},scale(){},beginPath(){},ellipse(){},fill(){},stroke(){},moveTo(){},lineTo(){},closePath(){},quadraticCurveTo(){},fillText(){},createLinearGradient(){return {addColorStop(){}}}};
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty(){}},dataset:{},classList:{toggle(){}},
 setAttribute(k,v){this[k]=v},append(){},getContext(){return Object.assign(this,canvasMethods)},fillRect(){},remove(){},animate(){return {}},querySelector(){return this}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 setTimeout:f=>f(),clearTimeout(){},document:{getElementById:id=>elements[id]??=element(),createElement:element,querySelectorAll:()=>[]},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,script] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
function test(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=popup=()=>{};updateBattle=()=>{};
 let seed=42;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 function pass(){while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);while(evolutionNext)evolutionNext();if(review)resolveOffer(false,true)}
 function approach(p){let d=dirs.find(([x,y])=>passable(p.x+x,p.y+y));assert(d);S.x=tx=p.x+d[0];S.y=ty=p.y+d[1];clock=0;closeUI()}
 choice=4;newAdventure();pass();S.flags.firstWild=S.flags.taught=true;S.crests=8;

 let found=0,rooms=0;
 for(let i=0;i<8;i++){
  S.crests=i;travel(i);S.ride='';S.intro=false;showMap();
  const original=JSON.stringify(map),post=thingsMap.get('lodgeWayfarer'),patrols=landmarks.filter(p=>p.roaming);
  console.log(areas[i].n,post?.x,post?.y,'roaming',patrols.length);
  assert(post&&bestTrail(post),'lodge must be accessible on initial bank');
  const sites=[0,1].map(j=>thingsMap.get('wayhouseSurvey'+j));
  assert(sites.every(p=>p&&bestTrail(p)),areas[i].n+' both survey locations must be reachable');
  assert(sites.every(p=>!active(p)),'unaccepted survey stays hidden');
  assert(!frontierLife.record(0));assert(!frontierLife.file());
  assert.equal(patrols.length,4,areas[i].n+' patrol count');
  assert.equal(new Set(patrols.map(p=>p.id)).size,4);
  for(const p of patrols){
   for(const cell of p.patrolCells)assert.equal(terrain(cell.x,cell.y),':');
   assert(bestTrail(p));assert(roadPatrol.data(p.trainer).ids.every(id=>id>0&&id<=speciesTotal));
   // Move at least one cell while the player is outside detection range;
   // a targeted trainer should remain at the same position.
   const dx=p.x-S.x,dy=p.y-S.y;
   const tgt=p.patrolCells[1];S.x=p.x+(dx<0?9:-9);S.y=p.y;S.steps=8-(p.trainer%8);
   const old=[p.x,p.y];frontierLife.advance(100);
   assert.notDeepEqual([p.x,p.y],old);
   assert(p.patrolCells.some(cell=>cell.x===p.x&&cell.y===p.y));
   const pose=frontierLife.pose(p,250);assert(Number.isFinite(pose.x)&&Number.isFinite(pose.y));
   onArrival=p.id;const locked=[p.x,p.y];frontierLife.advance(400);assert.deepEqual([p.x,p.y],locked);onArrival=null;
   // Sightline at current post, first battle and trainer persistence.
   const [a,b]=dirs[p.facing];const x=p.x+a,y=p.y+b;
   if(roadPatrol.sight(p,x,y))found++;
  }
  approach(post);assert(enclaves.enter(2));assert(over.innerHTML.includes(frontierLife.title()));
  assert.equal(enclaves.snapshot().kind,'dispatch');
  if(i===0){
   const oldTimer=setTimeout,queue=[];setTimeout=f=>queue.push(f);
   const destination=enclaves.snapshot().switches[0];
   assert(enclaves.tap(destination));assert(enclaves.snapshot().busy);
   const current=enclaves.snapshot().pos;assert(enclaves.tap(current));
   while(queue.length)queue.shift()();
   assert.equal(enclaves.snapshot().pos,current);assert.equal(enclaves.snapshot().selected,-1);
   setTimeout=oldTimer;
  }
  const wrong=(frontierLife.answers[i]+1)%3,answer=frontierLife.answers[i],st=enclaves.snapshot().switches;
  assert(enclaves.tap(st[wrong]));assert(enclaves.tap(st[3]));assert(!frontierLife.completed());
  const before=[S.coins,S.items.tonic,S.items.prism];assert(enclaves.tap(st[answer]));assert(enclaves.tap(st[3]));
  assert(frontierLife.completed());assert.deepEqual([S.coins,S.items.tonic,S.items.prism],[before[0]+45+i*15,before[1]+1,before[2]+1]);
  assert(enclaves.tap(st[3]));assert.deepEqual([S.coins,S.items.tonic,S.items.prism],[before[0]+45+i*15,before[1]+1,before[2]+1]);
  enclaves.leave();assert.equal(JSON.stringify(map),original);
  assert(active(sites[0])&&!active(sites[1]));
  approach(sites[1]);assert(!frontierLife.inspect(1));assert(!frontierLife.record(1));
  approach(sites[0]);assert(frontierLife.inspect(0));assert(frontierLife.record(0));assert(!frontierLife.record(0));closeUI();
  assert(!active(sites[0])&&active(sites[1]));assert.equal(frontierLife.progress(),1);
  save();S=loadGame();resume();closeUI();assert.equal(frontierLife.progress(),1);
  const next=thingsMap.get('wayhouseSurvey1');approach(next);assert(frontierLife.inspect(1));assert(frontierLife.record(1));closeUI();
  assert.equal(frontierLife.progress(),2);assert(!frontierLife.file(),'cannot file from the field');
  const lodge=thingsMap.get('lodgeWayfarer');approach(lodge);assert(enclaves.enter(2));
  const reward=[S.coins,S.items.prism];assert(enclaves.tap(st[3]));
  assert(frontierLife.filed());assert.deepEqual([S.coins,S.items.prism],[reward[0]+90+20*i,reward[1]+2]);
  assert(enclaves.tap(st[3]));assert.deepEqual([S.coins,S.items.prism],[reward[0]+90+20*i,reward[1]+2]);
  enclaves.leave();
  save();S=loadGame();resume();closeUI();assert(frontierLife.completed()&&frontierLife.filed());rooms++;
 }
 assert.equal(rooms,8);assert.equal(frontierLife.total(),8);assert(found>=30);
 // Real roaming trainer challenge and battle save/reload, with only
 // visual battle rendering replaced in the VM test harness.
 const challenger=landmarks.find(p=>p.roaming);assert(challenger);
 const d=dirs[challenger.facing];S.x=challenger.x+d[0];S.y=challenger.y+d[1];
 S.intro=false;closeUI();motionLow=true;
 showBattle=()=>{playMode('battle');B=S.battle;busy=false};
 duelStageArt.enter=()=>{};battleSfx.settle=()=>{};drawNotes=()=>{};
 assert(roadPatrol.intercept());pass();assert.equal(B.kind,'road');
 assert.equal(chapterState().challenger,challenger.trainer);
 save();S=loadGame();resume();assert.equal(B.kind,'road');
 finish('win');pass();assert(has('trainer'+challenger.trainer+'-'));closeUI();
 assert.equal(roadPatrol.count(),1);
 assert.equal(roadPatrol.COUNT,26);
 console.log('PASS: 32 new roaming patrols, eight wayhouses, 16 ordered field objectives, route retargeting, access in early game, one-time rewards, save reload, unmodified collision.');

}
vm.runInContext('('+test.toString()+')()',context)

