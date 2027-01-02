// Night rifts: when one opens and where, the four insides and how they are laid out, and the twelve stones.
// From level 20 a rift tears open at dusk a short walk from the town of the land the hero is in. It closes at
// dawn, or when somebody has been to the far end of it. One is open at a time.
//   p.rift = {at: land | null, shut: true once tonight's is over, won: [stone ids], runs: how many were finished}
// A stone sits in a piece of gear as item.rift. riftland.js draws the inside, main.js opens and pays.
import {gate,opensAt} from './opens.js'
import {land} from './lore.js'
const {sin,cos,hypot,max,min,PI}=Math
export const riftLevel=gate.rift,riftLimit=3
export const night=h=>h>=18.5||h<5
export const insides=[
 {id:'over',n:l=>l+', upside down',say:'The ground here keeps changing its mind about which way is down.',top:'The way on is a leap',
  lesson:'When the ground shakes, stand where the roots are. Everything else gets thrown.',warn:'The ground is turning over · Stand on a root'},
 {id:'hour',n:l=>l+', stopped at a quarter to',say:'It is the same evening as outside. It has been for a very long time.',top:'The bridges come and go',
  lesson:'A hand goes round like the hand of a clock. Roll through it as it passes. Cross a bridge while it is solid.',warn:'The hand is coming · Roll through it'},
 {id:'mirror',n:l=>l+', seen from below',say:'Somebody is walking under your feet, in step with you.',top:'The way goes down',
  lesson:'Your reflection strikes where you stood a moment ago. Keep moving.',warn:'It saw you stand there · Move'},
 {id:'dark',n:l=>l+', falling',say:'There used to be more of this.',top:'Keep climbing. The dark is climbing too',
  lesson:'The edge of every island falls away in a fight. Stay near the middle, and don’t wait about afterwards.',warn:'The edge is going · Get to the middle'}
]
// Two lands share each inside, and each looks like the land it was torn from.
export const insideOf=i=>[0,1,2,2,1,0,3,3][i]
const seg=(a,r,h)=>[sin(a)*30,cos(a)*30,r,h]
// Islands as [x, z, radius, height], in the order they are crossed. The last one is where the rift is held open.
export const plans=[
 {isles:[[0,0,7.5,0],[10,-20,9,3],[-9,-37,9.5,6],[9,-56,9.5,9.5],[-5,-82,14,14]],nook:[30,-27,5,5,1]},
 {isles:[seg(0,8,0),seg(.98,9,3),seg(1.96,9,6),seg(2.94,9.3,9),[0,0,14,13]],nook:[46,20,5,4.5,1]},
 {isles:[[0,0,7.5,0],[-14,-19,9,-3],[6,-38,9.5,-6],[-10,-59,9.5,-9.5],[8,-85,14,-14]],nook:[27,-30,5,-5,2]},
 {isles:[[0,0,7.5,0],[-17,-15,9.5,4],[-2,-36,10,8],[19,-50,10,12],[6,-79,14.5,17]],nook:[-22,-43,5,9,2]}
]
// What waits on each island past the first: beasts of the land, its second creature, a strong pair.
export const casts=[null,['pack',3],['mixed',3],['guard',2],['keeper',1]]
// A crossing between two. `lost` is how much of each island's edge may fall away: the bridge reaches past it.
export const keyOf=(a,b,lost=[0,0])=>{const d=hypot(b[0]-a[0],b[1]-a[1]);return {d,u:(b[0]-a[0])/d,v:(b[1]-a[1])/d,from:a[2]-lost[0]-.9,to:d-b[2]+lost[1]+.9}}

