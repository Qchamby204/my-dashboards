// Night rifts: when they open, where, the stones, and every class through an inside with a simple pilot.
// node tests/rifts.mjs 3 plays only land 3.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0]
const code=src.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const pre=`
import assert from 'node:assert/strict'
import {riftGold,worn,mendRift,plans as layouts,keyOf} from './rifts.js'
import {mend} from './saves.js'
const noop=()=>{};console.warn=noop
const list={add:noop,remove:noop,toggle:noop,contains:()=>false}
const stub=()=>({innerHTML:'',textContent:'',style:{},classList:list,hidden:true,childNodes:[],getContext:noop,append:noop,remove:noop,insertAdjacentHTML:noop})
function fakedoc(){return {createElement:stub,querySelector:stub}}
var document=fakedoc();globalThis.document=document;globalThis.innerHeight=390;globalThis.innerWidth=844
`.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const run=`
muted=true;let said=[];dialog=(a,b)=>{said.push([a,b])};sting=noop;notify=noop;announce=noop;uiTick=noop;save=noop;results=noop;refreshUI=()=>{restat()};floatAt=noop;flash=noop;let fell=false;defeatedPanel=()=>{fell=true}
worldScene=new T.Scene();stepWorld=buildWorld(worldScene);camera=new T.PerspectiveCamera(54,2,.11,420);scene=worldScene
let seed=823
Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
function hero(cls,level=30){
 stopScene();run=null
 p=initGear({cls,level,spec:0,race:0,name:'Test',x:-270,z:120,angle:Math.PI,trial:true,timers:{},found:[],picked:[],progress:Array(8).fill(8),zones:[0],rares:[],bosses:[],completed:[],wins:{},gold:0,xp:0,kills:0,played:0,floors:0,legend:0,scouted:[]})
 for(const slot of slots.slice(0,8))p.gear[slot]=give(p,{slot,level,rarity:2})
 fight.reset();restat();p.hp=st.maxHp;makePlayer();populate();setUI('play');screen='';death=false;fell=false;frame=0;auto=0;castLock=0;cooldown.fill(0)
}
const push=(x,z)=>{const l=Math.hypot(x,z)||1,a=Math.atan2(x,z)+yaw;stick.x=Math.sin(a);stick.z=Math.cos(a)}
let off=0
function step(){frame++;t+=.05;run.tick(t,camera);stepPlay(.05);assert(Number.isFinite(p.hp+p.x+p.z));off=run?.crawl&&!death&&!run.crawl.cine&&!run.crawl.free(p.x,p.z)?off+1:0;if(off>(run?.crawl?.kind===1?2:0))assert(run.crawl.free(p.x,p.z),'hero left the floor at '+JSON.stringify([p.x,p.z,run.crawl.isle,run.crawl.phase,fell,held(),run.crawl.links.map(l=>[l.open,l.near(p.x,p.z,2)])]));stick.x=stick.z=0}

// The pilot fights, dodges what is announced, and walks or leaps on when an island is clear.
function play(god){
 const c=run.crawl,left=near.some(e=>e.enemy&&e.isle===c.isle&&!e.dead&&!e.wait&&e.hp>0)
 if(c.cine)return step()
 if(c.isle===5&&c.use()?.prompt==='Open the chest')c.use().act()
 if(left){
  const foe=near.filter(e=>e.enemy&&e.isle===c.isle&&!e.dead&&!e.wait).sort((a,b)=>dist(p,a)-dist(p,b))[0]
  if(!target||target.wait||target.dead||target.isle!==c.isle){select(foe);cast(0)}
  const k=target?fight.suggest():0;if(k&&t>=castLock)cast(k)
  if(cooldown[4]<=t&&p.hp<st.maxHp*.5)cast(4)
  const e=near.find(e=>e.zone),w=c.warning(),mid=c.isles[c.isle]
  if(e){const o=e.zone.position;if(cooldown[5]<=t)cast(5);const s=e.pattern===2?-1:1;push(s*(p.x-o.x)||1,s*(p.z-o.z))}
  else if(/root/.test(w)){const r=c.parts.roots.filter(r=>r.k===c.isle).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(Math.hypot(r.x-p.x,r.z-p.z)>.8)push(r.x-p.x,r.z-p.z)}
  else if(/Roll/.test(w)){if(cooldown[5]<=t)cast(5)}
  else if(/Move/.test(w)){const a=Math.atan2(mid[0]-p.x,mid[1]-p.z)+.9;push(Math.sin(a),Math.cos(a))}
  else if(/middle/.test(w))push(mid[0]-p.x,mid[1]-p.z)
  else if(dist(p,foe)>8)push(foe.x-p.x,foe.z-p.z)
 }else{
  const side=c.aside.open&&!god&&!p.hoarded,l=c.isle===5?c.aside:side&&c.isle===c.aside.a?c.aside:side&&c.isle>c.aside.a?c.links[c.aside.a]:c.links[Math.min(c.isle<0?0:c.isle,3)]
  if(c.isle===5)p.hoarded=true
  const back=c.isle===5,to=back?l.land:l.foot
  if(Math.hypot(to.x-p.x,to.z-p.z)>1&&!l.near(p.x,p.z,1.3))push(to.x-p.x,to.z-p.z)
  else if(c.kind===0){if(c.use())c.use().act()}
  else if(l.near(p.x,p.z,1.3)||c.warning()!=='The bridge is going'&&c.objective()[0]==='C'||back){const q=back?l.foot:l.land;push(q.x-p.x,q.z-p.z)}
 }
 if(god)p.hp=st.maxHp
 step()
}
// --- Rules ---
{hero(0,25);const r=()=>p.rift;assert.equal(turnRift(p,12,0),null);assert.equal(turnRift(p,19,3),'open');assert.equal(r().at,3);assert.equal(turnRift(p,22,1),null,'a second rift opens');assert.equal(turnRift(p,5.2,1),'close');assert.equal(r().at,null)
 turnRift(p,19,2);const gold=p.gold;const pay=finishRift(p);assert.equal(p.gold-gold,250);assert.equal(pay.marks,0);assert.equal(turnRift(p,23,2),null,'two rifts in one night');turnRift(p,9,2);assert.equal(turnRift(p,20,2),'open')
 const q={level:19,gear:{},inventory:[]};assert.equal(turnRift(q,21,0),null);assert(!q.rift)
 assert(!setStone(p,p.gear.chest,'moth'),'a stone nobody has');const all=new Set;for(let n=0;n<12;n++){const o=offers(p);assert(o.length===Math.min(3,12-n));assert(takeStone(p,o[0].id));assert(!takeStone(p,o[0].id));all.add(o[0].id)}assert.equal(all.size,12);assert.equal(offers(p).length,0);assert.equal(riftGold(p),500)
 const before=gearPowers(p).length,ids=[...all];[...slots].slice(0,5).forEach((s,k)=>setStone(p,p.gear[s],ids[k]));assert.equal(worn(p).length,5);assert.equal(gearPowers(p).length,before+3,'more than three stones count')
 setStone(p,p.gear.legs,ids[0]);assert.equal(everywhere().filter(i=>i.rift===ids[0]).length,1,'one stone in two pieces');setStone(p,p.gear.legs,null);assert(!p.gear.legs.rift);restat()
 const copy=mend(JSON.parse(JSON.stringify(p)));assert.deepEqual(copy.rift.won,p.rift.won);for(const bad of [3,[],{at:99,won:'x',runs:-4},{won:['nonsense','moth','moth']}]){const h={rift:bad};mendRift(h);assert(!h.rift||h.rift.at===null&&h.rift.won.length<2&&h.rift.runs===0)}
 const tried=new Set;for(const s of stones){assert(s.t&&!/—/.test(s.t)&&(s.m||s.on));assert(!tried.has(s.n));tried.add(s.n)}}
function everywhere(){return [...new Set([...Object.values(p.gear),...p.inventory])]}
// Each land has clear ground for one, away from the houses and close enough to see from the gate.
for(let i=0;i<8;i++){const c=centres[i],q=riftSpot(i,c,allowed,paved);assert(q,'no room for a rift in '+land[i]);const d=Math.hypot(q.x-c[0],q.z-c[1]);assert(d>25&&d<50);assert.equal(zoneAt(q.x,q.z),i)}
// --- The plans: no two islands touch, every crossing starts and ends on land, and no slope is too steep ---
for(const [k,plan] of layouts.entries()){const all=[...plan.isles,plan.nook];for(let a=0;a<all.length;a++)for(let b=0;b<a;b++)assert(Math.hypot(all[a][0]-all[b][0],all[a][1]-all[b][1])>all[a][2]+all[b][2]+2.4,insides[k].id+': islands '+b+' and '+a+' touch')
 for(let j=0;j<4;j++){const w=keyOf(all[j],all[j+1]);assert(w.to-w.from<15&&w.to-w.from>3.5,insides[k].id+' gap '+j+' '+(w.to-w.from));assert(Math.abs(all[j+1][3]-all[j][3])/(w.to-w.from)<.95)}}
// --- Every class, every land ---
const only=process.argv[2];let won=0,runs=0
for(let cls=0;cls<9;cls++){
 const i=only?+only:cls%8;hero(cls,[20,26,32,38,44,50,56,60,34][cls]);p.rift={at:i,shut:false,won:[],runs:0};said=[];const gold=p.gold;runs++
 enterRift();assert(run.rift&&!entities.some(e=>e.ally&&!e.pet));let n=0;const start=t;let low=1;while(!run.done&&!fell&&n++<14000){play();if(!run.done)low=Math.min(low,p.hp/st.maxHp)}
 assert(run.done||fell,classes[cls]+' hangs in '+insides[insideOf(i)].id+' on island '+run.crawl.isle+': '+run.crawl.objective()+' '+[p.x,p.z])
 console.log(classes[cls],p.level,insides[insideOf(i)].id,run.done?'closed it':'fell on island '+(run.crawl.isle+1),Math.round(t-start)+' s','lowest '+Math.round(low*100)+'%')
 if(run.done){won++;assert.equal(p.rift.runs,1);assert(p.rift.shut&&p.rift.at===null);assert(p.gold>gold);assert(said.at(-1)[1].split('rift-take_').length===4,'three stones to choose from');const id=said.at(-1)[1].split('rift-take_')[1].split('"')[0];riftAct('take_'+id);riftAct('take_'+stones.find(s=>s.id!==id).id);assert.deepEqual(p.rift.won,[id],'more than one stone');riftAct('set_chest_'+id);assert.equal(p.gear.chest.rift,id)}
 else{const k=run.crawl.rejoin().isle;const from=run.crawl.rejoin();leaveRun(false);death=false;fell=false;p.hp=st.maxHp;enterRift(from);assert.equal(run.crawl.isle,k);assert(run.crawl.free(p.x,p.z))}
 leaveRun(false);assert.equal(run,null)
}
assert(won>=runs-2,'only '+won+' of '+runs+' close their rift')
console.log('Night rifts: '+won+' of '+runs+' closed, the stones and the openings hold')
`
const start=code.indexOf('const $=')
const data='data:text/javascript;base64,'
try{await import(data+Buffer.from(code.slice(0,start)+pre+code.slice(start)+run).toString('base64'))}catch(e){console.error(e.name+': '+e.message+'\n'+String(e.stack).replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(0,700));process.exitCode=1}
