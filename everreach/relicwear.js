// Relics can be recognised on the hero. Each adds a small trophy to the armour piece it replaces.
import {build} from './storyprops.js'
import {wearCape} from './skillcape.js'
const both=f=>[f(-1),f(1)].flat()
const spikes=(n,f)=>Array.from({length:n},(_,i)=>f(i-(n-1)/2,i))
// Where a slot hangs. A pair is drawn once for each limb, with s for its side.
const place={
 head:r=>[[r.head,0]],shoulders:r=>r.limbs.map((l,i)=>[l.arm,i]),hands:r=>r.limbs.map((l,i)=>[l.elbow||l.arm,i]),
 legs:r=>r.limbs.map((l,i)=>[l.leg,i]),feet:r=>r.limbs.map((l,i)=>[l.ankle||l.shin,i]),
 chest:r=>[[r.body,0]],waist:r=>[[r.body,0]],back:r=>[[r.body,0]]
}
// Nudges that bring a trophy outside the armour: outward, up, forward, and size.
const sit={shoulders:[.06,.1,0,1.25],hands:[.03,.18,.05,1.25],legs:[.055,.03,.05,1.2],chest:[0,-.09,.005,1.25],back:[0,-.09,-.03,1.15],feet:[.03,.05,0,1.2],waist:[0,0,.03,1.1],head:[0,0,0,1]}
const gold='#ffc65c',bone='#f0dfba',ember='#ff7a2f',ice='#a9ecff',leaf='#5fae52',violet='#b48bff'
const trophies={
 cairn:s=>[['stone','#7e8797',s*.07,.1,0,.13,.1,.13],['stone','#9aa4b5',s*.13,.18,-.02,.09,.12,.09],['gem',ember,s*.08,.15,.11,.035,.06,.03]],
 cellar:s=>[['gem','#7dffb0',s*.09,.02,-.05,.03,.09,.05,.5],['gem','#7dffb0',s*.09,.06,-.12,.025,.08,.04,.8]],
 antler:()=>both(s=>[['rod','#c77742',s*.2,.42,0,.026,.3,.026,0,0,-s*.7],['rod','#c77742',s*.33,.6,0,.02,.26,.02,0,0,-s*.15],['rod','#e29a5c',s*.4,.5,.03,.016,.18,.016,0,0,-s*1.1],['cone',gold,s*.35,.75,0,.025,.09]]),
 seam:s=>[['gem','#ffa45e',0,-.36,.09,.04,.1,.03],['gem','#d9773c',s*.05,-.3,.08,.03,.08,.03,0,0,.4]],
 skeld:()=>[...spikes(5,x=>['gem',ice,x*.12,.84-Math.abs(x)*.05,-.2,.035,.16-Math.abs(x)*.02,.03,-.3,0,-x*.25])],
 still:()=>[['gem','#e9fbff',0,.5,.27,.06,.1,.035],...both(s=>[['gem',ice,s*.1,.52,.255,.03,.07,.025,0,0,s*.5]])],
 vesper:()=>[['hoop',gold,0,.29,.27,.085,.085,.25],['gem',violet,0,.29,.27,.05,.05,.02]],
 tide:()=>both(s=>[['cone','#5ad2e8',s*.17,.0,.2,.035,.14,.035,Math.PI],['gem','#ffffff',s*.17,.08,.21,.03]]),
 aurum:()=>[['hoop',gold,0,.5,.255,.11,.11,.3],['gem','#fff1a8',0,.5,.265,.05,.05,.03],...both(s=>[['cone',gold,s*.17,.5,.24,.025,.1,.025,0,0,-s*1.57]])],
 coin:()=>[...spikes(5,x=>['rod',gold,x*.1,.03-Math.abs(x)*.008,.225-Math.abs(x)*.015,.04,.018,.04,Math.PI/2])],
 thorn:s=>[...spikes(4,(x,i)=>['cone',i%2?'#8a4a3a':leaf,s*(.09+.03*i),.14,x*.07,.025,.17,.025,x*.3,0,-s*.5]),['stone','#d6577a',s*.08,.13,.11,.04]],
 briar:s=>[...spikes(3,(x,i)=>['cone',leaf,s*.1,-.2-i*.09,.03,.02,.12,.02,0,0,-s*1.1])],
 bellows:s=>[['rod','#4b4350',0,-.27,0,.1,.09,.1],['cone',ember,0,-.36,.09,.035,.09,.035,Math.PI/2],['cone','#ffd35a',0,-.36,.1,.018,.07,.018,Math.PI/2]],
 forge:s=>[['box','#4b4350',0,-.42,.1,.15,.12,.05],['box',ember,0,-.42,.13,.09,.03,.02],['box',ember,0,-.38,.13,.06,.02,.02]],
 asterion:()=>[['hoop',gold,0,.47,0,.23,.23,.35,Math.PI/2],...spikes(5,(x,i)=>['gem',i===2?'#ffffff':'#fff0a8',x*.09,.54-Math.abs(x)*.02,.2-Math.abs(x)*.04,.028,.09-Math.abs(x)*.015,.02])],
 longshadow:()=>[...spikes(7,(x,i)=>['gem',i%2?'#21143f':'#110a28',x*.085,.1+Math.abs(x)*.03,-.3-.02*(i%2)+Math.abs(x)*.02,.075,.66-Math.abs(x)*.05,.03,.1,0,x*.07]),...spikes(7,x=>['gem','#a06cff',x*.13,-.5+Math.abs(x)*.075,-.37+Math.abs(x)*.02,.016,.11,.014,.1,0,x*.07]),['gem','#a06cff',0,.68,-.24,.05,.05,.03],...both(s=>[['gem','#21143f',s*.16,.66,-.2,.17,.07,.05,0,0,s*.25]])],
 eighth:()=>[['hoop',gold,0,.72,-.3,.2,.2,.2],...spikes(8,(x,i)=>['gem',i===7?'#ffffff':'#fff0a8',Math.sin(i*.785)*.29,.72+Math.cos(i*.785)*.29,-.3,.02,.075,.015,0,0,-i*.785])],
 pale:s=>[['cone','#ffffff',s*.09,.05,-.06,.03,.16,.05,-.7,0,-s*.3],['cone','#dbe6ff',s*.09,.0,-.09,.025,.13,.04,-1.1,0,-s*.3]],
 tusk:()=>both(s=>[['cone',bone,s*.13,.03,.24,.03,.17,.03,.3,0,s*.7],['stone','#b5392f',s*.07,.02,.22,.035]]),
 wing:()=>both(s=>spikes(4,(x,i)=>['gem',i%2?'#ffffff':ice,s*(.14+i*.075),.74-i*.075,-.25,.03,.17-.02*i,.02,0,0,-s*(.5+i*.22)])),
 hollow:s=>[['hoop',violet,0,-.33,0,.12,.12,.25,Math.PI/2],['gem','#efe2ff',0,-.33,.12,.03,.05,.02]],
 sable:s=>[['stone','#3a3240',s*.09,-.14,.0,.07,.05,.09],['stone','#3a3240',s*.08,-.2,.02,.06,.05,.08],['gem',gold,s*.1,-.16,.08,.02]],
 crest:s=>[...spikes(4,(x,i)=>['gem',i%2?'#7fc4ff':'#2f73d9',s*.09,.2+.02*i,x*.06,.022,.16,.035,x*.5,0,-s*.35])],
 jaw:()=>both(s=>spikes(3,(x,i)=>['cone',i===1?bone:'#ff9d5c',s*(.06+i*.055),.6-i*.03,.24,.022,.1,.022,Math.PI-.3,0,-s*.2])),
 glass:s=>[...spikes(3,(x,i)=>['gem',i%2?'#c9f7e8':'#54d6b4',x*.05,.03,.17-Math.abs(x)*.02,.025,.08,.03,.9])],
 choir:()=>[['hoop','#fff0c0',0,.52,.25,.075,.075,.2],['rod','#fff0c0',0,.42,.25,.014,.2,.014],...both(s=>[['gem','#ffd6e6',s*.12,.55,.25,.025,.07,.02,0,0,s*.9]])],
 oath:s=>[['box','#dfe6f2',0,-.26,.09,.13,.15,.04],['box',gold,0,-.26,.115,.03,.12,.02],['box',gold,0,-.24,.115,.09,.03,.02]],
 lantern:s=>[['box','#6b4a2a',s*.11,.06,.03,.05,.09,.05],['gem','#ffe28a',s*.11,.06,.06,.022,.04,.022],['cone',gold,s*.11,.13,.03,.04,.04]],
 muster:()=>[['rod','#7a5230',.16,.86,-.3,.016,.75],['box','#c9362e',.02,1.08,-.3,.27,.22,.015],['gem',gold,.02,1.08,-.29,.05,.07,.02],['cone',gold,.16,1.27,-.3,.03,.09]],
 vow:()=>[['hoop','#dfe6f2',-.05,.0,.235,.055,.055,.35],['hoop',gold,.05,.0,.235,.055,.055,.35]],
 mornings:()=>[['rod',gold,0,.36,0,.215,.05],...Array.from({length:8},(_,i)=>['gem',i?'#fff0a8':'#ffffff',Math.sin(i*.785)*.21,.44,Math.cos(i*.785)*.21,.03,i%2?.08:.12,.02])]
}
export const worn=gear=>Object.entries(gear).filter(([slot,i])=>i?.relic&&trophies[i.relic]&&place[slot]).map(([slot,i])=>[slot,i.relic])
export function wearRelics(model,gear){
 const rig=model.userData.rig;if(!rig)return
 wearCape(model,gear.back?.skillcape)
 for(const [slot,id] of worn(gear))for(const [node,side] of place[slot](rig)){
  if(!node)continue
  const s=side?1:-1,[out,up,on,size]=sit[slot],m=build(trophies[id](s));m.name='relic';m.position.set(out*s,up,on);m.scale.setScalar(size);m.castShadow=true;node.add(m)
 }
}
export const shown=Object.keys(trophies)
