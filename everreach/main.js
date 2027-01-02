import {track,untrack,following,pinned} from './trail.js'
import {huntKill,newHunt,dropHunt,buyWare,huntLine,elderUnit} from './hunts.js'
import {note as noteLocal,noteKill,bookLuck} from './taskbooks.js'
import {takePal,palName,findYoung} from './pal.js'
import {due as longAway,cardHTML as welcomeHTML} from './welcome.js'
import {resumeStory,resumeButton} from './opening.js'
import {standing,standingPanel,credit} from './standing.js'
import {landPanel,mazePanel} from './atlas.js'
import {marketPanel,inTown} from './market.js'
import {discoveryNote} from './inscriptions.js'
import {introduce,bondsPanel,assist} from './pacts.js'
import {activityGrid} from './panelart.js'
import {collectionPanel,encounter,titleOf} from './collections.js'
import {fishingPanel} from './fishing.js'
import {requestsPanel} from './requests.js'
import {requests} from './requesttext.js'
import {stories} from './bondtext.js'
import {dose,ration,recipes} from './trades.js'
import {showCape} from './wardrobe.js'
import {add as addGoods,have,owned,skin,eat,train,upgrade,base as worthOf,goods as grown,craft,mastered,capeName,capePerk,ids as skillIds,skills as craftSkills} from './skills.js'
import {Harvest,isNode} from './harvest.js'
import {workshopPanel} from './workshop.js'
import {bench} from './bench.js'
import {capeClock} from './skillcape.js'
import {Toil} from './toil.js'
import {FrameBudget,frameGap,stickPush} from './performance.js'
import {loadHeroes,writeHero,removeHero,keepSpare,storage} from './saves.js'
import {addThreat,coverFor,jobs,chooseFoe,nextPlan,plans,rescueEvery,heroThreat,mostHurt,outfit,raise as rise,strike as strikeAlly,taunt} from './party.js'
import {opts,loadOptions,keepOptions,applyOptions,changeOption,optionButtons,calm,cameraSpeed} from './settings.js'
import {readSpeed} from './meter.js'
import {downfall,learn,skipLessons,route} from './coach.js'
import {preloadWorld,dressScene,enableSoftwareArt} from './paint.js'
import {attachShadow} from './shadows.js'
import {pose} from './motion.js'
import {feel,materialOf} from './feel.js'
import {swingLength,heldFor,swingPhase,hold,wound,reaction,flashAt,Tremor,watchImpacts} from './impact.js'
import {finishClock} from './finish.js'
import {SpellBatch} from './spells.js'
import {compass} from './interface.js'
import {contract} from './contracts.js'
import {entry} from './cellar.js'
import {setDial} from './sunvale.js'
import {vale,pack,clues,arrival,talan,odile,townsfolk,descend} from './vale.js'
import {showFace,talk,talking,endTalk,answer,advance,remark,hush} from './talk.js'
import {landmark} from './landmarks.js'
import {keeperFight} from './keeperfights.js'
import {beastFight,lingering,lull,wallShare} from './beastmoves.js'
import {wonders,wonderAt,wonderSpot} from './wonders.js'
import {Tale,tales,chapterState,remembered} from './story.js'
import {ninth,ninthName,ninthStory,ninthEnd,ninthOpen,ninthDone,ninthAt,gloomAt,smallTalk,answerOf} from './ninth.js'
import {encores,againBook,againEnd,againLeads} from './encores.js'
import {darken} from './shade.js'
import {faceProp,propHeight} from './storyprops.js'
import {SoftwareRenderer} from './software.js'
import {lend,plinth} from './studio.js'
import {makeMount,sit as astride,dismount,pace,chosen as myMount,mounts,stable,whistle} from './mounts.js'
import {grantTint,tints,weeklyTint} from './tints.js'
import {stablePanel} from './stable.js'
import {stir} from './stirring.js'
import {picture,hydrate} from './itemart.js'
import {paintGround,ringMark} from './decals.js'
import {drawArms,tickArms} from './arms.js'
import {deed as deedDone,grow as growArms,marks as deedMarks} from './deeds.js'
import {Words,words as wordBook,carried as wordOn,known as wordParts,learnWord} from './words.js'
import {arenaLost,placeBet,arenaOf,rankOf as arenaRank} from './ladder.js'
import {holdZoom} from './zoom.js'
import * as T from './three.js'
import {settleDown,tend,warm} from './sculpt.js'
import {tucked} from './quiet.js'
import {CastBar,castOf,breakable,toBreak,toShow,advice,nameplate,blockFor} from './castbar.js'
import {castSun,gradeColour,casts} from './sun.js'
import {skyMood,relief,edgeHero,outline,shadowEdge} from './light.js'
import {Treads,complete} from './treads.js'
import {Grass,keepClear} from './grass.js'
import {fold as tuck} from './folds.js'
import {opensAt,settleGates} from './opens.js'
import {keptText,atRisk} from './keepsafe.js'
import {centres,allowed,zoneAt,poolAt,height,buildWorld,clearance,heroView,block,paved} from './world.js'
import {makeHero,makeBeast} from './models.js'
import {sculpted,townsperson,adventurer,bodyFor,armsFor,callShadow} from './figures.js'
import {lighten} from './thrift.js'
// Someone who is not the player: a townsperson if they have a trade, otherwise an adventurer.
const someone=q=>{const m=makeHero(q);return q.trade?townsperson(m,q):adventurer(m,q)}
const dressed=q=>sculpted(makeHero(q),bodyFor(q),{race:q.race,arms:armsFor(q),who:q})
import {beside,aslant,astray,turnTo} from './sight.js'
import {fleshed,faceOf} from './beasts.js'
import {openTier,classes,races,specs,orders,slots,look,stats,give,roll,initGear,gearPanel,price,mantle,leanText,leanPowers} from './gear.js'
import {bounties,bountyEvent} from './bounties.js'
import {wearRelics} from './relicwear.js'
import {bestOmen,clearOmen,omenScale,omenText,omenTraits,openOmen} from './omens.js'
import {weekly,weekText,weekEvent,bossTwist,floorTwist,daysLeft,weekMarks} from './weekly.js'
import {gearPowers,relicDrop,strayRelic,trophy,relics,markGain} from './rewards.js'
import {troves,nextPiece,roadPiece,luckyPiece} from './troves.js'
import {arsenal,roadArm,luckyArm,armName} from './families.js'
import {Fight,upgradeTalents,kitOf,skillArt,describe,priceText} from './kit.js'
import {land,levels,beasts,kinds,seconds,secondKinds,chapter,ruins,story,closing,courier,rare,keepers,classesInfo,unlock,skillNames,foeHp,keepProgress,need,xpKill,rarityColor,icon,portrait} from './lore.js'
import {within} from './courts.js'
import {climb,floors} from './spire.js'
import {waves,muster as gather} from './raid.js'
import {audio,castSound} from './audio.js'
import {Soundscape} from './soundscape.js'
import {Critters} from './critters.js'
import {Festival} from './festival.js'
import {Motes} from './motes.js'
import {veil as fallVeil} from './water.js'
import {everything} from './fieldnotes.js'
import {Incidental} from './incidental.js'
import {spots,warden,way,heading} from './places.js'
import {placesOf,setPlaces,LivingWorld} from './townsfolk.js'
import {Byways} from './byways.js'
import {Strange} from './strange.js'
import {turnRift,riftSpot,offers,finishRift,takeStone,stones,setStone,insides,insideOf} from './rifts.js'
import {blind,underCard} from './undermere.js'
import {underland} from './underland.js'
import {manor,coach} from './manor.js'
import {trials,evenGear,provenId} from './proving.js'
import {choices as hallChoices,put as hallPut} from './trophyhall.js'
import {coachAt,coachLand} from './masks.js'
import {doorsOf,doors as talkers} from './talkdoors.js'
import {carried as strangeThing,oddStats,oddities,potionShare,firstBlow,echoShare,echoAfter,burnShare,burnReach,pageEvery,pageCost} from './oddities.js'
import {blessed,stonePace,stoneGold,stoneRage,stoneFind,stoneThorn,stoneSave,stoneOf} from './stones.js'
import {pick as pickBoast,breakBet,clock as betClock,betText,forfeit as loseBets,shirted} from './boasts.js'
import {nightFall,nightOf,canDark} from './longnight.js'
import {pedestal,secretHeight} from './secretprops.js'
import {fell as fellHere} from './memory.js'
import {perilOf,peril,perilCard,grimWin,grimNeed} from './peril.js'
import {townGap,townPlaces} from './towns.js'
import {Climate,Showers,applyLight} from './weather.js'
import {populace} from './populace.js'
import {errands} from './errands.js'
import {outings} from './outings.js'
import {overlay} from './overlay.js'
import {pages} from './pages.js'
import {realm} from './realm.js'
// Townsfolk live where each region's houses stand.
centres.forEach((c,k)=>{if(k)setPlaces(k,townPlaces(k,c),false)})

