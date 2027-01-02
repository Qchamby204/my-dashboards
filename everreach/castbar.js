// The bar that fills while an enemy prepares an attack, and who can be interrupted.
// Whatever starts an attack writes it on the enemy as `e.cast`:
//   {n: name, say: how to get clear, from, to: when it starts and lands, hits(p): would it strike p now (left out when a guard cannot block all of it),
//    at: read the landing time from this field of the enemy instead of `to`, k and of: blow 2 of 3,
//    fixed: nothing interrupts it, free: it has no mark on the ground (e.zone) that ends with it}
export const blockFor=.9
export const castOf=(e,t)=>{
 const c=e.cast;if(!c||e.wait||e.dead||!e.active||!c.free&&!e.zone)return null
 const to=c.at?e[c.at]:c.to
 return to>t-.05?{...c,e,to,left:Math.max(0,to-t),share:Math.min(1,Math.max(0,(t-c.from)/Math.max(.1,to-c.from))),block:Math.min(1,blockFor/Math.max(.1,to-c.from)),stop:breakable(e)}:null
}
// Shelter (pattern 2) helps the hero, so nothing ends it early.
export const breakable=e=>!!e.zone&&e.pattern!==2&&!e.unbreakable&&!e.wait&&!e.locked
// Whom the interrupt strikes: the chosen enemy first, then the greatest danger, then whoever lands soonest.
export function toBreak(list,t,{target,near=()=>true}={}){
 const rank=c=>(c.e===target?4:0)+(c.e.minor?0:2)+(c.hits?1:0)
 return list.map(e=>castOf(e,t)).filter(c=>c?.stop&&near(c.e)).sort((a,b)=>rank(b)-rank(a)||a.to-b.to)[0]?.e||null
}
// The one attack worth the named bar: the chosen enemy's, or else that of a keeper, a guard or a named enemy.
export function toShow(list,t,target){
 return list.map(e=>castOf(e,t)).filter(c=>c&&(!c.e.minor||c.e===target)).sort((a,b)=>(b.e===target)-(a.e===target)||a.to-b.to)[0]||null
}
// The line under the bar. skill: the interrupt's name, wait: seconds until it is ready, null before level 20.
export function advice(c,{skill,wait,inReach=true}){
 if(c.stop&&wait===0&&inReach)return 'Tap '+skill
 if(c.e.minor)return c.stop&&wait>0?skill+' in '+Math.ceil(wait)+' s':''
 if(c.stop&&wait===0)return 'Move closer to interrupt'
 return c.say||''
}
// Draws the named bar right under the chosen enemy's name and health. It writes the words once for each blow
// and only moves the bar after that. frame: the panel it hangs from.
export class CastBar{
 constructor(el,frame){this.el=el;this.frame=frame;this.key='';this.hang=''}
 draw(c,hint,target){
  const {el,frame}=this
  if(!c||!target){if(this.key){this.key='';el.hidden=true;el.innerHTML=''}return false}
  const key=[c.n,c.e.name,c.from,hint,c.stop,c.e===target].join('|')
  if(key!==this.key){
   this.key=key;el.hidden=false;el.classList.toggle('fixed',!c.stop)
   // Somebody else's attack says whose it is.
   el.innerHTML='<span class="fill"><i></i>'+(c.hits&&c.block<.7?'<u style="width:'+Math.round(c.block*100)+'%"></u>':'')+'<b>'+(c.e===target?'':c.e.name+' · ')+c.n+(c.of>1?' '+c.k+'/'+c.of:'')+'</b></span>'+(hint?'<small>'+hint+'</small>':'')
   this.fill=el.querySelector?.('i')
  }
  const a=frame.getBoundingClientRect?.(),o=a&&el.offsetParent?.getBoundingClientRect(),hang=o?[a.left-o.left,a.bottom-o.top,a.width].map(Math.round).join():''
  if(hang!==this.hang){this.hang=hang;const face=a.width*.19;el.style.left=a.left-o.left+face+'px';el.style.top=a.bottom-o.top-2+'px';el.style.width=a.width-face-8+'px'}
  if(this.fill)this.fill.style.transform='scaleX('+c.share.toFixed(3)+')'
  return true
 }
}
// The thin bar under an enemy's name.
export function nameplate(label,c){
 let b=label.castBar
 if(!c){if(b)b.hidden=true;return}
 if(!b){b=label.castBar=document.createElement('u');b.innerHTML='<i></i>';label.append(b)}
 b.hidden=false;b.className=c.stop?'':'fixed';b.firstChild.style.transform='scaleX('+c.share.toFixed(3)+')'
}
