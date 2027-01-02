// Ten skills, each from 1 to 99. Everything here is rules and numbers: nothing draws and nothing
// touches the scene, so tests/skills.mjs can play the whole climb. harvest.js stands the trees and ore
// in the world, workshop.js is the screen, skillcape.js the cape for level 99.
import {stock} from './trades.js'
import {levels,beasts,land} from './lore.js'
import {fishList} from './fishing.js'

const {floor,min,max,round}=Math
// Experience doubles about every seven levels, so 92 is half of the way to 99.
export const top=99
const steps=[0,0];for(let l=1,sum=0;l<top;l++){sum+=floor(l+300*2**(l/7));steps.push(floor(sum/4))}
export const xpFor=l=>steps[max(1,min(top,l))]
export function levelOf(xp){let l=1;while(l<top&&xp>=steps[l+1])l++;return l}
export const maxXp=2e8

// kind: what it gathers. use: what its goods are for.
export const skills={
 fish:{n:'Fishing',kind:'fish',tool:'rod',verb:'Fish',tint:'#4fb4ff',deep:'#123a68',about:'Every land has a pool. The ripples show where the fish are.',feeds:'Cook your catch into meals that heal you after a fight.',into:['cook']},
 wood:{n:'Woodcutting',kind:'wood',tool:'axe',verb:'Chop',tint:'#7fd06a',deep:'#1f4a26',about:'Groves stand beside every town.',feeds:'Wood makes bows, staves and hafts, and upgrades weapons.',into:['carve','smith']},
 mine:{n:'Mining',kind:'ore',tool:'pickaxe',verb:'Mine',tint:'#c3ccd8',deep:'#3a4252',about:'Rocks with ore lie beside every town.',feeds:'Ore becomes bars for blades, plate and upgrades.',into:['smith']},
 herb:{n:'Foraging',kind:'herbs',tool:'sickle',verb:'Pick',tint:'#b6e858',deep:'#3c5416',about:'Herb beds grow beside every town.',feeds:'Herbs become robes, and draughts for your potions.',into:['sew','brew']},
 hunt:{n:'Hunting',kind:'hides',tool:'knife',verb:'Hunt',tint:'#d99a5a',deep:'#54301a',about:'Defeat local beasts. Each one gives hides.',feeds:'Hides become leather armour, straps and linings.',into:['sew','smith']},
 smith:{n:'Smithing',tint:'#ff8a3c',deep:'#4c1d14',about:'Smelt ore, then forge tools, blades and plate.'},
 carve:{n:'Woodcraft',tint:'#e0b46a',deep:'#4a3014',about:'Carve bows, staves and hafts.'},
 sew:{n:'Tailoring',tint:'#d58cff',deep:'#3f1d5c',about:'Stitch leather, robes and cloaks.'},
 cook:{n:'Cooking',tint:'#ffcf5a',deep:'#5a3a10',about:'Cook your catch. Meals speed up recovery.'},
 brew:{n:'Alchemy',tint:'#62e6c8',deep:'#0f4a48',about:'Brew draughts that strengthen your potions.'}
}
export const ids=Object.keys(skills)
export const gathers=ids.filter(k=>skills[k].kind),makes=ids.filter(k=>!skills[k].kind)
export const skillOfKind=kind=>gathers.find(k=>skills[k].kind===kind)
// One grade of goods for each land, in the order of lore.js, and the skill level each asks for.
export const gates=[1,10,20,30,45,60,75,90]
export const base=[24,38,60,88,135,195,275,385]
// The eight metals, from the first tool to the last. Bars, tools and forged gear all carry these names.
export const metals=['Bronze','Iron','Steel','Star silver','Sun gold','Thorn steel','Ember','Dragon']
export const goods={
 wood:['Greenbough','Copperleaf','Snowpine','Starbark','Goldthorn','Deeproot','Cinderwood','Dawnwood'],
 ore:['Copper ore','Red iron ore','Frost iron ore','Star silver ore','Sun gold ore','Thorn ore','Ember ore','Dragonstone'],
 bar:metals.map(n=>n+' bar'),
 herbs:['Dewleaf','Copperbell','Frostmint','Moonpetal','Goldenrod','Thornbloom','Ashflower','Dawnlily'],
 hides:beasts.map(b=>b+' hide'),
 fish:fishList.filter(f=>f.rank===0).map(f=>f.name),
 meal:fishList.filter(f=>f.rank===0).map(f=>'Cooked '+f.name.toLowerCase()),
 dose:['Dew','Copperbell','Frostmint','Moonpetal','Goldenrod','Thornbloom','Ashflower','Dawnlily'].map(n=>n+' draught'),
 heart:['Heartstone']
}
export const kinds=Object.keys(goods)
const old=['ore','herbs','hides']
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
const count=(n,h=1e6)=>Number.isFinite(n)?min(h,max(0,floor(n))):0

