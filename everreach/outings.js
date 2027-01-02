// Everything with an entrance and a result: dungeons, Tower, Arena, Raid, the dinner, and their victories.
// Split off from main.js, which hands over what it shares in `game`.
import {settle as settleBook,pages as bookPages,bookCape,claim as claimPrizes} from './taskbooks.js'
import {land,arenaModes,seconds,secondKinds,kinds,beasts,levels,need,ruins,keepers,finding,rare} from './lore.js'
import {catalog} from './collections.js'
import {weekEvent,weekMarks,weekGold,weekBonus,weekly,weekText,daysLeft,floorTwist} from './weekly.js'
import {nextPiece,roadPiece,ofMode,luckyPiece,troves} from './troves.js'
import {hasArm,luckyArm,roadArm,armOfMode,arsenal} from './families.js'
import {weeklyTint,grantTint,tints} from './tints.js'
import {lay as layBets,settle as settleBets} from './boasts.js'
import {waves,courtWave,muster as gather} from './raid.js'
import {openOmen,omenTraits,omenScale,bestOmen,clearOmen} from './omens.js'
import {summon,fleshed} from './beasts.js'
import {hallRun} from './echoes.js'
import {raise as rise} from './party.js'
import * as T from './three.js'
import {openCourt} from './courts.js'
import {gems} from './halls.js'
import {SoftwareRenderer} from './software.js'
import {dressScene} from './paint.js'
import {calm} from './settings.js'
import {remark} from './talk.js'
import {climb} from './spire.js'
import {orders,legendName,look,slots,mantle,give,adopt,temper} from './gear.js'
import {muster} from './strife.js'
import {vale} from './vale.js'
import {buildCellar,entry} from './cellar.js'
import {feel} from './feel.js'
import {buildDelve} from './delve.js'
import {keeperFight} from './keeperfights.js'
import {wayOf,ways as waysDown,underLevel} from './undermere.js'
import {provingLevel,trials,provingOf,provingRun,provingWon,provenItem,clockText,provenId} from './proving.js'
import {NightSky,nightLevel,nightOf,nightRun,nightWon} from './longnight.js'
import {opensAt} from './opens.js'
import {trophyHall,placed as hallPlaced,choices as hallChoices} from './trophyhall.js'
import {gearOf,showCape} from './wardrobe.js'
import {wearRelics} from './relicwear.js'
import {invited,coachLand,finish as settleDinner,endings as dinnerEnds,dinnerDye} from './masks.js'
import {manor} from './manor.js'
import {nextBout,Stands,watchRun,arenaRun,settleBet,rankOf as arenaRank,arenaWon,ranks as arenaRanks,Fan,pipModel} from './ladder.js'
import {capeName,craft} from './skills.js'
import {Pals} from './pal.js'
import {makeBeast} from './models.js'
import {known as wordParts,learnWord,spoken as wordSaid,words as wordBook} from './words.js'
import {dungeonShare} from './bounties.js'
import {relicDrop,markGain,seekSun,sunText,omenRelic,strayRelic} from './rewards.js'
import {unveil} from './reveal.js'
import {picture,hydrate} from './itemart.js'
export function outings(game){
const {attack,bounty,btn,budget,chase,cheer,cinematic,cl,clearUnits,companion,cue,damage,display,dressed,drop,earn,explored,finishChapter,gearChanged,goDown,
  here,holdFocus,html,hurt,hurtAlly,int,loot,makePlayer,move,nearestEnemy,objective,populate,ranks,remove,removeUnit,resetInput,restat,retire,
  riftVictory,ring,select,shrineNames,someone,sound,stopScene,unit,unseat,updateNear,validSpot,wearOffer,witness}=game
// Finished pages of the task book of this land, and prizes for the whole collection.
let shelfAt=0
const prizeNews=got=>'You earned '+got.map(q=>q.n.replace(/^The /,'the ')).join(', and ')+'.'
function turnBook(){
 const won=settleBook(game.p,here());if(won.length){
  const q=won[won.length-1],first=won[0].page===0;game.save();game.sting('chapter');game.announce(land[q.i]+' · '+bookPages[q.page]+' page finished',(first?'You earned the cape of '+land[q.i]+'. Wear it from Skills, under Capes. ':'Its cape is finer now. ')+won.reduce((n,a)=>n+a.gold,0)+' gold.',5200)
  if(game.p.craft?.cape===bookCape(q.i))gearChanged();return
 }
 if(game.t>shelfAt||game.t<shelfAt-40){shelfAt=game.t+20;const got=claimPrizes(game.p,catalog(game.p));if(got.length){game.save();game.sting('chapter');game.announce(got[got.length-1].at+'% of everything found',prizeNews(got),5200)}}
}
// A weekly goal pays the moment it is met. The third one of the week pays again.
function weekGoal(e){
 const {done,all}=weekEvent(game.p,e);if(!done.length)return ''
 for(const g of done){addMarks(weekMarks);game.p.gold+=weekGold}
 const prize=all?weekPrize():'',line=weekMarks*done.length+' order marks and '+weekGold*done.length+' gold.'+prize
 game.sting('discover');game.announce('Weekly goal met',line,3600);game.save();return ' Weekly goal met: '+line
}
// Gale Tyrant answers a feat: an omen broken for the first time, or a whole week of goals.
function gale(tier){
 const ilvl=75+tier*10,slot=nextPiece(game.p,'galetyrant',ilvl),arm=hasArm(game.p,'galetyrant')?luckyArm(game.p,'galetyrant',ilvl):{arm:'galetyrant',level:60,ilvl};if(arm)loot(arm);return slot?loot({suit:'galetyrant',slot,ilvl}):null
}
function weekPrize(){
 const won=gale(game.p.maxTier)
 addMarks(weekBonus);game.p.caches=(game.p.caches||0)+1;const dye=weeklyTint(game.p);if(dye!=null)grantTint(game.p,dye)
 return ' All three are done: '+weekBonus+' more marks'+(dye!=null?', a keeper’s cache and a new dye, '+tints[dye].name+'.':' and a keeper’s cache.')+(won?' You also earned '+won.name+'.':'')
}
function weekCard(){
 const q=!game.run&&weekly(game.p);if(!q)return ''
 return '<details class="week"><summary>This week’s goals · '+q.goals.filter(g=>g.done).length+' of 3</summary>'+q.goals.map((g,j)=>{const [n,d]=weekText(g,game.words);return '<div class="tile"><b>'+(g.done?'✓ ':'')+n+'</b><p>'+d+'</p>'+(g.done?'':btn('week-'+j,'Go there'))+'</div>'}).join('')+'<small>Each pays '+weekMarks+' order marks and '+weekGold+' gold. All three add '+weekBonus+' marks, '+(weeklyTint(game.p)!=null?'a keeper’s cache, a new dye':'a keeper’s cache')+' and a piece of Gale Tyrant armour. New goals in '+daysLeft()+(daysLeft()===1?' day.':' days.')+'</small></details>'
}
function addMarks(n){game.p.marks=(game.p.marks||0)+n;game.floatAt(game.p,'+'+n+(n===1?' order mark':' order marks'),'#ffe08a',3.3)}
function rollSet(tier,chance){
 if(Math.random()<chance)return loot({tier})
 return loot({rarity:Math.random()<.35?3:2})
}
const chance={Heroic:.45,Tower:.33,Raid:.62,Battleground:.36}
function role(){return (game.p.cls===0||game.p.cls===1)&&game.p.spec===0||game.p.cls===8&&game.p.spec===1?'Tank':game.p.cls===6&&game.p.spec===0||game.p.cls===7&&game.p.spec===1?'Healer':'Damage'}
// The Root Cellar belongs to the courier's story. Talan opens it.
const barred=()=>here()===0&&!game.p.trial&&game.p.progress[0]<7
function launch(mode,solo,route,deep=false){
 if(!game.run&&mode==='Dungeon'&&barred())return game.notify('Find out what happened to the courier first. Follow your quest.')
 if(game.run||(!arenaModes.includes(mode)&&mode!=='Vault')||(!['Dungeon','Vault'].includes(mode)&&game.p.level<60))return
 const i=here(),tier=cl(game.selectedTier,1,game.p.maxTier)
 game.closePanel();game.save();clearUnits();unseat();remove(game.model);game.model=null
 const bet=layBets(game.p,game.betList,mode,i);game.betList=[]
 game.run={boast:bet,home:{x:game.p.x,z:game.p.z,angle:game.p.angle},i,mode,tier,solo,wave:0,total:{Raid:waves,Tower:3,Battleground:2,Dungeon:2+Math.floor(i*.55),Heroic:3,Vault:2}[mode],between:0,omen:Math.min(game.omenPicks[mode]||0,openOmen(game.p,mode,tier)),traits:omenTraits()}
 if(mode==='Raid'&&['normal','hard'].includes(route))summon(),game.run.echo=hallRun({p:game.p,run:game.run,mode:route,time:()=>game.t,max:()=>game.st.maxHp,friends:()=>game.friends,unit,chase,ring,remove,retire,select,add:o=>game.scene.add(o),update:updateNear,raise:rise,announce:game.announce,save:game.save,hurtAlly,damage,heal:game.heal})
 if(mode==='Dungeon')return i?enterDelve(deep):enterCellar(route,deep)
 // A Heroic past Sunvale is the same place at level 60, on the usual tiers and omens.
 if(mode==='Heroic'&&i)return enterDelve(deep)
 if(mode==='Tower')return enterSpire(deep)
 if(mode==='Battleground')return enterField()
 game.scene=new T.Scene();game.run.tick=openCourt(game.scene,mode==='Vault'?i:mode==='Raid'?8:9,{hue:gems[tier-1],tier,region:i,plain:game.renderer instanceof SoftwareRenderer,hero:()=>game.p,detail:()=>budget.detail(game.quality)});dressScene(game.scene,false)
 game.p.x=0;game.p.z=9;game.p.angle=Math.PI;game.p.hp=game.st.maxHp;game.yaw=0;game.camY=0;game.closingIn=game.swing=0;game.pullIn=1;game.guard=0;game.aggro=0;game.cooldown.fill(0);game.rescueAt=0;game.fight.reset();restat();makePlayer()
 matchTeam();companion();spawnWave();game.refreshUI()
}
// What the Tower and the Battleground borrow from the game.
const lent=()=>({
 plain:game.renderer instanceof SoftwareRenderer,get detail(){return budget.detail(game.quality)},get p(){return game.p},get t(){return game.t},get reduced(){return calm()},
 second:i=>({name:seconds[i],kind:secondKinds[i]}),unit,move,chase,ring,remove,select,announce:game.announce,say:remark,play:game.playSound,friends:()=>game.friends,foes:()=>game.entities,dead:()=>game.death,damage,evading:game.evading,attack,hurt,hurtAlly,
 random:()=>Math.random(),max:()=>game.st.maxHp,float:(o,s,c)=>game.floatAt(o,s,c),pulse:(o,hue)=>game.flash(o,hue,2.6),burst:game.arena.burst,arrive:updateNear,
 turn:a=>{game.yaw=a;game.pullIn=1},rest:()=>{game.p.hp=Math.min(game.st.maxHp,game.p.hp+game.st.maxHp*.35);for(const f of game.friends)if(f.down)rise(f)},
 camera:(x,y,z,u,w,k)=>{game.camera.position.set(x,y,z);game.camera.lookAt(u,w,k)},leave:()=>leaveRun(),win:victory
})
// Step into a place that has its own floor plan.
function arriveAt(c){
 game.run.crawl=c;game.run.tick=(time,cam)=>c.tick(time,cam);game.run.wave=0;game.run.total=1;dressScene(game.scene,false)
 const at=c.entry;game.p.x=at.x;game.p.z=at.z;game.p.angle=at.angle;game.yaw=at.yaw;game.p.hp=game.st.maxHp;game.camY=0;game.closingIn=game.swing=0;game.pullIn=1;game.guard=0;game.aggro=0;game.cooldown.fill(0);game.rescueAt=0;game.fight.reset();game.fight.load();restat();makePlayer()
 matchTeam();companion();for(const [j,f] of game.friends.entries()){f.x=game.p.x+(j%2?1:-1)*(1.3+j*.5);f.z=game.p.z+1.2}
 c.populate();updateNear();game.refreshUI()
}
// Five floors for each armour tier. A fall starts again from the floor it happened on.
function enterSpire(from){
 const {tier,traits}=game.run,omen=game.run.omen?omenScale(game.run.omen):null,twist=floorTwist(game.p,tier)
 game.scene=new T.Scene()
 arriveAt(climb(game.scene,{__proto__:lent(),hue:gems[tier-1],order:orders[tier-1],
  region:n=>n%8,beast:i=>({kind:kinds[i],name:beasts[i]}),omen,guard:omen?traits.guard:undefined,boss:omen&&game.run.omen>3?traits.keeper:undefined,
  floor:(n,f)=>{if(twist?.f===f)weekGoal({type:'floor',tier,...twist});const best=n>(game.p.spire||0);game.p.gold+=20*game.run.tier;if(best){game.p.spire=n;addMarks(1)}game.announce('Floor '+n+' cleared',best?'Your highest yet · 1 order mark':'');game.sting('discover');game.save()}
 },{tier,start:from?.floor||0,twist}))
}
function enterField(){
 game.scene=new T.Scene()
 arriveAt(muster(game.scene,{__proto__:lent(),hue:gems[game.run.tier-1],region:game.run.i,party:!game.run.solo,retire,drop,lose:routed},{tier:game.run.tier}))
}
function routed(){
 game.run.done=true;game.sting('fallen');game.save()
 game.dialog('The field is lost','<p>Your rivals reached 100 first. Take a second flag early, and leave a flag only when nobody is coming for it.</p><div class="row">'+btn('replay','Try again','btn')+btn('return','Return to world')+'</div>')
}
// Lend the cellar the game's own combat, sound and camera.
function enterCellar(route,deep){
 const v=vale(game.p);route??=v.path==='drain'&&v.writer?'drain':'door';if(route==='drain'&&!v.writer)route='door'
 game.run.route=route;game.run.scape='cellar';game.run.wave=0;game.run.total=1
 game.scene=new T.Scene()
 const level=Math.max(1,Math.min(game.p.level,levels[1]-1)),solo=game.run.solo
 const c=game.run.crawl=buildCellar(game.scene,{
  plain:game.renderer instanceof SoftwareRenderer,get detail(){return budget.detail(game.quality)},
  get p(){return game.p},get t(){return game.t},level,party:!solo,get reduced(){return calm()},unit,chase,move,ring,remove,select,announce:game.announce,
  say:remark,play:game.playSound,friends:()=>game.friends,moving:()=>game.striding,dead:()=>game.death,
  attack,damage,evading:game.evading,windup:(e,pattern,length)=>feel.emit('windup',{model:e.m,x:e.x,z:e.z,name:e.name,beast:true,boss:true,pattern,length}),
  flinch:e=>{if(e.m)e.m.userData.flinch=game.t},
  face:a=>{game.p.angle=a;game.model.rotation.y=a},
  camera:(x,y,z,u,w,k)=>{game.camera.position.set(x,y,z);game.camera.lookAt(u,w,k)},
  burst:(e,n)=>{const at=new T.Vector3(e.x,2.1,e.z);for(let j=0;j<3;j++)game.spells.event({origin:at,target:at,hue:[9,1,8][j],height:1.4,action:2,start:game.t+j*.12,land:game.t+j*.12,end:game.t+1.1+j*.2,scale:1.5+j*.3})},
  heal:()=>game.heal(game.st.maxHp),
  sweep:()=>{game.impacts.length=0;for(const e of game.entities)if(e.enemy&&!e.escape&&!e.wait){e.hp=0;e.wait=1e9;retire(e)}},
  retire:e=>{e.wait=1e9;removeUnit(e)},
  hoard:()=>{sound('chest');if(!v.hoard){v.hoard=true;game.p.gold+=35;earn(.4*need(game.p.level));loot({level:game.p.level+1,rarity:2,slot:'head'});remark('','A courier’s helm, wrapped in unsent letters. Odile was keeping it for someone.')}else if(!v.refill)remark('','The chest is empty. Odile leaves something new after each hunt.');else{v.refill=false;const n=12+int(14);game.p.gold+=n;game.announce('Odile’s chest',n+' gold')};game.save()},
  opened:()=>{v.opened=true;game.save()},leave:()=>leaveRun(),win:victory
 },{route,first:!v.pell,lantern:v.writer&&(route==='drain'||v.pell),opened:v.opened})
 game.run.tick=c.tick;dressScene(game.scene,false)
 const at=deep?{x:0,z:-36.4,angle:Math.PI,yaw:0}:entry[route]
 game.p.x=at.x;game.p.z=at.z;game.p.angle=at.angle;game.yaw=at.yaw;game.p.hp=game.st.maxHp;game.camY=0;game.closingIn=game.swing=0;game.guard=0;game.aggro=0;game.cooldown.fill(0);game.rescueAt=0;game.fight.reset();game.fight.load();makePlayer()
 matchTeam();companion();for(const [j,f] of game.friends.entries()){f.x=game.p.x-Math.sin(at.yaw)*1.2+Math.cos(at.yaw)*(j%2?1:-1)*1.3;f.z=game.p.z+Math.cos(at.yaw)*1.2+Math.sin(at.yaw)*(j%2?1:-1)*1.3}
 c.populate();if(deep)for(const e of game.entities)if(e.enemy&&!e.boss)e.dead=true
 updateNear();game.refreshUI();game.announce(ruins[0],route==='drain'?'Through the old drain':'By the cellar door')
}
// The seven other dungeons share one builder and borrow the same tools.
function enterDelve(deep){
 const {i,solo,tier,traits}=game.run,heroic=game.run.mode==='Heroic',omen=game.run.omen?omenScale(game.run.omen):null;game.run.wave=0;game.run.total=1
 game.scene=new T.Scene()
 const level=heroic?60:Math.max(levels[i]+1,Math.min(game.p.level+1,levels[i+1]-1)),chests=game.p.hoards??=[]
 const c=game.run.crawl=buildDelve(game.scene,{
  plain:game.renderer instanceof SoftwareRenderer,get detail(){return budget.detail(game.quality)},
  get p(){return game.p},get t(){return game.t},get reduced(){return calm()},level,party:!solo,depth:1+Math.floor(i*.55),beast:beasts[i],kind:kinds[i],ranks:(k,n)=>ranks(i,k,n),keeper:keepers[i],title:'Keeper of '+land[i],guard:'Warden’s '+beasts[i],
  unit,select,announce:game.announce,say:remark,play:game.playSound,friends:()=>game.friends,foes:()=>game.entities,dead:()=>game.death,damage,evading:game.evading,
  pulse:(o,hue)=>game.flash(o,hue,2.6),camera:(x,y,z,u,w,k)=>{game.camera.position.set(x,y,z);game.camera.lookAt(u,w,k)},
  sweep:e=>{e.hp=0;e.wait=1e9;retire(e)},
  lesson:e=>keeperFight(e,game.arena,i),
  // The same health, blows and weekly traits a Heroic has always had.
  heroic:heroic?{keeper:10,hp:(1+(tier-1)*.175)*(omen?.hp||1),hit:(1+(tier-1)*.16)*(omen?.hit||1),grip:solo?1:2.2,guard:omen?traits.guard:undefined,boss:omen&&game.run.omen>3?traits.keeper:undefined}:null,
  down:game.run.mode==='Dungeon'&&wayOf(i)>=0?{at:waysDown[wayOf(i)].hole,ready:game.p.level>=underLevel,level:underLevel,go:()=>goDown(i)}:null,
  hoard:()=>{if(!chests.includes(i)){chests.push(i);const gold=30+levels[i]*4;game.p.gold+=gold;earn(.2*need(game.p.level));const item=loot({level:Math.min(game.p.level+1,levels[i+1]),rarity:2});game.announce('Hidden chest',item.name+' · '+gold+' gold')}else{game.heal(game.st.maxHp);game.announce('Hidden chest','A healing draught · Full health')};game.save()},
  leave:()=>leaveRun(),win:victory
 },i,{deep})
 game.run.tick=c.tick;dressScene(game.scene,false)
 const at=c.entry;game.p.x=at.x;game.p.z=at.z;game.p.angle=at.angle;game.yaw=at.yaw;game.p.hp=game.st.maxHp;game.camY=0;game.closingIn=game.swing=0;game.pullIn=1;game.guard=0;game.aggro=0;game.cooldown.fill(0);game.rescueAt=0;game.fight.reset();game.fight.load();restat();makePlayer()
 matchTeam();companion();for(const [j,f] of game.friends.entries()){f.x=game.p.x-Math.sin(at.yaw)*1.2+Math.cos(at.yaw)*(j%2?1:-1)*1.3;f.z=game.p.z+Math.cos(at.yaw)*1.2+Math.sin(at.yaw)*(j%2?1:-1)*1.3}
 c.populate();updateNear();game.refreshUI();game.announce(ruins[i],(heroic?'Heroic · Tier '+tier+(game.run.omen?' · Omen '+game.run.omen:'')+' · ':'')+(solo?'Solo':'Party ready'))
}
// The trial of the hero's own class, in lent gear.
function enterProving(){
 if(game.run||game.p.level<provingLevel)return
 const c=trials[game.p.cls],q=provingOf(game.p);q.tries=(q.tries||0)+1
 game.closePanel();game.save();clearUnits();unseat();remove(game.model);game.model=null
 game.run={home:{x:game.p.x,z:game.p.z,angle:game.p.angle},i:c.region,mode:'Proving',proving:true,tier:1,solo:true,wave:0,total:c.waves,between:0,omen:0}
 const mine=game.run,plain=game.renderer instanceof SoftwareRenderer
 game.scene=new T.Scene();const court=openCourt(game.scene,c.court,{hue:c.hue,tier:1,region:c.region,plain,hero:()=>game.p,detail:()=>budget.detail(game.quality)}),dusk=game.p.cls===3?new NightSky(game.scene,plain):null;dressScene(game.scene,false)
 game.p.x=0;game.p.z=9;game.p.angle=Math.PI;game.yaw=0;game.camY=0;game.closingIn=game.swing=0;game.pullIn=1;game.guard=0;game.aggro=0;game.cooldown.fill(0);game.rescueAt=0;game.fight.reset();restat();game.p.hp=game.st.maxHp;makePlayer()
 const off=e=>{e.hp=0;e.wait=1e9;removeUnit(e);if(!game.run.between&&!game.entities.some(a=>a.enemy&&!a.wait)){game.run.between=game.t+3;game.run.wave++}}
 game.run.echo=provingRun({__proto__:lent(),run:game.run,time:()=>game.t,add:o=>game.scene.add(o),update:updateNear,save:game.save,sound,slip:off,guest:q=>unit({...q,i:c.region,poi:'guest',cls:6,build:()=>{const m=someone({...q,cls:6});for(const l of m.userData.rig.limbs)if(l.weapon){l.weapon.removeFromParent();l.weapon=null}return m}}),
  later:(fn,ms)=>setTimeout(()=>{if(game.run===mine&&!game.run.done&&!game.death&&game.ui==='play')fn()},ms),shake:()=>game.tremor.add(game.t,.5,Math.sin(game.p.angle),Math.cos(game.p.angle)),burst:o=>game.flash(o,0x9dffb0,2.6),hidden:()=>game.evading(),yaw:()=>-game.yaw,lose:provingLost})
 let was=game.t;game.run.tick=(time,cam)=>{const dt=Math.min(.1,Math.max(0,time-was));was=time;court(time,cam);dusk?.tick(time,dt,game.p,.55);if(game.run===mine&&!game.run.done&&!game.death&&game.ui==='play'&&!game.screen){game.aggro=Math.max(game.aggro,game.t+1);game.run.echo.tick(time,dt)}}
 spawnWave();game.refreshUI()
}
function provingLost(why){
 game.run.done=true;game.sting('fallen');game.save()
 game.dialog('Not this time','<p>'+why+'</p><div class="row">'+btn('replay','Try again','btn')+btn('return','Return to world')+'</div>')
}
function provingVictory(){
 game.run.done=true;const s=game.run.echo.seconds(),won=provingWon(game.p,s);game.p.hp=game.st.maxHp;cheer(1);game.save();game.sting('victory')
 const item=provenItem(game.p,legendName(game.p)),end=()=>game.dialog(won.first?'Proven':'You did it again','<h2>'+trials[game.p.cls].n+'</h2><p>'+trials[game.p.cls].by+'</p><div class="tile prize"><b>'+clockText(s)+(won.best&&!won.first?' · Your best yet':'')+'</b><p>'+won.gold.toLocaleString('en')+' gold'+(won.first?'. '+item.name+' is a look for any weapon you carry. Change it under Hero, My look.':'')+'</p></div><div class="row">'+btn('return','Return to the world','btn')+btn('replay','Do it again')+'</div>')
 if(!won.first)return end()
 game.p.collection[provenId]=item;game.save()
 if(!reveal(item,end)){game.p.transmog.weapon=provenId;game.save();end()}
}
// The trophy hall. Nobody fights there, and the hero steps out where they stepped in.
function enterHall(){
 if(game.run||game.p.level<opensAt(game.p,'hall'))return
 if(game.t<game.aggro)return game.notify('Finish the fight first.')
 game.closePanel();game.save();clearUnits();unseat();remove(game.model);game.model=null
 game.run={home:{x:game.p.x,z:game.p.z,angle:game.p.angle},i:here(),mode:'Trophy hall',hall:true,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 game.scene=new T.Scene()
 arriveAt(trophyHall(game.scene,{__proto__:lent(),hue:gems[here()],take:e=>{const k=game.entities.indexOf(e);if(k>=0)game.entities.splice(k,1);removeUnit(e);updateNear()},scrap:m=>remove(m),pick:hallPick,book:()=>{game.closePanel();game.openPanel('Notes')},
  dress:id=>{const gear=id==='now'?look(game.p):gearOf(game.p,id),m=dressed({race:game.p.race,she:game.p.she,cls:game.p.cls,gear});wearRelics(m,gear);return m}}))
 game.save()
}
function hallPick(kind,k){
 const now=hallPlaced(game.p,kind)[k],list=hallChoices(game.p,kind),what={stand:'armour stand',arm:'weapon rack',mount:'round step'}[kind]
 game.dialog({stand:'Armour',arm:'Weapons',mount:'Mounts'}[kind],list.length?'<p>What goes on this '+what+'?</p><div class="hallList">'+list.map(o=>btn('hall-'+[kind,k,o.id].join('_'),'<b>'+o.n+'</b><small>'+(o.id===now?'Here now':o.at>=0?'Somewhere else in the hall':'')+'</small>','tile'+(o.id===now?' active':''))).join('')+'</div><div class="row">'+(now!=null?btn('hall-'+[kind,k,'none'].join('_'),'Leave it empty'):'')+btn('close','Keep it as it is')+'</div>':'<p>'+{stand:'Find four pieces of an armour set and it can stand here.',arm:'Win a named weapon and it goes up here.',mount:'Defeat a keeper and its mount can stand here.'}[kind]+'</p><div class="row">'+btn('close','Carry on','btn')+'</div>',true)
}
// One evening at Lady Amaranth's. Nobody fights, and it ends once.
function enterDinner(){
 if(game.run||!invited(game.p))return
 game.closePanel();game.save();clearUnits();unseat();remove(game.model);game.model=null
 game.run={home:{x:game.p.x,z:game.p.z,angle:game.p.angle},i:coachLand,mode:'Dinner',dinner:true,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 game.scene=new T.Scene();const mine=game.run
 arriveAt(manor(game.scene,{__proto__:lent(),hue:'#c9a2ff',person:q=>{const m=someone(q);for(const l of m.userData.rig.limbs)if(l.weapon){l.weapon.removeFromParent();l.weapon=null}return m},save:game.save,sound,sting:game.sting,speak:(...a)=>game.speak(...a),speaking:e=>game.chat?.e===e,later:(fn,ms)=>setTimeout(()=>{if(game.run===mine&&!game.run.done&&game.ui==='play')fn()},ms),over:dinnerOver}))
 game.save()
}
function dinnerOver(how,named){
 const won=settleDinner(game.p,how,named);if(!won)return leaveRun()
 game.run.done=true;game.save();game.sting(won.end==='wrong'?'fallen':'chapter')
 game.dialog(dinnerEnds[won.end].n,dinnerEnds[won.end].say(game.p.dinner).map(s=>'<p>'+s+'</p>').join('')+'<div class="tile prize"><b>'+won.gold.toLocaleString('en')+' gold</b><p>'+(won.fresh?'You earned the '+tints[dinnerDye].name+' dye for your armour.':'')+' Lady Amaranth says you must keep the evening to yourself. She has already told everybody.</p></div><div class="row">'+btn('return','Go home in the coach','btn')+'</div>')
}
function enterArena(bet){
 if(game.run||game.p.level<opensAt(game.p,'arena'))return
 game.closePanel();game.save();clearUnits();unseat();remove(game.model);game.model=null
 const bout=bet?null:nextBout(game.p),plain=game.renderer instanceof SoftwareRenderer
 game.run={home:{x:game.p.x,z:game.p.z,angle:game.p.angle},i:here(),mode:'Arena',arena:true,bet,bout,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 game.scene=new T.Scene();const court=openCourt(game.scene,8,{hue:'#ffb35a',tier:5,region:4,plain,hero:()=>game.p,detail:()=>budget.detail(game.quality)});game.stands=new Stands(game.scene,plain);dressScene(game.scene,false)
 const mine=game.run,g={p:game.p,run:game.run,unit,stands:game.stands,hunter:game.hunterModel,announce:game.announce,save:game.save,update:updateNear,time:()=>game.t,attack,float:(o,s,c)=>game.floatAt(o,s,c,2.2),say:(who,line,ms)=>remark(who,line,ms),
  later:(fn,ms)=>setTimeout(()=>{if(game.run===mine&&!game.run.done&&!game.death&&game.ui==='play')fn()},ms),chant:n=>{game.stands.cheer(1);game.wordsmith.g.banner(n.toUpperCase()+'!','#ffb35a')},fall:e=>{retire(e);e.wait=1e9},done:()=>betOver()}
 game.run.echo=bet?watchRun(g,bet):arenaRun(g,bout)
 let was=game.t;game.run.tick=(time,cam)=>{const dt=Math.min(.1,Math.max(0,time-was));was=time;court(time,cam);game.stands.tick(time,dt,cam.position,game.p);if(!game.run?.done)game.run?.echo?.tick?.(time,dt)}
 game.p.x=bet?2.5:0;game.p.z=bet?6.4:9;game.p.angle=Math.PI;game.p.hp=game.st.maxHp;game.yaw=0;game.camY=0;game.closingIn=game.swing=0;game.pullIn=1;game.guard=0;game.aggro=0;game.cooldown.fill(0);game.rescueAt=0;game.fight.reset();restat();makePlayer()
 companion();spawnWave();game.refreshUI()
}
function betOver(){
 const b=game.run.bet;game.run.done=true;const gold=settleBet(game.p,b);game.save();game.sting(gold?'victory':'fallen')
 game.dialog(gold?'You won your bet':'You lost your bet','<p>'+(gold?'They count '+gold+' gold into your hand, slowly, hoping you’ll lose count.':'Your '+b.stake+' gold goes into somebody else’s hat.')+'</p><div class="row">'+btn('return','Return to the world','btn')+btn('arena-again','Back to the Arena')+'</div>')
}
// What a rank gives, besides gold. The look of each thing is the crowd's idea of you.
function arenaPrize(r){
 if(r===1){grantTint(game.p,34);return {text:'You earned the '+tints[34].name+' dye for your armour.'}}
 if(r===6){grantTint(game.p,35);return {text:'You earned the '+tints[35].name+' dye for your armour.'}}
 if(r===9)return {cape:true,text:'The title is yours, and you can choose what they call you. Somebody called Pip is waiting outside.'}
 const slot=['','','chest','shoulders','head','weapon','','legs','hands'][r],item=loot({slot,rarity:3,level:game.p.level});item.name='Arena '+item.name.split(' ').pop();return {item,text:'The armoury under the stands gives you '+item.name+'.'}
}
function arenaVictory(){
 game.run.done=true;const {bout}=game.run,was=arenaRank(game.p),won=arenaWon(game.p,bout),learned=bout.show?'':explored(7,bout.ranked?finding.bout:finding.bout/3);game.p.hp=game.st.maxHp;game.stands?.cheer(1.2);witness('win',null,{});const prize=won.rank?arenaPrize(won.rank):null;game.save();game.sting('victory')
 const end=()=>game.dialog(won.rank?'You are '+(won.rank===9?'the Grand Champion':'a '+arenaRanks[won.rank-1][0]+' now'):'You won','<h2>'+(won.rank===9?'They are all on their feet':bout.title)+'</h2>'+(bout.lost?'<p>“'+bout.lost+'”</p>':'')+'<div class="tile prize"><b>'+won.gold+' gold'+learned+'</b>'+(prize?'<p>'+prize.text+'</p>':'')+(won.rank&&won.rank<9?'<p>'+['','They have started to get your name right.','They know your name now.','Somebody has painted it on a wall.','Children argue over who gets to be you.','They shout it before you walk out.','They charge more when you fight.','Only one door is left.',''][won.rank-1]+'</p>':'')+'</div><div class="row">'+btn('arena-again','Next fight','btn')+btn('return','Return to the world')+'</div>')
 if(!prize?.cape||!reveal({slot:'back',cape:'arena',name:capeName('arena'),note:'Grand Champion of the Arena'},end))end()
}
const pals=new Pals({get p(){return game.p},time:()=>game.t,here:()=>here(),entities:()=>game.entities,near:()=>game.near,valid:o=>validSpot(o),unit:a=>unit(a),arrive:()=>updateNear(),remove:e=>game.byways.g.remove(e),chase:(...a)=>chase(...a),
 beast:i=>{const m=fleshed(makeBeast(i?4:0,i,true,keepers[i]),{name:keepers[i],kind:i?4:0,i,boss:true});m.scale.multiplyScalar(.125);return m},ahead:()=>Math.PI-game.yaw,free:(x,z)=>game.free(x,z),fighting:()=>game.t<game.aggro||!!game.target?.active,riding:()=>!!game.steed,quiet:()=>game.wordsmith.g.quiet(),remark,float:(o,s,c)=>game.floatAt(o,s,c,1.2),play:(n,e)=>game.playSound(n,e)})
const fan=new Fan({get p(){return game.p},entities:()=>game.entities,valid:o=>validSpot(o),unit:a=>unit(a),here:()=>here(),arrive:()=>updateNear(),remove:e=>{removeUnit(e);for(const a of [game.entities,game.near]){const j=a.indexOf(e);if(j>=0)a.splice(j,1)}},chase:(...a)=>chase(...a),time:()=>game.t,remark,quiet:()=>game.wordsmith.g.quiet(),small:q=>pipModel(dressed(q))})
function enterNight(hard){
 if(game.run||game.p.level<nightLevel)return
 const q=nightOf(game.p);if(hard&&!q.hard){q.hard=1;q.at=0}
 game.closePanel();game.save();clearUnits();unseat();remove(game.model);game.model=null
 game.run={home:{x:game.p.x,z:game.p.z,angle:game.p.angle},i:6,mode:'Night',night:true,tier:game.p.maxTier||1,solo:true,wave:0,total:24,between:0,omen:0}
 const plain=game.renderer instanceof SoftwareRenderer
 game.scene=new T.Scene();const court=openCourt(game.scene,6,{hue:'#ff8a3c',tier:1,region:6,plain,hero:()=>game.p,detail:()=>budget.detail(game.quality)}),dusk=new NightSky(game.scene,plain);dressScene(game.scene,false)
 game.run.echo=nightRun({p:game.p,run:game.run,unit,hunter:game.hunterModel,announce:game.announce,save:game.save,heal:n=>game.heal(n,false),max:()=>game.st.maxHp,update:updateNear})
 let was=game.t;game.run.tick=(time,cam)=>{court(time,cam);dusk.tick(time,Math.min(.1,Math.max(0,time-was)),game.p,game.run.echo.dark);was=time}
 game.p.x=0;game.p.z=9;game.p.angle=Math.PI;game.p.hp=game.st.maxHp;game.yaw=0;game.camY=0;game.closingIn=game.swing=0;game.pullIn=1;game.guard=0;game.aggro=0;game.cooldown.fill(0);game.rescueAt=0;game.fight.reset();restat();makePlayer()
 spawnWave();game.refreshUI()
}
function nightVictory(){
 game.run.done=true;const won=nightWon(game.p);game.p.hp=game.st.maxHp;if(won.marks)addMarks(won.marks);game.save();game.sting('victory')
 const end=()=>game.dialog('Morning','<h2>'+(won.hard?'The Longest Night is over':'You kept the fire alive')+'</h2><p>The sun comes up over the Ashen Rift, late and red, and finds you still standing in the middle of it.</p><div class="tile prize"><b>'+capeName(won.cape)+'</b><p>'+won.gold+' gold'+(won.marks?' · '+won.marks+' order marks':'')+(won.first?'':' · Won again')+'</p></div>'+(won.hard?'':game.p.level===60?'<p>The Longest Night is open to you now. It has one fire, harder enemies and a darker cloak.</p>':'')+'<div class="row">'+btn('return','Return to the world','btn')+'</div>')
 if(!won.first||!reveal({slot:'back',cape:won.cape,name:capeName(won.cape),note:won.hard?'The Longest Night':'The Long Night'},end))end()
}
function matchTeam(){
 if(!game.run||game.run.solo)return
 const {i,mode}=game.run;game.run.role=role()
 {
  let arr=['Tank','Healer','Damage'];arr.splice(arr.indexOf(role()),1)
  if(mode==='Raid')arr.push('Damage')
  arr.forEach((a,k)=>unit({x:(k%2?1:-1)*(k+1),z:9,i,ally:a,name:['Kora','Renn','Ysra'][k],cls:a==='Tank'?0:a==='Healer'?6:2,race:[3,2,0][k]}))
 }
}
function spawnWave(){
 if(game.run.echo)return game.run.echo.spawn()
 let {i,mode,tier,wave,total,solo}=game.run
 const omen=game.run.omen?omenScale(game.run.omen):null,traits=game.run.traits
 if(mode==='Raid'){
  const w=courtWave(tier,wave),c=gather(game.p,wave),a=Math.atan2(c.x-game.p.x,c.z-game.p.z),n=Math.sin(a),m=Math.cos(a)
  for(const {x,z,factor,force,...f} of w.foes){
   const big=f.boss,x1=c.x-m*x+n*z,z1=c.z+n*x+m*z,d=Math.max(1,Math.hypot(x1,z1)/15.5),look=f.duel
   unit({...f,x:x1/d,z:z1/d,enemy:true,level:60,mates:big?undefined:'court'+wave,factor:factor*(1+(tier-1)*.175)*(solo?1:1.45)*(omen?.hp||1),force:force*(1+(tier-1)*.16)*(omen?.hit||1),affix:omen?big&&!look?game.run.omen>3?traits.keeper:undefined:traits.guard:undefined,
    ...look&&{cls:look.cls,race:look.race,build:()=>{const g=dressed({cls:look.cls,race:look.race,she:look.she,name:look.name,gear:Object.fromEntries(slots.map(s=>[s,{slot:s,tier,rarity:3,level:60}]))});g.scale.multiplyScalar(1.45);return g}}}).grip=solo?1:2.2
  }
  game.run.between=0;for(const f of game.friends)if(f.down)rise(f);updateNear()
  if(wave>0)game.yaw=Math.atan2(c.x-game.p.x,game.p.z-c.z)
  return game.announce(w.title,w.sub||'Raid · Tier '+tier+(game.run.omen?' · Omen '+game.run.omen:'')+' · '+(wave+1)+' of '+total)
 }
 const last=wave===total-1,trial=mode!=='Dungeon'&&mode!=='Vault',bg=mode==='Battleground',level=trial?60:Math.max(levels[i]+1,Math.min(game.p.level+1,levels[i+1]-1))
 const count=last&&!bg?1:mode==='Tower'?1:2
 for(let j=0;j<count;j++){
  const boss=last&&!bg
  const factor=(boss?(mode==='Raid'?14:mode==='Heroic'?10:mode==='Tower'?8:mode==='Vault'?6:4.2+wave*.3):bg?2.4:mode==='Tower'?2.6:1.4)*(trial?1+(tier-1)*.175:1)*(solo?1:1.45)*(omen?.hp||1)
  let tag=mode==='Vault'&&boss?'Echo of '+rare[i]:bg?['Silverblade','Ashwalker','Night Arrow','Oathkeeper'][wave*2+j]:boss?(mode==='Tower'?'Warden of '+orders[tier-1]:keepers[i]):mode==='Tower'?'Spire guard':beasts[i]
  const angle=wave*.88,px=(count===1?0:j?3:-3)*Math.cos(angle)-Math.sin(angle)*7,pz=-7*Math.cos(angle)+(count===1?0:j?3:-3)*Math.sin(angle)
  unit({x:px,z:pz,i,enemy:true,name:tag,level,boss,kind:bg?null:boss?(i+wave)%2?4:3:mode==='Tower'?(kinds[i]+j+wave)%4:kinds[i],cls:[3,1,2,0][wave*2+j],race:j?4:2,factor,force:(boss?1.4:bg?.85:.7)*(trial?1+(tier-1)*.16:1)*(omen?.hit||1),affix:omen?boss?game.run.omen>3?traits.keeper:undefined:traits.guard:undefined,bg}).grip=solo?1:{Dungeon:1.8,Heroic:2.2,Raid:2.2,Battleground:1.7}[mode]||1
 }
 game.run.between=0;for(const f of game.friends)if(f.down)rise(f);updateNear()
 if(wave>0){let b=nearestEnemy();if(b)game.yaw=Math.atan2(b.x-game.p.x,game.p.z-b.z)}
 game.announce(mode==='Dungeon'?ruins[i]:mode==='Vault'?shrineNames[i]:mode+' · Tier '+tier+(game.run.omen?' · Omen '+game.run.omen:''),(solo?'Solo':'Party ready')+' · Wave '+(wave+1)+' of '+total)
}
function victory(){
 if(game.run.night)return nightVictory()
 if(game.run.arena)return arenaVictory()
 if(game.run.proving)return provingVictory()
 if(game.run.rift)return riftVictory()
 const {i,mode,tier}=game.run;game.run.done=true
 game.p.wins[mode]=(game.p.wins[mode]||0)+1;witness('win',null,{i,echo:!!game.run.echo})
 // A named weapon is shown after the other reward, in a moment of its own.
 game.p.hp=game.st.maxHp;let item,more='',second=null
 if(mode==='Vault'){
  earn(.08*need(Math.min(game.p.level,levels[i+1]-1)),45+i*8)
  const road=roadPiece(game.p,i);if(road&&game.p.level===60)more=' You also won '+loot(road).name+'.'
  item=game.p.level===60?rollSet(Math.min(i+1,game.p.maxTier),.39):loot(road||{level:Math.min(game.p.level+2,levels[i+1]),rarity:Math.random()<.23?3:2})
  const arm=roadArm(game.p,i,.5);if(arm)more+=' You also won '+(second=loot(arm)).name+'.'
  more+=' The hidden keeper has fallen.'
  if(wordParts(game.p,i)===1&&learnWord(game.p,i,2))more+=' On the wall behind it you read the second part of your word. It is '+wordSaid(game.p,i)+' now. '+wordBook[i].does(1)
  else if(!wordParts(game.p,i)&&game.p.level>=8)more+=' There are letters on the wall behind it. They mean nothing to you yet.'
 }else if(mode==='Dungeon'&&!i){
  const v=vale(game.p),xp=Math.max(65,dungeonShare(game.p.level)*need(Math.min(game.p.level,levels[1]-1)))
  objective(0,'dungeon');v.pell=v.refill=true;game.run.first=!mantle(game.p)
  if(game.p.progress[0]===7){game.run.chapter=true;finishChapter(0,false)}
  earn(xp,27);item=mantle(game.p)
  if(game.run.first){item=give(game.p,{slot:'back',rarity:3});Object.assign(item,{name:'Dawnbroken Mantle',lean:undefined,look:'shardclasp',ilvl:game.p.level+12});adopt(game.p,item);game.changes=true}
  else{temper(game.p);item=loot({level:Math.min(game.p.level,levels[1]-1),rarity:Math.random()<.12?3:2});more=' Your mantle was tempered to item level '+mantle(game.p).ilvl+'.'}
  const arm=roadArm(game.p,0);if(arm)more+=' '+keepers[0]+' also dropped '+(second=loot(arm)).name+'.'
  if(!game.run.drank)bounty({type:'delve'},0)
  const relic=!game.run.first&&relicDrop(game.p,0,'keeper',.12)
  if(relic){loot({relic:relic.id});more+=' '+keepers[0]+' also dropped '+relic.n+'.'}
 }else if(mode==='Dungeon'){
  objective(i,'dungeon')
  if(finishChapter(i,false,'dungeon'))game.run.chapter=true
  earn(Math.max(65,dungeonShare(game.p.level)*need(Math.min(game.p.level,levels[i+1]-1))),(levels[i]+8)*3)
  if(!game.run.drank)bounty({type:'delve'},i)
  const relic=relicDrop(game.p,i,'keeper',.12)
  if(relic){loot({relic:relic.id});more+=' '+keepers[i]+' also dropped '+relic.n+'.'}
  item=loot(roadPiece(game.p,i)||{level:Math.min(game.p.level,levels[i+1]-1),rarity:Math.random()<.08?3:2})
  const arm=roadArm(game.p,i);if(arm)more+=' You also won '+(second=loot(arm)).name+'.'
 }else{
  game.p.gold+=130*tier;game.p.marks=(game.p.marks||0)+markGain[mode];more+=' '+markGain[mode]+(markGain[mode]===1?' order mark':' order marks')+' earned.'
  if(mode==='Tower'){game.p.floors++;if(game.p.floors===1){give(game.p,{slot:'back',rarity:3}).name='Spirewalker’s Cape';more+=' Your first ascent also earned the Spirewalker’s Cape.'}}
  if(game.p.legend===1&&mode==='Tower'){game.p.legend=2;more+=' The forge awaits a heroic victory.'}
  else if(game.p.legend===2&&mode==='Heroic'){game.p.legend=3;game.p.sun=0;more+=' Seek the sun fragment in a raid or tower.'}
  const seeking=game.p.legend===3&&(mode==='Raid'||mode==='Tower')
  if(seeking&&seekSun(game.p)){item=loot({rarity:4});game.p.legend=4}
  else item=rollSet(tier,chance[mode]+omenScale(game.run.omen||0).drop)
  if(seeking&&game.p.legend===3)more+=' No sun fragment this time. '+sunText(game.p.sun)
  if(game.run.omen){
   const pay=omenScale(game.run.omen);game.p.marks+=pay.marks;more+=' The omen adds '+pay.marks+'.'
   // The rank counts first, so a relic won with it arrives at its full strength.
   const best=bestOmen(game.p)
   if(clearOmen(game.p,mode,game.run.omen)){game.p.caches=(game.p.caches||0)+1;game.omenPicks[mode]=openOmen(game.p,mode,game.p.maxTier);const won=gale(tier);if(won)more+=' You also won '+won.name+'.';more+=' Omen '+game.run.omen+' is broken. You earn a keeper’s cache'+(bestOmen(game.p)>best?' and your relics can be tempered further.':'.')}
   const relic=omenRelic(game.p,game.run.omen)||strayRelic(game.p,pay.relic);if(relic){loot({relic:relic.id});more+=' '+relic.n+' dropped too.'}
  }
 }
 if(game.run.echo){
  more+=game.run.echo.finish()
  const ilvl=75+tier*10+(game.run.route==='hard'?5:0),slot=nextPiece(game.p,'hollowchoir',ilvl)
  if(slot){more+=' You also won '+item.name+'.';item=loot({suit:'hollowchoir',slot,ilvl})}
 }else if(game.p.level===60&&ofMode(mode)){
  const won=luckyPiece(game.p,ofMode(mode),75+tier*10)
  if(won){if(item.rarity===4)more+=' You also won '+loot(won).name+'.';else{more+=' You also won '+item.name+'.';item=loot(won)}}
 }
 const arm=game.p.level===60&&(game.run.echo?'hollowchoir':armOfMode(mode)),drop=arm&&luckyArm(game.p,arm,75+tier*10);if(drop)more+=' You also won '+(second=loot(drop)).name+'.'
 if(mode==='Raid'||mode==='Heroic'||mode==='Battleground')more+=weekGoal({type:{Raid:'raid',Heroic:'heroic',Battleground:'field'}[mode],i,them:game.run.crawl?.score?.[1]})
 const bets=settleBets(game.p,game.run.boast);if(bets)more+=bets.text
 game.save();game.sting('victory');game.run.result={item,more,show:[item,second]};game.uiTick();game.results()
}
function reveal(item,then){
 if(!item||!(item.cape||item.tier||item.suit||item.arm||item.rarity===4||item.fable)||game.shown===item)return false
 game.shown=item;display('toast',false);resetInput()
 const was=game.screen;game.screen='dialog';holdFocus();display('panel',true)
 const beat=k=>{if(k==='gather')game.playSound('omen',game.p);else if(k==='strike'){sound('loot3');game.sting('level')}}
 if(!unveil(game.$('#panel'),{p:game.p,item,look,set:item.tier?orders[item.tier-1]:troves[item.suit]?.n||arsenal[item.arm]?.n||'',ring:beat,buttons:btn('unveil-1','Wear it','btn')+btn('unveil-0',item.cape||item.look==='proven'?'Not now':'Keep in bag')})){game.screen=was;display('panel',false);return false}
 game.unveiled=then;return true
}
function endReveal(wear){
 const then=game.unveiled,item=game.shown;game.unveiled=null
 if(wear&&item.cape){craft(game.p).cape=item.cape;showCape(game.p);sound('equip');gearChanged()}
 else if(item.look==='proven'){if(wear){game.p.transmog.weapon=provenId;sound('equip')}game.save()}
 else if(wear){game.offer=item;wearOffer();game.save()}
 if(then)then();else game.closePanel()
}
function boon(){
 const item=mantle(game.p),worn=game.p.gear.back===item,n=Math.max(1,game.p.completed.length)
 display('boon',true)
 html('#boon',picture(game.p.cls,item)+'<span class="eyebrow">'+(worn?'Worn':'Torn from Cairnmaw’s jaw')+'</span><h2>'+item.name+'</h2><p>'+(worn?'One ray burns. Seven are dark. Each shard you recover will light another.':'The shard has set itself in the broken ring of an old sun.')+'</p><small>Epic cloak · Item level '+item.ilvl+' · +'+n+'% power and health, rising with every shard</small>'+(worn?btn('return','Return to Sunvale','btn'):btn('wear','Put it on','btn')));hydrate(game.$('#boon'))
}
function wearBoon(){
 const item=mantle(game.p),j=game.p.inventory.indexOf(item);if(j<0)return
 game.p.inventory.splice(j,1);if(game.p.gear.back)game.p.inventory.push(game.p.gear.back);game.p.gear.back=item;showCape(game.p)
 restat();game.p.hp=game.st.maxHp;makePlayer();game.changes=false
 const at=new T.Vector3(game.p.x,1.35,game.p.z);for(let k=0;k<4;k++)game.spells.event({origin:at,target:at,hue:[1,9,6,1][k],height:1.3,action:2,start:game.t+k*.14,land:game.t+k*.14,end:game.t+1+k*.2,scale:1+k*.35})
 cue(game.model,3,1.5);game.flash(game.p,0xffd36c,4);game.sting('level');game.playSound('bell',game.p);game.save();boon();remark('Pell','That’s a piece of the sun on your back. Talan will want to see this.',6000)
}
function leaveRun(finish=true){
 if(!game.run)return
 const r=game.run;display('boon',false);stopScene();Object.assign(game.p,r.home);game.run=null;game.yaw=0;game.death=false;game.aggro=0;game.guard=0;game.cooldown.fill(0);game.rescueAt=0;game.fight.reset();restat()
 // Coming out into daylight is a breather. Nobody is waiting behind the door.
 game.ambushAt=Math.max(game.ambushAt,game.t+75)
 makePlayer();populate();game.refreshUI();game.closePanel();game.save()
 if(finish&&r.chapter)cinematic(r.i,true)
}
return {prizeNews,turnBook,weekGoal,weekCard,addMarks,rollSet,chance,role,barred,launch,lent,arriveAt,enterDelve,enterProving,enterHall,hallPick,enterDinner,
  enterArena,pals,fan,enterNight,matchTeam,spawnWave,victory,reveal,endReveal,boon,wearBoon,leaveRun}
}
