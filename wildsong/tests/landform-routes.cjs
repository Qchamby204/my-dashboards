// Run with node tests/landform-routes.cjs. Golden values from the coast just
// after the eight town plans in towns.js. Paint is deliberately excluded.
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const digest=data=>crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex').slice(0,16);
// Per island, crossing closed then open. Each entry covers the grid, all
// destination and trainer records, then the short and long route plans.
const expected=[
 "c965df1bbf628b41 7e12760c9107269a 48d2c9d6850be485", // Bellhaven closed
 "3224b3166a795a8f 3eb3cf70baa80bcf fd3badaeb2f71242", // Bellhaven open
 "9db8dfe2942f37f4 a9968e8849f0e1a6 7d2e6fcbd741e52f", // Coral Key closed
 "49b368383d6c1b81 8aebba81bb9b045e 867579b8d7125ec8", // Coral Key open
 "0aab9eb5c1875e64 c275a9b2da432dd3 212faa5375034522", // Cinder Cay closed
 "e3fd7c57428a968e 920f6ecc0e645895 ed69ee9fa4999d77", // Cinder Cay open
 "98dcb45f0af52606 547557095fc68669 68fa6d9e18087d53", // Fernwild closed
 "b3757aecfd33d408 566cb3b22bfaf688 44de9dc32faa9ed7", // Fernwild open
 "1708f6b77a116f4a 6baf788b9193971e bec0982173354552", // Voltridge closed
 "8840f6c9f85e76ef 926bef32ff21c04d df93e814f6572a1d", // Voltridge open
 "410e98c1a3df4186 1a9d4649b4573d09 040edbe420adf737", // Snowcap closed
 "4e65e480c519ec95 0ba2a10a1ec76424 1b7286b449885b2f", // Snowcap open
 "6f479c917dae57a8 4d14c2788d5b922e be0109bd4673d09a", // Gloam Isle closed
 "873ec07f868ea31a 9518f8816831e937 1a897847e3d2d98d", // Gloam Isle open
 "a439af6a618e1343 a458e3614075b78b 59eb962be3e52764", // Sunspire closed
 "eb3b085fd87aa34e 4be81296df9cca74 3e84923589bea7c6", // Sunspire open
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
