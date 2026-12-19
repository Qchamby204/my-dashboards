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
// Real coast maps and labels. Record vector commands and the wildlife cel
// requests, leaving out only canvas rasterization and browser storage.
function check(){
 const stack=[],ops=[],aim=[];
 c.globalAlpha=1;c.save=()=>stack.push(c.globalAlpha);
 c.restore=()=>{assert(stack.length);c.globalAlpha=stack.pop()};
 c.createLinearGradient=()=>({addColorStop(){}});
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
 S.x=33;S.y=40;flag('meet');showMap();
 S.harbourTales={};go=(id,tap)=>aim.push([id,tap]);
 for(const [,,id] of sideJobs)wildArt[id]={id,naturalWidth:120,naturalHeight:140};
 fieldCel=(id,t,x,y,w,h)=>{
  if(!t||motionLow)return false;
  ops.push(['cel',id,x,y,w,h]);return true
 };
 for(let i=0;i<8;i++){
  travel(i);showMap();
  const p=thingsMap.get('villager'),id=sideJobs[i][2];
  const position=([x,y])=>{
   p.x=x;p.y=y;tx=S.x=x;ty=S.y=y+2;buddyX=x-1.3;buddyY=ty;
   sizeMap();clock=0;path=[]
  };
  const scene=t=>{
   const v=coastlineCamera.view(),row=p.y+.43;
   const x=v?v.X(p.x,row):innerWidth*.5,y=v?v.Y(row):innerHeight*.5-1.57*unit;
   const saved=JSON.stringify(S);
   ops.length=0;harbourLife.resident(p,t,x,y,v?v.scale(row):unit,buddyX);
   assert.equal(c.globalAlpha,1);assert(!stack.length);
   assert(ops.some(op=>op[0]==='cel'&&op[1]===id||op[0]==='drawImage'&&op[1].id===id));
   assert.equal(JSON.stringify(S),saved);
   return JSON.stringify(ops)
  };
  for(const wide of [false,true]){
   wideView=wide;position(p.stops[0]);motionLow=false;
   delete S.harbourTales[i];delete S.flags['job'+i];delete S.flags['villager'+i];
   const signs=new Set();
   for(const state of ['start','job','villager']){
    if(state!=='start')flag(state);
    hitSigns=[];
    const tag=harbourLife.tag(p,null);
    drawFieldLabels([[tag,195,270]],null,320,unit);
    assert.equal(hitSigns.length,1);
    const b=hitSigns[0];ops.length=0;harbourLife.badge(320,null);
    assert(!stack.length&&ops.length);signs.add(JSON.stringify(ops));
    const [,clientX,clientY]=ops.find(op=>op[0]==='translate');
    assert.equal(fieldLabelAt({clientX,clientY}),b);
    touchpoints.capture({clientX,clientY,pointerType:'touch'})();
    assert.deepEqual(aim.pop(),['villager',true])
   }
   assert.equal(signs.size,3);
   const choices=new Set();
   for(const gift of [0,1]){
    S.harbourTales[i]={gift};
    assert.equal(harbourLife.tag(p,null),p);
    ops.length=0;harbourLife.badge(720,null);assert(!ops.length);
    for(const at of p.stops){
     position(at);
     motionLow=false;assert.notEqual(scene(120),scene(1120));
     motionLow=true;assert.equal(scene(120),scene(1120))
    }
    choices.add(scene(800));
    for(const side of [-1,1]){
     harbourLife.reveal();ty=p.y;tx=p.x+side;ops.length=0;
     harbourLife.resident(p,800,200,270,55,buddyX);
     const x=ops.find(op=>op[0]==='translate')[1];
     assert((x-200)*side<0,'New gift should appear clear of the player');
     tx=p.x-side;ops.length=0;harbourLife.resident(p,820,200,270,55,buddyX);
     assert.equal(ops.find(op=>op[0]==='translate')[1],x,'A passing player cannot move the gift')
    }
   }
   assert.equal(choices.size,2)
  }
 }
 console.log('Harbour life passed. All 16 gifts, five daily stops, both lenses, reduced motion and tappable quest seals.')
}
vm.runInContext('('+check.toString()+')()',context)
