// Three bounties run at a time in the region the hero is visiting. They pay on the spot and are replaced,
// so ordinary hunting always leads somewhere. Every third one earns a keeper's cache with a choice of slot.
export const bountyShare={cull:.024,finish:.024,spree:.024,break:.035,champion:.04,gather:.03,parcel:.045,delve:.035}
export const dungeonShare=l=>.045+.06*Math.max(0,Math.min(1,(l-8)/12))+.3/(1+11*(1-Math.exp(-Math.max(0,l-2)/18)))
export const affixes=[
 {n:'Swift',t:'It moves and strikes a third faster.'},
 {n:'Thorned',t:'It returns part of every blow. Mind your health.'},
 {n:'Frenzied',t:'Below 40% health it strikes twice as fast.'},
 {n:'Leeching',t:'It heals from every bite. Block or stun it.'}
]
const herbs=['Dawnwort','Copperleaf','Rimecap','Glassmoss','Sunthistle','Heartroot','Cinderbloom','Prismbell']
const epithets=['Old Hollow','Ninefang','Greymantle','The Quiet One','Splitjaw','Lantern-Eye','Broken Crown','Wintercoat','Mudking','The Widow']
const roll=(a,r)=>a[Math.floor(r()*a.length)]
export const bountyLevel=(p,i,levels)=>Math.min(p.level,levels[i+1]-1)

function draw(p,i,taken,r){
 const l=p.level,kinds=['cull','finish','spree','champion','gather']
 if(l>=5)kinds.push('delve')
 if(l>=20)kinds.push('break')
 if(l>=8&&i>0||l>=16)kinds.push('parcel')
 const type=roll(kinds.filter(k=>!taken.includes(k)),r),small=l<8
 const goal={cull:small?6:14,finish:small?4:9,spree:small?3:7,break:4,champion:1,gather:4,parcel:1,delve:1}[type]
 const b={type,goal,count:0,i}
 if(type==='champion'){b.name=roll(epithets,r);b.affix=Math.floor(r()*4);b.spot=Math.floor(r()*6)}
 if(type==='gather')b.spot=Math.floor(r()*6)
 if(type==='parcel')b.to=i>0?i-1:1
 return b
}
export function bounties(p,i,r=Math.random){
 if(!Array.isArray(p.bounties))p.bounties=[]
 if(!Array.isArray(p.bounties[i]))p.bounties[i]=[]
 const known=b=>b&&bountyShare[b.type]&&b.goal>0&&(b.type!=='champion'||affixes[b.affix])
 if(!p.bounties[i].every(known))p.bounties[i]=p.bounties[i].filter(known)
 const list=p.bounties[i]
 while(list.length<3)list.push(draw(p,i,list.map(b=>b.type),r))
 return list
}
export function bountyText(b,w){
 const {beasts,plural,land,courier,ruins}=w
 switch(b.type){
  case 'cull':return ['Thin the pack','Defeat '+plural(b.i)]
  case 'finish':return ['Show of skill','Land killing blows with your skills']
  case 'spree':return ['Unshaken','Win fights in a row without falling below half health']
  case 'break':return ['Turn the blow','Interrupt enemies before their bar is full']
  case 'champion':return [b.name,'Hunt the '+affixes[b.affix].n.toLowerCase()+' champion. '+affixes[b.affix].t]
  case 'gather':return ['Herbs for the healer','Gather '+herbs[b.i]]
  case 'parcel':return ['Sealed parcel','Carry it to '+courier[b.to]+' in '+land[b.to]]
  case 'delve':return ['Steady nerves','Clear '+ruins[b.i]+' without a potion']
 }
 return ['Bounty','']
}
export const herbName=i=>herbs[i]
// Record something that happened. Returns finished bounties. `i` is where it happened.
export function bountyEvent(p,event,i){
 const done=[],regions=event.type==='parcel'?p.bounties?.keys?.()||[]:[i]
 for(const j of regions){
  const list=p.bounties?.[j];if(!list)continue
  for(const b of [...list]){
   if(b.type!==event.type||b.type==='parcel'&&b.to!==i)continue
   if(event.name&&b.name!==event.name)continue
   if(event.reset){b.count=0;continue}
   if(++b.count>=b.goal){list.splice(list.indexOf(b),1);p.bountyDone=(p.bountyDone||0)+1;done.push({...b,cache:p.bountyDone%3===0})}
  }
 }
 return done
}