// Saved in p.craft. The first grade of ore, herbs and hides stays in p.trades, where older saves keep it.
const checked=new WeakSet()
export function craft(p){
 if(p.craft&&checked.has(p.craft))return p.craft
 const c=p.craft=dict(p.craft),fresh=!c.xp
 c.xp=dict(c.xp);c.bag=dict(c.bag);c.tools=dict(c.tools);c.made=count(c.made)
 if(fresh){
  // Practice from before the skills counts towards them.
  const was=stock(p).practice,from={herb:'herbs',mine:'ore',hunt:'hides',brew:'alchemy',smith:'smithing',cook:'cooking'}
  for(const k in from)c.xp[k]=min(xpFor(20),count(was[from[k]])*50)
 }
 for(const k of Object.keys(c.xp))if(!skills[k])delete c.xp[k]
 for(const k of ids)c.xp[k]=Number.isFinite(c.xp[k])?min(maxXp,max(0,c.xp[k])):0
 for(const k of Object.keys(c.bag)){const {1:kind,2:g}=k.match(/^([a-z]+)(\d)$/)||[];if(goods[kind]?.[g])c.bag[k]=count(c.bag[k]);else delete c.bag[k]}
 for(const k of Object.keys(c.tools))if(!skills[k]?.tool||!(c.tools[k]>=0))delete c.tools[k];else c.tools[k]=count(c.tools[k],7)
 if(!skills[c.cape]&&!['all',...nightCape].includes(c.cape))delete c.cape
 c.fed=dict(c.fed);c.fed.until=Number.isFinite(c.fed.until)?min((p.played||0)+600,c.fed.until):0;c.fed.g=count(c.fed.g,7)
 checked.add(c);return c
}
export const level=(p,k)=>levelOf(craft(p).xp[k])
export const totalLevel=p=>ids.reduce((n,k)=>n+level(p,k),0)
export const have=(p,kind,g)=>g===0&&old.includes(kind)?stock(p)[kind]:craft(p).bag[kind+g]||0
export function add(p,kind,g,n){
 const now=count(have(p,kind,g)+n)
 if(g===0&&old.includes(kind))stock(p)[kind]=now
 else craft(p).bag[kind+g]=now
}
// Towns and the eleven old recipes take any grade, the plainest first.
export const owned=(p,kind)=>goods[kind].reduce((n,_,g)=>n+have(p,kind,g),0)
export function spend(p,kind,n){
 if(owned(p,kind)<n)return false
 for(let g=0;n>0;g++){const k=min(n,have(p,kind,g));add(p,kind,g,-k);n-=k}
 return true
}

// What a new level brings, for the banner and the list on each skill's page.
export function unlocks(k){
 const list=[],s=skills[k],put=(at,n)=>list.push([at,n])
 if(s.kind)gates.forEach((at,g)=>{put(at,toolName(k,g));put(at,goods[s.kind][g])})
 if(k==='fish')gates.forEach((at,g)=>put(baitAt(g),'Bait for big '+goods.fish[g].toLowerCase()))
 if(k==='smith')gates.forEach((at,g)=>{put(at,goods.bar[g]);put(toolAt(g),'Temper '+metals[g].toLowerCase()+' tools');put(gearAt(g),'Gear for hero level '+levels[g])})
 if(k==='carve'||k==='sew')gates.forEach((at,g)=>{put(at,(k==='carve'?'Arrow shafts of ':'Straps of ')+goods[k==='carve'?'wood':'hides'][g].toLowerCase());put(gearAt(g),'Gear for hero level '+levels[g])})
 if(k==='cook')gates.forEach((at,g)=>put(at,goods.meal[g]))
 if(k==='brew')gates.forEach((at,g)=>put(at,goods.dose[g]))
 if(['smith','carve','sew'].includes(k))plusAt.forEach((at,i)=>put(at,'Upgrades to +'+(i+1)))
 put(top,'Cape of '+s.n)
 return list.sort((a,b)=>a[0]-b[0])
}
// Returns the levels gained, or 0.
export function train(p,k,xp){
 const c=craft(p),was=levelOf(c.xp[k]);c.xp[k]=min(maxXp,c.xp[k]+xp)
 return levelOf(c.xp[k])-was
}
export const gained=(k,from,to)=>unlocks(k).filter(([at])=>at>from&&at<=to).map(a=>a[1])

