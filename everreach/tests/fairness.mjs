// Replay the game's actual AI, kit, swing impacts and pets in a solo arena.
// There are no runtime balance overrides. Only the target fixture is synthetic.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const base=pathToFileURL(resolve('.')).href+'/'
const source=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0].replaceAll("from './","from '"+base)
const cut=source.indexOf('const $=')
const stubs=readFileSync('./tests/adventure.mjs','utf8').split('const tests=`')[1].split('`')[0]
function compare(){
 muted=true
 refreshUI=()=>restat()
 notify=announce=uiTick=results=save=dialog=floatAt=flash=animateActor=noop
 worldScene=new T.Scene()
 camera=new T.PerspectiveCamera(54,2,.11,420)
 let seed=17,restored=0,potions=0,sipping=false
 Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 const healHero=heal
 heal=(...args)=>{
  const before=p.hp
  healHero(...args)
  const actual=p.hp-before
  restored+=actual
  if(sipping)potions+=actual
 }
 function duel(cls,spec,level,trial){
  stopScene()
  run={i:0,mode:'Dungeon',solo:true,tier:1,total:1,wave:0,between:0}
  scene=new T.Scene()
  p=initGear({cls,spec,level,race:0,name:'Pilot',x:0,z:3,angle:Math.PI,completed:[],wins:{},kills:0,progress:Array(8).fill(0)})
  for(const slot of slots){p.gear[slot]=roll(p,{slot,level,rarity:2});delete p.gear[slot].lean}
  t=1;frame=0;yaw=0;guard=0;auto=0;castLock=0;spawnTime=0;aggro=5
  healTime=Infinity;screen='';death=false;cooldown.fill(0)
  fight.reset();restat();p.hp=st.maxHp;makePlayer();companion()
  assert.equal(st.score,(level+10)*9)
  const enemy=unit({i:0,x:0,z:-3,kind:0,level,enemy:true,active:true,name:'Sparring beast',calm:true,factor:3,force:2})
  updateNear();setUI('play');select(enemy)
  seed=4367+trial*9173
  restored=potions=0
  let frames=0
  while(!enemy.wait&&!death&&frames<1200){
   const k=fight.suggest()
   if(k&&t>=castLock){sipping=k===4;cast(k);sipping=false}
   frames++;frame++;t=1+frames/10;stepPlay(.1)
  }
  assert.ok(!death&&enemy.wait,classes[cls]+' '+spec+' level '+level+' incomplete at '+frames/10)
  const taken=st.maxHp+restored-p.hp
  assert.ok(restored>=potions&&potions>=0&&taken>=0&&Number.isFinite(taken))
  return {time:frames/10,damage:enemy.max,restored,taken,potions}
 }
 const rows=[]
 const repeats=6
 for(const level of [10,30,60])for(let cls=0;cls<9;cls++){
  const trials=[]
  const summarize=(a,label)=>{
   const avg=k=>a.reduce((sum,r)=>sum+r[k],0)/a.length
   const time=avg('time')
   const data=[level,classes[cls],label,time.toFixed(2),Math.round(avg('damage')/time),Math.round(avg('restored')),Math.round(avg('taken')),Math.round(avg('potions'))]
   rows.push(data)
   console.log(data.join('|'))
  }
  for(let spec=0;spec<2;spec++){
   const sample=Array.from({length:repeats},(_,trial)=>duel(cls,spec,level,trial))
   if(!cls&&!spec)assert.deepEqual(duel(cls,spec,level,0),sample[0])
   trials.push(...sample)
   summarize(sample,specs[cls][spec])
  }
  summarize(trials,'Both')
 }
 assert.equal(rows.length,81)
 console.log(54*repeats+' completed solo fights and three replay checks')
}
try{
 const script=source.slice(0,cut)+stubs+source.slice(cut)+'\n;('+compare.toString()+')()'
 await import('data:text/javascript;base64,'+Buffer.from(script).toString('base64'))
}catch(error){
 console.error(error.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-850))
 process.exitCode=1
}
