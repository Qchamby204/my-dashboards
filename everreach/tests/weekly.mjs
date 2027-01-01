// Run with node tests/weekly.mjs. Weekly goals: what they ask, when they change, what they pay, and one played.
// Also safe towns: no enemy starts among the houses.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {weekly,drawWeek,weekEvent,weekText,bossTwist,floorTwist,daysLeft} from '../weekly.js'
import {planOf} from '../spire.js'
import {land,ruins,keepers} from '../lore.js'
import {loadHeroes} from '../saves.js'
const monday=Date.UTC(2026,11,28),day=864e5,at=w=>monday+w*7*day+1,words={land,ruins,keepers}
assert.equal(weekly({level:59,maxTier:1},monday),null)
// Every week, for every reach: three different goals the hero can get to, in words that fit.
const thirds=new Set(),bosses=new Set()
for(let reach=1;reach<=8;reach++)for(let w=0;w<60;w++){
 const g=drawWeek(2900+w,reach);assert.equal(new Set(g.map(a=>a.type)).size,3);thirds.add(g[2].type);if(reach===8)bosses.add(g[0].i)
 assert(g[0].i<reach);assert(g[1].tier<=reach&&g[1].f<4);assert.notEqual(planOf(g[1].tier,g[1].f).rule,g[1].rule,'two rules must differ')
 for(const a of g){const t=weekText(a,words);assert(!t.join().includes('undefined'));assert(t[1].length<110,t[1])}
}
assert.equal(thirds.size,3);assert.equal(bosses.size,8)
// They hold all week, survive a save and a new tier, and change on Monday.
const p={level:60,maxTier:2},first=weekly(p,at(0));p.maxTier=5;assert.equal(weekly(p,at(0)+6*day),first);assert.notEqual(weekly(p,at(1)),first)
assert.equal(daysLeft(monday+1),7);assert.equal(daysLeft(monday+7*day-1),1)
const load=o=>loadHeroes({getItem:()=>JSON.stringify([{id:1,name:'A',cls:0,race:0,level:60,maxTier:2,...o}]),setItem(){}}).heroes[0]
for(const bad of [7,{},{w:1,goals:'x'},{w:first.w,goals:[null,1,{type:'boss',i:40}]}])assert.equal(weekly(load({week:bad}),at(0)).goals.length,3)
// Only the right deed counts, once. The third goal reports the whole week.
{const q={level:60,maxTier:1},g=weekly(q,at(0)).goals,now=at(0),boss=g.find(a=>a.type==='boss'),floor=g.find(a=>a.type==='floor')
 assert.equal(bossTwist(q,boss.i,now),boss.affix);assert.equal(weekEvent(q,{type:'boss',i:boss.i},now).done.length,0)
 assert.equal(weekEvent(q,{type:'boss',i:boss.i,affix:boss.affix},now).done.length,1);assert.equal(weekEvent(q,{type:'boss',i:boss.i,affix:boss.affix},now).done.length,0);assert.equal(bossTwist(q,boss.i,now),undefined)
 assert.deepEqual(floorTwist(q,floor.tier,now),{f:floor.f,rule:floor.rule});assert.equal(floorTwist(q,8,now),null)
 weekEvent(q,{type:'floor',...floor},now);const last=g[2];let r;for(let k=0;k<2&&!last.done;k++)r=weekEvent(q,{type:last.type,i:last.i,them:10},now);assert(r.all);assert.equal(q.weeks,1)
 assert(!weekEvent(q,{type:last.type,i:last.i,them:10},now).all)}
// In the real game.
const src=readFileSync('./tests/adventure.mjs','utf8'),base=pathToFileURL(resolve('.')).href+'/'
const helpers=src.split('const tests=`')[1].split('`')[0],setup=src.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const code=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0].replaceAll("from './","from '"+base),start=code.indexOf('const $=')
// WEEK=3 node tests/weekly.mjs plays the goals of three weeks from now.
const play=setup+`
const real=Date.now,ahead=(+process.env.WEEK||0)*6048e5;Date.now=()=>real()+ahead
player(0,60);p.maxTier=8;p.marks=0;p.caches=0;p.gold=0;p.week=null;const goals=weekly(p).goals;populate()
const giant=entities.find(e=>e.boss&&e.i===goals[0].i);assert.equal(giant.affix,goals[0].affix);assert(entities.filter(e=>e.boss&&e.affix!=null).length===1)
assert(challenge().includes('This week'));kill(giant);assert.equal(p.marks,2+weekMarks);assert(challenge().includes('1 of 3'))
// The two rules really run together, and only on that floor.
selectedTier=goals[1].tier;launch('Tower',true,undefined,{floor:goals[1].f});assert(run.crawl.rule.a&&run.crawl.rule.b);assert(run.crawl.objective().includes(' + '))
for(let n=0;n<400;n++){t+=.05;run.crawl.step(.05);p.hp=st.maxHp}
const marks=p.marks;for(const e of [...entities])if(e.enemy)e.dead=true;run.crawl.slain();assert(goals[1].done);assert(p.marks>=marks+weekMarks);leaveRun(false)
launch('Tower',true,undefined,{floor:goals[1].f});assert(!run.crawl.rule.a);leaveRun(false)
const g=goals[2],mode={field:'Battleground',heroic:'Heroic',raid:'Raid'}[g.type],caches=p.caches
for(let k=0;k<(g.goal||1);k++){if(g.type==='heroic')teleport(g.i);launch(mode,true);if(g.type==='field')run.crawl.score=[100,20];victory();leaveRun(false)}
assert(g.done);assert.equal(p.weeks,1);assert.equal(p.caches,caches+1)
// Safe towns. Sunvale's first pack stands at the gate until the quest drives it off.
for(const fresh of [false,true]){
 player(0,fresh?1:30);p.trial=false;p.progress=Array(8).fill(fresh?0:8);populate()
 for(const e of entities){if(!e.enemy||e.event||fresh&&e.i===0&&e.pack)continue;const c=pos(e.i);assert(townGap(e.i,e.x-c.x,e.z-c.z)>=2.5,e.name+' starts in '+land[e.i])}
 for(let i=0;i<8;i++)assert(entities.filter(e=>e.i===i&&e.name===beasts[i]&&!e.event).length>=12)
}
`
await import('data:text/javascript;base64,'+Buffer.from(code.slice(0,start)+helpers+code.slice(start)+play).toString('base64'))
console.log('Weekly goals, their pay, the two-rule floor and safe towns passed')
