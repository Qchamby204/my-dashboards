// The moment a set piece is won. The hero stands in the hall as they are, the light gathers on one
// part of them, and the piece goes on. Nothing here changes the hero: the buttons do that.
import {makeHero} from './models.js'
import {sculpted,bodyFor,armsFor} from './figures.js'
import {canBorrow,exhibit} from './studio.js'
import {calm} from './settings.js'
import {wearRelics} from './relicwear.js'
import {troves} from './troves.js'
import {skills} from './skills.js'
import {toneOf} from './skillcape.js'
import {arsenal} from './families.js'
export const tints=['#ffc56b','#7fe3ff','#c8ff6a','#7fe0ff','#ff9be8','#ffb93d','#a5d86a','#ff6a2a','#fff0b8']
// How high each slot sits on the hero, from the ground up.
const heights={head:.93,shoulders:.83,chest:.74,hands:.55,waist:.6,legs:.42,feet:.1,back:.62,weapon:.6}
const places=['head','shoulders','chest','hands','waist','legs','feet','back']
const wearing=(p,item,look)=>{
 if(item.cape)return look({...p,unseen:{},transmog:{...p.transmog,back:undefined},craft:{...p.craft,cape:item.cape}})
 const transmog={...p.transmog};delete transmog[item.slot]
 return look({...p,unseen:{...p.unseen,[item.slot]:false},transmog,gear:{...p.gear,[item.slot]:item}})
}
const dress=(p,gear)=>{const who={race:p.race,she:p.she,cls:p.cls,gear};const m=sculpted(makeHero(who),bodyFor(who),{race:p.race,arms:armsFor(who),who});wearRelics(m,gear);return m}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
// `ring` is told of each beat, so the game can play its sounds. Returns false if it cannot be shown.
export function unveil(host,{p,item,look,set='',buttons,ring=()=>{}}){
 if(!canBorrow())return false
 const tint=troves[item.suit]?.tint||item.cape&&toneOf(item.cape)||arsenal[item.arm]?.tint||tints[item.tier||0],still=calm(),before=dress(p,look(p)),after=dress(p,wearing(p,item,look))
 const kin=i=>i&&(item.suit?i.suit===item.suit:i.tier===item.tier),have=s=>s===item.slot||kin(p.gear[s])||p.inventory.some(i=>i.slot===s&&kin(i)),count=places.filter(have).length
 host.innerHTML='<div class="unveil" style="--light:'+tint+'"><canvas aria-label="Your hero wearing '+item.name+'"></canvas><i class="burst"></i><div class="words"><span class="eyebrow">'+(item.look==='proven'?'The Proving':item.cape?(skills[item.cape]||item.cape==='all'?'Skill mastered':/^(ember|ash)$/.test(item.cape)?'Won in the dark':/^land/.test(item.cape)?'Task book':'Earned'):item.tier||item.suit?'Set piece':item.arm?'Named weapon':item.fable?'Your reward':'Legendary')+'</span><h2>'+item.name+'</h2><p>'+(item.note||'Item level '+item.ilvl)+(set?' · '+set:'')+'</p>'+(item.tier||item.suit?'<div class="pips" role="img" aria-label="'+count+' of 8 pieces found">'+places.map(s=>'<i class="'+(have(s)?'on':'')+(s===item.slot?' new':'')+'"></i>').join('')+'</div><small>'+count+' of 8 pieces found</small>':item.arm?'<p>'+arsenal[item.arm].power.t+'</p>':'')+'<div class="row">'+buttons+'</div></div></div>'
 const root=host.firstChild,canvas=root.firstChild,state={yaw:.25,at:heights[item.slot]??.6,close:0}
 exhibit(canvas,still?after:before,state,{tint,still})
 const done=()=>root.classList.add('shown')
 if(still){done();ring('end');return true}
 // The files of the new piece may still be on their way. The light waits for them, but not for long.
 const began=performance.now();let lit=0,stage=0
 root.onpointerdown=e=>{if(!e.target.closest('button')&&stage===1&&performance.now()-lit>700){lit=Math.min(lit,performance.now()-2600)}}
 ring('gather')
 const step=now=>{
  if(!root.isConnected)return
  const s=(now-began)/1000
  if(!stage){
   const k=ease(s/1.25);state.close=k*.8;state.flare=k*k*.5;state.yaw=item.slot==='back'?.25+k*2.9:.25-k*.35
   root.style.setProperty('--gather',k.toFixed(3))
   if(s>1.3&&(after.userData.figure||s>5)){stage=1;lit=now;state.change=after;root.classList.add('lit');ring('strike')}
  }else{
   const u=(now-lit)/1000,k=ease((u-.55)/1.5);state.close=.8*(1-k);state.flare=Math.max(0,1-u*.9)*.9
   if(u>.6&&!after.userData.gesture)after.userData.gesture={kind:'triumph',start:now/1000-began/1000+20,length:1.8}
   if(item.cape)state.yaw=3.15+Math.sin(u*.5)*.55;else if(item.slot==='back')state.yaw=3.15+u*.12-(u>3?ease((u-3)/2)*3:0);else state.yaw=-.1+Math.sin(u*.45)*.35
   if(u>1.2&&stage===1){stage=2;done();ring('end')}
  }
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step);return true
}
