// Exercise both Cups through their buttons, then recreate the JS context
// from the same storage to test a real tab reload between matches.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"?]+)/g),([,name])=>new vm.Script(read(name),{filename:name}));
const tab=new Map(),device=new Map();
function boot(deny=false){
 const storage=map=>({
  getItem(k){if(deny)throw Error('Unavailable');return map.get(k)??null},
  setItem(k,v){if(deny)throw Error('Unavailable');map.set(k,v)}
 });
 const dom={};
 function node(id){
  const classes=new Set();
  return {id,value:'',dataset:{},style:{setProperty(){}},isConnected:true,
   classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),
    toggle(k,v=!classes.has(k)){if(v)classes.add(k);else classes.delete(k);return v}},
   set innerHTML(html){
    this.html=html;
    if(id!=='over')return;
    for(const e of Object.values(dom))if(e!==this)e.isConnected=false;
    for(const [,key] of html.matchAll(/ id="([^"]+)"/g))dom[key]=node(key)
   },
   get innerHTML(){return this.html||''},
   append(){},remove(){},drawImage(){},fillRect(){},closest(){return this},querySelector(){return this},
   getContext(){return this},focus(){document.activeElement=this},setAttribute(k,v){this[k]=v}
  }
 }
 const document={activeElement:node('title'),createElement:node,getElementById:id=>dom[id]??=node(id)};
 const context=vm.createContext({document,console,assert,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
  setTimeout:f=>f(),clearTimeout(){},sessionStorage:storage(tab),localStorage:storage(device)});
 for(const script of scripts)script.runInContext(context);
 vm.runInContext('('+controls.toString()+')()',context);
 return fn=>vm.runInContext('('+fn.toString()+')()',context)
}
function controls(){
 S={i:7,flags:{},team:[{id:14,hp:5}],battle:{turn:6},crests:4,seen:[14],caught:[14]};
 const saved=JSON.stringify(S);
 Object.assign(globalThis,{
  clean:()=>{assert.equal(JSON.stringify(S),saved);assert(!B);assert.equal(mode,'title');assert.equal(circuitWins.size,0)},
  click:id=>{
   const button=$(id);assert(button.isConnected&&!button.disabled,'unavailable button '+id);
   return button.onclick()
  },
  choose:(slot,n)=>{
   click('cupPick'+slot);
   $('wildSearch').value=String(n);$('wildSearch').oninput();
   assert.equal($('wildCount').textContent,'One match');
   $('wildFilters').onsubmit({preventDefault(){}})
  },
  async fight(lose=false){
   click('cupPlay');assert.match(over.innerHTML,/relayFight/);
   let turns=0;
   while(!over.innerHTML.includes('cupHall')){
    if(over.innerHTML.includes('relayPanel')){
     const who=[0,1,2].find(k=>!over.innerHTML.match(new RegExp('id="relayPick'+k+'"[^>]*disabled')));
     click('relayPick'+who);continue
    }
    const tell=$('trialTell').textContent;
    const k=lose?0:tell.startsWith('Heavy')?1:!$('trialAction2').disabled?2:tell.startsWith('Ward')?1:0;
    await click('trialAction'+k);assert(++turns<60,'battle should finish')
   }
   assert(over.innerHTML.includes(lose?'Retry match':turns+' turns'));
   clean();return turns
  }
 })
}
async function test(){
 assert(read('cup.html').includes('#cup'));
 let run=boot();
 const turns=await run(async()=>{
  arenaDesk(6);click('matchCup');assert.match(over.innerHTML,/Change leader, Pyroclast/);
  click('cupExit');assert.equal(document.activeElement.id,'matchCup');
  click('matchCup');click('cupHelp');click('cupDone');
  click('cupPick2');back();assert.equal(document.activeElement.id,'cupPick2');
  choose(0,9);assert.match(over.innerHTML,/Change leader, Tidalis/);
  assert.match(over.innerHTML,/Change reserve 1, Pyroclast/);
  choose(1,276);assert.match(over.innerHTML,/Change reserve 1, Heliovar/);
  click('cupPlay');const previous=click('trialAction0');click('isleExit');await previous;
  assert.match(over.innerHTML,/Start match 1/);
  await fight(true);
  return fight()
 });
 assert.deepEqual(JSON.parse(tab.get('wildfront.cup.v1.0')),{team:[9,276,3],times:[turns]});
 run=boot();
 await run(async()=>{
  crownCup.open();assert.match(over.innerHTML,/Start match 2/);
  assert.match(over.innerHTML,/Change reserve 1, Heliovar/);
  click('cupRoute1');assert.match(over.innerHTML,/Start match 1/);
  choose(2,123);await fight();assert.match(over.innerHTML,/Start match 2/);
  click('cupRoute0');assert.match(over.innerHTML,/Change reserve 1, Heliovar/);
  await fight();assert.match(over.innerHTML,/Start the final/);
  await fight();assert.match(over.innerHTML,/Sun champions/);
  assert.match(over.innerHTML,/New best/);click('cupAgain');
  assert.match(over.innerHTML,/Change reserve 2, Astrava/);assert.match(over.innerHTML,/Start match 2/);
  await fight();await fight();assert.match(over.innerHTML,/Moon champions/);
  click('cupSame');assert.match(over.innerHTML,/Moon Cup best/);assert.match(over.innerHTML,/Start match 1/);
  click('cupExit');clean()
 });
 for(const k of [0,1]){
  const key='wildfront.cup.v1.'+k;
  assert.deepEqual(JSON.parse(tab.get(key)).times,[]);
  assert(Number(device.get(key+'.best'))>0)
 }
 assert.equal(device.size,2);
 assert.deepEqual([...tab.keys()].sort(),['wildfront.cup.choice','wildfront.cup.v1.0','wildfront.cup.v1.1']);
 tab.set('wildfront.cup.v1.1','{"team":[9,9,9],"times":[1]}');
 boot()(()=>{crownCup.open();assert.match(over.innerHTML,/Start match 1/);assert.match(over.innerHTML,/Moon Cup best/)});
 await boot(true)(async()=>{
  crownCup.open();await fight();back();crownCup.open();assert.match(over.innerHTML,/Start match 2/);clean()
 });
 console.log('Both Cup finals, defeat, retry, gallery swaps, exit mid-turn, reload, record and unavailable storage passed.')
}
test().catch(e=>{console.error(e);process.exitCode=1});