// The land that pays this skill best, among those the hero is ready to walk in.
export const bestLand=(p,k)=>gates.findLastIndex((at,i)=>at<=level(p,k)&&levels[i]<=p.level)
// What the next few levels bring, and the very next thing. A gathering skill looks forward to its tool.
export function ahead(p,k,n=3){const m=new Map();for(const [at,t] of unlocks(k))if(at>level(p,k))m.set(at,(m.get(at)||[]).concat(t));return [...m].slice(0,n)}
export const nextUp=(p,k)=>{const l=level(p,k),g=skills[k].kind?gates.findIndex(at=>at>l):-1;return g>0?[gates[g],toolName(k,g)]:unlocks(k).find(([at])=>at>l)||null}

// Tools come with the skill itself: a new one at every grade, from bronze at 1 to dragon at 90. The smith
// can temper the one in hand, which lasts until the next. p.craft.tools holds the best tier tempered.
export const toolName=(k,g)=>metals[g]+' '+skills[k].tool
export const tier=(p,k)=>grade(p,k)
export const tempered=(p,k)=>(craft(p).tools[k]??-1)>=tier(p,k)
// Seconds between two tries. Dragon works half as fast again as bronze.
export const beatOf=(g,keen)=>(2.1-.1*g)*(keen?.92:1)
export const beat=(p,k)=>beatOf(tier(p,k),tempered(p,k))
export const faster=(g,keen)=>round((beatOf(0)/beatOf(g,keen)-1)*100)
// A hunter's knife finds a further hide instead.
export const spare=(g,keen)=>min(1,.12*g+(keen?.15:0))
export const toolGain=(k,g,keen)=>k==='hunt'?round(spare(g,keen)*100)+'% chance of an extra hide':faster(g,keen)?faster(g,keen)+'% faster than bronze':'Your first '+skills[k].tool

// Gathering: one try each beat. A higher level finds more, until almost none fail.
export const grade=(p,k)=>gates.findLastIndex(at=>at<=level(p,k))
export const chance=(p,k,g,way)=>min(.96,.5+.013*(level(p,k)-gates[g])+.02*tier(p,k))*(way==='bait'?.6:1)
// The second way to fish a pool: fewer bites and more experience from each, so a good hour is worth about the same.
export const baitAt=g=>min(95,gates[g]+5)
export const worthOf=(g,way)=>round(base[g]*(way==='bait'?1.75:1))
// How often a find is the last one in a tree, a seam, a bed or a shoal.
const spent={wood:1/12,mine:1/6,herb:1/7,fish:1/40}
export const regrow={wood:26,mine:22,herb:24}
export const perked=(p,k)=>{const c=p.craft?.cape;return !!c&&(c==='all'?mastered(p).length===ids.length:c===k&&level(p,k)>=top)}
export function tryGather(p,k,g,rnd=Math.random,way=''){
 if(level(p,k)<gates[g])return null
 if(rnd()>=chance(p,k,g,way))return {n:0}
 const n=perked(p,k)&&rnd()<.1?2:1,heart=rnd()<1/140
 add(p,skills[k].kind,g,n);if(heart)add(p,'heart',0,1)
 const xp=worthOf(g,way);return {n,heart,xp,up:train(p,k,xp),done:rnd()<spent[k]}
}
// Hides come with the fight. Someone who cannot yet work a land's hides learns from the best they can.
export function skin(p,i,rnd=Math.random){
 const g=min(i,grade(p,'hunt')),n=3+(perked(p,'hunt')?1:0)+(rnd()<spare(tier(p,'hunt'),tempered(p,'hunt'))?1:0);add(p,'hides',g,n)
 return {g,n,xp:base[g]*5,up:train(p,'hunt',base[g]*5)}
}

