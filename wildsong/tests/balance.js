// Regression for everyday attrition. Keep the regular playthrough's fresh-party
// boss checks, but explicitly carry damage and move uses through wild encounters.
choice=4;newAdventure();pass();S.flags.taught=1;S.flags.firstWild=true;
const freshSave=JSON.stringify(S);
function setup(kind='wild',id=14,difficulty='story'){
 closeUI();B=null;mode='map';S=JSON.parse(freshSave);S.standard=difficulty==='standard';S.veteran=difficulty==='veteran';
 S.team=[4,7,1].map(id=>joinCrew(make(id,20),'Bellhaven'));
 S.team[0].hp-=11;
 startBattle(kind,[id],20,'Test');
 assert.equal(B.kind,kind)
}
function estimate(own,key='tap'){return tacticalDamage(own,50,false,moves[key],true)}
setup();
assert.equal(estimate(false),35);assert.equal(estimate(true),56);
assert.equal(estimate(true,'soft'),50);
const snap=JSON.stringify(S),range=previewDamage(false,'tap');
assert.equal(JSON.stringify(S),snap);
const random=Math.random;Math.random=()=>.5;
const hp=ally().hp;await attack(false,'tap');Math.random=random;
assert(hp-ally().hp>=range[0]&&hp-ally().hp<=range[1]);
ally().hp=38;save();S=loadGame();resume();
assert.equal(estimate(false),35);
const amount=Math.round(maxhp(ally())*.15);
swapTo(1);ally().hp-=3;swapTo(2);ally().hp=0;
finish('win');
assert.deepEqual(S.team.map(m=>m.hp),[38+amount,maxhp(S.team[1]),0]);
assert.match(over.innerHTML,new RegExp('\\+'+amount+' HP'));
assert.equal(loadGame().team[0].hp,38+amount);
setup();const injured=ally().hp;ally().hp-=2;
B.h=4;opponent().hp=1;await turn('catch','chime');
assert.equal(S.team.length,4);assert.equal(S.team[0].hp,injured);
assert.equal(S.team[3].hp,maxhp(S.team[3]));
setup();ally().hp=12;finish('run');assert.equal(S.team[0].hp,12);
setup();delete B.entryMissing;ally().hp=12;save();S=loadGame();resume();
finish('win');assert.equal(S.team[0].hp,12); // older suspended fight
for(const d of ['standard','veteran']){
 setup('wild',14,d);
 assert.equal(estimate(false),50);assert.equal(estimate(true),50);
 ally().hp=12;finish('win');assert.equal(S.team[0].hp,12)
}
setup('extra');assert.equal(estimate(false),40);assert.equal(estimate(true),54);
for(const [kind,id] of [['wild',49],['wild',50],['gym',10],['deep',22],['legend',51],['choir',4]]){
 setup(kind,id);assert.equal(storyBalance(),undefined);assert.equal(B.entryMissing,undefined)
}
console.log('Story damage, forecasts, recovery, switch, KO, catch, escape, old saves, bosses and difficulty boundaries passed.');

// One starter, five consecutive encounters, no items or voluntary healing.
// Use the actual encounter roll, move uses, turns, XP, KOs and post-fight HP.
// Skip rebuilding the world between rolls in this isolated scenario.
showMap=()=>{mode='map';busy=false};hud=()=>{};quick=true;motionLow=true;
const finishBattle=finish;
let losses=0,fights=0;
finish=result=>{
 if(result==='loss')losses++;
 finishBattle(result);
 while(evolutionNext)evolutionNext();
 while(review)resolveOffer(false,true);
 closeUI()
};
for(let i=0;i<8;i++)for(const starter of [1,4,7])for(let run=1;run<=3;run++){
 B=null;mode='map';S=JSON.parse(freshSave);S.i=S.crests=i;S.x=south();S.starter=starter;
 const lv=areas[i].l,id=starter+(lv<10?0:lv<24?1:2);
 S.team=[joinCrew(make(id,lv),areas[0].n,true)];
 lead().instinct=starter*5%6;
 for(let j=0;j<5;j++){
  seed=i*600011+starter*5701+run*31+j*17137;
  Math.random();Math.random();
  encounter();assert(B);fights++;
  while(B){
   assert(B.turn<30);
   const move=ally().skills.find(k=>moves[k].p&&k!=='soft'&&useLeft(ally(),k)>0);
   await turn('move',move||'last')
  }
 }
}
assert.equal(fights,360);
assert(losses>fights*.1&&losses<fights*.33,'Unexpected KO rate: '+losses+'/'+fights);
console.log('Consecutive Story encounters:',losses,'KOs in',fights,'fights.');
