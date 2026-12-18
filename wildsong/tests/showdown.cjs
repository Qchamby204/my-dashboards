// The live Showdown selector and Arena loop with an in-memory DOM, instant
// timers and write-protected storage. Run with node tests/showdown.cjs.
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
 localStorage:{getItem(){return null},setItem(){assert.fail('Showdown wrote to storage')}}});
for(const [,src] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});

async function exercise(){
 const click=id=>$(id).onclick(),action=n=>click('trialAction'+n);
 const preview=()=>over.innerHTML.includes('id="duelDesk"');
 const key=k=>$('duelDesk').onkeydown({key:k,preventDefault(){},stopPropagation(){}});
 const ordered=()=>over.innerHTML.match(/<strong>([^<]+)<\/strong>/g).join(' ');
 assert.equal(showdownDuels.length,11);
 const covered=new Set(showdownDuels.flatMap(([a,b])=>[a,b]));
 assert.equal(covered.size,22);
 for(const i of [2,5,8,3,6,9,49,50,51,52,53,54,123,132,141,276,277,278,279,280,281,282])assert(covered.has(i));
 assert.equal(mode,'title');assert(!S&&!B);
 openShowdown();
 assert(preview());assert.match(ordered(),/Pyroclast.*Nivarael/);assert.match(over.innerHTML,/restFrames/);
 click('duelPrev');assert.match(ordered(),/Umbrelune.*Orison/);
 key('ArrowRight');assert.match(ordered(),/Pyroclast.*Nivarael/);
 const swipe=(x,y,button=false)=>{
  $('duelPair').ontouchstart({touches:[{clientX:135,clientY:210}],target:{closest:()=>button}});
  $('duelPair').ontouchend({changedTouches:[{clientX:135+x,clientY:210+y}]})
 };
 swipe(-35,3);swipe(-97,-130);swipe(-108,0,true);assert.match(ordered(),/Pyroclast.*Nivarael/);
 swipe(-91,4);assert.match(ordered(),/Grovarch.*Voltaurex/);
 swipe(110,-5);assert.match(ordered(),/Pyroclast.*Nivarael/);
 click('duelList');assert.match(over.innerHTML,/Choose a duel/);back();
 assert.equal(document.activeElement.id,'duelList');
 key('Escape');assert.equal(over.innerHTML,'');assert.equal(document.activeElement.id,'picker');
 S={i:2,team:[{id:5,hp:12}],flags:{},battle:{turn:5},crests:2,caught:[5],seen:[5]};
 const before=JSON.stringify(S);
 let exits=0;
 for(const reverse of [false,true]){
  motionLow=reverse;quick=!reverse;
  openShowdown(()=>{exits++;closeUI()});
  assert.match(over.innerHTML,/0 of 11 won/);
  click('duelGo');click('isleExit');assert(preview());
  click('duelGo');
  for(let k=0;k<14&&!preview();k++)await action(0);
  assert.match(over.innerHTML,/Guard the first hit/);assert.match(over.innerHTML,/0 of 11 won/);
  for(let n=0;n<11;n++){
   const [left,right,i,title]=showdownDuels[n];
   assert(over.innerHTML.includes(title));
   click('duelList');click('duelPick'+n);
   if(reverse)click('duelSwap');
   const id=reverse?right:left,foe=reverse?left:right;
   assert.equal(ordered(),'<strong>'+names[id]+'</strong> <strong>'+names[foe]+'</strong>');
   assert(over.innerHTML.includes(islandArena(i)));
   click('duelGo');
   assert.equal($('trialNumUs').textContent,'150 / 150');
   assert.equal($('trialNumThem').textContent,'150 / 150');
   assert.equal($('trialAction2').disabled,false);
   assert.match($('trialTell').textContent,/Heavy hit/);
   await action(2);
   assert.equal($('trialNumUs').textContent,(102-exhibitionBonus(foe,id))+' / 150');
   assert.equal($('trialNumThem').textContent,(102-exhibitionBonus(id,foe))+' / 150');
   for(let turn=0;turn<20&&!preview();turn++){
    const tell=$('trialTell').textContent;
    const command=tell.includes('Heavy hit')?1:!$('trialAction2').disabled?2:tell.includes('Ward')?1:0;
    await action(command)
   }
   assert(preview());assert(over.innerHTML.includes((n+1)+' of 11 won'));
   if(n===0){click('duelRetry');click('isleExit');click('duelNext')}
   else if(n<10)click('duelGo')
  }
  assert.match(over.innerHTML,/All eleven duels won/);
  click('duelClose')
 }
 assert.equal(exits,2);assert.equal(circuitWins.size,0);
 assert.equal(JSON.stringify(S),before);assert.equal(B,null);assert.equal(mode,'title');
 console.log('All 11 Showdowns won from both sides. Checked two opening signatures, swap, loss, rematch, list, focus, session reset and save isolation.')
}
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});
