// The ten skills: the climb, old saves, what can be gathered, made and upgraded, and the capes.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import * as S from '../skills.js'
import {groves,raiseNodes} from '../harvest.js'
import {plots,stock} from '../trades.js'
import {buildWorld,allowed,centres,poolAt} from '../world.js'
import {mend} from '../saves.js'
import {initGear,stats,look,slots} from '../gear.js'
import {levels} from '../lore.js'
import {pieceName} from '../workshop.js'

const seeded=(n=7)=>()=>(n=n*16807%2147483647)/2147483647
const hero=(o={})=>mend(initGear({cls:0,level:60,...o})),set=(p,k,l)=>{S.craft(p).xp[k]=S.xpFor(l)}
// The climb: 92 is half of the way, and every level asks for more than the one before.
assert.equal(S.xpFor(2),83);assert.equal(S.xpFor(99),13034431);assert.ok(Math.abs(S.xpFor(92)/S.xpFor(99)-.5)<.01)
for(let l=2;l<99;l++)assert.ok(S.xpFor(l+1)-S.xpFor(l)>S.xpFor(l)-S.xpFor(l-1))
for(const l of [1,2,50,98,99])assert.equal(S.levelOf(S.xpFor(l)),l)
assert.equal(S.levelOf(S.xpFor(99)*9),99)

// Saves from before the skills, and damaged ones, open and keep what they had.
const old=mend({cls:3,level:20,trades:{ore:5,herbs:4,hides:3,practice:{ore:6,herbs:900}}})
assert.equal(S.have(old,'ore',0),5);assert.equal(S.craft(old).xp.mine,300);assert.equal(S.level(old,'herb'),20);assert.equal(S.level(old,'wood'),1)
assert.equal(S.level(mend(JSON.parse(JSON.stringify(old))),'herb'),20)
for(const craft of [null,7,[],{xp:{fish:'x',wood:-4,nope:9},bag:{ore3:'a',junk:4,ore9:1},tools:{wood:44,smith:2},cape:'fish',fed:3}]){
 const p=mend({cls:0,level:5,craft});assert.equal(S.totalLevel(p),10);assert.equal(S.wornCape(p),null);assert.ok(!('junk' in p.craft.bag)&&!('ore9' in p.craft.bag));assert.ok(stats(p).maxHp>0||stats(p))
}
const gear=mend({cls:0,level:9,gear:{head:{name:'Hat',slot:'head',ilvl:12,plus:99}}}).gear.head
assert.equal(gear.plus,10)

// Every tree, seam and bed can be walked to from the middle of its town, and every pool can be fished.
buildWorld(new T.Scene())
for(let i=0;i<8;i++){
 const [cx,cz]=centres[i],seen=new Set(),open=[[0,8]],key=(x,z)=>x+','+z
 for(const [x,z] of [[0,8],[8,0],[0,-8],[-8,0],[0,14],[0,0]])if(allowed(cx+x,cz+z)){open[0]=[x,z];break}
 seen.add(key(...open[0]))
 while(open.length){const [x,z]=open.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=z+b,k=key(u,v);if(Math.abs(u)<66&&Math.abs(v)<76&&!seen.has(k)&&allowed(cx+u,cz+v)){seen.add(k);open.push([u,v])}}}
 const near=(x,z,r)=>[...seen].some(k=>{const [u,v]=k.split(',').map(Number);return Math.hypot(u-x,v-z)<r})
 const nodes=[];raiseNodes(hero(),i,e=>(nodes.push(e),e),(i,x,z)=>({x,z}),()=>{})
 assert.equal(nodes.length,groves[i].length+plots[i].length*3)
 for(const e of nodes){assert.ok(near(e.x,e.z,2.2),e.name+' at '+e.x+','+e.z+' in land '+i);assert.ok(S.skillOfKind(e.kindTrade)===e.skill&&e.name)}
 assert.deepEqual([...new Set(nodes.map(e=>e.skill))].sort(),['herb','mine','wood'])
 const [px,pz]=poolAt.centre(i);assert.ok([...seen].some(k=>{const [u,v]=k.split(',').map(Number);return poolAt(cx+u,cz+v)<2.3&&Math.hypot(cx+u-px,cz+v-pz-4)<10}),'pool '+i)
}
// The button tells a beginner what it takes.
{const p=hero({level:12}),n=[];raiseNodes(p,7,e=>(n.push(e),e),()=>({}),()=>{});assert.match(n[0].prompt,/Woodcutting 90/);set(p,'wood',90);assert.match(n[0].prompt,/^Chop /)}

