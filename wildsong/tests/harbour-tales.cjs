// node tests/harbour-tales.cjs
// Real journal, street interaction and save writer. Only the movie is stubbed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),nodes={},storage=new Map(),noop=()=>{};
const gradient=()=>({addColorStop:noop});
const alpha=[];
const graphics=new Proxy({globalAlpha:1,save(){alpha.push(this.globalAlpha)},restore(){this.globalAlpha=alpha.pop()},createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:s=>({width:s.length*7})},{get:(o,k)=>o[k]??noop});
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty:noop},dataset:{},classList:{toggle:noop,add:noop,remove:noop},
 setAttribute(k,v){this[k]=v},append:noop,getContext:()=>graphics,remove:noop,animate:()=>({}),querySelector(){return this}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 requestAnimationFrame:noop,setTimeout:f=>f(),clearTimeout:noop,document:{getElementById:id=>nodes[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,script] of html.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
function check(){
 const nothing=()=>{};
 paint=()=>({});renderMap=drawNotes=popup=islandLandscape.draw=nothing;
 districtLife=fieldLife=witnessTrail=regionalLight=eveningMist=coastAtmosphere=threadOnRoof=havenSky=coralSky=emberSky=fernLight=voltLight=coastBearing=nothing;
 const im={naturalWidth:110,naturalHeight:120};
 for(let i=0;i<100;i++)folk[i]=objs[i]=im;
 for(let i=1;i<=speciesTotal;i++)wildArt[i]=im;
 islandArchitecture=coastalSprite=()=>im;
 fieldCel=()=>false;
 motionLow=true;Math.random=()=>.61;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.firstWild=S.flags.taught=true;S.crests=8;
 let dialog;
 const create=document.createElement;
 document.body={append(node){dialog=node}};
 document.createElement=tag=>Object.assign(create(tag),{showModal(){this.open=true},close(){this.open=false},focus:nothing,addEventListener:nothing});
 let movies=0,fail=false;
 crossingCinema.open=(done,link,film)=>{
  assert(!link);movies++;assert.equal(film.duration,16);
  if(fail)return false;
  done(false,true,true);return true
 };
 const click=(key,k='')=>{
  assert(dialog.open);
  assert(!dialog.innerHTML.includes('undefined'));
  assert(dialog.innerHTML.includes('data-do="'+key+'"'),key+' in '+dialog.innerHTML.slice(0,250));
  dialog.onclick({target:{closest(){return {dataset:{do:key,k}}}}})
 };
 const hint=()=>{
  click('hint');
  const m=dialog.innerHTML.match(/data-k="(\d+)" class="ht-tile[^"]*suggested"/);
  assert(m);click('move',+m[1])
 };
 function solve(){
  let count=0;
  while(dialog.innerHTML.includes('data-do="hint"')){assert(++count<50);hint()}
 }
 for(const j of [0,1])for(let i=0;i<8;i++){
  travel(i);
  const target=sideJobs[i][2];
  delete S.flags['job'+i];delete S.flags['villager'+i];delete S.harbourTales;
  S.caught=S.caught.filter(n=>n!==target);
  const coins=S.coins,seeds=S.items.seed;
  journal();assert(over.innerHTML.includes("go('villager',true)"));closeUI();
  interact('villager');assert(has('job'));assert(!has('villager'));
  click('play');
  if(i===6||i===2){
   const target=i===6?'star':'moon',piece=i===6?'lantern':'pot';
   assert(dialog.innerHTML.includes('Next mark, '+target));
   assert(dialog.innerHTML.includes(target+' '+piece));
   assert(!dialog.innerHTML.includes('data-do="hear"'));
   click('move',1);
   assert(dialog.innerHTML.includes('Look for the '+target));
   assert.equal(S.harbourTales[i].moves.length,0)
  }
  hint();click('undo');hint();click('reset');hint();click('leave');
  assert(!dialog.open);assert.equal(over.innerHTML,'');assert.equal(S.coins,coins);
  S=loadGame();assert.equal(S.harbourTales[i].moves.length,1);
  interact('villager');assert(dialog.innerHTML.includes('Continue · '));click('play');solve();
  assert(!has('villager'));click('leave');
  interact('villager');fail=!!j;click('choose',j);
  assert(has('villager'));assert.equal(S.coins,coins+160);assert.equal(S.items.seed,seeds+2);
  assert(!S.caught.includes(target));assert(S.seen.includes(target));assert(storyCinema.unlocked(i+18));
  click('finish');S=loadGame();assert.equal(storyCinema.choice(18+i),j);
  interact('villager');fail=false;click('replay');click('practice');solve();
  click('finish');assert.equal(S.coins,coins+160);assert.equal(S.items.seed,seeds+2);
  assert.equal(S.harbourTales[i].gift,j);
  // Arriving with an entry must still claim the old reward immediately.
  delete S.harbourTales;delete S.flags['villager'+i];S.caught.push(target);
  interact('villager');assert.equal(S.coins,coins+320);nextScene();assert(!dialog.open);
  interact('villager');click('skip');click('choose',1-j);click('finish');
  assert.equal(S.coins,coins+320);assert.equal(S.items.seed,seeds+4)
 }
 assert.equal(movies,48);
 mode='title';const before=JSON.stringify(S),disk=localStorage.getItem(key);
 harbourTales.showcase();
 for(let i=0;i<8;i++){
  click('visit',i);click('play');solve();click('choose',0);click('alternate');click('finish')
 }
 click('leave');assert.equal(movies,64);
 assert.equal(JSON.stringify(S),before);assert.equal(localStorage.getItem(key),disk);
 console.log('All eight visits passed. Puzzle resume, rewards, old saves, fallback, 16 endings, practice and title previews verified.')
}
vm.runInContext('('+check.toString()+')()',context);
