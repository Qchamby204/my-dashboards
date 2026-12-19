// Exercise the opt-in gallery with no save, then with an in-progress game.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=read('index.html');
assert(html.includes('href="gallery.css'));
const elements={};
function node(id){
 const classes=new Set();
 return {id,value:'',dataset:{},style:{setProperty(){}},isConnected:true,
  classList:{add:k=>classes.add(k),remove:(...keys)=>keys.forEach(k=>classes.delete(k)),
   contains:k=>classes.has(k),toggle(k){if(classes.delete(k))return false;classes.add(k);return true}},
  set innerHTML(markup){
   if(id==='wildDetail'){
    if(elements.wildScene)elements.wildScene.isConnected=false;
    for(const [,key] of markup.matchAll(/id="(wild\w+)"/g))elements[key]=node(key)
   }
   this.markup=markup
  },
  get innerHTML(){return this.markup||''},
  setAttribute(k,v){this[k]=v},closest(){return this},remove(){},append(){},scrollIntoView(){},
  focus(){document.activeElement=this},getContext(){return this},fillRect(){},clearRect(){},drawImage(...parts){this.paint=parts},
  querySelector(){return this},animate(){return {cancel(){}}}
 }
}
const document={getElementById:id=>elements[id]??=node(id),createElement:node,activeElement:node('title')};
const context=vm.createContext({console,assert,document,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:3,artFiles:JSON.parse(read('art-index.json')).art,
 localStorage:{getItem(){return null},setItem(){assert.fail('Gallery wrote to storage')}}});
for(const [,src] of html.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});