// --- The stones ------------------------------------------------------------------------------
// Each does one small thing. Three count at once, so nobody has to wear twelve.
export const stones=[
 {id:'moth',n:'Moth stone',c:'#e8d6a0',t:'A kill heals you for 4% of your health.',on:[{on:'kill',do:{heal:.04}}]},
 {id:'ripple',n:'Ripple stone',c:'#7fd0ff',t:'Every eighth attack hits everything around your target for 90% damage.',on:[{on:'attack',every:8,do:{area:[4,.9]}}]},
 {id:'minute',n:'Minute stone',c:'#ffd070',t:'Every fifteen seconds in a fight, your next skill is free.',on:[{on:'second',every:15,do:{free:'next'}}]},
 {id:'needle',n:'Needle stone',c:'#ff8f8f',t:'Foes below 35% health take 5% more damage from you.',m:{exec:.05}},
 {id:'bramble',n:'Bramble stone',c:'#9be06a',t:'Anything that hits you bleeds for 20% damage a second over 4 seconds.',on:[{on:'struck',do:{dot:[.2,4]}}]},
 {id:'tide',n:'Tide stone',c:'#6fe0d0',t:'You heal for 1.5% of the damage you do.',m:{leech:.015}},
 {id:'shelter',n:'Shelter stone',c:'#c9b8ff',t:'Falling below half health grants a 10% shield. Once every 30 seconds.',on:[{on:'low',icd:30,do:{shield:.1}}]},
 {id:'spark',n:'Spark stone',c:'#a0b8ff',t:'A critical strike returns a tenth of your resource. Once every 4 seconds.',on:[{on:'crit',icd:4,do:{charge:.1}}]},
 {id:'hare',n:'Hare stone',c:'#f0c0a0',t:'Raising your guard gives 12% haste for 5 seconds.',on:[{on:'guard',do:{buff:['haste',.12,5]}}]},
 {id:'frost',n:'Frost stone',c:'#d0f4ff',t:'When you are hit, foes within 5 metres slow by 30% for 3 seconds. Once every 10 seconds.',on:[{on:'struck',icd:10,do:{areaSlow:[5,.3,3]}}]},
 {id:'lamp',n:'Lamp stone',c:'#fff0a8',t:'Every fourth skill restores 2% of your health and mends companions for 5%.',on:[{on:'cast',every:4,do:{heal:.02,mend:.05}}]},
 {id:'ember',n:'Ember stone',c:'#ff9a50',t:'Your level 20 skill gives 8% more damage for 6 seconds.',on:[{on:'cast',k:6,do:{buff:['pow',.08,6]}}]}
]
export const stoneOf=id=>stones.find(s=>s.id===id)||null
export const riftOf=p=>p.rift??={at:null,shut:false,won:[],runs:0}
const everything=p=>[...Object.values(p.gear||{}),...(p.inventory||[])].filter(Boolean)
// The first three worn stones, in the order the gear is listed.
export const worn=p=>Object.values(p.gear||{}).filter(i=>i?.rift&&p.rift?.won.includes(i.rift)).map(i=>stoneOf(i.rift)).filter(Boolean)
export const stonePowers=p=>worn(p).slice(0,riftLimit)
// A stone sits in one piece at a time. Selling or breaking that piece leaves the stone with the hero.
export const holder=(p,id)=>everything(p).find(i=>i.rift===id)||null
export function setStone(p,item,id){
 if(!item||id&&(!stoneOf(id)||!p.rift?.won.includes(id)))return false
 for(const i of everything(p))if(id&&i.rift===id)delete i.rift
 if(id)item.rift=id;else delete item.rift
 return true
}
// Three to choose from at the end of a rift, until all twelve are found.
export function offers(p,rnd=Math.random){const left=stones.filter(s=>!riftOf(p).won.includes(s.id)),out=[];while(left.length&&out.length<3)out.push(left.splice(Math.floor(rnd()*left.length),1)[0]);return out}
export const riftGold=p=>10*p.level*(riftOf(p).won.length>=stones.length?2:1)
export function finishRift(p){const r=riftOf(p),gold=riftGold(p);r.runs++;r.at=null;r.shut=true;p.gold+=gold;return {gold,marks:p.level>=60?1:0}}
export function takeStone(p,id){const r=riftOf(p);if(!stoneOf(id)||r.won.includes(id))return false;r.won.push(id);return true}
// Dusk opens one, dawn closes it. Answers what just happened.
export function turnRift(p,hour,i){
 if(p.level<riftLevel&&!p.rift)return null
 const r=riftOf(p)
 if(!night(hour)){r.shut=false;if(r.at==null)return null;r.at=null;return 'close'}
 if(r.at!=null||r.shut||p.level<riftLevel)return null
 r.at=i;return 'open'
}
// A clear place outside the houses. `fits` is the game's own test for open ground.
export function riftSpot(i,centre,fits,road=()=>0){
 const {0:X,1:Z}=centre
 for(const r of [33,37,29,41,45])for(let k=0;k<16;k++){const a=(k*7%16)*PI/8+i,x=X+sin(a)*r,z=Z+cos(a)*r
  if(fits(x,z)&&road(x,z)<.2&&[0,1,2,3,4,5,6,7].every(q=>fits(x+sin(q*PI/4)*3.4,z+cos(q*PI/4)*3.4)))return {x,z}}
 return null
}
export function mendRift(p){
 const r=p.rift;if(r==null)return
 if(typeof r!=='object'||Array.isArray(r))return delete p.rift
 p.rift={at:Number.isInteger(r.at)&&r.at>=0&&r.at<8?r.at:null,shut:!!r.shut,won:[...new Set(Array.isArray(r.won)?r.won.filter(stoneOf):[])],runs:max(0,min(1e6,Math.floor(r.runs)||0))}
}
export function riftCard(p,btn,place){
 if(p.level<riftLevel)return ''
 const r=riftOf(p),n=r.won.length
 return '<div class="tile trail" style="--tone:#b48cff"><b>Night rifts · '+n+' of '+stones.length+' stones</b><p>'+(r.at!=null?'A rift is open in '+land[r.at]+', '+place(r.at)+' of the town. It closes at dawn.':r.shut?'Tonight’s rift is closed. Another opens tomorrow at dusk.':'One opens at dusk near the town of the land you are in.')+'</p>'+(r.at!=null?btn('rift-guide','Lead me there'):'')+(n?'<p>'+(worn(p).length?'In your gear: '+worn(p).map(s=>s.n).join(', ')+'.'+(worn(p).length>riftLimit?' Only the first three count.':''):'None of your stones is in your gear. Open a worn piece under Gear and choose Rift stone.')+'</p>':'')+'</div>'
}
