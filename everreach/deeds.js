// What a named weapon remembers. Each family has three deeds, counted only while the weapon is in hand.
// Every deed done lights the weapon further and keeps it closer to its owner's level.
//   p.deeds2 = {family: [n, n, n]}      p.named = the last family whose three deeds were all done
import {arsenal,families,armName} from './families.js'
import {keepers} from './lore.js'
const {min,max,floor}=Math
const wet=k=>k==='rain'||k==='storm',cold=k=>k==='snow'||k==='blizzard'
// [what to do, how many, which event, and when it counts]. c is what happened: see main.js.
const keeper=i=>['Beat '+keepers[i],1,'kill',c=>c.boss&&c.i===i]
const kills=(n,t,when)=>[t,n,'kill',when]
export const deeds={
 cairnfang:[kills(60,'Defeat 60 enemies in Sunvale or Copperwood',c=>c.i<2),['Break 5 heavy blows before they land',5,'break'],keeper(0)],
 gravetoll:[kills(80,'Defeat 80 enemies at night',c=>c.night),kills(3,'Defeat 3 rare creatures',c=>c.rare),keeper(1)],
 drownedking:[kills(100,'Defeat 100 enemies in rain or snow',c=>wet(c.sky)||cold(c.sky)),['Block 3 heavy blows from a keeper',3,'guard',c=>c.boss],keeper(2)],
 deadstar:[kills(100,'Defeat 100 enemies at night',c=>c.night),['Land 200 critical strikes',200,'crit'],keeper(3)],
 stormshard:[kills(60,'Defeat 60 enemies in a storm',c=>c.sky==='storm'||c.sky==='firestorm'),kills(10,'Defeat 10 elites or rare creatures',c=>c.elite||c.rare),keeper(4)],
 duskwing:[kills(120,'Defeat 120 enemies with a skill',c=>c.skill),['Roll clear of 40 blows',40,'dodge'],keeper(5)],
 furnace:[kills(150,'Defeat 150 enemies in the Ashen Rift',c=>c.i===6),['Break 20 heavy blows before they land',20,'break'],keeper(6)],
 seraph:[kills(20,'Defeat 20 enemies with less than half your health',c=>c.hurt),['Block 10 heavy blows',10,'guard'],keeper(7)],
 lasthour:[['Win 3 Tower climbs',3,'win',c=>c.mode==='Tower'],kills(60,'Defeat 60 enemies in the Tower',c=>c.mode==='Tower'),['Win a Tower climb with an omen on it',1,'win',c=>c.mode==='Tower'&&c.omen]],
 warhorn:[['Win 3 Battlegrounds',3,'win',c=>c.mode==='Battleground'],kills(40,'Defeat 40 rivals in Battlegrounds',c=>c.mode==='Battleground'),kills(25,'Defeat 25 rivals in the Arena or the Battleground',c=>c.mode==='Battleground'||c.mode==='Arena')],
 ashenmaw:[['Win 3 Raids',3,'win',c=>c.mode==='Raid'],['Break 15 heavy blows in Raids',15,'break',c=>c.mode==='Raid'],['Win a Raid with an omen on it',1,'win',c=>c.mode==='Raid'&&c.omen]],
 gravebloom:[['Win 3 Heroics',3,'win',c=>c.mode==='Heroic'],kills(120,'Defeat 120 enemies in Heroics',c=>c.mode==='Heroic'),['Win a Heroic with an omen on it',1,'win',c=>c.mode==='Heroic'&&c.omen]],
 galetyrant:[kills(100,'Defeat 100 enemies in a storm',c=>c.sky==='storm'||c.sky==='firestorm'),['Land 400 critical strikes',400,'crit'],kills(4,'Beat 4 keepers in the open world',c=>c.boss&&!c.mode)],
 eclipse:[kills(200,'Defeat 200 enemies at night',c=>c.night),['Block 20 heavy blows from keepers',20,'guard',c=>c.boss],kills(6,'Beat 6 keepers in the open world',c=>c.boss&&!c.mode)],
 hollowchoir:[['Finish the Hall of Echoes 2 times',2,'win',c=>c.echo],['Shout 15 Words of Dawn',15,'word'],kills(300,'Defeat 300 enemies with a skill',c=>c.skill)]}
