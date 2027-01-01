import assert from 'node:assert/strict'
import {courierStep,usable,nextLesson,direction,resumeStory,resumeButton} from '../opening.js'
import {opts} from '../settings.js'
import {clues} from '../vale.js'
import {mend} from '../saves.js'
const p=mend({cls:0,level:1})
const state={region:0}
opts.lessons=[]
assert.equal(nextLesson(p,state),'move')
opts.lessons.push('move')
assert.equal(nextLesson(p,state),'attack')
assert.equal(nextLesson(p,{...state,fighting:true,busy:true}),'skill')
assert.ok(direction('skill',false,'Cleave').includes('Cleave'))
assert.equal(nextLesson(p,{...state,loot:true}),'bag')
assert.ok(!usable(p,{i:0,poi:'find'},false))
assert.ok(!usable(p,{i:0,poi:'supply'},true))
assert.ok(usable(p,{i:0,poi:'supply'},false))
for(const [j,[name]] of clues.entries()){
 p.progress[0]=j+3
 assert.equal(nextLesson(p,state),'look')
 const goal={name,poi:'find',i:0}
 assert.ok(usable(p,goal,false))
 const task=courierStep(p,['Trail','',goal])
 assert.equal(task[2],goal)
 assert.ok(task[1].toLowerCase().includes(name.toLowerCase()))
}
p.requests={active:3,answers:{2:0}}
p.pacts={active:1,paths:{1:2}}
p.standing={task:'job'}
p.trades={track:'ore'}
p.fishing={track:2}
p.trackSide=true
assert.ok(resumeButton(p,null,k=>k))
resumeStory(p)
assert.equal(p.pacts.active,-1)
assert.equal(p.requests.active,-1)
assert.equal(p.pacts.paths[1],2)
assert.equal(p.requests.answers[2],0)
assert.equal(p.fishing.track,null)
assert.equal(p.trades.track,'')
assert.equal(p.standing.task,'')
p.progress[0]=8
assert.equal(resumeButton(p,null,k=>k),'')
console.log('Opening lesson order, explicit tasks, cart eligibility and tracking recovery passed')
import {afterCellar} from '../opening.js'
assert.equal(afterCellar(p,{}),null,"too early for Copperwood: the land’s own quests lead on")
p.level=8
const road={x:-90,z:90}
assert.equal(afterCellar(p,road)[2],road)
p.trackSide=true
assert.equal(afterCellar(p,road),null)
