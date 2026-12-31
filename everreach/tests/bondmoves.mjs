import assert from 'node:assert/strict'
import {moves,bondMove} from '../bondmoves.js'
import {taunt,chooseFoe,strike} from '../party.js'
import {assist,introduce} from '../bonds.js'
import {stories} from '../bondtext.js'

assert.equal(moves.length,13)
assert.equal(new Set(moves.map(m=>m.name)).size,13)
assert(moves.every(m=>m.desc.includes('cooldown')))
function setup(index){
 const f={name:'Companion',hp:90,max:100,x:0,ally:'Damage',next:11}
 const p={hp:30,x:2},a={hp:20,max:100,x:4,ally:'Damage'}
 const down={hp:0,max:100,x:1,down:15},far={hp:1,max:100,x:18}
 const foe={hp:index===4?200:900,max:1000,active:true,x:2,foe:p,zone:{}}
 const calls=[]
 const g={p,st:{power:100,maxHp:100},t:5,allies:()=>[f,a,down,far],taunt,
  dist:(u,v)=>Math.abs(u.x-v.x),notify:s=>calls.push(s),
  hurt:(e,n)=>{e.hp-=Math.round(n)},heal:n=>{p.hp+=n},mendAlly:(n,show,u)=>{u.hp+=n}}
 return {f,p,a,foe,g,calls,down,far,use:()=>bondMove(index,f,foe,g)}
}

for(let i=0;i<moves.length;i++){
 const {f,p,a,foe,g,calls,down,far,use}=setup(i)
 f.name=stories[i].name
 introduce(p,f)
 p.bonds.paths[i]=2
 assist(f,foe,g)
 assert.equal(calls.length,0,'no ability before the final quest')
 p.bonds.paths[i]=3
 f.down=10;assert.equal(use(),false);f.down=0
 foe.locked=true;assert.equal(use(),false);foe.locked=false
 foe.wait=10;assert.equal(use(),false);foe.wait=0
 foe.x=40;assert.equal(use(),false);foe.x=2
 foe.active=false;assert.equal(use(),false);foe.active=true
 assert.equal(calls.length,0)
 assist(f,foe,g)
 assert.equal(calls.length,1,moves[i].name)
 assert.equal(f.next,11,'normal attack timer changed')
 assert.equal(down.hp,0)
 assert.equal(far.hp,1)
 assert(calls[0].includes(moves[i].name))
 switch(i){
  case 0:assert.equal(p.hp,38);break
  case 1:assert.equal(foe.hp,845);break
  case 2:strike(a,10,g.t);assert.equal(a.hp,15);strike(a,10,g.t+3);assert.equal(a.hp,5);break
  case 3:assert.deepEqual([p.hp,a.hp,f.hp],[34,24,94]);break
  case 4:assert.equal(foe.hp,115);break
  case 5:assert.equal(chooseFoe(foe,p,[f],g.t),f);assert.equal(foe.taunted.end,9);break
  case 6:assert.deepEqual(foe.mark,{v:.08,end:10});break
  case 7:strike(f,10,g.t);assert.equal(f.hp,85);assert.equal(foe.hp,860);break
  case 8:assert.equal(a.hp,35);assert.equal(p.hp,30);break
  case 9:assert.equal(foe.hp,866);break
  case 10:assert.equal(foe.hp,820);break
  case 11:assert.deepEqual(foe.slow,{v:.3,end:9});break
  case 12:assert.equal(p.hp,34);assert.equal(foe.hp,874);break
 }
 // Restore the same trigger with a fresh target, keeping only the caster.
 const next=setup(i)
 assert.equal(bondMove(i,f,next.foe,next.g),false)
 next.g.t+=30
 assert.equal(bondMove(i,f,next.foe,next.g),true)
}
for(const [i,key] of [[6,'mark'],[11,'slow']]){
 const {foe,use}=setup(i)
 foe[key]={v:.5,end:11}
 assert.equal(use(),false)
 assert.deepEqual(foe[key],{v:.5,end:11})
}
const boss=setup(11)
boss.foe.boss=true;boss.use();assert.equal(boss.foe.slow.v,.15)
const storm=setup(9)
storm.foe.mark={v:.08,end:6};storm.use();assert.equal(storm.foe.hp,832)
const emergency=setup(8)
emergency.p.hp=10;emergency.use();assert.equal(emergency.p.hp,25)
const fire=setup(10)
fire.foe.zone=null;assert.equal(fire.use(),false)
console.log('13 companion moves, live targeting, protection, cooldowns and existing debuffs passed')
