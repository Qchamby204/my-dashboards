// The Field guide can preview a discovered wildling without opening a battle.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const nodes={};
function node(){
 const states=new Set();
 return {dataset:{},isConnected:true,style:{setProperty(){}},append(){},getContext(){return this},
  fillRect(){},drawImage(){},querySelector(){return null},setAttribute(k,v){this[k]=v},
  classList:{add:k=>states.add(k),remove:(...keys)=>keys.forEach(k=>states.delete(k)),
   contains:k=>states.has(k),toggle(k){if(states.delete(k))return false;states.add(k);return true}}}
}
const context=vm.createContext({console,assert,node,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:2,
 document:{getElementById:id=>nodes[id]??=node(),createElement:node},
 localStorage:{getItem(){return null},setItem(){assert.fail('Preview changed a save')}}});
for(const [,src] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});
async function run(){
 S={i:0,crests:0,area:'coast',flags:{},team:[],reserve:[],seen:[],caught:[],battle:{turn:4}};
 Math.random=()=>assert.fail('Preview consumed a roll');
 let pending,draws=0,steps=0,calls=0;
 requestAnimationFrame=f=>{assert(!pending);pending=f};
 const tick=ms=>{const f=pending;pending=null;f(ms*(quick?.62:1))};
 const z=new Proxy({},{get:()=>()=>{draws++;return z}});
 const canvas={clientWidth:350,clientHeight:250,getContext:()=>z};
 cry=()=>calls++;
 for(let id=1;id<=speciesTotal;id++){
  const hidden=folioPortrait(id,false,guideBackdrop(id));
  assert.match(hidden,/entryScene unknown/);
  assert(!hidden.includes(names[id])&&!hidden.includes(attackArt(id)));
  assert.doesNotMatch(hidden,/presence\/|guideStride|showPose|<button|<canvas/);
  const stage=node(),play=node(),pose=node();
  play.closest=pose.closest=()=>stage;pose.disabled=true;
  await guideStride(play,id);assert(!pending);
  S.seen=[id];
  const before=JSON.stringify(S);
  const hit={naturalWidth:450,complete:id%2===0,animate:()=>({cancel(){}})};
  const actor={animate(frames,options){
   assert.deepEqual(frames,motionFrames(id,-1,strideFor(id),.32));
   assert(options.duration>0&&options.duration<=800);steps++
  }};
  stage.querySelector=s=>({'.displayPose':hit,'.firstStrike':hit,'.firstPortrait':hit,
   '.firstCoil':hasWindupArt(id)?hit:null,'.folioActor':actor,'.changePose':pose,'.firstSpark':canvas})[s];
  over.querySelector=s=>s==='.folioTheatre'?stage:null;
  quick=id%2===0;motionLow=false;
  entry(id,true);
  const markup=over.innerHTML;
  if(!hit.complete){assert(pose.disabled);hit.onload()}
  assert(!pose.disabled);
  assert(markup.includes(battlePresence.cels(id,false)));
  assert.equal((markup.match(/src="presence\//g)||[]).length,1);
  assert(markup.includes(moves['s'+id].name)&&markup.includes(attackArt(id)));
  assert.equal(markup.includes('class="firstCoil"'),hasWindupArt(id));
  assert(!markup.includes('crownedView('),'No alternate form until bonded');
  showPose(pose,id);assert(stage.classList.contains('showPose'));
  const prior=calls,start=draws;
  await guideStride(play,id);await guideStride(play,id);
  assert(!stage.classList.contains('showPose'));assert(play.disabled);
  tick(0);assert(stage.classList.contains('winding'));
  tick(420);assert(stage.classList.contains('striking')&&draws>start);
  tick(710);assert(stage.classList.contains('winding'));
  tick(1100);assert(!pending&&!play.disabled&&calls===prior+1);
  await guideStride(play,id);stage.isConnected=false;tick(50);
  assert(!pending&&!play.disabled&&calls===prior+1);
  stage.isConnected=true;motionLow=true;
  entry(id,true);
  assert.doesNotMatch(over.innerHTML,/guideStride|firstSpark|firstCoil|restFrames/);
  assert(over.innerHTML.includes('showPose(this,'+id+')'));
  await guideStride(play,id);assert(!pending);
  assert.equal(JSON.stringify(S),before);
  S.seen=[];motionLow=false
 }
 assert.equal(steps,2*speciesTotal);
 console.log('Field guide passed for '+speciesTotal+' wildlings. Checked discovery, idle sheets, signatures, quick and reduced motion, cancellation and save isolation.')
}
vm.runInContext('('+run.toString()+')()',context).catch(error=>{console.error(error);process.exitCode=1});
