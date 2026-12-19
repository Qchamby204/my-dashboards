'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const nodes={},storage=new Map();
const node=()=>({style:{setProperty(){}},dataset:{},classList:{toggle(){}},setAttribute(){},append(){},
 getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this}});
const context=vm.createContext({console,assert,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:2,
 document:{getElementById:id=>nodes[id]??=node(),createElement:node},
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
for(const [,file] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(file),context,{filename:file});
function run(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=()=>{};sizeMap=()=>{};
 motionLow=true;Math.random=()=>.65;
 function through(choice=0){
  let lines=[];
  while(reel){
   assert(!/undefined/.test($('speech').innerHTML));
   lines.push($('speech').innerHTML);
   nextLine(choice);assert(lines.length<10)
  }
  return lines.join(' ')
 }
 function start(){
  choice=4;newAdventure();assert.equal(pocketLight.link(),'');
  S.flags.firstWild=S.flags.taught=1;flag('meet');journal();
  // Explicitly count the ranger and Trail Captain controls added by the
  // newer releases, while retaining the original controls limit.
  assert.equal((over.innerHTML.match(/onclick="rangerExpeditions.open\(\)"/g)||[]).length,1);
  assert.equal((over.innerHTML.match(/Wayfarer lodge · /g)||[]).length,Number(thingsMap.has('lodgeWayfarer')));
  assert.equal((over.innerHTML.match(/onclick="trailCircuit.journal\(\)"/g)||[]).length,1);
  assert((over.innerHTML.match(/<button/g)||[]).length<=10+Number(thingsMap.has('lodgeWayfarer')));
  assert(over.innerHTML.includes('journalMemories()')&&over.innerHTML.includes('islandNotes()'));islandNotes();
  assert(over.innerHTML.includes('A favour for Nell'));closeUI()
 }
 function routeTo(lens){
  pocketLight.guide(lens);
  const [,n,id]=over.innerHTML.match(/pocketLight.follow\((\d),'(\w+)'\)/)||[];
  assert(over.innerHTML.includes('transform="rotate('));
  assert(id,over.innerHTML);assert.equal(+n,lens);
  assert.equal(lens===0,id.startsWith('roamer'));
  const p=thingsMap.get(id);assert(active(p));
  const steps=bestTrail(p);assert(steps);
  pocketLight.follow(lens,id);assert.equal(onArrival,id);assert.deepEqual(path,steps);
  while(path.length)walk(path.shift());
  clock=0;arrive();
  if(lens===0){
   assert(B&&B.kind==='wild');assert.equal(opponent().id,p.mon);
   finish('run')
  }
  assert(has(id));closeUI()
 }
 start();
 // Nothing is changed by declining the offer or walking out mid-cutscene.
 interact('friend');nextLine();nextLine(0);assert(!S.pocketLight&&!reel);
 interact('friend');nextLine();nextLine(1);assert.match(reel.title,/pocket lighthouse/);
 nextLine();nextLine();nextLine(1);exitReel();assert(!S.pocketLight);
 const baseline=JSON.stringify(S);
 for(const lens of [0,1])for(const truth of [0,1]){
  S=JSON.parse(baseline);showMap();pocketLight.open();through(lens);
  assert.equal(S.pocketLight.lens,lens);
  assert(!S.pocketLight.shores.length);pocketLight.report();assert(!reel);
  // The other lens is locked until three shores have been tested.
  pocketLight.follow(1-lens,lens?'roamer0':'chest');assert.equal(onArrival,null);
  pocketLight.guide(1-lens);assert.match(over.innerHTML,new RegExp('pocketLight.follow\\('+lens));
  routeTo(lens);islandNotes();assert.match(over.innerHTML,/Show Nell your find/);
  const inventory=JSON.stringify(S.items);
  pocketLight.report();through();assert.deepEqual(S.pocketLight.shores,[0]);
  assert.equal(inventory,JSON.stringify(S.items));pocketLight.report();assert(!reel);
  S=loadGame();resume();assert.deepEqual(S.pocketLight.shores,[0]);
  S.crests=1;travel(1);routeTo(lens);
  pocketLight.report();nextLine();nextLine();nextLine(truth);exitReel();
  assert.deepEqual(S.pocketLight.shores,[0]);assert(!S.pocketLight.told);
  pocketLight.report();through(truth);assert.equal(S.pocketLight.told,truth===0);
  S=loadGame();resume();assert.deepEqual(S.pocketLight.shores,[0,1]);
  S.crests=4;travel(4);chapterState().choice=lens;flag('trace');
  // Existing finds count, even when an old save has opened both chests.
  if(lens){flag('chest');flag('relic')}else flag(landmarks.find(p=>p.id.startsWith('roamer')).id);
  pocketLight.report();const lines=through();
  assert(lines.includes(lens?'mountain lift':'blackout'));
  assert(lines.includes(truth?'sit there alone':'little pier'));
  assert.deepEqual(S.pocketLight.shores,[0,1,4]);
  pocketLight.report();assert(!reel);
  const before=JSON.stringify(S);
  for(const n of [0,1]){pocketLight.guide(n);assert(over.innerHTML.includes('Both lenses work'))}
  assert.equal(before,JSON.stringify(S));
  // The dual instrument still routes once after a reload, across all coasts.
  S=loadGame();resume();S.crests=8;
  for(let i=0;i<8;i++){
   travel(i);
   for(const n of [0,1]){
    pocketLight.guide(n);assert(!over.innerHTML.includes('undefined'));
    assert(over.innerHTML.includes('pocketLight.follow('+n)||over.innerHTML.includes('Both chests here are open'))
   }
  }
  S.area='vault';assert(!pocketLight.link());closeUI();pocketLight.open();assert(!reel&&!over.innerHTML)
 }
 // A different slot must never receive the result of a pending scene.
 S=JSON.parse(baseline);showMap();pocketLight.open();S=JSON.parse(baseline);through();assert(!S.pocketLight);
 S.pocketLight={lens:0,shores:[-1,null,1,4,4,'x','<b>'],told:3};pocketLight.open();
 assert(!over.innerHTML.includes('undefined'));assert(over.innerHTML.includes('2/3'));
 console.log('Pocket lighthouse passed both lenses, both gift choices, eight coasts, encounter, chest, save and cancellation tests.')
}
vm.runInContext('('+run+')()',context)
