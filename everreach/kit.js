// Combat rules for every class. classes.js supplies the data. main.js supplies the world.
import {kits,art,slotLevel,techLevel,rowNeed,rowOf,rivals,ranksOf} from './classes.js'
import {blockFor} from './castbar.js'

export {slotLevel,techLevel}
export const kitOf=p=>kits[p.cls][p.spec||0]
export const earned=p=>Math.floor(p.level/2)
export const spentPoints=p=>(p.talents||[]).reduce((a,b)=>a+b,0)
export const potion={n:'Potion',heal:.42,cd:28,self:1}

// Talents were rebuilt once. Older heroes get every point back to spend again.
export function upgradeTalents(p){
 if(p.talentBook===2&&p.talents?.length===13)return false
 const had=spentPoints(p)
 p.talents=Array(13).fill(0);p.talentBook=2
 return had>0
}
export function talentState(p,i){
 const used=spentPoints(p),row=rowOf[i],rank=p.talents[i]||0,max=ranksOf[i]
 const rival=rivals.find(r=>r.includes(i))?.find(j=>j!==i)
 const need=Math.max(0,rowNeed[row]-used)
 return {rank,max,row,need,rival:rival!=null&&p.talents[rival]>0,open:!need&&!(rival!=null&&p.talents[rival]>0)&&rank<max&&earned(p)>used}
}
export const talentText=(text,rank)=>text.replace(/\{([\d.]+)\}/g,(_,n)=>+(n*Math.max(1,rank)).toFixed(2))

// Everything a hero carries into a fight: numbers in m, reactions in rules.
export function gather(p,extra=[]){
 const kit=kitOf(p),m={},rules=[]
 // Talent rules are built afresh each time. A steady id keeps their timers, counts and wounds from stacking.
 const add=(fx,id)=>{
  if(!fx)return
  // Two ways to survive a fatal blow share one timer, so the better one counts.
  for(const k in fx.m)m[k]=k==='cheat'?Math.max(m[k]||0,fx.m[k]):(m[k]||0)+fx.m[k]
  if(fx.on)fx.on.forEach((r,j)=>rules.push(id?{...r,id:id+j}:r))
 }
 add(kit.base)
 kit.tech.forEach((t,i)=>{if(p.level>=techLevel[i])add(t[2])})
 if(p.talents?.length===13)kit.talents.forEach((t,i)=>{if(p.talents[i])add(t[3](Math.min(p.talents[i],ranksOf[i])),'talent'+i+'/')})
 extra.forEach(fx=>add(fx))
 return {kit,m,rules}
}
export const skillOf=(kit,k)=>k===4?potion:k?kit.s[k]:{n:'Attack',hit:1,cd:0}
const pct=v=>Math.round(v*100)+'%'
// Build the figures from the same data the fight uses, so the text cannot drift.
export function describe(p,k,m={}){
 const kit=kitOf(p),s=skillOf(kit,k),r=kit.res,a=[],each=r.pips?r.name:'20 '+r.name
 if(k===0)return 'Attacks the nearest foe and repeats.'
 if(k===4)return 'Restores 42% of your health.'
 if(s.hit)a.push(pct(s.hit)+' damage'+(s.per?' and '+pct(s.per)+' more per '+each:''))
 if(s.lash)a.push(pct(s.lash)+' damage to your target')
 if(s.pet)a.push(pct(s.pet)+' damage by your companion')
 if(s.area)a.push(pct(s.area[1])+' to foes within '+s.area[0]+' m')
 if(s.dot)a.push(pct(s.dot[0])+' a second for '+s.dot[1]+' s')
 if(s.dotPer)a.push(pct(s.dotPer[0])+' a second for '+s.dotPer[1]+' s per '+each)
 if(s.field)a.push('circle for '+(s.field[2]+(m.fieldT||0))+' s: '+pct(s.field[1])+' damage'+(s.field[3]?' and '+ +(s.field[3]*100).toFixed(1)+'% healing':'')+' a second')
 if(s.storm)a.push('lightning strikes a foe for '+pct(s.storm[0])+' each second for '+s.storm[1]+' s')
 if(s.summon)a.push((s.summon[1]+(m.summon||0))+' allies for '+s.summon[2]+' s')
 if(s.guard)a.push('take 75% less damage for '+(s.guard+(k===3?m.guardT||0:0))+' s')
 if(s.shield)a.push('shield for '+pct(s.shield)+' of health')
 if(s.shieldPer)a.push('shield for '+ +(s.shieldPer*100).toFixed(1)+'% of health per '+each)
 if(s.heal)a.push('heal '+pct(s.heal))
 if(s.hot)a.push('heal '+pct(s.hot[0])+' a second for '+s.hot[1]+' s')
 for(const [stat,v,sec] of s.buff||[])a.push('+'+pct(v)+' '+({pow:'damage',haste:'haste',crit:'critical chance',leech:'life drain',def:'resistance'}[stat])+' for '+(sec+(k===7?m.buffT7||0:0))+' s')
 if(s.stun)a.push('stuns '+s.stun+' s')
 if(s.fear)a.push('scatters foes for '+s.fear+' s')
 if(s.slow)a.push('slows '+pct(s.slow[0])+' for '+s.slow[1]+' s')
 if(s.mark)a.push('target takes '+pct(s.mark[0])+' more damage for '+s.mark[1]+' s')
 if(s.leap)a.push('closes the gap')
 if(s.stop)a.push('interrupts an attack while its bar fills')
 const text=a.join(', ')
 return text.charAt(0).toUpperCase()+text.slice(1)+'.'
}
export function priceText(p,k,m={}){
 const kit=kitOf(p),s=skillOf(kit,k),n=kit.res.name,a=[]
 if(s.cost)a.push(s.all?'All '+n+' (at least '+s.cost+')':s.cost+' '+n)
 if(s.gain)a.push('+'+s.gain+' '+n)
 if(s.cd)a.push(+Math.max(1,s.cd+(m['cd'+k]||0)).toFixed(1)+' s')
 return a.join(' · ')
}

