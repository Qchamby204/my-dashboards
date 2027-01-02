// Everything the world keeps quiet about until the hero walks past: the hidden places of each land, the spot
// where a treasure trail says to dig, and the statue a grateful town puts up. main.js lends the running game
// as `g`. The rules are in secrets.js, trails.js and memory.js, which need neither a scene nor a screen.
import {opensAt} from './opens.js'
import {block} from './world.js'
import {land,levels,finding} from './lore.js'
import {secretsIn,foundSecret,secretsFound,awake,solve} from './secrets.js'
import {secretModel,dugEarth,casket} from './secretprops.js'
import {begin,luck,odds,step,place,advance,cluePage,clueText,folk,dusk,warmth,warmthText} from './trails.js'
import {carve,nickname,helped} from './memory.js'
import {standing} from './standing.js'
import {track} from './trail.js'
import {Stalkers} from './stalkers.js'
import {stones,stoneModel,touchStone,stoneOf,stoneText,stoneLevel} from './stones.js'
const solid={knight:1,stump:1,toll:1.15,ladder:.5,stair:1.1,plinth:.8,bed:.9,tea:.8,garden:1,anvil:.6,cart:1.2,rope:.4,shadow:.6}
const town=[-5,5],hypot=Math.hypot
export class Byways{
 constructor(g){this.g=g;this.stalkers=new Stalkers(g);this.told=new Set();this.warm=null;this.solid=false}
 // Called for each land whenever its people and beasts are put in place.
 populate(i){
  const {g}=this
  for(const s of secretsIn(i)){
   const at=g.pos(i,...s.at)
   if(!this.solid&&solid[s.id])block(at.x,at.z,solid[s.id])
   const done=foundSecret(g.p,s),name=s.name.replace(/^The /,'')
   g.unit({...at,i,poi:'secret',secret:s,found:done,name:s.name,prompt:s.verb.endsWith('the ')?s.verb+name:s.verb+s.name.replace(/^The /,'the '),far:58,turned:Math.atan2(-s.at[0],-s.at[1]),build:()=>secretModel(s.id),use:()=>this.open(s)})
  }
  this.stone(i);if(i===7)this.solid=true
  if(g.p.statues?.[i])this.stand(i)
  this.ground(i)
 }
 // --- Standing stones ---
 stone(i){
  const {g}=this,s=stones[i],at=g.pos(i,...s.at);if(!this.solid)block(at.x,at.z,.9)
  g.unit({...at,i,poi:'stone',stone:i,name:s.n.replace('The ','The ')+' stone',prompt:'Touch the '+s.n.slice(4)+' stone',far:62,turned:Math.atan2(-s.at[0],-s.at[1]),build:()=>stoneModel(i,g.p.stone===i),use:()=>this.touch(i)})
 }
 touch(i){
  const {g}=this,{p}=g,s=stones[i],e=g.entities().find(e=>e.stone===i),had=stoneOf(p)
  if(p.level<opensAt(p,'stone'))return g.remark('','The stone is warm, but it does not know you yet. Come back at level '+stoneLevel+'.',4200)
  const set=()=>{const old=p.stone,on=touchStone(p,i);(p.stonesSeen??=[]).includes(i)||p.stonesSeen.push(i);for(const k of [old,i]){const q=g.entities().find(e=>e.stone===k);if(q){g.remove(q);this.stone(k)}}g.arrive();g.restat();g.save();g.sting('discover');if(on)g.shine();g.announce(on?'Blessing of '+s.n.replace('The','the'):'The blessing is gone',on?s.give:'You carry no blessing now.',4200)}
  if(!(p.stonesSeen??=[]).includes(i))p.stonesSeen.push(i)
  g.speak(e||p,{name:s.n+' stone',lines:['“'+s.line+'”',stoneText(s)+(had&&had!==s?' You carry the blessing of '+had.n.replace('The','the')+' now, and you can only hold one.':'')],choices:p.stone===i?[['Keep it',()=>{}],['Put the blessing down',set]]:[['Take the blessing',set],['Leave it',()=>{}]]})
 }
 stoneCard(){const s=stoneOf(this.g.p);return s?'<div class="tile trail" style="--tone:'+s.tint+'"><b>Blessing of '+s.n.replace('The','the')+'</b><p>'+stoneText(s)+'</p><small>Touch another standing stone to change it.</small></div>':''}
 find(s){return this.g.entities().find(e=>e.secret===s)}
 open(s){
  const {g}=this,{p}=g
  if(!awake(s,g.hour()))return g.remark('',s.night,6000)
  const e=this.find(s),fill=x=>x.replace('{name}',p.name)
  if(foundSecret(p,s))return g.remark('',s.picks[p.secrets[s.id]]?.then||s.lines[0],6500)
  g.speak(e||p,{name:s.name,lines:s.lines.map(fill),choices:s.picks.map(({label},n)=>[label,()=>this.choose(s,n)])})
 }
 choose(s,n){
  const {g}=this,{p}=g,won=solve(p,s,n);if(!won)return
  const {pick,gold,dye}=won,e=this.find(s),fx=pick.effect;if(e)e.found=true
  g.sound('discover');g.remark('',pick.then,7000)
  if(fx.stock)g.stock(fx.stock[0],s.i,fx.stock[1])
  if(fx.rest)g.rest()
  if(fx.hours)g.pass(fx.hours)
  if(fx.foes)for(let k=0;k<fx.foes;k++){const a=k*2.6+1,q=g.valid({x:(e||p).x+4*Math.sin(a),z:(e||p).z+4*Math.cos(a)});g.rouse({...q,i:s.i,name:s.id==='jury'?'Hooded juror':'Thing from below',cls:s.id==='jury'?[4,6][k%2]:0,kind:s.id==='jury'?undefined:1,factor:1.5,force:1})}
  const learned=g.explore?.(s.i,finding.secret)||''
  const all=secretsIn(s.i).length,got=secretsFound(p,s.i)
  g.save();g.later(()=>{g.sting('chapter');g.announce('Secret place found',got+' of '+all+' in '+land[s.i]+' · '+gold+' gold'+(fx.stock?' and supplies':'')+learned+(dye?' · You earned the '+dye+' dye':''),4200)},7200)
 }
 // --- Treasure trails ---
 chance(kind){
  const {g}=this,{p}=g;if(!luck(p,odds[kind]))return
  begin(p,g.here());g.save();this.refresh()
  g.later(()=>{g.sting('discover');g.announce('You found a clue','A treasure trail has started. Read it in your journal. There is no hurry.',4600)},900)
 }
 refresh(){const {g}=this;for(const e of g.entities().filter(e=>e.poi==='dig'))g.remove(e);this.warm=null;const s=step(g.p);if(s){this.ground(s.i);g.arrive()}}
 ground(i){
  const {g}=this,s=step(g.p);if(!s||s.i!==i||s.kind==='who')return
  const q=place(s),won=g.p.trail.won
  g.unit({...g.pos(i,q.u,q.v),i,poi:'dig',name:won?'Treasure chest':'Turned earth',prompt:won?'Open the treasure chest':'Dig here',far:won?40:13,build:won?casket:dugEarth,use:()=>won?this.reward():this.dig(s)})
 }
 dig(s){
  const {g}=this,{p}=g
  if(s.kind==='dusk'&&!dusk(g.hour()))return g.notify('Nothing here yet. The clue says to dig while the sun goes down.',3600)
  g.swing();g.sound('gather')
  if(!s.last)return g.later(()=>this.next(),700)
  if(g.entities().some(e=>e.treasure&&!e.dead&&!e.wait))return g.notify('Deal with the one who is guarding it first.')
  const q=g.valid({x:p.x+4,z:p.z+2})
  const spot=g.entities().find(e=>e.poi==='dig');if(spot)spot.mute=true
  g.rouse({...q,i:s.i,name:'Keeper of the Last Page',cls:(s.i+4)%9,race:(s.i+2)%9,factor:3,force:1.15,treasure:true})
  g.announce('“That one’s mine”','Somebody else has been following the same trail.',3200)
 }
 // The rival is down. What they were guarding waits until it is opened.
 slain(e){this.stalkers.slain(e);if(e.treasure&&this.g.p.trail){this.g.p.trail.won=1;this.refresh();this.g.save()}}
 next(){
  const {g}=this,{p}=g,r=advance(p);if(!r)return
  this.refresh();g.sting('discover');g.save();this.read('The next clue')
 }
 reward(){
  const {g}=this,{p}=g,r=advance(p);if(!r?.done)return
  const learned=g.explore?.(g.here(),finding.trail)||''
  this.refresh();if(r.marks)g.marks(r.marks);g.stock('ore',g.here(),6);g.stock('herbs',g.here(),6);g.sound('chest');g.sting('chapter');g.shine();g.save()
  g.announce('Treasure trail finished',r.gold+' gold and supplies'+learned+(r.marks?', '+r.marks+' order marks':'')+(r.dye?' · You earned the '+r.dye+' dye':''),5200)
 }
 // Somebody the riddle is about. True when they answered it.
 answers(e){
  const {g}=this,s=step(g.p);if(!e.key||s?.kind!=='who'||folk[s.n][0]!==e.key)return false
  g.speak(e,{name:e.name,lines:[folk[s.n][2]],choices:[['Read the next clue',()=>g.later(()=>this.next(),60)]]});return true
 }
 read(title='Treasure trail'){
  const {g}=this,{p}=g,t=p.trail;if(!t)return
  g.dialog(title,cluePage(p)+'<div class="row">'+g.button('clue-tip',t.tip?'Show me':'A hint')+g.button('close','Put it away','btn')+'</div>')
 }
 // First a hint in words, then the gold marker.
 help(){
  const {g}=this,{p}=g,t=p.trail,s=step(p);if(!s)return
  if(!t.tip){t.tip=1;g.save();return this.read()}
  const q=place(s),who=q.who&&g.entities().find(e=>e.key===q.who),at=who||g.pos(s.i,q.u||0,q.v||0)
  t.tip=2;track(p,'pin',{x:at.x,z:at.z,key:q.who,n:'Treasure trail',say:who?'Find the one in the riddle, in '+land[s.i]:'Dig where the clue says, in '+land[s.i]});g.save();g.close()
 }
 card(){
  const {p}=this.g,t=p.trail,s=step(p)
  return this.stalkers.card()+(s?'<div class="tile trail"><b>Treasure trail · Clue '+(t.at+1)+' of '+t.steps.length+'</b><p>'+(t.won?'The chest is open to you. Go back and see what is inside.':s.kind==='map'||s.kind==='warm'?clueText(s).split('. ')[0]+'.':s.kind==='mirror'?'The writing runs the wrong way.':'“'+clueText(s)+'”')+'</p>'+this.g.button('clue-read','Read the clue')+'</div>':'')
 }
 // --- People remember ---
 helped(i,kind){
  const {g}=this,{p}=g,was=nickname(p,i)?.name;helped(p,i,kind);const now=nickname(p,i)
  if(now&&now.name!==was)g.later(()=>g.announce(now.name,'That is what they call you in '+land[i]+' now, because '+now.why+'.',4600),6500)
 }
 stand(i){
  const {g}=this,s=g.p.statues[i]
  if(!this.g.entities().some(e=>e.statue&&e.i===i))g.unit({...g.pos(i,...town),i,poi:'statue',statue:true,prop:true,shade:'stone',name:'Your statue',prompt:'Look at your statue',far:46,build:()=>g.sculpture(s),use:()=>g.remark('',['“'+g.p.name+'. Came down our road with nothing. Left it better.”','They got the nose right. You check twice.','Somebody has left a plum at its feet. It is half eaten.'][Math.floor(Math.random()*3)],5200)})
 }
 // Once a second: what the page in your hand feels like, what shows at the edge of the road, and the statue.
 watch(){
  const {g}=this,{p}=g,i=g.here(),s=step(p)
  this.stalkers.watch();this.stalkers.near()
  if(p.crowd&&g.calm()){const e=g.near().find(e=>e.folk&&e.name&&hypot(e.x-p.x,e.z-p.z)<9);if(e){g.remark(e.name,p.crowd,4800);delete p.crowd;return}}
  for(const e of g.near())if(e.secret&&!e.found&&!this.told.has(e.secret.id)&&hypot(e.x-p.x,e.z-p.z)<27&&awake(e.secret,g.hour())&&g.calm()){this.told.add(e.secret.id);g.remark('',e.secret.glimpse,4800);return}
  if(s?.kind==='warm'&&s.i===i&&!p.trail.won){
   const q=place(s),at=g.pos(i,q.u,q.v),n=warmth(hypot(at.x-p.x,at.z-p.z));if(n!==this.warm){const closer=this.warm==null||n<this.warm;this.warm=n;if(g.calm())g.notify(warmthText(n)+(closer||n>3?'':' You are walking away from it.'),2400)}
  }
  if(!p.trial&&p.completed?.includes(i)&&!p.statues?.[i]&&g.calm()&&standing(p,i).rank>=4&&hypot(p.x-g.pos(i).x,p.z-g.pos(i).z)<30&&carve(p,i,g.dressed())){
   this.stand(i);g.arrive();g.save();g.sting('chapter');g.announce(land[i]+' put up a statue','It is you, in what you are wearing today. It stands by the square.',5200)
  }
 }
}