// Making. A recipe: id, name, level, xp, cost [[kind, grade, n]], and one of out, gold, tool or gear.
const plate=[0,1],woodArm=[2,4,5,6,7]
export const armourSkill=(cls,slot)=>plate.includes(cls)&&slot!=='back'?'smith':'sew'
export const weaponSkill=cls=>woodArm.includes(cls)?'carve':'smith'
export const gearSkill=(cls,slot)=>slot==='weapon'?weaponSkill(cls):armourSkill(cls,slot)
const gearAt=g=>min(95,gates[g]+4),toolAt=g=>min(93,gates[g]+2)
const slots=['weapon','head','shoulders','chest','hands','waist','legs','feet','back']
const bulk={weapon:6,chest:6,legs:5,shoulders:4,head:4,back:4,hands:3,waist:3,feet:3}
const mix=(cls,slot,g,n)=>{
 const s=gearSkill(cls,slot),half=Math.ceil(n/2)
 if(s==='smith')return slot==='weapon'?[['bar',g,n],['wood',g,half]]:[['bar',g,n],['hides',g,half]]
 if(s==='carve')return [['wood',g,n*2],['bar',g,Math.ceil(n/3)]]
 return [4,5,6].includes(cls)?[['herbs',g,n*2],['hides',g,half]]:[['hides',g,n*2],['herbs',g,half]]
}
// Breaking a piece down gives back a share of what one like it is made of, always less than it costs to make.
export function salvage(p,i){
 const g=max(0,levels.findLastIndex(at=>at<=(i.level||1))),share=i.made?.25:[.2,.25,.35,.5][i.rarity]||.2
 return mix(p.cls,i.slot,min(7,g),bulk[i.slot]+floor(g/2)).map(({0:k,1:g,2:n},j)=>[k,g,j?floor(n*share):max(1,round(n*share))]).filter(c=>c[2]>0)
}
// The same goods from several pieces, added together.
export const pooled=lists=>{const sum=new Map();for(const {0:k,1:g,2:n} of lists.flat())sum.set(k+g,[k,g,(sum.get(k+g)?.[2]||0)+n]);return [...sum.values()]}
export const listed=parts=>parts.map(({0:k,1:g,2:n})=>n+' '+goods[k][g].toLowerCase()).join(', ')
const worth={bar:2.4,wood:1.1,ore:1,herbs:1.1,hides:1.6,fish:1.1}
const labour=(cost,g)=>round(base[g]*cost.reduce((n,{0:k,2:m})=>n+worth[k]*m,0))
export function recipes(p,k){
 const list=[],put=r=>list.push({...r,skill:k,id:k+list.length})
 gates.forEach((at,g)=>{
  if(k==='smith'){
   put({n:goods.bar[g],g,level:at,xp:round(base[g]*1.1),cost:[['ore',g,2]],out:['bar',g,1]})
   put({n:metals[g]+' fittings',g,level:at+1,xp:base[g]*5,cost:[['bar',g,3]],gold:14+g*8,say:'Sold to the town smith'})
   for(const s of gathers)put({n:'Temper the '+toolName(s,g).toLowerCase(),g,level:toolAt(g),xp:base[g]*9,cost:[['bar',g,4],['wood',g,2]],tool:s,say:s==='hunt'?'More extra hides':'Works 9% faster'})
  }
  if(k==='carve')put({n:'Arrow shafts of '+goods.wood[g].toLowerCase(),g,level:at,xp:round(base[g]*2.3),cost:[['wood',g,2]],gold:4+g*3,say:'Sold to the town fletcher'})
  if(k==='sew'){
   put({n:'Straps of '+goods.hides[g].toLowerCase(),g,level:at,xp:round(base[g]*3.4),cost:[['hides',g,2]],gold:5+g*3,say:'Sold to the saddler'})
   put({n:goods.herbs[g]+' cloth',g,level:at,xp:round(base[g]*2.3),cost:[['herbs',g,2]],gold:4+g*3,say:'Sold to the weaver'})
  }
  if(k==='cook')put({n:goods.meal[g],g,level:at,xp:round(base[g]*1.3),cost:[['fish',g,1]],out:['meal',g,1],burn:true,say:'You eat one when hurt after a fight'})
  if(k==='brew')put({n:goods.dose[g],g,level:at,xp:round(base[g]*2.5),cost:[['herbs',g,2]],out:['dose',g,1],say:'Potion heals '+round(draught(g)*100)+'% more'})
  for(const slot of slots)if(gearSkill(p.cls,slot)===k){
   const cost=mix(p.cls,slot,g,bulk[slot]+floor(g/2))
   put({n:'',slot,g,level:gearAt(g),hero:levels[g],xp:labour(cost,g)*2,cost,gear:true})
  }
 })
 return list
}
export const canPay=(p,cost)=>cost.every(([k,g,n])=>have(p,k,g)>=n)
export const times=(p,cost)=>min(...cost.map(([k,g,n])=>floor(have(p,k,g)/n)))
export const burns=(p,r)=>r.burn?max(0,.45-.02*(level(p,'cook')-r.level)):0
// Crafted gear matches what the land's beasts drop: rare, or epic when the work turns out a masterpiece.
// At 60 the last grade follows the skill, from item level 85 at 94 to 125 at 99.
export const masterwork=(p,r)=>min(.35,.08+.006*(level(p,r.skill)-r.level))
export function pattern(p,r,rnd=Math.random){
 if(p.level===60&&r.g===7)return {slot:r.slot,rarity:3,level:60,ilvl:min(125,85+8*max(0,level(p,r.skill)-94))}
 const at=min(p.level,levels[r.g+1]-1),fine=rnd()<masterwork(p,r)
 return {slot:r.slot,rarity:fine?3:2,level:at,ilvl:at+(fine?16:10)}
}
export const craftable=(p,r)=>level(p,r.skill)>=r.level&&(!r.hero||p.level>=r.hero)&&canPay(p,r.cost)&&!(r.tool&&(tier(p,r.tool)!==r.g||tempered(p,r.tool)))
// Makes one. The caller turns `gear` into an item. Answers null when it cannot be made.
export function make(p,r,rnd=Math.random){
 if(!craftable(p,r))return null
 if(r.burn&&rnd()<burns(p,r)){for(const [k,g,n] of r.cost)add(p,k,g,-n);return {burnt:true,up:0}}
 const saved=perked(p,r.skill)&&rnd()<.1
 if(!saved)for(const [k,g,n] of r.cost)add(p,k,g,-n)
 if(r.out)add(p,...r.out)
 if(r.gold)p.gold=(p.gold||0)+r.gold
 if(r.tool)craft(p).tools[r.tool]=r.g
 craft(p).made++
 return {saved,up:train(p,r.skill,r.xp),xp:r.xp,gear:r.gear?pattern(p,r,rnd):null}
}

