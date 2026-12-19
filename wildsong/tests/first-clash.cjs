// Starter spars share the Keeper stage but must never change either save slot
// or award trial wins. Run from the game directory with Node 22 or later.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const nodes={},preloaded=[];
function el(id){
 const classes=new Set();
 return {id,dataset:{},style:{setProperty(){}},isConnected:true,
  classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),
   toggle(k,v=!classes.has(k)){if(v)classes.add(k);else classes.delete(k);return v}},
  set innerHTML(markup){
   this.markup=markup;
   if(id==='over'){
    if(nodes.field)nodes.field.isConnected=false;
    for(const [,key] of markup.matchAll(/ id="([^"]+)"/g))nodes[key]=el(key)
   }
  },
  get innerHTML(){return this.markup||''},
  getContext(){return this},querySelector(){return this},focus(){document.activeElement=this},
  setAttribute(){},append(){},remove(){},drawImage(){},fillRect(){},animate(){return {cancel(){}}}
 }
}
const document={getElementById:id=>nodes[id]??=el(id),createElement:el,activeElement:el('picker')};
const context=vm.createContext({document,console,assert,performance,setTimeout:fn=>fn(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:3,preloaded,
 Image:class{set src(path){preloaded.push(path)}},
 localStorage:{getItem(){return null},setItem(){assert.fail('First Clash wrote to storage')}}});
for(const [,src] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});

async function exercise(){
 const click=k=>$('trialAction'+k).onclick(),atMenu=()=>over.innerHTML.includes('id="sparCove"');
 motionLow=true;
 firstClash();
 assert(atMenu());assert(!S&&!B);
 assert.equal(document.activeElement.id,'spar4');
 $('spar1').onclick();back();assert(atMenu());
 $('sparClose').onclick();assert.equal(over.innerHTML,'');
 S={i:2,flags:{},team:[{id:7,hp:3}],battle:{turn:7},crests:2,seen:[7],caught:[7]};
 const before=JSON.stringify(S);
 let exit=0;
 firstClash(7,()=>{exit++;closeUI()});
 assert.equal(document.activeElement.id,'spar7');
 $('spar1').onclick();
 for(let i=0;i<14&&!atMenu();i++)await click(0);
 assert.match(over.innerHTML,/One more round/);
 for(const id of [4,7,1]){
  $('spar'+id).onclick();
  assert.equal($('trialNumUs').textContent,'108 / 108');
  assert.equal($('trialNumThem').textContent,'108 / 108');
  for(let n=0;n<12&&!atMenu();n++){
   const next=[0,1,2].filter(k=>$('trialAction'+k).classList.contains('sparGuide'));
   assert.equal(next.length,1);if(!n)assert.equal(next[0],2);
   assert(!$('trialAction'+next[0]).disabled);
   await click(next[0]);
   if(!n)assert($('trialAction2').disabled)
  }
  assert(atMenu());assert(over.innerHTML.includes('Spar with '+names[id]+', won'))
 }
 assert.match(over.innerHTML,/Three for three/);$('sparClose').onclick();assert.equal(exit,1);
 motionLow=false;quick=false;
 let calls=0;
 function finite(...values){for(const value of values)if(typeof value==='number')assert(Number.isFinite(value))}
 const z=new Proxy({globalAlpha:1,drawImage(img,...p){finite(...p);calls++},
  createRadialGradient(...a){finite(...a);return {addColorStop:finite}}},
  {get:(o,key)=>o[key]??finite,set(o,k,v){finite(v);o[k]=v;return true}});
 const frames=[{width:304,height:270},{width:315,height:320},{width:331,height:208}];
 for(const id of [1,4,7]){
  assert.equal(firstStrikes.warm(id).length,3);
  for(const d of [1,-1])for(const w of [320,1100])for(const blocked of [true,false]){
   const h=w===320?440:650,sz=w*.31;
   const left={x:w*.22,y:h*.68,floor:h*.68+sz*.4,size:sz},right={x:w*.77,y:h*.4,floor:h*.4+sz*.37,size:sz*.94};
   const s={id,w,h,d,blocked,a:d>0?left:right,b:d>0?right:left};
   const used=new Set();
   for(let n=0;n<=50;n++){
    const t=n/50,p=firstStrikes.pose(s,t);
    finite(p.x,p.y,p.rot);used.add(p.n);
    firstStrikes.paint(z,s,t,frames)
   }
   assert.equal(used.size,3)
  }
 }
 assert.equal(calls,1224*12);assert.equal(firstStrikes.warm(6),undefined);
 quick=true;assert.equal(firstStrikes.warm(4),undefined);
 assert.equal(JSON.stringify(S),before);assert.equal(B,null);assert.equal(mode,'title');
 assert.equal(circuitWins.size,0);
 console.log('Three guided wins, retry, exits, save isolation and 1,224 starter animation frames with articulated silhouettes passed.')
}
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
