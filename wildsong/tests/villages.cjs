// node tests/villages.cjs
// Simulate both walking lanes with live island geometry and target picking.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),nodes={},storage=new Map(),noop=()=>{};
const gradient=()=>({addColorStop:noop});
const alpha=[];
const graphics=new Proxy({globalAlpha:1,save(){alpha.push(this.globalAlpha)},restore(){this.globalAlpha=alpha.pop()},createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:s=>({width:s.length*7})},{get:(o,k)=>o[k]??noop});
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty:noop},dataset:{},classList:{toggle:noop},
 setAttribute(k,v){this[k]=v},append:noop,getContext:()=>graphics,remove:noop,animate:()=>({}),querySelector(){return this}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 requestAnimationFrame:noop,setTimeout:f=>f(),clearTimeout:noop,document:{getElementById:id=>nodes[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,script] of html.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
function check(){
 const frame=renderMap,nothing=()=>{};
 paint=()=>({});renderMap=drawNotes=popup=islandLandscape.draw=nothing;
 districtLife=fieldLife=witnessTrail=regionalLight=eveningMist=coastAtmosphere=threadOnRoof=havenSky=coralSky=emberSky=fernLight=voltLight=coastBearing=nothing;
 const im={naturalWidth:110,naturalHeight:120};
 for(let i=0;i<100;i++)folk[i]=objs[i]=im;
 for(let i=1;i<=speciesTotal;i++)wildArt[i]=im;
 islandArchitecture=coastalSprite=()=>im;
 fieldCel=()=>false;
 motionLow=true;Math.random=()=>.61;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.firstWild=S.flags.taught=true;S.crests=8;
 let time=0,spoken=null;
 talk=(who,id,line)=>{spoken={who,id,line}};
 const guests=()=>villages.walkers(time+=60,tx-1.26).filter(p=>p.local);
 let old;
 for(let i=0;i<8;i++){
  travel(i);
  if(old){
   spoken=null;villages.greet(old);assert.equal(spoken,null,'stale tap after sailing')
  }
  const saved=JSON.stringify(S);
  const team=guests();old=team[0];
  assert.equal(team.length,2);
  assert.equal(new Set(team.map(p=>p.obj)).size,2);
  const start=team.map(p=>p.x);
  for(let n=0;n<30;n++)guests();
  assert.deepEqual(team.map(p=>p.x),start,'reduced motion');
  motionLow=false;
  ty=30;
  for(const p of team){
   assert(!thingsMap.has(p.id));
   assert(!landmarks.some(b=>b.who&&b.obj===p.obj),'actor already on duty');
   const gap=x=>Math.abs(x-lim(x,p.lo,p.hi));
   assert(!trees.some(b=>b.obj!==8&&b.obj!==9&&b.y>=p.y&&b.y-p.y<b.h&&gap(b.x)<b.w*.5+.62),
    'foreground scenery blocks the walk');
   for(let x=Math.round(p.lo);x<=Math.round(p.hi);x++){
    assert.equal(terrain(x,p.y),':','keeps to the road');
    assert(passable(x,p.y),'no obstacle at '+[i,x,p.y]);
    assert(landmarks.every(b=>Math.hypot(x-b.x,p.y-b.y)>=1.35),'keeps away from quests')
   }
  }
  const samples=team.map(()=>new Set());
  for(let n=0;n<540;n++){
   guests().forEach((p,j)=>{
    assert(p.x>=p.lo&&p.x<=p.hi);
    samples[j].add(p.x.toFixed(1))
   })
  }
  assert(samples.every(s=>s.size>=12),'walkers should actually cover the lane');
  for(const p of team){
   ty=p.y;tx=p.x+1.65;buddyY=ty+3;
   const rest=p.x;
   for(let n=0;n<10;n++)guests();
   assert.equal(p.x,rest);assert.equal(p.face,1);
   tx=p.x-1.65;guests();assert.equal(p.face,-1);
   tx=p.x;guests();assert(p.opacity<.4,'yield to player');
   tx=p.x-1.9;buddyY=ty;buddyX=tx-1.26;clock=0;
   let firstLine;
   for(const wide of [false,true]){
    wideView=wide;sizeMap();hitSigns=[];camX=tx;camY=ty;
    const marks=[],register=touchpoints.mark;
    touchpoints.mark=(o,x,y,w,h)=>{if(o===p)marks.push({x,y,w,h});register(o,x,y,w,h)};
    frame(time+=60);touchpoints.mark=register;
    assert.equal(marks.length,1,'visible citizen, island '+i);
    const {x,y,w,h}=marks[0];
    assert(w>18&&h>30,'phone size');
    const e={clientX:x,clientY:y-h*.51,pointerType:'touch'};
    const say=touchpoints.capture(e);
    spoken=null;over.innerHTML='open';say();assert.equal(spoken,null);
    over.innerHTML='';say();assert.equal(spoken.id,p.obj);
    assert.equal(spoken.who,castNames[p.obj]);
    assert(spoken.line.includes(names[p.road?weatherVisitor():sideJobs[i][2]]));
    if(wide)assert.notEqual(firstLine,spoken.line,'a second greeting offers another clue');
    firstLine=spoken.line;
    spoken=null;
    touchpoints.tap({...e,clientX:x+.47*w});
    assert.equal(spoken,null,'clear space beside the character is ground');
    path=[];onArrival=targetTile=null;
   }
  }
  assert.equal(JSON.stringify(S),saved,'no progression or save changes');
  motionLow=true
 }
 S.area='rail';assert.equal(guests().length,0);
 console.log('Village walks passed on eight coasts, two lenses, paused motion, route clearance and direct taps.')
}
vm.runInContext('('+check.toString()+')()',context);
