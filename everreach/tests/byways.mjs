// Hidden places, treasure trails, what towns remember, and how dangerous the world is.
import assert from 'node:assert/strict'
import {buildWorld,centres,allowed,zoneAt} from '../world.js'
import * as T from '../three.js'
import {secrets,secretsIn,solve,secretsFound,slip,secretRows,awake} from '../secrets.js'
import {secretModel} from '../secretprops.js'
import {spots,heading,cave,warden} from '../places.js'
import {finds,riddles,folk,begin,advance,step,place,luck,tip,cluePage,clueText,mendTrail,length} from '../trails.js'
import {people} from '../folk.js'
import {levels} from '../lore.js'
import {nickname,nicknames,recall,helped,fell,welcome,carve} from '../memory.js'
import {perils,peril,perilOf,grimWin,isGrim,perilCard} from '../peril.js'
import {tints,owns,weeklyTint} from '../tints.js'
import {catalog} from '../collections.js'
import {mend} from '../saves.js'
buildWorld(new T.Scene())
const hero=(o={})=>({cls:3,race:0,she:0,name:'Aren',level:30,gold:0,zones:[0,1,2,3],gear:{},inventory:[],completed:[],bosses:[],rares:[],played:0,...o})
// The ground within arm's reach of a place, by foot from town.
const ways=centres.map(({0:a,1:b})=>{
 const seen=new Set(),key=(x,z)=>Math.round(x)+','+Math.round(z),queue=[]
 for(let u=-6;u<7;u++)for(let v=-6;v<7;v++)if(allowed(a+u,b+v)&&!queue.length){queue.push([a+u,b+v]);seen.add(key(a+u,b+v))}
 while(queue.length){const q=queue.pop(),x=q[0],z=q[1];for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+d[0],Z=z+d[1];if(Math.hypot(X-a,Z-b)<88&&!seen.has(key(X,Z))&&allowed(X,Z)){seen.add(key(X,Z));queue.push([X,Z])}}}
 return seen
})
const reach=(i,u,v,r=4)=>{const x=centres[i][0]+u,z=centres[i][1]+v;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.hypot(a,b)<=r&&ways[i].has(Math.round(x+a)+','+Math.round(z+b)))return true;return false}

