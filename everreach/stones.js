// The standing stones. One stands in the wild of each land and gives one blessing, and a hero carries one
// blessing at a time. Every blessing changes how you play and asks for something back.
//   p.stone = 0..7, the stone whose blessing the hero carries, or nothing
//   p.stoneAt = time played when the Dawn stone last saved the hero
import {gate,opensAt} from './opens.js'
import {build} from './props.js'
const {sin,cos,PI}=Math
export const stoneLevel=gate.stone
// `day` and `night` change how hard the hero hits, `hp` their health, `def` the share of every blow they shrug off.
export const stones=[
 {n:'The Lark',at:[30,57],tint:'#ffd76a',sign:'bird',day:.12,night:-.06,give:'You hit 12% harder while the sun is up.',take:'You hit 6% softer at night.',line:'Up with the sun, and already singing about it.'},
 {n:'The Fox',at:[57,-31],tint:'#ff9a4a',sign:'fox',pace:.15,def:-.06,give:'You run 15% faster on foot.',take:'Every blow hurts you a little more.',line:'Never fight where you can leave.'},
 {n:'The Heron',at:[-62,-6],tint:'#7fd8ff',sign:'bird',find:.25,hp:-.1,give:'One find in four is doubled while you gather, and fish teach you a quarter more.',take:'Your health is 10% lower.',line:'Stand still long enough and the river forgets you.'},
 {n:'The Owl',at:[56,22],tint:'#b79aff',sign:'owl',day:-.06,night:.14,give:'You hit 14% harder at night.',take:'You hit 6% softer by day.',line:'It looks asleep. It is waiting for the rest of you to be.'},
 {n:'The Magpie',at:[60,4],tint:'#ffe27a',sign:'bird',gold:.5,day:-.05,night:-.05,give:'Enemies carry half as much gold again.',take:'You hit 5% softer.',line:'One for sorrow. Two for a new hat.'},
 {n:'The Bramble',at:[-40,52],tint:'#ff7ab8',sign:'thorn',thorn:.3,pace:-.06,give:'Whoever hits you takes 30% of the blow back.',take:'You run 6% slower on foot.',line:'Come closer, it says. Everybody does, once.'},
 {n:'The Ember',at:[-60,-22],tint:'#ff6a2c',sign:'flame',rage:.35,hp:-.08,give:'The lower your health, the harder you hit, up to 35% more.',take:'Your health is 8% lower.',line:'Hot to the touch. It has been waiting for somebody careless.'},
 {n:'The Dawn',at:[24,-60],tint:'#fff0b0',sign:'sun',save:600,day:-.05,night:-.05,give:'A blow that should finish you leaves you standing with a third of your health. Once every ten minutes.',take:'You hit 5% softer.',line:'Whatever happened yesterday, here it is again.'}]
export const stoneOf=p=>stones[p?.stone]||null
export const isDay=h=>h>=6&&h<19
// What the blessing does to the hero's own numbers. `st` is a fresh copy from stats().
export function blessed(st,p,hour){
 const s=stoneOf(p);if(!s)return st
 st.power=Math.round(st.power*(1+(isDay(hour)?s.day||0:s.night||0)));st.maxHp=Math.round(st.maxHp*(1+(s.hp||0)));st.defence+=s.def||0
 return st
}
export const stonePace=p=>1+(stoneOf(p)?.pace||0)
export const stoneGold=p=>1+(stoneOf(p)?.gold||0)
export const stoneRage=(p,share)=>1+(stoneOf(p)?.rage||0)*Math.min(1,Math.max(0,1-share))
export const stoneFind=(p,rnd=Math.random)=>rnd()<(stoneOf(p)?.find||0)?1:0
export const stoneThorn=p=>stoneOf(p)?.thorn||0
// True when the Dawn stone steps in. It then rests for ten minutes of play.
export function stoneSave(p){
 const s=stoneOf(p);if(!s?.save||p.stoneAt!=null&&(p.played||0)-p.stoneAt<s.save)return false
 p.stoneAt=p.played||0;return true
}
export const stoneText=s=>s.give+' '+s.take
// Touching the stone you already carry puts its blessing down again.
export function touchStone(p,i){if(p.stone===i){delete p.stone;return false}p.stone=i;return true}
const grey='#79808e',pale='#9aa2b0',dark='#565d6a',moss='#5d7a42'
const signs={
 bird:c=>[['box',c,-.2,0,0,.5,.07,.05,0,0,.5],['box',c,.2,0,0,.5,.07,.05,0,0,-.5],['box',c,0,-.16,0,.07,.5,.05],['box',c,0,.16,0,.2,.07,.05,0,0,.5]],
 fox:c=>[['box',c,-.18,.1,0,.07,.46,.05,0,0,.35],['box',c,.18,.1,0,.07,.46,.05,0,0,-.35],['box',c,-.13,-.24,0,.07,.44,.05,0,0,-.6],['box',c,.13,-.24,0,.07,.44,.05,0,0,.6]],
 owl:c=>[...[-.17,.17].flatMap(x=>[['tube',c,x,.08,0,.28,.05,.28,PI/2],['tube','#20242c',x,.08,.02,.16,.05,.16,PI/2]]),['box',c,0,-.2,0,.08,.2,.05]],
 thorn:c=>[['box',c,0,0,0,.06,.9,.05],...[-.28,0,.28].flatMap((y,k)=>[['box',c,(k%2?-1:1)*.13,y,0,.3,.06,.05,0,0,(k%2?-1:1)*.7]])],
 flame:c=>[['gem',c,0,-.02,0,.42,.8,.08],['gem','#20242c',0,-.14,.03,.2,.4,.08]],
 sun:c=>[['tube',c,0,0,0,.34,.05,.34,PI/2],...Array.from({length:8},(_,k)=>['box',c,sin(k*PI/4)*.34,cos(k*PI/4)*.34,0,.06,.18,.05,0,0,-k*PI/4])]
}
// A tall leaning stone in a ring of small ones. The sign glows when its blessing is carried.
export function stoneModel(i,on){
 const s=stones[i],glow=on?s.tint:'#4f5866'
 return build([['box',grey,0,1.75,0,1.25,3.6,.62,.03,0,.02],['nut',pale,.02,3.55,0,1.22,.8,.62],['nut',moss,-.34,.1,.22,1.3,.44,.9],['nut',dark,.5,.12,-.1,.9,.5,.9],
  // Carved on both faces, so it reads from whichever way the road comes.
  ...[1,-1].flatMap(f=>[...signs[s.sign](glow).map(r=>{const q=[...r];q[2]=r[2]*1.35;q[3]=2.55+r[3]*1.35;q[4]=f*(.36+r[4]);q[5]*=1.35;q[6]*=1.35;return q}),
   ...[1.5,1.2,.9].map((y,k)=>['box',glow,0,y,f*.345,.62-k*.14,.05,.05])]),
  ...Array.from({length:9},(_,k)=>{const a=k*PI*2/9+.35;return ['nut',k%3?grey:pale,sin(a)*2.3,.16+.06*(k%2),cos(a)*2.3,.52,.5+.3*(k%3),.46,k,k]})])
}
