// Three goals a week for level 60 heroes: a world boss with a twist, a Tower floor with two rules, and one
// that turns with the week. They change on Monday with the omens, and every hero gets goals they can reach.
import {week} from './omens.js'
import {affixes} from './bounties.js'
import {rules,planOf,floorNumber} from './spire.js'
export const weekMarks=4,weekBonus=4,weekGold=900
const kinds=['field','heroic','raid']
// The same week always gives the same answer for the same reach.
export function drawWeek(w,reach){
 const tier=1+(w*5+2)%reach,f=w%4,own=planOf(tier,f).rule
 const third=kinds[w%3],goals=[{type:'boss',i:(w*3+1)%reach,affix:(w*7+3)%4},{type:'floor',tier,f,rule:(own+1+w%4)%5}]
 goals.push(third==='field'?{type:third,under:60}:third==='heroic'?{type:third,i:(w*5+3)%reach}:{type:third,goal:2})
 return goals.map(g=>({...g,count:0,done:false}))
}
const sound=(g,reach)=>g&&typeof g==='object'&&(g.type==='boss'?g.i>=0&&g.i<reach&&!!affixes[g.affix]:g.type==='floor'?g.tier>=1&&g.tier<=reach&&g.f>=0&&g.f<4&&!!rules[g.rule]:g.type==='heroic'?g.i>=0&&g.i<8:g.type==='field'?g.under>0:g.type==='raid'&&g.goal>0)
// The goals of this week, or null before level 60. Drawn once, so a new armour tier never moves them.
export function weekly(p,now){
 if(p.level<60)return null
 const w=week(now),reach=Math.min(8,Math.max(1,p.maxTier||1)),q=p.week
 if(!q||q.w!==w||!Array.isArray(q.goals)||q.goals.length!==3||!q.goals.every(g=>sound(g,reach)))p.week={w,goals:drawWeek(w,reach),paid:false}
 return p.week
}
const goalOf=(p,type,now)=>weekly(p,now)?.goals.find(g=>g.type===type&&!g.done)
// What the world has to change for a goal that is still open.
export const bossTwist=(p,i,now)=>{const g=goalOf(p,'boss',now);return g?.i===i?g.affix:undefined}
export const floorTwist=(p,tier,now)=>{const g=goalOf(p,'floor',now);return g?.tier===tier?{f:g.f,rule:g.rule}:null}
// Records a deed. Returns the goals it finished, and whether that was the last of the three.
export function weekEvent(p,e,now){
 const q=weekly(p,now),done=[];if(!q)return {done,all:false}
 for(const g of q.goals){
  if(g.done||g.type!==e.type)continue
  if(g.type==='boss'&&(e.i!==g.i||e.affix!==g.affix)||g.type==='floor'&&(e.tier!==g.tier||e.f!==g.f||e.rule!==g.rule)||g.type==='heroic'&&e.i!==g.i||g.type==='field'&&!(e.them<g.under))continue
  if(++g.count>=(g.goal||1)){g.done=true;done.push(g)}
 }
 const all=!q.paid&&q.goals.every(g=>g.done);if(all){q.paid=true;p.weeks=(p.weeks||0)+1}
 return {done,all}
}
export function weekText(g,{land,ruins,keepers}){
 if(g.type==='boss')return ['Defeat '+keepers[g.i],affixes[g.affix].n+' this week in '+land[g.i]+'. '+affixes[g.affix].t]
 if(g.type==='floor')return ['Clear Tower floor '+floorNumber(g.tier,g.f),'Two rules at once: '+rules[planOf(g.tier,g.f).rule].name.toLowerCase()+', and '+rules[g.rule].name.toLowerCase()+'.']
 if(g.type==='heroic')return ['Win the Heroic in '+ruins[g.i].replace(/^The /,'the '),'Any armour tier, alone or with your party.']
 if(g.type==='field')return ['Win the Battleground','Keep your rivals under '+g.under+' points.']
 return ['Win two Raids','Any Raid counts. '+Math.min(g.count,g.goal)+' of '+g.goal+' so far.']
}
// Days until the goals change, for the heading.
export const daysLeft=(now=Date.now())=>Math.max(1,Math.ceil((week(now)+1)*7-(now/864e5+3)))
