// Run with node tests/landform-routes.cjs. Golden values from the coast just
// before the terrain overhaul (3ae3680). Paint is deliberately excluded.
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const digest=data=>crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex').slice(0,16);
// Per island, crossing closed then open. Each entry covers the grid, all
// destination and trainer records, then the short and long route plans.
const expected=[
 "c37af0614294820c 55a90ea505dd1119 2f544e47566a0a97", // Bellhaven closed
 "328e505a15e9a297 5ab3a2f4d19f5494 fbabc3d0da994cd4", // Bellhaven open
 "f8b9c04acd9a7d0c 91a405186f68405a e5284cf99db971c6", // Coral Key closed
 "6b77435f73812aee d2833576592130bb cb7b7371417f0f8a", // Coral Key open
 "01b70a511398fddd f69b1463bf394e4c 054338a971b438ca", // Cinder Cay closed
 "e6d7027656628143 4424fb81b4ba98a1 40b92d33f2280319", // Cinder Cay open
 "22232dc181e12900 f4f740f5eaad6635 970ab7a0e44584bb", // Fernwild closed
 "c487d24db996729e 7621fe2b72f2b9a8 0babf07d6b18ead1", // Fernwild open
 "f984a8de6982498e bb3429a401c7fa7b 6933f86d70a8d411", // Voltridge closed
 "f6af05f9df2f387d 0e504f5c4ae4c785 d7f82494eaaab0db", // Voltridge open
 "9c42f5e9d560e147 ddb9434b25f04c24 bf95b844c7bf5738", // Snowcap closed
 "bd7bdd0597ded208 f72f56ea5f50472d 4281eb575ea8d0e5", // Snowcap open
 "903b304d0d255d99 1571aef7bcb61d46 45c5a8556f3eb8d9", // Gloam Isle closed
 "0139c3240bdcb43b b852d9668b5bc503 c39a13f681038033", // Gloam Isle open
 "0a8b02919d3f99ac daf8126632c8a069 e8f7a616f95a1287", // Sunspire closed
 "da2eb083f0a21d99 66afd86e271bd2d9 891f1637ebbe082c", // Sunspire open
];
const elements={},storage=new Map(),noop=()=>{};
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty:noop},dataset:{},classList:{toggle:noop},
 setAttribute:noop,append:noop,getContext(){return this},remove:noop,animate(){return {}},focus:noop,
 querySelector(){return this},querySelectorAll(){return []},scrollIntoView:noop});
const context=vm.createContext({assert,console,performance,digest,expected,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 setTimeout:f=>f(),clearTimeout:noop,requestAnimationFrame:noop,
 document:{getElementById:id=>elements[id]??=element(),createElement:element,querySelectorAll:()=>[]},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,file] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(file),context,{filename:file});

function check(){
 paint=()=>({});renderMap=sizeMap=drawNotes=popup=()=>{};
 motionLow=true;Math.random=()=>.61;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 closeUI();S.intro=false;S.flags.firstWild=S.flags.taught=true;
 upgrade(S);const initial=JSON.stringify(S);
 function snapshot(label,open){
  assert.equal(mode,'map');assert(onMainland());assert.equal(bridgeOpen(),open);
  assert(passable(S.x,S.y),label+' uses a walkable checkpoint');
  const grid=digest([W,H,map.map(row=>row.join('')),[...flyOver].sort((a,b)=>a-b)]);
  const destinations=landmarks.map(p=>{
   assert.equal(thingsMap.get(p.id),p,label+' landmark '+p.id);
   const trainer=p.trainer==null?null:trainerData(p.trainer);
   return [p.id,p.x,p.y,p.radius,p.w,p.h,p.special,p.who,p.obj,p.mon,p.trainer,p.facing,p.sightRange,
    trainer?.actor,trainer?.level,trainer?.ids];
  });
  const layout=digest([destinations,[...thingsMap.keys()]]);
  const plans=['shop','coach20','winch','gym'].map(id=>{
   const p=thingsMap.get(id);assert(p,label+' '+id);
   const steps=bestTrail(p),direct=route(S.x,S.y,p.x,p.y,true);
   if(!open&&id==='gym'){assert.equal(steps,null);assert.equal(direct,null);return null}
   assert(steps&&direct,label+' missing '+id);
   if(id==='shop')assert(steps.length<=12);
   if(id==='winch')assert(steps.length>=50);
   for(const plan of [steps,direct]){
    let x=S.x,y=S.y;
    for(const d of plan){
     x+=dirs[d][0];y+=dirs[d][1];assert(passable(x,y),label+' blocked route to '+id)
    }
    assert(Math.abs(x-p.x)+Math.abs(y-p.y)<=1,label+' wrong endpoint for '+id)
   }
   return [steps.join(''),direct.join('')]
  });
  return [grid,layout,digest(plans)].join(' ')
 }
 for(let i=0;i<8;i++)for(const open of [false,true]){
  S=JSON.parse(initial);S.crests=i+Number(open);S.ride='';travel(i);closeUI();
  const label=areas[i].n+(open?' open':' closed');
  // Use a checkpoint one step from the landing, not the default spawn.
  const [dx,dy]=dirs[bestTrail(thingsMap.get('winch'))[0]];
  S.x+=dx;S.y+=dy;save();
  const state=()=>JSON.stringify([S.i,S.area,S.x,S.y,S.crests,S.team,S.items,S.coins,S.steps,S.won]);
  const before=state(),layout=snapshot(label,open);
  assert.equal(layout,expected[2*i+Number(open)],label);
  // Force a fresh map build through the real save loader and resume flow.
  S=B=loadedAtlas=trailCache=null;map=ground=water=trees=landmarks=thingsMap=undefined;mode='title';
  S=loadGame();assert(S);resume();closeUI();
  assert.equal(state(),before,label+' save changed');
  assert.equal(snapshot(label,open),layout,label+' map changed on reload')
 }
 console.log('All eight coasts retain collision, landmarks, trainers and routes with both crossing states and 16 cold reloads.')
}
vm.runInContext('('+check.toString()+')()',context)
