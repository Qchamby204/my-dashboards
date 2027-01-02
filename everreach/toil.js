// What a skill says while it is being worked: a number over the hero, one small ring that fills towards
// the next level, and the banner when it is reached. The ring fades by itself a few seconds after the work.
import {skills,goods,level,xpFor,craft,have,gained,nextUp,tier,toolName,toolGain,tempered,gates,top} from './skills.js'
import {icon} from './skillcape.js'

export const share=(p,k)=>{const l=level(p,k);return l>=top?1:(craft(p).xp[k]-xpFor(l))/(xpFor(l+1)-xpFor(l))}
export const ring=(k,part,size=40)=>'<span class="sk-ring" style="--tone:'+skills[k].tint+';--part:'+(part*360).toFixed(0)+'deg;width:'+size+'px">'+icon(k,Math.round(size*.56))+'</span>'
// One tool from the sheet that tools/toolsheet.mjs photographs: five skills down, eight tiers across.
const rows=['wood','mine','fish','herb','hunt']
export const toolPic=(k,g,size=56,extra='')=>'<i class="sk-tool '+extra+'" style="width:'+size+'px;height:'+size+'px;background-position:'+(g*100/7).toFixed(2)+'% '+rows.indexOf(k)*25+'%"></i>'
const starts={wood:'You swing your axe at the tree',mine:'You swing your pickaxe at the rock',herb:'You bend to the herbs',fish:'You cast out your line'}
// host: p, t, el, hidden(k): the player tapped this skill's box away, float(text,colour,height), announce, sound, ascend, later(fn), master(k)
export class Toil{
 constructor(host){this.h=host;this.until=0}
 gain(k,r,{g=0,kind=skills[k].kind}={}){
  const h=this.h;h.float('+'+r.xp+' XP'+(r.n>1&&k!=='hunt'?' ×'+r.n:''),skills[k].tint,2.5)
  if(r.heart){h.float('✦ Heartstone','#ff9ad0',3.1);h.sound('star')}
  this.k=k;this.said='';this.what=goods[kind][g]+' '+have(h.p,kind,g);this.until=h.t+6
  if(r.up)this.up(k,r.up)
 }
 // The first stroke, in the card that will count the finds.
 start(j){
  const c=craft(this.h.p);this.k=j.skill;this.until=this.h.t+7
  this.said=c.chose?starts[j.skill]:'Press and hold it for more choices'
 }
 // A level always says what it brought, or what is coming. A new tool has the banner to itself.
 up(k,n){
  const h=this.h,now=level(h.p,k),s=skills[k],g=s.kind?tier(h.p,k):0,tool=s.kind&&gates[g]>now-n&&g>0,next=nextUp(h.p,k)
  const news=gained(k,now-n,now).filter(t=>!tool||t!==toolName(k,g))
  h.sound(now>=top||tool&&g===7?'mastery':'skillup');h.ascend()
  if(tool)h.announce(toolPic(k,g,88,'earned')+toolName(k,g),s.n+' '+now+' · '+toolGain(k,g,tempered(h.p,k)),4600)
  else h.announce(s.n+' '+now,news.length?news.slice(0,2).join(' · '):next?'Next: '+next[1]+' at '+next[0]:'',news.length?3800:2600)
  if(now>=top&&now-n<top)h.later(()=>h.master(k))
 }
 tick(){
  const h=this.h,on=h.t<this.until&&this.until-h.t<9&&!h.hidden?.(this.k),el=h.el;el.hidden=!on;if(!on)return
  const p=h.p,k=this.k,l=level(p,k),left=l>=top?'Mastered':Math.ceil(xpFor(l+1)-craft(p).xp[k]).toLocaleString('en')+' XP to '+(l+1)
  const line=ring(k,share(p,k),44)+'<span><b>'+skills[k].n+' <em>'+l+'</em></b><small>'+(this.said?this.said:craft(p).seen?left+'<br>'+this.what:'Tap for tools and rewards')+'</small></span><em data-fold aria-label="Hide" role="button">×</em>'
  if(this.line!==line){this.line=line;el.innerHTML=line;el.setAttribute('aria-label',skills[k].n+' '+l+', '+left+'. Open skills')}
 }
}
