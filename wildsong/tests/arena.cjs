// Run with node tests/arena.cjs. Verify scenery without decoding images or
// opening a save. Scenery may read game state, but may not change it.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const index=read('index.html');
assert(index.includes('arena.css')&&index.includes('arena.js'));
assert(read('duel.js').includes('arenaScenery()'));
// Decode the VP8 frame headers from the shipped ZIP ranges. The lens crop
// assumes 2:1, so even a valid replacement with another ratio would slip.
const {art}=require('../art-index.json');
for(let i=0;i<12;i++){
 const [file,offset,size]=art['arena/'+i+'.webp'];
 const data=fs.readFileSync(path.join(__dirname,'..',file)).subarray(offset,offset+size);
 assert.equal(data.length,size);
 assert.equal(data.toString('ascii',8,16),'WEBPVP8 ');
 const width=data.readUInt16LE(26)&16383,height=data.readUInt16LE(28)&16383;
 assert(width>=1500&&width===height*2,'Unexpected arena '+i+' dimensions')
}
const nodes={};
const element=()=>({style:{setProperty(){}},dataset:{},getContext(){return this},querySelector(){return this},setAttribute(){}});
const context=vm.createContext({
 console,assert,performance,setTimeout:f=>f(),clearTimeout(){},innerWidth:390,innerHeight:844,devicePixelRatio:1,
 document:{getElementById:id=>nodes[id]??=element(),createElement:element},
 localStorage:{getItem(){return null},setItem(){throw Error('Scenery wrote to storage')}}
});
for(const [,src] of index.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});
function check(){
 Math.random=()=>{throw Error('Scenery consumed a battle roll')};
 const scenes=[];
 for(let i=0;i<12;i++){
  assert.equal(islandArena(i),'arena/'+i+'.webp');
  const html=arenaScenery(i);
  assert(html.includes('data-venue="'+i+'"')&&html.includes('class="arenaLens"'));
  assert(html.includes('aria-hidden="true"'));
  assert.doesNotMatch(html,/undefined|NaN|onclick|<button|<img/);
  assert.equal(html.match(/<div/g).length,html.match(/<\/div>/g).length);
  scenes.push(html)
 }
 const duel=(i,extra={},id=10)=>{
  S={area:'coast',i,steps:0,chapter:{},haven:{offset:0}};
  B={kind:'wild',foes:[{id}],index:0,turn:1,...extra}
 };
 const checkScene=(i)=>{
  const snapshot=JSON.stringify([S,B]);
  assert.equal(duelStage(),islandArena(i));
  assert.equal(arenaScenery(),scenes[i]);
  assert.equal(JSON.stringify([S,B]),snapshot)
 };
 for(let i=0;i<8;i++){
  duel(i);checkScene(i);
  duel(i,{kind:'gym'});checkScene(i);
  duel(7,{kind:'echo',field:i});checkScene(i);
  duel(3,{event:'frontier',field:i});checkScene(i)
 }
 duel(0);
 for(let phase=0;phase<5;phase++){
  S.haven.offset=165*phase;checkScene(phase>=3?8:0);
  B.shower=true;checkScene(0);B.shower=false
 }
 duel(4);S.area='voltridge';
 S.chapter[4]={choice:0};checkScene(9);
 S.chapter[4].choice=1;checkScene(4);
 duel(7,{kind:'choir'});checkScene(10);
 duel(0,{starTide:true});checkScene(11);
 duel(0,{},49);checkScene(11);
 duel(3,{squall:{shift:0},fernView:5});checkScene(3);
 B.turn=3;assert.equal(duelStage(),canopyArt(6));
 B.turn=5;checkScene(3);
 for(let id=276;id<283;id++){
  duel(4,{kind:'legend'},id);
  assert.equal(duelStage(),lairArt(id));assert(!arenaScenery().includes('arenaLens'))
 }
 duel(1,{reefView:2});assert.equal(duelStage(),keyArt(2,'r'));
 duel(2,{coalView:2});assert.equal(duelStage(),coalArt(2,'r'));
 duel(0,{vista:1});assert.equal(duelStage(),roomPic(1));
 duel(5);S.area='rail';assert.equal(duelStage(),stopArt(5));
 console.log('All 12 arena previews, island and alternate stages, regional scenes and lairs passed.')
}
vm.runInContext('('+check.toString()+')()',context);
