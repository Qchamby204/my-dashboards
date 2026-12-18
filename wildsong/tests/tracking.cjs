// Run from wildsong with node tests/tracking.cjs. Use the game maps, pools,
// trainer flags, saves, encounters and guide with disposable browser storage.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const elements={},storage=new Map();
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty(){}},setAttribute(){},append(){},getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this},classList:{toggle(){}},dataset:{}});
const context=vm.createContext({
 document:{getElementById:id=>elements[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null},
 console,assert,setTimeout:fn=>fn(),clearTimeout(){},performance,innerWidth:400,innerHeight:760,devicePixelRatio:1
});
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"?]+)/g),m=>m[1]);
assert(scripts.includes('tracking.js'));
for(const f of scripts)vm.runInContext(read(f),context,{filename:f});
vm.runInContext(`
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=()=>{};sizeMap=()=>{};
 animate=()=>({});popup=()=>{};updateBattle=()=>{};drawNotes=()=>{};
 choice=4;newAdventure();
 assert(!grassPatch(10),'First encounter protected');
 S.flags.firstWild=true;S.flags.taught=true;
 let paths=0;
 for(let i=0;i<8;i++){
  S.crests=i;travel(i);S.ride='';
  const target=longLines.find(f=>f.isle===i).first;
  assert(!grassPatch(target+1));
  assert(!grassPatch(areas[i].rare));
  assert(!grassPatch(49));assert(!grassPatch(50));
  for(let id=1;id<=speciesTotal;id++)if(secretId(id))assert(!grassPatch(id));
  const before=JSON.stringify(S);
  guideUI();setFilter('here');entry(target);
  assert(over.innerHTML.includes('grassPlan('+target+')'));
  grassPlan(target);assert(over.innerHTML.includes('followGrass('+target+')'));
  assert(!over.innerHTML.includes(names[target]),'Unknown name spoiler');
  const patch=grassPatch(target);
  assert(patch);assert.deepEqual(patch.steps,route(S.x,S.y,patch.x,patch.y));
  assert.equal(JSON.stringify(S),before,'Guide leaves state unchanged');
  followGrass(target);
  if(firstWalk())assert.equal(path.length,0);
  flag('walked');
  followGrass(target);assert.deepEqual(path,patch.steps);
  for(const d of patch.steps){
   S.x+=dirs[d][0];S.y+=dirs[d][1];assert(passable(S.x,S.y));assert(S.y>=25,'Crossing respected')
  }
  assert.deepEqual([S.x,S.y],[patch.x,patch.y]);assert.equal(terrain(S.x,S.y),'g');
  assert(stepPool().includes(target));assert.deepEqual(stepPool(),stepPool(S.x,S.y));
  const sample=stepPool().find(id=>id!==target);
  Math.random=()=>0;
  assert.equal(grassRoll([sample]),sample);
  assert.equal(grassFocus().misses,0,'Wrong habitat does not advance search');
  S.quiet=1;assert.equal(grassRoll([sample,target]),sample);assert.equal(grassFocus().misses,0);
  S.quiet=0;S.ride='fly';assert.equal(grassRoll([sample,target]),sample);assert.equal(grassFocus().misses,0);
  S.ride='';grassPlan(target);assert(over.innerHTML.includes('Search here'));
  const stock=JSON.stringify(S.items);
  for(let n=1;n<=3;n++){
   followGrass(target);
   assert.equal(B.kind,'wild');assert(!B.rare);assert.equal(opponent().id===target,n===3);
   assert.equal(grassFocus().misses,n%3);
   if(n===2){
    S=loadGame();resume();
    assert.equal(grassFocus().misses,2,'Mid-battle reload');
   }
   finish(n===3?'caught':'run');closeUI()
  }
  assert(bookOwn(target));assert.equal(S.grassSearch,undefined);assert(!grassPatch(target));
  assert.equal(JSON.stringify(S.items),stock,'No item spent on tracking');
  paths++;
 }
 travel(1);S.steps=0;S.coral={phase:0};
 assert(grassPatch(119));assert(!grassPatch(117),'High tide visitor hidden at low tide');
 S.coral.phase=135;assert(grassPatch(117));
 followGrass(117);S.grassSearch.misses=2;
 S.coral.phase=0;assert(!grassPatch(117));
 const p=grassPatch(20);S.x=p.x;S.y=p.y;
 assert.notEqual(grassRoll(stepPool()),117);assert.equal(grassFocus().misses,2);
 travel(0);grassPlan(117);assert(over.innerHTML.includes('Return to the coast of Coral Key'));
 assert.equal(grassRoll([10,117]),10);assert.equal(grassFocus().misses,2);
 stopGrass();assert(!S.grassSearch);save();S=loadGame();assert(!grassFocus());
 S.grassSearch={id:276,i:0,misses:2};
 assert.equal(grassRoll([10,276]),10,'Forged search cannot override a legend gate');
 S.grassSearch={id:'bad',i:0,misses:2};assert.equal(grassStatus(),'');
 console.log('Passed',paths,'island searches, routes, encounter rolls, mid-battle reloads, catches, tide gates and cancellation.');
`,context,{filename:'tracking-tests.js'});
