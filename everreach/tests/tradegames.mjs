// Play from the prompts and buttons, with a synthetic clock for the forge.
import assert from 'node:assert/strict'
import {startGame} from '../tradegames.js'
import {opts} from '../settings.js'

let listener,frame,pin
globalThis.requestAnimationFrame=f=>{assert.equal(frame,undefined);frame=f;return f}
globalThis.cancelAnimationFrame=f=>{if(f===frame)frame=undefined}
function tick(ms){const f=frame;frame=undefined;f(ms)}
const pane={
 addEventListener(type,f){assert.equal(type,'click');assert.equal(listener,undefined);listener=f},
 removeEventListener(type,f){if(listener===f)listener=undefined},
 querySelector(){return pin={style:{},isConnected:true}}
}
const buttons=()=>Array.from(pane.innerHTML.matchAll(/data-tg="(\d+)">([^<]+)</g),m=>m[2])
const click=key=>listener({target:{dataset:{tg:String(key)}}})
function tap(word){
 const m=[...pane.innerHTML.matchAll(/data-tg="(\d+)">([^<]+)</g)].find(m=>m[2]===word)
 assert.ok(m,'Missing button '+word)
 click(m[1])
}
const centre=()=>+pane.innerHTML.match(/--hot:(\d+)%/)[1]
function play(kind,actions,quality){
 const results=[]
 const stop=startGame(pane,kind,n=>results.push(n)),old=listener
 actions()
 if(quality===undefined)stop()
 old({target:{dataset:{tg:'cancel'}}})
 assert.deepEqual(results,quality===undefined?[]:[quality])
 assert.equal(listener,undefined)
 assert.equal(frame,undefined)
}
for(const name of ['herbs','ore','hides','alchemy','cooking','smithing']){
 play(name,()=>click('cancel'),0)
 play(name,()=>{})
}
for(let attempt=0;attempt<15;attempt++){
 play('herbs',()=>{for(let i=0;i<3;i++){assert.equal(buttons().length,6-i);tap('Dewleaf')}},2)
 play('ore',()=>{
  for(let i=0;i<3;i++){
   const stone=+pane.innerHTML.match(/(\d+) stone left/)[1]
   click(Math.min(2,stone-(2-i)-1))
  }
 },2)
 play('hides',()=>{
  const order=pane.innerHTML.match(/class="tg-cue">([^<]+)/)[1].split(' · ')
  order.forEach(tap)
 },2)
 play('alchemy',()=>{
  const order=pane.innerHTML.match(/class="tg-cue">([^<]+)/)[1].split(' · ')
  tap('Start pouring')
  assert.ok(pane.innerHTML.includes('? · ? · ?'))
  order.forEach(tap)
 },2)
 play('cooking',()=>{
  for(let i=0;i<3;i++)tap(pane.innerHTML.includes('Boiling')?'Cool':pane.innerHTML.includes('Cold')?'Stoke':'Stir')
 },2)
 opts.calm=true
 play('smithing',()=>{for(let i=0;i<3;i++)click([22,50,78].indexOf(centre()))},2)
 opts.calm=false
 play('smithing',()=>{
  for(let i=0;i<3;i++){
   tick(0);tick(centre()*14)
   assert.equal(pin.style.left,centre()+'%')
   tap('Strike')
  }
 },2)
}
play('herbs',()=>{tap('Dryleaf');tap('Dewleaf');tap('Dewleaf');tap('Dewleaf')},1)
play('smithing',()=>{tap('Strike');tap('Strike')},0)
play('alchemy',()=>{
 const wrong=pane.innerHTML.includes('class="tg-cue">Dew')?'Salt':'Dew'
 tap('Start pouring');tap(wrong);tap(wrong)
},0)
console.log('Trade games passed. All six games, perfect and partial rewards, misses, cancellation and frame cleanup.')
