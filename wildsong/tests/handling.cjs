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
 requestAnimationFrame(){},setTimeout:f=>f(),clearTimeout(){},document:{...element(),getElementById:k=>nodes[k]??=element(),createElement:element},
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
  node.emit('pointer'+event,{clientX:x,clientY:y,pointerId,pointerType:'touch',timeStamp:t,button:0,preventDefault(){}})
 }
 const down=(...a)=>pointer(pad,'down',...a),up=(...a)=>pointer(pad,'up',...a),move=(...a)=>pointer(pad,'move',...a);
 const centre=[86,686],right=[134,686],north=[86,642];
 position();let t=300;
 // The synthetic animation clock and pointer timestamps share one clock.
 Object.defineProperty(performance,'now',{value:()=>t,configurable:true});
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
 const point=at(34,39),beforeTap=S.steps;
 pointer(canvas,'down',...point);pointer(canvas,'up',point[0]+6,point[1]-5);
 assert.deepEqual(targetTile,[34,39]);assert.equal(path.length,4);assert(clock>0);assert.equal(S.steps,beforeTap+1);
 assert.equal(action.dataset.kind,'stop');assert.equal($('goKey')['aria-label'],'Stop walking');
 tick();fieldHands.action();tick();assert(!walkingRoute()&&!clock);
 position();pointer(canvas,'down',...point);pointer(canvas,'move',point[0]+40,point[1]);tick();
 assert.equal(S.x,33);assert(!targetTile);
 pointer(canvas,'up',point[0]+40,point[1]);tick();assert.equal(S.x,33);
 // One finger can hand navigation to the other. A late release on the
 // original control must neither erase the target nor reopen the lens.
 position();down(...right);tick();
 pointer(canvas,'down',...point,2);pointer(canvas,'up',...point,2);
 up(...right);assert.deepEqual(targetTile,[34,39]);assert.equal(path.length,4);
 position();pointer(canvas,'down',...point,2);runTimer(310);assert(fieldHands.aiming());
 down(...right);tick();assert(!fieldHands.aiming());
 pointer(canvas,'up',...point,2);up(...right);tick();
 assert.equal(S.x,33);assert(!walkingRoute());
 // The lift may be the only sample of a short swipe or final aim motion.
 position();pointer(canvas,'down',...point);pointer(canvas,'up',point[0]+40,point[1]);tick();
 assert.equal(S.x,33);assert(!targetTile);
 position();pointer(canvas,'down',...point);runTimer(310);pointer(canvas,'up',...at(35,39));
 assert.deepEqual(targetTile,[35,39]);
 position();setCell(32,41,'X');
 const slide=touchpoints.plan(36,38);
 assert.equal(slide.steps.length,8);assert.equal(slide.steps[0],3);
 let a=32,b=42;
 for(const d of slide.steps){
  a+=dirs[d][0];b+=dirs[d][1];
  assert(passable(a,b));assert(Math.abs(a-32+b-42)<=1,'resume the original line past a wall')
 }
 position();setCell(36,38,'X');
 const edge=touchpoints.plan(36,38);
 assert(edge.blocked);assert.equal(edge.steps.length,7);
 assert(edge.steps.slice(1).filter((d,i)=>edge.steps[i]!==d).length>=4,'approach a blocked tap along the line');
 position();
 touchpoints.mark(spot,point[0],point[1]+15,60,65);
 pointer(canvas,'down',...point);runTimer(310);assert(fieldHands.aiming());
 pointer(canvas,'move',...at(35,39));tick();assert.equal(S.x,32);
 pointer(canvas,'up',...at(35,39));assert(!onArrival);assert.deepEqual(targetTile,[35,39]);
 const sequence=[dirs.findIndex(([dx,dy])=>dx===S.x-32&&dy===S.y-42),...path];
 assert.equal(sequence.length,6);
 assert(sequence.every((d,i)=>!i||d!==sequence[i-1]),'a diagonal tap should follow a straight line');
 for(let i=0;i<7;i++)tick();
 assert.equal(S.x,35);assert.equal(S.y,39);assert(!walkingRoute());
 position();pointer(canvas,'down',...point);runTimer(310);pointer(canvas,'move',...at(32,42));pointer(canvas,'up',...at(32,42));
 assert(!walkingRoute());assert(!fieldHands.aiming());
 // No drift into the next tile from a few pixels of thumb roll.
 for(const [to,want] of [[34.53,34],[34.76,35]]){
  position();pointer(canvas,'down',...point);runTimer(310);
  pointer(canvas,'move',...at(to,39));pointer(canvas,'up',...at(to,39));
  assert.deepEqual(targetTile,[want,39])
 }
 // The raised terrain window indicates the walkable spot beside the
 // requested obstruction. Neither that tile nor its NPC may trigger.
 let note,depth=0;
 for(const name of ['beginPath','arc','lineTo','moveTo','stroke','fill','translate','clip','scale','rotate','ellipse','closePath','bezierCurveTo']){
  c[name]=(...args)=>assert(args.every(Number.isFinite),name)
 }
 c.save=()=>depth++;c.restore=()=>depth--;c.measureText=()=>({width:82});c.fillText=s=>note=s;
 function lens(){
  fieldHands.lens(t,x=>at(x,42)[0],y=>at(32,y)[1],unit,null);
  assert.equal(depth,0)
 }
 position();setCell(34,39,'X');touchpoints.mark(spot,point[0],point[1]+15,60,65);
 pointer(canvas,'down',...point);lens();assert.equal(note,fieldHands.label(spot));runTimer(310);lens();
 assert.equal(note,'Edge · 4 steps');assert.equal(fieldHands.preview().length,4);
 pointer(canvas,'up',...point);assert.equal(onArrival,null);
 assert.equal(Math.abs(targetTile[0]-34)+Math.abs(targetTile[1]-39),1);
 assert(passable(...targetTile));
 // Holding while the camera catches up keeps the exact ground pressed.
 position();path=[3,3];targetTile=[34,42];tick();assert(clock);
 pointer(canvas,'down',...point);tick();camX=tx;runTimer(310);
 pointer(canvas,'move',point[0]+1,point[1]);pointer(canvas,'up',...point);
 assert.deepEqual(targetTile,[34,39]);assert.equal(path.length,3);assert(clock>0);
 // An NPC's touch padding should not steal a mid-stride redirection.
 position();path=[3,3];targetTile=[34,42];tick();assert(clock);
 touchpoints.mark(spot,point[0]-14,point[1]+10,16,20);
 pointer(canvas,'down',...point);pointer(canvas,'up',...point);
 assert.deepEqual(targetTile,[34,39]);assert(!onArrival);
 position();pointer(canvas,'down',...point);runTimer(310);
 pointer(canvas,'move',...at(32,42));lens();assert.equal(note,'Cancel');
 pointer(canvas,'up',...at(32,42));assert(!walkingRoute());
 // A route must never skip a newly blocked step and drift sideways.
 position();path=[3,2];targetTile=[33,41];setCell(33,42,'X');
 tick();tick();assert(!walkingRoute());assert.equal(S.x,32);assert.equal(S.y,42);
 // A long swipe should reverse without having to slide all the way back.
 position();pointer(canvas,'down',...point);pointer(canvas,'move',point[0]+100,point[1]);tick();
 assert.equal(S.x,33);pointer(canvas,'move',point[0]+46,point[1]);pointer(canvas,'up',point[0]+46,point[1]);
 tick();tick();assert.equal(S.x,32);
 // Stop during the final step must cancel the visit before release.
 for(const control of ['goKey','fieldAction']){
  position();path=[3];onArrival='shop';tick();assert(clock);
  let prevented=false;
  const ev={button:0,detail:1,target:{closest:()=>$(control)},preventDefault(){prevented=true},stopImmediatePropagation(){}};
  document.emit('pointerdown',ev);assert(!walkingRoute());tick();assert.equal(mode,'map');
  document.emit('click',ev);assert(prevented);
  prevented=false;document.emit('click',{...ev,detail:0});assert(!prevented)
 }
 position();
 const evt=key=>({target:canvas,key,preventDefault(){}});
 onKey(evt('w'));keys.clear();tick();tick();assert.equal(S.y,41);
 onKey(evt('d'));tick();onKey(evt('w'));tick();tick();
 assert.equal(S.x,34);assert.equal(S.y,40);
 stopStick();tick();const before=S.steps;
 onKey({...evt('w'),repeat:true});tick();assert.equal(S.steps,before);
 let opened=null;interact=id=>opened=id;
 // On the doorstep, a thumb roll still selects the shop. Dialogue
 // cannot start midway through the last movement or after a Stop.
 for(const cancel of [true,false]){
  position();S.x=spot.x;S.y=spot.y+2;clock=0;setCell(spot.x,spot.y+1,':');
  path=[2];targetTile=[spot.x,spot.y+1];tick();assert(clock);
  touchpoints.mark(spot,185,300,36,50);
  pointer(canvas,'down',185,277);pointer(canvas,'move',199,280);pointer(canvas,'up',199,280);
  assert.equal(opened,null);assert.equal(onArrival,'shop');assert(clock);
  if(cancel)fieldHands.action();
  tick();assert.equal(opened,cancel?null:'shop');assert(!clock&&!walkingRoute());
  opened=null
 }
 S.x=spot.x;S.y=spot.y+1;clock=0;setCell(spot.x,spot.y,'X');nearby();
 down(...north);tick();up(...north);assert.equal(opened,null);
 fieldHands.action();assert.equal(opened,'shop');
 // Use the real landing loop. Changing display cadence must not alter travel
 // speed or drop the final tile, and a touch must land in the displayed frame.
 for(const hz of [30,60,90,120]){
  position();wideView=false;motionLow=false;sizeMap();
  const start=S.steps,ms=1000/hz;
  fieldStride.reset();path=Array(6).fill(3);targetTile=[38,42];S.safe=100;
  const seen=[];
  renderMap=now=>{
   fieldStride.frameCamera(now);const v=coastlineCamera.view();
   assert(Math.hypot(camX-tx,camY-ty)<=.321);
   const point=v.inverse(v.X(37,43),v.Y(43));
   assert(Math.abs(point[0]-37)<1e-6&&Math.abs(point[1]-43)<1e-6);
   seen.push(camX)
  };
  tick(ms);
  const began=t,expected=stepMs*6;
  while(clock||path.length){tick(ms);assert(t-began<1500)}
  assert(Math.abs(t-began-expected)<ms+.001,'route time at '+hz+' Hz');
  assert.equal(S.steps,start+6);assert.equal(S.x,38);
  for(let i=0;i<hz*.4;i++)tick(ms);
  assert(seen.every((x,n)=>n===0||x>=seen[n-1]-.001),'camera never backtracks on a straight run');
  assert.equal(camX,38);assert.equal(camY,42);
  assert(!walkingRoute())
 }
 position();
 renderMap=()=>{};
 // Preview on contact, commit on lift. A short thumb roll, a slow slide
 // and a swipe in Tap only are distinct gestures even on a narrow phone.
 pointer(canvas,'down',...point);
 assert.equal(fieldHands.preview().length,5);
 assert(!walkingRoute()&&!fieldHands.aiming());
 pointer(canvas,'move',point[0]+16,point[1]);
 pointer(canvas,'up',point[0]+16,point[1]);assert.deepEqual(targetTile,[34,39]);
 position();pointer(canvas,'down',...point);tick(180);
 pointer(canvas,'move',...at(35,40));assert(fieldHands.aiming());assert(!walkingRoute());
 pointer(canvas,'up',...at(35,40));assert.deepEqual(targetTile,[35,40]);
 fieldHands.set('layout',3);closeUI();position();
 pointer(canvas,'down',...point);pointer(canvas,'move',...at(29,41));tick(40);
 assert(fieldHands.aiming()&&!walkingRoute());assert.equal(S.x,32);
 pointer(canvas,'up',...at(29,41));assert.deepEqual(targetTile,[29,41]);
 fieldHands.set('layout',0);closeUI();position();
 const saved=JSON.stringify(S);
 fieldHands.options(menu);assert(controls.hidden);fieldHands.set('layout',2);fieldHands.set('speed',0);
 assert.equal(controls.dataset.layout,'right');const slow=fieldHands.stepTime();fieldHands.set('speed',2);
 assert(slow>fieldHands.stepTime());closeUI();assert(!controls.hidden);assert.equal(JSON.stringify(S),saved);
 console.log('Handling passed. Nudges, diagonals, jitter, wall slide, blur, retarget, raised preview, blocked routes, swipe reversals, stop on press, keyboard, doors and saved preferences.')
}
vm.runInContext('('+exercise.toString()+')()',context)
