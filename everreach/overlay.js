// What is drawn over the world: health, party, cards, the sky sign and the gold marker.
// Split off from main.js, which hands over what it shares in `game`.
import {portrait} from './lore.js'
import {SoftwareRenderer} from './software.js'
import {likeness} from './studio.js'
import {Quiet,partyOpen,needy} from './quiet.js'
import {opts} from './settings.js'
import {slots,leanSwap} from './gear.js'
import {usable,nextLesson,direction} from './opening.js'
import {requestUse} from './requests.js'
import {bondUse} from './pacts.js'
import {gates as skillGates,skills as craftSkills,craft} from './skills.js'
import {townUse,townGoal} from './standing.js'
import {canCast,fishingGoal} from './fishing.js'
import {isNode} from './harvest.js'
import * as T from './three.js'
import {Choices} from './choose.js'
import {picture,hydrate} from './itemart.js'
import {bearing} from './coach.js'
export function overlay(game){
const {chase,cl,climate,display,dressed,ground,held,here,html,interact,living,remove,ring,select,sound,vec,walled}=game
// The corner picture is the hero as they stand. The painting of their class waits there until it is taken.
let mug={}
const myFace=()=>mug.of===game.model&&mug.url?'background-image:url('+mug.url+');background-size:cover;background-position:center':portrait(game.p.cls)
function sit(){
 const f=game.model?.userData.figure
 if(!f||mug.of===game.model||game.renderer instanceof SoftwareRenderer||game.death||game.ui!=='play')return
 if(mug.next!==game.model){mug.next=game.model;mug.at=game.t+.7}
 if(game.t<mug.at||game.t<game.castLock||game.model.userData.rig.gait>.3)return
 mug={of:game.model,url:likeness(game.model)};game.$('#face').style.cssText=myFace()
}
// The class resource sits under the health bar, with lasting effects beside it.
function drawResource(){
 const r=game.fight.kit.res;let el=game.$('#resource')
 if(!el){game.$('#player .bar').insertAdjacentHTML('afterend','<span id="resource"></span>');game.$('#hud').insertAdjacentHTML('beforeend','<div id="boons" aria-hidden="true"></div>');el=game.$('#resource')}
 if(!el?.style)return
 el.hidden=game.p.level<3;el.className=r.pips?'pips':'';el.style.setProperty?.('--res',r.colour)
 el.innerHTML=(r.pips?'<i></i>'.repeat(r.max):'<i></i>')+'<small>'+r.name+'</small>'
}
// Companions and anyone under protection. A healer taps a name to choose who is mended first.
let partyText=''
// Which cards are open and which have folded into a badge.
const quiet=new Quiet(),shut='<em data-fold aria-label="Hide" role="button">×</em>'
// The left column stacks from the objective down, so no card ever covers another.
let taskBox=null
function stackCards(){
 let above=game.$('#objective')
 if(!above?.offsetHeight||game.run?.crawl?.cine){game.$('#notice').style.top='';return}
 for(const id of ['#event','#bark','#gain','#party']){
  const el=game.$(id);if(!el||el.hidden||!el.offsetHeight)continue
  if(id==='#party'&&opts.hand){
   // The skills are on this side, so the companions move across, under the map and the tools.
   const low=[game.$('#radar'),game.$('#shortcuts')].map(o=>o?.getBoundingClientRect?.().bottom||0)
   el.style.top=Math.max(...low)+18+'px';continue
  }
  // Badges sit side by side. Open cards stack.
  const small=o=>o.classList.contains('badge')||o.classList.contains('folded')
  if(small(el)&&small(above)){el.style.top=above.offsetTop+'px';el.style.left=above.offsetLeft+above.offsetWidth+8+'px'}
  else{el.style.top=above.offsetTop+above.offsetHeight+6+'px';el.style.left=''}
  above=el
 }
 // On a short screen the companions sit two or three abreast, clear of the thumb below them.
 const el=game.$('#party'),pad=game.$('#stick');
 if(el?.offsetHeight&&pad?.offsetHeight&&!el.classList.contains('folded')){
  const n=el.querySelectorAll('button').length,row=el.children[0].offsetHeight+4,room=pad.offsetTop-12-el.offsetTop,wide=[1,2,3].find(k=>Math.ceil(n/k)*row-4<=room)||3
  el.classList.toggle('pair',wide===2);el.classList.toggle('trio',wide===3)
  // Where even one row will not fit, they stand beside the stick instead.
  const tight=Math.ceil(n/wide)*row-4>room,side=opts.hand?'right':'left',beside=pad.offsetWidth+26+(opts.hand?innerWidth-pad.offsetLeft-pad.offsetWidth:pad.offsetLeft)
  el.style.left=el.style.right=''
  if(tight){el.classList.remove('trio');el.style[side]=beside+'px';el.style.top=innerHeight-34-n*row+'px'}
 }
 // The objective's marker keeps off its own card.
 const card=game.$('#objective');taskBox=[card.offsetLeft,card.offsetTop,card.offsetLeft+card.offsetWidth,card.offsetTop+card.offsetHeight]
 // Upright, the chapter banner sits under that column, and under the buttons where the screen is narrow.
 const banner=game.$('#notice'),foot=Math.max(above.offsetTop+above.offsetHeight,innerWidth<480?game.$('#shortcuts')?.getBoundingClientRect?.().bottom||0:0)+10
 banner.style.top=innerHeight>innerWidth&&foot>innerHeight*.39&&!held()&&!game.run?.crawl?.cine?foot+'px':''
}
function tickParty(){
 const list=game.allies(),wide=partyOpen(list,{fight:game.t<game.aggro||!!game.target?.enemy,run:!!game.run,away:opts.away,always:opts.words,asked:game.t<game.askedParty})
 const h=!wide&&list.length?'<button data-act="company" class="badge'+(needy(list)?' low':'')+'" aria-label="Show your companions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.4"/><path d="M2.800 20c.3-4 2.600-6.300 6.200-6.300s5.900 2.300 6.200 6.300M15.500 5a3.300 3.300 0 0 1 0 6.200M17.500 14c2.300.8 3.600 2.800 3.800 6"/></svg></button>':list.map((f,j)=>{
  const share=f.down?0:f.hp/f.max
  return '<button data-act="ward-'+j+'" class="'+(f===game.ward||f.covered>game.t?'chosen ':'')+(f.down?'down':share<.35?'low':'')+'" aria-label="'+f.name+', '+Math.round(share*100)+'% health"><b>'+f.name+'</b><small>'+(f.down?'Down '+Math.ceil(f.down-game.t):f.ally==='Ward'?'Protect':f.ally)+'</small><i style="width:'+Math.round(share*100)+'%"></i></button>'
 }).join('')+(list.some(f=>f.ally!=='Ward')?'<button data-act="order" class="order" aria-label="Party order: '+game.plan+'. Tap to change"><b>'+game.plan+'</b><small>Order</small></button>':'')+(list.length?shut:'')
 let el=game.$('#party');if(!el){if(!list.length)return;game.$('#stick').insertAdjacentHTML('beforebegin','<div id="party"></div>');el=game.$('#party')}
 if(!el?.style)return
 if(h!==partyText){partyText=h;html('#party',h)}
 el.classList?.toggle('folded',!wide&&!!list.length)

}
let boonText=''
function tickResource(){
 const el=game.$('#resource'),r=game.fight.kit.res,full=game.fight.full
 if(!el?.children)return
 if(r.pips)for(let j=0;j<r.max;j++)el.children[j].style.setProperty('--fill',cl(game.fight.res-j,0,1))
 else el.children[0].style.setProperty('--fill',game.fight.res/r.max)
 el.classList.toggle('full',full)
 const boons=[]
 if(game.fight.shield>0)boons.push(['Shield '+Math.ceil(game.fight.shield),'#8fe6ff'])
 const seen=new Set()
 for(const b of game.fight.buffs)if(b.end>game.t&&!seen.has(b.stat)){seen.add(b.stat);boons.push([({pow:'Power',haste:'Haste',crit:'Critical',leech:'Drain',def:'Resist',pet:'Pack'}[b.stat])+' '+Math.ceil(b.end-game.t),'#ffdf8a'])}
 for(const k in game.fight.free)boons.push([k==='next'?'Next skill is free':game.fight.skill(+k).n+' is free',r.colour])
 for(const k in game.fight.boost)boons.push([game.fight.skill(+k).n+' +'+Math.round(game.fight.boost[k]*100)+'%',r.colour])
 const h=boons.slice(0,4).map(([n,c])=>'<span style="--tone:'+c+'">'+n+'</span>').join('')
 if(h!==boonText){boonText=h;html('#boons',h)}
}
const radar=game.$('#compass').getContext('2d')
const skyIcons={sun:'M12 7a5 5 0 1 0 .01 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2',moon:'M20 14A9 9 0 1 1 10 4a7 7 0 0 0 10 10z',rain:'M7 14a5 5 0 1 1 1-9 6 6 0 0 1 11 3 3 3 0 0 1-1 6zM8 17l-1 4m6-4-1 4m6-4-1 4',storm:'M7 14a5 5 0 1 1 1-9 6 6 0 0 1 11 3 3 3 0 0 1-1 6M13 11l-3 6h4l-2 6',snow:'M12 2v20M3 7l18 10M3 17 21 7M9 3l3 3 3-3M9 21l3-3 3 3',haze:'M3 7h13m3 0h2M3 12h4m3 0h11M3 17h11m3 0h4'}
let skyShown=''
function showSky(){
 const kind=climate.report.kind,name=game.run?'':({rain:'rain',storm:'storm',firestorm:'storm',snow:'snow',blizzard:'snow',mist:'haze',dust:'haze',ash:'haze'})[kind]||(climate.night>.6?'moon':'sun')
 if(name===skyShown)return
 skyShown=name;game.$('#sky').hidden=!name
 if(name)html('#sky','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+skyIcons[name]+'"/></svg>')
}
function hunterModel({tier,...q}){const g=dressed({...q,gear:q.gear||Object.fromEntries(slots.map(s=>[s,{slot:s,tier,rarity:3,level:60}]))});g.scale.multiplyScalar(1.12);return g}
// What the button by the thumb would do here. The thing being followed comes first.
function offerUse(aim){
 const want=e=>game.dist(e,game.p)+(e.paws?4:e.folk?1.6:0)-(e===aim?4:0)
 game.looting=game.run&&!game.run.deep?game.run.crawl?.use()||null:game.run?.crawl.use()||game.near.filter(e=>e.poi&&e.poi!=='shoal'&&!e.dead&&!e.mute&&!e.duty&&game.dist(game.p,e)<4.8&&usable(game.p,e,!!game.target||game.t<game.aggro)).sort((a,b)=>want(a)-want(b))[0]
 if(!game.run)game.looting=requestUse(game.p,game.entities,()=>game.openPanel('Requests'))||bondUse(game.p,game.entities,()=>game.openPanel('Bonds'))||game.looting
 if(game.run?.deep&&!game.looting&&game.harvest.h.shore(game.p)&&!game.harvest.job){const e=game.near.filter(e=>e.poi==='shoal').sort((a,b)=>game.dist(a,game.p)-game.dist(b,game.p))[0];if(e&&game.dist(e,game.p)<8)game.looting={x:game.p.x,z:game.p.z,prompt:game.harvest.refuse(e)?e.name+' · Fishing '+skillGates[e.i]:'Fish here',use:()=>game.harvest.begin(e)}}
 if(!game.run&&game.p.standing?.task)game.looting=townUse(game.p,townGoal(game.p,game.entities,game.lodging,living.fest),()=>game.openPanel('Standing'))||game.looting
 if(!game.run&&canCast(game.p,here())&&(!game.looting||fishingGoal(game.p)))game.looting={x:game.p.x,z:game.p.z,prompt:'Fish here',use:()=>{const e=game.near.find(e=>e.poi==='shoal'&&e.i===here());fishingGoal(game.p)?game.openPanel('Fishing'):e&&game.harvest.begin(e)}}
}
function goTo(e,act,stop=isNode(e)?4:e.folk||e.cls!=null?2.6:3.4){
 game.harvest.stop();game.trip=null
 if(game.dist(game.p,e)<=Math.max(stop+.1,act?4.7:0))return act?.()
 select(null);game.trip={e,act,stop,best:1e9,since:game.t}
}
function walkOver(dt){
 const {e,act,stop}=game.trip,d=game.dist(game.p,e)
 if(e.dead||e.away||e.wait){game.trip=null;return false}
 if(d<game.trip.best-.3){game.trip.best=d;game.trip.since=game.t}
 const on=d>stop+.05&&chase(game.p,e,6.6,dt,stop);game.p.angle=Math.atan2(e.x-game.p.x,e.z-game.p.z)
 if(d<=stop+.1){game.trip=null;act?.();return false}
 if(game.t-game.trip.since>2){game.trip=null;if(d<4.7&&act)act();else game.notify('The way is blocked.');return false}
 return on
}
// A ring on the ground around what the hero is walking to or working on.
function ringAim(){
 const e=game.trip?.e||(game.harvest.job?.skill==='hunt'?null:game.harvest.job?.e)
 if(game.aim&&(game.aim.e!==e||game.aim.ring.parent!==game.scene)){remove(game.aim.ring);game.aim=null}
 if(!e||e.spent)return
 if(!game.aim){const o=ring(new T.Color(e.skill?craftSkills[e.skill].tint:'#ffd98a').getHex(),1.25,.8);game.scene.add(o);game.aim={e,ring:o}}
 game.aim.ring.position.set(e.x,(e.poi==='shoal'?e.water??2.42:ground(e.x,e.z))+.1,e.z);game.aim.ring.scale.setScalar((e.skill==='wood'?1.15:1.45)+.07*Math.sin(game.t*5))
}
const useText=e=>e.prompt||(game.news.has(e)&&'Talk to '||e.verb&&e.verb.trim()+' '||({guide:'Talk to ',find:'Collect ',herb:'Gather ',chest:'Open ',cave:'Enter ',scout:'Survey ',camp:'Rest at ',rescue:e.empty?'Search ':'Help ',vault:'Inspect ',folk:'Talk to ',drain:'Enter '})[e.poi])+e.name.replace(/^(The|An?|Claw) /,a=>a.toLowerCase())
// What lies under a finger: the closest enemy, person, place, tree, rock or shoal. A tree answers all the way up.
function under(x,y){
 let best=null,score=1e6
 for(const e of game.t<game.aggro?game.near:[...game.near,...game.fallen.filter(f=>f.body?.m&&!f.gone&&!f.body.done).map(f=>f.body)]){
  if(!e.m||e.wait||(!e.enemy&&!e.poi))continue
  if(game.dist(game.p,e)>4.8&&(e.secret&&!e.found||e.poi==='dig'&&!game.p.trail?.won))continue
  const tall=e.skill==='wood'&&!e.spent
  for(const h of tall?[.97,2.3,3.6]:[e.boss?2:e.poi==='shoal'?(e.water??2.4)+.05-(e.water==null?e.m.position.y:0):.97]){
   vec.set(e.x,e.m.position.y+h,e.z).project(game.camera)
   if(vec.z>1||vec.z<0)continue
   const d=Math.hypot((vec.x+1)*.5*innerWidth-x,(1-vec.y)*.5*innerHeight-y)
   if(d<Math.max(30,innerHeight*(e.boss?2.4:1.3)/Math.max(1,game.camera.position.distanceTo(e.m.position)))&&d<score){best=e;score=d}
  }
 }
 return best
}
const enter=e=>{game.looting=e;interact()}
const inspect=e=>game.notify(isNode(e)?game.harvest.examine(e):e.enemy?e.name+': level '+e.level+', '+Math.ceil(e.hp)+' of '+e.max+' health.':e.name+', '+Math.round(game.dist(game.p,e))+' metres away.',4200)
function work(e,o){if(o?.keep&&e.spent)e=game.harvest.next(e)||e;const no=game.harvest.refuse(e,o?.method);no?game.notify(no,2600):goTo(e,()=>game.harvest.begin(e,o))}
// Every choice for what is under the finger. The first is what a tap does.
const menu=new Choices({get root(){return game.$('#play')},sound,find(x,y,ask){
 if(game.ui!=='play'||game.screen||walled()||game.death||held()||game.t<game.aggro||game.target?.active)return null
 const e=under(x,y);if(!e||e.secret&&!e.found||ask)return e&&!(e.secret&&!e.found)?[]:null
 if(e.poi==='body')return [['Skin',e.name,craftSkills.hunt.tint,()=>goTo(e,()=>game.harvest.skin(e),2.6)],['Walk here','','',()=>goTo(e,null,2.4)]]
 const node=isNode(e),tone=e.enemy?'#ffd84a':e.folk||e.cls!=null?'#ffe98a':'',list=[]
 if(node){
  const s=craftSkills[e.skill]
  for(const {0:verb,1:what,2:o} of game.harvest.choices(e))list.push([verb,what,s.tint,()=>{craft(game.p).chose=1;work(e,o)}])
  list.push(['Examine',e.name,s.tint,()=>inspect(e)],['Open',s.n,s.tint,()=>game.openPanel('Trades',e.skill)])
 }else{
  if(e.pal)list.push(['Pet',e.name,tone,()=>goTo(e,e.use,2)])
  else if(e.enemy)list.push(['Attack',e.name,tone,()=>select(e)])
  else if(!e.mute&&!e.duty&&game.dist(game.p,e)<45&&usable(game.p,e,false)){const {0:verb,1:what=''}=useText(e).split(/ (?=[^ ]*[A-Z])(.*)/s);list.push([verb,what,tone,()=>goTo(e,()=>enter(e))])}
  list.push(['Examine',e.name,tone,()=>inspect(e)])
 }
 list.splice(-1,0,['Walk here','','',()=>goTo(e,null,2.4)])
 return list
}})
function guideTick(){
 if(game.offer&&(game.t>game.offerUntil||!game.p.inventory.includes(game.offer)))game.offer=null
 // The offer waits its turn while someone is being heard.
 const heard=!game.$('#bark').hidden||!!(game.target&&game.p.progress[0]<3&&!game.p.trial)
 if(game.offer&&heard)game.offerUntil=Math.max(game.offerUntil,game.t+8)
 display('gain',!!game.offer&&!heard)
 if(game.offer){const up=game.offer.ilvl-(game.p.gear[game.offer.slot]?.ilvl||0),swap=leanSwap(game.p,game.p.gear[game.offer.slot],game.offer);const line=shut+picture(game.p.cls,game.offer)+'<small>Better gear</small><b>'+game.offer.name+'</b><span>+'+up+' item level · Equip</span>'+(swap.length?'<small class="swap">'+swap.map(s=>'<i class="'+(s[0]==='+'?'more':'less')+'">'+s+'</i>').join('')+'</small>':'');if(game.$('#gain').dataset.item!==line){game.$('#gain').dataset.item=line;html('#gain',line);hydrate(game.$('#gain'))}}
 const next=game.$('#notice').textContent||game.run||game.looting||game.offer&&!heard?'':nextLesson(game.p,{region:here(),loot:game.p.inventory.length>0&&!game.offer,fighting:!!game.target&&game.dist(game.p,game.target)<game.range()+2,busy:!!game.target||game.t<game.aggro})
 if(next!==game.hint){game.hint=next;game.$('#coach').className='at-'+game.hint;game.$('#hud').dataset.hint=game.hint}
 game.text('#coach',direction(game.hint,game.keyboard,game.fight.skill(1).n))
}
// A marker over the objective, or an arrow at the edge when it is out of view.
function wayfind(){
 const el=game.$('#way'),d=game.goal?game.dist(game.p,game.goal):0
 const on=!!game.goal&&!game.target&&d>4.7
 el.hidden=!on;if(!on)return null
 vec.set(game.goal.x,ground(game.goal.x,game.goal.z)+3.2,game.goal.z).applyMatrix4(game.camera.matrixWorldInverse)
 const at=bearing(vec,game.camera.aspect,game.camera.fov,innerWidth,innerHeight)
 // It drops just below the objective card instead of printing over it.
 const rise=at.edge?20:40
 if(taskBox&&at.x>taskBox[0]-16&&at.x<taskBox[2]+16&&at.y>taskBox[1]&&at.y-rise<taskBox[3])at.y=taskBox[3]+rise+4
 el.style.transform='translate('+Math.round(at.x)+'px,'+Math.round(at.y)+'px) translate(-50%,'+(at.edge?-50:-100)+'%)'
 el.classList.toggle('afar',at.edge);el.lastElementChild.style.transform='rotate('+(at.edge?at.turn:Math.PI/2)+'rad)'
 game.text('#way span',Math.round(d)+' m');return at
}
return {myFace,sit,drawResource,quiet,shut,stackCards,tickParty,tickResource,radar,showSky,hunterModel,offerUse,goTo,walkOver,ringAim,useText,under,enter,work,
  menu,guideTick,wayfind}
}
