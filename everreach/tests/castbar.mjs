// Every attack an enemy prepares has a bar, and the interrupt of all 18 specializations ends it
// at the press, also when another enemy is chosen. Run from everreach.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {castOf,toBreak,toShow,advice,blockFor} from '../castbar.js'
import {bounties,bountyText} from '../bounties.js'
const foe=o=>({active:true,zone:{},pattern:1,cast:{n:'Slam',say:'Move away',from:10,to:12},...o})
{
 const a=foe(),c=castOf(a,11);assert.equal(c.share,.5);assert(c.stop);assert.equal(c.left,1);assert.equal(c.block,blockFor/2)
 assert.equal(castOf(foe({zone:null}),11),null);assert.equal(castOf(foe({wait:20}),11),null);assert.equal(castOf(a,13),null)
 assert(!castOf(foe({pattern:2}),11).stop);assert(!castOf(foe({unbreakable:true}),11).stop)
 // A word that slows time moves the landing, and the bar with it.
 assert.equal(castOf(foe({resolve:14,cast:{n:'x',from:10,at:'resolve'}}),12).share,.5)
 const beast=foe({minor:true}),calm=foe({pattern:2})
 assert.equal(toBreak([beast,a],11),a);assert.equal(toBreak([beast,a],11,{target:beast}),beast);assert.equal(toBreak([calm],11),null);assert.equal(toBreak([a],11,{near:()=>false}),null)
 assert.equal(toShow([beast],11,null),null);assert.equal(toShow([beast],11,beast).e,beast);assert.equal(toShow([beast,a],11,beast).e,beast);assert.equal(toShow([beast,a],11,null).e,a)
 const say=(e,wait,inReach=true)=>advice(castOf(e,11),{skill:'Hush',wait,inReach})
 assert.equal(say(a,0),'Tap Hush');assert.equal(say(a,5),'Move away');assert.equal(say(beast,5),'Hush in 5 s');assert.equal(say(a,null),'Move away');assert.equal(say(calm,0),'Move away');assert.equal(say(a,0,false),'Move closer to interrupt')
}
const base=pathToFileURL(resolve('.')).href+'/',source=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0].replaceAll("from './","from '"+base),cut=source.indexOf('const $=')
const stubs=readFileSync('./tests/adventure.mjs','utf8').split('const tests=`')[1].split('`')[0]
function played(){
 muted=true;refreshUI=()=>restat();notify=announce=uiTick=results=save=dialog=floatAt=flash=animateActor=noop
 worldScene=new T.Scene();camera=new T.PerspectiveCamera(54,2,.11,420);let seed=17
 Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 function stage(cls,spec,i,level,list){
  stopScene();run={i,mode:'Dungeon',solo:true,tier:1,total:1,wave:0,between:0};scene=new T.Scene()
  p=initGear({cls,spec,level,race:0,name:'Pilot',x:0,z:2,angle:Math.PI,completed:[],wins:{},kills:0,progress:Array(8).fill(0),bounties:[]})
  t=1;frame=0;guard=0;auto=1e9;castLock=0;aggro=5;healTime=Infinity;screen='';death=false;cooldown.fill(0);fight.reset();restat();p.hp=st.maxHp=1e6;makePlayer()
  const all=list.map((o,k)=>unit({i,x:k*3-1,z:-1,level,enemy:true,...o}));for(const e of all){e.active=true;e.hp=e.max=1e7}
  updateNear();setUI('play');return all
 }
 const step=()=>{frame++;t+=.05;stepPlay(.05);p.hp=1e6}
 const until=(f,n=900)=>{while(n-->0){if(f())return true;step()}return false}
 let stopped=0
 for(let cls=0;cls<9;cls++)for(let spec=0;spec<2;spec++){
  const who=classes[cls]+' '+spec,i=(cls+spec)%8
  for(const kind of ['keeper','guard','beast']){
   const [e,other]=stage(cls,spec,i,24,[kind==='keeper'?{boss:true,name:keepers[i],kind:5}:kind==='guard'?{elite:true,name:'Guard',kind:3}:{name:beasts[i],kind:kinds[i]},{name:'Dummy',kind:0,calm:true,script:()=>false}])
   // The other enemy is the chosen one, and a skill was used a moment ago.
   select(other,false)
   assert(until(()=>breaker()===e),who+': the '+kind+' never prepared an attack it could stop')
   p.bounties[i]=[{type:'break',goal:2,count:0,i}];castLock=t+.4
   const gone=e.cast;cast(6)
   assert(!e.zone&&!e.cast,who+': '+fight.skill(6).n+' did not stop the '+kind);assert(cooldown[6]>t);assert.equal(p.bounties[i][0].count,1,who+': the '+kind+' did not count')
   assert.equal(target,other,who+' changed the chosen enemy')
   const hp=e.hp;for(let n=0;n<30;n++){step();assert(e.cast!==gone)}
   assert(e.hp<hp,who+': the interrupt deals no damage');stopped++
  }
  const [e]=stage(cls,spec,i,19,[{boss:true,name:keepers[i],kind:5}]);assert(until(()=>castOf(e,t)));assert.equal(breaker(),null,'no interrupt before level 20')
 }
 assert.equal(stopped,54)
 // It works from the first moment of a bar to the last, from as far as an attack reaches, in the middle of a roll,
 // and while the button recharges from a press that stopped nothing.
 for(const [cls,spec] of [[2,0],[2,1],[0,0],[1,0],[4,0],[8,1]])for(const d of [3,8,15])for(const share of [0,.5,.95])for(const how of ['stand','roll','wasted']){
  const [e]=stage(cls,spec,3,24,[{boss:true,name:keepers[3],kind:5}]),note=classes[cls]+' '+[d,share,how]
  assert(until(()=>{if(!e.zone){p.x=e.x;p.z=e.z+Math.min(d,14)}const c=castOf(e,t);return c?.stop&&c.share>=share}),note)
  p.x=e.x;p.z=e.z+d;if(how==='roll')rollAt=t-.1;if(how==='wasted'){stopSpent=false;cooldown[6]=t+9}
  cast(6);assert(!e.zone,note+' did not stop it')
  // A real interrupt has to recharge before the next one.
  assert(stopSpent);if(share===0&&d===3){assert(until(()=>castOf(e,t)?.stop||cooldown[6]<=t));if(cooldown[6]>t+.5){cast(6);assert(e.zone,note+' never recharges')}}
 }
 // Nothing that paints the ground goes without a bar, whatever the land.
 for(let i=0;i<8;i++){
  const names=new Set();let marked=0,bare=0
  for(const list of [[{boss:true,name:keepers[i],kind:5}],[{name:beasts[i],kind:kinds[i]},{name:seconds[i],kind:secondKinds[i]}]]){
   const all=stage(0,0,i,40,list)
   for(let n=0;n<1400;n++){step();if(list[0].boss&&n===700)all[0].hp=all[0].max*.4;for(const e of all)if(e.zone){const c=castOf(e,t);if(c){marked++;names.add(c.n);assert(c.n&&c.say!==undefined&&c.share>=0&&c.share<=1&&c.to>c.from)}else bare++}}
  }
  // After its last blow a keeper may still be running.
  assert(bare<marked*.25,land[i]+': '+bare+' moments without a bar, '+marked+' with one');assert(names.size>=3,land[i]+': '+[...names])
 }
 // A guard raised while the bar is in its bright end blocks everything.
 {const [e]=stage(0,0,0,24,[{elite:true,name:'Guard',kind:3}]);assert(until(()=>{const c=castOf(e,t);return c?.hits?.(p)&&c.left<blockFor-.05}));p.bounties[0]=[{type:'break',goal:2,count:0,i:0}];cast(3);const land_=e.resolve;until(()=>t>land_+.1);assert.equal(p.bounties[0][0].count,1)}
}
try{await import('data:text/javascript;base64,'+Buffer.from(source.slice(0,cut)+stubs+source.slice(cut)+'\n;('+played+')()').toString('base64'));console.log('18 interrupts stop keepers, guards and beasts at the press')}
catch(error){console.error(error.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}
