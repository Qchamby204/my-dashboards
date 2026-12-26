const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const ctx={console};vm.createContext(ctx);
vm.runInContext(`
 const W=62,H=42,S={x:8,y:15},dirs=[[0,1],[-1,0],[0,-1],[1,0]];
 let map=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x===20&&y!==19?'~':y===19?':':y>13&&y<18?'g':'.'));
 const terrain=(x,y)=>map[y]?.[x]||'~',passable=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&terrain(x,y)!=='~',mount=()=>'',active=()=>true,has=()=>false,foundLair=()=>false,onSounding=()=>false,onVoltridgeRoute=()=>false,taskId=()=>'gym';
 let mode='map',busy=false,path=[],onArrival=null,targetTile=null,selectedEl,html='';
 const el=()=>({innerHTML:'',getContext:()=>new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:60}):o[k]??(()=>{})}),querySelectorAll:()=>[],addEventListener:()=>{},getBoundingClientRect:()=>({left:0,top:0,width:900,height:520})});
 const els=new Map(),$=id=>{if(!els.has(id))els.set(id,el());return els.get(id)};
 const document={querySelectorAll:()=>[]};
 const landmarks=[{id:'gym',x:33,y:19,label:'Crest hall'},{id:'coach20',trainer:20,roadWatch:true,facing:3,sightRange:4,x:13,y:19,label:'Ridge Scout'},{id:'rest',x:9,y:12,label:'Rest house'}];
 const roadPatrol={sight:(p,x,y)=>y===p.y&&x>p.x&&x<=p.x+p.sightRange};
 function dawnHud(){return '<button onclick="mapUI()">Map</button>'}
 function modal(title,markup){html=markup} function closeUI(){} function routeFeedback(){} function go(id){onArrival=id} function mapUI(){}
`,ctx);
vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../expedition-map.js'),'utf8'),ctx);
const result=vm.runInContext(`(()=>{
 let allowed=(x,y)=>x!==2||y===3;
 const a=expeditionMap.search(5,5,0,0,allowed,()=>'.',false).plan(4,0);
 const closed=expeditionMap.search(5,5,0,0,(x,y)=>x!==2,()=>'.',false).plan(4,0);
 const direct=expeditionMap.search(5,3,0,1,()=>true,(x,y)=>y===1&&x>0&&x<4?'g':':',false).plan(4,1);
 const trail=expeditionMap.search(5,3,0,1,()=>true,(x,y)=>y===1&&x>0&&x<4?'g':':',true).plan(4,1);
 expeditionMap.open();
 $('expeditionChart').getBoundingClientRect=()=>({left:0,top:0,width:900,height:520});
 return {around:a.steps.length,closed,direct:direct.steps.length,trail:trail.steps.length,hud:dawnHud(),html,details:$('expeditionDetails').innerHTML,places:$('expeditionPlaces').innerHTML}
})()`,ctx);
assert.equal(result.around,10);assert.equal(result.closed,null);assert.equal(result.direct,4);assert.equal(result.trail,6);assert.match(result.hud,/expeditionMap.open/);assert.match(result.html,/expeditionChart/);assert.match(result.details,/Your position/);assert.match(result.places,/Ridge Scout/);
console.log('PASS: route search, closed crossing, walks around bridge, trail preference, map creation, markers and HUD integration');
vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../horizon.js'),'utf8'),ctx);
const camera=vm.runInContext(`(()=>{
 let errors=[],count=0;
 for(const [w,h] of [[390,844],[844,390],[1440,900]]){
  const u=coastlineCamera.measure(w,h),v=coastlineCamera.optics(w,h,u,25,30);
  for(let x=20;x<=30;x++)for(let y=25;y<=35;y++){const inv=v.inverse(v.X(x,y),v.Y(y));errors.push(Math.hypot(inv[0]-x,inv[1]-y));count++}
 }
 return {max:Math.max(...errors),count}
})()`,ctx);
assert.ok(camera.max<1e-8);console.log('PASS: camera inverse projection across '+camera.count+' sampled tile centers and phone/tablet/desktop dimensions');
