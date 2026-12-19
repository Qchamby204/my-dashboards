'use strict';
// Fault-injection uses real turn(), reward, save, victory dialogs and map
// state. Never retry a turn or grant rewards a second time after a visual error.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const nodes={},storage=new Map(),warnings=[];
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty(){}},dataset:{},classList:{toggle(){},remove(){}},setAttribute(){},append(){},getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this}});
const context=vm.createContext({console:{...console,warn:(...a)=>warnings.push(a[0])},assert,performance,setTimeout:f=>f(),clearTimeout(){},innerWidth:390,innerHeight:844,devicePixelRatio:2,document:{getElementById:id=>nodes[id]??=element(),createElement:element},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
for(const [,script] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
async function run(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=()=>{};animate=()=>({});motionLow=true;Math.random=()=>.61;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();S.flags.firstWild=S.flags.taught=true;S.safe=100;S.team=[joinCrew(make(6,60),'Bellhaven')];S.team[0].skills=['tap','soft','b5','s6'];const fixture=JSON.stringify(S);
 const initial={cast:duelStageArt.cast,down:battleCoda.down,impact:frontierLife.impact,strike:strikeMark,popup:battleFeedback};
 let outcomes=[];
 for(const variant of ['normal','knockout','strike','impact','card','feedback','all']){
  S=JSON.parse(fixture);showMap();closeUI();const d=roadPatrol.data(20);chapterState().challenger=20;startBattle('road',d.ids,d.level,d.title,false,null,{routeId:20});B.index=B.foes.length-1;B.foes.forEach((m,i)=>m.hp=i===B.index?1:0);B.intent='tap';B.them=side();B.h=4;
  const coins=S.coins,tonic=S.items.tonic;
  const err=()=>{throw Error('Injected presentation failure '+variant)};
  fx=variant==='strike'||variant==='all'?async()=>err():async()=>{};
  battleCoda.down=variant==='knockout'||variant==='all'?err:initial.down;
  frontierLife.impact=variant==='impact'||variant==='all'?err:initial.impact;
  duelStageArt.cast=variant==='card'||variant==='all'?err:initial.cast;
  battleFeedback=variant==='feedback'||variant==='all'?err:initial.popup;
  strikeMark=variant==='all'?err:initial.strike;
  await turn('move','tap');
  assert.equal(B,null,variant+' must finish combat');assert.equal(S.battle,null);assert(!busy);assert.equal(mode,'map');assert(has('trainer20-'));assert(S.coins>coins);assert.equal(S.items.tonic,tonic+2);assert.match(over.innerHTML,/Return to trail/);
  const persisted=loadGame();assert.equal(persisted.battle,null);assert.equal(persisted.coins,S.coins);assert.equal(persisted.items.tonic,S.items.tonic);assert.equal(persisted.flags['trainer20-0'],1);
  nextScene();assert(!over.innerHTML);const before=JSON.stringify(S);await turn('move','tap');assert.equal(JSON.stringify(S),before,'stale tap after victory cannot grant another reward');
  outcomes.push({variant,reward:S.coins-coins,tonic:S.items.tonic-tonic});
 }
 assert(outcomes.every(x=>x.reward===outcomes[0].reward&&x.tonic===2));console.log('Seven normal and injected-effect final-KO paths completed, saved, and returned to the map:',JSON.stringify(outcomes));
}
vm.runInContext('('+run+')()',context).then(()=>console.log('Logged presentation failures:',warnings.length)).catch(e=>{console.error(e);process.exitCode=1});
