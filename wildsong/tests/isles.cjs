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
   contains:k=>classes.has(k),toggle(k,set=!classes.has(k)){if(set)classes.add(k);else classes.delete(k);return set}},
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
 const hasSheet=id=>over.innerHTML.includes('src="presence/'+id+'.webp"');
 assert.equal(mode,'title');
 assert(theatreTitle().includes('islandTour()'));
 islandTour();assert.match(over.innerHTML,/Bellhaven/);back();
 S={team:[{id:3,first:true}],i:7,battle:{kind:'legend',turn:5},flags:{},reserve:[],caught:[3],seen:[3],crests:7,starter:1};
 const saved=JSON.stringify(S);
 assert(theatreTitle().includes('islandTour()'));
 for(const i of [0,1,2,3,4,5,6,7]){
  for(const id of [3,6,9]){
   const s=circuitState(i,id);
   motionLow=id===9&&i%2===0;quick=id===6&&i%2===1;
   islandTour();click('isle'+i);
   assert(over.innerHTML.includes(areas[i].n));
   assert(over.innerHTML.includes('bg/'+(i+1)+'.webp'));
   click('islePlay');assert(over.innerHTML.includes(names[s.foe]));
   for(const pick of [3,6,9,s.foe]){
    assert.equal(hasSheet(pick),!motionLow);
    assert(over.innerHTML.includes('src="'+wildlingSrc(pick)+'"'))
   }
   assert(!hasSheet(s.foe+'-crown'));
   click('trial'+id);assert(over.innerHTML.includes(islandArena(i)));
   for(const actor of [id,s.foe,s.foe+'-crown'])assert.equal(hasSheet(actor),!motionLow);
   assert(over.innerHTML.includes('src="'+coilArt(s.foe)+'"'));
   assert(over.innerHTML.includes('src="'+attackArt(s.foe)+'"'));
   assert(!$('field').classList.contains('mythAwake'));
   assert.equal($('trialAction2').disabled,true);
   while(s.rival>0&&s.hp>0&&s.round<20){
    const {heavy,ward}=trialIntent(s);
    const action=heavy?1:s.sparks>=2?2:ward||i===5&&s.sparks===0?1:0;
    const out=trialOutcome(s,action);
    const work=click('trialAction'+action);
    if(action===1&&!ward)assert($('friend').querySelector('.actor').classList.contains('braced'));
    await click('trialAction'+action);await work;
    s.rival=out.rival;s.hp=out.hp;s.sparks=out.sparks;s.round++;
    if(s.rival&&s.hp)assert.equal($('field').classList.contains('mythAwake'),trialIntent(s).awake);
    for(const side of ['friend','enemy'])assert(!$(side).querySelector('.actor').classList.contains('braced'));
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
 // Play every captain matchup through the same buttons as the title menu.
 for(let i=0;i<8;i++)for(const id of [3,6,9]){
   const d=trailCircuit.data(i);
   islandTour(i);click('captainPreview');assert(over.innerHTML.includes(d.name));click('tcPick'+id);
   const s={...exhibitionState(i,id,d.ids[0]),captain:true};
   assert.equal($('trialTagThem').textContent,d.name+' · '+types[affinity[s.foe]]);
   while(s.rival&&s.hp&&s.round<20){
     const {heavy,ward}=trialIntent(s);
     const action=heavy?1:s.sparks>=2?2:ward?1:0;
     const out=trialOutcome(s,action);
     await click('trialAction'+action);
     Object.assign(s,{rival:out.rival,hp:out.hp,sparks:out.sparks,round:s.round+1})
   }
   assert.equal(s.rival,0);assert.match(over.innerHTML,/wins in/);
   assert.equal(JSON.stringify(S),saved);assert.equal(B,null);back();back()
 }
 console.log('All 24 captain practice pairings won without changing the suspended save.');
 // One ward takes the rival from 60/135 to 68/135 and restores the normal sheet.
 motionLow=quick=false;
 islandTour(2);click('islePlay');click('trial3');
 for(const move of [0,0,0,1])await click('trialAction'+move);
 assert($('field').classList.contains('mythAwake'));
 await click('trialAction0');
 assert(!$('field').classList.contains('mythAwake'));
 back();back();
 islandTour(7);click('islePlay');click('trial3');
 for(let k=0;k<12&&over.innerHTML.includes('trialFight');k++)await click('trialAction0');
 assert.match(over.innerHTML,/Rematch/);
 click('trialContinue');assert.match(over.innerHTML,/trialFight/);
 const strike=click('trialAction0');back();await strike;
 assert.match(over.innerHTML,/islePage/);back();
 assert.equal(over.innerHTML,'');assert.equal(B,null);assert.equal(JSON.stringify(S),saved);
 console.log('All eight island exhibitions passed for three starters, portrait and Crowned sheets, guards, reduced motion, defeat, rematch, cancellation and save isolation.')
}
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
