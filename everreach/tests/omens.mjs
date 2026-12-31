// Run with node tests/omens.mjs. The level 60 ladder: rules, saves and the page that offers it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {bestOmen,clearOmen,omenScale,omenText,omenTraits,openOmen,topOmen} from '../omens.js'
import {loadHeroes} from '../saves.js'
const p={level:60,maxTier:3}
assert.equal(openOmen(p,'Raid',3),1);assert.equal(openOmen(p,'Raid',2),0);assert.equal(openOmen(p,'Battleground',3),0);assert.equal(openOmen({level:59,maxTier:1},'Raid',1),0)
assert(clearOmen(p,'Raid',1));assert(!clearOmen(p,'Raid',1));assert.equal(openOmen(p,'Raid',3),2);assert.equal(openOmen(p,'Tower',3),1);assert.equal(bestOmen(p),1)
clearOmen(p,'Raid',topOmen);assert.equal(openOmen(p,'Raid',3),topOmen)
for(let n=1;n<=topOmen;n++){const a=omenScale(n-1),b=omenScale(n);assert(b.hp>a.hp&&b.hit>a.hit&&b.marks>=a.marks&&b.drop>=a.drop);assert(omenText(n).length<230)}
// The traits hold for a whole week, change on Monday, and every pair turns up.
const monday=Date.UTC(2026,11,28),pairs=new Set()
for(let d=0;d<7;d++)assert.deepEqual(omenTraits(monday+d*864e5+1),omenTraits(monday+1))
assert.notDeepEqual(omenTraits(monday-1),omenTraits(monday+1))
for(let w=0;w<48;w++){const o=omenTraits(monday+w*7*864e5);assert.notEqual(o.guard,o.keeper);pairs.add(o.guard+'/'+o.keeper)}
assert.equal(pairs.size,12)
const load=o=>loadHeroes({getItem:()=>JSON.stringify([{id:1,name:'A',cls:0,race:0,level:60,...o}]),setItem(){}}).heroes[0]
assert.equal(load({}).omens,undefined);assert.deepEqual(load({omens:{Raid:99,Tower:'x',Other:3}}).omens,{Raid:20,Tower:0});assert.deepEqual(load({omens:7}).omens,{})
// Play one in the real game.
const src=readFileSync('./tests/adventure.mjs','utf8'),base=pathToFileURL(resolve('.')).href+'/'
const helpers=src.split('const tests=`')[1].split('`')[0],setup=src.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const code=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0].replaceAll("from './","from '"+base),start=code.indexOf('const $=')
const play=setup+`
player(0,60);p.maxTier=1;p.marks=0;selectedTier=1;selectedMode='Raid';assert(challenge().includes('omenChoice'))
selectedMode='Battleground';assert(!challenge().includes('omenChoice'))
const size=n=>{selectedOmen=n;launch('Raid',true);const e=near.find(e=>e.enemy),o={max:e.max,dmg:e.dmg,affix:e.affix,omen:run.omen};return o}
const plain=size(0);leaveRun(false);const first=size(5);assert.equal(first.omen,1,'a rank was skipped');assert(first.max>plain.max&&first.dmg>plain.dmg);assert(first.affix>=0);assert.equal(plain.affix,undefined)
run.wave=run.total;const caches=p.caches||0;victory();assert.deepEqual(p.omens,{Raid:1});assert.equal(p.caches,caches+1);assert.equal(p.marks,4);assert.equal(selectedOmen,2);leaveRun(false)
player(3,30);selectedMode='Raid';assert(!challenge().includes('omenChoice'))
`
try{await import('data:text/javascript;base64,'+Buffer.from(code.slice(0,start)+helpers+code.slice(start)+play).toString('base64'))}catch(e){console.error(e.name,e.message,e.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-500));process.exit(1)}
console.log('Omen ladder, weekly traits, rewards and saves passed')
