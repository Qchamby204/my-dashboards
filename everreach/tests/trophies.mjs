// Dyes and mounts: earned by playing, worn only when owned, and kept by every save.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tints,wearable,owns,grantTint,withTint,setTint,weeklyTint} from '../tints.js'
import {mounts,hasMount,stable,chosen,pace} from '../mounts.js'
import {initGear,look,stats} from '../gear.js'
import {mend} from '../saves.js'
const hero=(o={})=>initGear({id:1,name:'H',race:1,cls:0,level:20,spec:0,x:0,z:0,angle:0,hp:50,xp:0,gold:0,kills:0,played:0,found:[],zones:[0],progress:Array(8).fill(0),picked:[],bosses:[],wins:{},legend:0,completed:[],...o})
assert.equal(tints.length,44);assert.equal(new Set(tints.map(c=>c.hex)).size,44,'every dye has a colour of its own')
let p=hero();assert.equal(tints.filter(c=>owns(p,c.id)).length,0);assert.equal(setTint(p,'chest',0),false)
p=hero({completed:[0],bosses:[2]});assert.ok(owns(p,0)&&owns(p,10)&&!owns(p,1)&&!owns(p,8))
// Dyeing changes the picture of the piece and nothing about the piece.
p.gear.chest={slot:'chest',ilvl:20,level:20,rarity:2,name:'Coat',tier:0};const was=JSON.stringify(p.gear.chest),power=JSON.stringify(stats(p))
assert.ok(setTint(p,'chest',10));assert.equal(look(p).chest.dye,10);assert.equal(JSON.stringify(p.gear.chest),was);assert.equal(JSON.stringify(stats(p)),power)
assert.ok(setTint(p,'chest',null));assert.equal(look(p).chest?.dye,undefined);assert.equal(setTint(p,'weapon',10),false,'weapons keep their own colours')
p.dyed={chest:5};assert.equal(withTint(p,'chest',p.gear.chest),p.gear.chest,'a dye that is not owned does nothing')
// Weekly goals pay four dyes, one at a time, and then stop.
for(let i=16;i<20;i++){assert.equal(weeklyTint(p),i);assert.ok(grantTint(p,i));assert.ok(!grantTint(p,i))}
assert.equal(weeklyTint(p),null);assert.equal(grantTint(p,99),false)
// A mount from each keeper.
assert.equal(mounts.length,11);assert.equal(new Set(mounts.map(m=>m.name)).size,11);assert.ok(pace>1&&pace<1.6)
p=hero();assert.equal(chosen(p),null);p.bosses=[1,4];assert.deepEqual(stable(p).map(m=>m.id),[1,4]);assert.equal(chosen(p),4)
p.steed=1;assert.equal(chosen(p),1);p.steed=7;assert.equal(chosen(p),4,'a mount that is not owned is never ridden');p.steeds=[7];assert.ok(hasMount(p,7));assert.equal(chosen(p),7)
// Damaged and older saves still load, and good choices are kept.
const old=mend(hero({steed:'x',steeds:4,tints:'no',dyed:{chest:99,head:3}}))
assert.equal(old.steed,undefined);assert.deepEqual(old.steeds,[]);assert.deepEqual(old.tints,[]);assert.deepEqual(old.dyed,{head:3})
const good=mend(hero({steed:2,bosses:[2],dyed:{chest:10},tints:[16]}));assert.equal(good.steed,2);assert.deepEqual(good.dyed,{chest:10});assert.deepEqual(good.tints,[16])
for(const slot of wearable)assert.notEqual(slot,'weapon')
// Nothing else may end up on horseback: fights, doors and talks all set the hero down.
const main=readFileSync(new URL('../main.js',import.meta.url),'utf8')
assert.match(main,/if\(steed&&\(death\|\|held\(\)\|\|busyHands\(\)\)\)unseat\(\)/);assert.match(main,/function stopScene\(\)\{\n clearUnits\(\);unseat\(\)/)
// Three more for other deeds, read from what the save already remembers.
{const q={bosses:[0,1,2,3,4,5,6,7],rares:[],spire:19};assert.ok(![8,9,10].some(id=>hasMount(q,id)),'keepers do not win the last three')
q.spire=20;assert.ok(hasMount(q,9));q.rares=[0,1,2,3,4,5,6,7];assert.ok(hasMount(q,10));assert.ok(!hasMount(q,8));assert.ok(mounts.every(m=>m.from&&!/undefined/.test(m.from)))}
console.log('Trophies passed: 20 dyes, 11 mounts')