// Upgrades, +1 to +10. Each asks for a level, and for the goods of that level.
export const plusAt=[1,10,20,30,40,50,60,70,80,95]
export const lift=2
// Never past the best find of the hero's level, so the road keeps its length and legendaries stay on top.
export const ceiling=(p,i)=>i.rarity===4?190:p.level<60?p.level+16:165
export function upgrade(p,i){
 const n=(i.plus||0)+1,k=gearSkill(p.cls,i.slot),at=plusAt[n-1]
 if(!at)return {full:'This piece is at +10.'}
 if(i.look||i.relic)return {full:'This piece grows with you and is not upgraded by hand.'}
 const g=gates.findLastIndex(q=>q<=at),cost=mix(p.cls,i.slot,g,2+Math.ceil(n/2))
 if(n>6)cost.push(['heart',0,n-6])
 const capped=i.ilvl+lift>ceiling(p,i)
 return {n,skill:k,level:at,cost,xp:labour(cost.filter(c=>c[0]!=='heart'),g)*2,capped,ready:!capped&&level(p,k)>=at&&canPay(p,cost)}
}
export function improve(p,i){
 const u=upgrade(p,i);if(!u.ready)return null
 for(const [k,g,n] of u.cost)add(p,k,g,-n)
 i.plus=u.n;i.ilvl+=lift
 return {...u,up:train(p,u.skill,u.xp)}
}

