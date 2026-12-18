// Opening continuity under slow, reversed or failed artwork loads. Test the
// actual handoff logic with fixed field dimensions and a manual decode clock.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function encounter({kind='wild',width=390,height=510,dpr=3,coast=true,cached=false,blockedCanvas=false}={}){
 const copies=[],timers=[],sprites={},tags=[];
 class Element{
  constructor(tag){
   tags.push(tag);this.style={setProperty(){}};this.className='';this.dataset={};this.children=[];
   this.classList={contains:c=>this.className.split(' ').includes(c),add:c=>this.className+=' '+c};
   this.isConnected=true;this.naturalWidth=0;
   this.decode=()=>new Promise((yes,no)=>{this.ready=()=>{this.naturalWidth=240;yes()};this.fail=no})
  }
  set innerHTML(html){
   if(!html.includes('class="wildRush"'))return;
   const rush=new Element('span');rush.className='wildRush';this.append(rush);sprites.rush=rush;
   for(const name of ['arrivalThumb','arrivalStrike']){
    assert(html.includes('class="'+name+'"'));
    const img=new Element('img');img.className=name;rush.append(img);sprites[name]=img;
    if(cached){img.complete=true;img.naturalWidth=288}
   }
  }
  querySelector(q){return this.children.find(n=>n.isConnected&&(q==='img'||q.slice(1).split('.').every(c=>n.classList.contains(c))))||null}
  append(n){this.children.push(n)}
  prepend(n){this.children.unshift(n)}
  addEventListener(evt,f){this[evt]=f}
  setAttribute(k,v){this[k]=v}
  remove(){this.isConnected=false;this.children.forEach(c=>c.remove())}
  cloneNode(){return new Element('img')}
  getContext(){return {drawImage:(...args)=>{if(blockedCanvas)throw Error('no canvas');copies.push(args)}}}
 }
 const field=new Element('field'),enemy=new Element('enemy'),actor=new Element('actor'),idle=new Element('img');
 actor.className='actor';idle.className='idle';actor.append(idle);enemy.append(actor);
 if(cached)idle.naturalWidth=360;
 field.clientWidth=width;field.clientHeight=height;
 const blades=new Element('blades');blades.naturalWidth=880;
 const world={width:width*dpr,height:(height+218)*dpr};
 const state={S:{i:3},B:{kind,turn:1},seq:6,quick:false,motionLow:false,
  $:id=>({field,enemy,world})[id],document:{createElement:k=>new Element(k)},
  setTimeout:(f,ms)=>timers.push({f,ms}),onMainland:()=>coast,
  harbourIllustrations:new Map([['architecture/3-grass.webp',blades]]),
  ally:()=>({id:1}),opponent:()=>({id:10,lv:5}),types:['Plain','Bloom','Blaze','Tide','Gale'],
  name:()=> 'Chirrup',wild:()=>kind!=='road',legendFight:()=>kind==='legend',
  attackArt:id=>'strike-'+id,wildlingThumb:id=>'cards/'+id+'.webp',ico:()=>'',jewelIcons:[],
  affinity:{1:1,10:4},accents:{4:'#abcdef'},cols:{4:'#cdefed'},
  showRival(){
   const el=new Element('div'),face=new Element('div'),art=new Element('img');
   el.className='versus';face.className='duelFaces other';face.append(art);el.append(face);field.append(el);
   sprites.rival=face;sprites.art=art
  }
 };
 const open=vm.runInNewContext(source('duelstage.js')+'\nduelStageArt.enter',state);
 const enter=()=>{
  const before=JSON.stringify([state.B,state.S]);open(kind);
  assert.equal(JSON.stringify([state.B,state.S]),before);
  return field.querySelector('.versus')
 };
 return {enter,copies,timers,sprites,state,actor,idle,tags}
}
async function test(){
 for(const [width,height,dpr] of [[320,315,2],[390,530,3],[844,296,2],[1363,611,1],[2560,1200,2]]){
  const {enter,timers,sprites,copies,actor}=encounter({width,height,dpr,cached:true});
  const el=enter(),shot=el.querySelector('.arrivalWorld');
  assert.equal(el['aria-hidden'],'true');assert(el.classList.contains('fromCoast'));
  assert.equal(el.children.filter(n=>n.classList.contains('arrivalGrass')).length,2);
  assert.equal(copies.length,1);
  const [world,x,y,w,h,dx,dy,W,H]=copies[0];
  assert(x>=0&&y>=0&&x+w<=world.width&&y+h<=world.height);
  assert.equal(w/h,world.width/world.height);assert.equal(x+y,0);assert.equal(W,shot.width);assert.equal(H,shot.height);
  assert(W*H<572000);assert.equal(dx+dy,0);
  assert.equal(sprites.rush.dataset.portrait,'1');assert(!actor.querySelector('.arrivalStand'));
  assert.equal(timers.length,1);assert.equal(timers[0].ms,960);timers[0].f();assert(!el.isConnected)
 }
 for(const first of ['attack','thumb','failure','dismiss','change','replaced']){
  const {enter,sprites,actor,idle,state}=encounter();
  const el=enter(),{arrivalThumb:small,arrivalStrike:large,rush}=sprites;
  const stand=actor.querySelector('.arrivalStand');
  assert.equal(stand.src,'cards/10.webp');assert.equal(rush.dataset.portrait,undefined);
  if(first==='attack'){
   large.ready();await Promise.resolve();small.ready();await Promise.resolve();
   assert.equal(rush.dataset.portrait,'1')
  }else{
   small.ready();await Promise.resolve();assert.equal(rush.dataset.portrait,'0');
   if(first==='dismiss')el.remove();
   if(first==='change')state.seq++;
   if(first==='replaced')state.B={kind:'wild',turn:2};
   if(first==='failure')large.fail(new Error('delayed miss'));else large.ready();
   await Promise.resolve();assert.equal(rush.dataset.portrait,first==='thumb'?'1':'0')
  }
  idle.load();assert(!stand.isConnected)
 }
 const trainer=encounter({kind:'road'});
 const scene=trainer.enter(),{rival,art}=trainer.sprites;
 assert(scene.querySelector('.arrivalWorld'));assert(!scene.querySelector('.arrivalGrass'));
 rival.querySelector('.arrivalRival').ready();await Promise.resolve();assert.equal(rival.dataset.portrait,'0');
 art.ready();await Promise.resolve();assert.equal(rival.dataset.portrait,'1');
 for(const settings of [{coast:false},{width:0},{blockedCanvas:true}]){
  const {enter}=encounter(settings);assert(!enter().querySelector('.arrivalWorld'))
 }
 const legend=encounter({kind:'legend'});assert(!legend.enter().querySelector('.arrivalGrass'));assert.equal(legend.timers[0].ms,1550);
 for(const key of ['motionLow','quick']){
  const {enter,state,timers,copies,tags}=encounter();state[key]=true;
  const count=tags.length;assert(!enter());assert.equal(tags.length,count);assert(!timers.length&&!copies.length)
 }
 console.log('Battle arrival passed five frame sizes, instant dismissal, trainer, legendary, cold cache, missing art, stale decodes, quick and reduced motion.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
