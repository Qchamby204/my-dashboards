// Relics can be recognised on the hero. Each adds a trophy to the armour piece it replaces.
import {build} from './storyprops.js'
import {wearCape} from './skillcape.js'
const both=f=>[f(-1),f(1)].flat()
const spikes=(n,f)=>Array.from({length:n},(_,i)=>f(i-(n-1)/2,i))
// Only crowns and cloaks carry one. Small shapes pinned to arms, belts and boots looked like
// leftovers on sculpted armour, so those relics show in the bag and in what they do.
const place={head:r=>r.head,back:r=>r.body}
// Nudges that bring a trophy outside the armour: up, forward, and size.
const sit={head:[0,0,1],back:[-.09,-.03,1.15]}
const gold='#ffc65c',ice='#a9ecff',violet='#b48bff'
const trophies={
 antler:()=>both(s=>[['rod','#c77742',s*.17,.34,0,.026,.3,.026,0,0,-s*.7],['rod','#c77742',s*.3,.52,0,.02,.26,.02,0,0,-s*.15],['rod','#e29a5c',s*.37,.42,.03,.016,.18,.016,0,0,-s*1.1],['cone',gold,s*.32,.67,0,.025,.09]]),
 skeld:()=>[...spikes(5,x=>['gem',ice,x*.12,.84-Math.abs(x)*.05,-.2,.035,.16-Math.abs(x)*.02,.03,-.3,0,-x*.25])],
 vesper:()=>[['hoop',gold,0,.29,.27,.085,.085,.25],['gem',violet,0,.29,.27,.05,.05,.02]],
 asterion:()=>[['hoop',gold,0,.37,0,.23,.23,.35,Math.PI/2],...spikes(5,(x,i)=>['gem',i===2?'#ffffff':'#fff0a8',x*.09,.44-Math.abs(x)*.02,.2-Math.abs(x)*.04,.028,.09-Math.abs(x)*.015,.02])],
 longshadow:()=>[...spikes(7,(x,i)=>['gem',i%2?'#21143f':'#110a28',x*.085,.1+Math.abs(x)*.03,-.3-.02*(i%2)+Math.abs(x)*.02,.075,.66-Math.abs(x)*.05,.03,.1,0,x*.07]),...spikes(7,x=>['gem','#a06cff',x*.13,-.5+Math.abs(x)*.075,-.37+Math.abs(x)*.02,.016,.11,.014,.1,0,x*.07]),['gem','#a06cff',0,.68,-.24,.05,.05,.03],...both(s=>[['gem','#21143f',s*.16,.66,-.2,.17,.07,.05,0,0,s*.25]])],
 eighth:()=>[['hoop',gold,0,.72,-.3,.2,.2,.2],...spikes(8,(x,i)=>['gem',i===7?'#ffffff':'#fff0a8',Math.sin(i*.785)*.29,.72+Math.cos(i*.785)*.29,-.3,.02,.075,.015,0,0,-i*.785])],
 wing:()=>both(s=>spikes(4,(x,i)=>['gem',i%2?'#ffffff':ice,s*(.14+i*.075),.74-i*.075,-.25,.03,.17-.02*i,.02,0,0,-s*(.5+i*.22)])),
 muster:()=>[['rod','#7a5230',.16,.86,-.3,.016,.75],['box','#c9362e',.02,1.08,-.3,.27,.22,.015],['gem',gold,.02,1.08,-.29,.05,.07,.02],['cone',gold,.16,1.27,-.3,.03,.09]],
 mornings:()=>[['rod',gold,0,.27,0,.215,.05],...Array.from({length:8},(_,i)=>['gem',i?'#fff0a8':'#ffffff',Math.sin(i*.785)*.21,.35,Math.cos(i*.785)*.21,.03,i%2?.08:.12,.02])]
}
export const worn=gear=>Object.entries(gear).filter(([slot,i])=>i?.relic&&trophies[i.relic]&&place[slot]).map(([slot,i])=>[slot,i.relic])
export function wearRelics(model,gear){
 const rig=model.userData.rig;if(!rig)return
 wearCape(model,gear.back?.skillcape)
 for(const [slot,id] of worn(gear)){
  const node=place[slot](rig);if(!node)continue
  const [up,on,size]=sit[slot],m=build(trophies[id]());m.name='relic';m.position.set(0,up,on);m.scale.setScalar(size);m.castShadow=true;node.add(m)
 }
}
export const shown=Object.keys(trophies)
