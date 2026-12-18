// Exercise the standalone trials with no save, then with an in-progress game.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=read('index.html');
assert(html.includes('href="isles.css'));
const elements={};
function node(id){
 const classes=new Set();
 return {id,value:'',dataset:{},style:{setProperty(){}},isConnected:true,
  classList:{add:k=>classes.add(k),remove:(...keys)=>keys.forEach(k=>classes.delete(k)),
   contains:k=>classes.has(k),toggle(k){if(classes.delete(k))return false;classes.add(k);return true}},
  set innerHTML(markup){
   this.markup=markup
  },
  get innerHTML(){return this.markup||''},
  setAttribute(k,v){this[k]=v},closest(){return this},remove(){},append(){},scrollIntoView(){},
  focus(){document.activeElement=this},getContext(){return this},fillRect(){},drawImage(){},
  querySelector(){return this},animate(){return {cancel(){}}}
 }
}
const document={getElementById:id=>elements[id]??=node(id),createElement:node,activeElement:node('title')};
const context=vm.createContext({console,assert,document,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:3,artFiles:JSON.parse(read('art-index.json')).art,
 localStorage:{getItem(){return null},setItem(){assert.fail('Trials wrote to storage')}}});
for(const [,src] of html.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});

async function exercise(){
 const click=id=>$(id).onclick();
 assert.equal(mode,'title');
 assert(theatreTitle().includes('islandTour()'));
 islandTour();assert.match(over.innerHTML,/Bellhaven/);back();
 S={team:[{id:3,first:true}],i:7,battle:{kind:'legend',turn:5},flags:{},reserve:[],caught:[3],seen:[3],crests:7,starter:1};
 const saved=JSON.stringify(S);
 assert(theatreTitle().includes('islandTour()'));
 for(const i of [0,1,2,3,4,5,6,7]){
  for(const id of [3,6,9]){
   const s=circuitState(i,id);
   motionLow=id===9;quick=id===6;
   islandTour();click('isle'+i);
   assert(over.innerHTML.includes(areas[i].n));
   assert(over.innerHTML.includes('bg/'+(i+1)+'.webp'));
   click('islePlay');assert(over.innerHTML.includes(names[s.foe]));
   click('trial'+id);assert(over.innerHTML.includes(islandArena(i)));
   assert.equal($('trialAction2').disabled,true);
   while(s.rival>0&&s.hp>0&&s.round<20){
    const {heavy,ward}=trialIntent(s);
    const action=heavy?1:s.sparks>=2?2:ward||i===5&&s.sparks===0?1:0;
    const out=trialOutcome(s,action);
    const work=click('trialAction'+action);
    await click('trialAction'+action);await work;
    s.rival=out.rival;s.hp=out.hp;s.sparks=out.sparks;s.round++;
    assert.equal($('trialNumUs').textContent,s.hp+' / 100');
    assert.equal($('trialNumThem').textContent,s.rival+' / '+s.max)
   }
   assert.equal(s.rival,0,JSON.stringify(s));
   assert.match(over.innerHTML,/Trial cleared|Eight islands conquered/);
   click('trialContinue');assert(over.innerHTML.includes(areas[(i+1)%8].n));
   back();assert.equal(JSON.stringify(S),saved);assert.equal(B,null);assert.equal(mode,'title')
  }
 }
 assert.equal(circuitWins.size,8);
 islandTour(7);click('islePlay');click('trial3');
 for(let k=0;k<12&&over.innerHTML.includes('trialFight');k++)await click('trialAction0');
 assert.match(over.innerHTML,/Rematch/);
 click('trialContinue');assert.match(over.innerHTML,/trialFight/);
 const strike=click('trialAction0');back();await strike;
 assert.match(over.innerHTML,/islePage/);back();
 assert.equal(over.innerHTML,'');assert.equal(B,null);assert.equal(JSON.stringify(S),saved);
 console.log('All eight island exhibitions passed for all three starters, defeat, rematch, cancellation and save isolation.')
}
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
