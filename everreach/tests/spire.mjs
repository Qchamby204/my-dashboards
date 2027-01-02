// Climbs the Tower with a simple pilot: every tier's floors, rooms and rules, the lift,
// a fall and the climb back, and the record of the highest floor.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0]
const code=src.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const pre=`
import assert from 'node:assert/strict'
import {planOf,rules,floorNumber} from './spire.js'
import {rooms} from './spires.js'
const noop=()=>{}
const list={add:noop,remove:noop,toggle:noop,contains:()=>false}
const stub=()=>({innerHTML:'',textContent:'',style:{},classList:list,hidden:true,childNodes:[],getContext:noop,append:noop,remove:noop,insertAdjacentHTML:noop})
function fakedoc(){return {createElement:stub,querySelector:stub}}
var document=fakedoc();globalThis.document=document;globalThis.innerHeight=390;globalThis.innerWidth=844
`.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const run=`
muted=true;notify=noop;announce=noop;uiTick=noop;save=noop;results=noop;refreshUI=()=>{restat()};floatAt=noop;flash=noop;let fell=false;defeatedPanel=()=>{fell=true}
worldScene=new T.Scene();stepWorld=buildWorld(worldScene);camera=new T.PerspectiveCamera(54,2,.11,420);scene=worldScene
let seed=823
Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
function hero(cls,tier=1){
 stopScene();run=null
 p=initGear({cls,level:60,spec:0,race:0,name:'Test',x:-270,z:120,angle:Math.PI,trial:true,timers:{},found:[],picked:[],progress:Array(8).fill(8),zones:[0],rares:[],bosses:[],completed:[],wins:{},gold:0,xp:0,kills:0,played:0,floors:0,legend:0,scouted:[]})
 p.maxTier=tier;selectedTier=tier;if(tier>1)for(const slot of slots.slice(0,8))p.gear[slot]=give(p,{slot,tier:tier-1})
 fight.reset();restat();p.hp=st.maxHp;makePlayer();populate();setUI('play');screen='';death=false;fell=false;frame=0;auto=0;castLock=0;cooldown.fill(0)
}
const push=(x,z)=>{const l=Math.hypot(x,z)||1,a=Math.atan2(x,z)+yaw;stick.x=Math.sin(a);stick.z=Math.cos(a)}
function step(){frame++;t+=.05;run.tick(t,camera);stepPlay(.05);assert(Number.isFinite(p.hp+p.x+p.z));if(run?.crawl&&!run.crawl.cine)assert(run.crawl.free(p.x,p.z),'hero left the floor at '+[p.x,p.z,run.crawl.floor]);stick.x=stick.z=0}
function play(god){
 if(!target||target.wait)cast(0)
 const k=target?fight.suggest():0;if(k&&t>=castLock)cast(k)
 if(cooldown[4]<=t&&p.hp<st.maxHp*.5)cast(4)
 if(run.crawl.use()?.prompt==='Cut the bloom')run.crawl.use().act()
 const e=near.find(e=>e.zone);if(e){const o=e.zone.position;if(cooldown[5]<=t)cast(5);const s=e.pattern===2?-1:1;push(s*(p.x-o.x)||1,s*(p.z-o.z))}
 if(god)p.hp=st.maxHp
 step()
}
// Every tier has five different floors, and no two tiers climb the same tower.
const towers=new Set();for(let tier=1;tier<=8;tier++){const f=[0,1,2,3,4].map(f=>planOf(tier,f));assert.equal(new Set(f.map(o=>o.room)).size,5);assert.equal(f[4].room,5);towers.add(JSON.stringify(f));for(const o of f)assert(rules[o.rule]&&rooms[o.room])}
assert(towers.size>5);assert.equal(floorNumber(8,4),40)
let won=0
for(let cls=0;cls<9;cls++){
 hero(cls);const gold=p.gold;launch('Tower',true);assert.equal(run.crawl.floor,0);assert.equal(friends.filter(f=>!f.pet).length,0)
 let n=0,at=[t];const start=t;while(!run.done&&!death&&n++<16000){const f=run.crawl.floor;play();if(run.crawl.floor!==f)at.push(t)}
 assert(run.done||death,'the climb hung on floor '+run.crawl.floor)
 if(run.done){won++;assert.equal(p.spire,5);assert.equal(p.floors,1);assert(p.gold>gold)}
 console.log(classes[cls],run.done?'reached the top':'fell on floor '+(run.crawl.floor+1),Math.round(t-start)+' s',Math.round(p.hp/st.maxHp*100)+'%')
 leaveRun(false);assert.equal(run,null)
}
assert(won>=7,'only '+won+' of nine classes reach the top alone')
// The other tiers, with a hero who cannot fall: every room and rule runs to the end.
for(let tier=2;tier<=8;tier++){
 hero(0,tier);launch('Tower',true);let n=0;while(!run.done&&n++<16000)play(true);assert(run.done,'tier '+tier+' hung on floor '+run.crawl.floor);assert.equal(p.spire,tier*5);leaveRun(false)
}
// A fall resumes on the same floor, and a won climb starts from the bottom.
hero(0);launch('Tower',true);let n=0;while(run.crawl.floor<2&&n++<9000)play(true)
assert.equal(run.crawl.rejoin().floor,2);const again=run.crawl.rejoin();leaveRun(false);assert.equal(p.spire,2);launch('Tower',true,undefined,again);assert.equal(run.crawl.floor,2);assert.equal(floorNumber(run.tier,run.crawl.floor),3)
while(!run.done&&n++<20000)play(true);assert.equal(run.crawl.rejoin(),undefined);leaveRun(false)
// The rooms are built, and every hero can walk from the door to the middle of the fight.
for(const [k,R] of rooms.entries())for(const [x,z] of [[0,10],[0,0],[0,-5],[2,-5],[-2,-5]])assert(R.walk(x,z)&&!R.posts.some(([u,v,r])=>Math.hypot(u-x,v-z)<r),'room '+k+' is blocked at '+[x,z])
console.log('Tower: '+won+' of 9 classes climbed it alone; all eight tiers, the lift, falling and the record passed')
`
const start=code.indexOf('const $=')
const data='data:text/javascript;base64,'
await import(data+Buffer.from(code.slice(0,start)+pre+code.slice(start)+run).toString('base64'))
