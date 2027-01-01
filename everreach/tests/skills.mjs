// The ten skills: the climb, old saves, what can be gathered, made and upgraded, and the capes.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import * as S from '../skills.js'
import {groves,raiseNodes,Harvest} from '../harvest.js'
import {place} from '../choose.js'
import {makeHero} from '../models.js'
import {pose} from '../motion.js'
import {fitHands} from '../hands.js'
import {plots,stock} from '../trades.js'
import {buildWorld,allowed,centres,poolAt} from '../world.js'
import {mend} from '../saves.js'
import {initGear,stats,look,slots} from '../gear.js'
import {levels} from '../lore.js'
import {toolModel} from '../tools.js'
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
 assert.equal(nodes.length,groves[i].length+plots[i].length*3+1)
 for(const e of nodes.filter(e=>e.poi==='supply')){assert.ok(near(e.x,e.z,2.2),e.name+' at '+e.x+','+e.z+' in land '+i);assert.ok(S.skillOfKind(e.kindTrade)===e.skill&&e.name)}
 assert.deepEqual([...new Set(nodes.map(e=>e.skill))].sort(),['fish','herb','mine','wood'])
 const [px,pz]=poolAt.centre(i);assert.ok([...seen].some(k=>{const [u,v]=k.split(',').map(Number);return poolAt(cx+u,cz+v)<2.3&&Math.hypot(cx+u-px,cz+v-pz-4)<10}),'pool '+i)
}
// The button tells a beginner what it takes.
{const p=hero({level:12}),n=[];raiseNodes(p,7,e=>(n.push(e),e),()=>({}),()=>{});assert.match(n[0].prompt,/Woodcutting 90/);set(p,'wood',90);assert.match(n[0].prompt,/^Chop /)}

