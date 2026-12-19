// node tests/postcards.cjs
// Exercise earned cards, letters in transit, old saves and arrival handoffs through the actual map, slot writer and resident.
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
 const press=key=>{
  assert(dialog.open);assert(dialog.innerHTML.includes('data-do="'+key+'"'));
  dialog.onclick({target:{closest:()=>({dataset:{do:key}})}})
 };
 const screen=()=>over.innerHTML;
 const titles=new Set(),replies=new Set(),choices=new Set();
 const inventory=()=>JSON.stringify([S.coins,S.items,S.crests,S.caught,S.seen]);
 const flags=S.flags;
 for(const value of [undefined,null,2,false,'0',-1]){
  S.harbourTales={0:{gift:value}};assert.equal(postcards.link(),'');assert.equal(postcards.unread(),0)
 }
 for(let i=0;i<8;i++)for(const gift of [0,1])for(const reply of [0,1]){
  const dest=(i+1)%8;
  S.flags={...flags};delete S.flags['job'+dest];delete S.flags['villager'+dest];
  S.harbourTales={[i]:{gift}};travel(i);
  assert.equal(postcards.unread(),1);assert.match(postcards.link('notes'),/1 new/);
  postcards.open(null,'notes');
  assert.equal((screen().match(/class="pc-mini"/g)||[]).length,1);
  assert.equal((screen().match(/class="pc-empty"/g)||[]).length,7);
  assert(!S.harbourTales[i].opened);closeUI();
  interact('villager');press('postcard');assert(!dialog.open);
  const inventoryBefore=inventory();
  assert.equal(postcards.unread(),0);assert.match(screen(),/pc-photo/);
  assert(!screen().includes('undefined'));
  titles.add(screen().match(/pc-stamp.*?<h3>(.*?)<\/h3>/)[1]);
  const options=[...screen().matchAll(/postcards.send\(\d\)">(.*?)<svg/g)];
  assert.equal(options.length,2);choices.add(options[reply][1]);
  for(const bad of [2,null,'0',false]){
   postcards.send(bad);assert.equal(S.harbourTales[i].post,undefined)
  }
  closeUI();postcards.send(reply);assert.equal(S.harbourTales[i].post,undefined);
  postcards.open(i);postcards.send(reply);postcards.send(1-reply);
  assert.equal(S.harbourTales[i].post,reply);
  assert.equal(postcards.unread(),0);assert.equal(postcards.arrival(dest),-1);
  assert.match(screen(),/Walk to the ferry/);assert(!screen().includes('pc-response'));
  closeUI();S=loadGame();travel(dest);postcards.open(i);
  assert.match(screen(),/go\('villager',true\)/);closeUI();
  interact('villager');assert.equal(postcards.arrival(dest),i);
  assert.equal(postcards.unread(),1);press('reply');
  assert(!dialog.open);assert(screen().includes(options[reply][1]));assert.match(screen(),/pc-response/);
  const answer=screen().match(/pc-response.*?<p>(.*?)<\/p>/)[1];
  replies.add(answer);assert.equal(postcards.arrival(dest),-1);
  assert.equal(postcards.unread(),0);assert.equal(inventoryBefore,inventory());
  closeUI();S=loadGame();postcards.open(i);
  assert.equal(S.harbourTales[i].post,reply);
  assert.equal(S.harbourTales[i].gift,gift);
  assert(screen().includes(answer));assert(!postcards.unread());
  postcards.album();assert.match(screen(),/Delivered/);closeUI()
 }
 assert.equal(titles.size,16);assert.equal(replies.size,32);assert.equal(choices.size,32);
 // A resident met on an older save answers without requiring a second trip.
 S.harbourTales={0:{gift:0}};delete S.flags.job1;S.flags.villager1=1;
 postcards.open(0);postcards.send(0);assert.match(screen(),/pc-response/);
 assert.equal(postcards.unread(),0);closeUI();
 S.harbourTales={0:{gift:1}};postcards.open(0);const old=S;
 S=JSON.parse(JSON.stringify(S));postcards.send(1);
 assert.equal(S.harbourTales[0].post,undefined);assert.equal(old.harbourTales[0].post,undefined);
 closeUI();mode='title';const snapshot=JSON.stringify(S);
 assert.equal(postcards.link(),'');postcards.open(0);postcards.send(0);
 assert.equal(screen(),'');assert.equal(snapshot,JSON.stringify(S));
 console.log('Island postcards passed 16 cards, 32 replies, resident visits, earlier journeys, saves, stale input, unread counts and preview isolation.')
}
vm.runInContext('('+check.toString()+')()',context);
