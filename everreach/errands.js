// Tasks: what to do next, bounties, side quests, chapters, and what they pay.
// Split off from main.js, which hands over what it shares in `game`.
import {pinned,track,untrack} from './trail.js'
import {huntLine,isQuarry} from './hunts.js'
import {tradeGoal} from './trades.js'
import {fishingGoal} from './fishing.js'
import {errand,choice as settled} from './requests.js'
import {bondGoal} from './pacts.js'
import {townGoal,credit} from './standing.js'
import {bounties,bountyText,affixes,bountyLevel,bountyShare,bountyEvent,herbName} from './bounties.js'
import {contract,contractEvent} from './contracts.js'
import {beasts,rare,courier,ruins,chapter,finds,land,levels,keepers,need,kinds,foeHp} from './lore.js'
import {courierStep,afterCellar} from './opening.js'
import {valeTask} from './vale.js'
import {ninthAt,ninth,ninthName} from './ninth.js'
import {tales} from './story.js'
import {againLeads,againBook} from './encores.js'
import {requests} from './requesttext.js'
import {upgrade} from './skills.js'
import {note as noteLocal} from './taskbooks.js'
import {slots,give,price,openTier,temper} from './gear.js'
import {gainsAt} from './kit.js'
import {bossTwist} from './weekly.js'
import * as T from './three.js'
import {picture,hydrate} from './itemart.js'
import {edible,purseShare} from './oddities.js'
import {lootNote} from './inscriptions.js'
import {learn} from './coach.js'
import {tints} from './tints.js'
import {roadArm} from './families.js'
import {setDial} from './sunvale.js'
export function errands(game){
const {beyondTown,btn,cinematic,companion,dismiss,display,fieldParty,ground,here,living,makePlayer,pos,removeUnit,restat,sound,unit,updateNear,validSpot}=game
// Something that is down for the moment is still worth walking to, and says when it is back.
const back=e=>e&&e.wait>game.t?' · Back in '+Math.ceil(e.wait-game.t)+' s':''
const standingOr=(list,up)=>nearestOf(list.filter(up))||list.filter(e=>e.wait>game.t).sort((a,b)=>a.wait-b.wait)[0]
const nearestOf=arr=>arr.sort((a,b)=>game.dist(game.p,a)-game.dist(game.p,b))[0]
// The one thing the hero has chosen to follow, in whichever land it lies. Nothing chosen means the story.
function followed(i=here()){
 if(game.run)return
 const pin=pinned(game.p);if(pin){const who=pin.key&&game.entities.find(e=>e.key===pin.key&&!e.away);return [pin.n,pin.say||'Your marker',who||pin]}
 const living_=game.entities.filter(b=>b.i===i&&!b.dead&&!b.wait&&!b.event)
 const k=game.p.hunt?.track&&game.p.hunt.task;if(k){const to=quarries();return ['Long hunt',huntLine(game.p)+back(to),to||pos(k.i)]}
 const other=tradeGoal(game.p,i,living_,nearestOf)||fishingGoal(game.p)||errand(game.p,game.entities)||bondGoal(game.p,game.entities)||townGoal(game.p,game.entities,game.lodging,living.fest)
 if(other)return other
 const r=Number.isInteger(game.p.trackAt)?game.p.trackAt:i,all=game.entities.filter(b=>b.i===r&&!b.dead&&!b.event),up=b=>!b.wait
 const hunt=game.p.trackBounty&&!game.p.trackSide&&bounties(game.p,r).find(b=>b.type===game.p.trackBounty)
 if(hunt)return bountyTask(hunt,all)
 if(game.p.trackSide&&!contract(game.p,r).done)return sideTask(r,all)
}
const quarries=()=>standingOr(game.entities.filter(e=>isQuarry(game.p,e)&&!e.dead&&!e.event),e=>!e.wait)
function bountyTask(hunt,all=game.entities.filter(b=>b.i===hunt.i&&!b.dead&&!b.event)){
 const [n,d]=bountyText(hunt,words),up=b=>!b.wait,is=f=>standingOr(all.filter(f),up)
 const to=hunt.type==='champion'?is(e=>e.champion):hunt.type==='gather'?is(e=>e.poi==='herb'):hunt.type==='parcel'?game.entities.find(e=>e.poi==='guide'&&e.i===hunt.to):hunt.type==='delve'?all.find(e=>e.poi==='cave'):is(e=>e.enemy&&!e.boss&&!e.elite&&(hunt.type!=='cull'||e.name===beasts[hunt.i]))
 return [n,(hunt.type==='break'?'Tap '+game.fight.skill(6).n+' before an enemy’s bar is full':hunt.type==='champion'?'Hunt the '+affixes[hunt.affix].n.toLowerCase()+' champion':d)+(hunt.goal>1?' · '+hunt.count+'/'+hunt.goal:'')+back(to),to]
}
function sideTask(i,all=game.entities.filter(b=>b.i===i&&!b.dead&&!b.event)){
 const q=contract(game.p,i),event=q.event
 const to=standingOr(all.filter(b=>event==='kill'?b.name===beasts[i]:['rare','boss','elite'].includes(event)?b[event]:b.poi===({courier:'guide',dungeon:'cave'}[event]||event)),b=>!b.wait)
 return [q.name,({kill:'Hunt '+plural(i),rare:'Hunt '+rare[i],elite:'Defeat a Shard Warden',courier:'Speak to '+courier[i],dungeon:'Finish '+ruins[i],camp:'Visit the camp',scout:'Survey the lookout',rescue:'Help the traveller'}[event]||q.detail)+(q.goal>1?' · '+q.count+'/'+q.goal:'')+back(to),to]
}
const tracking=(kind,id,at)=>kind==='bounty'&&game.p.trackBounty===id&&(game.p.trackAt??at)===at
const nextTask=(i=here())=>followed(i)||storyTask(i)
function storyTask(i=here()){
 const n=game.p.progress[i],a=game.entities.filter(b=>b.i===i&&!b.dead&&!b.wait&&!b.event),nearest=nearestOf
 // With every beast down for the moment, the marker waits where the next one returns.
 const prey=()=>standingOr(game.entities.filter(b=>b.i===i&&b.enemy&&!b.dead&&!b.event&&b.name===beasts[i]),b=>!b.wait)
 if(i===0&&!game.p.trial&&n<8)return courierStep(game.p,valeTask(game.p,k=>k==='wolf'?nearest(a.filter(b=>b.pack))||nearest(a.filter(b=>b.enemy&&b.name===beasts[0])):k==='clue'?a.filter(b=>b.poi==='find').sort((x,y)=>x.j-y.j)[0]:a.find(b=>b.poi===k)))
 if(game.p.trial)return tierHunt('The eight orders')
 const trailTo=ninthAt(game.p),scene=(tales[i]&&n<8||trailTo===i||againLeads(game.p,i))&&game.tale.task(i)
 if(scene)return [game.tale.bookAt(i)===ninth?ninthName:tales[game.tale.bookAt(i)]?.name||chapter[i],scene.line,scene.to==='guide'||scene.to==='cave'?a.find(b=>b.poi===scene.to):scene.to==='beast'?prey():scene.to]
 if(n<3)return [chapter[i],'Defeat '+plural(i)+' · '+n+'/3',prey()]
 if(n<6)return ['Recovered traces',finds[i]+' · '+(n-3)+'/3',nearest(a.filter(b=>b.poi==='find'))]
 if(n===6)return ['The courier’s word','Speak to '+courier[i],a.find(b=>b.poi==='guide')]
 if(n===7)return ['At the cave','Defeat the Warden or clear '+ruins[i],a.find(b=>b.poi==='cave')]
 if(trailTo!=null)return [ninthName,(trailTo?'Follow the trail to ':'Return to ')+land[trailTo],pos(trailTo)]
 const east=i===0&&afterCellar(game.p,pos(1));if(east&&game.p.level<16)return east
 if((game.p.level<60||game.p.maxTier>=i+1)&&!game.p.bosses.includes(i)&&game.p.level>=levels[i+1]-1)return ['Keeper hunt','Defeat '+keepers[i],a.find(b=>b.boss)]
 const j=game.p.progress.findIndex(n=>n<8),next=j<0?60:levels[j]
 if(j>=0&&game.p.level>=next)return [land[j]+' · Level '+next,'Reach the next region',pos(j)]
 if(game.p.level===60)return tierHunt('Eight orders')
 // Too early to move on: the work of this land leads the way there.
 const work=[!contract(game.p,i).done&&sideTask(i),...bounties(game.p,i).map(b=>bountyTask(b))].find(w=>w&&w[2])||['','Hunt '+plural(i),prey()]
 return [j<0?'The last ascent · Level 60':land[j]+' · Level '+next,'Until then: '+work[1],work[2]]
}
// At 60 the keeper of the highest open tier is the one to hunt outdoors.
const tierHunt=title=>{const e=game.entities.find(e=>e.boss&&e.i===game.p.maxTier-1);return [title,'Defeat '+keepers[game.p.maxTier-1]+' or open Challenges for tier '+game.p.maxTier+' gear'+back(e),e]}
const unheard=i=>[i*2,i*2+1].find(n=>settled(game.p,n)&&!game.p.requests?.visits?.[n])
const asking=e=>e.folk?[e.i*2,e.i*2+1].find(n=>requests[n]?.speaker===e.name&&!settled(game.p,n)&&!game.p.requests?.visits?.[n]&&game.p.requests?.active!==n):undefined
const waitsOn=e=>storyTask(e.i)[2]===e||game.p.bounties?.some?.(l=>l?.some?.(b=>b.type==='parcel'&&b.to===e.i))||(game.p.contracts?.[e.i]||e.i===here())&&!contract(game.p,e.i).done&&contract(game.p,e.i).event==='courier'
function hasNews(e){
 if(game.run||e.dead||e.wait||e.away||e.enemy||e.ally||e.prop||e.poi!=='guide'&&!e.folk)return false
 // The first steps of the story come before anyone else's errands.
 if(e.i===0&&!game.p.trial&&game.p.progress[0]<3)return storyTask(0)[2]===e
 return e.poi==='guide'?!!waitsOn(e)||unheard(e.i)!=null:asking(e)!=null||storyTask(e.i)[2]===e
}
// Talking to them opens what they have to say. Somebody who also trades does so the next time.
const asked=new Set()
function hearOut(e){
 const n=e.poi==='guide'?waitsOn(e)?null:unheard(e.i):asked.has(game.p.id+e.name)||!hasNews(e)?null:asking(e)
 if(n==null)return false
 if(e.poi==='guide')track(game.p,'request',n);else asked.add(game.p.id+e.name)
 game.looting=null;display('use',false);game.openPanel('Requests',{first:n});return true
}
function upgradesReady(){
 const list=Object.values(game.p.gear).filter(i=>i&&upgrade(game.p,i).ready),key=i=>i.slot+i.name+(i.plus||0)
 if(game.able?.p!==game.p){game.able={p:game.p,told:new Set(list.map(key))};return}
 const fresh=list.filter(i=>!game.able.told.has(key(i)));for(const i of fresh)game.able.told.add(key(i))
 const {0:i}=fresh;if(i)game.notify('You have enough to upgrade '+i.name+' to +'+((i.plus||0)+1)+(fresh.length>1?' and '+(fresh.length-1)+' more':'')+'. Open Skills to do it.',4600)
}
const plural=i=>i===0?'Briarwolves':beasts[i]+'s'
// What each kind of quest pays. The journal shows the same numbers.
const bountyPay=b=>{const at=bountyLevel(game.p,b.i,levels);return {xp:need(at)*bountyShare[b.type],gold:at*5+15}}
const sidePay=(i,final)=>({xp:need(Math.min(game.p.level,levels[i+1]-1))*(final?.34:.088),gold:levels[i]*4+5})
const chapterPay=i=>({xp:need(game.p.level)*.82,gold:30+levels[i]})
const payText=(pay,...extra)=>[game.p.level<60&&pay?.xp?Math.round(pay.xp*(game.p.fast?4:1)).toLocaleString('en')+' XP':'',pay?.gold?Math.round(pay.gold)+' gold':'',...extra].filter(Boolean).join(' · ')
function bounty(event,i=here()){
 if(game.run&&!['delve','break'].includes(event.type))return
 const done=bountyEvent(game.p,event,game.run?game.run.i:i)
 for(const b of done){
  credit(game.p,b.i);noteLocal(game.p,b.i,'bounty')
  const {0:name}=bountyText(b,words)
  const pay=bountyPay(b);earn(pay.xp,pay.gold);if(game.p.level===60)game.addMarks(1)
  for(const e of game.entities)if(e.poi==='herb'&&b.type==='gather'&&e.i===b.i)e.dead=true
  sound('discover');game.announce(name,b.cache?'Bounty complete · Keeper’s cache earned':'Bounty complete',3000)
  if(b.cache)game.p.caches=(game.p.caches||0)+1
  if(game.p.trackBounty===b.type&&(game.p.trackAt??b.i)===b.i)untrack(game.p)
 }
 if(done.length){if(!game.run)placeBounties(i);game.save()}
}
const words={beasts,land,courier,ruins,keepers,plural:i=>plural(i)}
// Champions and herbs exist only while a bounty asks for them.
function placeBounties(i=here()){
 if(game.p.trial&&!game.p.zones.includes(i))return
 game.bountyRegion=i
 const spots=[[24,30],[-30,22],[34,-12],[-18,-34],[14,-42],[-40,6]]
 for(const b of bounties(game.p,i)){
  if(b.type==='champion'&&!game.entities.some(e=>e.champion&&e.i===i&&!e.dead)){
   const [x,z]=spots[b.spot%6]
   unit({...beyondTown(i,x,z,6),i,enemy:true,champion:true,affix:b.affix,level:bountyLevel(game.p,i,levels),kind:(kinds[i]+2)%4,name:b.name,factor:2.6,force:1.2})
  }
  if(b.type==='gather'&&!game.entities.some(e=>e.poi==='herb'&&e.i===i&&!e.dead))for(let j=b.count;j<b.goal;j++){
   const a=b.spot+j*1.7,r=16+j*6;unit({...validSpot(pos(i,r*Math.sin(a),r*Math.cos(a))),i,poi:'herb',name:herbName(i)})
  }
 }
}
function openCache(){
 if(!game.p.caches)return
 const weak=slots.map(s=>[s,game.p.gear[s]?.ilvl||0]).sort((a,b)=>a[1]-b[1]).slice(0,4)
 game.dialog('Keeper’s cache','<p>Choose what the smith makes for you. It arrives as a rare piece at your level, sometimes epic.</p><div class="cacheSlots">'+weak.map(([s,n])=>btn('cache-'+s,s.charAt(0).toUpperCase()+s.slice(1)+'<small>'+(n?'Worn: item level '+n:'Empty')+'</small>','tile')).join('')+'</div>',true)
}
function objective(i,event){
 const result=contractEvent(game.p,i,event)
 if(!result)return false
 const current=contract(game.p,i)
 const pay=sidePay(i,result.final);earn(pay.xp,pay.gold)
 if(result.final){if(game.p.trackSide)untrack(game.p);loot({rarity:2,level:Math.min(game.p.level+2,levels[i+1]+2)})}
 // The courier's trail comes first. The letters wait in the journal until it is told.
 if(i!==0||game.p.trackSide||result.final||game.p.progress[0]>7)game.announce(result.name,result.final?'Contract complete · Rare gear earned':current.detail,3900)
 return true
}
// Hero and companions raise their weapons together. Foes cut it short.
function cheer(delay=.35){
 game.model.userData.gesture={kind:'triumph',start:game.t+delay,length:1.9}
 for(const e of game.near)if(e.ally&&e.m&&!e.down&&game.dist(e,game.p)<14)e.m.userData.gesture={kind:'triumph',start:game.t+delay+.1+Math.random()*.35,length:1.7}
}
function earn(xp,gold=0){
 game.p.gold+=Math.round(gold);if(game.p.level===60)return
 game.p.xp+=Math.round(xp*(game.p.fast?4:1));let old=game.p.level
 while(game.p.level<60&&game.p.xp>=need(game.p.level)){game.p.xp-=need(game.p.level);game.p.level++}
 if(old!==game.p.level){
  const gained=game.p.level===60?['Tier hunts unlocked']:[]
  for(let l=old+1;l<=game.p.level;l++)for(const g of gainsAt(game.p,l))gained.push(g.kind==='point'?'Talent point earned':g.kind==='tech'?'Technique: '+g.name:'New skill: '+g.name)
  if(game.p.level===60)game.p.xp=0
  if(gained.length)game.changes=true
  restat();game.p.hp=game.st.maxHp;game.refreshUI();game.sting('level');cheer();ascend(1,1.15,2.3,6)
  game.announce('Level '+game.p.level,gained.length?gained.slice(0,2).join(' · '):'Health restored',gained.length>1?4200:3000)
  if(game.p.level===60&&!game.run){for(let e of game.entities.filter(e=>e.boss)){e.level=60;e.max=e.hp=Math.round(foeHp(60)*(11+e.i*1.85));e.dmg=81*(1.5+e.i*.16);e.locked=e.i+1>game.p.maxTier;e.affix=bossTwist(game.p,e.i);if(e.m)removeUnit(e)}}
 }
}
// What looking around is worth: a share of a level, counted at the level of the land it was found in. Answers the words for it.
function explored(i,share){
 if(game.p.level===60)return ''
 const xp=Math.round(share*need(Math.min(game.p.level,levels[i+1]-1)));earn(xp);return ' · '+(xp*(game.p.fast?4:1)).toLocaleString('en')+' XP'
}
// Painted light climbs around the hero: gold for a level, the item's own colour for a fine find.
function ascend(hue,scale=1,length=1.9,spark=6){
 if(!game.model)return
 const o=new T.Vector3(game.p.x,ground(game.p.x,game.p.z),game.p.z)
 game.spells.event({rise:true,origin:o,target:o,focus:game.model,hue,spark,scale,start:game.t,land:game.t,end:game.t+length})
}
// A find is shown, not just named.
function found(item,note=''){
 game.notify('Found '+item.name+note,3200);const e=game.$('#toast');e.insertAdjacentHTML('afterbegin',picture(game.p.cls,item));e.insertAdjacentHTML('beforeend','<small>Open Gear to compare</small>');e.classList.add('withArt','r'+(item.rarity||0));hydrate(e)
}
function loot(opts={},quiet=false){
 const item=give(game.p,opts)
 if(game.odd()==='purse'&&edible(game.p,item)){game.p.inventory.splice(game.p.inventory.indexOf(item),1);const n=Math.round(price(item)*purseShare);game.p.gold+=n;sound('coin');game.floatAt(game.p,'Eaten · +'+n+' gold','#ffd76a',2.7);return item}
 game.changes=true;sound('loot'+Math.min(3,Math.max(0,item.rarity??1)));if(item.rarity>2)ascend(item.rarity===4?0:3,.8,1.6,6);if(!offerGear(item)&&!quiet)found(item,lootNote(game.p,item));return item
}
// Offer a plain upgrade on the spot. Set pieces and legendaries stay a choice for the bag.
function offerGear(item){
 const worn=game.p.gear[item.slot]
 if(game.run||item.tier||item.suit||item.arm||worn?.tier||worn?.suit||worn?.arm||worn?.rarity===4||item.ilvl<=(worn?.ilvl||0))return false
 game.offer=item;game.offerUntil=game.t+(game.p.kills===1?18:10);return true
}
function wearOffer(){
 const n=game.p.inventory.indexOf(game.offer);game.offer=null
 if(n<0)return
 const [item]=game.p.inventory.splice(n,1),worn=game.p.gear[item.slot]
 if(worn)game.p.inventory.splice(n,0,worn)
 game.p.gear[item.slot]=item;if(!game.p.inventory.some(i=>i.ilvl>(game.p.gear[i.slot]?.ilvl||0)))game.changes=false
 const tier=openTier(game.p)
 sound('equip');gearChanged();game.flash(game.p,0xffdd7c,1.6);learn('bag');game.notify(item.name+' equipped'+(tier?'. Tier '+tier+' is open.':''),tier?4000:1600)
}
function gearChanged(){
 if(game.p.maxTier>game.seenTier){if(game.selectedTier===game.seenTier)game.selectedTier=game.p.maxTier;game.seenTier=game.p.maxTier}
 if(game.role()!=='Healer')game.ward=null
 const prev=game.st,kit=game.fight.kit;restat();if(game.fight.kit!==kit)for(const f of game.friends.filter(f=>f.leaves))dismiss(f)
 game.p.hp=Math.max(1,Math.min(game.st.maxHp,game.p.hp+game.st.maxHp-prev.maxHp));makePlayer()
 for(const e of game.entities)if(e.boss&&!game.run){e.locked=game.p.level===60&&e.i+1>game.p.maxTier;if(game.p.level===60&&e.hp===e.max)e.affix=bossTwist(game.p,e.i)}
 const rematch=game.run?!game.run.solo&&game.role()!==game.run.role:!!game.p.fieldParty
 for(const e of game.friends.filter(e=>e.pet&&!e.leaves||rematch&&!e.pet&&!e.guest&&e.ally!=='Ward')){removeUnit(e);game.entities.splice(game.entities.indexOf(e),1);game.friends.splice(game.friends.indexOf(e),1)}
 if(rematch){if(game.run)game.matchTeam();else fieldParty()}companion();updateNear();game.refreshUI();game.save()
 const left=Math.floor(game.p.level/2)-game.p.talents.reduce((a,b)=>a+b,0)
 const badge=game.$('#nav .count');if(badge){badge.textContent=left;badge.hidden=left<1}
}
// A second chapter is over: gold, something rare, and how it ended.
function encoreEnds(i){const l=game.p.level;earn(.12*need(l),60+l*22);loot({rarity:3,level:l});game.save();const h=game.p;setTimeout(()=>{if(game.p===h&&game.ui==='play'&&!game.run&&!game.screen)cinematic(againBook+i,true)},4200)}
function finishChapter(i,show=true,how='elite'){
 if(game.p.progress[i]!==7||!game.tale.ends(i,how))return false
 game.p.progress[i]=8;game.p.completed.push(i);game.gifts.push(['You earned the '+tints[i].name+' dye','Open your gear and choose Appearance and dyes to wear it.']);const pay=chapterPay(i);earn(pay.xp,pay.gold);const arm=roadArm(game.p,i);loot(arm||{level:game.p.level,rarity:2,slot:'weapon'});temper(game.p);setDial(game.p.completed.length);game.save();if(show)cinematic(i,true)
 return true
}
return {back,followed,quarries,bountyTask,sideTask,tracking,nextTask,storyTask,waitsOn,hasNews,asked,hearOut,upgradesReady,plural,bountyPay,sidePay,chapterPay,
  payText,bounty,words,placeBounties,openCache,objective,cheer,earn,explored,ascend,found,loot,wearOffer,gearChanged,encoreEnds,finishChapter}
}