// Work as it goes in the field: a tree falls, the next one nearby is taken up, and a shoal moves on.
{
 const p=hero({x:0,z:0}),n=[],said=[],found=[];raiseNodes(p,0,e=>(n.push(e),e),(i,x,z)=>({x,z}),()=>{})
 let t=0,near=n;for(const e of n){e.m=new T.Group();e.m.userData.ripple=()=>{}}
 const model=new T.Group(),h=new Harvest({p,get t(){return t},scene:new T.Scene(),model,ground:()=>0,remove(){},near:()=>near,shore:()=>true,busy:()=>false,say:m=>said.push(m),sound(){},on:(r,j)=>found.push(j.skill),show:e=>{e.m=new T.Group()},walk:(e,dt,stop)=>{p.x=e.x;p.z=e.z+stop;return false}})
 const run=s=>{for(let k=0;k<s*10&&h.job;k++){t+=.1;h.step(.1,false)}},tree=n.find(e=>e.skill==='wood'),fish=n.find(e=>e.poi==='shoal')
 assert.deepEqual(h.choices(tree).map(c=>c[0]),['Chop down','Keep chopping']);assert.equal(h.choices(fish).length,3)
 // The same luck every time: a lucky run can fell every tree nearby before the five minutes are up.
 const luck=Math.random;Math.random=seeded(11)
 h.begin(tree);run(900);assert.ok(!h.job&&tree.spent&&found.length>0,'one tree, then a stop');assert.match(h.examine(tree),/stump/);assert.match(h.refuse(tree),/stump/)
 found.length=0;h.begin(h.next(tree),{keep:true});run(200);assert.ok(h.job&&h.job.keep,'still going after 200 s');run(200);assert.ok(!h.job,'rests after five minutes');assert.ok(found.length>60)
 h.begin(fish,{method:'bait'});assert.ok(!h.job);assert.match(said.at(-1),/^Bait needs Fishing 6/)
 set(p,'fish',6);const was=fish.school;h.begin(fish,{method:'bait'});run(3000);assert.ok(!h.job&&fish.school!==was&&!fish.spent&&poolAt(fish.x,fish.z)<1.2);Math.random=luck
}
// Every class, large and small, holds the tool all the way through each stroke, with both hands where the work
// needs two, and the edge lands on the work. An archer's bow stays on the back.
for(let cls=0;cls<9;cls++)for(const tall of [.82,1,1.1])for(const k of ['wood','mine','herb','fish'])for(const grade of [0,7]){
 const p=hero({x:0,z:3,cls});set(p,k,S.gates[grade]);const model=makeHero({cls,race:0,name:'A',gear:{}}),f=model.userData.rig,e={x:0,z:0,i:0,skill:k,poi:'supply',name:k},name=[cls,tall,k,grade].join(' ')
 model.userData.figure={};f.rig.scale.set(1.2,1.2*tall,1.2)
 f.body.position.y=1.16   // the build of a sculpted hero
 f.limbs.forEach((l,i)=>{l.arm.position.set(i?.25:-.25,.53,-.01);l.elbow.position.set(0,-.3,0);const hand=new T.Group();hand.name=i?'handL':'handR';hand.position.set(0,-.27,0);l.elbow.add(hand)});fitHands(f,'recruit-warrior','#c98')
 let t=1;const h=new Harvest({p,get t(){return t},scene:new T.Scene(),model,ground:()=>0,remove(){},near:()=>[],shore:()=>true,busy:()=>false,say(){},sound(){},on(){},show(){},walk:(q,dt,stop)=>{if(p.z<=stop)return false;p.z=Math.max(stop,p.z-.1);return true}})
 h.begin(e);let seen=0,hit=9
 for(let n=0;n<260;n++){
  if(h.job)h.job.next=1e9;h.step(1/60,false);model.position.set(p.x,0,p.z);model.rotation.y=p.angle;pose(model,t,false);h.carry();t+=1/60
  const o=model.userData.toil,tool=h.held?.tool;if(!tool||t-o.start<1.3)continue
  seen++;model.updateMatrixWorld(true);const q=((t-1/60-o.start)/o.pace)%1
  for(const l of f.limbs){
   if(l.palm.left&&k==='herb')continue
   const at=tool.worldToLocal(l.palm.hand.localToWorld(new T.Vector3(l.palm.left?-.034:.034,-.092,0)));assert.ok(Math.hypot(at.x,at.z)<.14&&at.y>-.34&&at.y<.4,name+' hand off the haft '+at.toArray().map(v=>v.toFixed(2)))
  }
  if(cls===2)assert.ok(f.slung===1&&f.limbs[0].weapon.scale.x>.1,'the bow is on the back')
  if((k==='wood'||k==='mine')&&q>.47&&q<.57){const E=h.job.edge,at=tool.localToWorld(new T.Vector3(-E[0],E[1],0));hit=Math.min(hit,Math.abs(Math.hypot(at.x,at.z)-h.job.face))}
 }
 assert.ok(seen>100,name+' has a tool');if(k==='wood'||k==='mine')assert.ok(hit<.12,name+' misses by '+hit)
 h.stop();pose(model,t,false);assert.equal(h.held,null)
}
// Bait: fewer fish, and about the same experience for the time.
for(const l of [6,40,99]){const p=hero();set(p,'fish',l);const g=S.grade(p,'fish'),r=S.chance(p,'fish',g,'bait')*S.worthOf(g,'bait')/S.chance(p,'fish',g)/S.worthOf(g);assert.ok(r>1&&r<1.1,'bait '+r)}
// The menu stays on the screen wherever the finger is, and clear of the finger where it can.
for(const [W,H] of [[402,660],[852,393],[320,568]])for(const x of [0,W/2,W])for(const y of [0,H/2,H]){const q=place(x,y,210,300,W,H);assert.ok(q.left>=8&&q.left+210<=W-8&&q.top>=8&&q.top+300<=H-8)}

