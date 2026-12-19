// node tests/crosswalk.cjs
// Follow a moving traveller using the production camera, route and landing loop.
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
 const nothing=()=>{};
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
 let visits=0;
 const clear=()=>{haltRoute();stopStick();clock=0;spoken=null;over.innerHTML='';hitSigns=[];touchpoints.begin()};
 const tick=()=>{draw(time+=126);guests()};
 function approach(p){
  clear();
  const x=Math.round(p.x);
  const [dx,dy]=[[0,3],[0,4],[-2,3],[2,3],[-3,1],[3,1],[-3,0],[3,0]].find(([dx,dy])=>
   passable(x+dx,p.y+dy)&&route(x+dx,p.y+dy,x,p.y)?.length<=6
  );
  tx=camX=S.x=x+dx;ty=camY=S.y=p.y+dy;buddyX=tx-1.26;buddyY=ty;
  fieldStride.reset();sizeMap();S.safe=200;
  const v=coastlineCamera.view(),row=p.y+.43,u=v?.scale(row)??unit;
  const sx=v?v.X(p.x,row):innerWidth/2+(p.x-camX)*u;
  const sy=v?v.Y(row):innerHeight/2+(row-camY)*u;
  p.opacity=1;
  villages.draw(p,time,sx,sy,u,v);
  const release=touchpoints.capture({clientX:sx,clientY:sy-u*.76,pointerType:'touch'});
  for(let k=0;k<2;k++)guests();
  release();
  assert.equal(spoken,null);
  assert(fieldHands.waitingFor(p),'waiting at '+[S.i,p.obj]);
  assert(path.length&&targetTile&&!onArrival);
  const goal=targetTile.slice(),anchor=p.x;
  guests();assert.equal(anchor,p.x,'wait for the player');
  const distance=Math.hypot(goal[0]-p.x,goal[1]-p.y);
  assert(distance>=.94&&distance<=1.81,'arrive beside the walker');
  return goal
 }
 for(let i=0;i<8;i++){
  travel(i);
  // Exercise conversation routing in a cleared area, not an interrupted
  // challenge. Patrol interception/cancellation has its own battle tests.
  while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
  for(const p of landmarks)if(p.trainer!==undefined)flag('trainer'+p.trainer+'-');
  for(const wide of [false,true]){
   wideView=wide;motionLow=wide;
   for(const p of guests()){
    approach(p);tick();assert(clock);
    haltRoute();tick();assert(!spoken&&!fieldHands.waitingFor(p));
    const goal=approach(p),before=S.steps,n=path.length;
    for(let k=0;k<20&&!spoken;k++)tick();
    assert.equal(spoken?.id,p.obj,'reach selected walker '+[p.obj,i]);
    assert(!clock&&!walkingRoute()&&!fieldHands.waitingFor(p));
    assert.deepEqual([S.x,S.y],goal);assert.equal(S.steps,before+n);
    visits++;
    // Tap the small, painted speech balloon without covering the face.
    clear();p.met=false;p.near=true;p.opacity=1;
    const v=coastlineCamera.view(),u=40,h=u*Math.min(p.w/110,p.h/120)*120;
    villages.draw(p,time,200,400,u,v);
    touchpoints.tap({clientX:200,clientY:400-h-u*.25,pointerType:'touch'});
    assert.equal(spoken?.id,p.obj,'the bubble is an action');
    assert(!walkingRoute());
    // The larger keepsake bubble has a different height and drifts.
    spoken=null;p.met=true;
    S.travellerTalk={[i+'-'+p.obj]:Number(wide)};
    touchpoints.begin();coastlineCamera.view();
    villages.draw(p,time,200,400,u,v);
    touchpoints.tap({clientX:200,clientY:400-h-u*.47,pointerType:'touch'});
    assert.equal(spoken?.id,p.obj,'the illustrated memory is tappable');
    assert(!walkingRoute())
   }
  }
 }
 assert.equal(visits,32);
 console.log('Walked up to 16 travellers in both lenses. Stop, mid-stride cancellation, the final footfall and 64 bubble taps passed.')
}
vm.runInContext('('+check.toString()+')()',context);
