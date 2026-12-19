// Run with node tests/battle-cels.cjs. Verify each actor, including both
// orientations, independently of the art pack load speed.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const listeners=[];
function node(){
 return {style:{setProperty(){}},dataset:{},classList:{toggle(){}},append(){},setAttribute(){},
  getContext(){return this},fillRect(){},drawImage(){},querySelector(){return null}}
}
const elements={},context=vm.createContext({
 console,performance,setTimeout,clearTimeout,innerWidth:390,innerHeight:844,devicePixelRatio:2,assert,
 localStorage:{getItem(){},setItem(){assert.fail('Animation changed save data')}},
 document:{getElementById:id=>elements[id]??=node(),createElement:node,
  addEventListener(event,fn,capture){if(event==='load'&&capture)listeners.push(fn)}}
});
for(const [,src] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});
// CSS and canvas must point to the same quadrant on every exposure.
const tracks={};
const poseNames=['none','translateX(-50%)','translateY(-50%)','translate(-50%,-50%)'];
for(const [,name,body] of read('presence.css').matchAll(/@keyframes (rest\w+)\{([^]*?)\n\}/g)){
 const keys=[];
 for(const [,points,pose] of body.matchAll(/([0-9%,]+)\{transform:([^}]+)\}/g)){
  for(const point of points.split(','))keys.push([parseFloat(point),poseNames.indexOf(pose)])
 }
 keys.sort((a,b)=>a[0]-b[0]);
 assert.deepEqual(keys.map(k=>k[1]),[0,1,2,3,2,1,0,0]);
 assert.equal(keys[0][0],0);
 tracks[name]=keys.slice(1).map(k=>k[0]).join()
}
context.tracks=tracks;
context.loaded=target=>listeners.forEach(fn=>fn({target}));
function test(){
 Math.random=()=>assert.fail('Visual effects consumed a battle roll');
 S={team:[],caught:[],flags:{}};motionLow=false;
 const api=battlePresence,sheets=new Set();
 for(const invalid of [-1,0,1.1,'123',speciesTotal+1])assert.equal(api.cels(invalid,false),'');
 for(let id=1;id<=speciesTotal;id++){
  for(const own of [false,true]){
   const body=figure({id},own);
   assert(body.includes(wildlingSrc(id))&&body.includes(attackArt(id)));
   assert(!/undefined|NaN/.test(body));
   assert.equal(body.includes('coilPose'),hasWindupArt(id));
   assert.equal(body.includes('mythRadiance'),mythicArt(id));
   assert.equal((body.match(/restWindow/g)||[]).length,mythicArt(id)?2:1);
   for(const alt of [false,true]){
    const cels=api.cels(id,own,alt);
    if(alt&&!mythicArt(id)&&!finalStarter(id)){assert.equal(cels,'');continue}
    const path='presence/'+id+(alt?'-crown':'')+'.webp';
    assert(cels.includes('src="'+path+'"'));
    assert.equal(cels.includes('faceRight'),own);
    assert.equal(cels.includes('crownedFrames'),alt);
    assert.equal(body.includes(cels),!alt||mythicArt(id));
    sheets.add(path);
    const seq=cels.match(/--sequence:(rest\w+)/)[1],period=api.period(id,alt);
    assert.equal(api.thresholds(id,alt).join(),tracks[seq]);
    assert(cels.includes('--period:'+period+'ms'));
    assert(period>1800&&period<5500);
    if(alt)assert(period<api.period(id));
    const stops=[0,...api.thresholds(id,alt)];
    for(const [i,n] of [0,1,2,3,2,1,0].entries()){
     const elapsed=(stops[i]+stops[i+1])*period/200;
     const expected=ascendantArt.has(id)&&n===3?2:n;
     assert.equal(api.frame(id,elapsed,alt),expected);
     assert.equal(api.frame(id,elapsed+period,alt),expected)
    }
   }
   motionLow=true;
   const still=figure({id},own);
   assert(!still.includes('restWindow')&&still.includes(wildlingSrc(id)));
   assert.equal(api.frame(id,1200),0);motionLow=false
  }
 }
 assert.equal(sheets.size,speciesTotal+19);
 for(const id of [3,6,9]){
  B={ascend:{slot:0,id,until:3},turn:1,ally:0};
  const html=figure({id},true);
  assert(html.includes(awakeImg(id))&&html.includes(api.cels(id,true,true)));
  assert(!html.includes(api.cels(id,true,false)));
  assert(figure({id},false).includes(api.cels(id,false,false)));
  B=null
 }
 // Simulate both network orders, inactive hosts and malformed sheets.
 for(const first of [false,true]){
  const flags=new Set(),host={classList:flags};
  for(const alt of [first,!first]){
   const image={classList:{contains:k=>k==='restFrames'},isConnected:true,naturalWidth:640,naturalHeight:640,
    closest:s=>s==='.crownedFrames'?alt:host};
   const flag=alt?'crownDrawn':'restDrawn';
   for(const props of [{naturalWidth:0},{naturalHeight:360},{naturalWidth:555,naturalHeight:555},{isConnected:false}]){
    loaded({...image,...props});assert(!flags.has(flag))
   }
   motionLow=true;loaded(image);motionLow=false;assert(!flags.has(flag));
   loaded(image);assert(flags.has(flag));
   assert.equal(flags.size,alt===first?1:2)
  }
 }
 console.log(speciesTotal+' spirits, 16 Crowned and 3 Awakened forms passed. Checked both teams, CSS and canvas poses, reduced motion and independent load order.')
}
vm.runInContext('('+test.toString()+')()',context);