// The whole climb of a gathering skill, always at the best grade and with the best tools it can use.
for(const k of ['wood','mine','herb','fish']){
 const p=hero(),rnd=seeded(3);let beats=0,at50=0
 while(S.level(p,k)<99){const g=S.grade(p,k);beats+=S.beat(p,k);S.tryGather(p,k,g,rnd);if(!at50&&S.level(p,k)>=50)at50=beats}
 const hours=beats/3600;assert.ok(at50/3600<2,'50 comes in the first two hours');assert.ok(hours>22&&hours<50,k+' took '+hours.toFixed(1)+' h')
 assert.ok(S.have(p,'heart',0)>100);console.log(S.skills[k].n,'to 99 in',hours.toFixed(1),'hours of swings')
}
assert.equal(S.tryGather(hero(),'wood',3),null)
{const p=hero();const r=S.skin(p,5);assert.equal(r.g,0);assert.equal(S.have(p,'hides',0),3)}

// Tools come with the skill: each tier is quicker than the last, also once tempered, and each has a shape.
for(const k of S.gathers){
 const p=hero();let last=9;assert.equal(S.toolName(k,S.tier(p,k)),'Bronze '+S.skills[k].tool)
 for(let g=0;g<8;g++){set(p,k,S.gates[g]);assert.equal(S.tier(p,k),g);assert.ok(S.beat(p,k)<last);last=S.beat(p,k);assert.ok(S.unlocks(k).some(([at,n])=>at===S.gates[g]&&n===S.toolName(k,g)))
  const m=toolModel(k,g),b=new T.Box3().setFromObject(m);assert.ok(m.geometry.attributes.position.count<6000);assert.ok([...b.min,...b.max].every(Number.isFinite));if(k!=='hunt')assert.equal(toolModel(k,g).geometry,m.geometry)}
 S.craft(p).tools[k]=7;assert.ok(S.beat(p,k)<last);assert.equal(S.nextUp(p,k)[0],k==='fish'?95:99)
 for(const l of [1,9,10,59,98])assert.ok(set(p,k,l)||S.ahead(p,k).every(([at,n])=>at>l&&n.length))
}
// An older save with a tool forged past its level keeps it as tempered until the skill catches up.
{const p=mend({cls:0,level:20,craft:{xp:{wood:S.xpFor(12)},tools:{wood:2}}});assert.ok(S.tempered(p,'wood')&&S.tier(p,'wood')===1);set(p,'wood',30);assert.ok(!S.tempered(p,'wood'))}
// There is always something to do next, and it can be done where it says.
for(const [l,w] of [[1,1],[13,1],[13,59],[60,89]]){const p=hero({level:l});for(const k of S.gathers)set(p,k,w);const a=S.advice(p);assert.ok(a&&a.t&&a.s&&!/undefined/.test(a.t+a.s),JSON.stringify(a));assert.ok(S.bestLand(p,'wood')>=0)}
{const p=hero();for(const k of S.gathers)set(p,k,99);p.gear={};assert.equal(S.advice(p),null)}

// Recipes: every one can be reached, paid for and made, for every class.
for(let cls=0;cls<9;cls++){
 const p=hero({cls});for(const k of S.ids)set(p,k,99)
 const made=new Set()
 for(const k of S.makes)for(const r of S.recipes(p,k)){
  assert.ok(r.level<99&&r.xp>0);assert.equal(S.make({...p,craft:undefined,trades:{}},r),null)
  for(const [kind,g,n] of r.cost){assert.ok(S.goods[kind][g]);S.add(p,kind,g,n-S.have(p,kind,g))}
  if(r.tool){delete S.craft(p).tools[r.tool];set(p,r.tool,S.gates[r.g])}
  const q=S.make(p,r,()=>.99);assert.ok(q,r.n||r.slot);if(r.tool){assert.ok(S.tempered(p,r.tool));assert.equal(S.make(p,r),null);set(p,r.tool,99)}for(const [kind,g] of r.cost)assert.equal(S.have(p,kind,g),0)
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
