// Play the Words of Dawn, a growing weapon and the Arena through the real game. Only the time spent
// wearing down each foe is skipped.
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
 const pass=(n,until)=>{for(let j=0;j<n&&!until?.();j++){step();if(!run&&j%8===0){byways.watch();wordsmith.watch();fan.watch()}}}
 const stand=q=>{p.x=q.x;p.z=q.z;for(const e of foes())drop(e);aggro=0;target=null}
 // --- A word, from the first wall to the last ---
 for(let w=0;w<8;w++){
  player(3);p.level=60;p.maxTier=1;restat();p.words={known:[0,0,0,0,0,0,0,0]};p.clock=12
  let wall=entities.find(e=>e.word===w&&e.part===1);assert(wall)
  stand({x:wall.x+1,z:wall.z+1});wall.use();pass(400,()=>!wordsmith.moment&&wordParts(p,w)===1)
  assert.equal(wordParts(p,w),1,'the wall teaches word '+w);assert.equal(wordOn(p),w)
  learnWord(p,w,2)
  wall=entities.find(e=>e.word===w&&e.part===3);stand({x:wall.x+1,z:wall.z+1});wall.use()
  const e=foes().find(e=>e.listener);assert(e,'somebody listens');assert.equal(wordParts(p,w),2)
  pass(20);hurt(e,1e9);pass(40);p.hp=st.maxHp;for(const o of foes())drop(o);wall.use();pass(400,()=>!wordsmith.moment&&wordParts(p,w)===3)
  assert.equal(wordParts(p,w),3)
  const foe=unit({x:p.x+3,z:p.z,i:here(),enemy:true,name:'Straw man',level:60,kind:1,factor:40});foe.active=true;updateNear();pass(4);p.hp=st.maxHp*.5;ui='play'
  const was=[foe.hp,p.hp,fight.shield,foe.x];assert(wordsmith.shout(),'the word is shouted');assert(!wordsmith.shout(),'and rests');pass(50)
  assert(foe.hp<was[0]||p.hp>was[1]||fight.shield>0||w===1,'word '+w+' did nothing');assert(wordsmith.left()>10)
  drop(foe)
  // Each word gets a fresh sky and a rested voice.
  wordsmith.reset()
 }
 // --- A weapon that grows ---
 player(0);stand({x:p.x,z:p.z});p.gear.weapon=roll(p,{arm:'cairnfang',level:2,ilvl:18});p.deeds2={};restat()
 for(let k=0;k<60;k++){const e=unit({x:p.x+2,z:p.z,i:0,enemy:true,name:'Mouse',level:1,kind:1});e.active=true;updateNear();pass(2);p.hp=st.maxHp;hurt(e,1e9);pass(2);drop(e)}
 pass(20);assert.equal(p.deeds2.cairnfang[0],60);assert(look(p).weapon.lit.stage===1)
 // The stub page has no panels to open.
 openPanel=()=>{}
 // --- All nine ranks, then a lost fight, a title, a bet and a fan ---
 player(1);p.gold=0;p.arena=undefined;p.level=60;restat()
 for(let k=0;k<25;k++){
  press('arena-go');assert(run?.arena&&!run.bet,'fight '+k)
  pass(60,()=>foes().length);assert(foes().length)
  for(let j=0;j<400&&!run.done;j++){p.hp=st.maxHp;for(const e of foes())hurt(e,1e9);pass(1);if(screen==='dialog'&&!run.done)closePanel()}
  assert(run.done,'fight '+k+' ends');closePanel();press('return');assert(!run)
 }
 assert.equal(p.arena.rank,9);assert(p.tints.includes(34)&&p.tints.includes(35));press('arena-t2');assert.equal(p.arena.title,2)
 pass(60);assert(entities.some(e=>e.fan),'Pip turns up');press('arena-fan');pass(20);assert(!entities.some(e=>e.fan),'and goes home')
 press('arena-go');pass(40);p.hp=0;defeat();pass(20);assert.equal(p.arena.lost,1);press('replay');assert(run?.arena);press('return')
 const gold=p.gold;press('arena-b1');assert(run?.bet);const bet=run.bet;assert(p.gold<gold)
 for(let j=0;j<4000&&!run.done;j++){pass(1);run.echo.tick(t,1/30)};assert(run.done,'the bout ends');assert.equal(p.gold,gold-bet.stake+(bet.won?bet.pays:0));assert(p.hp===st.maxHp);press('return');assert(!run)
 console.log('Words, a growing weapon and the Arena pass when played through')
}
const moduleText=code.slice(0,start)+harness+code.slice(start)+setup+'\n('+exercise.toString()+')()'
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}
catch(err){console.error(err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-950));process.exitCode=1}
