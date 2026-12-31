import {lesson,lessonText,learned} from './coach.js'

// Only refine the courier objective. Explicit player tracking still wins.
export function courierStep(p,task){
 const n=p.progress[0],site=task[2]
 if(n<3)return [task[0],'Defeat three Briarwolves · '+n+'/3',site]
 if(n<6&&site)return ['Pell’s trail','Examine '+site.name.replace(/^The /,'the ')+' · '+(n-3)+'/3',site]
 if(n===6)return [task[0],'Speak to Talan in town',site]
 return task
}
export function usable(p,e,fighting){
 if(e.i!==0||p.trial||p.progress[0]>=3)return true
 // A clue cannot be examined until all three wolves are down.
 if(e.poi==='find')return false
 return !fighting||!['herb','supply'].includes(e.poi)
}
export function nextLesson(p,state){
 if(p.trial||p.progress[0]>=8||state.region!==0)return lesson(state)
 if(state.fighting&&!learned('skill'))return 'skill'
 if(state.busy)return ''
 if(state.loot&&!learned('bag'))return 'bag'
 if(!learned('move'))return 'move'
 if(!learned('attack')&&p.progress[0]<3)return 'attack'
 if(p.progress[0]>=3&&!learned('look'))return 'look'
 return ''
}
export function direction(id,keyboard,skill){
 if(id==='skill')return (keyboard?'Press 1 for ':'Tap ')+skill
 if(id==='attack')return keyboard?'Space selects a foe and attacks':'Tap Attack to approach and strike'
 if(id==='bag')return keyboard?'Press I to check your upgrade':'Tap your portrait to check new gear'
 return lessonText(id,keyboard)
}
export function resumeStory(p){
 // Keep every accepted outcome, collection and completed step.
 p.trackSide=false;p.trackBounty=null
 if(p.trades)p.trades.track=''
 if(p.requests)p.requests.active=-1
 if(p.fishing)p.fishing.track=null
 if(p.bonds)p.bonds.active=-1
 if(p.standing)p.standing.task=''
}
export const resumeButton=(p,run,btn)=>!run&&!p.trial&&p.progress[0]<8?btn('courier','Follow the courier story','setting'):''

// Keep the next region legible even when the local contract is still open.
export function afterCellar(p,road){
 if(p.trial||p.trackSide||p.progress[0]!==8||p.progress[1]>=8)return null
 return p.level>=8?['Copperwood · Level 8','Follow the road east to Sera',road]:
  ['Copperwood at level 8','Open Journal for bounties and allies',null]
}
