// Run with node tests/keeper-tactics.cjs. Real actors, moves, damage, UI text
// and save reloads. Only the browser environment and animations are stubbed.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"?]+)/g),m=>m[1]);
assert(scripts.includes('keeper-tactics.js'));
const elements={},data=new Map();
const element=()=>({value:'Rowan',style:{setProperty(){}},dataset:{},classList:{toggle(){}},setAttribute(){},append(){},
 getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this}});
const context=vm.createContext({console,assert,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:1,
 document:{getElementById:id=>elements[id]??=element(),createElement:element},
 localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}});
for(const mod of scripts)vm.runInContext(read(mod),context,{filename:mod});
async function checkCounters(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=popup=()=>{};
 fx=async()=>{};animate=()=>({});motionLow=true;Math.random=()=>.5;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.taught=1;S.flags.firstWild=true;
 const initial=JSON.stringify(S);
 function fight(i,kind='gym',ids=areas[i].team){
  mode='map';busy=false;closeUI();B=null;S=JSON.parse(initial);
  S.team=[4,7].map(n=>joinCrew(make(n,35),'Bellhaven'));S.team[0].skills=['tap','soft','b5','s9'];
  S.i=kind==='returnHall'?2:i;S.crests=i;
  startBattle(kind,ids,44,areas[i].keeper,false,null,kind==='returnHall'?{field:i,event:kind}:{});
  B.intent='tap';B.h=0
 }
 const proof=()=>JSON.stringify(S);
 function inspect(){
  const prior=proof();updateBattle();
  for(const k of moveChoices())previewDamage(true,k);
  previewDamage(false,B.intent);tacticsMenu();
  assert(!/undefined|NaN/.test(over.innerHTML));closeUI();assert.equal(proof(),prior,'forecast mutated battle')
 }
 const reload=()=>{save();S=loadGame();resume()};
 for(let i=0;i<8;i++){
  fight(i);
  if(i===0||i===4)B.turn=rhythms[i][0];
  if(i===1)B.us.prior='tap';
  if(i===2){B.us.burn=2;B.h=4}
  if(i===3)B.us.prior='soft';
  if(i===5)B.us.slow=true;
  if(i===7)B.h=4;
  inspect();assert(!B.them.countered);assert(keeperLabel());
  if(i===0||i===4){assert.equal(keeperLabel(),'Guard now');await turn('guard')}
  else if(i===5)await turn('swap',1);
  else await turn('move',i===1?'b5':i===7?'s9':'tap');
  assert(B.lessonDone&&B.them.countered,areas[i].n);inspect();
  assert.equal(keeperLabel(),keeperCounters[i][0]);reload();
  assert(B.lessonDone&&B.them.countered,'saved counter '+i);
  if(i===0)assert(B.us.tailwind);
  if(i===1){
   const hp=ally().hp;answerKeeper('move',moves.b5,false);assert.equal(ally().hp,hp);
   B.turn=3;const enemyHP=opponent().hp;tideHeal();assert.equal(opponent().hp,enemyHP)
  }
  if(i===2){
   assert.equal(B.us.burn,0);opponent().hp=10;assert.equal(arenaHit(false,40,false,moves.tap,true),40);
   B.us.burn=3;afterKeeperHit(false,'');assert.equal(B.us.burn,0)
  }
  if(i===3){
   assert.equal(arenaHit(true,40,false,moves.tap,true),40);
   assert.equal(arenaHit(false,40,false,moves.tap,true),20)
  }
  if(i===4){assert.equal(B.h,4);B.turn=5;arenaHit(false,40,false,moves.tap);assert.equal(B.h,4)}
  if(i===5){assert(!B.us.slow);await attack(false,'b7');assert(!B.us.slow)}
  if(i===6)assert(!B.them.fresh);
  if(i===7){assert.equal(B.them.atk,0);assert.equal(B.us.screen,.3)}
  B.index++;nextFoe();assert(!B.them.countered);assert(B.lessonDone);
  // Defence stays broken on the next foe, but a fresh counter is available.
  assert(!keeperPrompt());assert(keeperPlan().includes('Once per foe'))
 }
 fight(1,'gym',[20,21]);
 B.us.prior='tap';ally().hp-=50;const ownHP=ally().hp;
 await attack(true,'b5');assert.equal(ally().hp,ownHP+Math.ceil(maxhp(ally())*.1));
 B.index++;nextFoe();B.us.prior='tap';await attack(true,'b5');assert(B.them.countered);
 assert.equal(ally().hp,ownHP+2*Math.ceil(maxhp(ally())*.1));
 fight(1,'gym',[20]);ally().hp=Math.floor(maxhp(ally())*.37);B.us.prior='tap';
 const range=previewDamage(true,'s6'),hp=opponent().hp;
 await attack(true,'s6');assert(hp-opponent().hp>=range[0]&&hp-opponent().hp<=range[1]);
 fight(3);B.lessonDone=true;reload();assert(!B.them.countered);B.us.prior='soft';await turn('move','tap');assert(B.them.countered);
 fight(4,'returnHall');B.turn=2;assert(heavyTurn());await turn('guard');assert.equal(B.h,4);assert(B.them.countered);
 fight(4,'guard');B.turn=3;await turn('guard');assert(B.lessonDone);assert(!B.them.countered);assert.equal(B.h,3);
 fight(4,'wild',[20]);B.turn=2;await turn('move','tap');assert(!B.them.countered);
 for(const i of [1,3,5,6]){
  fight(i,'gym',[20,21]);S.team.length=1;
  ally().skills=['s4','a2','b2','c2'];for(const k of ally().skills.slice(1))ally().used[k]=moves[k].pp;
  B.us.prior='s4';
  B.turn=rhythms[i][0];assert(keeperFallback(i));assert.equal(keeperLabel(),'Guard now');
  await turn('guard');assert(B.lessonDone&&B.them.countered)
 }
 console.log('All eight Keeper counters, forecasts, repeat triggers, saves, rematches and solo Guard fallbacks passed.');
}
vm.runInContext('('+checkCounters.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
