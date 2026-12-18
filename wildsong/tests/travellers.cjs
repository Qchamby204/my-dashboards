// Run node tests/travellers.cjs on a build, or supply the unpacked art root during production.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file));
const unpacked=process.argv[2],{art}=JSON.parse(read('art-index.json')),packs=new Map();
const src=id=>'travellers/'+id+'.webp',seen=new Set();
function verify(file,aliases=[]){
 let image;
 if(unpacked)image=fs.readFileSync(path.join(unpacked,file));
 else{
  assert(art[file],file);
  const [bundle,start,size]=art[file];
  if(!packs.has(bundle))packs.set(bundle,read(bundle));
  image=packs.get(bundle).subarray(start,start+size);
  assert.equal(image.length,size,file);
  for(const name of aliases)assert.deepEqual(art[name],art[file],name)
 }
 assert.equal(image.toString('ascii',8,12),'WEBP',file);
 assert.equal(image.readUInt32LE(4)+8,image.length,file);
 seen.add(file)
}
if(!unpacked)assert.match(read('index.html').toString(),/src="travellers\.js/);
let current='',loaded=0;
const S={steps:0},rideFrames={};
const context=vm.createContext({
 S,art:{},performance,rideFrames,mount:()=>current,$:()=>({getContext(){}}),
 Image:class{constructor(){this.naturalWidth=144;loaded++}}
});
const run=source=>vm.runInContext(source,context);
for(const file of ['islands.js','travellers.js','field.js'])vm.runInContext(read(file).toString(),context,{filename:file});
run("for(let i=4;i<=83;i++)deferArt(folk,i,'old-'+i)");
assert.equal(loaded,0);
for(let id=4;id<=83;id++){
 const sprite=run('folk['+id+']');
 assert.equal(sprite.src,src(id));assert.equal(sprite,run('folk['+id+']'));verify(sprite.src)
}
assert.equal(loaded,80);
context.prepareWalk();
for(let k=0;k<9;k++)verify(src('w'+k),['walk/'+k+'.webp']);
for(const direction of [0,1,2,3]){
 const facing=direction===3?1:direction,base=facing*3;
 run('dir='+direction+';clock=0');
 assert.equal(context.walkFrame(0).src,src('w'+(base+1)));
 run('clock=stepMs/2');
 for(S.steps=0;S.steps<2;S.steps++)assert.equal(context.walkFrame(0).src,src('w'+(base+2*S.steps)));
 run('motionLow=true');
 assert.equal(context.walkFrame(0).src,src('w'+(base+1)));
 run('motionLow=false')
}
for(const kind of ['fly','run','swim']){
 current=kind;
 rideFrames[kind]=[0,1,2].map(dir=>({src:src(kind+'-'+dir),naturalWidth:320}));
 for(const facing of [0,1,2]){
  const key=kind+'-'+facing,rest=rideFrames[kind][facing],aliases=['rides/'+key+'.webp'];
  if(kind==='swim')aliases.push('first/'+key+'.webp');
  verify(rest.src,aliases);
  run('dir='+facing+';clock=1;motionLow=true');
  const before=loaded;
  assert.equal(context.walkFrame(180),rest);
  assert.equal(loaded,before);
  run('motionLow=false');
  const frames=new Set();
  for(let t=0;t<=800;t+=20)frames.add(context.walkFrame(t).src);
  assert.deepEqual(frames,new Set([rest.src,src(key+'-2'),src(key+'-3')]));
  assert.equal(loaded,before+2);
  for(const frame of frames)verify(frame);
  run('clock=0');
  if(kind!=='fly')assert.equal(context.walkFrame(180),rest);
  if(facing===1){
   run('dir=3;clock=1');
   assert(frames.has(context.walkFrame(180).src));
   assert.equal(loaded,before+2)
  }
 }
}
assert.equal(seen.size,116);
console.log('Travellers passed. All 80 townspeople, 9 walking frames and 27 mounted frames, lazy loading and reduced motion.');