// The one thing most worth doing now, for the top of the Skills screen.
export function advice(p){
 const worn=Object.values(p.gear||{}).find(i=>i&&upgrade(p,i).ready)
 if(worn)return {page:'upgrade',k:gearSkill(p.cls,worn.slot),t:'Upgrade your '+worn.name,s:'You have everything it needs'}
 for(const k of ['smith','carve','sew'])for(const r of recipes(p,k).reverse()){
  if(!craftable(p,r))continue
  if(r.gear&&pattern(p,r,()=>1).ilvl>(p.gear?.[r.slot]?.ilvl||0))return {page:k,g:r.g,k,t:'Make a better '+(r.slot==='weapon'?'weapon':r.slot+' piece'),s:'Stronger than what you wear'}
  if(r.tool)return {page:k,g:r.g,k,t:r.n,s:r.say}
 }
 // The gathering skill with the least left before its next tool, in the best land the hero can work.
 const left=k=>xpFor(gates[tier(p,k)+1])-craft(p).xp[k],k=['wood','mine','fish','herb','hunt'].filter(k=>tier(p,k)<7).sort((a,b)=>left(a)-left(b))[0]
 if(!k)return null
 const n=gates[tier(p,k)+1]-level(p,k),i=bestLand(p,k)
 return {page:k,k,t:toolName(k,tier(p,k)+1)+' in '+n+(n>1?' levels':' level'),s:k==='hunt'?'Hunt in '+land[i]:skills[k].verb+' '+goods[skills[k].kind][i].toLowerCase()+' in '+land[i]}
}

// Meals and draughts are used by themselves: a meal when hurt after a fight, a draught with a potion.
export const draught=g=>.06+.02*g
export function drink(p){
 for(let g=7;g>=0;g--)if(have(p,'dose',g)){add(p,'dose',g,-1);return draught(g)}
 return 0
}
export const fed=p=>{const f=p.craft?.fed;return f&&f.until>(p.played||0)?.03+.006*f.g:0}
export function eat(p){
 if(fed(p))return -1
 for(let g=7;g>=0;g--)if(have(p,'meal',g)){add(p,'meal',g,-1);craft(p).fed={until:(p.played||0)+300,g};return g}
 return -1
}

// Two cloaks come from the Long Night and not from a skill. longnight.js says when they are won.
const nightCape=['ember','ash','arena','chase','atlas',...gates.map((_,i)=>'land'+i)]
const landOf=k=>/^land\d$/.test(k)?+k[4]:-1,bookPage=(p,k)=>min(4,count(p.books?.[landOf(k)]))
// Capes. One for each skill at 99, trimmed with gold once two are mastered, and one for all ten.
export const mastered=p=>ids.filter(k=>level(p,k)>=top)
export const capes=p=>{const m=mastered(p);return [...m,...(m.length===ids.length?['all']:[]),...(p.night?.wins?['ember']:[]),...(p.night?.dark?['ash']:[]),...(p.arena?.rank===9?['arena']:[]),...(p.hunt?.cloak?['chase']:[]),...(p.shown>=4?['atlas']:[]),...gates.map((_,i)=>'land'+i).filter(k=>bookPage(p,k))]}
export const capeName=k=>landOf(k)>=0?'Cape of '+land[landOf(k)]:k==='chase'?'The Huntmaster’s Cloak':k==='atlas'?'The Cloak of Everything':k==='arena'?'Cloak of the Grand Champion':k==='ember'?'Cloak of the Long Night':k==='ash'?'Cloak of the Longest Night':k==='all'?'Cape of the Ten Crafts':'Cape of '+skills[k].n
export const capePerk=(k,p)=>landOf(k)>=0?(p?'Page '+bookPage(p,k)+' of 4. ':'')+'One more find in '+land[landOf(k)]+(p?', '+bookPage(p,k)*5+' times in 100':''):k==='chase'?'Bought with points from long hunts':k==='atlas'?'For finding everything there is to find':k==='arena'?'Won from Odrun, in front of everybody':k==='ember'?'Won by lasting twenty-four waves in the dark':k==='ash'?'Won by lasting the whole night on one fire':k==='all'?'All ten cape bonuses at once':k==='hunt'?'One more hide from every beast':skills[k].kind?'One find in ten is doubled':'One piece in ten costs nothing'
export function wornCape(p){
 const k=p.craft?.cape;if(!k)return null
 const m=capes(p);return m.includes(k)?{id:k,trim:landOf(k)>=0?bookPage(p,k)>2:k==='atlas'||mastered(p).length>1&&!nightCape.includes(k),...landOf(k)>=0?{tier:bookPage(p,k)}:null}:null
}
