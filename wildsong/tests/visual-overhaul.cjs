// Verify the new visual pack, island mapping, fallback behaviour and
// presentation-only camera lifecycle without altering campaign state.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'visual-overhaul.js'),'utf8');
const requested=[],animated=[];
const elements=Object.fromEntries(['cinemaBackplate','cinemaAir','cinemaImpact'].map(k=>[k,{style:{},animate(frames,options){animated.push([k,frames,options])}}]));
const context={S:{i:0,area:'coast'},islandDrawing:(key,dir)=>{requested.push([key,dir]);return key},motionLow:false,quick:false,
 $:()=>({querySelector:k=>elements[k.slice(1)]}),battleMotion:{duration:635}};
const visual=vm.runInNewContext(source+'\nwildfrontVisual',context);
const catalog=fs.readFileSync(path.join(root,'catalog.js'),'utf8');
for(let i=0;i<8;i++){
 context.S.i=i;
 for(const group of ['arena','nature','landmark','village','keeper']){
  const file='premium/'+group+'-'+i+'.webp';
  assert(catalog.includes(JSON.stringify(file)),file);
  const data=fs.readFileSync(path.join(root,file));
  assert.equal(data.subarray(0,4).toString(),'RIFF');assert.equal(data.subarray(8,12).toString(),'WEBP')
 }
 assert.equal(visual.prop({id:'gym'},i),'landmark-'+i);
 assert.equal(visual.prop({id:'home'},i),'village-'+i);
 assert.equal(visual.prop({id:'heal'},i),null);
 assert.equal(visual.person(i+8),'keeper-'+i);
 assert.equal(visual.keeperUrl(i+8),'premium/keeper-'+i+'.webp');
 assert(visual.battleLayers(i).includes('cinemaIsland'+i));
}
for(let i=0;i<9;i++){assert(catalog.includes('"premium/hero-'+i+'.webp"'));assert.equal(visual.hero(Math.floor(i/3),i%3),'hero-'+i)}
assert(!visual.battleLayers(9).includes('cinemaIsland'));
for(const id of [4,5,6,7,...Array.from({length:68},(_,i)=>i+16)]){
 const file='premium/cast-'+id+'.webp';
 assert.equal(visual.person(id),'cast-'+id);
 assert.equal(visual.personUrl(id),file);
 assert(catalog.includes(JSON.stringify(file)),file);
 assert.equal(fs.readFileSync(path.join(root,file)).subarray(8,12).toString(),'WEBP')
}
const artIndex=JSON.parse(fs.readFileSync(path.join(root,'art-index.json'))).art;
const distinct=new Set();
for(let id=4;id<=83;id++){
 for(const facing of [0,1,3]){
  const key=id+(facing===0?'':'-side'),file='people-map/'+key+'.webp';
  assert.equal(visual.fieldPersonUrl(id,facing),file);
  assert.equal(visual.fieldPerson(id,facing),key);
  assert(catalog.includes(JSON.stringify(file)));
  const [pack,start,len]=artIndex[file];
  const b=fs.readFileSync(path.join(root,pack)).subarray(start,start+len);
  assert.equal(b.subarray(0,4).toString(),'RIFF');
  assert.equal(b.subarray(8,16).toString(),'WEBPVP8X');
  assert(b[20]&16,'transparent sprite '+file);
  if(facing!==3)distinct.add(require('node:crypto').createHash('sha256').update(b).digest('hex'))
 }
}
assert.equal(distinct.size,160);
for(let id=4;id<=83;id++){
 for(const [face,step,suffix] of [[0,true,'front-step'],[1,false,'side-idle'],[2,false,'back'],[2,true,'back-step']]){
  const file='people-motion/'+id+'-'+suffix+'.webp';
  assert.equal(visual.fieldPoseUrl(id,face,step),file);
  assert.equal(visual.fieldPose(id,face,step?1:0,Math.PI/2),id+'-'+suffix);
  assert(catalog.includes(JSON.stringify(file)));
  const [pack,start,len]=artIndex[file],b=fs.readFileSync(path.join(root,pack)).subarray(start,start+len);
  assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,16).toString(),'WEBPVP8X');assert(b[20]&16,file);
  distinct.add(require('node:crypto').createHash('sha256').update(b).digest('hex'))
 }
 assert.equal(visual.fieldPoseUrl(id,1,false),visual.fieldPoseUrl(id,3,false));
 assert.equal(visual.fieldPose(id,3,1,Math.PI/2),id+'-side')
}
assert.equal(distinct.size,480);
context.motionLow=true;assert.equal(visual.fieldPose(4,2,1,Math.PI/2),'4-back');context.motionLow=false;
assert.equal(visual.look(1,1,1,0),2);assert.equal(visual.look(1,1,2,1),3);
assert.equal(visual.walker(-1,0,1000,4).facing,1);
assert.equal(visual.person(84),null);
context.S.area='vault';assert.equal(visual.prop({id:'gym'},0),null);
const before=JSON.stringify(context.S);
visual.battlePan({d:1,heavy:true,blocked:false},true);
assert.equal(animated.length,3);assert(animated.every(([,frames,options])=>frames.length>=4&&options.duration===1320));
assert.equal(JSON.stringify(context.S),before);
context.motionLow=true;visual.battlePan({d:1,heavy:true},false);assert.equal(animated.length,3);
console.log('480 transparent field illustrations, all eight islands, complete directional cast and walk cycles, fallback and reduced-motion battle camera passed.');
