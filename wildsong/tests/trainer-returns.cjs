// Run with node tests/trainer-returns.cjs. Cover each trainer victory handler
// after a reload with an interrupted walk. perry-finish.cjs covers real routing.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const elements={},storage=new Map();
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty(){}},dataset:{},classList:{toggle(){}},
 setAttribute(){},append(){},getContext(){return this},fillRect(){},drawImage(){},remove(){},
 animate(){return {}},querySelector(){return this},querySelectorAll(){return []},focus(){}});
const context=vm.createContext({assert,console,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:1,
 document:{getElementById:id=>elements[id]??=element(),createElement:element},
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
for(const [,file] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(file),context,{filename:file});

async function trainerReturns(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=popup=()=>{};
 fx=async()=>{};animate=()=>({});motionLow=true;Math.random=()=>.5;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.taught=1;S.flags.firstWild=true;S.intro=false;
 const initial=JSON.stringify(S);
 // The shop becomes available only once the map has been rebuilt. Avoid
 // painting 132 entire islands and capture the destination passed to go().
 let walks;
 showMap=()=>{
  playMode('map');
  thingsMap=new Map([['shop',{id:'shop',label:'Shop'}]])
 };
 go=id=>{assert.equal(mode,'map');assert(thingsMap.has(id));walks.push(id)};
 async function check(island,n){
  S=JSON.parse(initial);S.i=island;S.crests=island;S.x=south();S.y=42;
  B=null;busy=false;mode='map';walks=[];
  S.team=[joinCrew(make(20,14),areas[island].n)];S.team[0].xp=95;
  chapterState().challenger=n;chapterState().resumeRoute='shop';
  const trainer=trainerData(n),coins=S.coins,wins=S.won;
  startBattle('road',trainer.ids,11,trainer.title);
  // Isolate the final knockout with one hit remaining on the actual roster.
  for(const foe of B.foes)foe.hp=0;
  B.index=B.foes.length-1;nextFoe();opponent().hp=1;
  B.turn=6;B.intent='tap';ally().hp=67;
  save();B=null;mode='title';loadedAtlas=null;
  map=ground=water=trees=landmarks=thingsMap=undefined;
  S=loadGame();resume();
  assert.equal(mode,'battle');assert.equal(B.routeId,n);assert.equal(opponent().hp,1);
  await turn('move','b3');
  assert.equal(mode,'map');assert(!busy&&!B&&!S.battle);
  assert.equal(S.won,wins+1);assert.equal(S.coins,coins+94+island*20);
  assert(has('trainer'+n+'-'));assert.equal(S.team[0].id,21);
  assert(evolutionNext);evolutionNext();
  assert(review?.list.some(({k})=>k==='s21'));resolveOffer(false,true);
  assert.match(over.innerHTML,/Resume walk|Keep walking/);
  assert.equal(walks.length,0);
  if(island===1&&n===8){
   assert.match(over.innerHTML,/Stay here/);
   back();assert.equal(walks.length,0);
  }else{
   nextScene();assert.deepEqual(walks,['shop'])
  }
  assert.equal(over.innerHTML,'');assert.equal(screenEl.inert,false);
  const saved=loadGame();
  assert(!saved.battle);assert.equal(saved.won,wins+1);assert.equal(saved.coins,S.coins)
 }
 let checked=0;
 for(let island=0;island<8;island++){
  // IDs 0–13 select the original encounters. Coral Key, Cinder and
  // Fernwild each have additional trainers. ID 20 exercises road patrols.
  const count=14+([0,3,4,5][island]||0);
  for(const n of [...Array.from({length:count},(_,i)=>i),20]){
   try{await check(island,n)}catch(err){throw Error(areas[island].n+', trainer '+n,{cause:err})}
   checked++
  }
 }
 assert.equal(checked,132);
 console.log(checked+' resumed trainer victories passed across all eight islands.')
}
vm.runInContext('('+trainerReturns.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
