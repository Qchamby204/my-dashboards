// What a skill says while it is being worked: a number over the hero, one small ring that fills towards
// the next level, and the banner when it is reached. The ring fades by itself a few seconds after the work.
import {skills,goods,level,xpFor,craft,have,gained,top} from './skills.js'
import {icon} from './skillcape.js'

export const share=(p,k)=>{const l=level(p,k);return l>=top?1:(craft(p).xp[k]-xpFor(l))/(xpFor(l+1)-xpFor(l))}
export const ring=(k,part,size=40)=>'<span class="sk-ring" style="--tone:'+skills[k].tint+';--part:'+(part*360).toFixed(0)+'deg;width:'+size+'px">'+icon(k,Math.round(size*.56))+'</span>'
// host: p, t, el, float(text,colour,height), announce, sound, ascend, later(fn), master(k)
export class Toil{
 constructor(host){this.h=host;this.until=0}
 gain(k,r,{g=0,kind=skills[k].kind}={}){
  const h=this.h;h.float('+'+r.xp+(r.n>1&&k!=='hunt'?' ×'+r.n:''),skills[k].tint,2.5)
  if(r.heart){h.float('✦ Heartstone','#ff9ad0',3.1);h.sound('star')}
  this.k=k;this.what=goods[kind][g]+' '+have(h.p,kind,g);this.until=h.t+4.5
  if(r.up)this.up(k,r.up)
 }
 up(k,n){
  const h=this.h,now=level(h.p,k),news=gained(k,now-n,now)
  h.sound(now>=top?'mastery':'skillup');h.ascend()
  h.announce(skills[k].n+' '+now,news.slice(0,2).join(' · '),news.length?3800:2200)
  if(now>=top&&now-n<top)h.later(()=>h.master(k))
 }
 tick(){
  const h=this.h,on=h.t<this.until&&this.until-h.t<9,el=h.el;el.hidden=!on;if(!on)return
  const line=ring(this.k,share(h.p,this.k),36)+'<b>'+level(h.p,this.k)+'</b><small>'+this.what+'</small>'
  if(this.line!==line){this.line=line;el.innerHTML=line;el.setAttribute('aria-label',skills[this.k].n+' '+level(h.p,this.k))}
 }
}