async function exercise(){
 const title=theatreTitle();
 assert(title.includes('wildlingGallery()')&&title.includes('starterLook()'));
 assert(!title.includes(names[282])&&!title.includes('wildCard'));
 const grid=$('wildGrid'),detail=$('wildDetail'),search=$('wildSearch');
 const results=()=>Array.from(grid.innerHTML.matchAll(/id="wildCard(\d+)"/g),m=>+m[1]);
 const click=id=>$(id).onclick();
 const chooseCard=i=>grid.onclick({target:{closest:()=>({dataset:{index:i}})}});
 const keyPress=key=>$('wildGallery').onkeydown({key,preventDefault(){},stopPropagation(){}});
 const find=q=>{search.value=q;search.oninput()};
 const featured=[49,50,51,52,53,54,123,132,141,276,277,278,279,280,281,282];
 const roster=Array.from({length:282},(_,i)=>i+1);
 wildlingGallery(true);assert.deepEqual(results(),featured);back();
 wildlingGallery(true,276);
 assert(detail.innerHTML.includes('Heliovar'));
 assert(detail.innerHTML.includes('presence/276.webp'));
 click('wildForm');assert(detail.innerHTML.includes('presence/276-crown.webp'));
 click('wildBack');assert.deepEqual(results(),featured);back();
 wildlingGallery(true,12);assert.deepEqual(results(),featured);back();
 wildlingGallery();
 assert.deepEqual(results(),roster);
 for(const id of roster)assert(grid.innerHTML.includes('src="'+wildlingThumb(id)+'"'));
 click('wildLegends');assert.deepEqual(results(),featured);
 $('wildType').value='3';$('wildType').onchange();
 assert.deepEqual(results(),featured.filter(id=>affinity[id]===3));
 click('wildLegends');find('  OriSon ');assert.deepEqual(results(),[50]);
 $('wildFilters').onsubmit({preventDefault(){}});
 assert(detail.innerHTML.includes('Orison')&&detail.innerHTML.includes('1 of 1')&&!detail.innerHTML.includes('wildNext'));
 keyPress('Escape');assert.equal(document.activeElement.id,'wildCard50');
 find('#049');assert.deepEqual(results(),[49]);find('4');assert.equal(results().length,0);
 find('<script>');assert(!grid.innerHTML.includes('<script>'));
 grid.onclick({target:{closest:()=>({id:'wildClear'})}});assert.deepEqual(results(),roster);
 click('wildLegends');chooseCard(0);keyPress('ArrowLeft');
 assert(detail.innerHTML.includes('16 of 16')&&detail.innerHTML.includes(names[282]));
 keyPress('ArrowRight');assert(detail.innerHTML.includes(names[49]));
 click('wildBack');assert.deepEqual(results(),featured);
 back();assert.equal(document.activeElement.id,'title');assert(!S);

 S={i:0,team:[{id:4,hp:20}],reserve:[],caught:[4],seen:[4],battle:{turn:2}};
 const before=JSON.stringify(S);
 assert(theatreTitle().includes('Continue'));
 wildlingGallery();chooseCard(0);
 // Opening the book must not fetch 282 animation sheets at once.
 assert(!grid.innerHTML.includes('presence/'));
 assert.equal(detail.innerHTML.match(/src="presence\//g).length,1);
 // Only a fully decoded, current sheet can replace a portrait.
 const stale=$('wildSheet'),finish=stale.onload;
 click('wildNext');stale.naturalWidth=stale.naturalHeight=900;finish();
 assert(!$('wildScene').classList.contains('hasPainting'));
 $('wildSheet').onerror();assert($('wildPoses').hidden);
 assert(!$('wildScene').classList.contains('hasPainting'));
 click('wildPrev');
 const timers=new Map();
 let count=0;
 setTimeout=(f,ms)=>{timers.set(++count,{f,ms});return count};
 clearTimeout=key=>timers.delete(key);
 function loadSheet(){
  const sheet=$('wildSheet');
  sheet.naturalWidth=sheet.naturalHeight=864;
  sheet.onload();
  assert($('wildScene').classList.contains('hasPainting'));
  assert($('wildPoses').classList.contains('ready'));
  for(let i=0;i<4;i++)assert.equal($('wildPose'+i).paint.slice(1,5).join(),[(i%2)*432,(i>>1)*432,432,432].join())
 }
 function cycle(id,alt){
  assert(detail.innerHTML.includes('src="presence/'+id+(alt?'-crown':'')+'.webp"'));
  assert.equal(timers.size,0);loadSheet();
  let elapsed=0;
  for(const pose of [0,1,2,3,2,1,0]){
   assert($('wildPose'+pose).dataset.current==='true');
   assert.equal($('wildPainting').paint.slice(1,5).join(),$('wildPose'+pose).paint.slice(1,5).join());
   assert.equal(timers.size,1);
   const [[key,{f,ms}]]=timers;
   assert(ms>0);
   elapsed+=ms;
   timers.delete(key);f()
  }
  assert.equal(Math.round(elapsed),battlePresence.period(id,alt));
  click('wildPause');assert.equal(timers.size,0);
  click('wildPose3');assert.equal($('wildPose3')['aria-pressed'],'true');
  assert.equal($('wildPainting').paint.slice(1,5).join(),'432,432,432,432');
  click('wildPause');assert.equal(timers.size,1)
 }
 let pending;
 requestAnimationFrame=f=>{assert(!pending);pending=f};
 const frame=ms=>{const f=pending;pending=null;f(ms*(quick?.62:1))};
 for(const id of roster){
  const markup=detail.innerHTML;
  const bg=secretId(id)?lairArt(id):guideBackdrop(id);
  assert(artFiles[bg]&&markup.includes('url('+bg+')'),bg);
  assert(markup.includes('src="'+wildlingSrc(id)+'"')&&markup.includes('src="'+attackArt(id)+'"'));
  assert(markup.includes(moves['s'+id].name)&&markup.includes(bookId(id)));
  assert.equal(markup.includes('class="firstCoil"'),hasWindupArt(id));
  assert(!markup.includes('data-part="attack"'));assert.notEqual(wildlingSrc(id),attackArt(id));
  assert.equal(markup.includes('id="wildForm"'),hasCoilPose(id));
  cycle(id,false);
  if(hasCoilPose(id)){
   assert(markup.includes(coilArt(id)));click('wildForm');
   assert(detail.innerHTML.includes(finalStarter(id)?awakeImg(id):radianceArt(id)));
   assert.equal(detail.innerHTML.includes('mythSeal'),featured.includes(id));
   assert(detail.innerHTML.includes(attackArt(id,true))&&detail.innerHTML.includes(coilArt(id,true)));
   assert(!detail.innerHTML.includes('src="'+attackArt(id)+'"'));
   cycle(id,true);
   click('wildForm');assert.equal(detail.innerHTML,markup)
  }
  const scene=$('wildScene'),play=$('wildPlay');
  let painted=0;
  const z=new Proxy({},{get:()=>()=>{painted++;return z}});
  const canvas={clientWidth:340,clientHeight:350,getContext:()=>z};
  const image={naturalWidth:600,animate(){return {cancel(){}}}};
  scene.querySelector=s=>s==='.firstSpark'?canvas:s==='.firstCoil'&&!hasWindupArt(id)?null:image;
  quick=id%2===0;
  await click('wildPlay');frame(0);assert(scene.classList.contains('winding'));
  frame(420);assert(scene.classList.contains('striking')&&painted>4);
  frame(1100);assert(!pending&&!play.disabled);
  await click('wildPlay');frame(0);click('wildNext');frame(80);
  assert(!pending&&!play.disabled)
 }
 assert(detail.innerHTML.includes('1 of 282'));
 assert.equal(timers.size,0);
 loadSheet();
 const oldCanvas=$('wildPainting');
 click('wildBack');assert.equal(timers.size,0);assert.equal(oldCanvas.width,0);
 motionLow=true;chooseCard(281);click('wildPlay');
 assert(!detail.innerHTML.includes('id="wildPause"'));
 loadSheet();
 assert(!pending&&$('wildScene').classList.contains('striking'));
 click('wildPose2');assert(!$('wildScene').classList.contains('striking'));
 assert.equal($('wildPlay')['aria-pressed'],'false');
 assert.equal($('wildPose2')['aria-pressed'],'true');
 click('wildForm');loadSheet();assert.equal($('wildPose2')['aria-pressed'],'true');
 assert.equal(timers.size,0);
 click('wildCall');back();assert.equal(JSON.stringify(S),before);
 console.log('Passed 282 motion loops, 19 alternate loops, pose selection, reduced motion, portraits, strikes, search, cancellation and save isolation.')
}
context.requestAnimationFrame=()=>{};
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
