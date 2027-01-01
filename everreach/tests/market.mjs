// The market and the bag: fair prices, nothing lost, nothing sold by mistake, and a save that survives nonsense.
import assert from 'node:assert/strict'
import {initGear,give,slots,price,sell,spares,bestPicks,wearBest,gain,stats,gearPanel} from '../gear.js'
import {wares,buy,buyBack,cost,stockUp,supplyPrice,today} from '../market.js'
import {have} from '../skills.js'
import {mend} from '../saves.js'
const hero=(o={})=>initGear({cls:0,race:0,she:0,level:17,gold:0,name:'Test',id:1,played:0,...o})
const total=p=>p.inventory.length+Object.keys(p.gear).length
for(const level of [1,9,17,40,60])for(let i=0;i<8;i++){
 const p=hero({level}),looks=Object.keys(p.collection).length,list=wares(p,i)
 assert.deepEqual(list.map(o=>o.slot),slots);assert.equal(wares(p,i),list,'the stock holds still')
 assert.equal(Object.keys(p.collection).length,looks,'looking gives no looks')
 for(const o of list){assert(cost(p,i,o)>price(o)*1.5,'no profit from selling it on');assert(level<10?o.rarity<3:true)}
 assert.equal(buy(p,i,0),null);p.gold=1e6
 for(let k=0;k<9;k++){const gold=p.gold,c=cost(p,i,list[k]),o=buy(p,i,k);assert.equal(p.gold,gold-c);assert(p.inventory.includes(o));assert(!('hard' in o)&&!('gone' in o));assert.equal(buy(p,i,k),null)}
 const key=today(p);p.played+=1440;assert.notEqual(today(p),key);assert(wares(p,i).every(o=>!o.gone))
 p.gold=supplyPrice(p,i,'ore')*10;assert.equal(stockUp(p,i,'ore',10),10);assert.equal(have(p,'ore',i),10);assert.equal(p.gold,0);assert.equal(stockUp(p,i,'ore',1),0)
 assert.equal(stockUp(p,i,'heart',1),0)
}
{// Trust makes it cheaper.
 const p=hero(),o=wares(p,0)[0],full=cost(p,0,o);p.standing={0:{credit:15}};assert(cost(p,0,o)<full)
}
{// Selling and buying back leaves everything as it was. A locked piece stays.
 const p=hero();for(let k=0;k<20;k++)give(p,{level:1+k,rarity:k%3});const n=p.inventory.length,i=p.inventory[3],kept=p.inventory[0];kept.kept=true
 const got=sell(p,i);assert(got>0);assert.equal(p.sold[0],i);assert.equal(buyBack(p,0),i);assert.equal(p.gold,0);assert.equal(p.inventory.length,n)
 assert.equal(sell(p,kept),0);assert(!spares(p).includes(kept));for(const o of spares(p))sell(p,o);assert(p.inventory.includes(kept));assert(p.sold.length<=12)
}
for(let round=0;round<40;round++){// Wear best: never worse, never loses a piece, never touches a set or a legendary.
 const p=hero({level:60});for(let k=0;k<40;k++)give(p,{level:20+k});give(p,{tier:1,slot:'head'});give(p,{rarity:4});if(round%2)p.gear.chest=give(p,{tier:1,slot:'chest'}),p.inventory.pop()
 const before={...p.gear},n=total(p),score=stats(p).score;wearBest(p)
 assert.equal(total(p),n);assert(stats(p).score>=score);assert.equal(bestPicks(p).length,0)
 for(const s of slots)assert((p.gear[s]?.ilvl||0)>=(before[s]?.ilvl||0));if(round%2)assert.equal(p.gear.chest,before.chest);assert(!p.gear.head.tier)
}
{// The bag on screen: every filter, sort and tab draws, and equipping leaves you in the bag.
 const root={children:[],firstElementChild:{querySelector:()=>null}};globalThis.document={createElement:()=>root}
 const press=gearAction=>root.onclick({target:{closest:()=>({dataset:{gearAction}})}})
 const p=hero();for(let k=0;k<70;k++)give(p,{level:10+k%9});const n=total(p);gearPanel({replaceChildren(){}},p,'Gear',()=>{})
 for(const a of ['sort','filter:better','filter:head','sort','filter:','page:1','sort','supplies','bag','keep','sell','equip','equip','filter:weapon','equip','wearbest','worn','bag']){press(a);assert(!/undefined|NaN/.test(root.innerHTML),a);assert(root.innerHTML.includes('g-pane'))}
 assert.equal(total(p),n)
 press('bag');press('equip');assert(root.innerHTML.includes('g-cell active'))
}
{// Saves: kept marks, sold things and stock come back. Nonsense does not.
 const p=hero();give(p);p.inventory[0].kept=true;wares(p,2);p.sold=[{...p.inventory[0]}]
 const q=mend(JSON.parse(JSON.stringify(p)));assert(q.inventory[0].kept);assert.equal(q.market.lands[2].length,9);assert.equal(q.sold.length,1)
 const r=mend({...JSON.parse(JSON.stringify(p)),sold:'x',market:{key:4,lands:{1:[null],2:7}}});assert.deepEqual(r.sold,[]);assert.equal(wares(r,1).length,9);assert(Number.isFinite(cost(r,1,wares(r,1)[0])))
 assert(mend({...JSON.parse(JSON.stringify(p)),market:5,pin:{x:'a'}}))
}
console.log('Market stock, prices, buying back, locks, wear best, the bag and its saves passed')
