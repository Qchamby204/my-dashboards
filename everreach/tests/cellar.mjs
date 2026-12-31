// Plays the Root Cellar from both entrances with a simple pilot.
// Checks rooms, choices, the encounter, the reward and an interrupted run.
// Run from the everreach directory. Pass "all" for every class.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0]
const code=src.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const pre=`
import assert from 'node:assert/strict'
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
// The skilled pilot stands behind a post. The careless one just fights.
function battle(skill){
 const c=run.crawl,b=c.beast,start=t;let low=1
 while(!run.done&&!death&&t-start<260){
  if(c.cine){step();continue}
  const rock=c.warning().startsWith('Falling')
  if(skill&&c.phase==='brace'){
   const post=c.braces.filter(o=>!o.broken).sort((m,n)=>dist(m,p)-dist(n,p))[0]
   let to
   if(post){const d=dist(b,post)||1;to={x:post.x+(post.x-b.x)/d*2.6,z:post.z+(post.z-b.z)/d*2.6}}
   else{const d=dist(b,p)||1;to={x:p.x+(p.z-b.z)/d*4,z:p.z-(p.x-b.x)/d*4}}
   if(dist(p,to)>.5){const o=c.steer(p,to)||to;push(o.x-p.x,o.z-p.z)}
   step()
  }else if(skill&&rock){push(p.z+56,-p.x);step()}
  else brawl()
  low=Math.min(low,p.hp/st.maxHp)
 }
 return {time:+(t-start).toFixed(0),low:+low.toFixed(2),posts:c.braces.filter(o=>o.broken).length,won:!!run.done}
}
function crawl(route,solo,skill=true){
 launch('Dungeon',solo,route);assert.equal(run.route,route)
 const c=run.crawl
 step()
 if(route==='drain'){
  go({x:-17,z:-24.4});for(let i=0;i<200&&near.some(e=>e.enemy&&e.active&&!e.wait);i++)brawl()
  assert.equal(c.use()?.prompt.startsWith('Open'),true);interact();assert(p.vale.hoard)
  go({x:-10.6,z:-22});assert(!c.free(-9,-22));interact();assert(c.pantryOpen&&p.vale.opened)
 }
 go({x:0,z:-20});go({x:-5.6,z:-30},.5);if(death)return {fell:'in the cistern'};assert(c.use()?.prompt.includes('pears'),'pears out of reach at '+[p.x,p.z,target?.name]);interact();assert.equal(p.hp,st.maxHp);go({x:0,z:-36});go({x:0,z:-46.5})
 if(death)return {fell:'before the den'}
 assert(c.cine||c.phase==='intro','the scene did not start: '+[c.phase,p.x,p.z]);assert(c.sealed)
 const r=battle(skill);r.level=p.level;return r
}
let lost=0
// An arrow from the doorway must wake Cairnmaw and close the den.
{hero(4,3,{path:'door'});launch('Dungeon',true,'door');step();go({x:0,z:-20});go({x:0,z:-38})
 const c=run.crawl;select(c.beast);for(let i=0;i<400&&c.phase==='wait'&&!death;i++)brawl()
 assert(c.sealed&&c.phase!=='wait','Cairnmaw ignored a shot from the doorway');assert.equal(c.beast.hp,c.beast.max);leaveRun(false);step()}
const classesUsed=process.argv.includes('all')?[0,1,2,3,4,5,6,7,8]:[0,4]
const lv=+(process.argv.find(a=>/^\\d+$/.test(a))||2)
for(const cls of classesUsed)for(const [route,solo,skill] of [['door',true,true],['drain',true,true],['door',false,true],['door',true,false]]){
 hero(cls,lv,{path:route,writer:route==='drain'})
 const r=crawl(route,solo,skill)
 console.log(classes[cls].padEnd(12),route.padEnd(5),solo?'alone':'party',skill?'careful ':'careless',JSON.stringify(r))
 if(skill&&!r.won)lost++
 if(skill&&r.won){
  assert.equal(p.progress[0],8);assert(p.completed.includes(0));assert(p.vale.pell);assert.equal(mantle(p)?.look,'shardclasp')
  for(let i=0;i<9;i++)step()
  assert(p.inventory.includes(mantle(p)));const before=st.maxHp;wearBoon();assert.equal(p.gear.back.look,'shardclasp');assert(st.maxHp>=before)
  leaveRun(false);assert(!run&&!death)
 }else if(run)leaveRun(false)
 step()
}
assert.equal(lost,0,'a careful player lost '+lost+' runs')
`
const start=code.indexOf('const $=')
const text=code.slice(0,start)+pre+code.slice(start)+run
try{await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'))}catch(err){console.error(err.name,err.message,err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}
