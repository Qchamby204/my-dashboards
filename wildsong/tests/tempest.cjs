// Every element and every starter or legend route, both sides, with and
// without a guard: finite numbers, balanced canvas state, no combat rolls.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"?]+)/g),m=>m[1]);
assert(scripts.indexOf('tempest.js')>scripts.indexOf('choreography.js')&&scripts.indexOf('epics.js')>scripts.indexOf('tempest.js'));
function mockSurface(rich){
 const state={depth:0,draws:0};
 const check=(...a)=>{state.draws++;for(const v of a)if(typeof v==='number')assert(Number.isFinite(v))};
 const gradient=(...a)=>{check(...a);return {addColorStop(o,c){assert(o>=0&&o<=1&&typeof c==='string')}}};
 const z=new Proxy({globalAlpha:1,save(){state.depth++},restore(){assert(--state.depth>=0)},createLinearGradient:gradient,createRadialGradient:gradient,
  ...(rich?{createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})}:{})},{get:(o,k)=>k in o?o[k]:check,set(o,k,v){if(typeof v==='number')assert(Number.isFinite(v),k);o[k]=v;return true}});
 return {z,state}
}
function world(rich){
 const node=()=>({style:{setProperty(){}},dataset:{},classList:{toggle(){}},append(){},setAttribute(){},getContext:()=>mockSurface(rich).z,remove(){},animate(){return {}},querySelector(){return this}});
 const elements={},context=vm.createContext({console,assert,performance,setTimeout:()=>0,clearTimeout(){},innerWidth:390,innerHeight:844,devicePixelRatio:3,localStorage:{setItem(){}},mockSurface,
  document:{getElementById:id=>elements[id]??=node(),createElement:node}});
 for(const s of scripts)vm.runInContext(read(s),context,{filename:s});return context
}
function run(){
 Math.random=()=>{throw Error('An effect used a combat roll')};
 assert.equal(tempest.broken,false);
 let n=0;const {z,state}=mockSurface(true);
 const even=()=>assert.equal(state.depth,0);
 for(let t=0;t<10;t++){
  for(const u of [.02,.3,.7,1]){tempest.stream(z,[[0,0],[40*u,-30],[90*u,-80]],24,t,u,7);tempest.gather(z,0,0,40,t,u*.95,3);even();n++}
  for(const q of [0,.01,.2,.5,.9,.999,1])for(const d of [1,-1]){tempest.burst(z,50,50,40,t,q,{seed:9,d,floor:36});even();n++}
 }
 const a={x:90,y:340,size:170,floor:410},b={x:300,y:150,size:140,floor:210},ids=Object.keys(epics.routes).map(Number);
 assert.equal(ids.length,25);
 for(const id of ids)for(const d of [1,-1])for(const blocked of [false,true])for(let v=0;v<=1.001;v+=.05){
  const s={id,w:390,h:481,a:d>0?a:b,b:d>0?b:a,d,blocked},before=state.draws;
  epics.starter(z,s,v);even();n++;
  if(v>.3&&v<.9)assert(state.draws>before,id+' drew nothing at '+v)
 }
 for(const m of Object.values(moves).filter(m=>m.p))for(const own of [true,false])for(const blocked of [false,true]){
  const p=battleMotion.plan(4,m,own,true,blocked,{width:390,height:481},own?a:b,own?b:a);
  for(const u of [.3,.8]){battleCoda.flight(z,p,u,0,50);battleCoda.trail(z,p,u,0,50);battleMotion.paintLaunch(z,p,u*.6,50);even()}
  for(const q of [.05,.5]){battleCoda.barrier(z,p,q,50);battleCoda.impact(z,p,q,50);battleMotion.paintHit(z,p,q,50);even()}
  n++
 }
 assert.equal(tempest.broken,false,'an effect fell back');
 return n
}
const rich=world(true);const n=vm.runInContext('('+run+')()',rich);
assert.equal(vm.runInContext('tempest.broken',world(false)),true,'plain canvases must keep the ink drawings');
console.log(n+' sampled effects across ten elements and 25 signature routes passed, with the fallback intact.');
