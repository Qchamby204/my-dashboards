// Run the actual raid, party and retry/return button handlers with the
// adventure harness. Only the time spent wearing down each foe is skipped.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const source=readFileSync('./tests/adventure.mjs','utf8')
const stubs=source.split('const tests=`')[1].split('`')[0]
const setup=source.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const base=pathToFileURL(resolve('.')).href+'/'
const code=readFileSync('./main.js','utf8').split('function updateStick(')[0].replaceAll("from './","from '"+base)
const start=code.indexOf('const $=')
const harness=stubs+`
import {mend as readCheckpoint} from '${base}saves.js'
let raidClick
document.addEventListener=(type,fn)=>{if(type==='click')raidClick=fn}
`
function exercise(){
 const press=act=>raidClick({target:{closest:()=>({dataset:{act}})}})
 const foes=()=>entities.filter(e=>e.enemy&&!e.wait&&!e.dead)
 function boss(wave){
  assert(run?.echo)
  assert.equal(run.total,4)
  assert.equal(run.wave,wave)
  assert.deepEqual([role(),...friends.map(f=>f.ally)].sort(),['Damage','Damage','Healer','Tank'])
  const active=foes().filter(e=>e.boss)
  assert.equal(active.length,1)
  assert(active[0].hp>0)
  return active[0]
 }
 function clear(wave){
  const name=boss(wave).name
  const marks=p.marks||0,items=p.inventory.length,wins=p.wins.Raid||0
  for(const e of foes())hurt(e,1e8)
  assert.equal(run.wave,wave+1)
  for(let j=0;j<60&&!run.done&&!foes().length;j++)step()
  if(wave<3){
   assert.equal(p.wins.Raid||0,wins)
   assert.notEqual(boss(wave+1).name,name)
  }else{
   assert(run.done)
   assert.equal(p.wins.Raid,wins+1)
   assert(p.marks>marks&&p.inventory.length>items)
   assert(p.inventory.includes(run.result.item))
   assert.equal(run.result.item.suit,'hollowchoir')
  }
  return name
 }
 player(4,59)
 launch('Raid',false,'normal')
 assert(!run,'the raid is for level 60 heroes')
 player(4)
 const origin=[p.x,p.z]
 function leave(){
  press('return')
  assert(!run&&!death&&!screen)
  assert.deepEqual([p.x,p.z],origin)
 }
 launch('Raid',false)
 assert(!run.echo&&run.total===3,'the short raid remains available')
 leave()
 launch('Raid',false,'normal')
 const names=[clear(0)],second=boss(1).name
 let fallen=''
 dialog=(title,body)=>{fallen=body;screen='dialog'}
 p.hp=0
 defeat()
 for(let j=0;j<15&&!fallen;j++)step()
 assert.match(fallen,/Retry encounter/)
 press('replay')
 assert(!death&&p.hp===st.maxHp)
 assert.equal(boss(1).name,second)
 names.push(clear(1))
 leave()
 // Load both checkpoints through the same repair path as a hero backup.
 launch('Raid',false,'hard')
 clear(0)
 leave()
 p=readCheckpoint(JSON.parse(JSON.stringify(p)))
 launch('Raid',false,'normal')
 names.push(clear(2),clear(3))
 assert.equal(new Set(names).size,4)
 leave()
 launch('Raid',false,'normal')
 assert.equal(boss(0).name,names[0])
 leave()
 launch('Raid',false,'hard')
 for(let wave=1;wave<4;wave++)clear(wave)
 leave()
 launch('Raid',false,'hard')
 boss(0)
 leave()
 assert.equal(p.wins.Raid,2)
 console.log('Four raid bosses, matched party, retry, independent saves, rewards and reset passed')
}
const moduleText=code.slice(0,start)+harness+code.slice(start)+setup+'\n('+exercise.toString()+')()'
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}
catch(err){console.error(err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-950));process.exitCode=1}
