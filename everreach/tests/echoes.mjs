import assert from 'node:assert/strict'
import {hallRun,hallMenu,mechanic} from '../echoes.js'
import {mend} from '../saves.js'
const noop=()=>{}
for(const mode of ['normal','hard'])for(let i=0;i<4;i++){
 const p=mend({cls:0,level:60,x:0,z:0,echoes:{[mode+1]:{next:i}}})
 const run={tier:1,i:0},team=['Tank','Damage','Healer'].map(ally=>({x:0,z:0,ally}))
 let time=0,injury=0,boss,add,heals=0,orders=0
 const ai=hallRun({mode,p,run,unit:e=>e.boss?(boss=e):(add=e),friends:()=>team,raise:noop,
  time:()=>time,ring:()=>({position:{set:noop}}),remove:noop,retire:noop,announce:noop,update:noop,select:noop,add:noop,
  damage:(e,n)=>injury+=n,hurtAlly:noop,max:()=>1000,heal:()=>heals++,chase:()=>++orders})
 ai.spawn()
 assert.equal(run.wave,i)
 assert.ok(hallMenu(p,1,(k,x)=>x).includes('Hall of Echoes'))
 for(let j=0;j<2;j++){
  time+=8;boss.script(boss)
  const m=mechanic(i,j)
  assert.equal(m,j?Math.max(i-1,0):i)
  assert.ok(ai.warning())
  if(m===0){ai.position(team[0],.1);assert.ok(orders);p.x+=6}
  if(m===1){assert.equal(boss.unbreakable,false);boss.zone=null}
  if(m===2){
   ai.position(team[1],.1);assert.ok(orders)
   for(const f of team)f.x=p.x
  }
  if(m===3){assert.equal(ai.focus(team[1]),add);add.wait=10}
  time+=15;boss.script(boss)
  assert.equal(injury,0)
  assert.equal(ai.warning(),'')
 }
 time+=8;boss.script(boss)
 if(i===2)p.x+=6
 time+=15;boss.script(boss)
 assert.equal(injury,mode==='hard'?760:500)
}
console.log('All four raid mechanics, combinations, party orders and penalties passed')
