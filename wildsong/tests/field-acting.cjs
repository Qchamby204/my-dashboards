// Run with node tests/field-acting.cjs. Hold the travel clock still between
// samples so a rendering change cannot accidentally advance the actual route.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
const catalog=vm.runInNewContext(read('catalog.js')+'\nGAME');
const packs=new Map(),loaded=new Set(),drawn=[];
class Image{
 set src(k){
  const [file,start,len]=catalog.art[k]||[];
  if(k.startsWith("folk/")){const b=fs.readFileSync(path.join(__dirname,"..",k));assert(b.length>1000);const v=b.toString("ascii",12,16)==="VP8X";assert(v,k+" keeps transparency");this.naturalWidth=b.readUIntLE(24,3)+1;this.naturalHeight=b.readUIntLE(27,3)+1;loaded.add(k);this.name=k;this.complete=true;return}
  assert(file&&catalog.packs[file],k);
  if(!packs.has(file))packs.set(file,read(file));
  const data=packs.get(file).subarray(start,start+len);
  assert.equal(data.toString('ascii',8,16),'WEBPVP8X');assert(data[20]&16);
  this.naturalWidth=data.readUIntLE(24,3)+1;
  this.naturalHeight=data.readUIntLE(27,3)+1;
  assert.deepEqual([this.naturalWidth,this.naturalHeight],k.includes('pal-')?[152,152]:[164,184]);
  loaded.add(k);this.name=k;this.complete=true
 }
}
let pal={id:4,hp:64,heart:{trait:1}},s=null,ride=false;
const game=vm.createContext({Image,document:{},S:Object.freeze({x:32,y:42,steps:18}),map:[],
 tx:32,ty:42,buddyY:41.82,dir:0,clock:0,path:[],quick:false,motionLow:false,
 mount:()=>ride,lead:()=>pal,maxhp:()=>80,fieldStride:{cycle:()=>s},wildfrontVisual:{hero:()=>({name:'turn'})},
 c:{drawImage:(im,...a)=>{assert(a.every(Number.isFinite));drawn.push(im.name)}},
 fieldCel:(id,t,x,y,w,h,frame)=>{assert(frame>=0&&frame<4&&Number.isInteger(frame));drawn.push([id,frame]);return true}});
vm.runInContext('Math.random=()=>{throw Error("consumed gameplay RNG")}',game);
for(const file of ['first.js','presence.js','field-acting.js'])vm.runInContext(read(file),game,{filename:file});
const api=vm.runInContext('fieldActing',game);
let t=10;
const tick=(ms=32,x=30.6)=>api.sample(t+=ms,x,false);
for(const option of ['motionLow','quick']){
 game[option]=true;assert.equal(tick(),null);game[option]=false
}
ride='fly';assert.equal(tick(),null);ride=false;assert.equal(api.sample(t,30.6,true),null);
assert.equal(loaded.size,0);tick();tick(400);assert.match(tick(395).hero.name,/idle-0/);
tick(300);assert.match(tick(475).hero.name,/idle-1/);
const greet=tick(550);assert.match(greet.hero.name,/idle-3/);
assert(greet.pal.nuzzle>.14);assert.equal(greet.flip,false);assert.equal(greet.pal.flip,true);
assert.equal(tick(10,31.5),null);assert(tick(10,33.38).flip);
assert.equal(tick(945),null); // A single greeting, no looping gesture.
const headings=[[0,1,'axial'],[0,-1,'axial'],[-1,0,'side'],[1,0,'side'],[1,1,'angle'],[-1,1,'angle'],[1,-1,'angle'],[-1,-1,'angle']];
game.clock=75;
for(const [dx,dy,kind] of headings){
 const names=new Set();
 for(let f=0;f<8;f++){
  s={dx,dy,phase:f/4,effort:1};const frame=tick();
  assert(frame.hero.name.includes(kind));names.add(frame.hero.name);
  if(dx)assert.equal(frame.flip,dx>0);
  assert(frame.lift>=0&&frame.lift<.15)
 }
 assert.equal(names.size,kind==='side'?8:4)
}
const original=pal;
for(let id=1;id<=282;id++){
 pal.id=id; // Evolution mutates the same party record.
 const frames=new Set();
 for(let f=0;f<24;f++){
  s.phase=f/12;
  const action=tick().pal;
  assert(Number.isFinite(action.lift)&&action.lift>=0&&action.lift<.55);
  assert(api.paint(action,id,t,133,405,64,59));frames.add(String(drawn.at(-1)));
  if(id<=9)assert(action.img.name.startsWith('trail-cels/pal-'+id+'-'));
  else assert(!action.img)
 }
 assert(frames.size>=(id<=9?4:2),'cadence '+id)
}
assert.equal(pal,original);assert.equal(loaded.size,68);assert.equal(packs.size,3);
pal={id:9,hp:40};const frame=tick();frame.hero.complete=false;frame.pal.img.complete=false;
const fallback=tick();assert(!fallback.hero&&!fallback.pal.img);
assert(api.paint(fallback.pal,9,t,1,2,64,59));assert.equal(game.S.steps,18);
console.log('Eight bearings, 68 painted frames, 282 travelling companions, in-place evolution, resting, mounts, missing art and motion preferences passed.');