const $=s=>document.querySelector(s),doc=document,world=$('#world')
const cl=(a,l,h)=>Math.min(h,Math.max(l,a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),int=n=>Math.floor(Math.random()*n),choose=a=>a[int(a.length)]
const pos=(i,x=0,z=0)=>({x:centres[i][0]+x,z:centres[i][1]+z})
const text=(sel,t)=>{const e=$(sel);if(e.textContent!==t)e.textContent=t}
const html=(sel,t)=>{$(sel).innerHTML=t}
const btn=(a,n,c='edge',extra='')=>'<button class="'+c+'" data-act="'+a+'" '+extra+'>'+n+'</button>'
const ico=(a,i,label,c='round')=>btn(a,icon(i),c,'title="'+label+'" aria-label="'+label+'"')
const store=(()=>{try{return localStorage}catch{return null}})()
const budget=new FrameBudget()
let heroes=[],persist=true,muted=false,quality=1,saveNote='',taken=false
{
 const saved=loadHeroes(store);heroes=saved.heroes;persist=saved.ok;saveNote=saved.note
 try{muted=store.getItem('er.mute')==='1';const q=Number(store.getItem('er.res')??1);quality=[0,1,2].includes(q)?q:1}catch{}
 loadOptions(store);budget.target=opts.saver?30:60
 if(heroes.some(h=>h.kills>2))skipLessons()
}
let ui='title',p,run,st,scene,model,renderer,camera,worldScene,stepWorld,preview,previewGear,rotation,screen='',movieEnd,movieTime=0,heroTime=0,t=0,last=0,saveTimer=0,frame=0,toastTime,noticeTime,spawnTime=0
let herdAt=0,herd=-1,herdKnown=new Set(),steed=null,perch=0,gifts=[],rail=null,queued=0,autoTurn=0,spin=0,pressed=false,carried=0,thumb=0,closingIn=0,swing=0,swingSide=0,veil=0,pullIn=1, ambushAt=0, target,looting,approach=false,yaw=0,tilt=.42,cameraDist=opts.zoom,auto=0,guard=0,castLock=0,moveTime=0,aggro=0,hitTime=0,healTime=0,death=false,camY=0
let cooldown=Array(9).fill(0),stick={x:0,z:0},keys={},drag,stickId,changes=false,selectedTier=1,seenTier=1,omenPicks={},selectedMap=0,selectedMode='Dungeon',lastCombat='',effects=[],entities=[],near=[],friends=[],markers=[],task='',tempIcon='',targetFrame='',fightId=0,goal=null,hint='',walked=0,looked=0,keyboard=false,offer=null,offerUntil=0,priorFocus=null
const vec=new T.Vector3(),ray=new T.Raycaster(),proj=new T.Vector3(),geomCircle=new T.RingGeometry(.91,1,40),blob=new T.CircleGeometry(1,20),sharedShadow=new T.MeshBasicMaterial({color:0x152237,transparent:true,opacity:.26,depthWrite:false})
const display=(id,on)=>{$('#'+id).hidden=!on;if(id==='panel'){for(const k of ['play','title','create'])$('#'+k).inert=on;if(!on){priorFocus?.isConnected&&priorFocus.focus?.({preventScroll:true});priorFocus=null}}}
const here=()=>zoneAt(p.x,p.z)
const ground=(x,z)=>run?run.crawl?.ground(x,z)??0:height(x,z)
const free=(x,z)=>run?run.crawl?run.crawl.free(x,z):Math.hypot(x,z)<17:allowed(x,z)
// In a built dungeon, walls block sight. Everywhere else the view is open.
const sees=(a,b)=>!run?.crawl||run.crawl.clear(a,b)
const held=()=>talking()||!!run?.crawl?.cine
function notify(msg,ms=2400){clearTimeout(toastTime);$('#toast').className='';text('#toast',msg);display('toast',true);toastTime=setTimeout(()=>display('toast',false),ms)}
// A banner raised during a conversation waits for the end of it, so it never covers the speaker's face.
let waiting=null,banner=null
function announce(msg,sub='',ms=2400){
 if(chat){waiting=[msg,sub,ms];return}
 clearTimeout(noticeTime);banner={msg,sub,ms,at:t};html('#notice',msg+(sub?'<small>'+sub+'</small>':''));noticeTime=setTimeout(()=>html('#notice',''),ms)}
let critters,festival,incidental,treads
const scape=new Soundscape(),climate=new Climate()
let showers,motes,grass
// The bridge between the running game and the people who live in it.
const living=new LivingWorld({get p(){return p},time:()=>t,near:()=>near,zone:zoneAt,hour:()=>climate.hour,night:()=>climate.night,sky:()=>climate.report,calm:()=>t>aggro&&!death,health:()=>st.maxHp,
 unit:a=>unit(a),drop,announce,notify,sound,sting,play:(...a)=>{if(!muted)audio.play(...a)},earn:(xp,gold)=>earn(xp,gold),need:()=>need(p.level),needAt:need,levelOf:i=>levels[i],land:i=>land[i],save,perform:(n,i,x,z,band)=>{if(!muted)audio.perform(n,i,x,z,climate.night>.6,band)},festival:()=>festival,cue:(...a)=>cue(...a),attack:(...a)=>attack(...a),
 dialog:(a,b)=>dialog(a,b,true),button:(a,n,off)=>btn(a,n,'edge',off?'disabled':''),close:()=>closePanel(),loot:o=>loot(o),later:(fn,ms)=>{const h=p;setTimeout(()=>{if(p===h&&ui==='play')fn()},ms)},
 fieldLevel:i=>cl(p.level,levels[i],levels[i+1]-1),beast:(i,k)=>(kinds[i]+(k===1?1:0))%4,beastName:i=>beasts[i],goods,receive:item=>{p.inventory.push(item);p.collection[item.slot+'-'+item.rarity+'-'+item.tier]={...item};changes=true},befriend,speak:(...a)=>speak(...a),market:(e,line)=>openPanel('Market',{who:e.name,line}),helped:(i,kind)=>byways.helped(i,kind),adopt:e=>askAlong(e)})
// What the files split off from this one may use. Anything that changes is read and written through here, always fresh.
const game={
 attack,chase,checkZone,cinematic,clearUnits,cue,damage,dismiss,drop,findWonder,holdFocus,home,hurt,hurtAlly,interact,lightWonders,makePlayer,move,nearestEnemy,
 newHero,reloadHeroes,remove,removeUnit,resetInput,restat,retire,ring,select,shadow,smallShadow,sound,startHero,stopScene,unit,unseat,witness,
 get $(){return $},get able(){return able},set able(v){able=v},get addMarks(){return addMarks},get aggro(){return aggro},set aggro(v){aggro=v},
 get aim(){return aim},set aim(v){aim=v},get allies(){return allies},get ambushAt(){return ambushAt},set ambushAt(v){ambushAt=v},get announce(){return announce},
 get arena(){return arena},get arriveAt(){return arriveAt},get arriving(){return arriving},set arriving(v){arriving=v},
 get askedParty(){return askedParty},set askedParty(v){askedParty=v},get back(){return back},get barred(){return barred},
 get betList(){return betList},set betList(v){betList=v},get beyondTown(){return beyondTown},get bounty(){return bounty},get bountyPay(){return bountyPay},
 get bountyRegion(){return bountyRegion},set bountyRegion(v){bountyRegion=v},get bountyTask(){return bountyTask},get btn(){return btn},
 get budget(){return budget},get byways(){return byways},get camY(){return camY},set camY(v){camY=v},get camera(){return camera},set camera(v){camera=v},
 get castLock(){return castLock},set castLock(v){castLock=v},get chance(){return chance},get changes(){return changes},set changes(v){changes=v},
 get chapterPay(){return chapterPay},get chat(){return chat},set chat(v){chat=v},get cheer(){return cheer},get cl(){return cl},get climate(){return climate},
 get closePanel(){return closePanel},get closingIn(){return closingIn},set closingIn(v){closingIn=v},get companion(){return companion},
 get cooldown(){return cooldown},set cooldown(v){cooldown=v},get death(){return death},set death(v){death=v},get dialog(){return dialog},
 get dinnerCard(){return dinnerCard},get display(){return display},get dist(){return dist},get doc(){return doc},get dressed(){return dressed},
 get earn(){return earn},get enterDinner(){return enterDinner},get entities(){return entities},set entities(v){entities=v},get evading(){return evading},
 get explored(){return explored},get fallen(){return fallen},get fieldParty(){return fieldParty},get fight(){return fight},
 get finishChapter(){return finishChapter},get flash(){return flash},get floatAt(){return floatAt},get followed(){return followed},get free(){return free},
 get friends(){return friends},set friends(v){friends=v},get gearChanged(){return gearChanged},get gifts(){return gifts},set gifts(v){gifts=v},
 get goDown(){return goDown},get goal(){return goal},set goal(v){goal=v},get ground(){return ground},get guard(){return guard},set guard(v){guard=v},
 get harvest(){return harvest},get hasNews(){return hasNews},get heal(){return heal},get held(){return held},get here(){return here},
 get heroes(){return heroes},set heroes(v){heroes=v},get hint(){return hint},set hint(v){hint=v},get html(){return html},get hunterModel(){return hunterModel},
 get impacts(){return impacts},get int(){return int},get introAt(){return introAt},set introAt(v){introAt=v},
 get keyboard(){return keyboard},set keyboard(v){keyboard=v},get leaveRun(){return leaveRun},get lent(){return lent},get living(){return living},
 get lodging(){return lodging},get loot(){return loot},get looting(){return looting},set looting(v){looting=v},get matchTeam(){return matchTeam},
 get model(){return model},set model(v){model=v},get near(){return near},set near(v){near=v},get news(){return news},set news(v){news=v},
 get nextTask(){return nextTask},get noticeTime(){return noticeTime},set noticeTime(v){noticeTime=v},get notify(){return notify},
 get objective(){return objective},get odd(){return odd},get offer(){return offer},set offer(v){offer=v},
 get offerUntil(){return offerUntil},set offerUntil(v){offerUntil=v},get omenPicks(){return omenPicks},set omenPicks(v){omenPicks=v},
 get openPanel(){return openPanel},get p(){return p},set p(v){p=v},get payText(){return payText},get persist(){return persist},set persist(v){persist=v},
 get placeBounties(){return placeBounties},get plan(){return plan},set plan(v){plan=v},get playSound(){return playSound},get populate(){return populate},
 get pos(){return pos},get preparing(){return preparing},set preparing(v){preparing=v},get pullIn(){return pullIn},set pullIn(v){pullIn=v},
 get quality(){return quality},set quality(v){quality=v},get quarries(){return quarries},get quiet(){return quiet},get range(){return range},
 get ranks(){return ranks},get refreshUI(){return refreshUI},get renderer(){return renderer},set renderer(v){renderer=v},
 get rescueAt(){return rescueAt},set rescueAt(v){rescueAt=v},get results(){return results},get retiring(){return retiring},set retiring(v){retiring=v},
 get riftPlace(){return riftPlace},get riftVictory(){return riftVictory},get role(){return role},get run(){return run},set run(v){run=v},get save(){return save},
 get scene(){return scene},set scene(v){scene=v},get screen(){return screen},set screen(v){screen=v},get seenTier(){return seenTier},set seenTier(v){seenTier=v},
 get selectedMap(){return selectedMap},set selectedMap(v){selectedMap=v},get selectedMode(){return selectedMode},set selectedMode(v){selectedMode=v},
 get selectedTier(){return selectedTier},set selectedTier(v){selectedTier=v},get shown(){return shown},set shown(v){shown=v},
 get shrineNames(){return shrineNames},get sidePay(){return sidePay},get sideTask(){return sideTask},get someone(){return someone},get speak(){return speak},
 get spells(){return spells},get st(){return st},set st(v){st=v},get stands(){return stands},set stands(v){stands=v},get steady(){return steady},
 get steed(){return steed},set steed(v){steed=v},get sting(){return sting},get stocked(){return stocked},set stocked(v){stocked=v},get store(){return store},
 get storyTask(){return storyTask},get strange(){return strange},get striding(){return striding},set striding(v){striding=v},
 get swing(){return swing},set swing(v){swing=v},get t(){return t},set t(v){t=v},get tale(){return tale},get target(){return target},set target(v){target=v},
 get text(){return text},get toastTime(){return toastTime},set toastTime(v){toastTime=v},get toil(){return toil},get tracking(){return tracking},
 get tremor(){return tremor},get trip(){return trip},set trip(v){trip=v},get ui(){return ui},set ui(v){ui=v},get uiTick(){return uiTick},
 get unveiled(){return unveiled},set unveiled(v){unveiled=v},get updateNear(){return updateNear},get validSpot(){return validSpot},get vec(){return vec},
 get walled(){return walled},get ward(){return ward},set ward(v){ward=v},get wearOffer(){return wearOffer},get weekCard(){return weekCard},
 get words(){return words},get wordsmith(){return wordsmith},get work(){return work},get yaw(){return yaw},set yaw(v){yaw=v},
}
const {validSpot,locationTypes,shrineNames,beyondTown,packs,ranks,desk,valePeople,walled,deepFind,underDone,enterUnder,goDown,riftPlace,riftWatch,enterRift,
  riftVictory,riftAct,dinnerCard,populate,fieldParty,companion,takeForm,showUnit,cleanse,welcome,updateNear}=populace(game)
const {back,followed,quarries,bountyTask,sideTask,tracking,nextTask,storyTask,waitsOn,hasNews,asked,hearOut,upgradesReady,plural,bountyPay,sidePay,chapterPay,
  payText,bounty,words,placeBounties,openCache,objective,cheer,earn,explored,ascend,found,loot,wearOffer,gearChanged,encoreEnds,finishChapter}=errands(game)
const {prizeNews,turnBook,weekGoal,weekCard,addMarks,rollSet,chance,role,barred,launch,lent,arriveAt,enterDelve,enterProving,enterHall,hallPick,enterDinner,
  enterArena,pals,fan,enterNight,matchTeam,spawnWave,victory,reveal,endReveal,boon,wearBoon,leaveRun}=outings(game)
const {myFace,sit,drawResource,quiet,shut,stackCards,tickParty,tickResource,radar,showSky,hunterModel,offerUse,goTo,walkOver,ringAim,useText,under,enter,work,
  menu,guideTick,wayfind}=overlay(game)
const {questList,followQuest,metres,journal,huntArm,challenge,mapPins,guideTo,arrive,mapHTML,sighted,turnPage}=pages(game)
const {setting,askBackup,showNew,leadTo,backup,restore,roster,openRealm,fold}=realm(game)
const byways=new Byways({get p(){return p},hour:()=>climate.hour,here:()=>here(),pos:(i,...a)=>pos(i,...a),valid:o=>validSpot(o),unit:a=>unit(a),entities:()=>entities,near:()=>near,calm:()=>t>aggro&&!target?.enemy&&!death&&!run&&!talking()&&!screen&&!living.event,
 wipe:e=>{remove(e.zone);e.zone=null;e.warn=null},remove:e=>{removeUnit(e);for(const a of [entities,near,markers]){const j=a.indexOf(e);if(j>=0)a.splice(j,1)}},arrive:()=>updateNear(),
 speak:(...a)=>speak(...a),announce,notify,remark,sound,sting,save,dialog:(a,b)=>dialog(a,b,true),button:(a,n,c='edge')=>btn(a,n,c),close:()=>{closePanel();uiTick()},
 later:(fn,ms)=>{const h=p;setTimeout(()=>{if(p===h&&ui==='play'&&!run&&!death)fn()},ms)},
 stock:(k,i,n)=>{addGoods(p,k,i,n);const h=p;setTimeout(()=>{if(p===h)stocked=true},13000)},rest:()=>heal(st.maxHp),pass:n=>climate.passUntil((climate.hour+n)%24),marks:addMarks,
 rouse:o=>{const e=unit({ambush:true,...o,enemy:true,level:o.stalker||o.echo?p.level:cl(p.level,levels[o.i],levels[o.i+1]-1)});e.active=true;updateNear();return e},
 restat:()=>gearChanged(),explore:(i,share)=>explored(i,share),time:()=>t,safe:()=>dist(p,pos(here()))<30||harvest.job||climate.report.kind==='firestorm',ahead:()=>Math.PI-yaw,hunter:q=>hunterModel(q),beast:i=>({kind:kinds[i],name:beasts[i]}),evading:()=>evading(),select:(e=null)=>select(e,false),glow:(o,c)=>flash(o,c,3),float:(o,s,c)=>floatAt(o,s,c,2.6),
 smoke:e=>{for(let k=0;k<4;k++)arena.burst(e.x+Math.sin(k*1.6)*.7,e.z+Math.cos(k*1.6)*.7,1.2,9)},snare:s=>{snared=t+s},delay:s=>{for(let k=1;k<9;k++)if(k!==4)cooldown[k]=Math.max(cooldown[k],t)+s},blind:ms=>{const el=$('#play');el.classList.add('blinded');setTimeout(()=>el.classList.remove('blinded'),ms)},
 swing:()=>cue(model,3,.7),shine:()=>{flash(p,0xffd36c,3);ascend(3,.9,1.8,6)},dressed:()=>look(p),
 sculpture:s=>{
  // Posed once, then left still: nothing here carries a rig, so the game never animates it.
  const o=new T.Group(),m=someone({...s,name:'Statue'}),base=pedestal();base.traverse(k=>{k.userData.plinth=true});pose(m,1.3,false,0,-1,0,0,0,{});m.position.y=.9;m.scale.multiplyScalar(1.25);o.add(m,base);Object.defineProperty(o.userData,'sculpt',{get:()=>m.userData.sculpt});return o}})
// The doors that talk, the eight strange things, and the dead.
const odd=()=>strangeThing(p,run)
const strange=new Strange(Object.assign(Object.create(byways.g),{zone:zoneAt,friend:()=>entities.some(e=>(e.pal||e.ally&&!e.leaves)&&!e.dead&&dist(e,p)<16),meals:()=>{let n=0;for(let g=0;g<8;g++)n+=have(p,'meal',g);return n},eat:n=>{for(let g=0;g<8&&n>0;g++){const k=Math.min(n,have(p,'meal',g));if(k)addGoods(p,'meal',g,-k);n-=k}stocked=true},
 loot:o=>loot(o),weakest:()=>slots.slice().sort((a,b)=>(p.gear[a]?.ilvl||0)-(p.gear[b]?.ilvl||0))[0],quake:n=>tremor.add(t,n,Math.sin(p.angle),Math.cos(p.angle)),speaking:e=>chat?.e===e&&t-chat.start<3.4,riding:()=>!!steed,fighting:()=>t<aggro||!!target?.active,health:()=>p.hp/st.maxHp,inRun:()=>run,goldText:n=>n.toLocaleString('en')+' gold',
 camp:i=>pos(i,...spots[i].camp),pin:q=>{track(p,'pin',q);save()},travel:q=>travelTo(q)}))
// What a strange thing does in a fight: the second shadow strikes late, and the coal burns whoever stands close.
let later=[],burnAt=0,turned=0
function oddFight(){
 if(later.length){const due=later.filter(q=>t>=q.at);if(due.length){later=later.filter(q=>t<q.at);for(const {e,n} of due)if(entities.includes(e)&&e.m&&!e.wait&&!e.dead&&!e.locked&&e.hp>0){floatAt(e,String(Math.round(n*through(e))),'#c3a4ff',1.5);hurt(e,n)}}}
 if(t>=burnAt){burnAt=t+1;if(t<aggro&&odd()==='heart')for(const e of near.slice())if(e.enemy&&e.active&&e.m&&!e.wait&&!e.dead&&!e.locked&&e.hp>0&&dist(e,p)<burnReach+(e.boss?1.5:0)){const n=st.power*burnShare;floatAt(e,String(Math.max(1,Math.round(n*through(e)))),'#ff9a4a',1.4);hurt(e,n)}}
}
// The page gives every fifth attack skill back. Shields, potions and the great skill are not counted.
function turnLeaf(k){
 if(odd()!=='page'||[3,4,7].includes(k)||++turned%pageEvery)return
 cooldown[k]=Math.min(cooldown[k],t+.6);p.hp=Math.max(1,p.hp-Math.round(st.maxHp*pageCost));floatAt(p,'Again','#fff0b0',2.9)
}
function travelTo(q){if(run||death||!p)return;if(t<aggro)return notify('Not in the middle of a fight.');const o=validSpot({x:q.x,z:q.z});settleAt(o.x,o.z)}
// The Words of Dawn: the black walls that hold them, and the shout itself.
const wordsmith=new Words({get p(){return p},get fight(){return fight},time:()=>t,scene:()=>scene,ground:(x,z)=>ground(x,z),pos:(i,...a)=>pos(i,...a),block:(...a)=>block(...a),unit:a=>unit(a),entities:()=>entities,near:()=>near,valid:o=>validSpot(o),
 foes:()=>near.filter(e=>e.enemy&&e.m&&!e.wait&&!e.dead&&!e.locked),
 // A shout goes where the fight is, as an attack does.
 face:()=>{const d=e=>Math.hypot(e.x-p.x,e.z-p.z),e=target?.enemy&&!target.wait&&d(target)<16?target:wordsmith.g.foes().filter(e=>d(e)<16).sort((a,b)=>d(a)-d(b))[0];if(e)p.angle=Math.atan2(e.x-p.x,e.z-p.z)},
 quiet:()=>t>aggro&&!target?.enemy&&!death&&!run&&!talking()&&!screen&&!living.event,calm:()=>calm(),can:()=>{if(ui!=='play'||screen||death||held())return false;if(steed)unseat();return true},
 rouse:o=>byways.g.rouse(o),later:(...a)=>byways.g.later(...a),announce,notify,remark,sound,sting,save,speak:(...a)=>speak(...a),dialog:(a,b)=>dialog(a,b,true),button:(a,n,c='edge')=>btn(a,n,c),close:()=>{closePanel();uiTick()},
 quake:n=>tremor.add(t,n,Math.sin(p.angle),Math.cos(p.angle)),silence:s=>{if(!muted)audio.silence(s)},shine:(c,hue)=>{flash(p,new T.Color(c).getHex(),5);ascend(hue,1.2,2.2,hue)},behold:e=>{beheld=e?{e,tilt}:(beheld&&(tilt=beheld.tilt),null)},glow:(c,r)=>{flash(p,new T.Color(c).getHex(),r);setTimeout(()=>p&&ui==='play'&&flash(p,new T.Color(c).getHex(),r*.7),90)},
 gesture:()=>{cue(model,3,.8);castLock=Math.max(castLock,t+.35)},told:()=>{aggro=Math.max(aggro,near.some(e=>e.enemy&&e.active&&!e.wait)?t+4:0);witness('word')},
 roar:(w,n)=>{const o=new T.Vector3(p.x,ground(p.x,p.z)+1.1,p.z),hue=wordBook[w].hue;sound(w===4||w===0?'burst':w===5||w===7?'heal':'shield');playSound('bell',p)
  if(w===6)for(let k=0;k<3+n;k++){const d=2.4+k*2.3,a=p.angle+(k%2?.16:-.16);arena.burst(p.x+Math.sin(a)*d,p.z+Math.cos(a)*d,1.1+k*.25,hue)}
  else spells.event({origin:o,target:o,hue,height:1,action:2,start:t,land:t,end:t+1,scale:1.5+n*.5})},
 strike:(e,w)=>fight.host.glow('hit',e),bolt:e=>{const at=new T.Vector3(e.x,ground(e.x,e.z)+.3,e.z);spells.event({origin:at.clone().setY(at.y+9),target:at,hue:8,height:1,action:2,start:t,land:t+.06,end:t+.7,scale:1.3});arena.burst(e.x,e.z,1.2,8);climate.flash=Math.max(climate.flash,.5);sound('burst')},
 brew:()=>{if(!run)climate.force('storm',here())},still:on=>$('#play').classList.toggle('slowed',on),breakHeavy:e=>fight.host.breakHeavy(e),sooner:(k,s)=>{cooldown[k]-=s},
 shove:(e,far,c)=>shoves.push(c?{e,x:c.x-e.x,z:c.z-e.z,start:t,far:-far}:{e,x:e.x-p.x||.01,z:e.z-p.z,start:t,far}),
 banner:(text,tint)=>{const el=doc.createElement('div');el.className='wordCry';el.style.setProperty?.('--tone',tint);el.textContent=text;$('#play').append(el);setTimeout(()=>el.remove(),1900)},
 vault:i=>pos(i,...spots[i].vault),pin:q=>{track(p,'pin',q);save()}})
// A town pet that likes the hero asks to come along, in its own way.
function askAlong(e){
 if(p.pal||run||death||t<aggro||held()||screen||dist(p,e)>9)return
 speak(e,{name:e.name,lines:[e.name+' sits down on your foot and looks up the road, then at you, then up the road again.'],choices:[['Come on, then',()=>{takePal(p,'t'+e.i);save();pals.watch();setTimeout(()=>announce(e.name+' is coming with you','Give your pet another name in More, under Stable, Pets.',4400),500)}],['Stay and look after the town',()=>{}]]})
}
// Trees, seams, beds and pools, and what the screen says about them. Every find passes through `on`.
const harvest=new Harvest({get p(){return p},get t(){return t},get scene(){return scene},get model(){return model},ground,remove,
 shore:q=>run?.deep?run.crawl.shore(q):poolAt(q.x,q.z)<2.3,surface:()=>run?.deep?run.crawl.surface:undefined,busy:()=>t<aggro||!!death||!!held()||walled(),say:msg=>notify(msg,2600),
 sound:(name,at)=>playSound(name,at||p),on:(r,j)=>{if(run?.deep)return deepFind(r,j);if(j.skill!=='fish'&&r.n&&stoneFind(p)){addGoods(p,craftSkills[j.skill].kind,j.g,1);floatAt(p,'One more','#7fd8ff',2.9)}if(r.n){noteLocal(p,here(),'gather');if(j.skill!=='fish'&&bookLuck(p,here())){addGoods(p,craftSkills[j.skill].kind,j.g,1);floatAt(p,'One more','#ffe2a0',2.9)}}toil.gain(j.skill,r,{g:j.g});stocked=true;byways.chance(j.skill==='fish'?'fish':'tool');if(r.up||r.heart)save()},
 show:e=>{removeUnit(e);if(near.includes(e)&&!showUnit(e))near=near.filter(o=>o!==e)},
 near:()=>near,start:j=>toil.start(j),
 walk:(e,dt,stop)=>{const moved=chase(p,e,6.6,dt,stop);p.angle=Math.atan2(e.x-p.x,e.z-p.z);return moved}})
const toil=new Toil({get p(){return p},get t(){return t},get el(){return $('#craft')},hidden:k=>opts.hushed.includes(k),float:(...a)=>floatAt(p,...a),announce,sound,
 ascend:()=>ascend(3,.9,1.8,6),later:fn=>{const h=p;setTimeout(()=>{if(p===h)fn()},screen?900:1900)},master})
// Level 99. The cape goes on in front of everyone, and the tenth brings one more.
function master(k){
 const cape=k=>({slot:'back',cape:k,name:capeName(k),note:'Level 99 · '+capePerk(k)}),all=mastered(p).length===skillIds.length
 if(run||death||held()||ui!=='play')return setTimeout(()=>p&&master(k),4000)
 const next=all&&k!=='all'?()=>{closePanel();setTimeout(()=>master('all'),600)}:null
 clearPanel();if(!reveal(cape(k),next)){craft(p).cape=k;showCape(p);gearChanged()}
}
function drop(e){if(!e)return;if(target===e)select(null);if(looting===e)looting=null;e.dead=true;removeUnit(e);const n=entities.indexOf(e);if(n>=0)entities.splice(n,1)}
function befriend(e,on){
 if(on){introduce(p,e);friends.push(e);outfit(e,st.maxHp)}else{const n=friends.indexOf(e);if(n>=0)friends.splice(n,1);if(ward===e)ward=null}
 removeUnit(e)
}
const cap=s=>s[0].toUpperCase()+s.slice(1)
// Three offers for the hero's weakest slots, priced in regular hunts.
function goods(){
 const weak=slots.slice().sort((a,b)=>(p.gear[a]?.ilvl||0)-(p.gear[b]?.ilvl||0)),base=6*(2+p.level)
 return [[1,1.2,weak[0]],[2,7,weak[1]],[p.level<10?2:3,p.level<10?7:30,weak[int(3)]]].map(([rarity,k,slot])=>{const item=roll({...p,collection:{}},{rarity,slot,level:p.level});const worn=p.gear[slot]?.ilvl||0;if(item.ilvl<=worn)item.ilvl=worn+rarity;return {item,price:Math.round(base*k),colour:rarityColor[rarity],note:cap(slot)+' · Item level '+item.ilvl+' · Yours is '+(p.gear[slot]?.ilvl||0)+(item.lean?' · '+leanText(p,item):'')}})
}
// Interface and reward sounds by name. Combat sounds listen to feel.js.
function sound(name='tap'){if(!muted)audio.play(name)}
function sting(name){if(!muted)audio.sting(name)}
function hear(dt){
 const inWorld=p&&(ui==='play'||ui==='movie')
 scape.update(dt,inWorld?{ui,menu:!!screen,talk:!!held(),x:p.x,z:p.z,yaw,zone:run?run.i:here(),run,model,cls:p.cls,near,fighting:t<aggro,hurt:death?0:p.hp/st.maxHp,sky:climate.report}:{ui})
}
function save(){
 if(!p||taken||!heroes.includes(p))return
 let data
 if(run)data={...p,...run.home,hp:Math.max(1,Math.min(p.hp,st.maxHp))}
 const result=writeHero(store,heroes,p,data)
 if(result==='failed'){if(persist)notify('This browser could not save. Keep this tab open and use Back up heroes in More, under Settings.',7000);persist=false}
 else if(result==='saved')persist=true
 else taken=true
}
// The same hero has moved on in another tab. Close this copy without saving it.
function yieldHero(){
 taken=false;stopScene();run=null;p=null;death=false;home()
 notify('This hero was played in another tab. That progress is safe. Continue to load it.',7000)
}
function reloadHeroes(){
 const saved=loadHeroes(store)
 if(saved.ok&&(saved.heroes.length||!saved.note)&&persist)heroes=saved.heroes
}
function setUI(n){if(n==='title')display('toast',false);ui=n;['title','create','movie','play'].forEach(k=>display(k,k===n));resetInput();frame=0}
let hub=null
function dropStick(){stickId=hub=null;stick.x=stick.z=0;$('#stick').style.transform='';$('#stick i').style.transform='none'}
function resetInput(){stick={x:0,z:0};keys={};drag=null;trip=null;menu.lift();menu.close();dropStick()}
function home(){
 if(run)leaveRun(false)
 save();stopScene();p=null;preview=null;screen='';display('panel',false);setUI('title');reloadHeroes()
 html('#start',heroes.length?btn('continue','Continue','btn')+btn('roster','Choose hero'):btn('new','Create hero','btn')+btn('trial','Level 60 trial')+btn('restore','Restore a backup','plain'))
 if(heroes[0]){
  const h=heroes[0];$('#start').insertAdjacentHTML('beforeend','<div class="lastHero"><span class="portrait" style="'+portrait(h.cls)+'"></span><span>'+h.name+' · Level '+h.level+' '+classes[h.cls]+'</span></div>')
  const say=keptText(heroes);if(say)$('#start').insertAdjacentHTML('beforeend','<div class="keepRow'+(heroes.some(h=>atRisk(h)>=5)?' due':'')+'"><span>'+say+'</span>'+btn('backup','Back up','plain')+'</div>')
 }
 html('#utilities',ico('help','book','How to play')+ico('sound',muted?'mute':'sound',muted?'Enable sound':'Mute sound'))
}
function init3d(){
 if(renderer)return true
 const context=world.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 if(!context)enableSoftwareArt()
 renderer=context?new T.WebGLRenderer({canvas:world,context,antialias:true}):new SoftwareRenderer(world)
 gradeColour(renderer)
 // Asking whether each shader compiled makes the phone stop and wait for the answer.
 if(context)renderer.debug.checkShaderErrors=false
 paintGround(!!context);drawArms(!!context)
 if(context)lend(renderer,()=>worldScene?.environment)
 camera=new T.PerspectiveCamera(54,1,.11,420)
 resize();worldScene=new T.Scene();if(context){const add=worldScene.add;worldScene.add=function(...o){for(const k of o)if(k?.traverse)warm(k);return add.apply(this,o)}};stepWorld=buildWorld(worldScene);stepWorld.simple=!renderer.isWebGLRenderer;dressScene(worldScene);showers=new Showers(worldScene);motes=new Motes(worldScene);if(context){for(const {0:i,1:d} of talkers.entries()){const {0:x,1:z}=d.at,r=Math.hypot(x,z);keepClear(centres[i][0]+x+3*x/r,centres[i][1]+z+3*z/r,2.7)}grass=new Grass(worldScene,stepWorld.land,zoneAt)};treads=new Treads({hero:()=>model,tier:()=>complete(look({...p,unseen:{}})),slope:(x,z)=>run?null:[(ground(x+.3,z)-ground(x-.3,z))/.6,(ground(x,z+.3)-ground(x,z-.3))/.6]});critters=new Critters(worldScene,(n,o)=>{if(!muted)audio.play(n,o)},sighted);incidental=new Incidental(worldScene,{play:(n,o)=>{if(!muted)audio.play(n,o)},surface:(x,z)=>scape.surface(x,z)});festival=new Festival(worldScene,(n,o)=>{if(!muted)audio.play(n,o)});for(let i=0;i<8;i++)living.furnish(worldScene,i);scene=worldScene;return true
}
function resize(){
 budget.reset()
 if(!renderer)return
 fitViewport()
}
function fitViewport(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
 const scale=budget.resolution(w,h,devicePixelRatio,quality,renderer instanceof SoftwareRenderer)
 rail=null;renderer.setPixelRatio(scale);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
}
function remove(m){
 if(!m)return;m.removeFromParent();m.userData.sculpt?.dispose()
 m.traverse(k=>{if(k.isInstancedMesh)k.dispose();if(k.isSkinnedMesh)k.skeleton.dispose();if(!k.isSprite&&k.geometry&&k.geometry!==geomCircle&&k.geometry!==blob&&!k.geometry.userData.shared)k.geometry.dispose();if(k.material&&!k.material.userData.shared&&k.material!==sharedShadow)k.material.dispose()})
}
function shadow(m,size=.74){
 let sh=new T.Mesh(blob,sharedShadow);sh.scale.set(size,size*.84,1);sh.rotation.x=-Math.PI/2;sh.position.y=.055;sh.userData.shadow=true;m.add(sh)
 casts(m);m.userData.mover=true;if(!preview)attachShadow(m,size,ground)
 if(typeof Image!=='undefined'&&!sharedShadow.map){
  const c=doc.createElement('canvas');c.width=c.height=96
  const g=c.getContext('2d'),fade=g.createRadialGradient(48,48,0,48,48,48)
  fade.addColorStop(0,'#fff');fade.addColorStop(.45,'#ffffffac');fade.addColorStop(1,'#ffffff00')
  g.fillStyle=fade;g.fillRect(0,0,96,96);sharedShadow.opacity=.63;sharedShadow.map=new T.CanvasTexture(c);sharedShadow.needsUpdate=true
 }
}
function ring(color,r,a=1,solid=false){
 let v=ringMark(color,a,solid)||new T.Mesh(solid?blob:geomCircle,new T.MeshBasicMaterial({color,transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide}))
 v.rotation.x=-Math.PI/2;v.scale.setScalar(r);return v
}
function stopScene(){
 clearUnits();unseat();remove(model);remove(leaving);model=leaving=null;festival?.stop();faceSun(false)
 if(scene&&scene!==worldScene)remove(scene);scene=worldScene
}
// Riding is for the open road. Any fight, door or conversation sets the hero down.
function unseat(){
 if(!steed)return
 remove(steed);steed=null;dismount(model)
 if(model&&ui==='play')flash(p,0xffe2a0,1)
}
function ride(){
 if(ui!=='play'||screen||death||held())return
 if(steed){unseat();return}
 const id=myMount(p)
 if(id==null)return notify('Defeat a keeper to win a mount.')
 if(run)return notify('There is no room to ride in here.')
 if(t<aggro||target?.enemy&&dist(p,target)<range()+7)return notify('Finish the fight first.')
 approach=false;queued=0;steed=makeMount(id);shadow(steed,1.15);scene.add(steed)
 steed.position.copy(model.position);steed.rotation.y=model.rotation.y;sound('open');flash(p,0xffe2a0,1.3)
}
// Anything the hero does with their hands ends the ride.
const busyHands=()=>run||harvest.job||t<aggro||approach||queued||rollCast||dash||t-rollAt<rollTime||t<hitTime||!!model.userData.dance&&t<model.userData.dance.start+model.userData.dance.length
// Making a figure is tried twice, so that one slip never leaves anyone invisible.
const steady=make=>{try{return make()}catch(e){console.warn('Made again after a slip',e);return make()}}
function makePlayer(){
 const made=steady(()=>{const m=dressed({cls:p.cls,race:p.race,she:p.she,gear:myLook()});wearRelics(m,myLook());return m})
 remove(model);model=made;model.userData.idles=true;shadow(model);setDial(p.trial?8:p.completed.length);scene.add(model);model.rotation.y=p.angle??Math.PI;model.position.set(p.x,ground(p.x,p.z),p.z)
}
function newHero(trial){
 if(!init3d())return
 stopScene();preview={cls:0,race:0,she:0,spec:0,level:trial?60:1,trial,name:'',tier:0,choice:'cls'}
 rotation=-.19;scene=worldScene;faceSun(true);setUI('create');createUI()
}
// By day the sun stands behind the path. On the dais it comes round to light the face.
function faceSun(front){
 const sun=worldScene?.children.find(o=>o.isDirectionalLight);if(!sun)return
 sun.userData.home??=sun.position.clone();sun.userData.power??=sun.intensity
 if(front){sun.position.set(-26,34,44);sun.intensity=sun.userData.power*1.18}
 else{sun.position.copy(sun.userData.home);sun.intensity=sun.userData.power}
}
function createUI(){
 const q=preview,first=!$('#create .choices')
 const tab=(n,arr)=>arr.map((a,i)=>btn(n+'-'+i,(n==='cls'||n==='race'?'<span class="portrait '+(n==='race'?'lineage':'')+'" style="'+portrait(i)+'"></span><b>'+a+'</b>':a),'pick'+(q[n]===i?' active':''),'aria-pressed="'+(q[n]===i)+'"')).join('')
 const chosen={cls:classes[q.cls],race:races[q.race],spec:specs[q.cls][q.spec],look:q.she?'Woman':'Man'}
 const page={cls:()=>'<div class="faces">'+tab('cls',classes)+'</div>',race:()=>'<div class="faces">'+tab('race',races)+'</div>',
  spec:()=>'<div class="detail"><div class="pair">'+tab('spec',specs[q.cls])+'</div><div class="tile"><b>'+kitOf(q).res.name+'</b>'+kitOf(q).how+'</div></div>',
  look:()=>'<div class="detail"><div class="pair">'+tab('she',['Man','Woman'])+'</div><label><span class="eyebrow">Try on armour</span><select id="try"><option value="0">Starting equipment</option>'+orders.map((n,i)=>'<option value="'+(i+1)+'" '+(q.tier===i+1?'selected':'')+'>Tier '+(i+1)+' · '+n+'</option>').join('')+Object.entries(troves).map(([id,s])=>'<option value="'+id+'" '+(q.tier===id?'selected':'')+'>'+s.n+'</option>').join('')+'</select></label><small>'+(q.trial?'Separate save. Start at level 60 in rare gear.':testing?'Test page: pick a tier and enter the world wearing it, at level 60.':'Start at level 1. Earn previewed armour at 60.')+'</small></div>'}
 html('#create','<aside id="heroSpin"></aside><div class="marquee">'+ico('home','close','Return to title')+'<div><span class="eyebrow">'+(q.trial?'Level 60 trial':'New hero')+'</span><h2>'+classes[q.cls]+'</h2><small>'+classesInfo[q.cls]+'</small></div>'+ico('demo','Journey','Preview attack')+'</div><div class="choices'+(first?' rise':'')+'"><div class="tabs">'+[['cls','Class'],['race','Ancestry'],['spec','Path'],['look','Look']].map(([k,n])=>btn('pick-'+k,n+'<small>'+chosen[k]+'</small>',q.choice===k?'here':'')).join('')+'</div><div class="choice">'+page[q.choice]()+'</div><div class="finish"><input maxlength="16" id="heroName" autocomplete="off" aria-label="Hero name" placeholder="Name: Aren" value="'+q.name+'">'+btn('begin',q.trial?'Start trial':'Enter world','btn')+'</div></div>')
 $('#create').classList.toggle('low',!!q.low)
 $('#heroName').oninput=e=>{q.name=e.target.value.replace(/[^\p{L}0-9 '-]/gu,'').slice(0,16);e.target.value=q.name}
 if($('#try'))$('#try').onchange=e=>{q.tier=troves[e.target.value]?e.target.value:+e.target.value;showPreview()}
 $('#heroSpin').onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX};e.target.setPointerCapture(e.pointerId)}
 $('#heroSpin').onpointermove=e=>{if(drag&&drag.id===e.pointerId){rotation+=(e.clientX-drag.x)*.015;drag.x=e.clientX}}
 showPreview()
}
// The hero on the dais stays until the next one has arrived, so nobody sees an empty stage.
let leaving=null,leaveBy=0
function showPreview(){
 spells.reset();const q=preview,waiting=leaving&&!model?.userData.figure
 if(waiting)remove(model);else{remove(leaving);leaving=model}
 previewGear=q.tier?Object.fromEntries(slots.map(s=>[s,troves[q.tier]?{slot:s,tier:0,suit:q.tier,rarity:3,level:60}:{slot:s,tier:q.tier,rarity:3,level:60}])):initGear({...q}).gear
 model=dressed({...q,gear:previewGear})
 // On the dais a hunter shows the bow in hand, not slung.
 model.userData.inHand=true
 // Tall helms, wings and halos arrive with the sculpted body, so measure again then.
 const own=model,measure=()=>{if(preview===q&&model===own){own.updateMatrixWorld(true);const at=own.position.y;q.height=cl(new T.Box3().setFromObject(own,true).max.y-at,2.25,3.85);own.userData.tall=q.height}}
 measure();if(!model.userData.figure)model.userData.dressed=measure
 // A revolving stone dais separates the figure from the path underfoot.
 model.add(plinth())
 shadow(model);scene.add(model);model.position.set(-270,height(-270,120)+.19,120)
 leaveBy=t+6;if(leaving&&!model.userData.figure)model.visible=false;else{remove(leaving);leaving=null}
}
// The private test page starts a hero in whatever set is being previewed. The live game never does.
const testing=globalThis.document?.documentElement?.dataset?.trial!==undefined
function begin(){
 const q=preview,dress=testing&&q.tier
 if(dress){q.trial=true;q.level=60}
 p=initGear({id:Date.now(),name:q.name.trim()||'Aren',race:q.race,she:q.she,cls:q.cls,spec:q.spec,trial:q.trial,level:q.level,xp:0,trackSide:false,scouted:[],clues:[],fast:false,curve:2,gold:q.trial?900:0,x:q.trial?-270:arrival.x,z:q.trial?120:arrival.z,angle:Math.PI,kills:0,found:[],zones:q.trial?[0,1,2,3,4,5,6,7]:[0],progress:Array(8).fill(0),picked:[],bosses:[],wins:{},legend:0,played:0,completed:[],rares:[],floors:0})
 if(testing&&p.trial){p.steeds=mounts.map(m=>m.id);p.tints=tints.map(c=>c.id)}
 if(dress)for(const slot of slots)p.gear[slot]=roll(p,slot==='weapon'?{slot,rarity:4}:troves[q.tier]?{slot,suit:q.tier,ilvl:155}:{slot,tier:q.tier})
 p.hp=stats(p).maxHp;heroes.unshift(p);navigator.storage?.persist?.().catch?.(()=>{});startHero(p,true)
}
function startHero(h,fresh=false){
 if(!init3d())return
 const away=!fresh&&longAway(h)?h.savedAt:0
 closePanel();stopScene();p=h;preview=null;climate.reset(p.clock??8.5);living.reset();heroes=[h,...heroes.filter(a=>a!==p)];taken=false;offer=null;goal=null;gifts=[];if(!fresh)keepSpare(store)
 if(!allowed(p.x,p.z)){const s=validSpot({x:p.x,z:p.z});if(allowed(s.x,s.z))Object.assign(p,s);else Object.assign(p,pos(here(),0,18))}
 openTier(p);settleGates(p);const rebuilt=upgradeTalents(p);keepProgress(p);fight.reset();restat();p.hp=cl(p.hp,1,st.maxHp)
 if(rebuilt)setTimeout(()=>notify('Talents have been rebuilt. Your points are ready to spend again.',6000),3200)
 plan='Focus';p.clues??=[];p.scouted??=[];p.timers??={};p.fast??=false;ambushAt=t+75;changes=false;selectedTier=seenTier=p.maxTier;omenPicks={};selectedMap=here();selectedMode=p.level===60?'Tower':'Dungeon';yaw=0;tilt=.245;cooldown.fill(0);rescueAt=0;death=false;aggro=0;guard=0;auto=0;castLock=0;frame=0;makePlayer();populate();refreshUI();save()
 if(fresh&&!p.trial)cinematic(0,false)
 else {setUI('play');if(p.trial&&fresh){uiTick();openPanel('Journey')}else if(away)welcomeBack(away);else announce(land[here()],'Welcome back, '+p.name)}
}
// `savedAt` is when the hero was last saved before today. Starting has already written a new one.
function welcomeBack(savedAt){
 uiTick();const {0:n,1:line,2:to}=nextTask();dialog('Welcome back, '+p.name,welcomeHTML({...p,savedAt},here(),[n,line],metres(to),btn),true)
}
function cinematic(i,end){
 unseat();setUI('movie');movieTime=0;if(model)model.userData.gesture=null
 html('#movie',ico('next','close','Skip scene')+'<div class="eyebrow">'+(i>=againBook?'A second chapter · '+land[i-againBook]:i===ninth?end?'The end of the road':'Chapter 9 · '+land[0]:(end?'Shard recovered':'Chapter '+(i+1))+' · '+land[i])+'</div><h2>'+(i>=againBook?encores[i-againBook].name:i===ninth?ninthName:chapter[i])+'</h2><p class="story">'+(i>=againBook?end?againEnd(p,i-againBook):encores[i-againBook].story:i===ninth?end?ninthEnd(p):ninthStory:end?closing[i]+(remembered(p,i)?'<br><br>'+remembered(p,i):''):story[i])+'</p>'+btn('next',end?'Continue':'Set out','btn'))
 movieEnd=()=>{setUI('play');yaw=0;uiTick();if(i===0&&!end)announce('Wolves at the gate','Attack targets a wolf and moves you closer.',1750)}
}
// Chapter nine opens with the sky going out, the first time the hero is in Sunvale with every shard home.
function openNinth(){if(run||here()!==0||!ninthOpen(p)||ninthDone(p)||p.darkened||ui!=='play')return false;p.darkened=true;save();cinematic(ninth,false);return true}
// A second chapter opens the same way, the first time it leads.
function openSecond(){const i=here();if(run||ui!=='play'||!againLeads(p,i)||p.again?.includes(i)||living.event||steed)return false;(p.again??=[]).push(i);tale.place(i);save();cinematic(againBook+i,false);return true}
// The ending waits until nothing else is on the screen. It is owed until it has been shown, even after a reload.
function endNinth(){
 if(run||ui!=='play'||!ninthDone(p)||p.shadowed)return false
 const c=answerOf(p),item=lastShadowPrize();p.shadowed=true;save();cinematic(ninth,true)
 const end=movieEnd;movieEnd=()=>{end();if(!c)smallShadow();reveal(item)};return true
}
// What the last chapter leaves in the hero's hands. At level 60 the Eclipse set begins here.
function lastShadowPrize(){
 const item=give(p,{relic:'longshadow',level:p.level});item.fable=1
 p.gold+=2500;if(p.level===60){
  addMarks(10);const ilvl=75+p.maxTier*10,slot=nextPiece(p,'eclipse',ilvl)
  if(slot){const won=loot({suit:'eclipse',slot,ilvl});notify(won.name+' is in your bag.')}
 }
 return item
}
// If the hero said it could stay, it did.
function smallShadow(){
 if(run||!ninthDone(p)||answerOf(p)||entities.some(e=>e.small))return
 const o=unit({...validSpot(pos(0,-5.2,8.4)),i:0,poi:'folk',small:true,self:1,cls:p.cls,race:p.race,shade:'friend',name:'The small shadow',use:()=>speak(o,{name:'The small shadow',lines:smallTalk[Math.floor(Math.random()*smallTalk.length)],choices:[['Leave',()=>{}]]})});updateNear()
}
function previewAttack(){
 if(ui!=='create'||!model)return
 const {cls,spec}=preview,prior=model.userData.dance
 if(prior&&t-prior.start<prior.length*.76)return
 const action=prior?.action===1?2:1,ranged=rangeFor(preview)>4
 const length=action===2?1.1:.98,flight=ranged?.29:0
 const variant=cue(model,action,length),land=t+length*.48+flight
 const origin=model.position.clone(),target=origin.clone()
 origin.y+=1.38;target.y+=1.08
 const d=ranged?1.71:1.26
 target.x+=d*Math.sin(rotation);target.z+=d*Math.cos(rotation)
 spells.event({origin,target,limbs:model.userData.rig.limbs,weapon:model.userData.rig.limbs[cls===3?variant&1:0]?.weapon,flight,variant:variant&1,cls,hue:powerHue(cls,spec,action),height:1.08,action,start:t,land,end:land+.48,scale:.78})
}
// On the dais a shield hangs at the side, so it does not cover the armour being chosen.
function animatePreview(dt){
 const a=model.position,port=innerHeight>innerWidth
 if(leaving&&(model.userData.figure||t>leaveBy)){remove(leaving);leaving=null;model.visible=true}
 for(const m of leaving?[leaving,model]:[model]){m.rotation.y=rotation;animateActor(m,false)}
 // Fit the hero, crown to dais, into the part of the screen that the choices leave free.
 const H=innerHeight,W=innerWidth,box=$('#create .choices')?.getBoundingClientRect?.(),f=H/2/Math.tan(camera.fov*Math.PI/360)
 const top=port?($('#create .marquee')?.getBoundingClientRect?.().bottom||0)+H*.012:H*.045,foot=port?(box?.top??H)-H*.035:H*.93
 const left=port?0:box?.right||0,middle=left+(W-left)*(port?.5:.46),eye=1.4,tall=(leaving?Math.max(preview.height,leaving.userData.tall||0):preview.height)+.04
 const below=Math.atan((H/2-foot)/f);let d=3,pitch=0
 for(let lo=2.2,hi=16,i=0;i<18;i++){
  d=(lo+hi)/2;pitch=-Math.atan(eye/d)-below
  const crown=H/2-f*Math.tan(Math.atan((tall-eye)/d)-pitch);if(crown<top)lo=d;else hi=d
 }
 d=Math.max(d,2.5*f/(W-left))
 pitch=-Math.atan(eye/d)-below
 camera.position.set(a.x,a.y+eye,a.z+d);camera.lookAt(a.x-(middle-W/2)/f*9,a.y+eye+Math.tan(pitch)*9,a.z+d-9)
}
function animateMovie(dt){
 model.userData.idles=false
 movieTime+=dt;let a=model.position,f=Math.min(1,movieTime/10),d=14-7*f
 camera.position.set(a.x-d*.53*(1-f),a.y+4+7*(1-f),a.z+d);camera.lookAt(a.x,a.y+2,a.z-14+f*10);pose(model,t,false);flashAt(model.userData,t)
}
const spells=new SpellBatch();spells.land=ground
const impacts=[],fallen=[],shoves=[],tremor=new Tremor()
watchImpacts(tremor,()=>t,()=>p,()=>ui==='play'&&quality>0&&!calm())
// A roll carries the hero 4.4 metres. Nothing lands during its first part.
const rollTime=.52,rollSafe=.38,rollRest=2.4
let rollAt=-9,rollDir=0,rollCast=0,early=null
const evading=()=>t-rollAt<rollSafe
const rollReady=()=>t-rollAt>=rollRest
function dodge(){
 if(ui!=='play'||screen||death||held()||!rollReady())return
 let dx=stick.x+Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),dz=stick.z+Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
 // Standing still, roll straight back from the enemy.
 rollDir=Math.hypot(dx,dz)>.09?Math.atan2(dx,dz)-yaw-swing+carried:target?Math.atan2(p.x-target.x,p.z-target.z):p.angle
 rollAt=t;approach=false;queued=rollCast=0;early=null;hitTime=0;p.angle=rollDir
 model.rotation.y=rollDir;model.userData.dance=null
 // A swing that has not landed is given up, and its skill is ready again.
 // Arrows and spells in flight carry on.
 for(let i=impacts.length-1;i>=0;i--){
  const {source,event,undo}=impacts[i]
  if(source!==p||t>=event.land-event.flight)continue
  undo?.()
  event.end=t-.1;impacts.splice(i,1)
 }
 feel.emit('roll',{x:p.x,z:p.z,cls:p.cls})
}
// The class rules live in kit.js. This is everything they may touch in the world.
const fight=new Fight({
 get p(){return p},get st(){return st},get t(){return t},get cooldown(){return cooldown},get guard(){return guard},get target(){return target},
 foes:()=>near.filter(e=>e.enemy&&e.m&&!e.wait&&!e.locked&&sees(p,e)),
 raise(s){guard=Math.max(guard,t+s);if(role()==='Tank')rally()},
 heal(n,show=true){heal(n,show);if(role()==='Healer')mendAlly(n*.6,false)},
 say(msg){floatAt(p,msg,'#ffe9a0',2.5)},
 hurt(e,n,look){
  if(look.crit&&!look.proc){lastCrit=true;witness('crit',e)}
  e.bySkill=!!look.skill
  n*=stoneRage(p,p.hp/st.maxHp)
  const own=odd();if(own==='mask'&&!e.active&&!look.dot){n*=firstBlow;floatAt(p,'Unseen','#ffb070',2.9)}
  if(own==='shadow'&&look.skill&&!look.proc&&!look.dot)later.push({e,n:n*echoShare,at:t+echoAfter})
  const open=e.soak>1.5,part=through(e)
  floatAt(e,(look.crit||open?'✦ ':'')+Math.round(n*part),open?'#8ff4ff':e.wall>t?'#8fbfe0':look.crit?'#ffdf62':look.dot?'#d9a6ff':look.skill?'#adefff':'#fff',e.boss?3.9:1.85)
  addThreat(e,p,n*heroThreat[role()]);hurt(e,n)
  if(e.affix===1&&!look.proc&&!look.dot&&!e.wait)thorns(e,n)
 },
 glow(kind,e){
  if(kind==='shield')return support(p,3,9,.8)
  if(kind==='block'){bounty({type:'break'});flash(p,0xfff0a6,3.4);return support(p,3,1,1.4)}
  if(!e?.m)return
  const point=e.m.position.clone();point.y+=1
  const small=kind==='spark'
  spells.event({origin:point,target:point,action:small?0:2,start:t,land:t,end:t+(small?.28:.37),scale:small?.34:.56,hue:powerHue(p.cls,p.spec,1),height:1,weak:true})
  wound(e.m,t,small?.6:1.3,small?.02:.05)
 },
 breakHeavy(e){
  if(!breakable(e))return false
  remove(e.safe);e.safe=null;remove(e.zone);e.zone=e.cast=null
  if(e.m)e.m.userData.dance=null
  e.bigAt=t+7;e.afraid=Math.max(e.afraid,t+1.6);bounty({type:'break'})
  witness('break',e);floatAt(e,'Interrupted','#ffe9a0',e.boss?4.6:2.6);sound('burst');return true
 },
 mark(f){
  const g=new T.Group(),hue=kitOf(p).res.colour
  g.add(ring(hue,f.r,.7),ring(hue,f.r,.1,true));g.position.set(f.x,ground(f.x,f.z)+.1,f.z);scene.add(g)
  return {remove(){remove(g)}}
 },
 pets:()=>friends.filter(f=>f.pet&&f.m),
 petStrike(pet,foe,n){
  if(dist(pet,foe)>3){const a=Math.atan2(p.x-foe.x,p.z-foe.z);pet.x=foe.x+2.1*Math.sin(a+.7);pet.z=foe.z+2.1*Math.cos(a+.7);pet.m.position.set(pet.x,ground(pet.x,pet.z),pet.z)}
  attack(pet,foe,1,()=>petBite(foe,n))
 },
 summon(name,count,seconds){
  for(const f of friends.filter(f=>f.leaves))dismiss(f)
  for(let j=0;j<count;j++)unit({x:p.x+(j-1)*1.6,z:p.z+1.4,i:run?.i??here(),kind:p.cls===5?3:0,ally:'Pet',name,pet:true,leaves:t+seconds})
  updateNear()
 },
 friends:()=>allies(),
 mend(share){for(const f of allies())mendAlly(f.max*share,true,f)}
})
const bareHero=()=>({...p,gear:p.gear.weapon?{weapon:p.gear.weapon}:{}})
const myLook=()=>shirted(run)?look(bareHero()):look(p)
// What the weapon in hand sees. A deed done lights it at once.
function witness(on,e,more){
 if(!p||p.gear.weapon?.arm==null)return
 const won=deedDone(p,on,{i:e?.i,boss:!!e?.boss,elite:!!e?.elite,rare:!!e?.rare,skill:!!e?.bySkill,night:!run&&climate.night>.6,sky:run?'':climate.report.kind,mode:run?.mode||'',omen:run?.omen||0,hurt:p.hp<st.maxHp/2,...more})
 if(!won)return
 const name=armName(won.id,p.cls),all=won.stage===3
 deedNote=()=>{sound('loot3');ascend(3,.9,1.8,6);flash(p,0xffdd7c,3);announce(all?name+' has done all three deeds':deedMarks[won.stage-1],all?'You can be called Bearer of '+name+'. Find the title under Field notes, Feats.':name+' · '+won.text,4800);gearChanged();save()}
}
let deedNote=null,beheld=null
function restat(){growArms(p);st=run?.proving?stats(evenGear(p)):blessed(stats(shirted(run)?bareHero():p),p,climate.hour);oddStats(st,p,run);fight.load(run?.proving?[]:[...gearPowers(p),...leanPowers(p)]);for(const f of friends)outfit(f,st.maxHp);return st}
// Companions. party.js holds the rules, this is their place in the world.
const allies=()=>friends.filter(f=>!f.pet)
let ward=null,plan='Focus',rescueAt=0
function mendAlly(n,show=true,f=ward&&friends.includes(ward)&&!ward.down&&ward.hp<ward.max?ward:mostHurt(allies())){
 if(!f?.m||f.down)return
 n=Math.min(f.max-f.hp,Math.round(n*(f.ally==='Ward'?1:plans[plan].mend)));if(n<1)return
 f.hp+=n;if(show||n>f.max*.03)floatAt(f,'+'+n,'#83ff9e')
}
// Raising a guard as a tank turns every nearby enemy toward you.
function rally(who=p,r=12){for(const e of near)if(e.enemy&&!e.wait&&!e.locked&&e.active&&dist(who,e)<r)taunt(e,who,5,t)}
// A tank crosses the field to a companion, takes over whatever is attacking them and covers them for a moment.
function rescue(f){
 if(death||ui!=='play'||f.down||t<castLock)return
 if(t<rescueAt)return notify('You can step in again in '+Math.ceil(rescueAt-t)+' seconds.',1400)
 if(dist(p,f)>24)return notify(f.name+' is too far away.',1400)
 rescueAt=t+Math.max(5,rescueEvery+fight.v('rescue'));fight.fire('rescue');f.covered=t+coverFor
 if(dist(p,f)>3)dash={foe:f,end:t+.8}
 for(const e of near)if(e.enemy&&e.active&&!e.wait&&!e.locked&&(e.foe===f||dist(e,f)<6))taunt(e,p,5,t)
 flash(f,0x8fc7ff,2.4);floatAt(f,'Covered','#a9d8ff');cue(model,2,.5);if(!muted)audio.play('guard')
}
function hurtAlly(e,f,n){
 if(f.down)return
 if(f.ally!=='Ward')n*=plans[plan].blow
 const was=f.hp,fell=strikeAlly(f,n,t);aggro=t+4
 floatAt(f,'−'+Math.max(1,was-f.hp),'#ffb48f')
 if(fell){f.fell=t;floatAt(f,f.name+' is down','#ff8b79',2.6);sound('hurt');tale.fell(f)}
}
function dismiss(f){
 if(ward===f)ward=null
 if(target===f)select(null)
 removeUnit(f)
 for(const list of [entities,friends,near,markers]){const n=list.indexOf(f);if(n>=0)list.splice(n,1)}
}
// A thorned champion returns a little of every direct blow. It can never finish the hero.
function thorns(e,n){const back=Math.min(p.hp-1,Math.ceil(Math.min(n*.12,st.maxHp*.035)));if(back>0){p.hp-=back;floatAt(p,'−'+back,'#ffb37a')}}
function petBite(foe,n){
 if(foe.wait||foe.locked)return
 n=Math.round(n*(foe.mark?.end>t?1+foe.mark.v:1)*(.92+Math.random()*.16));floatAt(foe,''+n,'#ffc58d',foe.boss?3.4:1.5);const biter=friends.find(f=>f.pet&&!f.down);if(biter)addThreat(foe,biter,n*jobs.Pet.threat)
 if(fight.v('petLeech'))heal(n*fight.v('petLeech'),false)
 hurt(foe,n)
}
let dash=null,torch=null
// Chapters two to eight. story.js decides what happens, this is all it may touch.
const tale=new Tale({
 get p(){return p},get t(){return t},random:()=>Math.random(),dist:(a,b)=>dist(a,b),
 unit:o=>{const e=unit(o);updateNear();return e},drop:dismiss,spot:(i,x,z)=>validSpot(pos(i,x,z)),centre:i=>pos(i),
 clear(a,b){const d=dist(a,b),n=Math.ceil(d/.8);for(let k=0;k<n&&d*(1-k/n)>2.2;k++)if(!allowed(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n))return false;return true},
 say:(title,line)=>announce(title,line,4600),
 // Chapter scenes use the same conversation view as the rest of the world.
 speak(e,name,lines,picks){
  e??=entities.find(a=>a.poi==='guide'&&a.i===here())
  speak(e,{name,lines,choices:picks?picks.map((c,k)=>[c.b,()=>{tale.pick(k);save()},c.t]):[['Continue',()=>{}]]})
 },
 reward(share,o={},late){const l=late?p.level:Math.min(p.level,levels[here()+1]-1);earn(share*need(l),Math.round((o.gold||0)*(60+l*22)));if(o.gear)loot({slot:o.gear,rarity:3,level:Math.min(60,l+2)})},
 chime(name,o){if(!muted)audio.play(name,o)},
 pulse:(o,colour,r)=>flash(o,colour,r),
 ring(o,r,colour){const m=new T.Group();m.add(ring(colour,r,.75),ring(colour,r,.09,true));m.position.set(o.x,ground(o.x,o.z)+.13,o.z);scene.add(m);return {remove(){remove(m)}}},
 face(e,a,lit){faceProp(e.m,a,lit)},
 torch(v){
  if(!v){if(torch){remove(torch);torch=null}return}
  if(!torch){torch=new T.Group();torch.add(new T.Mesh(new T.OctahedronGeometry(.2),new T.MeshBasicMaterial({color:'#fff0a0'})),new T.Mesh(new T.OctahedronGeometry(.36),new T.MeshBasicMaterial({color:'#ff8a2a',transparent:true,opacity:.55,depthWrite:false})));scene.add(torch)}
  torch.position.set(p.x+Math.sin(p.angle+.9)*.62,ground(p.x,p.z)+1.75+.05*Math.sin(t*9),p.z+Math.cos(p.angle+.9)*.62);torch.scale.setScalar(.45+.8*v);torch.rotation.y=t*3
 },
 name:i=>chapter[i],guide:i=>courier[i],beast:i=>beasts[i],kind:i=>kinds[i],level:(i,late)=>late?p.level:cl(p.level,levels[i],levels[i+1]-1),grand:()=>p.level===60?1+.15*(p.maxTier-1):1,finale:(name,i)=>name===ninthName?climate.passUntil(6.6):encoreEnds(i),save:()=>save()
})
let fallTime=0, lastCrit=false, met=0
// A guard, potion or self-cast pose is given time to read before the next swing.
function gathering(){const d=model.userData.dance;return !!d&&d.action>2&&t<d.start+d.length*.75}
function cue(actor,action,length,combo=0,move=''){
 if(!actor)return 0
 const u=actor.userData,variant=combo===2?2:((u.dance?.variant??1)&1)^1
 u.dance={action,length,start:t,variant,move}
 return variant
}
// In a crowd only the closest few people are drawn in full, whatever the distance.
let crowded=[Infinity,Infinity]
const farOff=m=>m.position.distanceTo(camera.position)/Math.max(1,m.scale.y*(m.userData.figure.size||1))
function thin(){
 const d=[],fine=budget.detail(quality);for(const e of near)if(e.m?.userData.figure&&!e.dead)d.push(farOff(e.m))
 for(const e of near)if((e.poi==='camp'||e.poi==='rescue')&&e.m)for(const m of e.m.children)if(m.isMesh)lighten(m,!fine&&dist(e,p)>16,{cell:.12})
 d.sort((a,b)=>a-b);crowded=[d[[0,1,2][fine]]??Infinity,d[[1,3,6][fine]]??Infinity].map(v=>v-.01)
}
function animateActor(m,walking,offset=0,down=0,roll=0){
 const data=m.userData,motion=data.dance
 const q=motion?swingPhase(motion,t):0
 flashAt(data,t)
 if(data.figure){const away=farOff(m),fine=budget.detail(quality);const k=(away>(m===model?[0,13,20]:[0,9,14])[fine]?1:0)+(away>(m===model?[14,26,40]:[7,20,30])[fine]?1:0);const far=m===model?k:Math.max(k,(away>crowded[0]?1:0)+(away>crowded[1]&&away>[0,7,11][fine]?1:0));data.figure.far(far===2&&!fine&&away>9?3:far)}
 pose(m,t,walking,q,q?motion.action:-1,reaction(data,t),down,motion?.variant??0,{move:motion?.move,power:data.flinchPower,roll,offset})
}
function support(who,action,hue,scale=1){
 const m=who===p?model:who.m
 if(!m)return
 cue(m,action,action===4?.88:.61,0,who.move||'')
 const a=m.position.clone()
 spells.event({support:true,action,start:t,land:t+.31,end:t+.91,origin:a,target:a,focus:m,hue,scale,variant:0})
}
function powerHue(cls,spec,action){
 return cls===4&&spec?9:cls===6&&spec&&action===1?13:cls
}
function attack(source,victim,action,resolve,reach=0){
 const self=source===p,hostile=source.enemy===true,cls=source.cls??0
 const actor=self?model:source.m,focus=victim===p?model:victim.m
 if(!actor||!focus||victim.wait)return
 const beast=actor.userData.rig?.beast
 const ranged=self?range()>4||reach>6:hostile?source.bg&&cls===2||source.shoots&&dist(source,victim)>4:source.wander?rangeFor(source)>4:source.ally==='Damage'||source.ally==='Healer'
 const hue=hostile?10:source.ally==='Healer'?12:beast?7:powerHue(cls,source.spec,action)
 // Basic attacks chain left, right and a finisher. Pause and the chain resets.
 // Kept off the enumerable fields so that saves never carry it.
 if(!('combo' in source))Object.defineProperty(source,'combo',{value:-1,writable:true})
 const chained=t-(actor.userData.swungAt??-9)<3.1
 const combo=source.combo=beast||action?0:chained?(source.combo+1)%3:0
 actor.userData.swungAt=t
 const length=beast?(source.boss?.9:.63):swingLength(cls,action,combo)
 const flight=ranged?cl(dist(source,victim)*.021,.12,.32):0
 const variant=cue(actor,action,length,combo,source.move||''),start=t,land=start+length*.48+flight
 if(self){hitTime=t+length*.72;model.rotation.y=p.angle=Math.atan2(victim.x-p.x,victim.z-p.z)}
 const height=victim.boss?1.97:victim.kind===0||victim.kind===1?.72:1.17
 const origin=actor.position.clone(),target=focus.position.clone()
 origin.y+=source.boss?2.18:beast?.88:1.38;target.y+=height
 const event={origin,target,focus,limbs:actor.userData.rig?.limbs,weapon:actor.userData.rig?.limbs?.[cls===3?variant&1:0]?.weapon,flight,variant:variant&1,combo,cls:beast?null:cls,hue,action,height,start,land,
   scale:source.boss?1.43:self?1.12:.78,enemy:hostile,weak:!self,end:land+(action===2?.98:action===1?.74:.5)}
 spells.event(event)
 feel.emit('swing',{model:actor,x:source.x,z:source.z,cls:beast?null:cls,action,combo:source.combo||0,beast:!!beast,boss:!!source.boss})
 impacts.push({victim,source,event,resolve,cls:beast?null:cls,action,reach})
}
function advanceCombat(){
 for(let i=shoves.length-1;i>=0;i--){
  const s=shoves[i],q=cl((t-s.start)/.2,0,1),gone=1-(1-q)**3,step=s.far*(gone-(s.gone||0)),d=Math.hypot(s.x,s.z)||1
  s.gone=gone
  if(!s.e.wait&&!s.e.dead)move(s.e,s.x/d*step,s.z/d*step)
  if(q>=1)shoves.splice(i,1)
 }
 for(let i=fallen.length-1;i>=0;i--){
  const {m,start,y,body}=fallen[i]
  let q=(t-start)/.96
  // What has a hide worth taking lies where it fell for a while, and is skinned if the hero comes to it.
  if(body&&q>.8){if(lieStill(fallen[i]))continue;q=.63+(t-fallen[i].gone)/2.6}
  if(q>=1){remove(m);fallen.splice(i,1);continue}
  // Thrown back by the blow that felled it.
  const thrown=cl(q*3.2,0,1);m.position.x=fallen[i].x+fallen[i].dx*(1-(1-thrown)**2);m.position.z=fallen[i].z+fallen[i].dz*(1-(1-thrown)**2)
  animateActor(m,false,0,body?cl(Math.max(q,fallen[i].gone?.8:0)*1.27,0,1):cl(q*1.27,0,1))
  m.position.y=y-Math.max(0,body&&!fallen[i].gone?0:(q-.63)/.37)**2*2.45
  m.userData.castShadowAt?.(t,q>.71?100:0)
 }
 for(let i=impacts.length-1;i>=0;i--){
  // A strike can end a scene and clear every blow still in the air.
  if(!impacts[i])continue
  const {source,victim,event,resolve,cls,action,reach}=impacts[i]
  if(source.wait||victim.wait||victim.dead||victim!==p&&!victim.m||source!==p&&!source.m){
   event.end=t-.1;impacts.splice(i,1);continue
  }
  if(event.land>t)continue
  impacts.splice(i,1)
  if(source.enemy&&!event.flight&&!source.shoots&&dist(source,victim)>(source.boss?5.65:4.15)){
   event.end=t-.1;continue
  }
  if(source===p&&dist(source,victim)>Math.max(range(),reach)+(victim.boss?4:2.65)){event.end=t-.1;continue}
  const body=victim===p?model:victim.m
  const weighty=action>0||!!source.boss||source.combo===2,own=source===p,by=own?model:source.m
  const pause=heldFor(cls,action,source.combo||0,false)
  if(victim===p&&evading()){floatAt(p,'Dodged','#9df0ff');continue}
  wound(body,t,victim.boss?.5:weighty?1.45:1,victim.boss?.03:pause)
  if(!event.flight)hold(by,t,pause)
  event.target.copy(body.position);event.target.y+=event.height
  event.struck=true;event.matter=materialOf(body)
  lastCrit=false
  resolve()
  feel.emit('contact',{x:event.target.x,y:event.target.y,z:event.target.z,cls,action,combo:source.combo||0,crit:source===p&&lastCrit,heavy:action>0||!!source.boss,material:materialOf(body),own,hitPlayer:victim===p})
  if(lastCrit&&own){event.crit=true;wound(body,t,victim.boss?.8:1.7,pause*1.35);if(!event.flight)hold(model,t,pause*1.35)}
  if(own&&(weighty||lastCrit)&&!victim.wait&&!victim.boss&&!victim.elite){
   // Never knock an enemy out of the hero's own reach.
   const far=Math.min(action===2?1.5:.9,range()-.15-dist(p,victim))
   if(far>.05)shoves.push({e:victim,x:victim.x-p.x,z:victim.z-p.z,start:t,far})
  }
  lastCrit=false
  if(death||ui!=='play'||screen)return
 }
}
// True while a fallen beast stays where it lies. At most four do, so that a long hunt leaves no heap.
function lieStill(f){
 const b=f.body;if(f.gone)return false
 if(!b.m){
  // A few hundred points of it, as it lies, tell the hunter where its flank is.
  b.m=f.m;b.points=[];f.m.updateMatrixWorld(true);b.x=b.z=0
  f.m.traverseVisible(o=>{const q=o.isMesh&&!o.isSprite&&!o.material.transparent&&o.geometry.attributes.position;if(q)for(let i=0;i<q.count;i+=Math.ceil(q.count/240)){const v=o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld);v.y-=ground(v.x,v.z);b.points.push(v)}})
  for(const v of b.points){b.x+=v.x/b.points.length;b.z+=v.z/b.points.length}
  b.wide=b.points.reduce((w,v)=>Math.max(w,dist(b,v)),0)
  if(!b.points.length||dist(b,f.m.position)>4){f.gone=t;b.dead=true;return false}
  const rest=fallen.filter(o=>o.body?.m&&!o.gone);if(rest.length>4)rest.sort((a,c)=>a.start-c.start)[0].body.until=0
 }
 if(harvest.job?.e===b||trip?.e===b||t<b.until&&dist(p,b)<45)return true
 f.gone=t;b.dead=true;return false
}
// After a fight, a hero who stands by a beast that fell kneels down and skins it. Any step, skill or foe ends it.
let stillAt=0
function tendHide(steered){
 if(steered||harvest.job||steed||target?.active||busyHands()||p.x!==tendHide.x||p.z!==tendHide.z){tendHide.x=p.x;tendHide.z=p.z;stillAt=t;return}
 if(t-stillAt<.7)return
 const f=fallen.find(f=>f.body?.m&&!f.gone&&!f.body.done&&dist(p,f.body)<2.6+f.body.wide)
 if(f)harvest.skin(f.body)
}
function retire(e){
 const m=e.m
 if(m&&m.userData.rig){
  const away=Math.hypot(e.x-p.x,e.z-p.z)||1,hide=!run&&e.enemy&&e.name===beasts[e.i],far=e.boss?.3:hide?.6:lastCrit?1.5:.8
  fallen.push({m,start:t,y:m.position.y,x:m.position.x,z:m.position.z,dx:(e.x-p.x)/away*far,dz:(e.z-p.z)/away*far,body:hide?{name:e.name,i:e.i,poi:'body',until:t+40}:null})
  const y=e.boss?1.63:.74,loc=m.position.clone();loc.y+=y
  feel.emit('fall',{x:loc.x,y:loc.y,z:loc.z,beast:!!m.userData.rig.beast,boss:!!e.boss,kind:e.kind})
  spells.event({origin:loc,target:loc,hue:e.boss?1:11,scale:e.boss?1.94:.74,action:0,start:t+.19,land:t+.19,end:t+.84,height:y,weak:true,fall:true})
  e.m=null
 }
 removeUnit(e)
}
function playerAttack(foe,k){
 if(!k)return attack(p,foe,0,()=>fight.deal(foe,1,{k:0,s:{}}))
 const s=fight.skill(k),[c,undo]=fight.tryCommit(k,foe),wide=s.area||fight.v('area'+k)
 turnLeaf(k)
 if(s.leap&&dist(p,foe)>3)dash={foe,end:t+.45}
 p.move=s.move||(s.leap?'leap':undefined)
 attack(p,foe,wide&&k!==1?2:1,()=>fight.land(c,foe),k===6?stopReach:s.leap?14:s.reach||0)
 p.move=undefined
 // A blow given up for a roll costs nothing, unless it has already ended an attack.
 const mine=impacts.at(-1),spent=fight.halt(c,foe)
 if(k===6)stopSpent=spent
 if(!spent&&mine?.source===p)mine.undo=()=>{undo();castLock=0;dash=null;if(s.summon)for(const f of friends.filter(f=>f.leaves))dismiss(f)}
}

