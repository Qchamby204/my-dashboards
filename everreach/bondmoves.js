// The order follows the companion stories. Cooldowns live on the current
// party member, separate from their ordinary attacks and healing.
const actions=[
 ['Roadside Remedy',20,'Heals you for 8% below half health.'],
 ['First Light',16,'Fires a piercing shot at foes above 70% health.'],
 ['Hold Fast',18,'Halves damage to the most wounded companion below 70% health for 3 seconds.'],
 ['Pass the Flask',24,'When you fall below 75%, restores 4% health to you and nearby allies.'],
 ['Last Arrow',18,'Strikes hard when a foe drops below 30% health.'],
 ['On My Honour',18,'Below 70% health, you can count on Oswin to draw your attacker away for 4 seconds.'],
 ['Nine Tracks',18,'Marks a foe for 5 seconds. Your attacks deal 8% more damage.'],
 ['Stonewall',16,'Slams a foe and halves incoming damage to Korrim for 2 seconds.'],
 ['Last Bandage',28,'Restores 15% health to you or the weakest nearby ally below 35%.'],
 ['Forked Thunder',16,'Calls lightning. Deals double damage to slowed or marked foes.'],
 ['Scorched Margin',14,'Fires a burst of flame while a foe prepares a heavy attack.'],
 ['Heel Bite',15,'Slows movement by 30% for 4 seconds. Half as strong against bosses.'],
 ['Borrowed Breath',16,'Drains a foe to heal you for 4% when you fall below 90%.']
]
export const moves=actions.map(([name,cd,text])=>({name,desc:text+' '+cd+' s cooldown.'}))

export function bondMove(index,f,foe,g){
 const {p,st,t}=g
 if(!Number.isInteger(index)||!moves[index]||f.down||f.hp<=0||f.bondAt>t||p.hp<=0)return false
 if(!foe?.active||foe.wait||foe.locked||foe.dead||foe.hp<=0)return false
 const near=a=>g.dist(f,a)<=14
 if(!near(p)||!near(foe))return false
 const group=()=>g.allies().filter(a=>a.hp>0&&!a.down&&near(a))
 const weakest=()=>group().reduce((a,b)=>!a||a.hp/a.max>b.hp/b.max?b:a,null)
 const me=p.hp/st.maxHp
 let hit=0
 switch(index){
  case 0:
   if(me>=.5)return false
   g.heal(st.maxHp*.08)
   break
  case 1:
   if(foe.hp<=foe.max*.7)return false
   hit=.55
   break
  case 2:{
   const a=weakest()
   if(!a||a.hp>=a.max*.7||a.covered>t)return false
   a.covered=t+3
   break
  }
  case 3:
   if(me>=.75)return false
   g.heal(st.maxHp*.04)
   for(const a of group())g.mendAlly(a.max*.04,true,a)
   break
  case 4:
   if(foe.hp>=foe.max*.3)return false
   hit=.85
   break
  case 5:
   if(me>=.7||foe.foe!==p||foe.taunted?.end>t)return false
   g.taunt(foe,f,4,t)
   break
  case 6:
   if(foe.mark?.end>t)return false
   foe.mark={v:.08,end:t+5}
   break
  case 7:
   if(g.dist(f,foe)>3)return false
   f.covered=Math.max(f.covered||0,t+2)
   hit=.4
   break
  case 8:{
   const a=weakest()
   if(a&&a.hp/a.max<Math.min(.35,me))g.mendAlly(a.max*.15,true,a)
   else if(me<.35)g.heal(st.maxHp*.15)
   else return false
   break
  }
  case 9:
   hit=(foe.slow?.end>t||foe.mark?.end>t) ? .68 : .34
   break
  case 10:
   if(!foe.zone)return false
   hit=.8
   break
  case 11:
   if(g.dist(f,foe)>3||foe.slow?.end>t)return false
   foe.slow={v:foe.boss ? .15 : .3,end:t+4}
   break
  case 12:
   if(me>=.9)return false
   hit=.26
   g.heal(st.maxHp*.04)
   break
 }
 // Introduce a new move once per outing, leaving later combat messages clear.
 if(f.bondAt==null)g.notify(f.name+' · '+moves[index].name,1300)
 f.bondAt=t+actions[index][1]
 if(hit)g.hurt(foe,st.power*hit)
 return true
}
