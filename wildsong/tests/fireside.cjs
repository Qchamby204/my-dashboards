// node tests/fireside.cjs
// Use real camp choices, reel handoff and storage, with controlled cinema callbacks.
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
 let screenings=0,callback,projected,offline=false;
 crossingCinema.open=(done,link,film)=>{
  if(offline)return false;
  assert(!link);assert.equal(film.duration,16);
  callback=done;projected=film;screenings++;return true
 };
 function act(key,i=''){
  assert(dialog.open);assert(dialog.innerHTML.includes('data-act="'+key+'"'),key);
  assert(!dialog.innerHTML.includes('undefined'));
  dialog.onclick({target:{closest:()=>({dataset:{act:key,id:i}})}})
 }
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
  travel(i);
  delete S.flags['fire'+i];delete chapterState().fire;
  const brews=S.items.brew,already=screenings;
  S.team[0].hp=1;interact('camp');assert(lead().hp>1);
  assert(over.innerHTML.includes(camps[i][1]));
  evening();assert(reel);exitReel();assert(!has('fire'));assert.equal(S.items.brew,brews);
  campRest();evening();nextLine(j);
  const snapshot=loadGame();
  assert.equal(snapshot.chapter[i].fire,j);assert(snapshot.flags['fire'+i]);
  assert.equal(snapshot.items.brew,brews+1);
  assert.equal(projected.title,camps[i][1]);
  if(i===4)assert.equal(snapshot.chapter[i].campPartner,lead().id);
  assert.equal(reel.n,0);nextLine(1-j);assert.equal(screenings,already+1);
  callback(false,!j,true);
  assert.equal(reel.n,j?1:2);
  while(reel)nextLine();
  S=loadGame();
  const gift=fireside.after(i,j);assert(storyCinema.unlocked(26+i));
  campRest();assert(over.innerHTML.includes('ember-pin'));evening();assert.equal(reel.rows[0][1],gift[1]);
  nextLine(j);while(reel)nextLine();assert.equal(S.items.brew,brews+1);
  campRest();rememberCamp();callback(false,true,true);
  assert(!reel);assert.equal(S.items.brew,brews+1);
  offline=true;rememberCamp();assert(reel);while(reel)nextLine();offline=false;
  closeUI()
 }
 const disk=localStorage.getItem(key),before=JSON.stringify(S);
 journalMemories();assert(over.innerHTML.includes('Camp keepsakes · 8/8'));
 fireside.album();
 assert.equal((dialog.innerHTML.match(/class="ember-pin"/g)||[]).length,8);
 for(let i=0;i<8;i++){
  act('visit',i);assert(dialog.innerHTML.includes(fireside.after(i,1)[0]));act('play');callback(false,true,true);act('shelf')
 }
 act('close');assert.equal(JSON.stringify(S),before);
 closeUI();mode='title';
 for(const loaded of [S,null]){
  S=loaded;fireside.preview();
  for(let i=0;i<8;i++){
   act('visit',i);act('choose',0);callback(false,true,true);
   assert(dialog.innerHTML.includes(fireside.after(i,0)[1]));
   act('again');act('choose',1);callback(true,false,true);
   assert(dialog.innerHTML.includes(camps[i][4][1]));
   act('shelf')
  }
  act('close');assert(!dialog.open);
  if(loaded)assert.equal(JSON.stringify(S),before);else assert.equal(S,null);
  assert.equal(localStorage.getItem(key),disk)
 }
 console.log('Fireside passed 16 choices, film skip and completion, return visits, 8 keepsakes, bonus protection, preview, absent saves and offline recovery.')
}
vm.runInContext('('+check.toString()+')()',context);
