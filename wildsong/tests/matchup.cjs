// Verify the arena picker and both transformed attack tracks. Everything
// except the DOM, timers and storage is the same script used by the game.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const objects={},timers=[];
function el(id){
 const states=new Set();
 return {id,value:'',style:{setProperty(){}},dataset:{},isConnected:true,
  classList:{add:x=>states.add(x),contains:x=>states.has(x),remove:(...x)=>x.forEach(k=>states.delete(k)),
   toggle(k,v=!states.has(k)){if(v)states.add(k);else states.delete(k);return v}},
  get innerHTML(){return this.markup||''},set innerHTML(v){this.markup=v},
  getContext(){return this},fillRect(){},clearRect(){},drawImage(){},setAttribute(k,v){this[k]=v},
  closest(){return this},append(){},remove(){},focus(){document.activeElement=this},
  replaceChildren(e){this.innerHTML=e.innerHTML},querySelector(q){return q==="canvas"?this:null}}
}
const document={getElementById:id=>objects[id]??=el(id),createElement:el,activeElement:el('title')};
const context=vm.createContext({assert,document,performance,console,devicePixelRatio:2,innerWidth:390,innerHeight:844,
 setTimeout:(f,ms)=>timers.push({f,ms}),timers,clearTimeout(){},el,
 localStorage:{getItem(){return null},setItem(){assert.fail('Arena wrote to a save')}},
 art:require('../art-index.json').art});
for(const [,src] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});
function verify(){
 const click=id=>$(id).onclick(),find=n=>{$('wildSearch').value=String(n);$('wildSearch').oninput();$('wildFilters').onsubmit({preventDefault(){}})};
 const allArt=globalThis.art;
 S={i:0,team:[{id:4}],battle:{turn:6},reserve:[],flags:{},seen:[4],caught:[4]};
 const saved=JSON.stringify(S);
 assert(theatreTitle().includes('arenaDesk()'));
 arenaDesk();assert(over.innerHTML.includes('Heliovar')&&over.innerHTML.includes('Nyxara'));
 click('matchNext');assert.equal($('matchPlace').textContent,areas[0].n);
 click('matchPrev');assert.equal($('matchCrest').src,crestArt(7));
 click('matchLead');find(6);assert(over.innerHTML.includes('Pyroclast'));
 click('matchFoe');click('wildLegends');find(278);assert(over.innerHTML.includes('Pyrovane'));
 click('matchSwap');assert.match(over.innerHTML,/Change your wildling, Pyrovane/);
 click('matchLead');back();assert.equal(document.activeElement.id,'matchLead');
 click('matchHelp');click('matchDone');
 click('matchPlay');assert.match(over.innerHTML,/freeFight/);
 click('isleExit');assert.match(over.innerHTML,/Change rival, Pyroclast/);
 click('matchClose');assert.equal(document.activeElement.id,'title');
 wildlingGallery(true,276);click('wildForm');click('wildFight');click('matchClose');
 assert($('wildDetail').innerHTML.includes(attackArt(276,true)));back();
 let count=0;
 for(let id=1;id<=speciesTotal;id++){
  if(!hasCoilPose(id))continue;
  for(const src of [attackArt(id,true),coilArt(id,true)])assert(allArt[src],src);
  for(const own of [true,false]){
   const html=exhibitionFigure(id,own,true);
   assert(html.includes(attackArt(id,true))&&html.includes(coilArt(id,true)));
   assert(html.includes('surgeAttack'+(own?' toRight':'')+'"'));
   const actor=el('actor'),src={querySelector:()=>actor};
   actor.classList.add(mythicArt(id)?'mythRaised':'sunCrown');
   let ready=false;
   actor.querySelector=q=>({naturalWidth:ready||!q.startsWith('.surge')?400:0});
   timers.length=0;
   battleMotion.pose(src,305,844,id);
   assert(!actor.classList.contains('coiling'));
   timers.shift().f();assert(!actor.classList.contains('strike'));timers.shift().f();
   ready=true;battleMotion.pose(src,305,844,id);
   assert(actor.classList.contains('coiling')&&actor.classList.contains('surgeMove'));
   const release=timers.shift();assert.equal(release.ms,305);release.f();
   assert(actor.classList.contains('strike')&&!actor.classList.contains('coiling'));
   timers.shift().f();assert(!actor.classList.contains('surgeMove')&&!actor.classList.contains('strike'));count++
  }
 }
 assert.equal(count,38);
 assert.equal(JSON.stringify(S),saved);assert(!B);
 console.log('Arena navigation, swap, gallery return and 38 form and side combinations passed, including delayed artwork.')
}
vm.runInContext('('+verify.toString()+')()',context);
