// Every ordinary move can be walked out of, and hurts a hero who stands still.
// Then whole packs are fought with the game's real combat. Run from everreach.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import * as T from '../three.js'
import {beastFight,styles,lull,lingering} from '../beastmoves.js'
import {inside} from '../keeperfights.js'
import {beasts,kinds,seconds,secondKinds} from '../lore.js'
let seed=71
const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
const {sin,cos,hypot,PI}=Math,speed=6.6,late=.35
function world(p,log){
 const list=[]
 return {list,p,t:0,scene:new T.Scene(),random:rnd,free:()=>true,sees:()=>true,ground:()=>0,evading:()=>false,over:()=>false,remove(m){m?.removeFromParent()},move(a,x,z){a.x+=x;a.z+=z},
  foes:()=>list,friends:()=>[],hurtAlly(){},circle(){const m=new T.Group();this.scene.add(m);return m},glow(){},announce(){},float(){},heal(){},shake(){},windup(){},burst(){},strike(e,n){log.hit++;log.taken+=n},damage(e,n){log.ticks++;log.taken+=n}}
}
function trial(name,kind,still){
 const w=rnd()*PI*2,p={x:sin(w)*3,z:cos(w)*3},log={hit:0,taken:0,ticks:0,casts:0},g=world(p,log)
 const e={name,kind,enemy:true,active:true,level:30,x:0,z:0,hp:100,max:100,dmg:1,v:0,next:0};g.list.push(e)
 const run=beastFight(e,g),seen=new Map();let was=null
 for(let k=0;k<900;k++){
  g.t+=.03;e.foe=p
  if(run(e,.03)===undefined&&hypot(p.x-e.x,p.z-e.z)>2.85){const d=hypot(p.x-e.x,p.z-e.z);e.x+=(p.x-e.x)/d*.1;e.z+=(p.z-e.z)/d*.1}
  if(e.zone&&!was)log.casts++;was=e.zone
  const shapes=[]
  for(const b of run.beats?.()||[])if(b.state===1){if(!seen.has(b))seen.set(b,g.t);if(g.t-seen.get(b)>=late)shapes.push(...b.shapes)}
  const pools=run.pools?.()||[],bad=(x,z)=>shapes.some(s=>inside(s,x,z))||pools.some(s=>inside(s,x,z))
  if(!still&&bad(p.x,p.z)){let best=null;for(let r=.3;r<9&&!best;r+=.3)for(let a=0;a<24;a++){const x=p.x+sin(a*PI/12)*r,z=p.z+cos(a*PI/12)*r;if(!bad(x,z)){best={x,z,r};break}}
   if(best){const m=Math.min(best.r,speed*.03);p.x+=(best.x-p.x)/best.r*m;p.z+=(best.z-p.z)/best.r*m}}
  assert(Number.isFinite(e.x+e.z+p.x+p.z))
 }
 return log
}
const names=[...beasts.map((n,i)=>[n,kinds[i]]),...seconds.map((n,i)=>[n,secondKinds[i]]),['Old rare',4]]
assert.equal(new Set(names.slice(0,16).map(([n])=>styles[n].moves[0].n)).size,16,'two creatures share a move')
for(const [name,kind] of names){
 let casts=0,hits=0,ticks=0,stood=0,still=0
 for(let k=0;k<12;k++){const a=trial(name,kind,false);casts+=a.casts;hits+=a.hit;ticks+=a.ticks;const b=trial(name,kind,true);still+=b.casts;stood+=b.hit}
 assert(casts>=24,name+' hardly uses its move: '+casts);assert(hits<=casts*.06&&ticks<=casts*.12,name+' cannot be dodged: '+hits+' hits, '+ticks+' burns of '+casts);assert(stood>=still*.7,name+' is harmless: '+stood+' of '+still)
}
// Shields and healing work, and stop when the singer is struck.
for(const kind of ['Kilnling','Rimeward']){
 for(const stop of [false,true]){
  const log={hit:0,taken:0,ticks:0},g=world({x:9,z:0},log),e={name:kind,kind:3,enemy:true,active:true,level:20,x:0,z:0,hp:100,max:100,dmg:1,foe:g.p},m={name:'mate',enemy:true,active:true,x:1,z:1,hp:40,max:100};g.list.push(e,m)
  const run=beastFight(e,g);let sang=false
  for(let k=0;k<200;k++){g.t+=.03;run(e,.03);if(e.chant){if(!sang&&stop)e.hp-=20;sang=true}}
  assert(sang);assert.equal(kind==='Kilnling'?m.hp>40:m.wall>0,!stop,kind+(stop?' was not stopped':' did nothing'))
 }
}
// A Shardling bursts once where it fell.
{const log={hit:0,taken:0,ticks:0},g=world({x:1,z:0},log),e={name:'Shardling',kind:3,enemy:true,level:25,x:0,z:0,hp:0,max:9,dmg:1};beastFight(e,g);e.last();for(let k=0;k<60;k++){g.t+=.03;lingering(g)}assert.equal(log.ticks,1);assert.equal(g.scene.children.length,0);lull()}
console.log('16 beasts, 16 moves: all can be walked out of')

