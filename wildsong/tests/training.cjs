// Exercise the normal save, reserve, rewards and learning code with disposable storage.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const elements={},storage=new Map();
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty(){}},setAttribute(){},append(){},getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this},classList:{toggle(){}},dataset:{}});
const context=vm.createContext({
 document:{getElementById:id=>elements[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null},
 console,assert,setTimeout:fn=>fn(),clearTimeout(){},performance,innerWidth:400,innerHeight:760,devicePixelRatio:1
});
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"?]+)/g),m=>m[1]);
assert(scripts.includes('training.js'));
for(const f of scripts)vm.runInContext(read(f),context,{filename:f});
vm.runInContext(`
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=()=>{};sizeMap=()=>{};
 animate=()=>({});popup=()=>{};updateBattle=()=>{};drawNotes=()=>{};
 choice=4;newAdventure();
 S.flags.taught=1;S.flags.firstWild=true;
 const recruit=(id,lv)=>joinCrew(make(id,lv),'Bellhaven');
 S.team=[recruit(6,16)];
 S.reserve=[recruit(1,9),recruit(1,9),recruit(6,18)];
 S.reserve[1].nick='Birch';S.reserve[1].xp=99;S.reserve[1].used.s1=3;
 save();
 const noPick=JSON.stringify(S.reserve);
 startBattle('wild',[14],10,'Practice');finish('win');
 assert.equal(JSON.stringify(S.reserve),noPick);
 nextScene();reserveUI();assert.match(over.innerHTML,/Train a reserve partner/);
 boxName='birch';trainingRoster();
 assert(over.innerHTML.includes('chooseTrainee(1)'));
 assert(!over.innerHTML.includes('chooseTrainee(0)'));
 chooseTrainee(2);assert.equal(trainingPartner(),undefined);
 chooseTrainee(1);assert.equal(trainingPartner().nick,'Birch');
 const traineeId=S.trainee,prior=trainingPartner().skills.slice();
 S.reserve.reverse();save();S=loadGame();resume();closeUI();
 assert.equal(trainingPartner().heart.id,traineeId);
 for(const result of ['loss','run']){
  startBattle('wild',[12],10,'Practice');
  chooseTrainee(null);storeMon(0);withdraw(2,0);
  assert.equal(S.trainee,traineeId);assert.equal(S.team[0].id,6);
  finish(result);assert.equal(trainingPartner().xp,99);closeUI()
 }
 startBattle('wild',[14],10,'Practice');
 S=loadGame();resume();finish('caught');
 const trainee=trainingPartner();
 assert.equal(trainee.id,2);assert.equal(trainee.lv,10);assert.equal(trainee.xp,22);
 assert.equal(trainee.heart.id,traineeId);assert.equal(S.reserve[2].xp,0);
 assert.equal(trainee.used.s1,3);assert.deepEqual(trainee.skills,prior);
 assert(S.caught.includes(2));assert(evolutionNext);evolutionNext();
 assert.equal(review.list[0].m,trainee);assert.equal(review.list[0].k,'s2');
 assert(loadGame().reserve[1].pending.includes('s2'));
 resolveOffer(false);assert.deepEqual(trainee.skills,prior);
 assert.match(over.innerHTML,/Reserve · Birch/);nextScene();
 S=loadGame();resume();closeUI();
 assert.equal(trainingPartner().xp,22);
 const partner=trainingPartner();
 startBattle('extra',[10,12],10,'Practice');
 const teamXP=S.team.map(m=>m.xp);
 finish('win');
 assert.deepEqual(S.team.map(m=>m.xp),teamXP);
 assert.equal(partner.lv,10);assert.equal(partner.xp,96);
 nextScene();
 partner.lv=15;partner.xp=96;partner.hp=maxhp(partner);
 startBattle('wild',[16],26,'Practice');finish('win');
 assert.equal(partner.lv,16);assert.equal(partner.xp,0);
 assert(review);showOffer(1);resolveOffer(true);assert.equal(partner.skills[1],lessonSet(1)[1][0]);
 nextScene();startBattle('wild',[18],25,'Practice');finish('win');
 assert.equal(partner.xp,0);nextScene();
 withdraw(1);assert.equal(trainingPartner(),undefined);assert.equal(S.trainee,undefined);
 const pos=S.team.indexOf(partner);equip(pos,0,'s2');equip(pos,0,'s1');
 assert.equal(partner.skills[0],'s1');assert.equal(partner.used.s1,3);
 equip(pos,4,'s2');assert.equal(partner.skills.length,4);
 S.team=[recruit(6,60)];S.reserve=[recruit(6,59)];S.reserve[0].xp=99;
 chooseTrainee(0);closeUI();startBattle('wild',[16],30,'Practice');finish('win');
 assert.equal(trainingPartner().lv,60);assert.equal(trainingPartner().xp,0);
 while(review)resolveOffer(false,true);
 nextScene();chooseTrainee(null);assert.equal(trainingPartner(),undefined);
 const sole=S.team[0];S.reserve[0].hp=0;
 storeMon(0);withdraw(0,0);assert.equal(S.team[0],sole);assert.equal(S.team.length,1);
 for(const target of [110,111]){
  S.team=[recruit(109,10)];const owl=S.team[0];
  owl.bond=12;owl.used.b9=2;
  S.haven={storm:false,offset:target===110?0:660};S.steps=0;
  assert.equal(dawnWing(owl),target);evolveOwl(0,target);evolutionNext();resolveOffer(false,true);
  const priorKey=owl.skills.indexOf('b9');assert(priorKey>=0);
  equip(0,priorKey,'s'+target);assert.equal(owl.skills[priorKey],'s'+target);
  equip(0,priorKey,'b9');assert.equal(owl.skills[priorKey],'b9');assert.equal(owl.used.b9,2);
  assert(!learn(owl).some(([k])=>k==='s'+(target===110?111:110)));
  owl.lv=25;assert(!learn(owl).some(([k])=>k==='c9'));
  delete owl.wingLv;growOne(owl,[]);assert.equal(owl.wingLv,25);
  assert(learn(owl).some(([k])=>k==='c9'));
  assert.equal(learn(owl).length,new Set(learn(owl).map(([k])=>k)).size)
 }
 console.log('Reserve XP, catches, trainer wins, level caps, save reloads, party safeguards and both Tollit branches passed.');
`,context,{filename:'training-tests.js'});
