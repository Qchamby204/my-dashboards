import assert from 'node:assert/strict'
import {angle} from '../angling.js'

let handler
const title={},pane={
 querySelector:()=>title,
 addEventListener(type,fn){assert.equal(type,'click');assert.equal(handler,undefined);handler=fn},
 removeEventListener(type,fn){if(handler===fn)handler=undefined}
}
function play(rank,act,result){
 const outcomes=[]
 const stop=angle(pane,{rank,name:'Duskfin'},n=>outcomes.push(n))
 const click=handler,tap=angle=>click({target:{dataset:{angle}}})
 assert.equal(title.textContent,'Duskfin')
 act(tap,stop)
 assert.equal(handler,undefined)
 tap('cancel')
 assert.deepEqual(outcomes,result?[result]:[])
}
const random=Math.random
try{
 for(let rank=0;rank<4;rank++)for(const pattern of [[0],[.5],[.99],[0,.99,.5,.99]]){
  let turn=0
  Math.random=()=>pattern[turn++%pattern.length]
  play(rank,tap=>{
   let left=5+rank,tension=3
   for(let n=0;handler;n++){
    assert(n<36,'a series of strong pulls must still be winnable')
    assert(pane.innerHTML.includes(left+' m out'))
    assert(pane.innerHTML.includes('Tension '+tension))
    const reel=+pane.innerHTML.match(/Reel \+(\d)/)[1],slack=+pane.innerHTML.match(/Give slack −(\d)/)[1]
    assert.equal(reel+slack,4)
    if(tension+reel<=5){
     tension+=reel
     left-=tension>=4?2:1
     tap('reel')
    }else{
     tension-=slack
     tap('slack')
    }
   }
   assert(left<=0)
  },'caught')
 }
 Math.random=()=>.99
 play(3,tap=>tap('reel'),'lost')
 Math.random=()=>0
 play(0,tap=>tap('slack'),'lost')
 play(1,tap=>{tap('reel');tap('cancel')},'cancel')
 play(2,(_,stop)=>stop())
}finally{Math.random=random}
console.log('Angling passed. Four ranks, strong and weak tugs, slack, snapped line, cancellation and cleanup.')