function clearUnits(){
 tale.clear();harvest.reset();trip=null;aim=null
 ward=null
 endTalk();chat=waiting=null;hush();run?.crawl?.close?.()
 for(const a of fallen)remove(a.m)
 wordsmith.reset();fallen.length=0;impacts.length=0;shoves.length=0;tremor.reset();rollAt=-9;spells.reset();hitTime=rollCast=0;early=null;dash=null;fight.clear()

 targetFrame='';task=''
 for(const e of entities){removeUnit(e)}
 for(const ef of effects){remove(ef.m);ef.el?.remove()}
 lull();effects=[];entities=[];near=[];friends=[];markers=[];target=null;looting=null;approach=false;queued=0;html('#labels','');html('#notice','');castBar.draw(null);text('#telegraph','');text('#shieldTime','');display('target',false);display('use',false)
}
function removeUnit(e){remove(e.m);e.m=null;e.label?.remove();e.label=null;remove(e.safe);e.safe=null;remove(e.zone);e.zone=null}
// Lend a keeper's own fight the game's combat, ground and sound.
const arena={
 get p(){return p},get t(){return t},get scene(){return scene},ground,free,sees,evading,damage,move,remove,announce,
 pace:()=>peril(p).pace,random:()=>Math.random(),over:()=>death||ui!=='play'||!!run?.done,heal:n=>heal(st.maxHp*n),float:(s,c,o=p)=>floatAt(o,s,c),
 strike:(e,n)=>{wound(model,t,1.6,.07);tremor.add(t,.8,p.x-e.x,p.z-e.z);damage(e,n,true)},
 boom:(o,keeper,dash)=>feel.emit('blast',{x:o.x,z:o.z,keeper,dash}),
 shake:(o,k)=>{if(dist(p,o)<14)tremor.add(t,k,p.x-o.x,p.z-o.z)},
 foes:()=>near.filter(e=>e.enemy&&!e.wait&&!e.dead&&e.m),friends:()=>friends,hurtAlly,
 unveil(e){
  const from=t;for(const k of [.2,.6,1])arena.burst(e.x+Math.sin(k*9)*.8,e.z+Math.cos(k*9)*.8,1.5,9)
  arena.shake(e,.7);sound('roar');callShadow().then(a=>{if(a&&e.hp<e.max*.5)e.turning=Math.max(t,from+.9)})
 },
 circle(e,r,color){const m=ring(color,r,.5,true);m.position.set(e.x,ground(e.x,e.z)+.13,e.z);layFlat(m);scene.add(m);return m},glow:(o,color)=>flash(o,color,2.2),
 windup:(e,pattern,length)=>feel.emit('windup',{model:e.m,x:e.x,z:e.z,name:e.name,beast:true,boss:!!e.boss||!e.minor,pattern,length}),
 burst:(x,z,scale,hue)=>{const o=new T.Vector3(x,ground(x,z)+.33,z);spells.event({origin:o,target:o,hue,height:.46,action:2,start:t,land:t,end:t+.74,scale,enemy:true})}
}
function unit(a){
 let b={...a,baseX:a.x,baseZ:a.z,v:Math.random()*8,active:false,next:0,wait:0,afraid:0}
 if(a.enemy){
  let f=a.level
  b.max=b.hp=Math.ceil(foeHp(f)*(a.factor||1))
  b.dmg=(6+1.25*f)*(a.force||1)
  b.bigAt=t+4+Math.random()*4
 }
 if(!run&&!b.event&&(b.rare||b.elite||b.boss)){b.spawnID=b.i+'/'+b.name;const ms=p.timers?.[b.spawnID]-Date.now();if(ms>0)b.wait=t+ms/1000}
 if((b.boss||b.grand||b.stalker)&&b.enemy&&!b.script)b.script=keeperFight(b,arena)
 if(b.name==='Shard Warden'&&b.i&&!b.script)b.script=keeperFight(b,arena,b.i)
 const own=b.script,style=b.enemy&&beastFight(b,arena)
 if(style)b.script=own?Object.assign((e,dt)=>{const r=own(e,dt);return r===undefined?style(e,dt):r},{beats:style.beats}):style
 entities.push(b);if(b.ally){introduce(p,b);friends.push(b);outfit(b,st.maxHp)};if(b.poi)markers.push(b)
 return b
}
// Dressing a newcomer takes a moment. On the road, people and creatures step in one a frame, nearest first.
let arriving=[]
const lodging=i=>validSpot(placesOf(i).find(q=>q.kind==='home')||pos(i))
// Who has a quest or news for the hero. They carry a gold mark until it is heard.
let news=new Set(),newsAt=0
// One line the first time supplies reach the next upgrade of something worn.
let able=null,stocked=false
// Bounties pay the moment they are finished. A new one takes the place.
let bountyRegion=-1
function interact(){
 if(run){if(!held())run.crawl?.use()?.act();return}
 let e=looting;if(!e||talking()||dist(p,e)>4.8)return
 if(e.folk||e.poi==='guide')strange.heard(e)
 if(byways.answers(e))return
 if(e.use){if(hearOut(e))return;looting=null;display('use',false);e.use();return}
 if(hearOut(e))return
 const i=e.i
 if(i===0&&(e.poi==='guide'||e.poi==='folk')){
  if(e.poi==='guide'&&tale.talk(0,e)){save();return}
  if(e.poi==='guide')bounty({type:'parcel'},0)
  const helped=e.poi==='guide'&&objective(0,'courier')
  if(!helped||e.poi==='guide'&&p.progress[0]===6)speak(e,e.roadside?odile(p):e.poi==='folk'?townsfolk(p,e.who):talan(p,chooseWay));save();return
 }
 if(i===0&&(e.poi==='cave'||e.poi==='drain')){speak(e,descend(p,e.poi==='drain'?'drain':'door',solo=>{selectedMode='Dungeon';launch('Dungeon',solo,e.poi==='drain'?'drain':'door')}));return}
 if(i===0&&e.poi==='rescue'&&!vale(p).writer){
  // She comes out from behind the wagon to talk, and walks to town once the hero has gone.
  const w=wagonAt(e),a=Math.atan2(p.x-w.x,p.z-w.z),stand=validSpot({x:w.x+Math.sin(a)*3.6,z:w.z+Math.cos(a)*3.6})
  const her=unit({...validSpot({x:stand.x-Math.cos(a)*2.5,z:stand.z+Math.sin(a)*2.5}),i:0,poi:'folk',who:'odile',name:'Odile',cls:6,race:1,roadside:true})
  updateNear();speak(her,odile(p),()=>{vale(p).writer=true;valePeople();updateNear();looting=e;interact();save();announce('Odile is safe','She marked the old drain beside the falls.',3600)},stand);return
 }
 if(e.poi==='guide'){
  living.voice(e,' '.repeat(70))
  bounty({type:'parcel'},i)
  const helped=objective(i,'courier')
  if(tale.talk(i,e)){}
  else if(!tales[i]&&p.progress[i]===6){p.progress[i]++;earn(.4*need(p.level));announce('The cave is open','Defeat the Warden or finish the dungeon.')}
  else if(!helped)openPanel('Journal')
 }else if(e.poi==='tale'){
  tale.use(e);looting=null;display('use',false);save();return
 }else if(e.poi==='find'){
  if(p.progress[i]<3)return notify(i===0?'Clear the gate first. The pack is too close.':'First defeat three '+plural(i)+' in '+land[i]+'.')
  if(i===0){remark(clues[e.j][0]+'.',clues[e.j][1],6200)}
  p.picked.push(i*3+e.j);p.progress[i]++;e.dead=true;earn(.13*need(p.level),4);sound('gather');flash(p,0xffdd7c,1.3)
 }else if(e.poi==='herb'){
  e.dead=true;sound('gather');flash(p,0x8dffb0,1.3);bounty({type:'gather'},i)
 }else if(e.poi==='chest'){
  p.found.push(i);e.dead=true;sound('chest');earn(.32*need(p.level),p.level*3+10);loot({rarity:Math.random()<.4?2:1})
 }else if(e.poi==='vault'){
  if(!p.rares.includes(i))return notify('The seal needs a key from '+rare[i]+'. Hunt it '+way(i,'rare')+' of town.',3800)
  selectedMode='Vault';launch('Vault',true);return
 }else if(locationTypes.includes(e.poi)){
  const first=!p.scouted.includes(e.poi+i);let rest=''
  if(first){p.scouted.push(e.poi+i);if(e.poi==='scout'&&p.cls%8===i)notify(discoveryNote(p,i,'scout'),4200);sound('discover');earn(.12*need(Math.min(p.level,levels[i+1]-1)),5+levels[i])}
  if(e.poi==='camp'&&t>aggro){heal(st.maxHp);rest=climate.hour>5.5&&climate.hour<19?'nightfall':'morning';climate.passUntil(rest==='morning'?7.2:20.4);strange.rested()}
  if(!objective(i,e.poi))announce(e.name,({camp:t>aggro?'Rested until '+rest+' · Full health':'Rest when combat ends',rescue:'The traveller points '+heading(spots[i].vault[0]-spots[i].rescue[0],spots[i].vault[1]-spots[i].rescue[1])+'. A hidden shrine waits beyond the road.',scout:'From here you can see '+wonders[i].name.replace(/^The/,'the')+' and the keeper’s arch. '+wonders[i].name+' is on your map.'})[e.poi])
 }else if(e.poi==='cave'){speak(e,doorAsk(i));return}
 if(e.dead)removeUnit(e);looting=null;display('use',false);save()
}
// The door of a dungeon asks one thing: alone, or with company. Everything else waits under Challenges.
const thresholds=['','Hot air comes up the stair, and with it the sound of someone hammering. Nobody has worked here for years.','Your breath freezes before it leaves your mouth. Far below, ice is talking to itself.','Small lights drift up the steps, look you over, and go back down.','Sand has buried the door to its waist. Something has been digging it out from the inside.','The roots across the doorway draw back. They want you to come in, which isn’t a comfort.','The handle is warm. So is the floor, and it gets warmer.','The steps go down into daylight. You check the sky, and it is still above you.']
const doorAsk=i=>{const go=solo=>{selectedMode='Dungeon';launch('Dungeon',solo)};return {name:ruins[i],face:null,lines:[thresholds[i]],choices:[['Go in alone',()=>go(true)],['Match an AI party',()=>go(false),'Two allies fill the other roles'],...p.level>=opensAt(p,'boast')||p.level===60?[[p.level===60?'Boasts and Heroic':'Make a boast first',()=>{selectedMode='Dungeon';openPanel('Journey')},'Opens Challenges']]:[],['Not yet',()=>{}]]}}
// Landmarks off the road. The first sight and the first step inside are
// remarked on once a visit. Examining one pays, marks the map and lights it.
const noted=new Set()
function wonderWatch(){
 const i=here(),w=wonders[i];if(run||!p||p.far?.includes(i)||talking()||t<aggro)return
 const d=dist(p,wonderAt(i,centres[i]))
 if(d<w.r-1&&!noted.has('in'+i)){noted.add('in'+i);noted.add('at'+i);remark('',w.inside,5200)}
 else if(d<58&&d>w.r+4&&!noted.has('at'+i)&&p.progress[i]>0){noted.add('at'+i);remark('',w.seen,5200)}
}
function findWonder(i){
 const w=wonders[i];p.far??=[];if(p.far.includes(i))return
 p.far.push(i);notify(discoveryNote(p,i,'wonder'),4200);const e=entities.find(e=>e.poi==='wonder'&&e.i===i);if(e){e.dead=true;removeUnit(e)}
 sound('discover');flash(p,0xffdd7c,1.6);p.gold+=20+levels[i]*3;earn(.18*need(Math.min(p.level,levels[i+1]-1)));const item=loot({level:Math.min(p.level,levels[i+1]-1),rarity:2},true)
 announce(w.name,item.name+' · Recipe learned · '+recipes[i+3].name,2800)
 // The story waits for the title to clear, so both can be wide on a small phone.
 const tell=(text,ms)=>{if(p&&!run&&here()===i)remark(w.name,text,ms)}
 clearTimeout(wonderTimer);wonderTimer=setTimeout(()=>{tell(w.read,9000);wonderTimer=setTimeout(tell,9300,w.end,7500)},2900)
 if(p.far.length===8){const prize=give(p,{slot:'feet',rarity:3,level:p.level});prize.name='Eightfold Boots';changes=true;setTimeout(()=>p&&announce('Every road walked',prize.name+' · All eight landmarks found',4600),20400)}
 lightWonders();save()
}
let wonderTimer=0
// A found landmark keeps a light burning above it.
function lightWonders(){
 let g=worldScene?.getObjectByName?.('far lights');if(!worldScene)return
 if(!g){g=new T.Group();g.name='far lights';g.userData.fixed=true
  for(let i=0;i<8;i++){
   const q=wonderAt(i,centres[i]),m=new T.Mesh(new T.CylinderGeometry(.5,1.5,46,12,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{hue:{value:new T.Color(0xffd98a)}},
    vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 at;uniform vec3 hue;void main(){gl_FragColor=vec4(hue,.5*(1.-at.y)*(1.-at.y)*smoothstep(0.,.45,at.y));}'}))
   m.position.set(q.x,height(q.x,q.z)+[36,40,40,38,34,44,38,38][i],q.z);g.add(m)
  }
  worldScene.add(g)}
 g.children.forEach((m,i)=>m.visible=!!p?.far?.includes(i))
}
function chooseWay(way){
 if(way==='journal')return openPanel('Journal')
 const v=vale(p);v.path=way
 if(p.progress[0]===6){p.progress[0]=7;earn(.4*need(p.level))}
 updateNear();save();announce(way==='drain'?(v.writer?'By the old drain':'Find Odile'):'To the cellar',way==='drain'?(v.writer?'The falls are north of town.':'Her wagon is on the south road.'):'The tracks lead northwest.')
}
let chat=null
// Face the speaker, bring the camera over the hero's shoulder and hold play.
function speak(e,words,after,stand){
 select(null);resetInput();looting=null;display('use',false)
 const o=stand||p,a=Math.atan2(e.x-o.x,e.z-o.z);p.angle=a
 if(e.cls!=null&&e.m)e.m.rotation.y=a+Math.PI
 // Too close to see each other: the hero takes a step back.
 const gap=dist(p,e),step=stand||(e.cls!=null&&gap<1.9?{x:p.x-Math.sin(a)*(2.3-gap),z:p.z-Math.cos(a)*(2.3-gap)}:null)
 if(banner&&t-banner.at<banner.ms/1000&&$('#notice').innerHTML){waiting=[banner.msg,banner.sub,banner.ms];clearTimeout(noticeTime);html('#notice','')}
 chat={e,start:t,step:step&&free(step.x,step.z)?step:null,hx:p.x,hz:p.z,from:camera.position.clone(),look:new T.Vector3(p.x+Math.sin(yaw)*1.9,camY+1.67,p.z-Math.cos(yaw)*1.9),a}
 // Anyone with a face gets a picture. The software renderer has no time for one.
 talk({...words,face:e.cls!=null&&e.m?.userData.rig?.head&&!(renderer instanceof SoftwareRenderer)?e.cls:null},()=>{chat=null;const w=waiting;waiting=null;after?.();if(w&&!chat&&!$('#notice').innerHTML)announce(...w)})
}
function chatStep(){
 if(!chat)return
 // Companions step out of the shot. clearSight() brings them back afterwards.
 for(const o of near)if(o!==chat.e&&o.ally&&o.m&&dist(o,p)<8)o.m.visible=false
 if(chat.e.m)chat.e.m.visible=true
 const {e,start,from,look,a}=chat,q=cl((t-start)/.7,0,1),k=calm()?1:q*q*(3-2*q)
 if(chat.step){p.x=chat.hx+(chat.step.x-chat.hx)*k;p.z=chat.hz+(chat.step.z-chat.hz)*k;model.position.set(p.x,ground(p.x,p.z),p.z)}
 const y=ground(p.x,p.z),d=dist(p,e)
 // A two-shot from beside the hero. Faces stay above the speech card.
 const tall=innerHeight>innerWidth,back=tall?2.2:1.5,side=tall?2.3:2.5,far=Math.min(d,4.2)
 const cx=p.x-Math.sin(a)*back+Math.cos(a)*side,cz=p.z-Math.cos(a)*back-Math.sin(a)*side
 vec.set(cx,Math.max(y+2.05,ground(cx,cz)+1.1),cz);camera.position.lerpVectors(from,vec,k)
 vec.set(p.x+Math.sin(a)*far*(tall?.8:.68),y+(e.cls!=null?tall?.75:.62:1),p.z+Math.cos(a)*far*(tall?.8:.68)).lerp(look,1-k);camera.lookAt(vec)
 // So does anyone standing between the camera and the speaker.
 const u=e.x-cx,v=e.z-cz,len=u*u+v*v
 for(const o of near)if(o!==e&&o.m&&(o.cls!=null||o.folk||o.paws)){
  const f=((o.x-cx)*u+(o.z-cz)*v)/len
  if(f>-.2&&f<1&&Math.abs((o.x-cx)*v-(o.z-cz)*u)/Math.sqrt(len)<.9)o.m.visible=false
 }
}
// The speaker's own face for the speech card, taken from the scene just before the real frame is drawn.
function headshot(){
 const e=chat.e,head=e.cls!=null&&e.m?.userData.rig?.head
 if(chat.shot||!head||renderer instanceof SoftwareRenderer||t-chat.start<.35)return
 chat.shot=true
 const size=Math.min(144,innerHeight,innerWidth),turn=e.m.rotation.y+.32,hidden=[model,...near.filter(o=>o!==e).map(o=>o.m)].filter(m=>m?.visible)
 const lens=new T.PerspectiveCamera(24,1,.1,60)
 head.updateWorldMatrix(true,false);head.getWorldPosition(vec);vec.y+=.12
 lens.position.set(vec.x+Math.sin(turn)*2.1,vec.y+.06,vec.z+Math.cos(turn)*2.1);lens.lookAt(vec)
 for(const m of hidden)m.visible=false
 renderer.setViewport(0,0,size,size);renderer.setScissor(0,0,size,size);renderer.setScissorTest(true)
 renderer.render(scene,lens)
 renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
 for(const m of hidden)m.visible=true
 const c=doc.createElement('canvas'),k=renderer.getPixelRatio();c.width=c.height=144
 c.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-size*k,size*k,size*k,0,0,144,144)
 showFace(c.toDataURL('image/webp',.9))
}
function kill(e){
 if(!e.hp&&e.wait)return
 if(e.slips&&!run){e.hp=1;e.slips();return}
 if(e.escape&&run?.crawl){run.crawl.flee(e);return}
 e.hp=0;e.active=false;e.wait=t+(e.boss?80:e.rare?65:e.elite?25:e.mates?48:17);if(target===e)select(near.filter(a=>a!==e&&a.enemy&&a.active&&!a.wait&&!a.locked&&a.m&&dist(p,a)<9).sort((a,b)=>dist(p,a)-dist(p,b))[0]||null,false)
 fight.killed(e);witness('kill',e);if(!run?.done)e.last?.()
 // A pack that loses its leader falters.
 if(e.leader)for(const o of near)if(o.mates===e.mates&&o!==e&&o.active&&!o.wait){o.afraid=Math.max(o.afraid,t+1.5);floatAt(o,'Falters','#ffe9a0')}
 if(e.spawnID)p.timers[e.spawnID]=Date.now()+(e.wait-t)*1000
 retire(e);p.kills++;if(e.boss&&(!run||run.crawl))cheer(.9);if(!run){encounter(p,e);living.slain(e);byways.slain(e);wordsmith.slain(e);strange.slain(e);if(!e.treasure)byways.chance('kill');noteKill(p,e,{hour:climate.hour,sky:climate.report.kind});hunted(e)}
 if(e.boss&&e.name===keepers[e.i]&&(!run||run.mode==='Dungeon')&&findYoung(p,e.i))littleOne(e.i)
 if(e.boss&&!e.soft&&(!run||run.mode==='Dungeon')){const n=grimWin(p,e.i);if(n===grimNeed)gifts.push(['You earned the title The Grim','Wear it from Field notes, under Feats.'])}
 if(run?.crawl){
  earn(Math.ceil(xpKill(e.level)*(e.elite?3:e.share??1)),e.level+2);run.crawl.slain?.(e);if(e.elite)loot({level:e.level,rarity:Math.random()<.35?2:1})
  if(!run.crawl.cine&&p.level<60)floatAt(p,'+'+Math.ceil(xpKill(e.level)*(e.elite?3:e.share??1))*(p.fast?4:1)+' XP','#9cecfe',2.75);return
 }
 if(run){if(!run.between&&!entities.some(a=>a.enemy&&!a.wait)){run.between=t+(run.echo?3:1.1);run.wave++;run.echo?.checkpoint()}return}
 const show=won=>setTimeout(()=>{if(!run&&!screen&&ui==='play'&&!death&&p.inventory.includes(won))reveal(won)},1500)
 const eligible=p.level===60&&e.level===60&&e.i+1<=p.maxTier
 let i=e.i,n=p.progress[i],delta=e.level-p.level
 const k=(e.boss?7:e.elite||e.rival?3:e.tale?.8:e.champion?3:e.rare?4:e.share??1),gain=Math.ceil(xpKill(e.level)*k*cl(1+delta*.12,.09,1.45))
 earn(gain,(2+e.level)*k*peril(p).gold*stoneGold(p))
 if(e.name===beasts[i]){toil.gain('hunt',skin(p,i),{g:i});stocked=true;bounty({type:'cull'},i)}
 if(e.bySkill)bounty({type:'finish'},i)
 bounty({type:'spree'},i)
 if(e.champion){e.dead=true;bounty({type:'champion',name:e.name},i)}
 objective(i,e.rare?'rare':e.boss?'boss':e.elite&&!e.event?'elite':e.ambush||e.event?'ambush':'kill')
 if(e.elder){e.dead=true;addGoods(p,'hides',i,6);loot({level:e.level,rarity:Math.random()<.25?3:2})}
 else if(e.rival)loot({level:e.level,rarity:Math.random()<.2?3:2})
 else if(e.ambush||e.champion)loot({level:e.level,rarity:Math.random()<(e.champion?.5:.18)?2:1})
 else if(e.boss){
  if(!p.bosses.includes(i)){p.bosses.push(i);gifts.push([mounts[i].name+' is yours to ride','Tap the horseshoe to ride. You also earned the '+tints[i+8].name+' dye for your armour.'])}
  const relic=relicDrop(p,i,'keeper',.22)
  if(relic)loot({relic:relic.id,level:e.level})
  if(eligible){addMarks(markGain.World);weekGoal({type:'boss',i,affix:e.affix})}
  if(eligible){if(p.legend===0){p.legend=1;announce('The last shard','Next, finish a tower run.')}const own=p.shadowed&&luckyPiece(p,'eclipse',85+i*10),won=rollSet(i+1,.49);show(own?loot(own):won)}
  const road=roadPiece(p,i),arm=roadArm(p,i)||p.shadowed&&eligible&&luckyArm(p,'eclipse',85+i*10);if(road)show(loot(road))
  else if(!eligible&&!arm)loot({level:e.level,rarity:Math.random()<.16?3:2})
  if(arm)show(loot(arm))
 }else if(e.rare){if(!p.rares.includes(i))p.rares.push(i);const relic=relicDrop(p,i,'rare',.3);if(relic)loot({relic:relic.id,level:e.level});const road=Math.random()<.45&&roadPiece(p,i);if(road)show(loot(road));else loot({level:e.level,rarity:Math.random()<.085?3:2});const arm=roadArm(p,i,.3);if(arm)show(loot(arm))}
 else if(e.elite&&!e.event||Math.random()<(e.tale?.12:.29)||p.kills===1)loot({level:e.level,rarity:p.kills===1?1:undefined,slot:p.kills===1?'shoulders':undefined})
 if(n<3&&!tales[i]&&e.name===beasts[i])p.progress[i]++
 tale.killed(e)
 if(e.elite&&!e.event&&i!==0)finishChapter(i)
 if(!run&&p.level<60)floatAt(p,'+'+gain*(p.fast?4:1)+' XP','#9cecfe',2.75)
 save()
}
// A kill on a long hunt: the count goes down, and now and then the oldest of them has had enough.
function hunted(e){
 const r=huntKill(p,e);if(!r)return
 if(r.elder){announce(e.name+' is down','+'+r.points+' hunting points and a good piece of gear',3400);sting('discover');return}
 if(r.done){
  noteLocal(p,r.task.i,'hunt');if(r.marks)addMarks(r.marks);sting('chapter')
  byways.g.later(()=>announce(r.streak%10?'Hunt finished':r.streak+' hunts in a row','+'+r.points+' points and '+r.gold+' gold. Ask for the next one in Challenges.',4200),900)
 }else floatAt(p,(r.of-r.left)+' of '+r.of,'#b9f29a',3.1)
 if(r.old){const k=r.task||p.hunt.task,at={x:e.x,z:e.z};byways.g.later(()=>wakeElder(k,at,e.level),1300)}
}
function wakeElder(k,at,level){
 const as={name:(k.second?seconds:beasts)[k.i],kind:(k.second?secondKinds:kinds)[k.i],i:k.i}
 const o=unit({...elderUnit(p,k,validSpot({x:at.x+3,z:at.z+2}),level),build:()=>{const m=fleshed(makeBeast(as.kind,as.i,false,as.name),as);m.scale.multiplyScalar(1.62);return m}})
 o.active=true;updateNear();arena.burst(o.x,o.z,1.8,7);tremor.add(t,.7,p.x-o.x,p.z-o.z);sound('roar');announce(o.name,'The oldest of them. It has noticed what you are doing.',3400);return o
}
function littleOne(i){
 const h=p,say=()=>{if(p!==h)return;if(run||screen||death||t<aggro){setTimeout(say,2500);return}sting('chapter');announce('Something small is following you',keepers[i]+' left a young one behind. Its name is '+palName(p,'k'+i)+'. You can change that in More, under Stable, Pets.',5600);pals.watch()}
 save();setTimeout(say,2600)
}
// The Long Night borrows the court of the Ember Gate and puts the light out.
// The Arena uses the Grand Court, with people in the stands.
let stands=null
// Set pieces and legendaries get their own moment before the reckoning.
let shown=null
let unveiled=null
function results(){
 if(run.crawl&&run.first){run.crawl.reward();boon();return}
 while(run.result.show.length)if(reveal(run.result.show.shift(),results))return
 const {item,more}=run.result,better=!item.tier&&!item.suit&&p.inventory.includes(item)&&!p.gear[item.slot]?.tier&&!p.gear[item.slot]?.suit&&p.gear[item.slot]?.rarity!==4&&item.ilvl>(p.gear[item.slot]?.ilvl||0)
 dialog('Victory','<h2>'+ (run.mode==='Dungeon'?ruins[run.i]:run.mode==='Vault'?shrineNames[run.i]:run.mode+' · Tier '+run.tier+(run.omen?' · Omen '+run.omen:''))+'</h2><div class="tile prize">'+picture(p.cls,item)+'<b style="color:'+rarityColor[item.rarity]+'">'+item.name+'</b><p>Item level '+item.ilvl+' · '+(item.lean?leanText(p,item)+' · ':'')+(better?'+'+(item.ilvl-(p.gear[item.slot]?.ilvl||0))+' over what you wear.':p.gear[item.slot]===item?'Equipped.':'Added to your bag.')+more+'</p></div><div class="row">'+btn('return','Return to world','btn')+(better?btn('wear','Equip now'):'')+btn('replay','Play again')+(run.omen&&openOmen(p,run.mode,p.maxTier)>run.omen?btn('climb','Try Omen '+(run.omen+1)):'')+'</div>');hydrate($('#panel'))
}
let knocks=0
const sayBet=msg=>{if(msg){notify(msg,3200);sound('hurt')}}
function defeat(){
 knocks++;doorsOf(p).fell=p.played||0;if(!run){fellHere(p,here());byways.stalkers.fallen()}
 if(run?.boast)loseBets(p,run.boast)
 if(run?.night)nightFall(p)
 if(run?.arena)arenaLost(p)
 if(knocks>2&&perilOf(p)>0){knocks=0;lastWords+=' If this is not fun today, More has a gentler world.'}
 death=true;fallTime=t;select(null);sting('fallen');resetInput()
 impacts.length=0
}
let lastWords=''
function defeatedPanel(){
 dialog('Fallen',(lastWords?'<p class="tile">'+lastWords+'</p>':'')+'<p>You keep all your gear and experience'+(run?'.':', and recover at the nearest town.')+'</p><div class="row">'+btn('revive','Return to town','btn')+(run?btn('replay','Retry encounter'):'')+'</div>')
}
function teleport(i,n=18){settleAt(centres[i][0],centres[i][1]+n)}
function settleAt(x,z){
 if(steed)unseat();select(null);p.x=x;p.z=z;p.angle=Math.PI;camY=height(p.x,p.z);yaw=0;aggro=0;guard=0;death=false;populate();closePanel();checkZone();save()
}
function checkZone(){
 let i=here()
 if(!p.zones.includes(i)){
  p.zones.push(i);tale.place(i);earn(need(p.level)*.28,levels[i]*3);save();cinematic(i,false)
 }else if(i!==selectedMap)announce(land[i],'Levels '+levels[i]+' – '+(levels[i+1]-1))
 selectedMap=i;if(bountyRegion!==i)placeBounties(i);if(tale.i!==i)tale.place(i)
}
function floatAt(o,txt,color,y=2){
 let el=doc.createElement('div');el.className='hit'+(txt.startsWith('✦')?' critical':o===p?' ownHit':'');el.style.color=color;el.textContent=txt;$('#labels').append(el)
 effects.push({el,start:t,d:.94,x:o.x+Math.random()-.5,y:ground(o.x,o.z)+y+(o===p?.26:.43),z:o.z})
}
// Lay a flat mark along the slope it sits on.
function layFlat(m){
 const {x,z}=m.position,w=1.5
 vec.set(ground(x-w,z)-ground(x+w,z),2*w,ground(x,z-w)-ground(x,z+w)).normalize()
 m.quaternion.setFromUnitVectors(m.up,vec).multiply(flatTurn)
}
const flatTurn=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
function flash(o,color,r,from){
 let m=from?new T.Mesh(new T.SphereGeometry(.104,10,8),new T.MeshBasicMaterial({color})):ring(color,1)
 const b=new T.Vector3(o.x,ground(o.x,o.z)+(from?1.25:.14),o.z)
 m.position.copy(b);if(!from)layFlat(m);scene.add(m)
 effects.push({m,b,r,start:t,d:from?.18:.42,a:from?new T.Vector3(from.x,ground(from.x,from.z)+1.55,from.z):null})
}
// The column of round buttons at the side. A name stops short of it, or it could not be read.
const railBox=()=>rail||=$('#shortcuts').getBoundingClientRect?.()||{left:1e4,right:1e4,top:0,bottom:0}
function project(el,x,y,z,keep){
 proj.set(x,y,z).project(camera)
 let ok=proj.z>0&&proj.z<1&&Math.abs(proj.x)<1&&Math.abs(proj.y)<1
 el.hidden=!ok
 if(!ok)return
 let left=(proj.x+1)*innerWidth*.5
 if(keep!==undefined){
  const r=railBox(),top=(1-proj.y)*innerHeight*.5,half=el.textContent.length*3.8+9
  if(top>r.top-4&&top<r.bottom+24&&left+half>r.left-4&&left-half<r.right+4){
   if(left>r.left-12&&left<r.right+12&&!keep){el.hidden=true;return}
   left=left<(r.left+r.right)/2||r.left>innerWidth/2?r.left-4-half:r.right+4+half
  }
 }
 el.style.transform='translate('+Math.round(left)+'px,'+Math.round((1-proj.y)*innerHeight*.5)+'px) translate(-50%,-100%)'
}
function drawFx(){
 for(let n=effects.length-1;n>=0;n--){
  let e=effects[n],q=(t-e.start)/e.d
  if(q>=1){remove(e.m);e.el?.remove();effects.splice(n,1);continue}
  if(e.el){project(e.el,e.x,e.y+q*1.55,e.z);e.el.style.opacity=Math.min(1,(1-q)*3)}
  else if(e.a)e.m.position.lerpVectors(e.a,e.b,q)
  else {e.m.scale.setScalar(.25+e.r*q);e.m.material.opacity=1-q}
 }
}
const rangeFor=h=>[2,4,5,6].includes(h.cls)||h.cls===7&&h.spec===1?15:h.cls===8?10:3.5
const range=()=>rangeFor(p)
let striding=false
const playSound=(name,o)=>{if(!muted)audio.play(name==='shardBreak'?'star':name,{x:o?.x,z:o?.z,gain:o?.gain??1})}
function select(e,walk=true){
 if(target?.halo){remove(target.halo);target.halo=null}
 if(e)learn('attack')
 target=e;queued=0;autoTurn=e?t+.65:0;spin=0;pressed=false;approach=!!e&&walk;targetFrame='';display('target',!!e)
 if(e){
  e.halo=ring(0xffc544,e.boss?2.2:1.14);e.halo.position.y=.12;e.m?.add(e.halo)
  if(e.limp)notify(e.name+' is not breathing. Probably.')
  else if(e.locked)notify('Unlock tier '+(e.i+1)+' before fighting this keeper.')
 }
}
function nearestEnemy(){return near.filter(e=>e.enemy&&!e.wait&&!e.locked&&sees(p,e)).sort((a,b)=>dist(p,a)-dist(p,b))[0]}
function hurt(e,dmg){
 if(e.wait||e.locked)return
 dmg*=through(e)
 e.hp-=Math.round(dmg);if(!e.active)rouse(e);e.active=true;aggro=t+4
 if(e.slips&&!run&&e.hp<=e.max*e.least)return e.slips()
 if(e.hp<=0)kill(e)
}
// The share of a blow that gets through.
const through=e=>(e.soak??1)*(e.wall>t?wallShare:1)
// Strike one of a pack and the rest come.
function rouse(e){
 if(e.mates!=null)for(const o of entities)if(o!==e&&o.mates===e.mates&&o.i===e.i&&!o.active&&!o.wait&&!o.dead&&dist(o,e)<14)o.active=true
}
function heal(value,show=true){
 let n=Math.min(st.maxHp-p.hp,Math.round(value));p.hp+=n
 if(show&&n>0){floatAt(p,'+'+n,'#83ff9e');flash(p,0x43eba5,2)}
}
// A press on any attack or skill turns the hero to the enemy, and the view too when the enemy is out of sight.
function press(k){
 const foe=k===6&&breaker()||target
 cast(k)
 if(k===4||ui!=='play'||screen||death||held()||!foe?.m||foe.wait||foe.locked)return
 const to=Math.atan2(foe.x-p.x,foe.z-p.z)
 if(t-rollAt>=rollTime)p.angle=to
 if(!drag?.len&&astray(Math.PI-to-yaw-swing,dist(p,foe),cameraDist,Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect))){if(autoTurn<=t)spin=0;autoTurn=t+1.3;pressed=true}
}
const earlyBy=.45
// Whoever is preparing an attack within reach of the interrupt. It need not be the chosen enemy. The reach covers the
// longest attack any enemy prepares (16 metres), so a bar that threatens the hero can be stopped from its first moment to its last.
const stopReach=16
// A press that stopped nothing was only a blow: the next bar can still be interrupted while the button recharges.
let stopSpent=false
const canStop=()=>fight.ready(6)||p.level>=unlock[6]&&!stopSpent&&fight.canPay(6)
const skillReach=s=>Math.max(range(),s.leap?14:s.reach||0)
function breaker(){
 return p.level<unlock[6]?null:toBreak(near,t,{target,near:e=>e.enemy&&e.m&&dist(p,e)<=stopReach+(e.boss?1.2:0)&&sees(p,e)})
}
function cast(k){
 if(ui!=='play'||screen||death||held()||p.level<unlock[k])return
 // An interrupt never waits for the skill before it.
 const who=k===6&&canStop()?breaker():null,wait=who?0:Math.max(cooldown[k],k!==3&&k!==4&&k>0?castLock:0)-t
 // A thumb that is a moment ahead of the button is not ignored. The skill follows as soon as it can.
 if(wait>0){if(k&&k!==4&&wait<=earlyBy)early={k,at:t+wait};return}
 early=null
 if(k===0){
  if(target&&!target.wait){approach=true;return}
  let e=nearestEnemy();if(e)select(e);else notify('Move closer to an enemy.');return
 }
 const s=fight.skill(k)
 if(k===4){
  if(p.hp>=st.maxHp)return notify('Already at full health.')
  support(p,4,12);heal(st.maxHp*(s.heal+fight.v('potion')+dose(p))*potionShare(odd()));sound('potion');cooldown[4]=t+fight.cd(4);if(run){run.drank=true;if(run.boast)sayBet(breakBet(run.boast,'dry'))};fight.fire('potion',{k:4});return
 }
 if(!fight.canPay(k))return notify(s.n+' needs '+s.cost+' '+fight.kit.res.name+'.',1100)
 if(k===3||s.self){
  learn('skill');p.move=s.move;support(p,k===3||s.guard||s.shield?3:4,k===3?9:powerHue(p.cls,p.spec,1),k===7?1.6:1);p.move=undefined
  fight.commit(k,target);turnLeaf(k);sound(k===3||s.guard||s.shield?'shield':castSound[p.cls]);if(s.heal||s.hot)sound('heal');if(k!==3)castLock=t+.35;return
 }
 // An interrupt does not wait for a roll to end either.
 if(who){if(!target)select(who);learn('skill');castLock=t+.5;playerAttack(who,k);return}
 // A blow asked for in the middle of a roll follows as the hero stands.
 if(t-rollAt<rollTime){rollCast=k;return}
 if(!target)select(nearestEnemy())
 if(!target||target.locked)return notify('Select an available enemy.')
 const reach=skillReach(s)
 if(dist(p,target)>reach+(target.boss?1.2:0)){approach=true;queued=k;return notify(s.n+' queued',950)}
 learn('skill');castLock=t+.5;playerAttack(target,k)
}
function move(a,dx,dz){
 if(free(a.x+dx,a.z+dz)){a.x+=dx;a.z+=dz}
 else if(free(a.x+dx,a.z))a.x+=dx
 else if(free(a.x,a.z+dz))a.z+=dz
}
// The broken wagon lies beside its marker and turns with it.
const wagonAt=e=>{const c=Math.cos(e.m?.rotation.y||0),n=Math.sin(e.m?.rotation.y||0);return {x:e.x-.94*c-2.17*n,z:e.z+.94*n-2.17*c}}
const solidProp=(a,x,z)=>!run&&near.some(e=>e.door!=null?e.m&&strange.shut(e,x,z)&&!strange.shut(e,a.x,a.z):e.skill==='wood'&&e.m?(d=>d<.8&&d<dist(e,a))(dist(e,{x,z})):e.poi==='rescue'&&e.m&&!e.look&&(w=>{const d=dist(w,{x,z});return d<1.75&&d<dist(w,a)})(wagonAt(e)))
// The hero follows the edge of whatever they brush against, and stops only when they walk straight at it.
// In a corner they keep to the way they were going, or they would shudder from side to side.
const brush={side:0,dir:0,end:0}
function glide(a,dx,dz){
 const open=(x,z)=>free(x,z)&&!solidProp(a,x,z)
 if(open(a.x+dx,a.z+dz)){a.x+=dx;a.z+=dz;return}
 const dir=Math.atan2(dx,dz),kept=t<brush.end&&Math.cos(dir-brush.dir)>.95
 if(!kept){brush.side=0;brush.dir=dir}
 brush.end=t+.3
 for(let w=.1;w<1.4;w+=.1)for(const side of brush.side?[brush.side]:[1,-1]){
  const c=Math.cos(w),n=Math.sin(w)*side,k=Math.max(c,.4),x=(dx*c+dz*n)*k,z=(dz*c-dx*n)*k
  if(open(a.x+x,a.z+z)){a.x+=x;a.z+=z;brush.side=side;return}
 }
}
const detours=new WeakMap()
function chase(e,o,speed,dt,stop){
 let d=dist(e,o)
 const via=run?.crawl?.steer(e,o)
 if(via){o=via;d=dist(e,o);stop=0}
 if(d<=stop+.015)return false
 let a=Math.atan2(o.x-e.x,o.z-e.z)
 if(e.m)e.m.rotation.y=a
 const step=Math.min(speed*dt,d-stop),ahead=Math.min(.9,d)
 const open=w=>free(e.x+Math.sin(w)*ahead,e.z+Math.cos(w)*ahead)&&free(e.x+Math.sin(w)*step,e.z+Math.cos(w)*step)
 // A trunk or a house in the way: walk around it, keeping to one side.
 if(!open(a)){
  const bends=[.4,.8,1.2,1.6,2,2.5],way=detours.get(e)||{side:1,end:0};detours.set(e,way)
  const clear=side=>bends.find(w=>open(a+w*side)),l=clear(1)??9,r=clear(-1)??9
  if(t>way.end)way.side=l<=r?1:-1
  if((way.side>0?l:r)===9)way.side=-way.side
  way.end=t+1.2
  const bend=way.side>0?l:r
  if(bend<9){a+=bend*way.side;if(e.m)e.m.rotation.y=a}
 }
 move(e,Math.sin(a)*step,Math.cos(a)*step)
 return true
}
function wander(e,dt){
 let a=t*.38+e.v
 const dest={x:e.baseX+Math.sin(a)*(e.wander?7:1.45),z:e.baseZ+Math.cos(a*.68)*(e.wander?6:1.45)}
 if(e.wander){
  let foe=near.find(b=>b.enemy&&!b.wait&&!b.boss&&!b.elite&&dist(e,b)<5)
  if(foe){
   if(chase(e,foe,3,dt,rangeFor(e)>4?4.5:2))return true
   e.m.rotation.y=Math.atan2(foe.x-e.x,foe.z-e.z)
   if(t>e.next){
    e.next=t+2
    attack(e,foe,0,()=>{if(foe.active&&foe.hp>foe.max*.2)foe.hp-=foe.max*.025})
   }
   return false
  }
 }
 return chase(e,dest,e.wander?2.1:.63,dt,.26)
}
function damage(e,n,heavy=false){
 // The fight is won. Nothing still in the air may take it back.
 if(run?.crawl?.phase==='gone')return
 if(evading()){witness('dodge',e);return floatAt(p,'Dodged','#9df0ff')}
 if(heavy&&guard>t)witness('guard',e)
 if(guard>t)feel.emit('guard',{x:p.x,z:p.z,cls:p.cls})
 const amount=fight.struck(e,n*peril(p).hit,heavy)
 // A returned blow may just have felled the keeper.
 if(run?.crawl?.phase==='gone')return
 aggro=t+4;if(!amount)return
 if(e?.duel===true&&p.hp-amount<st.maxHp*.15){living.yielded();return}
 p.hp=Math.max(0,p.hp-amount);tale.hurt();if(!run&&p.hp<st.maxHp/2)bountyEvent(p,{type:'spree',reset:true},here());floatAt(p,'−'+amount,'#ff8b79');if(guard<=t)sound('hurt')
 if(p.hp<=0&&stoneSave(p)){p.hp=Math.ceil(st.maxHp*.34);flash(p,0xfff0b0,5);sting('level');announce('The Dawn stone holds you up','It needs ten minutes before it can do that again.',3200)}
 if(run?.boast&&p.hp<st.maxHp/2)sayBet(breakBet(run.boast,'high'))
 const back=stoneThorn(p);if(back&&e?.m&&!e.wait&&e.hp>0&&p.hp>0){const n=Math.ceil(amount*back);floatAt(e,'−'+n,'#ff9ad0',2.2);hurt(e,n)}
 if(p.hp<=0){lastWords=downfall({e,amount,heavy,level:p.level,max:st.maxHp,flask:p.level>=unlock[4]&&cooldown[4]<=t,flaskName:fight.skill(4).n,foes:near.filter(o=>o.enemy&&o.active&&!o.wait&&!o.dead).length,better:p.inventory.some(i=>i.level<=p.level&&i.ilvl>(p.gear[i.slot]?.ilvl||0)+2)});defeat()}
}
function enemyAI(e,dt){
 let d=dist(e,p)
 if(e.locked&&!e.limp)return false
 if(e.script){const walk=e.script(e,dt);if(walk!==undefined)return walk;if(death||ui!=='play'||!e.m)return false}
 if(!e.active&&(e.boss||e.elite||e.rival||run)&&d<(walled()?9:run?6:5)&&sees(e,p)&&odd()!=='mask'){e.active=true;e.bigAt=t+5}
 if(!e.active)return e.boss||e.elite||e.rival||walled()?false:wander(e,dt)
 // One named opponent follows wherever the fight drifts. Backing away from arrows must not heal them.
 if(!walled()&&!friends.includes(e.prey)&&(d>26||!e.rival&&!e.stalker&&Math.hypot(e.x-e.baseX,e.z-e.baseZ)>32)){
  e.active=e.soft=false;e.threat=null;e.hp=e.max;e.x=e.baseX;e.z=e.baseZ;remove(e.safe);e.safe=null;remove(e.zone);e.zone=null;cleanse(e);if(target===e)select(null);return false
 }
 if(e.afraid>t)return false
 if(!e.zone&&!e.breath&&e.bigAt>t&&e.bigAt<1e9)e.bigAt-=dt*(peril(p).pace-1)
 const foe=chooseFoe(e,p,friends,t)
 if((e.boss||e.elite||e.rival)&&t>=e.bigAt&&!e.zone&&!e.breath&&d<16&&(!run?.crawl||sees(e,p))){
  e.strikes=(e.strikes||0)+1
  e.pattern=e.elite?0:((run&&run.mode!=='Dungeon'?run.tier-1:e.i)+e.strikes-1)%4
  const a=e.pattern
  const centre=a===1?e:p
  e.zone=ring(0xff3924,a===1?6:a===2?5:a===3?4.6:3.9,.43,true)
  e.zone.position.set(centre.x,ground(centre.x,centre.z)+.13,centre.z)
  if(a===2){
   e.safe=ring(0x42fcbd,2.7,.88);e.safe.position.set(p.x,ground(p.x,p.z)+.19,p.z);scene.add(e.safe)
  }
  layFlat(e.zone);if(e.safe)layFlat(e.safe)
  scene.add(e.zone);e.resolve=t+(a===3?1.55:2.35)
  const spot=e.zone.position,wide=a===1?6:a===3?4.6:3.9
  e.cast={n:['Heavy strike','Shockwave','Sanctuary','Flash fire'][a],say:['Leave the circle','Move away','Stay in the green ring','Move now'][a],from:t,at:'resolve',hits:a===2?null:o=>dist(o,spot)<wide}
  cue(e.m,2,(e.resolve-t)/.48)
  feel.emit('windup',{model:e.m,x:e.x,z:e.z,beast:!!e.m?.userData.rig?.beast,boss:!!e.boss,name:e.name,pattern:e.pattern,length:e.resolve-t})
 }
 if(e.zone){
  if(t>=e.resolve){
   const centre=e.zone.position.clone(),r=dist(p,centre),fail=e.pattern===2?r>2.7:r<(e.pattern===1?6:e.pattern===3?4.6:3.9)
   if(fail&&evading()){witness('dodge',e);floatAt(p,'Dodged','#9df0ff')}
   else if(fail){wound(model,t,1.6,.07);tremor.add(t,.8,p.x-e.x,p.z-e.z);damage(e,e.dmg*(e.pattern===3?2.05:2.7)*(e.grip>1?1.2:1),true)}
   else if(e.pattern===2)heal(st.maxHp*.13)
   // Reflected damage can finish the attacker here.
   if(e.wait||!e.zone)return false
   centre.y+=.33
   spells.event({origin:centre,target:centre,hue:e.pattern===2?7:e.pattern===3?0:10,height:.46,action:2,start:t,land:t,end:t+.74,scale:1.42,enemy:true})
   remove(e.safe);e.safe=null;remove(e.zone);e.zone=null;e.bigAt=t+7
   e.next=Math.max(e.next,t+.64)
  }
  return false
 }
 // A keeper facing a whole party also strikes everyone at once. This is what the healer is for.
 if(e.boss&&e.grip>1&&e.breath&&t>e.breathing+.3){e.breath=false;if(e.cast?.at==='roarAt')e.cast=null}
 if(e.boss&&e.grip>1&&t>=(e.roarAt??=t+8)-2.6&&!e.breath){
  // Every roar follows its warning by the same time. A stun or another attack starts the breath again.
  e.breath=true;e.roarAt=t+2.6;e.cast={n:'Roar',say:'Heal or guard',from:t,at:'roarAt',free:true,fixed:true};floatAt(e,'Draws a deep breath','#ffd38a',4.4);cue(e.m,2,.4)
 }
 if(e.breath)e.breathing=t
 if(e.boss&&e.grip>1&&t>=e.roarAt){
  e.breath=false;e.cast=null
  e.roarAt=t+11;floatAt(e,'Roar','#ffb37a',4.4);flash(e,0xff7a45,9);cue(e.m,2,.9);tremor.add(t,.4,p.x-e.x,p.z-e.z)
  for(const f of allies())hurtAlly(e,f,f.max*.17*plans[plan].roar/plans[plan].blow)
  damage(e,st.maxHp*.14);if(death||e.wait||!e.m)return false
 }
 let attackRange=e.bg&&e.cls===2?10:e.boss?4.1:e.shoots&&sees(e,foe)?e.shoots:2.85
 if(e.minor)elbow(e,dt)
 const drag=e.slow?.end>t?e.slow.v:0,rush=e.affix===0?1.33:e.affix===2&&e.hp<e.max*.4?2:1
 if(chase(e,foe,(e.boss?4:3.45)*(1-drag)*Math.min(1.33,rush),dt,attackRange))return true
 e.m.rotation.y=Math.atan2(foe.x-e.x,foe.z-e.z)
 if(t>=e.next){e.next=t+1.85*(1+drag*.6)/rush;attack(e,foe,0,()=>{const feed=()=>{if(e.affix===3)e.hp=Math.min(e.max,e.hp+e.max*(e.boss?.009:.035))};if(foe!==p){const was=foe.hp;hurtAlly(e,foe,e.dmg*(e.grip||1));if(foe.hp<was)feed();return}const was=p.hp;damage(e,e.dmg*(1+((e.grip||1)-1)*(role()==='Tank'?1:.6)));if(p.hp<was)feed()})}
 return false
}
// A pack spreads out round its prey, so each one can be seen and struck.
function elbow(e,dt){
 for(const o of near)if(o!==e&&o.enemy&&o.active&&!o.wait&&!o.boss){
  const d=dist(e,o);if(d>1.7)continue
  const x=d>.05?(e.x-o.x)/d:Math.sin(e.v),z=d>.05?(e.z-o.z)/d:Math.cos(e.v),n=Math.min(1.7-d,2.4*dt)
  move(e,x*n,z*n)
 }
}
function allyAI(e,dt){
 if(e.held)return false
 if(e.leaves&&t>e.leaves){dismiss(e);return false}
 if(e.down){
  // Healers bring a friend back quickly. Anyone else needs to catch their breath.
  if(t>e.down||t>=aggro&&t>e.fell+3||t>e.fell+6&&(role()==='Healer'||friends.some(f=>f.ally==='Healer'&&!f.down))){rise(e);floatAt(e,'Back on their feet','#9dffc0')}
  return false
 }
 if(t>=aggro&&e.hp<e.max&&t>(e.mended||0)){e.mended=t+1;e.hp=Math.min(e.max,e.hp+e.max*.1)}
 if(e.ally==='Ward')return tale.walk(e,dt)
 if((e.ally==='Tank'||e.pet&&p.cls===2&&!e.leaves)&&t>(e.calls||0)&&t<aggro){e.calls=t+(e.pet?12:8);if(e.pet){if(target?.active)taunt(target,e,4,t)}else rally(e)}
 if(e.ally==='Tank'&&t<aggro&&t>(e.saves||0)){
  const friend=mostHurt(allies()),bully=friend&&friend!==e&&friend.hp<friend.max*.45&&near.find(f=>f.enemy&&f.active&&!f.wait&&f.foe===friend)
  if(bully){e.saves=t+10;friend.covered=t+coverFor;taunt(bully,e,5,t);floatAt(friend,'Covered','#a9d8ff')}
 }
 const order=run?.echo?.position(e,dt);if(order!==undefined)return order
 let foe=run?.echo?.focus(e)||(target&&!target.locked?target:near.find(f=>f.active&&!f.wait))
 if(e.bond!=null&&t<aggro){assist(e,foe,{p,st,t,allies:()=>friends,hurt,heal,taunt,mendAlly,dist,notify});if(foe?.wait)return false}
 let j=friends.indexOf(e),side=j%2?-1:1
 const apart=!e.pet&&plan==='Spread'&&foe?.active,close=!e.pet&&plan==='Gather'
 const dest={x:p.x+Math.cos(yaw)*side*(2.55+j*.55)-Math.sin(yaw)*.65,z:p.z+Math.sin(yaw)*side*(2.55+j*.55)+Math.cos(yaw)*.65}
 if(dist(e,p)>17){e.x=p.x;e.z=p.z}
 if(e.ally==='Healer'&&t>e.next){
  const hurtOne=mostHurt(allies()),need=hurtOne&&hurtOne.hp/hurtOne.max<Math.min(.92,p.hp/st.maxHp)?hurtOne:p.hp<st.maxHp*.9?p:null
  if(need){e.next=t+3.2;support(e,4,12);flash(need,0x76ff83,2,e);if(need===p)heal(st.maxHp*.095);else mendAlly(need.max*.1,true,need)}
 }
 const ranged=e.ally==='Damage'
 // Spread: hold a place of your own around the enemy. Everyone else keeps to the hero or the fight.
 if(apart&&(ranged||e.ally==='Healer')){
  // The place is kept until the fight moves away from it, so nobody runs in circles.
  const at=()=>({x:foe.x+Math.sin(e.post.a)*e.post.r,z:foe.z+Math.cos(e.post.a)*e.post.r}),fits=()=>{const v=at();return free(v.x,v.z)&&dist(v,p)<14}
  if(e.post?.foe!==foe||!fits()){
   const front=Math.atan2(p.x-foe.x,p.z-foe.z);let ok=false
   for(const r of [8,6,4])for(const turn of [1.1+.45*(j>>1),.8,.4,1.6]){if(ok)break;e.post={foe,a:front+side*turn,r};ok=fits()}
   if(!ok)e.post=null
  }
  if(chase(e,e.post?at():dest,e.post?7:8.4,dt,1.2))return true
 }else if(!foe||!foe.active||e.ally==='Healer'||close&&ranged&&dist(e,dest)>2.5&&dist(p,foe)<10)return chase(e,dest,8.4,dt,.6)
 if(e.ally==='Healer')return false
 if(chase(e,foe,7,dt,ranged?10:2.45))return true
 e.m.rotation.y=Math.atan2(foe.x-e.x,foe.z-e.z)
 if(t>e.next){
  e.next=t+1.85;const damage=st.power*(ranged?.69:e.pet?.41:.36)*(e.pet?1:plans[plan].hit)
  attack(e,foe,0,()=>e.pet?petBite(foe,damage*(1+fight.v('pet')+fight.buff('pet')+(fight.dotted(foe)?fight.v('petBleed'):0))):(addThreat(foe,e,damage*jobs[e.ally].threat),hurt(foe,damage)))
 }
 return false
}
function refreshUI(){
 restat();p.hp=Math.min(p.hp,st.maxHp)
 text('#who',p.name);text('#lv',p.level)
 $('#face').style.cssText=myFace()
 rail=null;html('#shortcuts',ico('Gear','Gear','Equipment and bag','tool')+ico('Journey','Journey','Challenges','tool')+ico('Menu','menu','Game menu','tool'))
 html('#combat',[0,1,2,3,4,5,6,7,8].map(k=>{
  const label=fight.skill(k).n
  return '<button class="ability" aria-label="'+label+'" title="'+label+'" data-act="skill-'+k+'"'+(k>4&&p.level<unlock[k]?' hidden':'')+'><em></em><i style="'+skillArt(p,k)+'"></i></button>'
 }).join(''))
 drawResource()
 task='';targetFrame=''
}
let askedParty=0,askedSkills=0
const castBar=new CastBar($('#cast'),$('#target'))
let watchAt=0,sunUp=null,snared=0,betList=[]
function uiTick(){
 text('#hpText',Math.ceil(p.hp)+' / '+st.maxHp);$('#hp').style.width=100*p.hp/st.maxHp+'%'
 text('#region',run?run.night?land[6]:run.crawl?.label?.()||run.mode:land[here()])
 if(target?.wait||target&&!target.m)select(null)
 if(target){
  if($('#notice').textContent)html('#notice','')
  let s=target.name+' · '+target.level
  if(s!==targetFrame){
   targetFrame=s;const k=target.kind??5,rival=target.kind==null&&target.cls!=null
   html('#target','<span class="portrait'+(rival?'':' monster')+'" style="'+(rival?'background:url(faces.webp?v=e8174a21371f) '+portrait(target.cls).slice(20)+'/300% 300%'+(target.shade?';filter:brightness(.4) saturate(.5) hue-rotate(215deg)':''):faceOf(target)||'background-position:'+k%3*50+'% '+Math.floor(k/3)*100+'%')+'"></span><span class="unitInfo"><b>'+s+'</b><span class="bar"><i></i><small></small></span></span>')
  }
  $('#target i').style.width=target.hp/target.max*100+'%';text('#target small',Math.ceil(target.hp)+' HP · '+Math.round(dist(p,target))+' m')
 }
 let obj=run?.echo?run.echo.objective():run?.crawl?[run.crawl.title||ruins[run.i],run.crawl.objective(),run.crawl.target()]:run?[run.mode+(['Dungeon','Vault'].includes(run.mode)?'':' · T'+run.tier),'Wave '+Math.min(run.wave+1,run.total)+' of '+run.total+' · Leave',null]:nextTask()
 const wide=quiet.open('task',obj[0]+obj[1],t,{always:opts.words}),taskCard=$('#objective')
 taskCard.classList?.toggle('badge',!wide)
 let s=shut+'<b>'+obj[0]+'</b>'+obj[1]+(obj[2]?' <small>'+Math.round(dist(p,obj[2]))+' m</small>':'')+(run?.boast&&!run.done&&betText(run.boast)?'<em class="bets">'+betText(run.boast)+'</em>':'')
 if(s!==task){
  // The cross stays the same element while the words change, or a tap on it can get lost.
  const cross=taskCard.firstElementChild
  if(task&&cross?.nextSibling&&cross.matches?.('[data-fold]')){while(cross.nextSibling)cross.nextSibling.remove();cross.insertAdjacentHTML('afterend',s.slice(shut.length))}
  else html('#objective',s)
  task=s
 }
 $('#xp i').style.width=(p.level===60?100:100*p.xp/need(p.level))+'%'
 $('#xp').classList?.toggle('still',!quiet.open('xp',p.level+'/'+p.xp+'/'+st.score,t,{always:opts.words,stay:4}))
 text('#xp span',p.level===60?'Gear '+st.score+' · Tier '+p.maxTier:p.xp+' / '+need(p.level)+' XP')
 if(changes&&!$('#shortcuts .tool i'))$('#shortcuts .tool').insertAdjacentHTML('beforeend','<i></i>')
 arrive();goal=run?null:route(p,obj[2]);if(t>newsAt||t<newsAt-2){newsAt=t+.6;news=new Set(near.filter(hasNews));if(able?.p!==p||stocked&&!screen&&!run&&!death){stocked=false;upgradesReady()}}compass(radar,p,yaw+swing,run,near,goal,target,news);wonderWatch();if(!run&&(t>watchAt||t<watchAt-2)){watchAt=t+.8;askBackup()||showNew();byways.watch();wordsmith.watch();strange.watch();riftWatch();fan.watch();pals.watch();if(wordsmith.g.quiet()&&!$('#notice').innerHTML)turnBook();if(p.stone!=null&&!death){const d=climate.hour>=6&&climate.hour<19;if(d!==sunUp){sunUp=d;const n=p.hp/st.maxHp;restat();p.hp=Math.max(1,Math.round(n*st.maxHp))}}}
 $('#player .windup i').style.width=(100*cl(1-(auto-t)/((p.cls===3?1:1.42)*(1-fight.haste)),0,1))+'%'
 $('#player').classList.toggle('wounded',p.hp<st.maxHp*.25)
 $('#player').classList.toggle('guarded',guard>t)
 {const b=$('#combat').firstElementChild,w=wordOn(p),on=w!=null&&wordsmith.left()<=0;if(b?.classList&&b.classList.contains('spoken')!==on){b.classList.toggle('spoken',on);if(on)b.style.setProperty('--tone',wordBook[w].tint)}}
 $('#play').classList.toggle('quiet',held());$('#play').classList.toggle('battle',t<aggro&&!!target?.enemy);$('#play').classList.toggle('letter',!!run?.crawl?.cine?.letter)
 offerUse(obj?.[2])
 if(harvest.job&&harvest.job.skill!=='hunt'||trip)looting=null
 toil.tick()
 display('use',!!looting);if(looting)text('#use',useText(looting))
 guideTick();tickResource();tickParty();stackCards()
 const story=run?null:living.banner(yaw+swing);display('event',!!story)
 if(story){$('#event').classList?.toggle('badge',!quiet.open('event',story.name+story.goal,t,{always:opts.words}));text('#event b',story.name);text('#event span',story.goal+' · '+story.metres+' m');$('#event i').style.transform='rotate('+story.turn+'rad)'}else quiet.renew('event')
 showSky()
 const warning=near.find(e=>e.zone&&!e.minor)||near.find(e=>e.zone&&e.warn)||near.find(e=>e.zone)
 const winded=!warning&&near.find(e=>e.winded>t&&e.active&&!e.minor)
 const threat=breaker(),canBreak=!!threat&&canStop(),shown=toShow(near.filter(e=>e===target||dist(p,e)<18),t,target)
 const mustBlock=!canBreak&&p.level>=unlock[3]&&cooldown[3]<=t&&guard<=t&&near.some(e=>{const c=castOf(e,t);return c?.hits&&!e.minor&&c.left<blockFor-.05&&c.hits(p)})
 if(!castBar.draw(shown,shown&&advice(shown,{skill:fight.skill(6).n,wait:p.level<unlock[6]?null:canStop()?0:Math.max(.1,cooldown[6]-t),inReach:!!threat}),target))text('#telegraph',run?.echo?.warning()||(winded?winded.name+' is winded · Strike now':run?.crawl?.warning()||''))
 else text('#telegraph','')
 $('#telegraph').classList.toggle('open',!!winded||!!run?.crawl?.exposed())
 text('#shieldTime',guard>t?'Guard '+Math.ceil(guard-t)+'s':'')
 $('#telegraph').classList.toggle('shelter',warning?.pattern===2)
 display('ride',!run&&!held()&&(!harvest.job||harvest.job.skill==='hunt')&&t>aggro&&!target?.enemy&&myMount(p)!=null);$('#ride').classList.toggle('on',!!steed)
 const rest=cl(1-(t-rollAt)/rollRest,0,1),roller=$('#dodge')
 roller.classList.toggle('resting',rest>0);roller.style.setProperty('--angle',rest*360+'deg')
 let hiding=false
 $('#combat').childNodes.forEach((b,k)=>{
  const open=k===6&&canBreak
  let x=p.level<unlock[k]?'Lv '+unlock[k]:cooldown[k]>t&&!open?Math.ceil(cooldown[k]-t)+'':''
  if(b.firstChild.textContent!==x)b.firstChild.textContent=x
  const remain=k>0&&!open?cl((cooldown[k]-t)/(k?fight.cd(k):1),0,1):0
  const lock=p.level<unlock[k]
  b.classList.toggle('locked',lock)
  if(remain||b.classList.contains('cooling'))b.style.setProperty('--angle',remain*360+'deg')
  b.classList.toggle('cooling',remain>0)
  b.classList.toggle('lit',(k===0&&!!target)||k>0&&(k===queued||k===early?.k)||k===6&&canBreak)
  b.classList.toggle('breaks',k===6&&canBreak||k===3&&mustBlock)
  b.classList.toggle('poor',k>0&&!lock&&!remain&&!fight.canPay(k))
  const away=tucked(k,{all:opts.spread||t<askedSkills,health:p.hp/st.maxHp,breakable:!!threat,fight:t<aggro&&!!target?.enemy,ready:!lock&&!remain,chosen:k===queued})
  b.classList.toggle('tucked',away);if(away&&!b.hidden)hiding=true
  b.classList.toggle('primed',k>0&&!lock&&!remain&&(fight.isFree(k)||!!fight.boost[k]||k===8&&fight.ripe(8)||k===5&&fight.full&&!!fight.skill(5).all))
 })
 display('spread',hiding)
}
// The hero walks over to what was tapped and does it there. Any steering, skill or fight calls it off.
let trip=null,aim=null
function stepPlay(dt){
 if(steed&&(death||held()||busyHands()))unseat()
 wordsmith.tick(dt)
 // The view swings up to the burning letters, and comes back by itself.
 if(beheld){const to=Math.PI-Math.atan2(beheld.e.x-p.x,beheld.e.z-p.z),k=1-Math.exp(-dt*3);yaw+=Math.atan2(Math.sin(to-yaw),Math.cos(to-yaw))*k;tilt+=(-.05-tilt)*k}
 if(!run&&t>herdAt){if(herdAt)whistle(p);herdAt=t+(herdAt?3:8);const now=stable(p).length;if(now>herd&&herd>=0)for(const m of stable(p))if(m.won&&!herdKnown.has(m.id))gifts.push([m.name+' is yours to ride','Tap the horseshoe to ride. Choose a mount in the Stable.']);herd=now;herdKnown=new Set(stable(p).map(m=>m.id))}
 if(gifts.length&&!run&&!screen&&!death&&!held()&&t>aggro){announce(...gifts.shift(),5200);sound('open')}
 if(death){
  const q=cl((t-fallTime)/.91,0,1)
  animateActor(model,false,0,q)
  if(q>=1)defeatedPanel()
  return
 }
 if(held()){
  striding=false;impacts.length=0;advanceCombat()
  if(chat)chatStep();else run.crawl.scene(dt)
  if(ui!=='play'||screen||!model)return
  model.position.set(p.x,ground(p.x,p.z),p.z)
  if(chat){const q=p.angle-model.rotation.y;model.rotation.y+=Math.atan2(Math.sin(q),Math.cos(q))*Math.min(1,dt*9)}
  animateActor(model,false)
  for(const e of near)if(e.m&&!e.wait&&!e.dead){e.m.position.set(e.x,ground(e.x,e.z),e.z);if(e.m.userData.rig)animateActor(e.m,e.m.userData.stance?.kind==='charge',e.v);if(e.folk&&!e.prop)living.pose(e,t,true)}
  if(frame%3===0)uiTick()
  return
 }
 advanceCombat()
 if(death||screen||ui!=='play')return
 run?.crawl?.step(dt)
 if(held())return
 if(run?.between&&t>run.between){
  if(run.wave>=run.total){victory();return}
  spawnWave()
 }
 if(t>=spawnTime&&(!arriving.length||t>=spawnTime+1)){updateNear(frame>20&&!run);spawnTime=t+.27}else welcome()
 if(deedNote&&frame%10===0&&!held()){const tell=deedNote;deedNote=null;tell()}
 fight.tick(dt,t<aggro);if(!run)tale.tick(dt);else if(run.boast&&!run.done)sayBet(betClock(run.boast,dt))
 if(death||ui!=='play'||screen)return
 const old=here()
 let dx=stick.x+Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),dz=stick.z+Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
 if(keys.q)yaw-=dt*2;if(keys.e)yaw+=dt*2
 let len=Math.hypot(dx,dz),moving=len>.09
 const rolling=t-rollAt<rollTime
 if(!rolling&&rollCast){const k=rollCast;rollCast=0;cast(k)}
 if(early&&!rolling&&t>=early.at){const k=early.k;early=null;cast(k)}
 if(ui!=='play')return
 if(rolling){
  const pace=dt*11.4*(1-.62*(t-rollAt)/rollTime)
  glide(p,Math.sin(rollDir)*pace,Math.cos(rollDir)*pace);p.angle=rollDir;moving=false;len=0
 }
 striding=moving;if(!moving&&!rolling)carried=0
 if(moving||rolling||dash||approach||target?.enemy||t<aggro||held())trip=null
 const steered=moving||rolling||!!dash||approach||!!trip
 if(dash&&!rolling){
  if(dash.foe.wait||!dash.foe.m||t>dash.end||!chase(p,dash.foe,34,dt,dash.foe.boss?3.6:2.4))dash=null
  else{moving=true;p.angle=Math.atan2(dash.foe.x-p.x,dash.foe.z-p.z)}
 }else if(moving){
  // No prowlers during a road event or a festival, or straight after one.
  if(living.event||festival?.at)ambushAt=Math.max(ambushAt,t+40)
  if(!run&&t>=ambushAt&&dist(p,pos(here()))>29&&!target){
   ambushAt=t+65+int(70)
   const i=here(),a=validSpot({x:p.x+7*Math.sin(yaw),z:p.z-7*Math.cos(yaw)})
   const e=unit({...a,i,level:cl(p.level,levels[i],levels[i+1]-1),enemy:true,kind:(kinds[i]+1)%4,name:'Shardsworn prowler',ambush:true,factor:1.8,force:1.15})
   e.active=true;updateNear();announce('Ambush','A prowler blocks the road. Defeat it for bonus loot.')
  }
  approach=false;queued=0;if(!pressed)autoTurn=0
  // While a press turns the view, a thumb that stays put keeps the hero running the same way over the ground.
  const way=Math.atan2(dx,dz)
  if(Math.cos(way-thumb)<.85)carried=0
  if(!carried)thumb=way
  if(autoTurn<=t&&Math.abs(carried)<1.6)carried*=Math.exp(-dt*5)
  let a=way-yaw-swing+carried,s=Math.min(len,1)*dt*7.6*(steed?pace:stonePace(p))*(snared>t&&!run?0:1)
  glide(p,Math.sin(a)*s,Math.cos(a)*s);p.angle=a
  if(walked<4&&(walked+=s)>=4)learn('move')
 }
 if(!walled()&&harvest.step(dt,steered))moving=striding=true
 if(!run)tendHide(steered)
 if(trip&&walkOver(dt))moving=striding=true
 if(!walled())ringAim()
 if(!run&&old!==here()){checkZone();if(ui==='movie')return}
 if(target&&(!target.m||target.wait||dist(p,target)>39))select(null)
 if(target&&!target.locked&&!rolling){
  if(autoTurn>t&&!drag){
   const diff=Math.atan2(target.x-p.x,p.z-target.z)-yaw
   const left=Math.atan2(Math.sin(diff),Math.cos(diff));let step;[step,spin]=turnTo(left,spin,dt);yaw+=step
   if(moving)carried+=step
   if(Math.abs(left-step)<.03)autoTurn=0
  }
  const reach=range()+(target.boss?1.2:0)
  if(dist(p,target)>reach||!sees(p,target)){
   if(approach){moving=chase(p,target,6.6,dt,reach-.08);p.angle=Math.atan2(target.x-p.x,target.z-p.z)}
  }else{
   approach=false
   if(queued&&t>=castLock){let k=queued;queued=0;cast(k)}
   if(target&&auto<=t&&t>=hitTime&&!gathering()){auto=t+(p.cls===3?1:1.42)*(1-fight.haste);playerAttack(target,0)}
  }
 }
 if(ui!=='play')return
 if(!run&&here()!==old&&!p.zones.includes(here())){checkZone();if(ui==='movie')return}
 const y=ground(p.x,p.z);camY+=cl(dt*10,0,1)*(y+(steed?perch*.75:0)-camY)
 model.position.set(p.x,y,p.z)
 // Maintain the direction of a committed swing. Ease back into travel on recovery.
 const facing=t<hitTime&&target?.m?Math.atan2(target.x-p.x,target.z-p.z):p.angle
 const turn=facing-model.rotation.y
 model.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*24))
 model.userData.idles=!held();model.userData.ready=!!(target?.enemy&&dist(p,target)<range()+7)||t<aggro
 stir({fight:model.userData.ready,health:p.hp/st.maxHp,move:model.userData.dance,night:run?0:climate.night,still:calm()},dt)
 thin()
 animateActor(model,!steed&&(moving||rolling),0,0,rolling?Math.max(.001,(t-rollAt)/rollTime):0)
 harvest.carry()
 if(steed){
  steed.position.set(p.x,y,p.z);steed.rotation.y=model.rotation.y
  animateActor(steed,moving);perch=astride(model,steed)
 }
 if(!run)living.step(dt)
 lingering(arena);oddFight();if(death||ui!=='play')return
 for(const e of near){
  if(!e.m||e.wait||e.dead)continue
  e.m.userData.ready=!!(e.active||e.ally&&t<aggro)
  let walk=e.enemy?enemyAI(e,dt):e.ally?allyAI(e,dt):e.folk?living.drive(e,dt):e.wander?wander(e,dt):e.stroll?e.stroll(e,dt):e.squad?run.crawl.drive(e,dt):false
  if(death||ui!=='play'||held())return
  if(!e.m)continue
  let h=ground(e.x,e.z)
  e.m.position.set(e.x,h,e.z)
  if(e.wisp)e.m.position.y+=.25*Math.sin(t*2.2)
  // Faces come alive within speaking distance, one new face per frame.
  if(e.m.userData.meet&&met!==frame&&e.m.userData.meet(quality>0&&dist(e,p)<(e.m.userData.rig.face?8:6.5)))met=frame
  if(e.poi==='find'){e.m.rotation.y=t*1.8;e.m.position.y+=.18*Math.sin(t*2)}
  else if(e.face!=null&&!e.look){e.m.rotation.y=e.face;animateActor(e.m,walk,e.v)}
  else if(e.m.userData.rig&&(dist(e,p)<18||e.active||e.ally||e.folk&&living.fest||e.seat||frame%2===0)){animateActor(e.m,walk,e.v,e.down?cl((t-e.fell)/.9,0,1):0);if(e.folk&&!e.prop)living.pose(e,t)}
 }
 if(t>aggro&&p.hp<st.maxHp&&t>healTime){healTime=t+1;if(p.hp<st.maxHp*.75){const g=eat(p);if(g>=0)floatAt(p,'Ate '+grown.meal[g].toLowerCase(),'#ffe2a0',2.4)}heal(st.maxHp*(.06+ration(p)),false)}
 if(t>saveTimer){saveTimer=t+6;save();if(!run&&t>aggro)turnPage()}
 if(frame===1||frame%3===0)uiTick()
 closingIn+=(Number(!!target&&dist(p,target)<6.3)-closingIn)*Math.min(1,dt*5)
 // Stand back and look up at a keeper, so both fighters stay in view.
 // A keeper that lands between the camera and the hero would fill the screen. Rise and swing round to face it.
 const veiling=near.find(shrouds)
 veil+=(Number(!!veiling)-veil)*(1-Math.exp(-dt*7))
 if(veiling&&!drag){const diff=Math.atan2(veiling.x-p.x,p.z-veiling.z)-yaw;yaw+=Math.sign(Math.atan2(Math.sin(diff),Math.cos(diff)))*dt*3.4}
 const crawl=run?.crawl,loom=(target?.boss||target?.grand?closingIn:0)*(1-veil),reach=cameraDist+(steed?1.1:0)+(closingIn*.95+loom*1.5)*(1-veil)
 const steep=cl(tilt+closingIn*.2-loom*.3,-.05,1.18),a=steep+Math.max(0,.7-steep)*veil
 // Step to one side in a close fight, so the hero never hides the enemy.
 besideMe(dt,reach)
 const view=yaw+swing,aside=closingIn*.4*(swing<0?1:-1),ax=Math.cos(view)*aside,az=Math.sin(view)*aside
 const bx=ax-Math.sin(view)*reach*Math.cos(a),bz=az+Math.cos(view)*reach*Math.cos(a),flat=Math.hypot(bx,bz)
 // Come forward when a building stands behind the hero. Move in fast and back out slowly.
 const room=crawl?crawl.pull(p,p.x+bx,p.z+bz):run?within(p,p.x+bx,p.z+bz):Math.sin(a)*reach>6?1:cl((clearance(p.x,p.z,bx/flat,bz/flat,flat+.5)-.5)/flat,2.5/reach,1)
 pullIn+=(room-pullIn)*(crawl&&room<pullIn?1:1-Math.exp(-dt*(room<pullIn?16:2.6)))
 const cx=p.x+bx*pullIn,cz=p.z+bz*pullIn,cy=Math.max(camY+1.62+Math.sin(a)*reach*(.45+.55*pullIn)+(1-pullIn)*.75,ground(cx,cz)+1.2)
 camera.position.set(cx,cy,cz)
 heroView.value.set(p.x,camY+1.1,p.z,run?.crawl?.cine?-1:run&&!run.crawl?0:1)
 clearSight()
 if(!calm())tremor.apply(camera,t)
 camera.lookAt(p.x+Math.sin(view)*1.9+ax*.9,camY+1.67+loom*.75,p.z-Math.cos(view)*1.9+az*.9)
}
// Swing the view round the hero just far enough that the enemy stands beside them on the screen,
// never behind their back. The stick follows the view, so up is always away from you.
function besideMe(dt,reach){
 let want=0
 if(target?.m&&target.enemy&&!target.dead&&veil<.2&&(t<aggro||dist(p,target)<9)){
  ;[want,swingSide]=beside(Math.atan2(target.x-p.x,p.z-target.z)-yaw,dist(p,target),reach,swingSide,target.boss||target.grand)
 }else if(!walled()&&harvest.job?.start){
  // At work, the view comes round to where the hands and the tool can be seen. A finger on it has the last word.
  const j=harvest.job;if(drag?.len)j.own=true
  ;[want,swingSide]=j.own?[swing,swingSide]:aslant(Math.atan2(j.e.x-p.x,p.z-j.e.z)-yaw,j.skill==='fish'||j.skill==='hunt'?.75:1.05,swingSide)
 }else swingSide=0
 if(!drag)swing+=(want-swing)*(1-Math.exp(-dt*3.2))
}
function shrouds(e){
 if(!e.boss||!e.m||e.wait||e.dead)return false
 const u=e.x-p.x,v=e.z-p.z,at=yaw+swing,back=v*Math.cos(at)-u*Math.sin(at),side=Math.abs(u*Math.cos(at)+v*Math.sin(at))
 // Once turning, carry on until it is well clear.
 return veil>.5?back>-.8&&side<3.5:back>.4&&back<cameraDist+3&&side<1.8
}
// Townsfolk and allies who stand between the camera and the hero step out of the picture.
function clearSight(){
 const c=camera.position,u=p.x-c.x,v=p.z-c.z,len=Math.hypot(u,v)
 for(const e of near){
  if(!e.m||e.enemy)continue
  const f=((e.x-c.x)*u+(e.z-c.z)*v)/(len*len),off=Math.abs((e.x-c.x)*v-(e.z-c.z)*u)/len
  e.m.visible=!!e.poi&&e.poi!=='guide'&&(e.poi!=='folk'||!!e.prop)||f<-.1||f>1-.7/len||off>(e.m.visible?.65:.85)
 }
}
function labels(){
 if(held()){for(const e of near)if(e.label)e.label.hidden=true;display('way',false);drawFx();return}
 const placed=[],mark=wayfind(),folded=$('#objective').classList?.contains('badge')
 if(mark)placed.push({x:mark.x,y:mark.y-(mark.edge?0:18),w:16})
 const sorted=near.filter(e=>e.label&&e.m&&!e.wait).sort((a,b)=>a===target?-1:b===target?1:dist(a,p)-dist(b,p))
 for(const e of sorted){
  if(!e.label||!e.m||e.wait)continue
  let d=dist(e,p)
  const talking=e.speechUntil>t
  if(talking?e.label.said!==e.speech:e.label.said){e.label.said=talking?e.speech:'';e.label.querySelector('q')?.remove();if(talking){const q=doc.createElement('q');q.textContent=e.speech;e.label.prepend(q)}}
  if((d>(e.folk?(talking||news.has(e)||e.prop&&!e.paws?26:e.road?15:9):e.secret&&!e.found||e.door!=null&&e.mute?0:e.poi==='dig'&&!p.trail?.won?0:e.statue||e.poi==='dig'?12:e.boss?33:e.skill?e.spent?0:7:e.poi?25:e.wander?10:run?24:16)||e.poi==='find'&&(p.progress[e.i]<3||p.trial)&&d>4.8||!sees(p,e))&&target!==e){e.label.hidden=true;continue}
  let y=e.secret?secretHeight[e.secret.id]||2.2:e.statue?4:e.poi==='dig'?1.6:e.look?propHeight(e):e.folk?e.folk==='child'?1.95:e.prop?e.low??3.2:2.83:locationTypes.includes(e.poi)?4.8:e.boss?4.95:e.poi==='find'?2:e.poi==='cave'?3.85:e.poi==='chest'?1.4:e.skill==='wood'?2.9:e.poi==='supply'||e.poi==='herb'?1.75:e.enemy&&e.kind!=null&&!e.elite?2.03:2.83
  project(e.label,e.x,e.m.position.y+y,e.z,e===target)
  if(e.label.hidden)continue
  const X=(proj.x+1)*innerWidth/2,Y=(1-proj.y)*innerHeight/2
  // Speech is never dropped to tidy the screen. It is held inside the edges instead.
  if(talking){
   const q=e.label.querySelector('q'),w=(q?.offsetWidth||200)/2+8,tall=innerHeight>innerWidth,sy=Math.max(Y,tall?Math.min(300,innerHeight*.36):122)
   // Clear of the quest card, the map and the shortcut buttons.
   const sx=cl(X,(!tall&&sy<200?innerWidth*.29:0)+w,innerWidth-w-(tall?sy<360?68:0:sy<185?132:0))
   if(sx!==X||sy!==Y)e.label.style.transform='translate('+sx+'px,'+sy+'px) translate(-50%,-100%)'
   placed.push({x:sx,y:sy,w});continue
  }
  const len=Math.max(talking?105:45,e.name.length*3.3+18)
  // Room is kept for the quest card. Once it has folded, somebody with news shows their mark there too.
  if((innerHeight>innerWidth&&Y<((news.has(e)||castOf(e,t))&&folded?205:300)&&X-len<innerWidth*.68)||(Y<(castBar.key?118:65)&&target&&Math.abs(X-innerWidth/2)<len+110)||(Y<(talking?190:136)&&X<innerWidth*.29+len)||(Y<125&&X>innerWidth-129-len)||(Y<63&&X>innerWidth-255-len)){e.label.hidden=true;continue}
  if(e!==target&&(Y>innerHeight-150&&(X-len<142||X+len>innerWidth-(innerHeight>innerWidth?142:210))||(Y<60&&X<innerWidth*.28)||(Y<100&&X>innerWidth-120)||placed.some(a=>Math.abs(X-a.x)<a.w+len&&Math.abs(Y-a.y)<23))){e.label.hidden=true;continue}
  placed.push({x:X,y:Y,w:len})
  e.label.classList.toggle('chosen',target===e);e.label.classList.toggle('news',news.has(e))
  if(e.enemy){nameplate(e.label,castOf(e,t));let b=e.label.firstChild.nextSibling;b.style.width=Math.max(1,e.hp/e.max*100)+'%';b.hidden=e.hp===e.max&&target!==e}
 }
 drawFx()
}
function loop(now){
 requestAnimationFrame(loop)
 const elapsed=now-last
 if(elapsed>0&&elapsed<frameGap(opts.saver))return
 const dt=cl(elapsed/1000,0,.12);last=now
 if(!doc.hidden)hear(dt)
 if(taken){yieldHero();return}
 if(!renderer||ui==='title'||screen||doc.hidden)return
 if(frame>4&&budget.sample(elapsed))fitViewport()
 const level=budget.detail(quality)
 t+=dt;frame++;finishClock(calm()?0:t);capeClock(calm()?0:t%628);tickArms(calm()?0:t%628)
 if(ui==='create')animatePreview(dt)
 if(ui==='movie')animateMovie(dt)
 if(ui==='play'){p.played+=dt;stepPlay(dt)}
 if(screen)return
 const outside=!run&&p&&ui!=='create'
 {const c=outside?poolAt.centre(here()):null,behind=c&&Math.abs(p.x-c[0])<7&&p.z<c[1]-1.6&&p.z>c[1]-14;fallVeil.value+=((behind?1:0)-fallVeil.value)*Math.min(1,dt*4)}
 if(outside){
  climate.update(dt,here(),frame>2);{const g=gloomAt(p,here());climate.gloom=frame>2?(climate.gloom||0)+(g-(climate.gloom||0))*(1-Math.exp(-dt*.7)):g}
  for(const e of near){if(e.grand)takeForm(e);if(e.unveiled)e.m?.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.transparent)o.material=outline(o.material,shadowEdge)});else if(e.shade)darken(e.m,e.shade)}
  if(frame%15===0&&t>aggro&&!screen&&!chat&&!death)openNinth()||endNinth()||openSecond()
  p.clock=climate.hour
  applyLight(climate,camera,model.position,stepWorld.lamps,calm())
  showers.update(dt,t,climate,camera,p,level);motes.update(dt,t,climate,camera,model.position,here(),level)
  grass?.update(t,camera,model.position,here(),level,climate.report.wind,[p,...near.filter(e=>e.m&&!e.wait&&!e.dead&&(e.enemy||e.ally||e.folk)&&dist(e,p)<16).slice(0,5)],calm())
  if(ui==='play'){incidental.on=true;incidental.update(dt,{x:p.x,z:p.z,wind:climate.report.wind});festival.update(dt,t,climate.report.wind);critters.update(dt,t,{x:p.x,z:p.z,zone:here(),night:climate.night,rain:climate.report.rain,fight:t<aggro,quick:striding,busy:held(),level,camera})}
 }else{applyLight(null);if(ui==='create')skyMood.fog=.12;grass?.hide();critters?.clear();if(incidental)incidental.on=false;showers.mesh.visible=showers.rings.visible=false;motes.hide()}
 edgeHero(run||!p?0:here(),!!run||ui==='create',run?0:climate.night);treads?.update(scene,t,ui==='play'&&renderer.isWebGLRenderer,calm()||!level)
 if(run)run.tick(t,camera);else stepWorld(t,camera,level)
 if(ui==='play'||ui==='create')spells.update(scene,camera,t,level,near,ui==='play'&&guard>t?model:null)
 else spells.reset()
 scene.userData.paintTick?.(t,run?run.i:ui==='create'?0:here(),level)
 tend(renderer,scene,camera);if(ui==='play')settleDown([worldScene,scene,model,steed],now/1000)
 relief.value=level?1:0
 // Outdoors the sun throws every shadow. Indoors, and on a struggling phone, each figure draws its own.
 const lit=castSun(renderer,scene,camera,ui==='create'||!model?camera.position:model.position,{level,night:outside?climate.night:0,cover:outside?skyMood.cover:0,on:!run&&!!scene.userData.field||!!run?.crawl,indoors:!!run})
 model?.userData.castShadowAt?.(t,lit?99:0)
 if(p)for(const e of near)e.m?.userData.castShadowAt?.(t,level>0&&!lit?dist(e,p):99)
 if(!run)scene.userData.mirror?.(renderer,ui==='create'?0:here())
 if(chat)headshot()
 sit()
 renderer.render(scene,camera);readSpeed(opts.meter,now,elapsed,renderer,level,[1,.875,.765,.665][budget.level])
 if(renderer instanceof SoftwareRenderer&&spells.mesh.visible)spells.software(renderer)
 if(ui==='play')labels()
}
let disposePanel
function clearPanel(){disposePanel?.();disposePanel=null}
function closePanel(){
 if(death||run?.done)return
 clearPanel();display('panel',false);screen='';resetInput();frame=0
 // The hero screen may have sharpened the picture. Go back to what the world can afford.
 if(renderer&&p)fitViewport()
}
function dialog(title,body,esc=false){
 display('toast',false)
 resetInput();screen='dialog';holdFocus();display('panel',true)
 html('#panel','<div class="sheet" style="max-width:660px;height:auto;max-height:100%;padding:20px"><div class="row" style="flex-wrap:nowrap;justify-content:space-between;margin-bottom:14px"><h2>'+title+'</h2>'+(esc?ico('close','close','Close'):'')+'</div><div class="flow" style="overflow:auto">'+body+'</div></div>')
 $('#panel').setAttribute?.('aria-label',title);$('#panel').focus?.({preventScroll:true})
}
function holdFocus(){if($('#panel').hidden)priorFocus=doc.activeElement}
function guide(){
 return '<div class="flow"><h3>Find your way</h3><p>Move with your left thumb. Drag anywhere on the world to turn the camera. Pinch to move it closer or further away. The gold marker and the ring on the map lead to your objective. Tap the quest to open the journal, where every quest shows its reward and has a Follow button. A gold mark over somebody, or beside them on the round map, means they have a quest or news for you. Use Match field companions there to recruit two allies for outdoor hunts.</p><h3>Use the map</h3><p>Tap the round map to see the land around you. Drag it, pinch it, and tap a marker or any open ground to be led there. World map travels between lands.</p><h3>Trade</h3><p>Smiths and traders in every town buy and sell. The market has new stock every day and at every level. Anything you sell can be bought back. Spare gear can also be broken down into supplies, and towns buy supplies you do not need. Lock a piece in your bag and it is never sold or broken.</p><h3>Fight</h3><p>Tap an enemy or the crossed swords to approach and attack. Your basic attack repeats in range. Tap the enemy’s health bar to stop. The blue bar shows when your next automatic attack is ready. Use the smaller buttons as they recharge. The bar under your health is your class’s own resource. Some skills fill it and stronger ones spend it. You have four attack skills by level 10, and the fourth costs nothing. Press one a moment early and it follows by itself. A bright ring means a skill would hit harder right now. New skills also arrive at levels 20 and 35. Talents explains each one. Raise your guard just before a heavy strike to block all of it, or interrupt it. Every attack you can turn aside shows a gold bar over the enemy. From level 20 each class has an interrupt: tap it at any moment before the bar is full. Its button glows while it will work, and it works on any enemy within 16 metres. After an interrupt it recharges. A grey bar cannot be interrupted. The bright end of a bar is the moment to raise your guard. Move out of red circles before a heavy strike. Stay inside a green ring to recover health. Tap the roll button to dodge in the direction you are moving. A well-timed roll slips through any blow.</p><h3>Fight together</h3><p>Companions appear on the left with their health. Tap Order to change how they stand. Focus hits hardest. Gather makes them tougher and easier to heal. Spread protects them when a keeper draws a deep breath to roar. As a healer, tap a name to heal that companion first. As a tank, tap a name to rush over and take the blows for them.</p><h3>Climb the omens</h3><p>At level 60, Challenges offers omens for the Tower, Heroics and Raids on your highest armour tier. Each rank is harder and pays more. Enemy traits change every Monday.</p><h3>Grow stronger</h3><p>Open the bag to compare loot. For a faster campaign, open Menu and change Classic XP to Fast XP. Use the Outfitter on an equipped slot to buy an upgrade. Spend a talent point every two levels. Bounties in the journal pay as you hunt, and every third one earns a cache. Keepers and rare creatures drop relics that change how you fight. At 60, equip four pieces from one tier to unlock the next. Use Appearance to keep an older look or dye your armour. Each keeper you defeat leaves a mount, and the Stable in the Menu holds them all. Riding ends when a fight starts.</p><h3>Save and return</h3><p>Heroes save in this browser on this device. Clearing site data removes them, so use Back up heroes in the Menu now and then. Add Everreach to your Home Screen to play full screen and offline. An interrupted challenge returns you to the field. Use landscape view. On a keyboard use WASD to move, Shift to roll, Q and E to turn, Space to attack, 1 to 7 for skills, F to interact, R to ride and G to wear a better item.</p></div>'
}
// What stands where, for the map of the land.
let wideMap=false,mapAt=null
function openPanel(tab,node){
 if(!p||held())return
 if(death||run?.done||run?.crawl?.phase==='gone')return
 clearPanel()
 const again=screen===tab,scrolls=again?[$('#pane'),...$('#pane').querySelectorAll('.flow,.list')].map(e=>e.scrollTop):[],act=doc.activeElement?.dataset?.act
 display('toast',false);resetInput();screen=tab;holdFocus();display('panel',true);save()
 if(tab==='Gear')learn('bag')
 offer=null
 const points=Math.floor(p.level/2)-p.talents.reduce((a,b)=>a+b,0)
 // Five tabs fit an upright phone. Gear, Talents and Sets share the first, and every other screen belongs to More.
 const heroic=['Gear','Talents','Sets'],home=heroic.includes(tab)?'Gear':['Journal','Map','Trades'].includes(tab)?tab:'Menu',spend=points>0?'<i class="count" aria-label="'+points+' to spend">'+points+'</i>':''
 const tabs=[['Gear','Hero'+(home==='Gear'?'':spend)],['Journal','Journal'],['Map','Map'],['Trades','Skills'],['Menu','More']]
 html('#panel','<section class="sheet"><div id="nav"><div class="tabs">'+tabs.map(({0:a,1:n})=>btn(a,n,a===home?'active':'',a===home?'aria-current="page"':'')).join('')+'</div>'+(home==='Gear'?'<div class="sub">'+heroic.map(a=>btn(a,a+(a==='Talents'?spend:''),a===tab?'active':'',a===tab?'aria-current="true"':'')).join('')+'</div>':'')+ico('close','close','Back to game')+'</div><div id="pane"></div></section>')
 $('#nav .active').scrollIntoView({block:'nearest',inline:'nearest'})
 let pane=$('#pane')
 if(['Gear','Talents','Sets'].includes(tab)){
  if(tab==='Gear'){changes=false;$('#shortcuts .tool i')?.remove()}
  gearPanel(pane,p,tab,()=>{stocked=true;gearChanged()},huntArm,()=>t<aggro)
 }else if(tab==='Journey'){
  pane.innerHTML=challenge();let el=$('#tierChoice');if(el)el.onchange=()=>{selectedTier=+el.value;openPanel('Journey')}
  el=$('#omenChoice');if(el)el.onchange=()=>{omenPicks[selectedMode]=+el.value;text('#omenSay',omenText(+el.value))}
 }else if(tab==='Map'){
  if(!wideMap&&run)disposePanel=mazePanel(pane,run,p,ruins[run.i])
  else if(!wideMap)disposePanel=landPanel({p,pane,run,pins:mapPins,goal:nextTask()[2],focus:mapAt,known:i=>i===here()||p.zones.includes(i),guide:guideTo,
   stop:following(p)?()=>{untrack(p);save();openPanel('Map');uiTick()}:null,travel:i=>{if(p.zones.includes(i)||p.level>=levels[i])teleport(i)},trip:travelTo,world:()=>{selectedMap=here();wideMap=true;openPanel('Map')}})
  else pane.innerHTML=mapHTML(),pane.onclick=e=>{let region=e.target.closest('[data-place]');if(region){selectedMap=+region.dataset.place;openPanel('Map')}}
 }else if(tab==='Journal')pane.innerHTML=journal()
 else if(tab==='Standing')disposePanel=standingPanel({p,pane,i:here(),home:lodging,entities,run,save,close:closePanel,fest:living.fest,busy:t<aggro,
  rest:()=>{heal(st.maxHp);climate.passUntil(climate.hour>6&&climate.hour<19?20:7)},
  lift:(basket,line)=>{living.lift(basket);announce('Lantern keeper',line,4300)}})
 else if(tab==='Market')disposePanel=run?(pane.innerHTML='<p>Leave the encounter to trade.</p>',null):marketPanel({p,pane,i:here(),town:inTown(p,centres[here()]),...node,save,changed:k=>{stocked=true;sound(k==='buy'?'equip':'loot0');save();refreshUI()},wear:item=>{offer=item;wearOffer();display('toast',false)},travel:()=>teleport(here())})
 else if(tab==='Stable')disposePanel=stablePanel({p,pane,save,ride:()=>{closePanel();if(steed)unseat();ride()},pals:()=>{if(!run)pals.watch()}})
 else if(tab==='Bonds')disposePanel=bondsPanel({p,pane,entities,save,run,close:closePanel})
 else if(tab==='Fishing')disposePanel=fishingPanel({p,pane,i:here(),climate,run,save,close:closePanel,caught:f=>{const xp=Math.round(worthOf[f.i]*[4,8,16,60][f.rank]*(1+(stoneOf(p)?.find||0))),up=train(p,'fish',xp);if(up)toil.up('fish',up);byways.chance('fish');return ' · +'+xp+' Fishing XP'}})
 else if(tab==='Requests')disposePanel=requestsPanel({...node,p,pane,i:here(),entities,run,earn,save,close:closePanel})
 else if(tab==='Trades')disposePanel=workshopPanel({p,pane,open:node,run,zone:here(),save,refresh:gearChanged,close:closePanel,go:openPanel,levelUp:(k,n)=>toil.up(k,n),sound,bench:()=>bench(p),
  wear:item=>{offer=item;wearOffer();display('toast',false)},
  forge:(o,name)=>{const item=roll(p,{slot:o.slot,rarity:o.rarity,level:o.level});Object.assign(item,{name,ilvl:o.ilvl,made:true});p.inventory.push(item);return item}})
 else if(tab==='Notes')disposePanel=collectionPanel({p,pane,i:here(),save,won:got=>{sting('chapter');notify(prizeNews(got),5200)}})
 else if(tab==='Settings'){
  pane.innerHTML='<div class="more"><div class="flow">'+perilCard(p)+'<div class="settings">'+setting('sound','Sound',muted?'Off':'On')+setting('quality','Graphics',['Low','Balanced','High'][quality])+(p.level<60?setting('speed','XP pace',p.fast?'Fast · 4×':'Classic · 1×'):'')+optionButtons()+(doc.documentElement.requestFullscreen?setting('full','Full screen',doc.fullscreenElement?'On':'Off'):'')+'</div><div class="mixer">'+[['music','Music'],['ambience','World'],['effects','Effects']].map(([k,n])=>'<label><span>'+n+'</span><input type="range" min="0" max="100" value="'+Math.round(audio.mix[k]*100)+'" data-mix="'+k+'" aria-label="'+n+' volume"></label>').join('')+'</div><p>'+(persist?'This hero saves automatically on this device. Browsers can clear saves they think are unused, so keep a backup.':'Saves are not working in this browser. Back up your heroes before you close it.')+'</p><p>'+(keptText([p])||'')+'</p><div class="row">'+btn('backup','Back up heroes')+'</div><small>Adaptive graphics · '+(budget.fps?budget.fps+' FPS · ':'')+world.width+' × '+world.height+' · '+(renderer instanceof SoftwareRenderer?'Software':'WebGL')+'</small></div></div>'
 }else{
  pane.innerHTML='<div class="more"><div class="flow"><div class="row"><span class="portrait" style="'+myFace()+'"></span><div><h2>'+p.name+'</h2>'+(titleOf(p)?'<small class="gain">'+titleOf(p)+'</small><br>':'')+'<small>Level '+p.level+' · '+specs[p.cls][p.spec]+' '+classes[p.cls]+'</small></div></div><p>'+p.kills+(p.kills===1?' foe':' foes')+' defeated · '+p.completed.length+'/8 shards · '+(p.deeds?p.deeds+(p.deeds===1?' road deed · ':' road deeds · '):'')+(p.met?.length?p.met.length+(p.met.length===1?' person met · ':' people met · '):'')+(p.pets?.length?p.pets.length+' of 8 pets greeted · ':'')+Math.floor(p.played/60)+' minutes played</p><div class="row">'+resumeButton(p,run,btn)+btn('home','Save and exit','btn')+btn('help','How to play')+'</div>'+activityGrid()+tuck('skills','Your attacks and skills','<p>'+kitOf(p).how+'</p>'+'<div class="list">'+skillNames(p).map((n,j)=>'<div class="tile"><span class="menuIcon" style="'+skillArt(p,j)+'"></span><b>'+n+(j===0||j===4?'':'<small>'+priceText(p,j,fight.m)+'</small>')+'</b><small>'+(j?describe(p,j,fight.m):'Strikes your target for as long as you are close enough.')+(unlock[j]>p.level?' Unlocks at level '+unlock[j]+'.':'')+'</small></div>').join('')+'</div>')+'</div></div>'
 }
 $('#panel').setAttribute('aria-label',tab==='Journey'?'Challenges':tab)
 if(again)[pane,...pane.querySelectorAll('.flow,.list')].forEach((e,i)=>e.scrollTop=scrolls[i]||0)
 const seen=()=>$('#nav .active')?.scrollIntoView({block:'nearest',inline:'center'})
 seen();if(doc.fonts?.status==='loading')doc.fonts.ready.then(seen)
 const back=act&&$('#panel [data-act="'+act+'"]');(back||$('#panel')).focus({preventScroll:true})
}
// Something new has opened. One card says what it is, in a quiet moment and never two in a row.
let introAt=0
let retiring=''
let preparing=false
doc.addEventListener('click',e=>{
 if(preparing)return
 if(ui==='play'&&!screen&&p&&fold(e)){sound('close');return}
 let b=e.target.closest('button[data-act]');if(!b||b.disabled)return
 const {0:a,1:n}=b.dataset.act.split('-')
 if(a!=='skill'&&a!=='dodge')sound(({close:'close',Journal:'page',Map:'page',help:'page',next:'page',Gear:'open',Talents:'open',Sets:'open',Journey:'open',Menu:'open'})[a])
 if(a!=='retire')retiring=''
 if(a==='folk'){living.action(n);return}
 switch(a){
  case 'sound':muted=!muted;audio.setMuted(muted);try{localStorage.setItem('er.mute',muted?'1':'0')}catch{};if(ui==='title')home();else openPanel('Settings');break
  case 'quality':quality=(quality+1)%3;try{localStorage.setItem('er.res',quality)}catch{};resize();openPanel('Settings');break
  case 'opt':changeOption(n);applyOptions(doc.documentElement);budget.target=opts.saver?30:60;budget.reset();fitViewport();openPanel('Settings');break
  case 'full':(doc.fullscreenElement?doc.exitFullscreen():doc.documentElement.requestFullscreen()).catch(()=>notify('Full screen is not available here.')).then(()=>{if(screen==='Settings')openPanel('Settings')});break
  case 'backup':backup();break
  case 'restore':restore();break
  case 'retire':{
   const h=heroes[+n];if(!h)break
   if(retiring!==h.id){retiring=h.id;roster();break}
   retiring='';if(!removeHero(store,h.id)){notify('This browser could not delete the hero.');break}
   heroes=heroes.filter(a=>a!==h);home();if(heroes.length)roster();notify(h.name+' deleted');break
  }
  case 'gain':wearOffer();break
  case 'wear':if(run?.crawl&&run.first)wearBoon();else if(run?.result){offer=run.result.item;wearOffer();results()}break
  case 'help':dialog('Field guide',guide(),true);break
  case 'roster':roster();break
  case 'load':case 'continue':case 'new':case 'trial':openRealm(a,n);break
  case 'begin':begin();break
  case 'demo':previewAttack();break
  case 'home':home();break
  case 'next':movieEnd?.();break
  // Tapping the open tab again puts the choices away, so the hero can be seen in full.
  case 'pick':if(preview.choice===n)$('#create').classList.toggle('low',preview.low=!preview.low);else{preview.choice=n;preview.low=false;createUI()}break
  case 'cls':case 'race':case 'she':case 'spec':preview[a]=+n;createUI();break
  case 'close':closePanel();break
  case 'clear':select(null);break
  case 'skill':if(n==='0'&&wordsmith.release())break;press(+n);break
  case 'word':wordsmith.act(n);uiTick();break
  case 'answer':answer(n);break
  case 'spread':askedSkills=t+8;uiTick();break
  case 'ride':ride();break
  case 'dodge':if(!e.detail)dodge();break // Touch and mouse rolled on the way down.
  case 'courier':resumeStory(p);save();closePanel();break
  case 'companions':{
   if(run)break
   p.fieldParty=!p.fieldParty
   living.part()
  for(const e of friends.filter(f=>f.field)){removeUnit(e);entities.splice(entities.indexOf(e),1);friends.splice(friends.indexOf(e),1)}
   fieldParty();updateNear();save();closePanel();announce(p.fieldParty?'Party matched':'Party dismissed',p.fieldParty?friends.filter(e=>e.field).map(e=>e.name+' · '+e.ally).join(' / '):'Exploring alone');break
  }
  case 'follow':followQuest(+n);break
  case 'unfollow':untrack(p);save();openPanel('Journal');uiTick();break
  case 'caches':openCache();break
  case 'cache':if(p.caches){p.caches--;closePanel();loot({slot:n,rarity:Math.random()<.12?3:2});save()}break
  case 'peril':if([0,1,2].includes(+n)){p.peril=+n;if(+n<2)for(const e of entities)if(e.active)e.soft=true;knocks=0;save();openPanel('Settings')}break
  case 'stalk':byways.stalkers.act(n);uiTick();break
  case 'arena':
   if(n==='go')enterArena()
   else if(n==='again'){leaveRun();openPanel('Journey');$('.arenaCard')?.scrollIntoView?.({block:'start'})}
   else if(n==='fan'){arenaOf(p).fan=p.arena.fan?0:1;save();openPanel('Journey')}
   else if(n[0]==='t'&&arenaRank(p)===9){p.arena.title=+n[1];save();openPanel('Journey')}
   else if(n[0]==='b'&&!run){const bet=placeBet(p,+n[1]);if(bet)enterArena(bet)}
   break
  case 'intro':leadTo(n);break
  case 'hunt':{
   if(p.level<opensAt(p,'hunt'))break
   const sure=p.hunt?.sure;if(p.hunt)delete p.hunt.sure
   if(n==='new'&&!p.hunt?.task){newHunt(p);track(p,'hunt')}
   else if(n==='go'){if(p.hunt?.track)untrack(p);else track(p,'hunt')}
   else if(n==='drop'){if(p.hunt?.streak&&!sure){p.hunt.sure=1;notify('That ends your row of '+p.hunt.streak+'. Tap again to give up.',3600);break}dropHunt(p)}
   else if(n[0]==='b'){const w=buyWare(p,n.slice(1));if(!w)break;sound('coin');notify(w.n+(w.id==='swap'?': '+huntLine(p):' is yours.'+(w.id==='cloak'?' Wear it from Skills, under Capes.':w.id==='cache'?' Open it from the journal.':'')),3600)}
   save();const open=!!$('.huntShop')?.open;openPanel('Journey');if(open&&$('.huntShop'))$('.huntShop').open=true;uiTick();break}
  case 'boast':betList=pickBoast(betList,n,selectedMode);openPanel('Journey');break
  case 'proving':closePanel();enterProving();break
  case 'hall':if(n==='go'){closePanel();enterHall();break}{const {0:kind,1:k,2:id}=n.split('_'),want=hallChoices(p,kind).find(o=>String(o.id)===id)?.id??'none';if(hallPut(p,kind,+k,want)){save();sound('equip');closePanel();run?.crawl?.fill?.(kind)}break}
  case 'night':{const q=nightOf(p);if(n==='new'){q.at=0;q.hard=0;save();openPanel('Journey');break}if(n==='dark'&&!canDark(p))break;closePanel();enterNight(n==='dark');break}
  case 'dinner':{const q=pos(coachLand,...coachAt);track(p,'pin',{x:q.x,z:q.z,n:'The black coach',say:'Lady Amaranth’s coach'});save();closePanel();uiTick();break}
  case 'rift':riftAct(n);break
  case 'odd':if(strange.act(n))openPanel('Journal');break
  case 'clue':if(n==='tip')byways.help();else byways.read();break
  case 'speed':p.fast=!p.fast;openPanel('Settings');break
  case 'use':interact();break
  case 'Map':selectedMap=run?.i??here();wideMap=!!run&&!run.crawl?.map;mapAt=null;openPanel('Map');break
  case 'closer':wideMap=false;mapAt=pos(selectedMap);openPanel('Map');break
  case 'ward':{
   const f=allies()[n];if(!f)break
   if(role()==='Tank'){rescue(f);break}
   if(role()!=='Healer'){notify('As a tank or healer, tap a name to protect them.',1800);break}
   ward=ward===f?null:f;if(ward)notify('Your healing goes to '+f.name+' first.',1600);break
  }
  case 'company':opts.away=false;askedParty=t+12;keepOptions();uiTick();break
  case 'order':plan=nextPlan(plan);notify(plan+'. '+plans[plan].say,3200);break
  case 'Journal':openPanel(run||p.trial&&b.id==='objective'&&!p.trackSide?'Journey':'Journal');break
  case 'Journey':if(selectedMode==='Vault'&&!run)selectedMode='Dungeon';openPanel('Journey');break
  case 'upgrade':openPanel('Trades','upgrade:'+n);break
  case 'craft':openPanel('Trades',toil.k);break
  case 'Gear':case 'Talents':case 'Sets':case 'Notes':case 'Trades':case 'Requests':case 'Fishing':case 'Bonds':case 'Standing':case 'Stable':case 'Market':case 'Settings':case 'Menu':openPanel(a);break
  case 'mode':selectedMode=n;betList=betList.filter(k=>pickBoast([],k,n).length);openPanel('Journey');break
  // Opens the page where the goal can be started: the right fight, or the map when it is somewhere else.
  case 'week':{
   const g=weekly(p)?.goals[n];if(!g)break
   if(g.type==='boss'||g.type==='heroic'&&here()!==g.i){selectedMap=g.i;if(g.type==='heroic')selectedMode='Heroic';wideMap=true;openPanel('Map');break}
   selectedMode={floor:'Tower',field:'Battleground',heroic:'Heroic',raid:'Raid'}[g.type];if(g.type==='floor')selectedTier=g.tier
   openPanel('Journey');$('.encounter')?.scrollIntoView?.({block:'start'});break
  }
  case 'travel':if(!run&&(p.zones.includes(selectedMap)||p.level>=levels[selectedMap]))teleport(selectedMap);break
  case 'echo':launch('Raid',false,n);break
  case 'solo':case 'party':launch(selectedMode,a==='solo'||selectedMode==='Tower');break
  case 'unveil':endReveal(n==='1');break
  case 'return':leaveRun();break
  case 'revive':if(run)leaveRun();p.hp=st.maxHp;death=false;teleport(here());break
  case 'climb':case 'replay':{
   if(run.omen){omenPicks[run.mode]=run.omen+(a==='climb'?1:0);selectedTier=p.maxTier}
   let r=run,deep=r.crawl?.rejoin?r.crawl.rejoin():!!r.crawl&&!r.done&&r.crawl.phase!=='wait';
   // A chapter that has just closed still gets its scene before the next run.
   const again=()=>{p.hp=st.maxHp;if(r.night)return enterNight();if(r.arena)return enterArena();if(r.proving)return enterProving();if(r.rift)return enterRift(deep);if(r.deep)return enterUnder(deep?.start||0);launch(r.mode,r.solo,r.route,deep)};leaveRun(!!r.done)
   if(r.done&&r.chapter){const end=movieEnd;movieEnd=()=>{end();again()}}else again()
   break
  }
 }
})
// The stick answers at once: a short push is a full run, and its centre follows a thumb that slides past the rim,
// so turning back never means crossing the whole ring.
function holdStick(e,loose){
 const el=$('#stick');el.style.transform='';const b=el.getBoundingClientRect(),r=b.width*.37,x=b.left+b.width/2,y=b.top+b.height/2
 stickId=e.pointerId;hub={x:loose?e.clientX:x,y:loose?e.clientY:y,r,hx:x,hy:y,sx:e.clientX,sy:e.clientY,moved:0,loose};updateStick(e)
}
function updateStick(e){
 if(!hub)return
 let dx=e.clientX-hub.x,dy=e.clientY-hub.y,d=Math.hypot(dx,dy);const far=hub.r*1.3
 hub.moved=Math.max(hub.moved,Math.hypot(e.clientX-hub.sx,e.clientY-hub.sy))
 if(d>far){hub.x+=dx*(1-far/d);hub.y+=dy*(1-far/d);dx*=far/d;dy*=far/d;d=far}
 const push=stickPush(d/hub.r),k=Math.min(1,hub.r/(d||1))
 stick.x=d?dx/d*push:0;stick.z=d?dy/d*push:0
 $('#stick').style.transform='translate('+(hub.x-hub.hx)+'px,'+(hub.y-hub.hy)+'px)'
 $('#stick i').style.transform='translate('+dx*k+'px,'+dy*k+'px)'
}
// A thumb that lands near the stick, not quite on it, still means to walk.
function nearStick(e){
 if(e.pointerType==='mouse'||stickId!=null||held())return false
 const b=$('#stick').getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2
 return Math.abs(e.clientX-x)<b.width*1.15&&y-e.clientY<b.height*1.35
}
// A second thumb does not always produce a click while the first holds the stick.
$('#dodge').onpointerdown=()=>dodge()
// Holding the attack button shouts the word the hero carries. A tap is still an attack.
$('#combat').onpointerdown=e=>{if(e.target.closest?.('[data-act="skill-0"]')&&p&&wordOn(p)!=null){wordsmith.begin();$('#combat').firstElementChild?.classList.add('charging')}}
for(const k of ['pointerup','pointercancel','pointerleave'])$('#combat').addEventListener(k,()=>{$('#combat').firstElementChild?.classList.remove('charging');wordsmith.lift(k!=='pointerup')})
$('#stick').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);holdStick(e)}
$('#stick').onpointermove=e=>{if(e.pointerId===stickId)updateStick(e)}
$('#view').onpointerdown=e=>{
 e.target.setPointerCapture(e.pointerId)
 // A touch beside an open menu only closes it.
 if(menu.close()){e.preventDefault();return}
 if(e.button===2){menu.show(e.clientX,e.clientY);return}
 if(!touches.size)menu.press(e,()=>{drag=null;if(e.pointerId===stickId)dropStick()});else menu.lift()
 if(nearStick(e)){holdStick(e,true);return}
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 // A second finger on the view zooms. The first keeps its place.
 if(touches.size===2){spread=gap();drag=null;return}
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,len:0}
}
const touches=new Map();let spread=0
const gap=()=>{const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function zoom(k){cameraDist=opts.zoom=cl(cameraDist*k,4.6,11)}
$('#view').addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(cl(e.deltaY,-120,120)*.0013));clearTimeout(zoomTimer);zoomTimer=setTimeout(keepOptions,400)},{passive:false})
let zoomTimer=0
$('#view').onpointermove=e=>{
 if(menu.move(e))return
 if(e.pointerId===stickId){updateStick(e);return}
 if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(touches.size===2){const g=gap();if(spread>20&&g>20)zoom(spread/g);spread=g;return}
 if(!drag||drag.id!==e.pointerId||held())return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.len+=Math.abs(dx)+Math.abs(dy)
 autoTurn=0;const k=cameraSpeed();yaw-=dx*k;tilt=cl(tilt+dy*k*(opts.flip?-.83:.83),-.05,1.1)
 if(looked<90&&(looked+=Math.abs(dx))>=90)learn('look')
}
function point(x,y){
 if(held()){if(!talking())run.crawl.skip();return}
 const e=under(x,y)
 if(e?.enemy)select(e)
 else if(e?.poi){
  menu.spark('act',x,y)
  if(isNode(e))work(e)
  else if(e.pal)goTo(e,e.use,2)
  else if(e.poi==='body')goTo(e,()=>harvest.skin(e),2.6)
  else if(dist(p,e)<4.8)enter(e)
  else if(walled()||t<aggro||e.mute||e.duty||dist(p,e)>45)notify('Move closer to '+e.name+'.')
  else goTo(e,()=>enter(e))
 }
 // A missed tap in the middle of a fight keeps the target.
 else if(!target?.active||dist(p,target)>20)select(null)
}
function pointerEnd(e){
 if(menu.up(e)){if(e.pointerId===stickId)dropStick();touches.delete(e.pointerId);if(drag?.id===e.pointerId)drag=null;return}
 if(e.pointerId===stickId){
  const tap=hub?.loose&&hub.moved<9;dropStick()
  if(tap&&e.type==='pointerup'&&ui==='play'&&!screen)point(e.clientX,e.clientY)
 }
 if(touches.delete(e.pointerId)&&touches.size===1)keepOptions()
 if(drag?.id===e.pointerId){
  if(e.type==='pointerup'&&ui==='play'&&!screen&&drag.len<9)point(e.clientX,e.clientY)
  drag=null
 }
}
doc.addEventListener('pointerup',pointerEnd);doc.addEventListener('pointercancel',pointerEnd)
for(const type of ['pointerdown','pointerup','keydown'])doc.addEventListener(type,()=>{if(!muted)audio.unlock()},{passive:true,capture:true})
audio.muted=muted
doc.addEventListener('click',e=>{
 const gear=e.target.closest('button[data-gear-action]')?.dataset.gearAction.split(':')[0]
 if(gear)sound(({equip:'equip',style:'equip',look:'equip',sell:'coin',clear:'coin',buy:'coin',page:'page',point:'gather'})[gear]||'tap')
},true)
doc.addEventListener('input',e=>{const k=e.target.dataset?.mix;if(k)audio.setMix(k,e.target.value/100)})
doc.addEventListener('change',e=>{if(e.target.dataset?.mix==='effects')sound('loot0')})
doc.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 keyboard=true
 let k=e.key.toLowerCase()
 if(k==='escape'){
  if(menu.close())return
  if(screen)closePanel();else if(ui==='play')openPanel('Menu');else if(ui==='create')home();else if(ui==='movie')movieEnd();return
 }
 if(ui!=='play'||screen)return
 if(k===' '||k.startsWith('arrow'))e.preventDefault()
 if(e.repeat)return
 if(held()){if([' ','f','enter'].includes(k)){e.preventDefault();talking()?advance():run?.crawl?.skip()}return}
 if(k==='q'||k==='e')learn('look')
 keys[k]=true
 if(k===' '||k==='tab'){e.preventDefault();press(0)}
 if(k==='shift'||k==='c')dodge()
 if(k>='1'&&k<='8'&&k.length===1)press(+k)
 if(k==='v')wordsmith.shout()
 if(k==='f')interact()
 if(k==='r')ride()
 if(k==='g'&&offer)wearOffer()
 if(k==='i'||k==='m'||k==='j')openPanel(({i:'Gear',m:'Map',j:'Journal'})[k])
})
doc.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false})
let hidAt=0
doc.addEventListener('visibilitychange',()=>{audio.pause(doc.hidden);if(doc.hidden){resetInput();save();hidAt=Date.now()}else if(p&&hidAt&&ui==='play'&&!run&&!screen&&!death&&!held()&&t>aggro&&longAway({...p,savedAt:hidAt}))welcomeBack(hidAt)})
window.addEventListener('blur',resetInput);window.addEventListener('pagehide',save);window.addEventListener('resize',resize)
world.addEventListener('webglcontextlost',e=>{e.preventDefault();save();notify('Graphics paused. Your hero is saved.',6000)})
world.addEventListener('webglcontextrestored',()=>location.reload())
// Safari does not always give the picture back by itself. Nobody is left in front of a black screen.
const seeAgain=()=>setTimeout(()=>{if(!doc.hidden&&renderer?.getContext?.()?.isContextLost?.()){save();location.reload()}},2500)
world.addEventListener('webglcontextlost',seeAgain);doc.addEventListener('visibilitychange',seeAgain)
$('.embers').innerHTML=Array.from({length:38},(_,i)=>'<i style="left:'+((37*i)%100)+'%;bottom:'+((71*i)%70)+'%;animation-delay:-'+(i*.47)+'s;animation-duration:'+(5+i%6)+'s"></i>').join('')
doc.addEventListener('pointerdown',e=>{keyboard=e.pointerType==='mouse'},true)
doc.addEventListener('contextmenu',e=>{if(e.target.closest('#play,#create'))e.preventDefault()})
window.addEventListener('storage',e=>{if(e.key===storage&&ui==='title'&&!screen)home()})
applyOptions(doc.documentElement)
home();if(saveNote)notify(saveNote,8000)
// From here on an error is the game's own, not half an update. See the script at the end of index.html.
if(globalThis.everreach)globalThis.everreach.started=true
requestAnimationFrame(loop)
// The title comes first, then what the first scene needs. Panel art waits until the hero has found their feet,
// so nobody waits for a map or a dungeon poster before the first step.
const fetchArt=(...names)=>Promise.all(names.map(n=>new Promise(done=>{const i=new Image();i.fetchPriority='low';i.onload=i.onerror=done;i.src=n})))
let artAt=0
async function lateArt(){
 artAt=Infinity
 await fetchArt('items.webp?v=0b3b1c1a8ec6','tools.webp?v=b2e198bdd27c','beasts.webp?v=27d58932e41e','foes-2.webp?v=99b5796c4b1f','map.webp?v=920c56dc03de','encounters.webp?v=6570d4afdaba','chapters.webp?v=b8e5bdc779cb')
 shelve()
}
// Everything used so far is kept for playing without a connection.
async function shelve(){
 try{
  const sw=navigator.serviceWorker;if(!sw)return
  await sw.register('sw.js');const ready=await sw.ready
  ready.active?.postMessage({shelve:[location.href.split(/[?#]/)[0],...['cinzel-latin-600','cinzel-latin-800','inter-latin-400','inter-latin-600','inter-latin-700','lora-latin-400'].map(f=>new URL(f+'-normal.woff2',location.href).href),...new Set(performance.getEntriesByType('resource').map(r=>r.name))]})
 }catch{}
}
const settle=async()=>{
 preloadWorld()
 for(const f of ['600 16px Cinzel','700 16px Cinzel','600 16px Inter','700 16px Inter','16px Lora'])doc.fonts.load(f).catch(()=>{})
 await fetchArt('faces.webp?v=e8174a21371f','abilities.webp?v=9629e866f12f','rim.webp?v=5709abfbdcd5','ancestry.webp?v=41f8b9e27799','navy.webp?v=5821cbcd2be9')
 // A newcomer's next tap is New hero, so the first hero they will see gets dressed behind the title.
 if(!heroes.length&&ui==='title')try{const q={cls:0,race:0,she:0,spec:0,level:1};dressed({...q,gear:initGear(q).gear})}catch{}
 shelve()
 // Somebody may stop at the title for a while, or go straight in.
 artAt=performance.now()+45000
 setInterval(()=>{if(artAt!==Infinity&&(ui==='play'&&frame>240||performance.now()>artAt))lateArt()},2000)
}
if(doc.readyState==='complete')settle();else window.addEventListener('load',settle)
holdZoom(document,window)
