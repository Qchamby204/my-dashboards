// node tests/perry-finish.cjs. Exercise the last two knockouts and evolution
// at the end of the Perry encounter using the actual campaign and in-memory save.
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

async function test(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=popup=()=>{};
 motionLow=true;
 let seed=42;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 function proceed(){
  for(let n=0;reel;n++){assert(n<40,'dialogue must terminate');nextLine(reel.rows[reel.n][2]?.answer??0)}
 }
 function coldResume(raw){
  if(raw)localStorage.setItem(key,raw);
  closeUI();reel=null;B=null;map=thingsMap=undefined;loadedAtlas=null;
  onArrival=targetTile=null;path=[];S=loadGame();assert(S);resume()
 }
 choice=4;newAdventure();proceed();S.intro=false;S.flags.firstWild=S.flags.taught=true;
 closeUI();S.crests=1;travel(1);closeUI();
 S.team=[20,4,10].map(id=>joinCrew(make(id,id===20?14:8),'Coral Key'));
 S.team[0].xp=72;
 trainerApproach(8,'shop');proceed();assert.equal(B.title,'Perry');
 const coins=S.coins,wins=S.won,{tonic,brew}=S.items;
 // Start just before Bubbler knocks out Perry's first fighter.
 B.turn=5;opponent().hp=1;B.intent='tap';
 await turn('move','b3');
 assert(swapFree());assert.equal(B.turn,6);
 await chooseLead(0);
 assert.equal(opponent().id,18);assert.equal(opponent().lv,11);
 opponent().hp=1;B.intent='tap';B.them.stun=true;ally().hp=55;
 save();coldResume();
 assert.equal(chapterState().resumeRoute,'shop');
 assert.equal(mode,'battle');assert.equal(opponent().hp,1);assert.equal(S.won,wins);
 assert.equal(ally().id,20);assert.equal(ally().lv,14);
 // Capture the save at the exact boundary between awarding XP and
 // settling the victory. The last log line still names Bubbler.
 const settle=finish,district=districtVictory;
 let interrupted,paid;
 finish=function(result){
  assert.equal(result,'win');
  interrupted=JSON.stringify(S);
  return settle(result)
 };
 // In an older build the walk destination lookup could throw here on
 // reload, after the trainer flag, coins, bond and items had been granted.
 districtVictory=function(...args){
  paid=JSON.stringify(S);
  return district(...args)
 };
 await turn('move','b3');
 finish=settle;districtVictory=district;
 const snapshot=JSON.parse(interrupted);
 assert.equal(snapshot.won,wins);assert.equal(snapshot.team[0].xp,29);
 assert.equal(snapshot.battle.turn,6);
 assert(snapshot.battle.foes.every(m=>m.hp===0));
 assert.match(snapshot.battle.log,/Bubbler used Riptide! Speed fell/);
 const credited=JSON.parse(paid);
 assert.equal(savePlace(credited),'Victory ready');
 assert.equal(credited.battle.title,'Perry');assert(credited.flags['trainer8-1']);
 assert.equal(credited.won,wins+1);assert.equal(credited.coins,coins+114);
 function checkVictory(){
  assert(!B&&!S.battle,'battle must be cleared');assert.equal(mode,'map');assert.equal(busy,false);
  assert.equal(S.team[0].id,21);assert.equal(S.team[0].lv,15);assert.equal(S.team[0].hp,70);
  assert.equal(maxhp(S.team[0]),95);assert.equal(S.team[0].xp,29);
  assert.equal(S.coins,coins+114);assert.equal(S.won,wins+1);assert(has('trainer8-'));
  assert.equal(S.items.tonic,tonic+2);assert.equal(S.items.brew,brew+1);
  assert.equal(S.team[0].wins,1);assert.equal(S.team[0].bond,7);
  const saved=loadGame();
  assert(!saved.battle,'battle must stay cleared on disk');assert.equal(saved.coins,S.coins);assert.equal(saved.won,S.won);
  assert.equal(saved.team[0].xp,S.team[0].xp);assert.equal(saved.team[0].id,21)
 }
 function continueVictory(stay=false){
  checkVictory();
  assert(evolutionNext);assert.match(over.innerHTML,/riseStage/);
  for(let n=0;evolutionNext;n++){assert(n<3,'evolution must finish');evolutionNext()}
  assert(review?.list.some(({k})=>k==='s21'));resolveOffer(false,true);
  assert.match(over.innerHTML,/Perry • Victory/);
  assert.match(over.innerHTML,/Coral Key · 6 turns/);
  assert.match(over.innerHTML,/reportHero[^>]+Brinesteed/);
  assert.match(over.innerHTML,/reportTeam[^]*Craggle/);
  assert.match(over.innerHTML,/reportActions[^]*Stay here[^]*Resume walk/);
  assert.equal(chapterState().resumeRoute,null);
  if(stay)back();else nextScene();
  assert.equal(screenEl.inert,false);assert.equal(onArrival,stay?null:'shop');
  coldResume();checkVictory();assert(!evolutionNext);assert(!review)
 }
 continueVictory();
 for(const raw of [interrupted,paid]){
  coldResume(raw);continueVictory()
 }
 // The reserve lesson originally happened after the broken walk lookup.
 const trainee=joinCrew(make(6,11),'Coral Key');
 credited.reserve=[trainee];credited.trainee=trainee.heart.id;
 coldResume(JSON.stringify(credited));continueVictory(true);
 assert.equal(trainingPartner().xp,74);assert.equal(trainingPartner().lv,11);
 coldResume(paid);continueVictory(true);
 // A voluntary rematch already has the trainer flag. Award its regular
 // prize once, with no second first-win item bonus or stale walk prompt.
 closeUI();trainerApproach(8);proceed();
 assert.equal(B.foes.length,3);
 for(let i=0;i<3;i++){
  assert.equal(B.index,i);
  opponent().hp=1;B.intent='tap';B.them.stun=true;
  const move=ally().skills.find(k=>moves[k].p&&useLeft(ally(),k)>0);
  assert(move);await turn('move',move);
  if(i<2){assert(swapFree());await chooseLead(0)}
 }
 assert(!B&&!S.battle);assert.equal(S.coins,coins+228);assert.equal(S.won,wins+2);
 assert.equal(S.items.tonic,tonic+2);assert.equal(S.items.brew,brew+1);
 for(let n=0;evolutionNext;n++){assert(n<4);evolutionNext()}
 if(review)resolveOffer(false,true);
 assert.match(over.innerHTML,/Perry • Victory/);assert.match(over.innerHTML,/reportActions/);
 assert.doesNotMatch(over.innerHTML,/Resume walk|Stay here/);nextScene();
 assert.equal(onArrival,null);assert.equal(screenEl.inert,false);assert.equal(loadGame().coins,coins+228);
 // A living opponent must never be skipped on load.
 snapshot.battle.foes[0].hp=1;
 assert.equal(savePlace(snapshot),'In battle');
 coldResume(JSON.stringify(snapshot));
 assert.equal(mode,'battle');assert.equal(S.won,wins);assert.equal(S.coins,coins);
 assert(B.foes.some(m=>m.hp>0));
 console.log('PASS: Perry turn 6, cold recovery, rewards, both report exits, rematch and live foe')
}
vm.runInContext('('+test.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
