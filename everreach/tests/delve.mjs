// Walks all seven explorable dungeons with a simple pilot: every key, the
// hidden room, the gate, an interrupted run and the keeper. Pass "all" for
// every class, or a region number to play one dungeon.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0]
const code=src.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const pre=`
import assert from 'node:assert/strict'
import {inside} from './keeperfights.js'
const noop=()=>{}
const list={add:noop,remove:noop,toggle:noop,contains:()=>false}
const stub=()=>({innerHTML:'',textContent:'',style:{},classList:list,hidden:true,childNodes:[],getContext:noop,append:noop,remove:noop,insertAdjacentHTML:noop})
function fakedoc(){return {createElement:stub,querySelector:stub}}
var document=fakedoc();globalThis.document=document;globalThis.innerHeight=390;globalThis.innerWidth=844
`
const run=`
muted=true;notify=noop;announce=noop;uiTick=noop;save=noop;refreshUI=()=>{restat()};floatAt=noop;flash=noop
let fell=false;defeatedPanel=()=>{fell=true}
worldScene=new T.Scene();stepWorld=buildWorld(worldScene);camera=new T.PerspectiveCamera(54,2,.11,420);scene=worldScene
let seed=823
Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
function hero(cls,level,v={}){
 stopScene()
 p=initGear({cls,level,spec:0,race:0,name:'Test',x:-270,z:120,angle:Math.PI,trial:false,timers:{},found:[],picked:[0,1,2],progress:[7,0,0,0,0,0,0,0],zones:[0],rares:[],bosses:[],completed:[],wins:{},gold:0,xp:0,kills:0,played:0,floors:0,legend:0,scouted:[],vale:{path:'door',writer:false,pell:false,hoard:false,opened:false,...v}})
 fight.reset();restat();p.hp=st.maxHp;makePlayer();populate();setUI('play');selectedMap=0;screen='';death=false;fell=false;frame=0;auto=0;castLock=0;cooldown.fill(0)
}
function step(){frame++;t+=.05;if(run)run.tick(t,camera);stepPlay(.05);assert(Number.isFinite(p.hp+p.x+p.z+camera.position.x+camera.position.y));if(run?.crawl)assert(run.crawl.free(p.x,p.z),'hero left the floor at '+[p.x,p.z]);stick.x=stick.z=0}
// Push the stick toward a point, relative to the camera.
function push(x,z){const l=Math.hypot(x,z)||1,a=Math.atan2(x,z)+yaw;stick.x=Math.sin(a);stick.z=Math.cos(a)}
function go(to,stop=.8,limit=900){
 for(let i=0;i<limit&&dist(p,to)>stop&&!death;i++){
  if(target||near.some(e=>e.enemy&&e.active&&!e.wait&&!e.boss)){brawl();continue}
  const o=run.crawl.steer(p,to)||to;push(o.x-p.x,o.z-p.z);step();if(run.crawl.cine)return
 }
}
function brawl(){
 if(!target||target.wait)cast(0)
 const k=target?fight.suggest():0;if(k&&t>=castLock)cast(k)
 step()
}

const inHall=()=>{const [x,z]=run.crawl.plan.hall;return Math.hypot(p.x-x,p.z-z)<14.4}
function boss(skill){
 const start=t;let low=1
 while(run&&!run.done&&!death&&t-start<400){
  const c=run.crawl;if(c.cine||c.phase==='gone'){step();continue}
  const b=c.beast,shapes=(b.script.beats()||[]).filter(q=>q.state===1).flatMap(q=>q.shapes).concat(b.script.pools())
  const bad=(x,z)=>!c.free(x,z)||shapes.some(s=>inside(s,x,z))
  if(skill&&shapes.length&&bad(p.x,p.z)){let best;for(let r=.4;r<14&&!best;r+=.4)for(let a=0;a<24;a++){const x=p.x+Math.sin(a*Math.PI/12)*r,z=p.z+Math.cos(a*Math.PI/12)*r;if(!bad(x,z)){best={x,z};break}}
   if(best)push(best.x-p.x,best.z-p.z);step()}
  else if(skill&&shapes.length&&target&&dist(p,target)>range()+1)step()
  else brawl()
  low=Math.min(low,p.hp/st.maxHp)
 }
 return {secs:Math.round(t-start),low:+low.toFixed(2)}
}
const only=+process.argv.find(a=>/^[1-7]$/.test(a)),all=process.argv.includes('all')
let lost=0
for(const K of only?[only]:[1,2,3,4,5,6,7])for(const cls of all?[0,1,2,3,4,5,6,7,8]:[K%9,(K+4)%9]){
 const lv=levels[K]+Math.floor((levels[K+1]-levels[K])*.7),began=()=>{hero(cls,lv);p.gear={};for(const s of slots)p.gear[s]=give(p,{slot:s,rarity:1,level:p.level});p.inventory=[];restat();p.zones=[0,1,2,3,4,5,6,7];selectedMap=K;p.x=centres[K][0];p.z=centres[K][1]}
 began();const party=cls%2===1;launch('Dungeon',!party);let c=run.crawl;step()
 const t0=t,name=ruins[K]+' '+classes[cls]+(party?' party':' alone')
 for(const e of entities)assert(e.ally||c.free(e.x,e.z),name+': '+e.name+' stands in a wall at '+[e.x,e.z])
 const order=[...c.keys].sort((a,b)=>c.plan.order?b.extra-a.extra:0),fell=()=>{assert(!death,name+' fell at '+[p.x,p.z].map(Math.round)+' to '+near.filter(e=>e.active&&e.enemy).map(e=>e.name))}
 // The gate must hold until its keys are done.
 assert(!c.free((c.plan.gate[0]+c.plan.gate[1])/2,(c.plan.gate[2]+c.plan.gate[3])/2))
 const visit=(o,reach=2.6)=>{go(o,reach,1500);fell();if(dist(p,o)>reach+.3){assert.fail(name+' cannot reach '+[o.x,o.z]+' from '+[p.x,p.z].map(v=>v.toFixed(1)))}}
 // Two laps: the first clears the way, so a timed set can then be run.
 if(c.plan.timed)for(const k of order)visit(k,3)
 for(const k of order)for(let n=0;n<4&&!k.done;n++){visit(k,2.9);const u=c.use();assert(u,name+' has nothing to use at '+[k.x,k.z]);u.act();step()}
 for(let n=0;n<20;n++)step()
 assert(c.open,name+': the gate stayed shut')
 const [a,b,d,e]=c.plan.hidden.wall,wall={x:(a+b)/2,z:(d+e)/2};go(wall,2.7,1500);fell();let u=c.use();assert(u?.prompt.match(/wall|briars/),name+' has no false wall');u.act()
 const gold=p.gold;visit({x:c.plan.hidden.chest[0],z:c.plan.hidden.chest[1]},2.4);u=c.use();assert(u?.prompt.includes('chest'));u.act();assert(p.gold>gold);assert(p.hoards.includes(K))
 const halls=Math.round(t-t0);p.hp=Math.max(p.hp,st.maxHp*.8)
 go({x:c.plan.hall[0],z:c.plan.hall[1]},1,1500);fell();assert(c.phase!=='wait',name+': the keeper slept');
 const r=boss(true);if(!run?.done)lost++
 console.log(name.padEnd(36),'halls '+halls+' s, keeper '+r.secs+' s, lowest '+r.low,run?.done?'':'LOST')
 if(run?.done){assert(p.wins.Dungeon);leaveRun(false)}else{death=false;leaveRun(false)}
 // A retry starts at the open door with the halls clear.
 began();launch('Dungeon',true,undefined,true);c=run.crawl;step();assert(c.open&&!entities.some(e=>e.enemy&&!e.boss));go({x:c.plan.hall[0],z:c.plan.hall[1]},1,300);assert(c.phase!=='wait');leaveRun(false);assert(!run);step()
}
assert(lost<=(all?3:0),'a careful player lost '+lost+' keeper fights')
`
const start=code.indexOf('const $=')
const text=code.slice(0,start)+pre.replace("from './","from '"+pathToFileURL(resolve('.')).href+'/')+code.slice(start)+run
try{await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'))}catch(err){console.error(err.name,err.message,err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}
