// The market and the bag: fair prices, nothing lost, nothing sold by mistake, and a save that survives nonsense.
import assert from 'node:assert/strict'
import {initGear,give,slots,price,sell,spares,breakUp,bestPicks,wearBest,gain,stats,gearPanel} from '../gear.js'
import {wares,buy,buyBack,cost,stockUp,supplyPrice,supplyValue,sellSupplies,marketPanel,today} from '../market.js'
import {have,add,salvage,recipes,make,kinds,goods,craft,xpFor,ids} from '../skills.js'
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
const lowest=(k,h)=>supplyPrice({standing:{[h]:{credit:15}}},h,k)
for(let cls=0;cls<9;cls++)for(let g=0;g<8;g++){// Breaking gear down always gives something, and always less than it cost to make or to buy.
 const p=hero({cls,level:60});for(const k of ids)craft(p).xp[k]=xpFor(99)
 for(const slot of slots)for(const rarity of [0,1,2,3]){
  const i={slot,rarity,level:[1,8,16,23,31,38,46,53][g],ilvl:9,tier:0,name:'x'},r=['smith','carve','sew'].flatMap(k=>recipes(p,k)).find(r=>r.gear&&r.slot===slot&&r.g===g),out=salvage(p,i)
  assert(out.length&&out.every(([k,h,n])=>goods[k][h]&&n>0&&h===g));for(const [k,h,n] of out)assert(n<=Math.ceil(r.cost.find(c=>c[0]===k&&c[1]===h)[2]/2),slot+' '+k)
 }
 for(const k of ['smith','carve','sew','cook','brew'])for(const r of recipes(p,k))if(r.out||r.gold&&r.g===g){const raw=r.cost.reduce((s,[k,h,n])=>s+supplyValue(k,h)*n,0),buyAll=r.cost.reduce((s,[k,h,n])=>s+(k==='bar'?4*lowest('ore',h):lowest(k,h))*n,0),made=r.gold||supplyValue(r.out[0],r.out[1]);if(r.gold)assert(made>=raw,r.n+' pays '+made+', its goods '+raw);assert(made<buyAll,r.n)}
}
{const p=hero();give(p,{rarity:1,slot:'chest',level:9});give(p,{rarity:4});p.inventory[0].kept=true;assert.equal(breakUp(p,p.inventory[0]),null);assert.equal(breakUp(p,p.inventory[1]),null);delete p.inventory[0].kept
 const out=breakUp(p,p.inventory[0]);assert.equal(p.inventory.length,1);for(const [k,g,n] of out)assert.equal(have(p,k,g),n);assert(!p.sold?.length)
 for(const standing of [0,15])for(let i=0;i<8;i++)for(const k of ['wood','ore','herbs','hides','fish','meal','dose']){p.standing={[i]:{credit:standing}};assert(supplyValue(k,i)<supplyPrice(p,i,k)*.5)}
 const was=have(p,'wood',3);add(p,'wood',3,7);p.gold=0;assert.equal(sellSupplies(p,'wood',3,99),p.gold);assert(p.gold>0&&have(p,'wood',3)===0,was);assert.equal(sellSupplies(p,'wood',3,1),0);assert.equal(sellSupplies(p,'heart',0,1),0)}
{// On screen: break down, sell supplies of another land, and a second tap before anything good goes.
 const root={children:[]};globalThis.document={createElement:()=>root};const press=a=>root.onclick({target:{closest:()=>({dataset:{gearAction:a}})}})
 const p=hero();p.gear.head=give(p,{rarity:2,slot:'head'});p.inventory=[];give(p,{rarity:3,slot:'chest'});for(let k=0;k<4;k++)give(p,{rarity:0,slot:'head',level:1});add(p,'wood',5,9);add(p,'bar',1,2);const gold=p.gold
 marketPanel({p,pane:{replaceChildren(){}},i:0,town:true,changed(){},tab:'stock'});assert.match(root.innerHTML,/good:wood5/);press('good:wood5');press('unload:1');assert.equal(have(p,'wood',5),8);press('unload:all');assert.equal(have(p,'wood',5),8);press('unload:all');assert.equal(have(p,'wood',5),0);assert(p.gold>gold);press('good:bar1');press('unload:1');assert.equal(have(p,'bar',1),1);assert(!/undefined|NaN/.test(root.innerHTML))
 press('tab:sell');press('ware:0');press('break');assert.equal(p.inventory.length,5);press('break');assert.equal(p.inventory.length,4);press('breakall');press('breakall');assert.equal(p.inventory.length,0);assert(!/undefined|NaN/.test(root.innerHTML))
}
console.log('Market stock, prices, buying back, locks, wear best, the bag and its saves passed')
