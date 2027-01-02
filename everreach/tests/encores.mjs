// Plays every second chapter in the real game, both endings, and checks when it opens and what it asks.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {encores,againFrom} from '../encores.js'
import {levels} from '../lore.js'
// Every line fits its card, and every choice is a real one with its own ending.
for(const e of encores){
 assert(e.story.length<420&&e.ends.length===2&&e.ends[0]!==e.ends[1],e.name);assert.equal(e.steps.filter(s=>s[0]==='choice').length,1)
 for(const [type,line,o={}] of e.steps){
  assert(line.length<58,line)
  for(const l of [o.say,o.done,o.fail,o.ask,...(o.lines||[]),...(o.cries||[]),...(o.picks||[]).flatMap(k=>[k.b,k.t,k.end])])if(l)assert(l.length<420,l)
  if(o.picks)for(const k of o.picks){assert(k.b.length<44,k.b);assert(k.xp||k.gold>0||k.gear,k.b+' should give something')}
  if(['gather','trail','listen'].includes(type))assert.equal(o.lines.length,o.at.length,line)
 }
}
levels.slice(0,8).forEach((l,i)=>assert(againFrom(i)<=58&&againFrom(i)<levels[i+1],'opens while the hero is still here'))
// The world, and the way of walking and fighting, come from the story test.
const text=readFileSync('./tests/story.mjs','utf8'),cut=text.indexOf('for(let i=1;i<(process.env.ONLY'),tail=text.indexOf("const moduleText=")
const run=`
for(let i=0;i<8;i++)for(const [type,,o={}] of encores[i].steps){
 const c=pos(i),all=[...(o.at||[]),...(o.end?[o.end]:[]),...(o.to?[o.to]:[])]
 for(const [x,z] of all)assert(open(c.x+x,c.z+z,2.3),land[i]+' again: '+type+' at '+x+','+z+' is not clear')
 if(['align','escort'].includes(type))for(let k=1;k<all.length;k++)for(let f=0;f<=1;f+=.04)assert(open(c.x+all[k-1][0]*(1-f)+all[k][0]*f,c.z+all[k-1][1]*(1-f)+all[k][1]*f,.9),land[i]+' again: '+type+' line '+k+' is blocked')
}
const only=process.env.LANDS?.split(',').map(Number)
for(let i=0;i<8;i++)if(!only||only.includes(i))for(const [cls,pick] of [[(i*2+1)%9,0],[(i*2+5)%9,1]]){
 player(cls,levels[i]);p.trial=false;p.spec=pick;p.zones=[0,1,2,3,4,5,6,7];choice=pick;p.progress=p.progress.map((_,j)=>j<=i?8:0);p.story=[]
 p.level=levels[i]+3;assert(!againOpen(p,i));p.level++;assert(againOpen(p,i))
 // Chapter nine opens with Dawnspire's first ending and goes first. The second chapter there waits until it is asked for.
 if(i===7){assert(!againLeads(p,i));p.lead=7}assert(againLeads(p,i))
 for(const s of slots)p.gear[s]=give(p,{slot:s,rarity:1,level:p.level});p.inventory=[];restat();p.hp=st.maxHp
 teleport(i);if(ui==='movie')movieEnd();assert(openSecond()&&!openSecond());movieEnd()
 assert.equal(tale.bookAt(i),againBook+i);assert(journal().includes(encores[i].name)&&journal().includes('A second chapter'))
 const began=t,steps=encores[i].steps,had=p.inventory.length
 for(let s=0;s<steps.length;s++){
  const q=nextTask(i);assert.equal(q[0],encores[i].name);assert(q[1].length<72,q[1]);assert(q[2]||steps[s][0]==='listen',q[1]+' has no target')
  doStep(i,againBook+i);p.hp=st.maxHp;select(null);for(const e of near)e.active=false
 }
 assert(againDone(p,i));assert.equal(p.progress[i],8);assert.equal(p.story[againBook+i].c,pick);assert.equal(againEnd(p,i),encores[i].ends[pick])
 assert(p.inventory.slice(had).some(g=>g.rarity===3),'a rare prize');assert(journal().includes(encores[i].ends[pick]));assert.notEqual(nextTask(i)[0],encores[i].name)
 assert(!entities.some(e=>e.poi==='tale'&&!e.mute));assert.deepEqual(JSON.parse(JSON.stringify(p.story[againBook+i])),p.story[againBook+i])
 console.log(land[i],encores[i].name,classes[cls],'in',Math.round(t-began),'s of walking and fighting')
}
// A hero who has moved on is led onward, and can still choose to do it.
{player(0,30);p.trial=false;p.zones=[0,1,2,3];p.progress=[8,8,8,3,0,0,0,0];p.story=[];p.again=[];teleport(1);if(ui==='movie')movieEnd()
 assert(againOpen(p,1)&&!againLeads(p,1));assert.notEqual(nextTask(1)[0],encores[1].name);const n=questList().findIndex(q=>q.kind==='second');assert(n>0);followQuest(n)
 assert.equal(nextTask(1)[0],encores[1].name);assert(openSecond());movieEnd();followQuest(0);assert.notEqual(nextTask(1)[0],encores[1].name)
 p.trial=true;assert(!againOpen(p,1))}
console.log('Eight second chapters, both endings each, passed')
\``
const needs=`const needs="import {againOpen,againDone} from '"+base+"encores.js'\\n"\n`
const file=text.slice(0,cut)+run.slice(0,-2)+'`\n'+needs+text.slice(tail).replace('+tests+','+needs+tests+')
await import('data:text/javascript;base64,'+Buffer.from(file).toString('base64'))
