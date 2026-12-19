// Use the campaign's real save slots, party and camp with disposable storage.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const nodes={},storage=new Map();
const node=()=>({style:{setProperty(){}},dataset:{},classList:{toggle(){}},setAttribute(){},append(){},
 getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this}});
const context=vm.createContext({console,assert,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:2,
 document:{getElementById:id=>nodes[id]??=node(),createElement:node},
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
for(const [,file] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(file),context,{filename:file});
function run(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=()=>{};sizeMap=()=>{};
 choice=4;newAdventure();
 const a=S.team[0],b=joinCrew(make(4,5),'Bellhaven');
 S.team.push(b);companions(1,0);
 assert(over.innerHTML.includes('playWithFriend(1,()=>companions(1,0))'));
 // The guide uses battle silhouettes, hints and responses without spending
 // items, earning trust or consuming RNG during practice.
 const snapshot=JSON.stringify(S),observed=new Set();
 for(let round=0;round<18;round++){
  fieldPractice(a.id,round);
  const html=over.innerHTML;
  const found=trustApproaches.findIndex(t=>t.tells.some(tell=>html.includes(tell)));
  const tell=trustApproaches[found].tells.find(tell=>html.includes(tell));
  observed.add(tell);
  const actions=[...html.matchAll(/onclick="fieldPractice\(\d+,\d+,(\d+)\)"/g)].map(m=>+m[1]);
  assert.equal(new Set(actions).size,3);assert(actions.includes(found));
  fieldPractice(a.id,round,actions.find(k=>k!==found));
  assert(over.innerHTML.includes(trustApproaches[found].hint));
  fieldPractice(a.id,round,found);
  assert(over.innerHTML.includes(trustApproaches[found].reply));
  assert(over.innerHTML.includes('Try another encounter'))
 }
 assert.equal(observed.size,18);
 const hidden=over.innerHTML;
 fieldPractice(276);assert.equal(over.innerHTML,hidden);
 assert.equal(JSON.stringify(S),snapshot);
 for(const t of temperaments){
  a.heart.trait=temperaments.indexOf(t);
  campTraining(0,1);
  assert(over.innerHTML.includes(t.game));
  assert(over.innerHTML.includes(instrumentAction(a.id)))
 }
 a.heart.trait=4;
 assert.equal(JSON.stringify(S),snapshot);
 let writes=0;
 const write=localStorage.setItem;
 localStorage.setItem=(k,v)=>{if(k===key)writes++;write(k,v)};
 b.bond=10;
 assert.equal(playtimeBond(b),'+4 bond');assert.equal(bondLevel(b),1);
 assert.equal(campRemaining(b),24);assert.equal(campRemaining(a),0);
 assert.equal(a.bond,0);assert.equal(friendScore(a,b),0);
 assert.equal(playtimeBond(b),'Walk 24 steps or win a battle');
 playAtCamp(0,1);assert.equal(friendScore(a,b),0);assert.equal(writes,1);

 // Loading the same slot restores the cooldown, and old callbacks expire.
 S=loadGame();resume();
 const [m,p]=S.team;
 assert.equal(p.bond,14);assert.equal(campRemaining(p),24);
 S.steps+=23;assert.equal(playtimeBond(p),'Walk 1 step or win a battle');
 S.steps++;assert.equal(campRemaining(p),0);
 assert.equal(playtimeBond(b),'');assert.equal(b.bond,14);
 playAtCamp(0,1);assert.equal(friendScore(m,p),4);
 assert.equal(campRemaining(m),24);assert.equal(campRemaining(p),24);
 assert.equal(playtimeBond(m),'Walk 24 steps or win a battle');
 S.won++;assert.equal(campRemaining(p),0);
 m.bond=74;assert.equal(playtimeBond(m),'+1 bond');assert.equal(m.bond,75);
 const capped=writes;
 assert.equal(playtimeBond(m),'Best friends');assert.equal(writes,capped);
 playAtCamp(1,-1);assert.equal(p.bond,22);assert.equal(campRemaining(p),24);
 assert.equal(friendScore(m,p),4);

 // A delayed completion must never write a preview, reserve member or another save.
 S.steps+=24;S.reserve.push(S.team.pop());
 const count=writes;
 assert.equal(playtimeBond(p),'');S.team.push(S.reserve.pop());
 saveChangedElsewhere=true;assert.equal(playtimeBond(p),'');saveChangedElsewhere=false;
 B={};assert.equal(playtimeBond(p),'');B=null;
 assert.equal(p.bond,22);assert.equal(writes,count);
 const old=localStorage.getItem(key);
 selectSlot(1);choice=4;newAdventure();
 const clean=localStorage.getItem(key);
 assert.equal(playtimeBond(p),'');assert.equal(localStorage.getItem(key),clean);
 assert.equal(localStorage.getItem(saveKey(0)),old);
 console.log('Playtime bond, shared camp limits, wins, max bond, reloads and save isolation passed.');
}
vm.runInContext('('+run.toString()+')()',context,{filename:'playbond.cjs'});
