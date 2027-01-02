// The dungeon doors that ask, the calm after a dungeon, pay for looking around, and the shorter pages.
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
 let said,panel='';speak=(e,w)=>{said=w};openPanel=a=>{panel=a}
 // --- Every dungeon door asks one question, and the answer leads straight in ---
 player(1);p.level=30;p.zones=[0,1,2,3,4,5,6,7];populate();restat()
 for(let i=1;i<8;i++){
  const e=entities.find(e=>e.poi==='cave'&&e.i===i);p.x=e.x;p.z=e.z+2;looting=e;said=null;interact()
  assert(said&&said.lines[0].length>20,'the door of '+ruins[i]+' says nothing');assert.deepEqual(said.choices.map(c=>c[0]),['Go in alone','Match an AI party','Make a boast first','Not yet']);assert(!panel)
 }
 said.choices[2][1]();assert.equal(panel,'Journey');said.choices[0][1]();assert(run?.mode==='Dungeon'&&run.solo&&run.i===7)
 // --- Nobody waits behind the door on the way out ---
 ambushAt=0;leaveRun(false);assert(ambushAt>=t+60,'an ambush can start at the door')
 // --- Looking around pays, by the land it was found in, and nothing at 60 ---
 p.xp=0;p.fast=false;const say=explored(0,.1),low=p.xp;assert(low>0&&say.includes('XP'));p.xp=0;explored(7,.1);assert(p.xp>low*3&&p.xp<=Math.ceil(.1*need(30)));p.level=60;assert.equal(explored(7,.1),'');p.level=30
 // --- The pages ---
 const log=journal();assert(log.indexOf('Following now')<log.indexOf('data-keep="odd"')&&log.indexOf('Following now')>0);assert(log.includes('data-keep="tale"')&&log.includes('data-keep="legend"'))
 p.trial=false;p.level=12;let c=challenge();assert(c.includes('data-keep="ch-The Arena"')&&c.includes('data-keep="later"')&&!c.includes('mode-Raid'),'locked fights are still on show')
 p.level=60;c=challenge();assert(c.includes('mode-Raid')&&!c.includes('data-keep="later"'))
 // --- One card for each thing that opens, and its button leads somewhere ---
 {run=null;screen='';ui='play';aggro=0;select(null);introAt=0;harvest.stop?.();living.event=null;steed=null;p.level=30;p.shown=[];p.early=[];let box=[];dialog=(n,h)=>{box.push([n,h]);screen='dialog'}
  const keys=['door','boast','stone','trail','hunt','arena','word','hall','odd','stalk','rift'];closePanel=()=>{screen=''}
  for(const k of keys){screen='';$('#notice').innerHTML='';introAt=0;const n=box.length;showNew();assert.equal(box.length,n+1,'no card for '+k);assert(p.shown.includes(k));screen='';showNew();assert.equal(box.length,n+1,'two cards in a row');p.track=null;panel='';if(k==='trail'||k==='rift')continue;leadTo(k);assert(panel||pinned(p)||box.length>n+1,'the button of '+k+' leads nowhere');screen=''}
  introAt=0;const n=box.length;showNew();assert.equal(box.length,n)}
 console.log('Doors that ask, calm after a dungeon, pay for looking around, and the pages are short')
 process.exit(0)
}
const moduleText=code.slice(0,start)+harness+code.slice(start)+setup+'\n('+exercise.toString()+')()'
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}
catch(err){console.error(err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-950));process.exitCode=1}
