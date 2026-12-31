// Verify that a one-time reward survives ordinary bag operations.
import assert from 'node:assert/strict'
import {gearPanel, give, initGear} from '../gear.js'

const root={children:[], firstElementChild:{querySelector:()=>null}}
globalThis.document={createElement:()=>root}
const press=gearAction=>root.onclick({target:{closest:()=>({dataset:{gearAction}})}})
for(let cls=0;cls<9;cls++){
 const p=initGear({cls,race:0,level:60,gold:0,name:'Test',legend:4})
 const legendary=give(p,{rarity:4})
 const open=()=>gearPanel({replaceChildren(){}},p,'Gear',()=>{})
 open()
 assert.doesNotMatch(root.innerHTML,/data-gear-action="sell"/)
 press('sell');press('sell')
 assert.equal(p.gold,0);assert.equal(p.inventory[0],legendary)
 press('equip');assert.equal(p.gear.weapon,legendary)
 press('bag');press('equip')
 assert.equal(p.inventory[0],legendary)
 give(p,{rarity:0,slot:'head',level:1})
 open();press('clear');press('clear')
 assert.deepEqual(p.inventory,[legendary]);assert(p.gold>0)
 const gold=p.gold
 give(p,{rarity:3,slot:'chest'})
 open();press('sell')
 assert.equal(p.inventory.length,2)
 press('sell');assert(p.gold>gold);assert.deepEqual(p.inventory,[legendary])
}
console.log('All nine legendary weapons protected. Equip, swap, sell spares and confirmed epic sales passed.')
