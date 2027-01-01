// Class rules: every skill, technique and talent runs, resources stay in range,
// perfect blocks and interrupts work, and older heroes keep their points.
import assert from 'node:assert/strict'
import {kits,ranksOf,rowOf,art} from '../classes.js'
import {Fight,gather,upgradeTalents,talentState,spentPoints,describe,priceText,gainsAt,talentText,slotLevel} from '../kit.js'

const names=new Set()
for(const [c,pair] of kits.entries())for(const [s,kit] of pair.entries()){
 assert.equal(kit.talents.length,13);assert.equal(kit.tech.length,4);assert.equal(art[c][s].length,7);assert.equal(new Set(art[c][s].map(String)).size,7,'every button has its own picture')
 for(const [n,,text] of kit.talents){assert(!names.has(n),'repeated talent '+n);names.add(n);assert(!/[{}]/.test(talentText(text,3)))}
 for(const k of [1,2,3,5,6,7,8]){const p={cls:c,spec:s,level:60};assert(kit.s[k].n);assert(!/undefined|NaN/.test(describe(p,k)+priceText(p,k)))}
 const strikes=k=>{const s=kit.s[k];return s.hit||s.pet||s.lash||s.area}
 for(const k of [1,2,5,8])assert(strikes(k),kit.s[k].n+' is an attack')
 assert(!kit.s[8].cost,'the fourth attack is always affordable')
 assert(kit.s[6].stop,'every specialization can break a heavy attack')
}
assert.equal(names.size,234)