// The whole climb of a gathering skill, always at the best grade and with the best tools it can use.
for(const k of ['wood','mine','herb','fish']){
 const p=hero(),rnd=seeded(3);let beats=0,at50=0
 while(S.level(p,k)<99){const g=S.grade(p,k);S.craft(p).tools[k]=S.gates.findLastIndex(at=>at+2<=S.level(p,k));S.tryGather(p,k,g,rnd);beats++;if(!at50&&S.level(p,k)>=50)at50=beats}
 const hours=beats*S.beat/3600;assert.ok(at50*S.beat/3600<2,'50 comes in the first two hours');assert.ok(hours>22&&hours<50,k+' took '+hours.toFixed(1)+' h')
 assert.ok(S.have(p,'heart',0)>100);console.log(S.skills[k].n,'to 99 in',hours.toFixed(1),'hours of swings')
}
assert.equal(S.tryGather(hero(),'wood',3),null)
{const p=hero();const r=S.skin(p,5);assert.equal(r.g,0);assert.equal(S.have(p,'hides',0),3)}

// Recipes: every one can be reached, paid for and made, for every class.
for(let cls=0;cls<9;cls++){
 const p=hero({cls});for(const k of S.ids)set(p,k,99)
 const made=new Set()
 for(const k of S.makes)for(const r of S.recipes(p,k)){
  assert.ok(r.level<99&&r.xp>0);assert.equal(S.make({...p,craft:undefined,trades:{}},r),null)
  for(const [kind,g,n] of r.cost){assert.ok(S.goods[kind][g]);S.add(p,kind,g,n-S.have(p,kind,g))}
  if(r.tool)S.craft(p).tools[r.tool]=r.g-1;if(r.tool&&r.g===0)delete p.craft.tools[r.tool]
  const q=S.make(p,r,()=>.99);assert.ok(q,r.n||r.slot);for(const [kind,g] of r.cost)assert.equal(S.have(p,kind,g),0)
  if(q.gear){made.add(r.slot);assert.ok(q.gear.ilvl<=125);assert.ok(!/undefined/.test(pieceName(cls,r.slot,r.g)))}
 }
 assert.equal(made.size,9,'class '+cls)
}
// On the road a crafted piece is never better than the best find of the hero's level.
for(let l=1;l<60;l++){const p=hero({level:l});for(const k of S.ids)set(p,k,99);for(const k of ['smith','sew'])for(const r of S.recipes(p,k).filter(r=>r.gear&&r.hero<=l))assert.ok(S.pattern(p,r,()=>0).ilvl<=l+16)}
assert.ok(S.burns(hero(),{burn:1,level:1})>.4)

// Upgrades: each step asks for more, and the ceilings hold.
for(const [o,i,cap] of [[{level:30},{rarity:2,ilvl:40},46],[{},{rarity:3,ilvl:155,tier:8},165],[{},{rarity:4,ilvl:170},190]]){
 const p=hero(o);for(const k of S.ids)set(p,k,99);const item=p.gear.weapon={name:'X',slot:'weapon',level:30,tier:0,...i}
 for(let n=0;n<12;n++){const u=S.upgrade(p,item);for(const [k,g,m] of u.cost||[])S.add(p,k,g,m);S.improve(p,item)}
 assert.ok(item.ilvl<=cap&&item.ilvl>cap-2,item.ilvl+' of '+cap);assert.ok(item.plus<=10)
}
{const p=hero();assert.ok(!S.upgrade(p,p.gear.weapon).ready);assert.equal(S.improve(p,p.gear.weapon),null);assert.ok(S.upgrade(p,{slot:'back',look:'shardclasp',rarity:4}).full)}

// Meals and draughts.
{const p=hero();S.add(p,'dose',3,1);assert.equal(S.drink(p),S.draught(3));assert.equal(S.drink(p),0);S.add(p,'meal',2,2);assert.equal(S.eat(p),2);assert.ok(S.fed(p)>0);assert.equal(S.eat(p),-1);assert.equal(S.have(p,'meal',2),1)}

// Capes are earned, worn over the back piece, trimmed from the second on, and change no numbers.
const p=hero();const before=JSON.stringify(stats(p))
S.craft(p).cape='wood';assert.equal(S.wornCape(p),null)
set(p,'wood',99);assert.deepEqual(S.wornCape(p),{id:'wood',trim:false});assert.equal(look(p).back.skillcape.id,'wood');assert.equal(JSON.stringify(stats(p)),before)
set(p,'fish',99);assert.ok(S.wornCape(p).trim)
for(const k of S.ids)set(p,k,99);assert.equal(S.totalLevel(p),990);p.craft.cape='all';assert.equal(S.wornCape(mend(p)).id,'all');assert.ok(S.perked(p,'mine'))
for(const k of S.ids)assert.ok(S.unlocks(k).length>7&&S.unlocks(k).at(-1)[0]===99)
console.log('Skills passed: climb, saves, groves, recipes, upgrades and capes')
