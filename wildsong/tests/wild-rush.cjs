// Exercise the live image loader and the complete renderer together. No
// network or native canvas is required. Run from the game folder via Node.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p));
const {art,files}=vm.runInNewContext(read('catalog.js')+'\nGAME');
const ink=new Set(),poses=new Set(),nodes={};
let count=0,depth=0,now=0,tasks=[],cold=false;
function finite(...args){for(const x of args)if(typeof x==='number')assert(Number.isFinite(x))}
const z=new Proxy({globalAlpha:1,
 save(){depth++},restore(){assert(--depth>=0)},
 drawImage(img,...args){assert(img.naturalWidth);poses.add(img.src);finite(...args);count++},
 createLinearGradient(...args){finite(...args);return {addColorStop:finite}},
 createRadialGradient(...args){finite(...args);return {addColorStop:finite}},
 ellipse(...args){finite(...args);assert(args[2]>=0&&args[3]>=0)}
},{get:(o,k)=>o[k]??finite,set(o,k,v){finite(v);o[k]=v;return true}});
const rect=(left,top,width,height)=>({left,top,width,height,bottom:top+height});
function node(id){
 const classes=new Set();
 return {style:{setProperty(){}},dataset:{},id,isConnected:true,append(){},setAttribute(){},
  classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle(){}},
  getContext:()=>z,animate:()=>({cancel(){}}),querySelector(){return this},getAttribute(){return this.img},
  remove(){this.isConnected=false},clientWidth:336,clientHeight:240,
  getBoundingClientRect(){return id==='field'?rect(0,0,390,540):id==='friend'?rect(18,260,174,200):rect(220,138,156,191)}}
}
const context=vm.createContext({assert,console,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 performance:{now:()=>now},setTimeout(fn,ms){if(ms<1000)fn()},clearTimeout(){},
 document:{getElementById:id=>nodes[id]??=node(id),createElement:node},
 requestAnimationFrame:fn=>tasks.push(fn),node,poses,
 tick(ms){now+=ms;const tmp=tasks;tasks=[];for(const fn of tmp)fn(now)},
 cold:v=>cold=v,check(){assert.equal(depth,0)},Image:class{
  set src(url){
   this.url=url;
   if(!art[url]){
    assert(files.includes(url),url);
    const buf=read(url);assert.equal(buf.toString('ascii',8,12),'WEBP');
    if(url.startsWith('rushes/')){ink.add(url);assert(buf[20]&16,url)}
   }
   this.naturalWidth=this.width=cold?0:442;this.naturalHeight=this.height=cold?0:384
  }
  get src(){return this.url}
 }});
for(const [,src]of read('index.html').toString().matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});
async function run(){
 quick=false;motionLow=false;cry=()=>{};
 let total=0;
 for(let id=1;id<=speciesTotal;id++)for(const alt of hasCoilPose(id)?[true,false]:[false]){
  const frames=wildRush.warm(id,alt);
  assert(frames?.length>2,names[id]);
  const demo=node('gallery'),button={disabled:false};
  demo.classList.add('firstScene');demo.img=attackArt(id,alt);
  poses.clear();
  assert(wildRush.preview(demo,button,id));assert(button.disabled);
  for(let n=0;n<21;n++)tick(75);
  assert(!button.disabled&&!demo.classList.contains('rushPlay'));
  for(const f of frames)if(f)assert(poses.has(f.src),f.src);
  for(const own of [true,false]){
   const actor=$(own?'friend':'enemy');
   if(alt)actor.classList.add('mythRaised');else actor.classList.remove('mythRaised');
   const attack=wildRush.play(own,id,10,!own,true);
   assert(attack&&actor.classList.contains('castingFirst'));
   tick(195);tick(258);tick(335);await attack;tick(265);tick(355);
   assert(!actor.classList.contains('castingFirst'));check()
  }
  total++
 }
 assert.equal(total,301);
 cold(true);assert.equal(wildRush.play(true,53,6,false,true),undefined);cold(false);
 motionLow=true;assert.equal(wildRush.play(true,278,4,false,true),undefined);
 motionLow=false;quick=true;assert.equal(wildRush.play(false,9,3,true,true),undefined);
 quick=false;
 const lost=wildRush.play(true,6,3,false,true,true);tick(142);seq++;tick(1);await lost;
 assert(!$('friend').classList.contains('castingFirst'));check()
}
vm.runInContext('('+run.toString()+')()',context).then(()=>{
 assert.equal(ink.size,44);assert.equal(tasks.length,0);
 console.log('All 301 forms, 44 new drawings, both teams, guards, preview, slow loads and cancellation passed with '+count+' sprite draws.')
}).catch(e=>{console.error(e);process.exitCode=1});