const foe_=c=>c.foe&&!c.foe.wait
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
/*
 host fields
  p, st, t, cooldown, guard        live values
  foes()                           enemies that can be hit
  hurt(foe,amount,look)            apply damage. look: {crit,skill,dot,proc}
  heal(amount,show), say(text), glow(kind,where,radius)
  breakHeavy(foe)                  cancel a telegraphed attack, true when one was cancelled
  summon(name,count,seconds), pets(), petStrike(pet,foe,amount), mend(share)
  mark(field)                      create and return a visible circle with remove()
*/
// A resource that fades between fights stops here, so the next fight never starts from nothing.
export const resting=.4
export class Fight{
 constructor(host){this.host=host;this.fields=[];this.m={};this.rules=[];this.reset()}
 reset(){
  this.clear();this.kit=null
  this.res=0;this.buffs=[];this.shield=0;this.shieldEnd=0;this.hots=[];this.fields=[];this.free={};this.boost={}
  this.cool=new Map();this.count=new Map();this.sevenEnd=0;this.guardAt=-9;this.second=0;this.storm=null;this.filled=false;this.depth=0;this.cheatAt=-1e9
 }
 clear(){for(const f of this.fields)f.mesh?.remove();this.fields=[]}
 load(extra=[]){
  const {kit,m,rules}=gather(this.host.p,extra),fresh=this.kit!==kit
  Object.assign(this,{kit,m,rules})
  // Another specialization starts clean. Recharges stay.
  if(fresh){this.clear();this.res=kit.res.start??kit.res.max*resting;this.buffs=[];this.hots=[];this.free={};this.boost={};this.filled=false;this.shield=0;this.sevenEnd=0;this.storm=null;this.cool.clear();this.count.clear()}
  this.res=Math.min(this.res,kit.res.max)
 }
 get max(){return this.kit.res.max}
 get full(){return this.res>=this.max-.01}
 v(k){return this.m[k]||0}
 buff(stat){let n=0;const t=this.host.t;for(const b of this.buffs)if(b.stat===stat&&b.end>t)n+=b.v;return n}
 get haste(){return Math.min(.65,this.host.st.haste+this.buff('haste'))}
 skill(k){return skillOf(this.kit,k)}
 cd(k){const s=this.skill(k);return Math.max(1,s.cd+this.v('cd'+k))*(k===4?1:1-this.haste)}
 isFree(k){return !!(this.free[k]||this.free.next&&this.skill(k).cost)}
 cost(k){return this.isFree(k)?0:this.skill(k).cost||0}
 canPay(k){return this.res+.001>=this.cost(k)}
 ready(k){return this.host.p.level>=slotLevel[k]&&this.host.cooldown[k]<=this.host.t&&this.canPay(k)}
 // True while the target is in the state this skill punishes, so its button can light up.
 ripe(k,e=this.host.target){
  const s=this.skill(k)
  return !!e&&!e.wait&&!!(s.dotHit&&this.dotted(e)||s.cold&&this.slowed(e)||s.exec&&e.hp/e.max<.35)
 }
 gain(n){this.res=Math.max(0,Math.min(this.max,this.res+n))}

