// The menu that opens under a finger held on something in the world, and the small marks a touch leaves.
// The idea is RuneScape's: a tap does the first thing on the list, a hold shows the whole list.
// main.js says what lies under the finger and what each line does. Nothing here knows the game.
export const HOLD=430
const LIMIT=9
// Keeps the menu on the screen, above the finger where there is room so the hand does not cover it.
export function place(x,y,w,h,W,H,gap=18,edge=8){
 const left=Math.max(edge,Math.min(W-w-edge,x-w/2)),above=y-gap-h
 return {left,top:above>=edge?above:Math.max(edge,Math.min(H-h-edge,y+gap))}
}
export class Choices{
 // host: root, find(x,y) gives [[verb, subject, tone, act], …] or nothing, sound(name)
 constructor(host){this.h=host;this.timer=0;this.el=null;this.at=null}
 get open(){return !!this.el}
 // A finger has landed. Nothing happens if it lifts or moves before the time is up.
 press(e,taken){
  this.lift()
  if(e.button>0||!this.h.find(e.clientX,e.clientY,true))return
  const at=this.at={id:e.pointerId,x:e.clientX,y:e.clientY,taken}
  this.wait=setTimeout(()=>{if(this.at===at)at.glow=this.spark('press',at.x,at.y)},140)
  const due=()=>{if(this.at!==at)return;this.lift();if(this.show(at.x,at.y)){this.held=at.id;taken()}}
  // A busy phone may deliver a drag late, so whatever is waiting is heard before the menu opens.
  this.timer=setTimeout(()=>{this.timer=setTimeout(due,20)},HOLD)
 }
 lift(){clearTimeout(this.timer);clearTimeout(this.wait);this.at?.glow?.remove();this.at=null}
 // Answers true while the finger that opened the menu is still sliding over it.
 move(e){
  if(this.at?.id===e.pointerId&&Math.hypot(e.clientX-this.at.x,e.clientY-this.at.y)>LIMIT)this.lift()
  if(this.held!==e.pointerId||!this.el)return false
  const over=this.under(e);for(const b of this.el.querySelectorAll('button'))b.classList.toggle('over',b===over)
  return true
 }
 // Lifting on a line picks it. Lifting anywhere else leaves the menu for a tap.
 up(e){
  if(this.at?.id===e.pointerId)this.lift()
  if(this.held!==e.pointerId)return false
  this.held=null
  if(e.type==='pointerup')this.under(e)?.click()
  return true
 }
 under(e){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');return b&&this.el?.contains(b)?b:null}
 show(x,y){
  const list=this.h.find(x,y);this.close();if(!list?.length)return false
  const el=this.el=document.createElement('div');el.id='choose';el.setAttribute('role','menu');el.setAttribute('aria-label','Choose an option')
  el.innerHTML='<small>Choose option</small>'+list.concat([['Cancel','','']]).map(({0:verb,1:what,2:tone},k)=>'<button role="menuitem" data-pick="'+k+'">'+verb+(what?' <b'+(tone?' style="color:'+tone+'"':'')+'>'+what+'</b>':'')+'</button>').join('')
  el.onclick=e=>{const k=e.target.closest('[data-pick]')?.dataset.pick;if(k==null)return;e.stopPropagation();const go=list[k]?.[3];this.close();this.h.sound('tap');go?.()}
  this.h.root.append(el);const q=place(x,y,el.offsetWidth,el.offsetHeight,innerWidth,innerHeight);el.style.left=q.left+'px';el.style.top=q.top+'px'
  this.h.sound('page');return true
 }
 close(){const el=this.el;this.el=null;this.held=null;el?.remove();return !!el}
 // A cross where a touch was understood: red to do something, gold to walk.
 spark(kind,x,y){const el=document.createElement('i');el.className='touch '+kind;el.style.left=x+'px';el.style.top=y+'px';this.h.root.append(el);if(kind!=='press')setTimeout(()=>el.remove(),420);return el}
}