// Each land keeps its usual places somewhere new, and its own three secrets.
for(const k of ['camp','scout','rescue','vault','chest','rare'])assert.equal(new Set(spots.map(s=>s[k].join())).size,8,k+' stands in the same spot in two lands')
assert.equal(secrets.length,24);assert.equal(new Set(secrets.map(s=>s.id)).size,24)
for(let i=0;i<8;i++){
 assert.equal(secretsIn(i).length,3)
 const all=[...Object.values(spots[i]),cave(i),warden(i)]
 for(const s of secretsIn(i)){
  assert.ok(reach(i,...s.at),s.name+' cannot be reached');assert.equal(zoneAt(centres[i][0]+s.at[0],centres[i][1]+s.at[1]),i)
  for(const q of all)assert.ok(Math.hypot(q[0]-s.at[0],q[1]-s.at[1])>7,s.name+' stands on top of something else')
  assert.ok(s.lines.length&&s.picks.length===2&&s.glimpse);for(const p of s.picks)assert.ok(p.label&&p.then&&p.told)
  assert.ok(secretModel(s.id).children.length||secretModel(s.id).isMesh)
  assert.equal(awake(s,12),!s.night);assert.ok(awake(s,22))
 }
}
{const p=hero(),n=weeklyTint(hero());let hints=0
 for(let k=0;k<40;k++)hints+=!!slip(p,2,k/40);assert.equal(hints,40)
 for(const s of secretsIn(2)){const w=solve(p,s,1);assert.ok(w.gold>0);assert.equal(solve(p,s,0),null,'a secret paid twice')}
 assert.equal(secretsFound(p,2),3);assert.ok(owns(p,22));assert.equal(slip(p,2,.5),null);assert.ok(n>=16&&n<20)
 assert.equal(weeklyTint(hero({tints:[16,17,18,19]})),null)
 assert.ok(recall(p,2,{folk:'guard'}).includes(secretsIn(2)[0].picks[1].told));assert.equal(nickname(p,2).name,'Looks-Behind-Things')
 const rows=secretRows(hero());assert.equal(rows.length,24);assert.ok(rows.every(r=>r.name==='Not found yet'),'the list gives a secret away')
}
// Treasure trails: every ending is somewhere the hero can stand, and a trail always finishes.
for(let i=0;i<8;i++){
 for(const q of finds[i])assert.ok(reach(i,q[0],q[1],2),'dig spot '+i+' '+q)
 for(let n=0;n<3;n++){const q=place({kind:'riddle',i,n});assert.ok(reach(i,q.u,q.v,3),'riddle '+i+'/'+n)}
 const q=place({kind:'dusk',i,n:0});assert.ok(reach(i,q.u,q.v,3),'dusk '+i)
 assert.equal(riddles[i].length,3);assert.ok(folk.filter(f=>+f[0][0]===i).length>1)
}
for(const f of folk)assert.ok(people[+f[0][0]]?.[+f[0][2]],'nobody answers to '+f[0])
{let first=[]
 for(let k=0;k<400;k++){
  const p=hero({level:[6,25,45,60][k%4],zones:[0,1,2,3,4,5,6,7]});p.zones=p.zones.filter(i=>levels[i]<=p.level)
  let tries=0;while(!luck(p,.014))tries++;first.push(tries)
  const t=begin(p,0);assert.equal(t.steps.length,length(p.level));assert.equal(t.steps[0][1],0)
  assert.ok(!['who','dusk','mirror'].includes(t.steps.at(-1)[0]))
  assert.equal(luck(p,1),false,'two trails at once')
  for(let j=0;j<t.steps.length;j++){
   const s=step(p);assert.ok(clueText(s).length>20&&tip(s)&&cluePage(p).includes('Clue '+(j+1)))
   assert.ok(levels[s.i]<=p.level)
   const again=structuredClone(p);mendTrail(again);assert.deepEqual(again.trail,p.trail,'a reloaded trail changed')
   const r=advance(p);assert.equal(!!r.done,j===t.steps.length-1)
   if(r.done){assert.ok(r.gold>=60&&r.dye);assert.equal(p.trailsDone,1)}
  }
  assert.equal(p.trail,undefined)
 }
 assert.ok(Math.max(...first)<15,'the first clue takes too long')
// A long trail in one land never runs out of places, and never digs the same hole twice.
for(const zones of [[0],[0,1],[0,1,2,3,4,5,6,7]])for(let n=0;n<4000;n++){
 const t=begin({level:60,zones},0),seen=new Set(t.steps.map(({0:k,1:z,2:m})=>(k==='mirror'?'riddle':k==='warm'?'map':k)+z+'/'+m))
 assert.equal(t.steps.length,5);assert.equal(seen.size,5)
}
 const p=hero();for(let n=0;n<11;n++){begin(p,0);while(!advance(p).done);}
 assert.ok([28,29,30,31,32,33].every(id=>owns(p,id)),'eleven trails should give every trail dye')
}
assert.equal(luck(hero({level:4}),1,0),false)
// Names come from what was really done.
{const p=hero();assert.equal(nickname(p,1),null)
 helped(p,1,'strays');assert.equal(nickname(p,1).name,'Goat-Catcher');assert.equal(nickname(p,0),null)
 helped(p,1,'race');helped(p,1,'race');assert.equal(nickname(p,1).name,'Quickfoot')
 for(let k=0;k<9;k++)fell(p,0);assert.equal(nickname(p,0).name,'Gets-Up-Again')
 p.bosses=[0,1,2,3,4,5,6,7];for(let i=0;i<8;i++){assert.ok(nicknames(p,i).length);assert.ok(recall(p,i,{folk:'child'}).every(x=>typeof x==='string'&&!x.includes('undefined')))}
 assert.equal(welcome(p,'1/0'),'');p.played=7200;assert.ok(welcome(p,'1/0'));assert.equal(welcome(p,'1/0'),'')
 assert.ok(carve(p,1,{chest:{slot:'chest',tier:2,rarity:3,level:20,ilvl:30,name:'x'}}));assert.equal(carve(p,1,{}),false)
}
// Three worlds: experience and gear are the same in all of them.
{const p=hero();assert.equal(perilOf(p),1);assert.equal(peril(p).hit,1);assert.ok(perils[0].hit<1&&perils[2].hit>1&&perils[2].gold>1&&!('xp' in perils[2]))
 assert.equal(grimWin(p,0),0);p.peril=2;grimWin(p,0);assert.equal(grimWin(p,0),0);grimWin(p,1);assert.ok(!isGrim(p));assert.equal(grimWin(p,2),3);assert.ok(isGrim(p));assert.ok(catalog(p).Feats[10].done);assert.ok(perilCard(p).includes('peril-2'))
}
// Saves from elsewhere.
{const bad=mend({...hero(),peril:7,grim:[1,1,'x',9],trail:{at:4,steps:[['riddle',0,0]]},secrets:{rope:5,candles:1},statues:{1:{cls:99,gear:{}},9:{}},road:[],falls:'x',dyed:{head:33}})
 assert.equal(bad.peril,undefined);assert.deepEqual(bad.grim,[1]);assert.equal(bad.trail,undefined);assert.deepEqual(bad.secrets,{candles:1});assert.deepEqual(bad.statues,{});assert.equal(bad.road,undefined);assert.equal(bad.falls,undefined);assert.equal(bad.dyed.head,33)}
assert.equal(tints.length,36)
console.log('Byways: 24 secrets reachable, 400 trails finished, names, statues and three worlds checked')