 dotted(e){const t=this.host.t;return !!e?.dots?.some(d=>d.end>t)}
 slowed(e){return e?.slow?.end>this.host.t||e?.afraid>this.host.t}
 test(cond,c){
  const h=this.host
  switch(cond){
   case undefined:return true
   case 'guard':return h.guard>h.t
   case 'shield':return this.shield>0
   case 'field':return this.fields.length>0
   case 'seven':return this.sevenEnd>h.t
   case 'dot':return c.dotted??this.dotted(c.foe)
   case 'full':return c.full??this.full
   case 'fullspend':return !!c.fullspend
   case 'self':return !!this.skill(c.k)?.self
   case 'dying':return !!foe_(c)&&c.foe.hp/c.foe.max<.2
   case 'low':return h.p.hp<h.st.maxHp/2
  }
  return false
 }
 fire(on,c={}){
  if(this.depth>2)return
  this.depth++
  for(const r of this.rules){
   const id=r.id??r
   if(r.on!==on)continue
   if(r.k!=null&&!(Array.isArray(r.k)?r.k.includes(c.k):r.k===c.k))continue
   if(!this.test(r.if,c))continue
   if(r.icd&&this.cool.get(id)>this.host.t)continue
   if(r.every){const n=(this.count.get(id)||0)+1;this.count.set(id,n%r.every);if(n<r.every)continue}
   if(r.chance&&Math.random()>=r.chance)continue
   if(r.icd)this.cool.set(id,this.host.t+r.icd)
   this.act(r.do,c,id)
  }
  this.depth--
 }
 act(d,c,key){
  const h=this.host,foe=c.foe&&!c.foe.wait?c.foe:null,at=c.foe
  if(d.gain)this.gain(d.gain)
  if(d.charge)this.gain(d.charge*this.max)
  if(d.heal)this.heal(d.heal)
  if(d.mend)h.mend?.(d.mend)
  if(d.shield)this.guardWith(d.shield)
  if(d.hot)this.hots.push({v:d.hot[0],end:h.t+d.hot[1]})
  if(d.reset)for(const k of [].concat(d.reset))h.cooldown[k]=Math.min(h.cooldown[k],h.t)
  if(d.cut)h.cooldown[d.cut[0]]-=d.cut[1]
  if(d.cutSpent)h.cooldown[d.cutSpent[0]]-=d.cutSpent[1]*(c.spent||0)
  if(d.free)this.free[d.free]=true
  if(d.boost)this.boost[d.boost[0]]=Math.max(this.boost[d.boost[0]]||0,d.boost[1])
  if(d.fill)this.filled=true
  if(d.buff)this.addBuff(key,...d.buff)
  if(d.extend&&this.sevenEnd>h.t){this.sevenEnd+=d.extend;for(const b of this.buffs)if(b.key===7)b.end+=d.extend}
  if(d.say)h.say(d.say)
  if(d.field){const p=foe||at||h.p;this.openField(d.field,d.field[4]==='self'?h.p:p)}
  if(foe){
   if(d.dot)this.addDot(foe,key,...d.dot)
   if(d.slow)this.slow(foe,...d.slow)
   if(d.mark)this.mark(foe,...d.mark)
   if(d.stun)this.stun(foe,d.stun)
   if(d.hit)this.deal(foe,d.hit,{k:c.k,proc:true})
  }
  const near=(centre,r,skip)=>centre?h.foes().filter(e=>e!==skip&&gap(e,centre)<=r):[]
  if(d.area)for(const e of near(at||h.p,d.area[0]))this.deal(e,d.area[1],{proc:true})
  if(d.burst)for(const e of near(h.p,d.burst[0])){h.glow('hit',e);this.deal(e,d.burst[1],{proc:true})}
  if(d.areaSlow)for(const e of near(h.p,d.areaSlow[0]))this.slow(e,d.areaSlow[1],d.areaSlow[2])
  if(d.areaDot)for(const e of near(at,d.areaDot[0],at))this.addDot(e,key,d.areaDot[1],d.areaDot[2])
  if(d.areaStun)for(const e of near(at,d.areaStun[0],at))this.stun(e,d.areaStun[1])
  if(d.chainDot){const e=near(at,d.chainDot[0],at).sort((a,b)=>Number(this.dotted(a))-Number(this.dotted(b))||gap(a,at)-gap(b,at))[0];if(e)this.addDot(e,key,d.chainDot[1],d.chainDot[2])}
 }
 addBuff(key,stat,v,s){
  const end=this.host.t+s,old=this.buffs.find(b=>b.key===key&&b.stat===stat)
  if(old){old.end=Math.max(old.end,end);old.v=v}else this.buffs.push({key,stat,v,end,len:s})
 }
 addDot(e,key,m,s,fresh){
  const t=this.host.t,end=t+s+this.v('dotT'),dots=e.dots??=[],old=dots.find(d=>d.key===key)
  if(old){old.end=Math.max(old.end,end);old.m=fresh?m:Math.max(m,old.m)}
  else dots.push({key,m,end,next:t+1})
 }
 slow(e,v,s){v=e.boss||e.grand?v*.5:v;if(!(e.slow?.end>this.host.t)||e.slow.v<=v)e.slow={v,end:this.host.t+s}}
 mark(e,v,s){const t=this.host.t;if(!(e.mark?.end>t)||e.mark.v<=v)e.mark={v,end:t+s}}
 // Bosses shrug off most of a stun. Any foe resists a second one that follows too closely.
 stun(e,s){
  const t=this.host.t
  if(e.stunSafe>t)return
  const len=s*(e.boss||e.grand?.4:e.elite?.65:1)
  e.afraid=Math.max(e.afraid||0,t+len);e.stunSafe=t+len+(e.boss||e.grand?7:3)
  this.fire('stun',{foe:e})
 }
 heal(share,show=true){
  const {p,st}=this.host,n=share*st.maxHp*(1+this.v('heal')),over=p.hp+n-st.maxHp
  this.host.heal(n,show)
  if(over>0&&this.v('over'))this.guardWith(Math.min(.2,over/st.maxHp),true)
 }
 guardWith(share,quiet){
  const {st,t}=this.host,n=share*st.maxHp*(1+this.v('shield'))
  this.shield=Math.min(st.maxHp*.6,(this.shieldEnd>t?this.shield:0)+n);this.shieldEnd=t+10
  if(!quiet)this.host.glow('shield')
 }
 openField({0:r,1:m,2:s,3:heal=0,4:at},where){
  const {p,t}=this.host,o=where||p,f={x:o.x,z:o.z,r,m,heal,end:t+s,next:t+.5}
  f.mesh=this.host.mark(f)
  this.fields.push(f)
  if(this.fields.length>4)this.fields.shift().mesh?.remove()
 }