function arena(cls,spec,level=60,talents){
 const p={cls,spec,level,hp:1000,x:0,z:0,talents:talents||Array(13).fill(0),talentBook:2},foes=[0,1,2].map(i=>({x:i*2,z:2,hp:60000,max:60000,active:true,afraid:0,boss:i===2}))
 const w={p,st:{power:100,maxHp:1000,defence:.2,haste:.1,crit:.2},t:10,cooldown:Array(9).fill(0),guard:0,target:foes[0],dealt:0,said:[],summoned:0,
  foes:()=>foes.filter(e=>!e.wait),raise(s){w.guard=Math.max(w.guard,w.t+s)},heal(n){assert(n>=0);p.hp=Math.min(1000,p.hp+n)},say(m){w.said.push(m)},glow(){},
  hurt(e,n){assert(Number.isFinite(n)&&n>0);w.dealt+=n;e.hp-=n;if(e.hp<=0&&!e.wait){e.wait=w.t+9;f.killed(e)}},
  breakHeavy(e){if(!e.zone)return false;e.zone=null;return true},mark:()=>({remove(){}}),pets:()=>[],petStrike(){},summon(_,n){w.summoned=n},mend(){}}
 const f=new Fight(w);f.load()
 return {p,w,f,foes}
}
// Learn talents in order, as a player would, taking one side of each pair.
function learn(cls,spec,side){
 const p={cls,spec,level:60,talents:Array(13).fill(0)}
 for(let go=true;go;){go=false;for(const i of [12,side?7:6,side?10:9,5,3,4,2,11,8,0,1])if(talentState(p,i).open){p.talents[i]++;go=true;break}}
 assert.equal(spentPoints(p),30);assert(p.talents[12]===1,'the last talent is reachable')
 assert(!(p.talents[6]&&p.talents[7]));return p.talents
}
let runs=0
for(let cls=0;cls<9;cls++)for(let spec=0;spec<2;spec++)for(let side=0;side<2;side++){
 const {w,f,foes,p}=arena(cls,spec,60,learn(cls,spec,side)),used=new Set()
 for(let i=0;i<1500;i++){
  w.t+=.1
  if(i%90===0){foes[0].zone={};foes[0].zoneAt=w.t}
  if(i%400===399){foes[1].hp=1;foes[1].wait=0}
  const k=[0,7,5,6,2,1,3,8][i%8]
  if(k&&f.ready(k)){const c=f.commit(k,foes[0]);used.add(k);if(!f.skill(k).self&&k!==3)f.land(c,foes[0])}
  else f.deal(foes[0],1,{k:0,s:{}})
  if(i%15===0){const n=f.struck(foes[i%30?0:2],60,i%60===0);assert(n>=0&&Number.isFinite(n));p.hp=Math.max(1,p.hp-n)}
  if(i%120===0)f.guardAt=w.t
  f.tick(.1,true)
  assert(f.res>=0&&f.res<=f.max);assert(Number.isFinite(p.hp)&&p.hp>0);assert(f.fields.length<=4)
  for(const e of foes){if(e.hp<100){e.hp=e.max;e.wait=0}}
 }
 for(const k of [1,2,3,5,6,7,8])assert(used.has(k),kits[cls][spec].s[k].n+' never became ready')
 assert(w.dealt>0);runs++
}
{// A heavy strike met by a fresh guard deals nothing. A late guard only softens it.
 const {w,f,foes}=arena(0,0)
 f.commit(3,foes[0]);w.t+=.5;const before=f.res
 assert.equal(f.struck(foes[0],500,true),0);assert(f.res>before);assert(w.said.includes('Perfect block'))
 w.t+=1.5;assert(f.struck(foes[0],500,true)>0)
}
{// Interrupts reward the hero once.
 const {f,foes}=arena(3,0);foes[0].zone={};const r=f.res
 f.land(f.commit(6,foes[0]),foes[0]);assert(!foes[0].zone);assert(f.res>r)
}
{// Bosses resist stuns, and nothing can be held forever.
 const {w,f,foes}=arena(4,1)
 f.stun(foes[0],3);const first=foes[0].afraid;f.stun(foes[0],3);assert.equal(foes[0].afraid,first)
 f.stun(foes[2],3);assert(foes[2].afraid-w.t<1.3)
}
{// Early heroes only use what they have learned.
 const {f}=arena(4,0,1);assert(!f.ready(2)&&!f.ready(5)&&f.ready(1))
 assert.equal(f.rules.length,0)
}
{// Old saves: eight talents return as unspent points, once.
 const p={cls:4,spec:0,level:60,talents:[5,5,5,5,5,0,5,0]}
 assert(upgradeTalents(p));assert.equal(spentPoints(p),0);assert.equal(p.talents.length,13)
 p.talents[0]=3;assert(!upgradeTalents(p));assert.equal(p.talents[0],3)
}
{// All four attacks are known by level 10. The fourth lights up when its bonus would count.
 assert([1,2,5,8].every(k=>slotLevel[k]<=10));assert.equal(gainsAt({cls:2,spec:1},7)[0].name,'Heartseeker')
 const {f,foes}=arena(2,1);assert(!f.ripe(8));foes[0].hp=foes[0].max*.3;assert(f.ripe(8))
 const c=arena(3,0);assert(!c.f.ripe(8));c.f.addDot(c.foes[0],'x',1,5);assert(c.f.ripe(8))
}
{// A healer's mending strikes the target too, and still mends with nobody to strike.
 for(const [cls,spec] of [[6,0],[7,1]]){const {w,f,foes,p}=arena(cls,spec);p.hp=300;f.res=f.max;f.commit(5,foes[0]);assert(w.dealt>0&&p.hp>300)
  const d=w.dealt;f.res=f.max;f.commit(5,null);assert.equal(w.dealt,d)}
}
{// Something new arrives at least every other level, and never a gap of more than two.
 for(let l=2;l<=60;l++)assert(gainsAt({cls:0,spec:0},l).length+gainsAt({cls:0,spec:0},l-1).length>0)
 assert.deepEqual([10,20,35].map(l=>gainsAt({cls:0,spec:0},l)[0].kind),['skill','skill','skill'])
}
console.log('Class rules passed for',runs,'builds, 234 different talents')
