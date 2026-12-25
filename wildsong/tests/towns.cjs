// node tests/towns.cjs
// Walk the eight redrawn towns with the real generator: every door, person,
// quest target and exit is reachable, and a save from any old tile is safe.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const noop=()=>{},gradient=()=>({addColorStop:noop}),nodes={},storage=new Map();
const graphics=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:s=>({width:s.length*7})},{get:(o,k)=>o[k]??noop,set:()=>true});
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty:noop},dataset:{},classList:{toggle:noop,add:noop,remove:noop},
 setAttribute:noop,append:noop,getContext:()=>graphics,remove:noop,animate:()=>({}),querySelector(){return this}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:2,requestAnimationFrame:noop,
 setTimeout:f=>f(),clearTimeout:noop,document:{getElementById:id=>nodes[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,s] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(s),context,{filename:s});
function check(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=()=>{};
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.firstWild=S.flags.taught=1;
 const layouts=new Set(),spots=new Set();
 let doors=0,people=0,exits=0,saves=0,targets=0;
 for(let i=0;i<8;i++){
  const plan=townPlans.plan(i),cx=hubs[i];
  assert.ok(plan,'a plan for island '+i);
  for(const r of plan.rows)assert.equal(r.length,25,'ragged drawing on '+i);
  for(const crests of [i,8]){
   S.crests=Math.max(i,crests);travel(i);
   if(crests===i)for(const f of ['span','deep'])delete S.flags[f+i];
   assert.deepEqual([S.x,S.y],[cx,42],'arrival tile moved on '+i);
   const flood=new Set([42*W+cx]),q=[[cx,42]];
   for(const [x,y] of q)for(const [a,b] of dirs){const u=x+a,v=y+b,k=v*W+u;if(!flood.has(k)&&!'~X^'.includes(terrain(u,v))){flood.add(k);q.push([u,v])}}
   const near=(x,y)=>flood.has(y*W+x)||dirs.some(([a,b])=>flood.has((y+b)*W+x+a));
   // Doors open on the cell below, so the player always arrives at the front.
   for(const id of ['heal','shop','home','studio']){
    const p=thingsMap.get(id);assert.ok(flood.has((p.y+1)*W+p.x),'no way to the door of '+id+' on '+i);doors++;
    assert.ok(':='.includes(terrain(p.x,p.y+1)),'doorstep of '+id+' on '+i);
    for(let d=-1;d<=1;d++)assert.equal(terrain(p.x+d,p.y),'X','solid front of '+id)
   }
   for(const p of landmarks){
    if(p.y<27||!active(p))continue;
    if(!p.mon||p.nest||p.sight!==undefined){assert.ok(near(p.x,p.y),'cannot reach '+(p.id||p.obj)+' at '+[p.x-cx,p.y]+' on '+i);targets++;if(p.who)people++}
    else assert.ok(near(p.x,p.y),'wildlife stranded: '+p.id+' on '+i)
   }
   // The old main road, the ferry, and every quest place beyond town.
   for(const [x,y] of [[cx,34],...(cx>20?[[cx-14,39]]:[]),...(cx<60?[[cx+14,39]]:[])]){
    assert.ok(near(x,y)||near(x,y-1)||near(x,y+1),'closed exit at '+[x-cx,y]+' on '+i);exits++
   }
   for(const id of ['port','skiff','friend','villager','site','guard','bridge','worksite','station','winch'])
    assert.ok(bestTrail(thingsMap.get(id)),'no trail to '+id+' on '+i);
   for(const [a,b,y] of [plan.walk])for(let x=Math.ceil(cx+Math.min(a,b));x<=cx+Math.max(a,b);x++)
    assert.ok(!'~X'.includes(terrain(x,y)),'the evening stroll is blocked at '+[x-cx,y]+' on '+i)
  }
  layouts.add(map.slice(38,51).map(r=>r.slice(cx-11,cx+11).join('')).join('/'));
  spots.add(['heal','shop','home','studio','port'].map(id=>[thingsMap.get(id).x-cx,thingsMap.get(id).y]).join('/'));
  // A save from the previous release can sit on any of these tiles.
  for(let y=33;y<52;y++)for(let x=Math.max(2,cx-13);x<=cx+13;x++){
   S.x=x;S.y=y;S.ride='';
   const solid=!passable(x,y),old=route(cx,42,x,y);
   if(!solid&&old)continue;
   // Moving a save never edits the coast, so check every tile on one board.
   assert.ok(townPlans.rescue(),'no rescue from '+[x-cx,y]+' on '+i);if(!(saves++%60)){S.x=x;S.y=y;loadedAtlas=null;save();S=loadGame();showMap()}
   assert.ok(passable(S.x,S.y)&&route(S.x,S.y,cx,42),'save stranded at '+[x-cx,y]+' on '+i);
   assert.ok(Math.hypot(S.x-x,S.y-y)<=16.5,'save thrown across the island from '+[x-cx,y]+' on '+i)
  }
 }
 assert.equal(layouts.size,8);assert.equal(spots.size,8,'two towns share a street plan');
 console.log('Eight different towns: '+doors+' doors, '+people+' people, '+targets+' places, '+exits+' exits and '+saves+' stranded saves all lead back to the landing.')
}
vm.runInContext('('+check+')()',context);
