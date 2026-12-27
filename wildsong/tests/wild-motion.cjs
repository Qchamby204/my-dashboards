// Run with node tests/wild-motion.cjs. Use the real species gaits and artwork
// exclusions. The encounter generator is deliberately unavailable here.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const run=vm.createContext({tx:31,ty:42,document:{},motionLow:false,quick:false});
vm.runInContext('Math.random=()=>{throw Error("visual response consumed encounter RNG")}',run);
for(const file of ['first.js','presence.js','wildlife.js'])vm.runInContext(read(file),run,{filename:file});
const {sample,ripple}=vm.runInContext('wildResponse',run);
const alternate=vm.runInContext('ascendantArt',run),gaits=new Map();
for(let mon=1;mon<=282;mon++){
 const p=Object.freeze({mon,x:30,y:40});
 assert.equal(sample(p,216,5),null);
 const a=sample(p,280,3);
 assert.equal(a.frame,1);
 let max=0,wakes=0,open=false;
 for(let t=300;t<1460;t+=20){
  const b=sample(p,t,2);
  assert.equal(a,b,'a visible animal reuses its pose');
  assert([0,1,2,3].includes(a.frame));
  assert(Math.abs(a.bank)<=.16&&Math.abs(a.reach)<=.17);
  max=Math.max(a.lift,max);
  if(a.wake>0)wakes++;
  if(a.frame===3)open=true
 }
 assert.equal(a.lift,0);
 assert(max>.03&&max<=.30);
 assert.equal(open,!alternate.has(mon),'attack-only painting on '+mon);
 assert.equal(wakes>0,a.gait==='tide');
 gaits.set(a.gait,max.toFixed(2));
 for(const t of [1570,2770,3600,4500,5500])assert.equal(sample(p,t,3.22).lift,0);
 assert.equal(sample(p,5600,4).frame,2);
 assert(sample(p,5800,4).reach<0);
 assert.equal(sample(p,6190,4.5),null);
 assert.equal(sample(p,6500,3).since,6500);
 assert.equal(sample(p,6650,2,true).frame,1);
 assert(sample(p,6870,2,true).reach<0);
 assert.equal(sample(p,6900,2,true,true),null);
 for(const setting of ['motionLow','quick']){
  run[setting]=true;assert.equal(sample(p,7040,2),null);run[setting]=false
 }
 assert.equal(sample(p,0,2),null)
}
assert.equal(new Set(gaits.values()).size,7);
let rings=0,depth=0;
run.c={globalAlpha:1,save(){depth++},restore(){depth--},beginPath(){},stroke(){},
 ellipse(...args){assert(args.every(Number.isFinite));rings++}};
ripple(null,40);ripple({wake:0},40);assert.equal(rings,0);
ripple({wake:.5},40);assert.equal(rings,1);assert.equal(depth,0);
// Exercise a real Petip sighting and the slow-art fallback. The hitbox
// follows its projected feet, while the ground anchor and save stay fixed.
let mark,pose,feet,still=0;
Object.assign(run,{S:Object.freeze({steps:19}),portTime:()=>0,mount:()=>'',onMainland:()=>true,
 affinity:[],wildSpan:(id,w)=>w,wildArt:{55:{naturalWidth:180,naturalHeight:174}},
 fieldCel:(...args)=>{pose=args[6];return false},
 touchpoints:{mark:(...args)=>{mark=args}}});
Object.assign(run.c,{save(){depth++},restore(){depth--},translate(x,y){if(depth===1)feet=[x,y]},
 scale(){},rotate(){},arc(){},fill(){},fillRect(){},moveTo(){},lineTo(){},closePath(){},
 createRadialGradient:()=>({addColorStop(){}}),drawImage(){still++}});
const petip=Object.freeze({sight:0,id:'sight0',mon:55,x:30,y:40,w:1.8,h:1.62});
for(const [time,cel] of [[1000,1],[1320,3],[1780,0],[2700,0]]){
 run.wildPose(petip,time,110,230,42);
 assert.equal(pose,cel);assert.equal(mark[0],petip);assert.deepEqual(mark.slice(1,3),feet);
 assert.equal(depth,0)
}
assert.equal(still,4);
console.log('282 species, seven wildlife responses, painted frames, approach, departure, rest, mounts, tap alignment and both motion settings passed.');
