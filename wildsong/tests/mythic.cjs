// Run with node tests/mythic.cjs. Use the shipping scripts and a minimal DOM.
// No image, frame or cue in these previews should write a slot or roll a hit.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const index=read('index.html');
assert(index.includes('mythic.css'));
function element(){
 const states=new Set(),children={};
 return {value:'Rowan',dataset:{},style:{setProperty(){}},classList:{
   toggle(k,v){v?states.add(k):states.delete(k)},contains:k=>states.has(k)
  },
  querySelector:k=>children[k]??=element(),getContext(){return this},
  append(){},remove(){},setAttribute(){},drawImage(){},fillRect(){},animate(){return {}}
 }
}
const nodes={},storage={};
const context=vm.createContext({
 console,assert,performance,setTimeout:f=>f(),clearTimeout(){},innerWidth:390,innerHeight:844,devicePixelRatio:1,
 document:{getElementById:id=>nodes[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage[k]=v,getItem:k=>storage[k]||null}
});
for(const [,src] of index.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});
async function run(){
 const ids=[49,50,51,52,53,54,123,132,141,276,277,278,279,280,281,282];
 assert.equal(names.map((_,id)=>id).filter(mythicArt).join(),ids.join());

 Math.random=()=>{throw Error('Art consumed a battle roll')};
 S={caught:[],flags:{},team:[]};
 let depth=0,ops=[];
 const z=new Proxy({save(){depth++},restore(){assert(--depth>=0)}},{
  get(o,key){return o[key]??((...args)=>{
   assert(args.every(Number.isFinite),key+' received invalid coordinates');
   if(key==='ellipse')assert(args[2]>=0&&args[3]>=0);
   ops.push([key,...args])
  })}
 });
 function traceImpact(id,phase){
  ops=[];signatureStrike(z,id,147,83,47,phase);assert.equal(depth,0);
  return JSON.stringify(ops)
 }
 const animations=new Set(),emblems=new Set();
 for(const id of ids){
  const portrait=crownPicture(id,false);
  assert.doesNotMatch(portrait,/<img|<svg|undefined/);
  assert(!portrait.includes(names[id]));
  over.innerHTML='hidden';crownedView(id);assert.equal(over.innerHTML,'hidden');
  const preview=crownPicture(id);
  assert(preview.includes(wildlingSrc(id)));assert(!preview.includes(radianceArt(id)));
  const seal=mythicHalo(id);assert.match(seal,/aria-hidden="true"/);
  emblems.add(seal.match(/<path d="([^"]+)/)[1]);
  for(const own of [true,false]){
   const html=spiritFigure({id},own);
   assert(html.includes(seal)&&html.includes('guardShell'));
   assert.doesNotMatch(html,/undefined|NaN/);
   assert.equal((html.match(/ mirror/g)||[]).length,own?4:0);
   for(const src of [wildlingSrc(id),coilArt(id),attackArt(id),radianceArt(id)])assert(html.includes('src="'+src+'"'),src)
  }
  if(id===50)S.flags.orisonFreed=true;else S.caught.push(id);
  const snapshot=JSON.stringify(S);crownedView(id);
  const html=over.innerHTML;
  for(const part of [radianceArt(id),attackArt(id,true),coilArt(id,true),moves['s'+id].name,'trialStrike'])assert(html.includes(part),part);
  motionLow=true;crownedView(id);
  assert.match(over.innerHTML,/aria-pressed="false"/);assert.doesNotMatch(over.innerHTML,/trialStrike/);
  assert.match(mythicHalo(id),/mythSeal still/);motionLow=false;
  quick=true;assert.match(mythicHalo(id),/mythSeal still/);quick=false;
  assert.equal(JSON.stringify(S),snapshot);
  for(const t of [-.1,0,1,1.1])assert.equal(traceImpact(id,t),'[]');
  const sample=traceImpact(id,.44);
  assert.equal(traceImpact(id,.44),sample);assert.notEqual(sample,traceImpact(id,.81));
  assert(ops.length>5);animations.add(sample);
  for(let k=1;k<25;k++)traceImpact(id,k/25)
 }
 assert.equal(animations.size,16);assert.equal(emblems.size,16);
 assert.equal(mythicHalo(6),'');assert.doesNotMatch(spiritFigure({id:15},false),/mythSeal/);
 assert.match(crownFigure({id:49,glow:true,starTide:true},true),/starTide shiny/);
 // Enter two real battles. Cross the threshold with no animation clock,
 // save and reload, and check both sides via the normal attack path.
 let seed=73;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=()=>{};sizeMap=()=>{};popup=()=>{};drawNotes=()=>{};
 choice=1;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 motionLow=true;quick=true;
 for(const id of [51,276]){
  closeUI();B=S.battle=null;showMap();
  S.team=[make(280,40)];restoreCrew(S);
  startBattle('legend',[id],40,'Test',true);
  assert(!$('field').classList.contains('mythAwake'));
  assert($('enemy').innerHTML.includes(radianceArt(id)));
  const actor=$('friend').querySelector('.ccActor');
  const snapshot=JSON.stringify(S);
  await fx(true,moves.s280);assert(actor.classList.contains('mythRaised'));
  await fx(true,moves.soft);assert(!actor.classList.contains('mythRaised'));
  await fx(true,finaleMove(280));assert(actor.classList.contains('mythRaised'));
  assert.equal(JSON.stringify(S),snapshot);
  opponent().hp=Math.floor(maxhp(opponent())/2);await turn('guard');
  assert(B.lowCall&&$('field').classList.contains('mythAwake'));
  assert.equal(!!B.descent,id>=276);
  B.us.prior='s280';save();
  $('field').classList.toggle('mythAwake',false);
  delete $('friend').dataset.id;S=loadGame();resume();
  assert($('field').classList.contains('mythAwake'));
  assert($('friend').innerHTML.includes('mythRaised'))
 }
 console.log('16 distinct seals and signatures, four poses on both sides, locked and bonded portraits, phase changes and battle resume passed.')
}
vm.runInContext('('+run.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
