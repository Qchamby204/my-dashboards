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
 let found=0,restored=0,claimed=0;
 for(let i=0;i<8;i++){
  travel(i);S.ride='';S.intro=false;showMap();
  const posts=landmarks.filter(p=>p.rangerSite!==undefined),mapBefore=JSON.stringify(map),positions=posts.map(p=>[p.id,p.x,p.y]);
  assert.equal(posts.length,3,areas[i].n+' sites');
  assert.equal(new Set(posts.map(p=>p.id)).size,3);
  console.log(areas[i].n,posts.map(p=>p.label+':'+p.x+','+p.y).join(' | '));
  for(const p of posts){
   assert.equal(terrain(p.x,p.y),'.');
   assert(bestTrail(p),'reachable from start '+p.label);
   assert(!landmarks.some(q=>q.roadWatch&&roadPatrol.sight(q,p.x,p.y)),'safe verge '+p.label);
   found++;
  }
  assert.equal(rangerExpeditions.count(),0);
  rangerExpeditions.choose(0,rangerExpeditions.missions[i][3][0][4]);assert.equal(rangerExpeditions.count(),0);
  for(const p of posts){
   approach(p);motionLow=false;quick=false;
   const before=JSON.stringify(S);
   rangerExpeditions.drawSite(p,1212,100,100,32,null);rangerExpeditions.animals(1234);
   assert.equal(JSON.stringify(S),before,'render is read-only');
   interact(p.id);assert(over.innerHTML.includes(p.label));
   const d=rangerExpeditions.missions[i][3][p.rangerSite],bond=lead().bond||0;
   rangerExpeditions.choose(p.rangerSite,1-d[4]);assert(!rangerExpeditions.done(p.rangerSite));
   assert(over.innerHTML.includes('Take another look'));
   rangerExpeditions.choose(p.rangerSite,d[4]);assert(rangerExpeditions.done(p.rangerSite));
   assert(S.seen.includes(d[1]));assert.equal(lead().bond,Math.min(75,bond+1));
   let saved=JSON.stringify(S);rangerExpeditions.choose(p.rangerSite,d[4]);assert.equal(JSON.stringify(S),saved);
   closeUI();restored++;
  }
  assert.equal(rangerExpeditions.count(),3);
  rangerExpeditions.claim();assert(!rangerExpeditions.claimed(),'no remote claim');
  const hub=thingsMap.get('islandLife0')||thingsMap.get('heal');approach(hub);
  const coins=S.coins,tonic=S.items.tonic,prism=S.items.prism;
  rangerExpeditions.claim();assert(rangerExpeditions.claimed());
  assert.equal(S.coins,coins+85+20*i);assert.equal(S.items.tonic,tonic+2);assert.equal(S.items.prism,prism+1);
  const after=JSON.stringify(S);rangerExpeditions.claim();assert.equal(JSON.stringify(S),after,'no repeated reward');
  closeUI();claimed++;
  assert.equal(JSON.stringify(map),mapBefore,'no terrain changes');
  save();S=loadGame();resume();closeUI();assert.equal(rangerExpeditions.count(),3);assert(rangerExpeditions.claimed());
  assert.deepEqual(landmarks.filter(p=>p.rangerSite!==undefined).map(p=>[p.id,p.x,p.y]),positions,'stable after reload');
  rangerExpeditions.open();assert(over.innerHTML.includes('Assignment completed'));closeUI();
 }
 assert.equal(found,24);assert.equal(restored,24);assert.equal(claimed,8);assert.equal(rangerExpeditions.total(),8);
 // Exercise the bonus encounter on the final island. Battle is real;
 // render only the result stub, as in the game's existing test suite.
 approach(thingsMap.get('rangerSite2'));const start=startBattle;
 let called=null;startBattle=(...args)=>{called=args};rangerExpeditions.encounter();
 assert(called);assert.equal(called[0],'wild');assert.equal(called[1][0],rangerExpeditions.missions[7][2]);assert.equal(called[6].rangerBonus,8);
 startBattle=start;
 // Real battle state and save/resume, with display-only helpers stubbed.
 showBattle=()=>{playMode('battle');B=S.battle;busy=false};
 duelStageArt.enter=()=>{};battleSfx.settle=()=>{};drawNotes=()=>{};
 rangerExpeditions.encounter();assert.equal(B.rangerBonus,8);assert.equal(B.kind,'wild');
 save();S=loadGame();resume();assert.equal(B.rangerBonus,8);
 finish('win');assert(has('rangerBonus-'));closeUI();
 approach(thingsMap.get('rangerSite2'));rangerExpeditions.encounter();assert(!S.battle,'completed bonus cannot be repeated');
 console.log('PASS: all 24 locations, 24 restoration choices, 8 reward claims, save/reload, encounter launch, unchanged collision and render state');
}
vm.runInContext('('+test.toString()+')()',context)