// Packs, fought by the game's own rules with a pilot who never dodges.
const base=pathToFileURL(resolve('.')).href+'/',source=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0].replaceAll("from './","from '"+base),cut=source.indexOf('const $=')
const stubs=readFileSync('./tests/adventure.mjs','utf8').split('const tests=`')[1].split('`')[0]
function packsFought(){
 muted=true;refreshUI=()=>restat();notify=announce=uiTick=results=save=dialog=floatAt=flash=animateActor=noop
 worldScene=new T.Scene();camera=new T.PerspectiveCamera(54,2,.11,420);let seed=17
 Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 function bout(cls,i,level,size,trial,single){
  stopScene();run={i,mode:'Dungeon',solo:true,tier:1,total:1,wave:0,between:0};scene=new T.Scene()
  p=initGear({cls,spec:trial%2,level,race:0,name:'Pilot',x:0,z:3,angle:Math.PI,completed:[],wins:{},kills:0,progress:Array(8).fill(0)})
  for(const slot of level<6?['chest','legs','feet','weapon']:slots)p.gear[slot]=roll(p,{slot,level:Math.max(1,level-2),rarity:level<6?0:1})
  t=1;frame=0;yaw=0;guard=0;auto=0;castLock=0;spawnTime=0;aggro=5;healTime=Infinity;screen='';death=false;cooldown.fill(0);fight.reset();restat();p.hp=st.maxHp;makePlayer();companion();seed=4367+trial*9173
  const foes=single?[unit({i,x:0,z:-3,kind:kinds[i],level,enemy:true,name:beasts[i],calm:single===1})]:Array.from({length:size},(_,k)=>unit({i,x:k*1.6-2,z:-4+(k%2),kind:kinds[i],level,enemy:true,name:beasts[i],...ranks(i,k,size),mates:'x'}))
  for(const e of foes)e.active=true
  updateNear();setUI('play');let n=0,low=st.maxHp
  while(foes.some(e=>!e.wait)&&!death&&n<1500){
   if(!target||target.wait)select(foes.filter(e=>!e.wait).sort((a,b)=>dist(p,a)-dist(p,b))[0])
   const k=fight.suggest();if(k&&t>=castLock)cast(k)
   n++;frame++;t=1+n/10;stepPlay(.1);low=Math.min(low,p.hp)
  }
  return {time:n/10,won:!death&&foes.every(e=>e.wait),low:low/st.maxHp}
 }
 let bad=0
 for(const [i,level,size] of [[0,3,3],[0,6,4],[1,10,4],[2,18,4],[3,26,4],[4,34,4],[5,42,4],[6,49,5],[7,58,5]]){
  const all=[],one=[]
  for(let cls=0;cls<9;cls++)for(let k=0;k<2;k++){all.push(bout(cls,i,level,size,k));one.push(bout(cls,i,level,1,k,1))}
  const avg=(a,f)=>a.reduce((s,r)=>s+f(r),0)/a.length,lost=all.filter(r=>!r.won).length
  console.log(land[i]+' level '+level+', pack of '+size+': '+avg(all,r=>r.time).toFixed(1)+' s, lowest health '+Math.round(100*avg(all,r=>r.low))+'%, lost '+lost+' of 18. One beast alone '+avg(one,r=>r.time).toFixed(1)+' s')
  bad+=lost
 }
 assert(bad<=6,'packs beat a hero who never dodges too often: '+bad)
}
try{await import('data:text/javascript;base64,'+Buffer.from(source.slice(0,cut)+stubs+source.slice(cut)+'\n;('+packsFought+')()').toString('base64'))}
catch(error){console.error(error.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}