 // What the moment adds to any damage from the hero: [added share, multiplier].
 edge(e,k,held=this.res){
  const h=this.host,{p,st,t}=h,q=e.hp/e.max,stunned=e.afraid>t
  let up=this.buff('pow'),by=1
  if(this.v('resPow'))up+=this.v('resPow')*held/this.max
  if(h.guard>t)up+=this.v('guardPow')
  if(this.shield>0)up+=this.v('shieldPow')
  if(p.hp<st.maxHp/2)up+=this.v('hurtPow')
  if(q<.35)by*=1+this.v('exec')
  if(stunned)by*=1+this.v('stunPow')
  if(stunned||e.slow?.end>t)by*=1+this.v('slowPow')
  if(this.v('far')&&gap(p,e)>9)by*=1+this.v('far')
  if(e.mark?.end>t)by*=1+e.mark.v
  return [up,by]
 }
 // Damage from the hero. proc hits never start new reactions.
 deal(e,mul,o={}){
  const h=this.host,{p,st,t}=h
  if(!e||e.wait||e.locked)return 0
  const {k,proc}=o,s=o.s||{},dotted=this.dotted(e),stunned=e.afraid>t,q=e.hp/e.max
  const [up,edge]=this.edge(e,k,o.held)
  let by=(1+up+(k!=null?this.v('d'+k):0)+(o.boost||0))*edge
  if(q<.35)by*=1+(s.exec||0)+(k!=null?this.v('exec'+k):0)
  if(q>.8&&s.open)by*=1+s.open
  if(stunned||e.slow?.end>t)by*=1+(s.cold||0)
  if(dotted&&s.dotHit)by*=1+s.dotHit
  const chance=st.crit+this.buff('crit')+(k!=null?this.v('crit'+k):0)+(this.full||o.full?this.v('fullCrit'):0)
  const crit=Math.random()<Math.min(.85,chance)
  const n=Math.max(1,Math.round(st.power*mul*by*(crit?1.85+this.v('critx'):1)*(.92+Math.random()*.16)))
  let leech=this.v('leech')+this.buff('leech')+(dotted?this.v('dotLeech'):0)
  if(p.hp<st.maxHp/2)leech*=1+this.v('hurtLeech')
  if(leech)h.heal(Math.min(n*leech,st.maxHp*.06),false)
  const c={k,foe:e,dotted,full:o.full,fullspend:o.fullspend,spent:o.spent}
  h.hurt(e,n,{crit,skill:k>0,proc})
  if(!proc){
   if(k===0){this.gain((this.kit.res.attack||0)+this.v('attack'));this.fire('attack',c)}
   else if(k>0)this.fire('hit',c)
   if(crit){this.gain((this.kit.res.crit||0)+this.v('gcrit'));this.fire('crit',c)}
  }
  return n
 }
 // commit() pays at once. If the blow is then given up, everything it granted goes back too.
 // Returns the committed blow and a function that takes it back.
 tryCommit(k,foe){
  const h=this.host,{p}=h,copy=list=>list.map(b=>({...b})),was={res:this.res,filled:this.filled,free:{...this.free},boost:{...this.boost},sevenEnd:this.sevenEnd,storm:this.storm},
   hp=p.hp,shield=this.shield,cd=[...h.cooldown],buffs=copy(this.buffs),hots=copy(this.hots),fields=[...this.fields],count=new Map(this.count),cool=new Map(this.cool),mates=(h.friends?.()||[]).map(f=>[f,f.hp])
  const c=this.commit(k,foe),healed=Math.max(0,p.hp-hp),shielded=Math.max(0,this.shield-shield),moved=h.cooldown.map((v,i)=>v-cd[i]),mended=mates.map(([f,n])=>[f,Math.max(0,f.hp-n)])
  return [c,()=>{
   Object.assign(this,was,{buffs,hots,count,cool,shield:Math.max(0,this.shield-shielded)})
   p.hp=Math.max(1,p.hp-healed);moved.forEach((v,i)=>{h.cooldown[i]-=v});for(const [f,n] of mended)if(!f.down)f.hp=Math.max(1,f.hp-n)
   for(const f of this.fields)if(!fields.includes(f))f.mesh?.remove()
   this.fields=this.fields.filter(f=>fields.includes(f))
  }]
 }
 // Pay for a skill, start its recharge and return what the blow needs when it lands.
 commit(k,foe){
  const h=this.host,s=this.skill(k),kr=this.kit.res,held=this.res,full=this.full,free=this.isFree(k)
  let spent=0
  if(s.all){spent=Math.max(held,s.cost||0);if(!free)this.res=0;if(this.filled&&k===5){spent=this.max;this.filled=false}}
  else if(s.cost){spent=s.cost;if(!free)this.gain(-s.cost)}
  if(this.free[k])delete this.free[k];else if(free)delete this.free.next
  const boost=this.boost[k]||0;delete this.boost[k]
  if(s.gain)this.gain(s.gain)
  if(spent&&this.v('spendHeal'))this.heal(this.v('spendHeal')*spent)
  h.cooldown[k]=h.t+this.cd(k)
  const units=spent/(kr.pips?1:20),c={k,foe,s,spent,units,boost,held,full,fullspend:!!s.all&&spent>=this.max-.01,dotted:this.dotted(foe)}
  if(k===7){
   const len=Math.max(s.guard||0,s.field?s.field[2]+this.v('fieldT'):0,s.summon?.[2]||0,s.storm?.[1]||0,...(s.buff||[]).map(b=>b[2]+this.v('buffT7')))
   this.sevenEnd=h.t+len
  }
  if(k===3)this.fire('guard',c)
  this.fire('cast',c)
  if(s.shieldPer)this.guardWith(s.shieldPer*units)
  if(s.shield)this.guardWith(s.shield)
  if(s.heal&&k!==4)this.heal((s.heal+(k===3?this.v('guardHeal'):0))*(1+boost))
  if(s.hot)this.hots.push({v:s.hot[0]*(1+boost),end:h.t+s.hot[1]})
  if(s.mend)h.mend(s.mend*(1+boost))
  for(const [stat,v,len] of s.buff||[])this.addBuff(k,stat,v,len+(k===7?this.v('buffT7'):0))
  if(s.guard){h.raise(s.guard+(k===3?this.v('guardT'):0));if(k===3)this.guardAt=h.t}
  if(s.fear)for(const e of h.foes())if(gap(e,h.p)<12)this.stun(e,s.fear)
  if(s.summon)h.summon(s.summon[0],s.summon[1]+this.v('summon'),s.summon[2])
  if(s.storm)this.storm={m:s.storm[0],end:h.t+s.storm[1],next:h.t+1}
  if(s.field&&s.field[4]!=='foe')this.openField([s.field[0],s.field[1],s.field[2]+this.v('fieldT'),s.field[3]],h.p)
  if(s.lash&&gap(h.p,foe||h.p)<16&&h.foes().includes(foe)){h.glow('hit',foe);this.deal(foe,s.lash,{k,boost,held,full})}
  return c
 }
 // End an attack that is being prepared. This happens with the press, before the blow itself arrives.
 halt(c,foe){
  const {k,s}=c,h=this.host;if(!s.stop)return false
  c.halted=true;let broke=false
  for(const e of s.stopAll?[foe,...h.foes().filter(e=>e!==foe&&gap(e,foe)<s.area[0])]:[foe])if(h.breakHeavy(e)){broke=true;this.gain(this.max*.2);this.fire('break',{k,foe:e})}
  return broke
 }
 // The blow reaches its target.
 land(c,foe){
  const {k,s,units,boost,held,full,fullspend,spent}=c,h=this.host
  const others=h.foes().filter(e=>e!==foe),spot={x:foe.x,z:foe.z}
  const o={k,s,boost,held,full,fullspend,spent}
  if(s.stop&&!c.halted)this.halt(c,foe)
  const base=(s.hit||0)+(s.per||0)*units
  if(s.pet){
   const pet=h.pets()[0],n=h.st.power*s.pet*(1+boost+this.v('pet')+this.v('d'+k)+this.buff('pet')+(this.dotted(foe)?this.v('petBleed'):0))
   if(pet)h.petStrike(pet,foe,n);else this.deal(foe,s.pet*.8,{k,s,proc:true})
  }
  if(base)this.deal(foe,base,o)
  if(!foe.wait){
   if(s.dot)this.addDot(foe,k,...s.dot)
   if(s.dotPer)this.addDot(foe,k,s.dotPer[0]*units*(1+this.v('d'+k)+boost),s.dotPer[1],true)
   if(s.slow)this.slow(foe,...s.slow)
   if(s.mark)this.mark(foe,...s.mark)
   if(s.stun)this.stun(foe,s.stun)
  }
  let area=s.area
  if(!area&&this.v('area'+k))area=[k===1?3.8:5,k===1?this.v('area1'):base*this.v('area'+k)]
  if(area)for(const e of others){
   if(e.wait||gap(e,spot)>area[0])continue
   h.glow('hit',e)
   this.deal(e,area[1],{...o,s:{}})
   if(!e.wait){if(s.stun)this.stun(e,s.stun);if(s.slow)this.slow(e,...s.slow)}
  }
  if(this.v('chain'+k)){
   const e=others.filter(e=>!e.wait&&gap(e,spot)<8).sort((a,b)=>gap(a,spot)-gap(b,spot))[0]
   if(e){h.glow('hit',e);this.deal(e,this.v('chain'+k),{k,proc:true})}
  }
  if(s.field?.[4]==='foe')this.openField([s.field[0],s.field[1],s.field[2]+this.v('fieldT'),s.field[3]],spot)
 }
 // An enemy's blow. Returns the damage that reaches the hero. heavy: a telegraphed attack.
 struck(e,n,heavy){
  const h=this.host,{p,st,t}=h,up=h.guard>t
  if(heavy&&up&&t-this.guardAt<blockFor){
   this.gain(this.max*.2);this.fire('block',{foe:e});h.say('Perfect block');h.glow('block')
   return 0
  }
  n*=1-Math.min(.75,st.defence+this.buff('def'))
  if(up)n*=.25+this.v('guardWeak')
  n*=1+this.v('taken')
  if(this.dotted(e))n*=1-this.v('dotWard')
  if(this.buff('haste')>0)n*=1-this.v('hasteWard')
  if(this.full)n*=1-this.v('fullWard')
  if(this.shieldEnd<=t)this.shield=0
  this.gain((this.kit.res.struck||0)+this.v('struck'))
  this.fire('struck',{foe:e})
  n=Math.ceil(n)
  if(this.shield>0){const a=Math.min(this.shield,n);this.shield-=a;n-=a}
  const after=p.hp-n
  if(after<=0&&this.v('cheat')&&t-this.cheatAt>180){
   this.cheatAt=t;h.say('Not yet');h.glow('block')
   h.heal(Math.max(0,st.maxHp*this.v('cheat')-p.hp),true)
   return Math.max(0,p.hp-st.maxHp*this.v('cheat'))
  }
  if(p.hp>=st.maxHp/2&&after<st.maxHp/2&&after>0)this.lowNext=true
  return n
 }
 killed(e){
  this.gain(this.kit.res.kill||0)
  this.fire('kill',{foe:e,dotted:this.dotted(e)||this.ticking===e})
 }
 tick(dt,busy){
  const h=this.host,t=h.t,r=this.kit.res
  if(r.regen)this.gain((r.regen+this.v('regen'))*dt)
  else if(!busy&&r.decay){const rest=r.max*resting;if(this.res>rest)this.res=Math.max(rest,this.res-r.decay*dt)}
  if(this.lowNext){this.lowNext=false;this.fire('low')}
  if(this.buffs.length)this.buffs=this.buffs.filter(b=>b.end>t)
  if(this.shield&&this.shieldEnd<=t)this.shield=0
  for(let i=this.fields.length-1;i>=0;i--){
   const f=this.fields[i]
   if(f.end<=t){f.mesh?.remove();this.fields.splice(i,1);continue}
   if(t<f.next)continue
   f.next+=1
   for(const e of h.foes())if(gap(e,f)<=f.r+(e.boss?1:0)){h.glow('spark',e);this.deal(e,f.m,{proc:true})}
   if(f.heal&&gap(h.p,f)<=f.r)this.heal(f.heal)
  }
  if(this.storm){
   if(this.storm.end<=t)this.storm=null
   else if(t>=this.storm.next){
    this.storm.next+=1
    const near=h.foes().filter(e=>e.active&&gap(e,h.p)<15),e=near[Math.floor(Math.random()*near.length)]
    if(e){h.glow('hit',e);this.deal(e,this.storm.m,{proc:true})}
   }
  }
  // Curses and wounds. Kills here can end the encounter, so walk a copy.
  for(const e of h.foes()){
   if(!e.dots?.length)continue
   for(const d of [...e.dots]){
    if(e.wait)break
    while(d.next<=t&&d.next<=d.end+.01&&!e.wait){
     d.next+=1
     const [more,edge]=this.edge(e),up=1+more+this.v('dot')+(e.hp/e.max<.35?this.v('dotExec'):0)+(this.sevenEnd>t?this.v('sevenDot'):0)
     const n=Math.max(1,Math.round(h.st.power*d.m*up*edge))
     const share=(this.v('leech')+this.buff('leech')+this.v('dotLeech'))*(h.p.hp<h.st.maxHp/2?1+this.v('hurtLeech'):1)
     if(share)h.heal(Math.min(n*share,h.st.maxHp*.03),false)
     this.gain(r.tick||0);this.fire('tick',{foe:e})
     this.ticking=e;h.hurt(e,n,{dot:true});this.ticking=null
    }
   }
   e.dots=e.dots.filter(d=>d.end>t)
  }
  this.second+=dt
  if(this.second>=1){
   this.second-=1
   for(const x of this.hots)if(x.end>t-.5)this.heal(x.v)
   this.hots=this.hots.filter(x=>x.end>t)
   if(busy)this.fire('second')
  }
 }
 // A sensible next button. Used by the tests and the optional combat hint.
 suggest(){
  const h=this.host,{p,st}=h,foe=h.target,near=h.foes().filter(e=>gap(e,foe||p)<6).length
  if(!foe)return 0
  if(foe.zone&&this.ready(6))return 6
  if(this.skill(5).mend&&this.ready(5)&&h.friends?.().some(f=>!f.down&&f.hp<f.max*.6))return 5
  if(p.hp<st.maxHp*.65&&this.ready(3))return 3
  if(p.hp<st.maxHp*.5&&this.ready(4))return 4
  if(this.skill(5).self&&p.hp<st.maxHp*.75&&this.ready(5))return 5
  if((foe.boss||foe.elite||near>2)&&this.ready(7))return 7
  if(near>1&&this.ready(2))return 2
  if(!this.skill(5).self&&this.ready(5)&&(!this.skill(5).all||this.res>=this.max*.8))return 5
  if(this.ready(8)&&(!this.skill(8).dotHit||this.dotted(foe)||!this.ready(1)))return 8
  if(this.ready(1))return 1
  if(this.ready(2)&&(p.level<slotLevel[5]||this.skill(5).self||this.res>=(this.kit.res.pips?4:70)||!this.ready(5)&&h.cooldown[5]-h.t>3))return 2
  return 0
 }
}
// What a hero gains on reaching a level, most exciting first.
export function gainsAt(p,l){
 const kit=kitOf(p),a=[]
 for(const k of [7,6,5,8,3,2])if(slotLevel[k]===l)a.push({kind:'skill',k,name:skillOf(kit,k).n})
 techLevel.forEach((n,i)=>{if(n===l)a.push({kind:'tech',i,name:kit.tech[i][0]})})
 if(l>1&&l%2===0)a.push({kind:'point',name:'Talent point'})
 return a
}

