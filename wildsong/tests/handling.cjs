// Feed the actual map its pointer and keyboard events with a disposable save.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const nodes={},files=new Map(),delays=new Map();
let id=0;
function element(){
 const events={};
 return {firstChild:{style:{}},innerHTML:'',value:'Rowan',dataset:{},style:{setProperty(){}},classList:{toggle(){}},
  getBoundingClientRect:()=>({left:20,top:620,width:132,height:132}),
  getContext(){return this},setTransform(){},fillRect(){},animate(){return{}},append(){},remove(){},matches(){return false},
  setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
  setPointerCapture(i){this.captured=i},hasPointerCapture(i){return i===this.captured},releasePointerCapture(){delete this.captured},
  addEventListener(k,f){events[k]=f},emit(k,v){events[k](v)}}
}
const context=vm.createContext({console,assert,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 requestAnimationFrame(){},setTimeout:f=>f(),clearTimeout(){},document:{addEventListener(){},getElementById:k=>nodes[k]??=element(),createElement:element},
 armTimer(fn,ms){delays.set(++id,{fn,ms});return id},cancelTimer:n=>delays.delete(n),
 runTimer(ms){for(const [n,d] of delays)if(d.ms===ms){delays.delete(n);d.fn()}},
 localStorage:{getItem:k=>files.get(k)??null,setItem:(k,v)=>files.set(k,v),removeItem:k=>files.delete(k)}});
for(const [,script] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
function exercise(){
 paint=()=>({});renderMap=drawNotes=popup=()=>{};motionLow=true;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.firstWild=S.flags.taught=true;S.safe=100;
 const spot=thingsMap.get('shop');
 const pad=$('thumbPad'),action=$('fieldAction'),controls=$('fieldControls');
 globalThis.window=document.createElement('window');
 setTimeout=armTimer;clearTimeout=cancelTimer;bindStick();
 function position(){
  stopStick();haltRoute();
  wideView=true;sizeMap();tx=camX=S.x=32;ty=camY=S.y=42;
  coastlineCamera.view();clock=0;hitSigns=[];touchpoints.begin();
  for(let y=36;y<48;y++)for(let x=25;x<39;x++)setCell(x,y,':');
  nearby()
 }
 function pointer(node,event,x,y,pointerId=1){
  node.emit('pointer'+event,{clientX:x,clientY:y,pointerId,pointerType:'touch',button:0,preventDefault(){}})
 }
 const down=(...a)=>pointer(pad,'down',...a),up=(...a)=>pointer(pad,'up',...a),move=(...a)=>pointer(pad,'move',...a);
 const centre=[86,686],right=[134,686],north=[86,642];
 position();let t=300;
 function tick(ms=200){draw(t+=ms)}
 const first=S.steps;
 down(...right);up(...right);tick();assert.equal(S.x,33);
 tick();assert.equal(S.steps,first+1,'one tap is one step');
 down(...north);tick(17);assert.equal(S.y,41);
 tick(130);assert.equal(S.y,41,'tap grace period');
 move(94,644);tick(55);assert.equal(S.y,40,'small jitter');
 move(...centre);tick();tick();assert.equal(S.y,40,'stop on centre');
 up(...centre);
 down(120,650);tick();tick();tick();tick();up(120,650);tick();
 assert.equal(S.x,35);assert.equal(S.y,38);
 setCell(S.x+1,S.y,'X');down(125,647);tick();up(125,647);tick();
 assert.equal(S.x,35);assert.equal(S.y,37,'slide alongside wall');
 down(...right);pointer(pad,'cancel',...right,9);assert.equal(pad.captured,1);
 pointer(pad,'cancel',...right);tick();assert.equal(S.x,35,'interrupted button never fires');
 down(...right);fieldHands.pause();tick();assert.equal(S.x,35,'no phantom nudge after blur');
 position();
 const at=(x,y)=>[innerWidth/2+(x-camX)*unit,innerHeight/2+(y-camY)*unit];
 const point=at(34,39);
 pointer(canvas,'down',...point);pointer(canvas,'up',point[0]+6,point[1]-5);
 assert.deepEqual(targetTile,[34,39]);assert.equal(path.length,5);
 assert.equal(action.dataset.kind,'stop');assert.equal($('goKey')['aria-label'],'Stop walking');
 tick();fieldHands.action();tick();assert(!walkingRoute()&&!clock);
 position();pointer(canvas,'down',...point);pointer(canvas,'move',point[0]+40,point[1]);tick();
 assert.equal(S.x,33);assert(!targetTile);
 pointer(canvas,'up',point[0]+40,point[1]);tick();assert.equal(S.x,33);
 position();
 touchpoints.mark(spot,point[0],point[1]+15,60,65);
 pointer(canvas,'down',...point);runTimer(310);assert(fieldHands.aiming());
 pointer(canvas,'move',...at(35,39));tick();assert.equal(S.x,32);
 pointer(canvas,'up',...at(35,39));assert(!onArrival);assert.deepEqual(targetTile,[35,39]);
 const sequence=path.slice();
 assert.equal(sequence.length,6);
 assert(sequence.every((d,i)=>!i||d!==sequence[i-1]),'a diagonal tap should follow a straight line');
 for(let i=0;i<7;i++)tick();
 assert.equal(S.x,35);assert.equal(S.y,39);assert(!walkingRoute());
 position();pointer(canvas,'down',...point);runTimer(310);pointer(canvas,'move',...at(32,42));pointer(canvas,'up',...at(32,42));
 assert(!walkingRoute());assert(!fieldHands.aiming());
 const evt=key=>({target:canvas,key,preventDefault(){}});
 onKey(evt('w'));keys.clear();tick();tick();assert.equal(S.y,41);
 onKey(evt('d'));tick();onKey(evt('w'));tick();tick();
 assert.equal(S.x,34);assert.equal(S.y,40);
 stopStick();tick();const before=S.steps;
 onKey({...evt('w'),repeat:true});tick();assert.equal(S.steps,before);
 let opened=null;interact=id=>opened=id;
 S.x=spot.x;S.y=spot.y+1;clock=0;setCell(spot.x,spot.y,'X');nearby();
 down(...north);tick();up(...north);assert.equal(opened,null);
 fieldHands.action();assert.equal(opened,'shop');
 const saved=JSON.stringify(S);
 fieldHands.options(menu);assert(controls.hidden);fieldHands.set('layout',2);fieldHands.set('speed',0);
 assert.equal(controls.dataset.layout,'right');const slow=fieldHands.stepTime();fieldHands.set('speed',2);
 assert(slow>fieldHands.stepTime());closeUI();assert(!controls.hidden);assert.equal(JSON.stringify(S),saved);
 console.log('Passed nudges, diagonals, jitter, wall slide, blur, retarget, hold and slide, route stop, keyboard, doors and saved preferences.')
}
vm.runInContext('('+exercise.toString()+')()',context)
