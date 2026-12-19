// node tests/route-ready.cjs. Drive the campaign's actual pre-battle buttons,
// battle construction and settlement in a fresh in-memory slot.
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
 function reload(){
  save();reel=null;B=null;S=loadGame();resume()
 }
 const n=20,order=()=>assert.deepEqual(S.team.map(m=>m.id),[4,7,10]);
 function panel(again){
  assert(reel&&reel.n===0);nextLine();
  assert(over.innerHTML.includes('id="rrFight"'));
  assert.equal(over.innerHTML.includes('id="rrElite"'),again);
  assert.equal(over.innerHTML.includes('id="rrLeave"'),again);
  assert.equal(!!reel.opts.exit,again);
  assert($('rrHint').textContent.includes(names[roadPatrol.data(n).ids[0]]));order()
 }
 function inBattle(advanced,opening){
  const d=advanced?routeRematch.data(n):roadPatrol.data(n);
  assert.equal(B.kind,'road');assert.equal(B.routeId,n);
  assert.equal(B.ally,opening);assert.equal(B.advanced,advanced);
  assert.deepEqual(B.participants,[opening]);assert.deepEqual(B.foes.map(m=>m.id),d.ids);
  assert.equal(B.foes.at(-1).lv,d.level);assert(!chapterState().pendingPatrol);
  assert.equal(ally(),S.team[opening]);assert(moves[B.intent]);order()
 }
 function settle(result){
  finish(result);proceed();assert(!B&&!S.battle);order()
 }
 choice=4;newAdventure();proceed();S.intro=false;S.flags.firstWild=S.flags.taught=true;closeUI();
 S.team.push(joinCrew(make(7,5),areas[0].n),joinCrew(make(10,5),areas[0].n));
 S.team[2].hp=0;
 const post=thingsMap.get('coach'+n);[S.x,S.y]=[post.roadX,post.roadY];
 const goal=[south(),42];targetTile=goal.slice();onArrival=null;
 assert(roadPatrol.intercept());panel(false);
 assert.deepEqual(chapterState().pendingPatrol.ground,goal);
 reload();panel(false);assert.deepEqual(chapterState().pendingPatrol.ground,goal);
 assert(/id="rrSlot2"\s+disabled/.test(over.innerHTML));
 $('rrSlot1').onclick();$('rrSlot2').onclick();
 assert.equal($('rrSlot1')['aria-pressed'],'true');assert.equal($('rrSlot2')['aria-pressed'],'false');
 const accept=$('rrFight').onclick;accept();inBattle(false,1);
 accept();inBattle(false,1);reload();inBattle(false,1);assert.deepEqual(chapterState().resumeGround,goal);
 settle('loss');assert(!has('trainer'+n+'-')&&!routeRematch.won(n));assert(S.team.every(m=>m.hp>0));
 reload();closeUI();assert(!B&&!reel&&!chapterState().pendingPatrol);
 assert.equal(roadPatrol.count(),0);order();
 const nectar=S.items.tonic;
 [S.x,S.y]=[post.roadX,post.roadY];assert(bestTrail(thingsMap.get("heal"))?.length);
 roadPatrol.approach(n,'heal');panel(false);$('rrSlot1').onclick();$('rrFight').onclick();inBattle(false,1);
 assert.equal(chapterState().resumeRoute,'heal');
 settle('win');assert(has('trainer'+n+'-'));assert(!routeRematch.won(n));
 assert.equal(S.items.tonic,nectar+2);assert.equal(roadPatrol.count(),1);
 nextScene();assert.equal(onArrival,'heal');haltRoute();closeUI();
 roadPatrol.approach(n);panel(true);$('rrElite').onclick();
 const cancelStart=$('rrFight').onclick;$('rrLeave').onclick();cancelStart();
 assert(!reel&&!B&&!S.battle&&!chapterState().pendingPatrol);assert(!routeRematch.won(n));
 roadPatrol.approach(n);panel(true);$('rrSlot1').onclick();$('rrElite').onclick();
 assert($('rrHint').textContent.includes(names[routeRematch.data(n).ids[0]]));
 $('rrFight').onclick();inBattle(true,1);reload();inBattle(true,1);
 settle('loss');assert(has('trainer'+n+'-')&&!routeRematch.won(n));assert.equal(S.items.tonic,nectar+2);closeUI();
 roadPatrol.approach(n);panel(true);$('rrElite').onclick();$('rrFight').onclick();inBattle(true,0);
 settle('win');assert(routeRematch.won(n));assert.equal(S.items.tonic,nectar+3);closeUI();
 reload();closeUI();assert(routeRematch.won(n)&&has('trainer'+n+'-'));assert.equal(routeRematch.count(),1);
 roadPatrol.approach(n);panel(true);$('rrElite').onclick();$('rrBase').onclick();$('rrFight').onclick();
 inBattle(false,0);settle('win');closeUI();
 roadPatrol.approach(n);panel(true);$('rrElite').onclick();$('rrFight').onclick();
 inBattle(true,0);settle('win');assert.equal(roadPatrol.count(),1);assert.equal(routeRematch.count(),1);
 assert.equal(S.items.tonic,nectar+3);order();
 console.log('PASS: automatic encounter, pending walk and battle reload, lead selection, KO exclusion, safe cancellation, loss, both rematch tiers and one-time wins.')
}
vm.runInContext('('+test.toString()+')()',context);
