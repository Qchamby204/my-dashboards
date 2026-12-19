// Run with node tests/trail-circuit.cjs. Exercise the campaign's real scene,
// battle setup, results and save paths in an isolated slot, without combat AI.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const elements={},storage=new Map();
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty(){}},dataset:{},classList:{toggle(){}},
 setAttribute(k,v){this[k]=v},append(){},getContext(){return this},fillRect(){},drawImage(){},remove(){},
 animate(){return {}},querySelector(){return this},querySelectorAll(){return []},scrollIntoView(){},focus(){}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 setTimeout:f=>f(),clearTimeout(){},document:{getElementById:id=>elements[id]??=element(),createElement:element,querySelectorAll:()=>[]},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,file] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(file),context,{filename:file});

function test(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=popup=()=>{};
 motionLow=true;
 let seed=42;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 function proceed(){
  for(let n=0;reel;n++){assert(n<40,'dialogue must terminate');nextLine(reel.rows[reel.n][2]?.answer??0)}
  while(evolutionNext)evolutionNext();
  if(review)resolveOffer(false,true)
 }
 function checkPanel(open){
  const state=JSON.stringify(S),before=localStorage.getItem(key);
  open();
  assert(over.innerHTML.length>0,'expected circuit panel');
  assert(!/undefined|NaN/.test(over.innerHTML),'invalid panel content');
  closeUI();assert.equal(JSON.stringify(S),state,'panel changed campaign state');
  assert.equal(localStorage.getItem(key),before,'panel wrote to the selected slot')
 }
 function blockedChallenge(){
  const before=JSON.stringify(S);
  trailCircuit.challenge();assert(!reel&&!S.battle&&!B,'captain should be unavailable');closeUI();
  assert.equal(JSON.stringify(S),before,'rejected challenge changed the campaign')
 }
 function start(d){
  trailCircuit.journal();trailCircuit.challenge();
  assert(reel,'expected a captain introduction');
  proceed();
  assert.equal(B?.kind,'trailCaptain');
  assert.equal(B.coach,d.actor);
  assert.deepEqual(B.foes.map(m=>m.id),d.ids);
  assert.equal(B.foes.at(-1).lv,d.level);
  assert(B.foes.every(m=>m.hp>0&&m.skills.length&&m.skills.every(k=>moves[k])),'invalid captain moveset');
  assert(moves[B.intent]&&previewDamage(false,B.intent).every(Number.isFinite),'unusable battle forecast');
  assert(!wild(),'captain partners cannot be caught')
 }
 function battleResult(outcome){finish(outcome);proceed();assert(!B&&!S.battle);closeUI()}
 function roadWin(n){
  roadPatrol.approach(n);proceed();assert.equal(B.kind,'road');assert.equal(B.routeId,n);
  battleResult('win');assert(has('trainer'+n+'-'))
 }
 // Feed the same committed action records observed by the battle engine.
 // Repeated hits and previews must not complete a multi-step objective.
 function gold(i){
  const hit=(k,charged=false)=>trailCircuit.observe(true,moves[k],charged,5);
  assert(!B.goldGoal&&!trailCircuit.mastered(i));
  switch(i){
   case 0:hit('tap');hit('tap');assert(!B.goldGoal);hit('b2');break;
   case 1:hit('tap');assert(!B.goldGoal);hit('b1');break;
   case 2:hit('b2');assert(!B.goldGoal);hit('b2',true);break;
   case 3:hit('b2');hit('tap');assert(!B.goldGoal);trailCircuit.observe(true,moves.power,false,0);break;
   case 4:
    B.turn=rhythms[i][0];assert(heavyTurn());trailCircuit.observe(false,moves.tap,false,5);assert(!B.goldGoal);
    B.guarding=true;trailCircuit.observe(false,moves.tap,false,5);break;
   case 5:
    hit('tap');hit('b2');assert(!B.goldGoal);
    S.team.push(joinCrew(make(7,30),areas[i].n));B.ally=1;hit('tap');break;
   case 6:hit('b2');hit('a2');assert(!B.goldGoal);hit('b1');break;
   case 7:hit('b2',true);assert(!B.goldGoal);opponent().hp=0;hit('b2',true);break;
  }
  assert(B.goldGoal&&!trailCircuit.mastered(i),'gold can only be banked with a win')
 }
 titleScreen();assert(!S);
 checkPanel(()=>trailCircuit.gallery(0));assert(!S,'a preview cannot create an adventure');
 choice=4;newAdventure();proceed();S.intro=false;S.flags.firstWild=S.flags.taught=true;closeUI();
 const titles=new Set();assert.equal(trailCircuit.count(),0);
 for(let i=0;i<8;i++){
  const d=trailCircuit.data(i);
  assert(d.name.trim()&&d.line.trim(),'each captain needs a name and introduction');
  titles.add(d.name);assert(Number.isInteger(d.actor)&&d.actor>=0);
  assert(d.ids.length&&d.ids.every(id=>Number.isInteger(id)&&id>0&&id<=speciesTotal&&names[id]));
  assert(Number.isInteger(d.level)&&d.level>=2&&d.level<=60);
  assert(!trailCircuit.unlocked(i));assert(!trailCircuit.cleared(i))
 }
 assert.equal(titles.size,8);
 for(let i=0;i<8;i++){
  if(i){S.crests=i;travel(i)}
  const d=trailCircuit.data(i);
  assert.equal(trailCircuit.count(),i);assert(!trailCircuit.unlocked(i),'wins are local to each island');
  checkPanel(()=>trailCircuit.journal());blockedChallenge();
  const posts=trailCircuit.posts();assert(posts.length>=3,'three routes should be available on arrival');
  for(const {p,steps} of posts.slice(0,3)){
   assert(p.roadWatch&&bestTrail(p));assert(steps>=0,'invalid nearest trainer distance')
  }
  // Prior-version saves only have the per-trainer flags. One passage win,
  // one roaming win and one fixed post count equally. Story NPCs do not.
  if(i===0){
   roadWin(20);roadWin(20);assert.equal(roadPatrol.count(),1);
   roadWin(42);
  }else{flag('trainer34-');flag('trainer45-')}
  flag('trainer19-');
  assert.equal(roadPatrol.count(),2);assert(!trailCircuit.unlocked(i));blockedChallenge();
  if(!i)roadWin(21);else flag('trainer20-');
  assert.equal(roadPatrol.count(),3);assert(trailCircuit.unlocked(i));assert(!trailCircuit.cleared(i));
  assert(trailCircuit.posts().every(({p})=>!has('trainer'+p.trainer+'-')));
  if(i===0){
   S.area='passage';blockedChallenge();S.area='coast';
   save();S=loadGame();resume();closeUI();assert(trailCircuit.unlocked(i));
   trailCircuit.challenge();nextLine(1);assert(!B&&!S.battle&&!reel,'Back must cancel the introduction');closeUI();
   start(d);
   const prize=S.items.prism,brew=S.items.brew;
   gold(i);battleResult('loss');assert.equal(S.items.prism,prize);assert(!trailCircuit.cleared(i));
   assert(!trailCircuit.mastered(i));assert.equal(S.items.brew,brew)
  }
  checkPanel(()=>trailCircuit.journal());
  start(d);
  if(i===0){
   const before=B.foes.map(m=>[m.id,m.lv,m.hp]);save();titleScreen();
   for(let j=0;j<8;j++)checkPanel(()=>trailCircuit.gallery(j));
   assert(S.battle&&!B,'viewing portraits cannot resume a suspended battle');
   S=loadGame();resume();
   assert.equal(B.kind,'trailCaptain');assert.equal(B.coach,d.actor);
   assert.deepEqual(B.foes.map(m=>[m.id,m.lv,m.hp]),before,'captain battle did not resume')
  }
  const prize=S.items.prism,coins=S.coins,brew=S.items.brew;
  if(i!==0)gold(i);
  battleResult('win');
  assert.equal(S.items.prism,prize+2,'first victory should award two crystals');
  assert.equal(S.items.brew,brew+Number(i!==0),'gold bonus must match the completed objective');
  assert(S.coins>coins);assert.equal(S.crests,i,'captains cannot grant story crests');
  assert(trailCircuit.cleared(i));assert.equal(trailCircuit.count(),i+1);
  assert.equal(roadPatrol.count(),3,'captain cannot count as a fourth trainer');
  assert.equal(readJourney(key).d.items.prism,prize+2,'award persisted with victory');
  if(!i){
   S=loadGame();resume();closeUI();assert(trailCircuit.cleared(0));
   start(d);gold(i);battleResult('win');assert.equal(S.items.prism,prize+2,'rematch duplicated the prize');
   assert(trailCircuit.mastered(0));assert.equal(S.items.brew,brew+1,'a rematch can earn missing gold');
   start(d);battleResult('win');assert.equal(S.items.brew,brew+1,'gold can only pay out once');
   assert.equal(trailCircuit.count(),1)
  }
 }
 S=loadGame();assert.equal(trailCircuit.count(),8);
 for(let i=0;i<8;i++)assert(trailCircuit.cleared(i)&&trailCircuit.mastered(i));
 console.log('Trail circuit passed all eight captains and gold goals, local unlocks, nearby posts, lost and repeated matches, campaign saves, restored battle and read-only gallery and journal.')
}
vm.runInContext('('+test.toString()+')()',context)
