// A deterministic 20 active minutes. Exercise game controls, AI and rewards,
// without rendering menus, timing reading speed or claiming device performance.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const read=name=>readFileSync(name,'utf8')
// Some systems seed from the hero creation date or capture the generator
// at import time, before the adventure harness seeds combat.
let initialSeed=823,clock=1700000000000
Math.random=()=>((initialSeed=Math.imul(initialSeed,16807)>>>0)/4294967296)
Date.now=()=>clock
globalThis.advanceClock=()=>{clock+=100}
const adventure=read('tests/adventure.mjs'),cellar=read('tests/cellar.mjs')
const stubs=adventure.split('const tests=`')[1].split('`')[0]
const setup=adventure.split('const run=`')[1].split('function player(')[0]
const pilot=cellar.slice(cellar.indexOf('function push('),cellar.indexOf('function crawl('))
const base=pathToFileURL(resolve('.')).href+'/'
const code=read('main.js').split('function updateStick(')[0].replaceAll("from './","from '"+base)
const start=code.indexOf('const $=')
const controls=`
let clickButton
document.addEventListener=(type,fn)=>{if(type==='click')clickButton=fn}
`
function opening(){
 const press=act=>clickButton({target:{closest:()=>({dataset:{act}})}})
 assert.deepEqual([innerWidth,innerHeight],[844,390])
 init3d=()=>true
 preview={name:'Aren',race:0,cls:0,spec:0,trial:false,level:1}
 begin()
 if(ui==='movie')press('next')
 assert.equal(ui,'play')
 assert.equal(p.level,1)
 assert(!p.fast&&!p.trial)
 let ticks=0,level=1,upgrades=0,deaths=0
 const log=msg=>console.log((ticks/10).toFixed(1)+'s · Lv '+p.level+' · '+msg)
 function step(){
  assert(++ticks<=12000)
  frame++;t+=.1;p.played+=.1;advanceClock()
  if(run)run.tick(t,camera)
  stepPlay(.1)
  assert(Number.isFinite(p.hp+p.x+p.z))
  stick.x=stick.z=0
  if(p.level!==level){level=p.level;log('Level up')}
  if(offer&&!run&&!death&&!chat&&offerUntil>=t&&!(target&&p.progress[0]<3)){
   const item=offer
   press('gain')
   assert.equal(p.gear[item.slot],item)
   if(!upgrades++)log('First upgrade · '+item.name)
  }
 }
 function visit(poi){
  const goal=nextTask()[2]
  assert.equal(goal?.poi,poi)
  for(let n=0;n<300&&dist(p,goal)>3.3;n++){
   if(target||near.some(e=>e.enemy&&e.active&&!e.wait))brawl()
   else{push(goal.x-p.x,goal.z-p.z);step()}
  }
  assert(dist(p,goal)<4.8,'Cannot reach '+goal.name+' at '+[p.x,p.z])
  assert(near.includes(goal))
  looting=goal
  press('use')
  log(goal.name)
 }
 // Wait three seconds per line and use the actual dialogue choices.
 function talkTo(lines,choice){
  assert(talking())
  for(let n=1;n<=lines;n++){
   for(let i=0;i<30;i++)step()
   press('answer-'+(n===lines?choice:'next'))
  }
  assert(!talking())
 }
 const gateTarget=nextTask()[2]
 log('Arrive · '+Math.round(dist(p,gateTarget))+' m from first target')
 for(let n=0;n<900&&p.progress[0]<3;n++){
  if(!target&&dist(p,nextTask()[2])>13){
   const wolf=nextTask()[2]
   push(wolf.x-p.x,wolf.z-p.z);step()
  }else brawl()
 }
 assert.equal(p.progress[0],3)
 assert(upgrades>0)
 log('Gate clear')
 for(let j=0;j<3;j++){
  visit('find')
  assert.equal(p.progress[0],4+j)
  for(let i=0;i<40;i++)step()
 }
 visit('guide')
 talkTo(talan(p,chooseWay).lines.length,0)
 assert.equal(p.progress[0],7)
 log('Talan sent us to the door')
 visit('cave')
 talkTo(descend(p,'door',noop).lines.length,1)
 assert(run?.crawl)
 assert.equal(friends.filter(e=>!e.guest).length,2)
 log('Root Cellar with AI party')
 step()
 go({x:0,z:-20});go({x:-5.6,z:-30},.5)
 assert(run.crawl.use()?.prompt.includes('pears'))
 press('use')
 go({x:0,z:-36});go({x:0,z:-46.5})
 const fightResult=battle(true)
 assert(fightResult.won)
 assert.equal(p.progress[0],8)
 log('Cellar clear · '+fightResult.time+'s boss fight')
 press('wear')
 assert.equal(p.gear.back.look,'shardclasp')
 press('return')
 if(ui==='movie')press('next')
 assert.equal(ui,'play')
 press('companions')
 assert(p.fieldParty&&friends.filter(e=>e.field).length===2)
 log('Field party matched')
 // Hunt through the fields, walking toward the next pack when out of range.
 const startKills=p.kills
 while(ticks<12000){
  if(death){
   if(t-fallTime>1){deaths++;press('revive')}
   step()
  }else if(target||nearestEnemy())brawl()
  else{
   const e=entities.filter(a=>a.i===0&&a.enemy&&!a.wait&&!a.dead&&!a.locked)
    .sort((a,b)=>dist(p,a)-dist(p,b))[0]
   if(e)push(e.x-p.x,e.z-p.z)
   step()
  }
 }
 assert(Math.abs(p.played-1200)<.001)
 assert(p.kills>startKills+20,'field hunt stalled')
 log(p.kills+' kills · '+upgrades+' quick equips · '+deaths+' revivals')
}
const script=code.slice(0,start)+stubs+controls+code.slice(start)+setup+
 '\n;('+opening.toString().replace('function opening(){','function opening(){\n'+pilot)+')()'
try{await import('data:text/javascript;base64,'+Buffer.from(script).toString('base64'))}
catch(err){console.error(err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}
