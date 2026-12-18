// Review a complete gallery demo without changing a save, even when the
// image is slow or a player changes tabs during a strike.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const bytes=p=>fs.readFileSync(path.join(__dirname,'..',p));
const read=p=>bytes(p).toString('utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"?]+)/g),m=>m[1]);
const node=()=>({style:{setProperty(){}},dataset:{},classList:{toggle(){}},append(){},setAttribute(){},
 getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this}});
const elements={},context=vm.createContext({console,assert,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:3,localStorage:{setItem(){assert.fail('save written during preview')}},
 document:{getElementById:id=>elements[id]??=node(),createElement:node}});
for(const mod of scripts)vm.runInContext(read(mod),context,{filename:mod});
const manifest=vm.runInNewContext(read('catalog.js')+';GAME');
const roster=Object.keys(manifest.art).filter(f=>f.startsWith('roster/'));
assert.equal(roster.length,578);
const portraits=Object.keys(manifest.art).filter(f=>/^first\/[1278](-pose)?\.webp$/.test(f));
const cards=Object.keys(manifest.art).filter(f=>f.startsWith('cards/'));
const sheets=Object.keys(manifest.art).filter(f=>f.startsWith('presence/'));
assert.equal(cards.length,282);
const required=Array.from({length:282},(_,i)=>'presence/'+(i+1)+'.webp');
for(const id of [3,6,9,49,50,51,52,53,54,123,132,141,276,277,278,279,280,281,282])required.push('presence/'+id+'-crown.webp');
assert.deepEqual(sheets.slice().sort(),required.sort(),'Complete normal, Crowned and Awakened coverage');
const pics=manifest.files.filter(f=>/^(front|voices)\//.test(f)).concat(roster,portraits,cards);
assert.equal(pics.length,884);
const archives=new Map();
function artBytes(p){
 if(!manifest.art[p])return bytes(p);
 const [file,start,size]=manifest.art[p];
 if(!archives.has(file))archives.set(file,bytes(file));
 return archives.get(file).subarray(start,start+size)
}
// The gallery should be able to cut four equally sized square paintings
// from each packed sheet without crossing an adjacent pose.
for(const p of sheets){
 const buf=artBytes(p);
 const signature=buf.toString('ascii',12,16);
 assert(['VP8X','VP8L'].includes(signature),p);
 const bits=buf.readUInt32LE(21);
 const w=1+(signature==='VP8X'?buf.readUIntLE(24,3):bits&16383);
 const h=1+(signature==='VP8X'?buf.readUIntLE(27,3):(bits>>14)&16383);
 assert.equal(w,h,p);assert.equal(w%2,0,p);
 assert(signature==='VP8X'?buf[20]&16:bits&(1<<28),p+' needs transparency')
}
assert.equal(new Set(sheets.map(p=>require('node:crypto').createHash('sha256').update(artBytes(p)).digest('hex'))).size,301);
context.sheetCount=sheets.length;
assert.equal(new Set(pics.map(p=>require('node:crypto').createHash('sha256').update(artBytes(p)).digest('hex'))).size,884);
for(const p of pics){
 const buf=artBytes(p);
 assert.equal(buf.toString('ascii',0,4),'RIFF');
 assert.equal(buf.toString('ascii',8,12),'WEBP');
 assert.equal(buf.toString('ascii',12,16),'VP8X');
 assert(buf[20]&16,p+' has transparent edges');
}
context.pics=pics;
context.requestAnimationFrame=()=>{};
async function exercise(){
 let pending,roars=0,paints=0,fast=false;
 const testSave={starter:1,team:[],reserve:[],seen:[],caught:[]};
 S=testSave;const prior=JSON.stringify(S);
 cry=()=>roars++;
 requestAnimationFrame=f=>{assert(!pending);pending=f};
 function step(ms){const f=pending;pending=null;f(ms*(fast?.62:1))}
 for(let id=1;id<=speciesTotal;id++)if(hasStrikePose(id)){
  for(const art of [wildlingSrc(id),attackArt(id),wildlingThumb(id)])assert(pics.includes(art),art);
  if(mythicArt(id))for(const art of [coilArt(id),radianceArt(id)])assert(pics.includes(art),art)
 }
 for(const id of [3,6,9]){
  const root=id-2;
  for(const n of [wildlingSrc(id),coilArt(id),attackArt(id),awakeImg(id)])assert(pics.includes(n));
  for(const speedy of [false,true]){
   const classes=new Set(),frame={isConnected:true,classList:{
    add:t=>classes.add(t),remove:(...args)=>args.forEach(t=>classes.delete(t)),toggle(t){if(classes.delete(t))return false;classes.add(t);return true}
   }};
   const canvas={clientWidth:340,clientHeight:281,getContext:()=>new Proxy({},{get:()=>()=>paints++})};
   const picture={naturalWidth:600,animate:()=>({cancel(){}})};
   frame.querySelector=k=>k==='.firstSpark'?canvas:picture;
   const btn={closest:()=>frame,setAttribute(){}};
   motionLow=false;fast=quick=speedy;
   showFirst(root,2,()=>{});
   assert(over.innerHTML.includes('Play attack')&&over.innerHTML.includes(coilArt(id)));
   const priorCalls=roars,priorDraws=paints;
   await firstStrike(btn,id);await firstStrike(btn,id);
   step(0);assert(classes.has('winding')&&btn.disabled);
   step(240);assert(classes.has('striking')&&!classes.has('winding'));
   step(560);assert(paints-priorDraws>25);
   step(712);assert(!classes.has('striking')&&classes.has('winding'));
   step(810);step(1110);assert(!pending&&!classes.size&&!btn.disabled);
   assert.equal(roars,priorCalls+1);
   await firstStrike(btn,id);step(0);frame.isConnected=false;step(100);assert(!pending&&!btn.disabled&&!classes.size);
   frame.isConnected=true;motionLow=true;
   showFirst(root,2,()=>{});assert(!over.innerHTML.includes('Play attack'));
   firstStrike(btn,id);assert(classes.has('striking')&&!pending);firstStrike(btn,id);assert(!classes.size);
   showFirst(root,3,()=>{});assert(over.innerHTML.includes(awakeImg(id)));
   assert(over.innerHTML.includes(attackArt(id,true))&&over.innerHTML.includes(coilArt(id,true)));
   assert(!over.innerHTML.includes('src="'+attackArt(id)+'"'));
  }
 }
 assert.equal(JSON.stringify(S),prior);
 console.log('Checked '+sheetCount+' motion sheets, 602 standalone illustrations and 282 thumbnails. Starter previews, replay, cancellation, quick mode, reduced motion and save isolation passed.');
}
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
