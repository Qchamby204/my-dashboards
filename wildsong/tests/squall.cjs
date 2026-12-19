// Drive a clean game and an in-progress story with a controlled media clock.
// No browser storage is required to see the film or replay a recording.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const packed=JSON.parse(read('art-index.json')).art;
const nothing=()=>{},gradient=()=>({addColorStop:nothing});
function environment(missing=false){
 let stack=0,draws=0,now=0,ticker,dialog,restored=0,loaded=0;
 const c=new Proxy({canvas:{width:390,height:844},globalAlpha:1,
  save(){stack++},restore(){assert(stack-->0)},
  drawImage(im,...args){assert(im.width&&im.height);assert(args.every(Number.isFinite));draws++},
  createRadialGradient:gradient,createLinearGradient:gradient,measureText:t=>({width:15*t.length})},
  {get(o,k){return o[k]??((...v)=>v.forEach(n=>{if(typeof n==='number')assert(Number.isFinite(n),k)}))}});
 const events=new Map();
 const emitter={addEventListener:(k,f)=>events.set(k,f),removeEventListener:(k,f)=>{if(events.get(k)===f)events.delete(k)}};
 class Node{
  constructor(){this.dataset={};this.els={};this.hidden=false;this.clientWidth=390;this.clientHeight=844;Object.assign(this,emitter)}
  querySelector(k){return this.els[k]??=new Node()}
  focus(){}setAttribute(k,v){this[k]=v}
  showModal(){this.open=true}close(){this.open=false}remove(){this.removed=true}getContext(){return c}
 }
 class Image{
  set src(url){
   assert(packed[url],url);this.width=this.naturalWidth=530;this.height=400;loaded++;
   if(missing&&url==='roster/50.webp')this.onerror();else this.onload()
  }
 }
 const S={i:0,hero:'Lee',flags:{firstWild:true},chapter:{},team:[{id:4}]};
 const ctx=vm.createContext({console,Image,document:{...emitter,body:{append(el){dialog=el}},createElement:()=>new Node()},
  window:emitter,performance:{now:()=>now},setTimeout:nothing,clearTimeout:nothing,devicePixelRatio:2,
  requestAnimationFrame:fn=>{ticker=fn;return 1},cancelAnimationFrame:()=>{ticker=null},
  originalMate:()=>4,motionLow:false,musicOnlyOff:false,sound:false,seaScore:{cut:nothing},stopStick:nothing,clearToast:nothing,ico:()=>'',S});
 for(const name of ['story','shore','skyline','squall','west-films','east-films','memory-films','home-films','story-cinema','screening','landfall'])vm.runInContext(read(name+'.js'),ctx,{filename:name});
 ctx.renderLine=()=>restored++;
 const get=s=>vm.runInContext(s,ctx);
 const {film,cinema,landing}=get('({film:squallFilm,cinema:crossingCinema,landing:islandLanding})');
 const at=ms=>{now+=ms;if(ticker)ticker(now)};
 return {at,film,cinema,landing,get,c,ctx,events,S,get loaded(){return loaded},get dialog(){return dialog},
  get restored(){return restored},get depth(){return stack},get draws(){return draws},el:k=>dialog.querySelector(k)}
}
const settled=()=>new Promise(r=>setImmediate(r));
async function run(){
 const e=environment(),{get,film,cinema,c,S,el}=e;
 const before=JSON.stringify(S);
 const art=Object.fromEntries(Object.entries(film.assets).map(([name,p])=>{assert(packed[p]);return [name,{width:560,height:500}]}));
 for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]]){
  c.canvas={width:w,height:h};
  for(let i=0;i<=80;i++){
   film.draw(c,art,i*.5,w,h,false);assert.equal(e.depth,0)
  }
  for(let i=0;i<8;i++){
   e.landing.paint(c,i,802,{island:{width:1774,height:439},boat:art.lark},{hour:i%5,weather:'rain'});
   assert.equal(e.depth,0)
  }
 }
 assert(e.draws>800);assert.equal(get('chapterSound'),false);
 assert(cinema.open(null,true));assert(!cinema.open(null,true));await settled();
 assert(!el('.filmPoster').hidden);assert(e.dialog.open);assert(get('chapterSound'));
 el('.quietFilm').onclick();e.at(10000);assert.equal(el('input').value,10);
 el('.filmPause').onclick();e.at(25000);assert.equal(el('input').value,10);
 el('input').value='28.6';el('input').oninput();assert(el('.filmRead').textContent.includes('below'));
 el('.filmPause').onclick();e.at(12001);assert(e.dialog.removed);assert(!get('chapterSound'));
 assert.equal(JSON.stringify(S),before);
 for(const method of ['end','skip','hidden']){
  const previous=e.restored;
  get('chapterSound=true;reel={rows:bellRows(),n:3,opts:{opening:true}};nextLine()');
  await settled();assert(e.dialog.open);assert.equal(get('reel.n'),4);
  if(method==='hidden'){
   e.ctx.document.hidden=true;e.events.get('visibilitychange')();e.at(50000);assert(e.dialog.open);
   e.ctx.document.hidden=false;el('.filmPause').onclick()
  }
  if(method==='skip')el('.filmExit').onclick();else e.at(40002);
  assert.equal(get('reel.n'),7);assert.equal(e.restored,previous+1);
  assert(e.dialog.removed&&get('chapterSound'));assert.equal(JSON.stringify(S),before)
 }
 assert.equal(e.loaded,Object.keys(film.assets).length);
 const f=environment(true);
 f.get('reel={rows:bellRows(),n:3,opts:{opening:true}};nextLine()');await settled();
 assert.equal(f.get('reel.n'),4);assert.equal(f.restored,1);assert(f.dialog.removed);
 assert(!e.events.has('keydown')&&!e.events.has('visibilitychange'));
 console.log('The Great Squall passed all cuts and captions, four layouts, all eight approaches, pause, seek, skip, story handoff, offline fallback and unchanged saves.')
}
module.exports={environment,settled};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
