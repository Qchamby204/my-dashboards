// Run node tests/trail-run.cjs. Exercise real title controls and battle callbacks.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=read('index.html');
assert(html.includes('href="isles.css'));
const elements={};
function node(id){
 const classes=new Set();
 return {id,value:'',dataset:{},style:{setProperty(){}},isConnected:true,
  classList:{add:k=>classes.add(k),remove:(...keys)=>keys.forEach(k=>classes.delete(k)),
   contains:k=>classes.has(k),toggle(k,set=!classes.has(k)){if(set)classes.add(k);else classes.delete(k);return set}},
  set innerHTML(markup){
   this.markup=markup
  },
  get innerHTML(){return this.markup||''},
  setAttribute(k,v){this[k]=v},closest(){return this},remove(){},append(){},scrollIntoView(){},
  focus(){document.activeElement=this},getContext(){return this},fillRect(){},drawImage(){},
  querySelector(){return this},animate(){return {cancel(){}}}
 }
}
const document={getElementById:id=>elements[id]??=node(id),createElement:node,activeElement:node('title')};
const context=vm.createContext({console,assert,document,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:3,artFiles:JSON.parse(read('art-index.json')).art,
 localStorage:{getItem(){return null},setItem(){assert.fail('Trials wrote to storage')}}});
for(const [,src] of html.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});

async function exercise(){
 const trio=[3,6,9],click=id=>{assert(over.innerHTML.includes('id="'+id+'"'),'missing '+id);return $(id).onclick()};
 const campaign={team:[{id:3,first:true}],i:7,battle:{kind:'legend',turn:5},flags:{trainerElite207:1},reserve:[],caught:[3],seen:[3],crests:7,starter:1};
 const saved=JSON.stringify(campaign);
 function untouched(){
  assert.equal(mode,'title');assert.equal(B,null);assert.equal(circuitWins.size,0);
  assert.equal(JSON.stringify(campaign),saved);if(S)assert.equal(S,campaign)
 }
 function checkBoard(i,used,stars){
  assert(over.innerHTML.includes('class="runPane"'));assert(over.innerHTML.includes(areas[i].n));
  assert.equal(over.innerHTML.includes('id="trNext"'),used.length===0);
  assert.equal(over.innerHTML.includes('id="trRoad1"'),used.length!==2);
  if(used.length)assert(over.innerHTML.includes('Match '+(used.length+1)+' of 3 · '+stars+' star'));
  for(const id of trio){
   const tag=over.innerHTML.match(new RegExp('<button id="trPick'+id+'"[^>]*>'))?.[0];
   assert(tag);assert.equal(tag.includes('disabled'),used.includes(id));
   if(used.includes(id)){const sheet=over.innerHTML;click('trPick'+id);assert.equal(over.innerHTML,sheet)}
  }
  untouched()
 }
 async function play(i,round,id,hard,seed){
  const t=trailRun.choice({i,round,seed},hard);
  assert.equal(t.captain,round===2);
  assert.equal(t.hp,round===2?120:hard?90:150);
  if(round===2){assert.equal(t.title,trailCircuit.data(i).name);assert.equal(t.foe,trailCircuit.data(i).ids[0])}
  else click('trRoad'+Number(hard));
  assert(over.innerHTML.includes(t.title));assert(over.innerHTML.includes(names[t.foe]));
  assert(over.innerHTML.includes(t.hp+' HP'));
  click('trPick'+id);assert.match(over.innerHTML,/trialFight/);
  assert.equal($('trialTagThem').textContent,t.title+' · '+types[affinity[t.foe]]);
  const s={...exhibitionState(i,id,t.foe),hp:t.hp,runTitle:t.title,runCaptain:t.captain,runRound:round,runHard:hard};
  while(s.hp&&s.rival&&s.round<18){
   const intent=trailRun.intent(s);
   assert.equal($('trialTell').textContent.split(' · ')[0],intent.ward?'Ward':intent.heavy?'Heavy hit':'Quick hit');
   assert.equal(parseInt($('trialNumUs').textContent),s.hp);
   assert.equal(parseInt($('trialNumThem').textContent),s.rival);
   const action=intent.heavy?1:s.sparks>=2?2:intent.ward?1:0;
   assert(!$('trialAction'+action).disabled);
   const out=trialOutcome(s,action);
   await click('trialAction'+action);
   Object.assign(s,{hp:out.hp,rival:out.rival,sparks:out.sparks,round:s.round+1})
  }
  assert.equal(s.rival,0,JSON.stringify(s));untouched();return s.round
 }
 // Open with no save. Island arrows wrap, and a cancelled turn never
 // consumes a partner or leaks its delayed result to the next board.
 assert(!S);islandTour();click('trPreview');checkBoard(0,[],0);
 click('trPrev');checkBoard(7,[],0);click('trNext');checkBoard(0,[],0);
 click('trRoad1');click('trPick3');const strike=click('trialAction0');click('isleExit');await strike;
 checkBoard(0,[],0);assert(!S);assert(over.innerHTML.includes('90 HP'));
 click('trPick3');
 for(let n=0;n<12&&over.innerHTML.includes('trialFight');n++)await click('trialAction0');
 assert.match(over.innerHTML,/Try again/);checkBoard(0,[],0);assert(!S);
 back();assert.match(over.innerHTML,/islePage/);back();assert.equal(over.innerHTML,'');
 // A saved adventure with a suspended encounter must stay completely intact.
 S=campaign;trailRun.open();
 for(const mask of [0,1,2,3])for(let i=0;i<8;i++){
  const used=[];let stars=0,turns=0;
  quick=mask===2;motionLow=mask===1;
  for(let round=0;round<3;round++){
   checkBoard(i,used,stars);
   const hard=!!(mask&(1<<round)),id=trio[(i+round+mask)%3];
   if(i===2&&round===1){
    click('trPick'+id);back();checkBoard(i,used,stars)
   }
   turns+=await play(i,round,id,hard,0);
   stars+=hard?2:1;used.push(id)
  }
  assert(over.innerHTML.includes(stars+' of 5 stars'));
  assert(over.innerHTML.includes('Three wins in '+turns+' rounds'));
  assert(over.innerHTML.includes((mask?8:i+1)+' of 8 islands cleared'));
  assert.equal(over.innerHTML.includes('Perfect run'),mask===3);
  click('trContinue');checkBoard((i+1)%8,[],0)
 }
 // Replay on the same island with a new set of opponents. A lower
 // replay score must not overwrite the best result in this session.
 assert(over.innerHTML.includes('Best 5/5'));
 for(let round=0;round<3;round++)await play(0,round,trio[round],false,0);
 click('trAgain');checkBoard(0,[],0);assert(over.innerHTML.includes('Best 5/5'));
 assert.notEqual(trailRun.choice({i:0,round:0,seed:1},false).title,trailRun.choice({i:0,round:0,seed:0},false).title);
 for(let round=0;round<3;round++)await play(0,round,trio[round],round===1,1);
 back();assert.equal(over.innerHTML,'');untouched();
 console.log('PASS: 102 Trail Run wins across 8 islands and all 4 route combinations, defeat, cancellation, partner locks, replay, scores and campaign isolation.')
}
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