export const marks=['A rune lights up','The edge burns','It leaves a trail']
const tally=(p,id)=>{const a=p.deeds2?.[id];return [0,1,2].map(k=>min(deeds[id][k][1],max(0,floor(Number(a?.[k])||0))))}
export const deedList=(p,id)=>tally(p,id).map((n,k)=>({text:deeds[id][k][0],n,of:deeds[id][k][1],done:n>=deeds[id][k][1]}))
export const stageOf=(p,id)=>arsenal[id]?deedList(p,id).filter(d=>d.done).length:0
// Something happened with the weapon in hand. Answers the deed it finished, if it did.
export function deed(p,on,c={}){
 const id=p.gear?.weapon?.arm;if(!arsenal[id])return null
 let won=null
 deeds[id].forEach((d,k)=>{
  if(d[2]!==on||d[3]&&!d[3](c))return
  const a=tally(p,id);if(a[k]>=d[1])return
  a[k]++;(p.deeds2??={})[id]=a;if(a[k]>=d[1])won={id,k,text:d[0],stage:stageOf(p,id)}
 })
 if(won){if(won.stage===3)p.named=id;grow(p)}
 return won
}
// The least a weapon is worth after one, two or three deeds. Three keep pace with the best its owner can find.
export function floorFor(p,stage){return stage<1?0:p.level<60?p.level+[0,7,11,16][stage]:[0,70,78,75+10*(p.maxTier||1)][stage]}
export function grow(p){
 let n=0
 for(const i of [p.gear?.weapon,...p.inventory||[]]){
  if(!i?.arm||!arsenal[i.arm])continue
  const stage=stageOf(p,i.arm);if(!stage)continue
  // Work already put in at the forge still counts, up to the same ceiling.
  const to=min(p.level<60?p.level+16:max(165,i.ilvl),floorFor(p,stage)+2*(i.plus||0))
  if(to>i.ilvl){i.ilvl=to;i.level=max(i.level||1,p.level);n++}
 }
 return n
}
export const bearer=p=>p.named&&arsenal[p.named]&&stageOf(p,p.named)===3?'Bearer of '+armName(p.named,p.cls):''
export function deedsHTML(p,id){
 const list=deedList(p,id),n=list.filter(d=>d.done).length,held=p.gear.weapon?.arm===id
 return '<div class="g-deeds" style="--tone:'+arsenal[id].tint+'"><h5 class="g-title">Deeds<small>'+n+' of 3</small></h5>'+list.map(d=>'<div class="'+(d.done?'done':'')+'"><span>'+d.text+'</span><b>'+(d.done?'Done':d.n+' / '+d.of)+'</b><i style="--n:'+Math.round(100*d.n/d.of)+'%"></i></div>').join('')+
  '<p>'+(held?'Only what you do with this weapon in hand counts.':'Carry the weapon and these start to count.')+' '+(n<3?marks[n]+' after '+(n?'the next one':'the first')+', and each deed keeps the weapon closer to your level.':'It will stay as strong as the best weapon you can find.')+'</p></div>'
}
export function mendDeeds(h){
 if(h.deeds2!=null){const o=h.deeds2&&typeof h.deeds2==='object'&&!Array.isArray(h.deeds2)?h.deeds2:{};h.deeds2={};for(const id of families)if(Array.isArray(o[id]))h.deeds2[id]=[0,1,2].map(k=>min(deeds[id][k][1],max(0,floor(Number(o[id][k])||0))))}
 if(h.named!=null&&!arsenal[h.named])delete h.named
}
