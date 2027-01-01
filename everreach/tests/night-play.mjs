// Play the Long Night, the eight hunters and a pair of boasts through the real
// button handlers. Only the time spent wearing down each foe is skipped.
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
let nightClick
document.addEventListener=(type,fn)=>{if(type==='click')nightClick=fn}
`
function exercise(){
 const press=act=>nightClick({target:{closest:()=>({dataset:{act}})}})
 const foes=()=>entities.filter(e=>e.enemy&&!e.wait&&!e.dead)
 const bell=()=>byways.stalkers
 const pass=(n,until)=>{for(let j=0;j<n&&!until?.();j++){step();if(!run&&j%8===0)byways.watch()}}
 // --- The Long Night, both ways ---
 player(6)
 press('night-go')
 assert(run?.night&&run.total===24)
 function nights(to){
  while(run.wave<to){
   const n=run.wave
   pass(120,()=>foes().length)
   assert(foes().length,'wave '+(n+1)+' has somebody in it')
   p.hp=st.maxHp
   for(let k=0;k<8&&run.wave===n&&!run.done;k++){for(const e of foes())hurt(e,1e9);pass(4)}
   assert(run.wave===n+1||run.done,'wave '+(n+1)+' ends')
   if(run.done)return
  }
  if(to===24)pass(200,()=>run.done)
 }
 nights(11)
 assert.equal(p.night.at,11)
 press('return')
 assert(!run)
 assert.equal(p.night.at,11,'leaving keeps the wave')
 press('night-go')
 assert.equal(run.wave,11)
 pass(60,()=>foes().length)
 p.hp=0;defeat();pass(20)
 assert.equal(p.night.at,8,'a fall goes back to the last fire')
 press('replay')
 assert(run?.night&&run.wave===8&&p.hp===st.maxHp)
 nights(24)
 assert(run.done&&p.night.wins===1)
 press('return')
 assert(!run)
 press('night-dark')
 assert(run?.night);nights(10)
 p.hp=0;defeat();pass(20)
 assert.equal(p.night.at,0,'the longest night has one fire')
 press('replay');nights(24)
 assert(p.night.dark)
 press('return')
 // --- A hunter, from the first ambush to the camp ---
 for(const who of ['gaunt','nerys','corin','vane','brakka','nettle','tally','ilya']){
  player(0);p.gold=1000
  p.x=pos(0,10,30).x;p.z=pos(0,10,30).z
  press('stalk-'+who)
  for(let n=0;n<3;n++){
   p.stalk.wait=0;p.hp=st.maxHp;aggro=0
   for(const e of foes())drop(e)
   pass(400,()=>bell().foe)
   const e=bell().foe;assert(e,who+' strikes, meeting '+(n+1))
   for(let k=0;k<400&&bell().foe;k++){p.hp=st.maxHp;hurt(e,e.max*.03);pass(1)}
   assert(!bell().foe&&!e.dead,'they slip away alive')
   assert.equal(p.stalk.met,n+1)
  }
  assert(p.pin,'the camp is marked')
  p.x=p.pin.x+1;p.z=p.pin.z+1
  for(const e of foes())drop(e)
  aggro=0;pass(400,()=>bell().foe)
  const e=bell().foe;assert(e?.camped,who+' is at the camp')
  for(let k=0;k<600&&p.stalk;k++){p.hp=st.maxHp;hurt(e,e.max*.03);pass(1)}
  assert(!p.stalk&&p.stalked[who].won===1)
  assert.equal(Object.keys(p.collection).filter(k=>k.includes('-3-0-')).length,2)
  assert(!p.pin&&p.gold>1000)
 }
 // --- Boasts ---
 player(0);p.gold=5000
 selectedMode='Dungeon';betList=['dry','fast'];press('solo')
 assert(run?.boast);const laid=p.gold;assert(laid<5000)
 pass(40);p.hp=10;cooldown[4]=0;cast(4)
 for(let k=0;k<900&&!run.done;k++){p.hp=st.maxHp;for(const e of foes())hurt(e,1e9);pass(1)}
 assert(run.done)
 assert.deepEqual([p.boasted.won,p.boasted.lost],[1,1],'one kept, one broken')
 assert(p.gold>laid)
 console.log('The Long Night, hunters and boasts pass when played through')
}
const moduleText=code.slice(0,start)+harness+code.slice(start)+setup+'\n('+exercise.toString()+')()'
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}
catch(err){console.error(err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-950));process.exitCode=1}
