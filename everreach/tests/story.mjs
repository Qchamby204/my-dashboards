// Plays every later chapter from its first step to its last in the real game, without a browser.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./tests/adventure.mjs','utf8'),base=pathToFileURL(resolve('.')).href+'/'
const tests=src.split('const tests=`')[1].split('`')[0],setup=src.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const code=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0].replaceAll("from './","from '"+base)
const start=code.indexOf('const $=')
// The same walk every time, map included. SEED=7 node tests/story.mjs tries another.
let dice=Number(process.env.SEED||1);Math.random=()=>{dice=dice+0x6D2B79F5|0;let v=Math.imul(dice^dice>>>15,1|dice);v=v+Math.imul(v^v>>>7,61|v)^v;return((v^v>>>14)>>>0)/4294967296}
const run=setup.replace(/^Math\.random=.*$/m,'')+`
let choice=0,said=[]
speak=(e,scene)=>{assert(e,'nobody to speak');for(const l of scene.lines)assert(l.length<230,l);said.push(scene.name);scene.choices[scene.choices.length>1?choice:0][1]()}
// Walk like a player: straight at the marker, around what blocks it, and into the fight that is waiting.
let best=99,stall=0,goalAt=''
function toward(o,stop=1.2){
 const d=dist(p,o),key=Math.round(o.x)+'/'+Math.round(o.z);if(key!==goalAt){goalAt=key;best=99;stall=0}
 if(d<=stop)return true
 if(d<best-.2){best=d;stall=0}
 // A person walks around a wall. This stands in for that.
 else if(++stall>14){stall=0;best=99;const v=validSpot({x:o.x+(p.x-o.x)/d*Math.max(.6,d-3),z:o.z+(p.z-o.z)/d*Math.max(.6,d-3)});p.x=v.x;p.z=v.z;return false}
 const a=Math.atan2(o.x-p.x,o.z-p.z),s=Math.min(.7,d-stop);move(p,Math.sin(a)*s,Math.cos(a)*s);return false
}
function fightOrStep(){
 const foe=target||near.filter(e=>e.enemy&&!e.wait&&!e.locked&&e.active&&dist(p,e)<13).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(foe){if(!target)select(foe);sidestep();const k=fight.suggest();if(k&&t>=castLock)cast(k);if(p.hp<st.maxHp*.5)cast(4);step();return true}
 step();return false
}
const hop=o=>{if(dist(p,o)>16){p.x=o.x+(p.x>o.x?6:-6);p.z=o.z+5;const v=validSpot(p);p.x=v.x;p.z=v.z}}
function doStep(i,b=i){
 const q=chapterState(p,b),s=q.s,[type,,o={}]=tales[b].steps[s],limit=t+300
 let falls=0
 while(chapterState(p,b).s===s&&t<limit){
  // Losing once is part of the game. The step must be waiting when the hero gets up.
  if(death){assert(++falls<3,land[i]+' '+type+': the hero keeps falling');console.log(land[i]+' '+type+': fell and tried again');p.hp=st.maxHp;death=false;teleport(i);continue}
  const on=tale.on,to=tale.task(i)?.to
  if(type==='talk'||type==='choice'&&o.guide){const g=entities.find(e=>e.i===i&&e.poi==='guide');p.x=g.x+1;p.z=g.z+1;updateNear();looting=g;interact();step();continue}
  if(type==='kill'){const e=near.find(e=>e.name===beasts[i]&&!e.wait)||entities.find(e=>e.name===beasts[i]&&e.i===i&&!e.wait&&!e.dead);hop(e);updateNear();if(!target)select(e);fightOrStep();continue}
  if(type==='listen'){const a=tale.h.spot(i,...o.at[chapterState(p,b).n]);hop(a);if(!fightOrStep())toward(a,.5);continue}
  if(type==='duel'){const e=tale.foes.find(e=>e.rival);assert(e,'no duellist');hop(e);updateNear();if(!target)select(e);if(e.zone&&e.grand&&!evading()&&frame%5===0)dodge();fightOrStep();continue}
  if(type==='hold'){const e=tale.props[0];if(e){hop(e);if(!fightOrStep())toward(e)}else step();continue}
  if(type==='order'){hop(tale.props[0]);if(fightOrStep())continue;const e=tale.props[tale.on.seq[tale.on.got]];p.x=e.x+1;p.z=e.z;looting=e;interact();continue}
  if(type==='align'){hop(tale.props[0]);if(fightOrStep())continue;const e=tale.props.find(e=>e.j<9&&e.turn);p.x=e.x+1;p.z=e.z;looting=e;interact();continue}
  if(type==='carry'){const e=on?to:tale.props[0];if(on)toward(e,2);else{hop(e);p.x=e.x+1;p.z=e.z;looting=e;interact()}step();continue}
  if(on?.type==='defend'){if(!fightOrStep())toward(on.w,3);continue}
  if(on?.type==='escort'){if(!fightOrStep())toward(on.w,4);continue}
  const e=tale.props.find(e=>!e.mute);assert(e,'nothing to use in '+type)
  hop(e);if(on?.type!=='race'&&fightOrStep())continue
  if(toward(e,4.2)){looting=e;interact()}step()
 }
 assert(chapterState(p,b).s>s,land[i]+' step '+s+' '+type+' did not finish')
}
// Every place is open ground: nothing stands inside a wall, no beam or wagon passes through one.
const open=(x,z,r)=>{for(const q of [0,r/2,r])for(let a=0;a<6.28;a+=.52)if(!allowed(x+q*Math.sin(a),z+q*Math.cos(a)))return false;return true}
for(let i=1;i<8;i++)for(const [type,,o={}] of tales[i].steps){
 const c=pos(i),all=[...(o.at||[]),...(o.end?[o.end]:[]),...(o.to?[o.to]:[])]
 for(const [x,z] of all)assert(open(c.x+x,c.z+z,2.3),land[i]+' '+type+' at '+x+','+z+' is not clear')
 if(['align','escort'].includes(type))for(let k=1;k<all.length;k++)for(let f=0;f<=1;f+=.04)assert(open(c.x+all[k-1][0]*(1-f)+all[k][0]*f,c.z+all[k-1][1]*(1-f)+all[k][1]*f,.9),land[i]+' '+type+' line '+k+' is blocked')
}
for(let i=1;i<(process.env.ONLY==="9"?1:8);i++){
 for(const [cls,pick] of [[(i*2)%9,0],[(i*2+3)%9,1]]){
  player(cls,levels[i]);p.trial=false;p.spec=pick;p.zones=[0,1,2,3,4,5,6,7];choice=pick;p.level=levels[i]+2
  for(const s of slots)p.gear[s]=give(p,{slot:s,rarity:1,level:p.level});p.inventory=[];restat();p.hp=st.maxHp
  teleport(i);if(ui==='movie')movieEnd()
  assert.equal(tale.i,i);const began=t,steps=tales[i].steps
  for(let s=0;s<steps.length-1;s++){
   assert(p.progress[i]<8);assert(nextTask(i)[1].length<72,nextTask(i)[1]);doStep(i);p.hp=st.maxHp;select(null)
   for(const e of near)e.active=false
  }
  assert.equal(p.progress[i],7,land[i]);assert(!entities.some(e=>e.poi==='tale'&&!e.mute))
  // Only the ending this chapter asks for closes it.
  const only=steps.at(-1)[2]?.only
  if(only){assert.equal(finishChapter(i,false),false);assert.equal(p.progress[i],7)}
  finishChapter(i,false,'dungeon');assert.equal(p.progress[i],8);assert.equal(chapterState(p,i).s,steps.length)
  if(steps.some(s=>s[0]==='choice')){assert.equal(p.story[i].c,pick);assert(remembered(p,i))}
  assert.deepEqual(JSON.parse(JSON.stringify(p.story[i])),p.story[i])
  console.log(land[i],classes[cls],'finished in',Math.round(t-began),'s of walking and fighting')
 }
}
// Heroes saved before these chapters resume close to where they were, and never lose ground.
for(let i=1;i<8;i++)for(let n=0;n<=8;n++){
 const h={progress:Array(8).fill(0)};h.progress[i]=n
 const q=chapterState(h,i),end=tales[i].steps.length
 assert(n===8?q.s===end:q.s<end);if(n===7)assert.equal(q.s,end-1);if(!n)assert.equal(q.s,0)
}
for(const bad of [null,'x',{s:99},{s:-1},{s:1.5,n:'x'}]){const h={progress:[0,2,0,0,0,0,0,0],story:[,bad]};assert(Number.isInteger(chapterState(h,1).s))}
// Chapter nine crosses every region, and the answer to Miriel decides how it ends.
for(const [x,,o] of tales[ninth].steps){const c=pos(o.i);for(const [u,v] of [...(o.at||[]),...(o.end?[o.end]:[]),...(o.to?[o.to]:[])])assert(open(c.x+u,c.z+v,2.3),'chapter nine '+x+' at '+u+','+v+' in '+land[o.i]+' is not clear')
 if(o.grand)assert(open(c.x+o.at[0][0],c.z+o.at[0][1],12),'the last fight needs room')}
for(const [cls,pick] of [[0,0],[4,1],[6,0],[3,1]]){
 player(cls,60);p.trial=false;p.spec=0;p.maxTier=1;p.zones=[0,1,2,3,4,5,6,7];p.progress=Array(8).fill(7);p.story=Array.from({length:8},()=>({s:99,n:0}));p.darkened=false
 assert(!ninthOpen(p));assert.equal(ninthAt(p),null);p.progress.fill(8);p.story[7]={s:tales[7].steps.length,n:0,c:pick};assert(ninthOpen(p))
 for(const s of slots)p.gear[s]=give(p,{slot:s,rarity:3,level:60});p.inventory=[];restat();p.hp=st.maxHp
 teleport(0);if(ui==='movie')movieEnd();assert(openNinth()&&!openNinth());movieEnd();assert.equal(gloomAt(p,0),1)
 const began=t,seen=[];let guard=0
 while(!ninthDone(p)&&guard++<20){
  const i=ninthAt(p);if(here()!==i){const q=nextTask(here());assert(q[0]===ninthName&&q[1].includes(land[i]),q.join());teleport(i);if(ui==='movie')movieEnd()}
  const q=nextTask(i);assert.equal(q[0],ninthName);assert(q[1].length<72,q[1]);assert(journal().includes(ninthName));seen.push(i)
  const at0=t;doStep(i,ninth);if(process.env.ONLY)console.log(land[i],tales[ninth].steps[p.story[8].s-1]?.[0],Math.round(t-at0)+' s',Math.round(p.hp/st.maxHp*100)+'%');p.hp=st.maxHp;select(null);for(const e of near)e.active=false
 }
 assert(ninthDone(p));assert.equal(new Set(seen).size,8);assert.equal(seen[0],0);assert.equal(seen[1],0);assert.equal(gloomAt(p,0),0);assert(p.progress.length===8&&p.completed.length<=8)
 const had=p.inventory.length;assert(endNinth()&&!endNinth());movieEnd();const prize=p.inventory[had];assert(prize.fable&&prize.slot==='back');teleport(0);if(ui==='movie')movieEnd();assert.equal(entities.filter(e=>e.small).length,pick?0:1);assert(ninthEnd(p).includes(pick?'door':'evening'))
 assert.notEqual(nextTask(0)[0],ninthName);assert.deepEqual(JSON.parse(JSON.stringify(p.story[8])),p.story[8])
 console.log('The long shadow',classes[cls],pick?'let it go':'let it stay','in',Math.round(t-began),'s of walking and fighting')
}
console.log('Chapters two to nine, choices, endings and older saves passed')
`
const moduleText=code.slice(0,start)+tests+code.slice(start)+run
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}catch(err){console.error(err.name,err.message,err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}
