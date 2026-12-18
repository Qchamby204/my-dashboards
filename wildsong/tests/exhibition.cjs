// Free matches share the Keeper stage but must never change either save slot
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
 localStorage:{getItem(){return null},setItem(){assert.fail('Exhibition wrote to storage')}}});
for(const [,src] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});

async function exercise(){
 const click=k=>$('trialAction'+k).onclick();
 let exits=0;
 function play(id,foe,i=0){exhibitionBattle({id,foe,i,back:()=>{exits++;closeUI()}})}
 const turn=(s,k)=>{
  const out=trialOutcome(s,k);
  Object.assign(s,{hp:out.hp,rival:out.rival,sparks:out.sparks,round:s.round+1});
  return out
 };
 const best=s=>trialIntent(s).heavy?1:s.sparks>=2?2:trialIntent(s).ward?1:0;
 assert.equal(exhibitionBonus(6,3),6);
 assert.equal(exhibitionBonus(3,6),-6);
 assert.equal(exhibitionBonus(3,3),-6);
 assert.equal(exhibitionBonus(3,12),0);
 play(0,3);play(1,283);play(6,3,-1);play(6,9,8);assert.equal(over.innerHTML,'');
 play(6,276);assert(over.innerHTML.includes('freeFight'));back();assert(!S&&!B);
 S={i:4,flags:{},team:[{id:3,hp:3}],battle:{turn:7},crests:3,seen:[1,2,3],caught:[1,2,3]};
 const save=JSON.stringify(S);
 circuitWins.add(3);
 // Check every pair, including mirror matches. Guarding all heavy hits
 // and spending sparks on openings must be a winning strategy for each.
 const alt=[];
 for(let id=1;id<=speciesTotal;id++){
  if(mythicArt(id)||finalStarter(id))alt.push(id);
  for(let foe=1;foe<=speciesTotal;foe++){
   const s=exhibitionState(foe%8,id,foe);
   while(s.hp&&s.rival&&s.round<15){
    const intent=trialIntent(s);
    if(s.round===2)assert(intent.heavy);
    turn(s,best(s))
   }
   assert.equal(s.rival,0);assert(s.hp>0)
  }
 }
 assert.equal(alt.length,19);
 // Both forms must change independently even in mirror matches. A double
 // tap spends sparks at most once. Retries start at full HP and zero sparks.
 for(const [n,id] of alt.entries()){
  const foe=alt[(n+1)%alt.length],i=n%8;
  motionLow=n%3===0;quick=n%3===1;
  preloaded.length=0;play(id,foe,i);
  const s=exhibitionState(i,id,foe);
  assert(over.innerHTML.includes(islandArena(i)));
  assert.equal(preloaded.length,motionLow?2:8);
  assert.equal($('trialNumUs').textContent,'150 / 150');
  await click(2);assert.equal($('trialRound').textContent,areas[i].n+' · Round 1');
  while(s.hp&&s.rival&&s.round<15){
   const action=s.round===2?2:best(s);
   if(s.round===2)assert.equal($('trialHint2').textContent,(48+exhibitionBonus(id,foe))+' damage');
   if(s.round===2)assert.equal(s.sparks,2);
   const work=click(action);await click(0);await work;turn(s,action);
   assert.equal($('trialNumUs').textContent,s.hp+' / 150');
   assert.equal($('trialNumThem').textContent,s.rival+' / 150');
   if(s.round===3){
    for(const [k,own] of [[id,true],[foe,false]]){
     const markup=$(own?'friend':'enemy').innerHTML;
     assert(markup.includes(mythicArt(k)?'mythRaised':'sunCrown'));
     assert.equal(markup.includes(attackArt(k,true)),!motionLow);
     assert.equal(markup.includes(coilArt(k,true)),!motionLow)
    }
    assert(!$('field').classList.contains('mythAwake'))
   }
  }
  assert.match(over.innerHTML,/Victory/);
  $('trialContinue').onclick();assert.equal($('trialNumUs').textContent,'150 / 150');assert($('trialAction2').disabled);
  $('isleExit').onclick();assert.equal(over.innerHTML,'')
 }
 motionLow=false;quick=false;
 play(276,276);await click(0);await click(0);
 await click(1);
 assert.match($('enemy').innerHTML,/mythRaised/);assert.doesNotMatch($('friend').innerHTML,/mythRaised/);
 assert.equal($('trialHint2').textContent,'60 damage');
 await click(2);assert.match($('friend').innerHTML,/mythRaised/);back();
 play(10,282);
 for(let k=0;k<12&&over.innerHTML.includes('freeFight');k++)await click(0);
 assert.match(over.innerHTML,/Defeat/);
 $('trialOther').onclick();assert.equal(over.innerHTML,'');
 // Leaving while a form changes must cancel the rest of that turn,
 // including a fresh battle opened before the first promise resolves.
 play(6,3);await click(0);await click(0);
 const pending=click(2);back();play(22,23,5);await pending;
 assert.equal($('trialNumUs').textContent,'150 / 150');
 assert.equal($('trialNumThem').textContent,'150 / 150');
 assert.match($('trialRound').textContent,/Round 1$/);
 $('isleRoot').onkeydown({key:'Escape',stopPropagation(){},preventDefault(){}});
 assert.equal(exits,alt.length+5);
 assert.equal(JSON.stringify(S),save);assert.equal(B,null);assert.equal(mode,'title');
 assert.equal([...circuitWins].join(','),'3');
 console.log('All '+speciesTotal**2+' pairings, 19 transformations on both sides, eight arenas, mirror matches, rematch, exit, and save isolation passed.')
}
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
