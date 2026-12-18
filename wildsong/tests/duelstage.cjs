// Campaign presentation should use the same moves, damage forecast and
// actor identities as the underlying battle. Simulate the UI without a browser.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const index=read('index.html');
assert(index.includes('duelstage.css')&&index.includes('duelstage.js'));
const files=Array.from(index.matchAll(/<script src="([^"?]+)/g),m=>m[1]);
const elements={};
function element(){
 return {style:{setProperty(){}},dataset:{},classList:{toggle(){}},children:[],setAttribute(){},
  append(el){this.children.push(el);el.parent=this},
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(el=>this!==el)},
  getContext(){return this},querySelector(){return null},fillRect(){},drawImage(){},animate(){return {}}}
}
const context=vm.createContext({
 console,assert,performance,setTimeout:f=>f(),clearTimeout(){},requestAnimationFrame(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:3,localStorage:{getItem(){},setItem(){}},
 document:{getElementById:id=>elements[id]??=element(),createElement:element}
});
for(const mod of files)vm.runInContext(read(mod),context,{filename:mod});
async function test(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=popup=()=>{};
 fx=async()=>{};animate=()=>({});motionLow=true;Math.random=()=>.5;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.taught=1;S.flags.firstWild=true;
 const initial=JSON.stringify(S);
 function match(kind,foe){
  mode='map';busy=false;closeUI();B=null;S=JSON.parse(initial);
  S.team=[joinCrew(make(6,35),'Bellhaven')];S.team[0].skills=['tap','soft','b5','s6'];
  startBattle(kind,[foe],44,'Exhibition');B.intent='tap';updateBattle()
 }
 for(const kind of ['wild','gym','legend']){
  match(kind,kind==='legend'?49:12);
  const untouched=JSON.stringify(S);
  assert(screenEl.innerHTML.includes('campaignDuel'));
  assert($('match').innerHTML.includes('Turn 1'));
  assert($('allyBox').innerHTML.includes(name(ally())));
  assert($('foeBox').innerHTML.includes(practiceHint()));
  assert($('foeBox').innerHTML.includes('tacticsMenu()'));
  const commands=$('commands').innerHTML;
  for(const key of moveChoices()){
   assert(commands.includes('data-move="'+key+'"'));
   assert(commands.includes(duelStageArt.card(moves[key].t)));
  }
  assert.equal(duelStageArt.enter(kind),undefined);
  motionLow=false;
  const field=$('field');
  let opening;
  const append=field.append;
  field.append=el=>{opening=el};
  duelStageArt.enter(kind);
  assert.match(opening.innerHTML,kind==='gym'?/duelFaces/:/wildSlice/);
  assert(!/undefined|NaN/.test(opening.innerHTML));
  opening=null;quick=true;duelStageArt.enter(kind);assert(!opening);
  field.append=append;quick=false;
  assert.equal(JSON.stringify(S),untouched);
  busy=true;
  const stage=$('stageBank');
  for(const own of [false,true]){
   const actor=own?ally():opponent();
   const technique=moves['s'+actor.id];
   const plate=duelStageArt.cast(own,actor,technique);
   assert.equal(stage.children.length,1);
   assert(plate.innerHTML.includes(attackArt(actor.id)));
   assert(plate.innerHTML.includes(technique.name));
   assert(plate.innerHTML.includes('battle/'+technique.t+'.webp'));
   updateBattle();assert.equal(stage.children.length,1);
   plate.remove();assert.equal(stage.children.length,0);
   motionLow=true;assert(!duelStageArt.cast(own,actor,technique));motionLow=false
  }
  await attack(true,'soft');
  assert.equal(stage.children.length,0);assert.equal(ally().used.soft,1);
  busy=false;motionLow=true
 }
 assert.equal(new Set(types.map((_,t)=>duelStageArt.card(t))).size,10);
 console.log('Campaign duel openings, ten elemental cards, active moves, forecasts, redraws, reduced motion and quick mode passed.')
}
vm.runInContext('('+test.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1})
