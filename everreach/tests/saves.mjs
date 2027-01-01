// Save safety: damaged data, two tabs, full storage and backup files.
import assert from 'node:assert/strict'
import {storage,mend,loadHeroes,writeHero,removeHero,keepSpare,backupText,restoreText} from '../saves.js'
import {initGear,stats} from '../gear.js'
const shelf=(limit=1e9)=>{const m=new Map();return {m,getItem:k=>m.has(k)?m.get(k):null,setItem(k,v){if([...m].reduce((n,[a,b])=>n+(a===k?0:b.length),0)+v.length>limit)throw Error('quota');m.set(k,v)},removeItem:k=>m.delete(k)}}
const hero=(id,o={})=>initGear({id,name:'H'+id,race:1,cls:4,level:9,spec:1,x:-270,z:120,angle:1,hp:50,xp:3,gold:5,kills:2,played:60,found:[],zones:[0],progress:[3,0,0,0,0,0,0,0],picked:[1],bosses:[],wins:{},legend:0,completed:[],rares:[],floors:0,...o})
// A healthy hero is unchanged by loading.
let s=shelf(),a=hero(1,{future:{kept:[1]}})
s.setItem(storage,JSON.stringify([a]))
let r=loadHeroes(s);assert.equal(r.note,'')
for(const k in a)if(k!=='talents')assert.deepEqual(r.heroes[0][k],JSON.parse(JSON.stringify(a[k]??null))??r.heroes[0][k],k)
// Damage of every shape opens the title and keeps the original text.
for(const bad of ['{"x":1}','[{"id":1,"na','null','[null]','"hi"','[{"cls":77}]','[]']){
 s=shelf();s.setItem(storage,bad);r=loadHeroes(s)
 assert.deepEqual(r.heroes,[],bad);assert.ok(r.ok)
 if(bad!=='[]'){assert.ok(r.note);assert.equal(s.getItem(storage+'.rescue'),bad)}
}
s=shelf();s.setItem(storage,JSON.stringify([hero(1),hero(2)]));keepSpare(s)
s.setItem(storage,'[{"id":1,');assert.equal(loadHeroes(s).heroes.length,2)
// A restored hero is written back at once, because the spare is replaced when play starts.
keepSpare(s);assert.deepEqual(loadHeroes(s).heroes.map(h=>h.id),[1,2]);assert.equal(loadHeroes(s).note,'')
s=shelf();s.setItem(storage,JSON.stringify([hero(1),hero(2)]));keepSpare(s);s.setItem(storage,JSON.stringify([hero(1),{id:2}]))
assert.match(loadHeroes(s).note,/restored/);keepSpare(s);assert.deepEqual(loadHeroes(s).heroes.map(h=>h.id),[1,2])
assert.equal(mend(hero(9,{gold:2718.2999999999993})).gold,2718)
// A hero with missing pieces can still enter play.
const thin=mend({id:3,cls:0,level:12,x:null,gear:{head:null,chest:{ilvl:'x'}},inventory:[null,{slot:'hat'}]})
assert.ok(Object.values(stats(thin)).every(Number.isFinite));assert.equal(thin.inventory.length,0);assert.equal(thin.x,-270)
assert.equal(thin.she,0);assert.equal(mend({id:4,cls:0,she:1}).she,1)
// Markup from a backup file never reaches the page.
assert.ok(!JSON.stringify(mend({id:'<b>',cls:1,name:'<img src=x>',wins:{Tower:'<i>'},inventory:[{slot:'head',name:'<script>'}],contracts:[{step:'<a>'}]})).includes('<'))
// Two tabs: each keeps the other's hero, and an old tab cannot roll one back.
s=shelf();a=hero(1);const b=hero(2)
assert.equal(writeHero(s,[a],a),'saved');assert.equal(writeHero(s,[b],b),'saved');assert.equal(writeHero(s,[a],a),'saved')
assert.deepEqual(loadHeroes(s).heroes.map(h=>h.id),[1,2])
const other=loadHeroes(s).heroes[0];other.level=20
assert.equal(writeHero(s,[other],other),'saved');assert.equal(writeHero(s,[a],a),'newer');assert.equal(loadHeroes(s).heroes[0].level,20)
assert.ok(removeHero(s,2));assert.deepEqual(loadHeroes(s).heroes.map(h=>h.id),[1])
// Full storage gives up the spare before the live save.
const size=JSON.stringify([hero(1)]).length
s=shelf(size*2.4);a=hero(1);writeHero(s,[a],a);keepSpare(s);a.inventory=Array.from({length:12},()=>({...a.gear.weapon}))
assert.equal(writeHero(s,[a],a),'saved');assert.equal(loadHeroes(s).heroes[0].inventory.length,12)
s=shelf(20);assert.equal(writeHero(s,[a],a),'failed')
// Backups move heroes to another device and never lose playtime.
s=shelf();a=hero(1,{played:500});r=restoreText(s,backupText([a,b]));assert.equal(r.added,2)
r=restoreText(s,backupText([{...a,played:10}]));assert.equal(r.kept,1);assert.equal(loadHeroes(s).heroes[0].played,500)
assert.ok(restoreText(s,'nope').error);assert.ok(restoreText(s,'{"heroes":[]}').error)
console.log('Damaged saves, two tabs, full storage, backup and restore passed')
