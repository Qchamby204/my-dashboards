// Perspective must be reversible, including off-centre waypoints and flight.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const calls=[],noop=()=>{};
const session={
 document:{createElement(){return {getContext(){return {drawImage(el,...args){calls.push(args)}}}}}},
 assert,calls,console,Math,c:{drawImage:noop},wideView:false,onMainland:()=>true,
 camX:32,camY:42,innerWidth:393,innerHeight:852,dpr:2,unit:45,
 speciesTotal:282,motionLow:false,clock:0,artLoad:src=>({src,naturalWidth:840,naturalHeight:840,complete:true}),hitSigns:[],active:()=>true,landmarks:[]
};
const test=()=>{
 const camera=coastlineCamera;
 for(const [w,h] of [[320,568],[393,852],[844,390],[1024,768],[1363,936],[1920,1080],[2560,1080]]){
  const unit=camera.measure(w,h),lens=camera.optics(w,h,unit,32.8,42.2);
  assert(lens.scale(40)<unit&&lens.scale(43)>unit);
  assert(w/unit>=9.8&&h/unit>=11.6,'room to see the next turn');
  // The painted distance clears the phone HUD, and streets recede further.
  assert(lens.edge<h*(w<h?.25:.14));
  // The traveller stands low, clear of the dock, with most of the view ahead.
  assert(lens.centre>h*.62&&lens.centre<h*.75);
  assert(42.2-lens.top>1.9*(lens.bottom-42.2),'the way ahead fills the view');
  assert(lens.scale(lens.bottom)/lens.scale(lens.top)<1.9,'keep touch targets comparable at either end');
  assert((lens.Y(43.2)-lens.Y(42.2))/unit>.7,'steps north still cover ground');
  assert(lens.top<42&&lens.bottom>42&&lens.edge>0);
  for(let x=.1;x<1;x+=.08)for(let y=.26;y<1;y+=.05){
   const [a,b]=lens.inverse(w*x,h*y);
   assert(Math.abs(lens.X(a,b)-w*x)<1e-8);
   assert(Math.abs(lens.Y(b)-h*y)<1e-8)
  }
 }
 const v=camera.view(),tiles={};
 const get=(x,y)=>tiles[x+','+y]??={x,y};
 v.ground(get,10,48);
 assert(calls.length>100);
 for(const a of calls.filter(q=>q.length>5)){
  assert(a.every(Number.isFinite));assert(a[1]>=0);assert(a[2]>0&&a[3]>0);
  assert(a[3]>0&&a[6]>0&&a[7]>0)
 }
 const len=calls.length;
 camera.view().ground(get,10,48);assert.equal(calls.length,len);
 for(const k of Object.keys(tiles))tiles[k]={};
 v.ground(get,10,48);assert(calls.length>len);
 const far={id:'shop'},near={id:'person'},buddy={buddy:true};
 v.mark(far,130,450,120,120);v.mark(near,119,470,55,65);v.mark(buddy,225,510,55,65);
 assert.equal(v.tap(110,425),near);assert.equal(v.tap(148,393),far);assert.equal(v.tap(230,483),buddy);
 assert.equal(findTap({clientX:110,clientY:425},32,41,v,v.tap(110,425)),near);
 hitSigns.push({p:far,left:102,top:416,w:60,h:28});
 assert.equal(findTap({clientX:110,clientY:425},32,41,v,near),far);
 assert(!v.tap(0,0));
 c.drawImage=(...args)=>calls.push(args);
 assert.equal(fieldSheets.size,0);
 assert(!paintPartner(0,50,0,0,55,55));assert(!paintPartner(283,330,0,0,55,55));
 for(let id=1;id<=speciesTotal;id++){
  const cells=new Set();
  for(let j=1;j<=100;j++){
   const time=Math.round(j*battlePresence.period(id)/100);
   assert(paintPartner(id,time,0,0,55,55));
   const [im,x,y]=calls.at(-1);assert.equal(im.src,'presence/'+id+'.webp');
   cells.add((x+2*y)/420)
  }
  assert.equal(cells.size,ascendantArt.has(id)?3:4,'Missing companion frames for '+id);
  assert(fieldSheets.size<=12)
 }
 const last=fieldSheets.get(282);
 last.complete=false;assert(!paintPartner(282,11,0,0,40,40));last.complete=true;
 last.naturalWidth=843;assert(!paintPartner(282,33,0,0,40,40));last.naturalWidth=840;
 assert(fieldCel(282,810,0,0,55,55,1));assert.equal(calls.at(-1)[1],420);
 assert.equal(calls.at(-1)[2],0);
 motionLow=true;assert(!paintPartner(4,123,0,0,55,55));
 wideView=true;assert.equal(camera.view(),null);assert.equal(camera.active,null);
 console.log('Perspective, seven viewport shapes, tile cache, label and sprite taps, companion poses and overhead lens passed.')
};
vm.runInNewContext(read('first.js')+'\n'+read('presence.js')+'\n'+read('horizon.js')+'\n'+read('field.js').slice(read('field.js').indexOf('function findTap('))+'\n('+test.toString()+')()',session);