// Inline style for a skill's round button or its row in the ability book.
// The attack button shows the weapon of your trade, lit in the colour of the class.
const arms=[8,9,10,11,12,13,14,12,15],glow=['#e8432a','#e8a020','#4fae3a','#a24be0','#2f8fe8','#8a3fd8','#e8b84a','#3fb04a','#2a86f0']
export function skillArt(p,k){
 if(!k){const n=arms[p.cls],g=glow[p.cls];return 'background:url(items.webp?v=0b3b1c1a8ec6) '+n%4*100/3+'% '+Math.floor(n/4)*100/3+'%/400%,radial-gradient(circle at 50% 50%,color-mix(in srgb,'+g+' 88%,#0a0408),color-mix(in srgb,'+g+' 30%,#0a0408) 74%);background-blend-mode:lighten;filter:contrast(1.08)'}
 const a=k===4?10:art[p.cls][p.spec||0][k<4?k-1:k<8?k-2:6],{0:i,1:tone}=Array.isArray(a)?a:[a]
 const at=(n,w)=>n%w*100/(w-1)+'% '+Math.floor(n/w)*100/(w-1)+'%'
 if(i<16)return 'background-position:'+at(i,4)+(tone?';filter:hue-rotate('+tone+'deg)':'')
 return 'background:url(sorcery.webp?v=07a21ce49972) '+at(i-16,4)+'/400%,radial-gradient(circle at 50% 42%,color-mix(in srgb,'+tone+' 58%,#100616),color-mix(in srgb,'+tone+' 20%,#04060c) 74%);background-blend-mode:screen;filter:saturate(2.3) contrast(1.2)'
}
