// node tests/traveller-talk.cjs
// Full street greeting and story reel, backed by the normal slot writer.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),nodes={},storage=new Map(),noop=()=>{};
const gradient=()=>({addColorStop:noop});
const alpha=[];
const graphics=new Proxy({globalAlpha:1,save(){alpha.push(this.globalAlpha)},restore(){this.globalAlpha=alpha.pop()},createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:s=>({width:s.length*7})},{get:(o,k)=>o[k]??noop});
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty:noop},dataset:{},classList:{toggle:noop},
 setAttribute(k,v){this[k]=v},append:noop,getContext:()=>graphics,remove:noop,animate:()=>({}),querySelector(){return this}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 requestAnimationFrame:noop,setTimeout:f=>f(),clearTimeout:noop,document:{getElementById:id=>nodes[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,script] of html.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
function check(){
 const nothing=()=>{};
 paint=()=>({});renderMap=drawNotes=popup=islandLandscape.draw=nothing;
 districtLife=fieldLife=witnessTrail=regionalLight=eveningMist=coastAtmosphere=threadOnRoof=havenSky=coralSky=emberSky=fernLight=voltLight=coastBearing=nothing;
 const im={naturalWidth:110,naturalHeight:120};
 for(let i=0;i<100;i++)folk[i]=objs[i]=im;
 for(let i=1;i<=speciesTotal;i++)wildArt[i]=im;
 islandArchitecture=coastalSprite=()=>im;
 fieldCel=()=>false;
 motionLow=true;Math.random=()=>.61;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.firstWild=S.flags.taught=true;S.crests=8;
 let time=0,finds=0,weather=0;
 const logs=[new Set(),new Set(),new Set(),new Set()];
 const originalGo=go;
 go=id=>{assert.equal(id,'villager');assert(!reel);finds++;originalGo(id)};
 almanac=()=>{assert(!reel);weather++};
 const visitors=()=>villages.walkers(time+=60,tx-1.26).filter(p=>p.local);
 const open=p=>{villages.greet(p);assert(!reel);assert(over.innerHTML.includes(castNames[p.obj]));nextScene();assert(reel)};
 const row=()=>reel.rows[reel.n];
 const snapshot=()=>JSON.stringify([S.flags,S.items,S.coins,S.crests,S.chapter,S.steps,S.caught,S.seen]);
 const drawings={};
 function thought(p,time){
  const commands=[];
  for(const op of ['translate','rotate','lineTo','ellipse'])c[op]=(...args)=>{
   assert(args.every(Number.isFinite));commands.push([op,...args])
  };
  villages.draw({...p,opacity:1,near:true},time,49,241,40);
  for(const op of ['translate','rotate','lineTo','ellipse'])delete c[op];
  assert(commands.filter(([op])=>op==='ellipse').length>=1);
  return JSON.stringify(commands)
 }
 for(const branch of [0,1]){
  delete S.travellerTalk;
  for(let i=0;i<8;i++){
   travel(i);
   const pair=visitors();
   assert.equal(pair.length,2);
   for(let j=0;j<2;j++){
    // Both orders, including Tam's separate conversations on two islands.
    const p=pair[branch^j],peer=pair[1-(branch^j)],keyName=i+'-'+p.obj;
    const saved=JSON.stringify(S);
    open(p);exitReel();assert.equal(JSON.stringify(S),saved);
    open(p);
    if(j){assert.equal(row()[1],travellerTalk.memory(i,peer).neighbour);nextLine()}
    assert.equal(row()[0],p.obj);assert.equal(row()[2].choices.length,2);
    const speech=JSON.stringify(S),start=reel.n;
    nextLine();nextLine(99);assert.equal(reel.n,start);assert.equal(JSON.stringify(S),speech);
    const before=snapshot();
    nextLine(branch);
    assert.equal(readJourney(key).d.travellerTalk[keyName],branch);
    const memo=travellerTalk.memory(i,p);
    const picture=thought(p,1);
    assert.equal(thought(p,450),picture,'still mode');
    if(branch)assert.notEqual(drawings[keyName],picture,'distinct thought bubbles');
    else drawings[keyName]=picture;
    assert.equal(row()[0],0);assert.equal(row()[1],memo.hero);
    assert.equal($('scriptStage').dataset.mood,memo.mood);
    nextLine();assert.equal(row()[1],memo.answer);
    [memo.hero,memo.answer,memo.again,memo.neighbour].forEach((line,k)=>logs[k].add(line));
    assert.equal(snapshot(),before);
    if(j){nextLine(1);assert(row()[1].includes(thingsJob().split(',')[0]))}
    nextLine(0);assert(!reel);assert(!over.innerHTML);
    villages.greet(p);assert(over.innerHTML.includes(memo.again));nextScene();
    if(j)nextLine();
    assert(row()[1].includes(thingsJob().split(',')[0]));
    assert.equal(row()[2].choices.length,3);
    nextLine(2);assert(!reel);assert.equal(snapshot(),before);
    open(peer);assert.equal(row()[1],memo.neighbour);exitReel()
   }
   open(pair[0]);nextLine();nextLine(1);assert(!reel);
   assert.equal(onArrival,'villager');closeUI();onArrival=null;path=[]
  }
  assert.equal(Object.keys(S.travellerTalk).length,16);
  const previous=JSON.stringify(S.travellerTalk);
  S=upgrade(readJourney(key).d);
  assert.equal(JSON.stringify(S.travellerTalk),previous);
  travel(2);
  const [guest]=visitors();assert(guest.met);villages.greet(guest);assert(over.innerHTML.includes(travellerTalk.memory(2,guest).again));
  const stale=nextScene;closeUI();travel(7);stale();assert(!reel)
 }
 assert(logs.every(set=>set.size===32));assert.equal(weather,32);assert.equal(finds,16);
 console.log('Travellers passed all 32 replies, callbacks, neighbouring stories, save round trips and local directions.')
}
vm.runInContext('('+check.toString()+')()',context);
