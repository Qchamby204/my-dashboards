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
// Tap the illustrated tent, fire, and visitor using the live hit registry.
function check(){
 const stack=[],ops=[],aim=[];
 c.globalAlpha=1;c.save=()=>stack.push(c.globalAlpha);
 c.restore=()=>{assert(stack.length);c.globalAlpha=stack.pop()};
 c.createRadialGradient=c.createLinearGradient=()=>({addColorStop(){}});
 c.measureText=s=>({width:s.length*8});
 for(const name of ['setTransform','translate','scale','rotate','moveTo','lineTo','quadraticCurveTo','beginPath','closePath','ellipse','arc','roundRect','fill','stroke','fillRect','drawImage','fillText']){
  c[name]=(...args)=>{
   assert(args.every(n=>typeof n!=='number'||Number.isFinite(n)),name);
   ops.push([name,...args])
  }
 }
 paint=()=>({});drawNotes=popup=renderMap=()=>{};Math.random=()=>.4;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.firstWild=S.flags.taught=true;S.safe=200;S.crests=8;
 go=(id,direct)=>aim.push([id,direct]);
 const raw=islandDrawing;
 islandDrawing=(k,dir)=>dir==='people-map'?{actor:Number(k),naturalWidth:240,naturalHeight:315}:{id:k,naturalWidth:324,naturalHeight:302};
 for(const [id] of camps)folk[id]={actor:id,naturalWidth:203,naturalHeight:240};
 let checks=0;
 for(let i=0;i<8;i++){
  travel(i);showMap();
  const p=thingsMap.get('camp'),actor=camps[i][0];
  assert(p&&active(p));assert(firelight.tag(p).label.includes(castNames[actor]));
  S.x=camX=tx=p.x;S.y=camY=ty=p.y+3;buddyY=ty;buddyX=tx-1.3;
  clock=0;path=[];hitSigns=[];
  const before=bestTrail(p);
  assert(before?.length);
  for(const wide of [false,true]){
   wideView=wide;sizeMap();
   function frame(t,tap=false){
    touchpoints.begin();const v=coastlineCamera.view(),row=p.y+.43;
    const x=v?v.X(p.x,row):innerWidth/2,y=v?v.Y(row):innerHeight/2+(row-camY)*unit;
    const u=v?v.scale(row):unit;
    const preset=JSON.stringify(S);ops.length=0;
    c.globalAlpha=.99;
    assert(firelight.draw(p,t,x,y,u,buddyX));
    assert.equal(c.globalAlpha,.99);assert.equal(stack.length,0);
    assert(ops.some(o=>o[0]==='drawImage'&&(o[1].actor===actor||o[1].id===actor+'-front')));
    assert(ops.some(o=>o[0]==='drawImage'&&o[1].id==='camp'));
    if(u>26)assert(ops.some(o=>o[0]==='drawImage'&&o[1].id===i+1));
    assert.equal(preset,JSON.stringify(S));
    if(tap){
     const spots=[[-1.06,-1.3],[.28,-2.17],[.52,-.94],[.4,-2.94]];
     if(has('fire'))spots.push([1.42,-.86]);
     for(const [dx,dy] of spots){
      const e={clientX:x+dx*u,clientY:y+dy*u,pointerType:'touch'};
      touchpoints.capture(e)();assert.deepEqual(aim.pop(),['camp',true]);checks++
     }
    }
    return JSON.stringify(ops)
   }
   const versions=new Set();
   for(const choice of [-1,0,1]){
    if(choice<0)delete S.flags['fire'+i];
    else{flag('fire');chapterState().fire=choice}
    motionLow=false;assert.notEqual(frame(135,true),frame(900));
    motionLow=true;const still=frame(135,true);
    assert.equal(still,frame(900));versions.add(still)
   }
   assert.equal(versions.size,3);
   islandDrawing=()=>null;assert(!firelight.draw(p,0,200,300,36,buddyX));
   islandDrawing=(k,dir)=>dir==='people-map'?{actor:Number(k),naturalWidth:240,naturalHeight:315}:{id:k,naturalWidth:324,naturalHeight:302}
  }
  assert.deepEqual(before,bestTrail(p));assert.equal(thingsMap.get('camp'),p)
 }
 islandDrawing=raw;
 console.log('Campfire passed all 8 islands, both lenses, 16 keepsakes, host art, route continuity, motion preferences and '+checks+' taps.')
}
vm.runInContext('('+check.toString()+')()',context);
