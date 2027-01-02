import {track,untrack,following,pinned} from './trail.js'
import {huntLevel,huntKill,newHunt,dropHunt,buyWare,isQuarry,huntLine,pointsFor,huntGold,elderUnit,huntCard} from './hunts.js'
import {note as noteLocal,noteKill,settle as settleBook,bookLuck,bookCape,claim as claimPrizes,pages as bookPages} from './taskbooks.js'
import {Pals,takePal,palName,findYoung} from './pal.js'
import {due as longAway,cardHTML as welcomeHTML} from './welcome.js'
import {afterCellar,courierStep,usable,nextLesson,direction,resumeStory,resumeButton} from './opening.js'
import {standing,standingPanel,townGoal,townUse,credit,townPrice,jobPay} from './standing.js'
import {jobs as townJobs} from './townjobs.js'
import {landPanel,mazePanel} from './atlas.js'
import {marketPanel,inTown} from './market.js'
import {discoveryNote,lootNote} from './inscriptions.js'
import {introduce,bondsPanel,assist,bondGoal,bondUse} from './pacts.js'
import {hallMenu,hallRun} from './echoes.js'
import {forage} from './forage.js'
import {activityGrid,pic} from './panelart.js'
import {catalog,collectionPanel,encounter,titleOf} from './collections.js'
import {bank,canCast,fishingGoal,fishingPanel} from './fishing.js'
import {choice as settled,errand,requestsPanel,requestUse,requestPay} from './requests.js'
import {requests} from './requesttext.js'
import {stories} from './bondtext.js'
import {moves as bondMoves} from './bondmoves.js'
import {tradeGoal,dose,ration,recipes,plots} from './trades.js'
import {gearOf,showCape} from './wardrobe.js'
import {add as addGoods,have,owned,skin,eat,train,upgrade,base as worthOf,goods as grown,craft,mastered,capeName,capePerk,ids as skillIds,skills as craftSkills,gates as skillGates} from './skills.js'
import {raiseNodes,nodeModel,Harvest,groves,isNode} from './harvest.js'
import {Choices} from './choose.js'
import {workshopPanel} from './workshop.js'
import {bench} from './bench.js'
import {capeClock} from './skillcape.js'
import {Toil} from './toil.js'
import {FrameBudget,frameGap,stickPush} from './performance.js'
import {loadHeroes,writeHero,removeHero,keepSpare,backupText,restoreText,storage} from './saves.js'
import {addThreat,coverFor,jobs,chooseFoe,downFor,nextPlan,plans,rescueEvery,heroThreat,mostHurt,outfit,raise as rise,strike as strikeAlly,taunt} from './party.js'
import {coffer} from './haunts.js'
import {opts,loadOptions,keepOptions,applyOptions,changeOption,optionButtons,calm,cameraSpeed} from './settings.js'
import {readSpeed} from './meter.js'
import {downfall,learn,learned,skipLessons,route,bearing} from './coach.js'
import {preloadWorld,dressScene,enableSoftwareArt} from './paint.js'
import {attachShadow} from './shadows.js'
import {pose} from './motion.js'
import {feel,materialOf} from './feel.js'
import {swingLength,heldFor,swingPhase,hold,wound,reaction,flashAt,Tremor,watchImpacts} from './impact.js'
import {finishClock} from './finish.js'
import {SpellBatch} from './spells.js'
import {compass} from './interface.js'
import {contract,contractEvent} from './contracts.js'
import {buildCellar,entry} from './cellar.js'
import {setDial} from './sunvale.js'
import {vale,valeTask,pack,clueSpots,clues,steps as valeSteps,arrival,drain,talan,odile,townsfolk,descend} from './vale.js'
import {showFace,talk,talking,endTalk,answer,advance,remark,hush} from './talk.js'
import {landmark} from './landmarks.js'
import {keeperFight} from './keeperfights.js'
import {beastFight,lingering,lull,wallShare} from './beastmoves.js'
import {wonders,wonderAt,wonderSpot} from './wonders.js'
import {buildDelve} from './delve.js'
import {Tale,tales,chapterState,chapterSteps,remembered} from './story.js'
import {ninth,ninthName,ninthStory,ninthEnd,ninthOpen,ninthDone,ninthAt,gloomAt,smallTalk,answerOf} from './ninth.js'
import {encores,againBook,againOpen,againDone,againEnd,againLeads} from './encores.js'
import {darken} from './shade.js'
import {storyProp,faceProp,propHeight} from './storyprops.js'
import {SoftwareRenderer} from './software.js'
import {lend,plinth,likeness} from './studio.js'
import {makeMount,sit as astride,dismount,pace,chosen as myMount,mounts,stable,whistle} from './mounts.js'
import {grantTint,tints,weeklyTint} from './tints.js'
import {stablePanel} from './stable.js'
import {stir} from './stirring.js'
import {unveil} from './reveal.js'
import {picture,hydrate} from './itemart.js'
import {paintGround,ringMark} from './decals.js'
import {drawArms,tickArms} from './arms.js'
import {deed as deedDone,grow as growArms,marks as deedMarks} from './deeds.js'
import {Words,words as wordBook,carried as wordOn,known as wordParts,learnWord,spoken as wordSaid} from './words.js'
import {arenaCard,arenaRun,watchRun,nextBout,arenaWon,arenaLost,placeBet,settleBet,arenaOf,rankOf as arenaRank,ranks as arenaRanks,rankName,Stands,Fan,pipModel,arenaLevel} from './ladder.js'
import {holdZoom} from './zoom.js'
import * as T from './three.js'
import {settleDown,tend,warm} from './sculpt.js'
import {Quiet,partyOpen,needy,tucked} from './quiet.js'
import {castSun,gradeColour,casts} from './sun.js'
import {skyMood,relief,edgeHero,outline,shadowEdge} from './light.js'
import {Treads,complete} from './treads.js'
import {Grass,keepClear} from './grass.js'
import {fold as tuck,unfold} from './folds.js'
import {opensAt,settleGates,nextIntro,shown as wasShown,introHTML,introName} from './opens.js'
import {asked as askedBackup,kept as markKept,keptText,shouldAsk,atRisk} from './keepsafe.js'
import {centres,allowed,zoneAt,poolAt,height,buildWorld,clearance,heroView,block,paved} from './world.js'
import {makeHero,makeBeast} from './models.js'
import {sculpted,townsperson,adventurer,bodyFor,armsFor,longShadow,callShadow} from './figures.js'
import {lighten} from './thrift.js'
// Someone who is not the player: a townsperson if they have a trade, otherwise an adventurer.
const someone=q=>{const m=makeHero(q);return q.trade?townsperson(m,q):adventurer(m,q)}
const dressed=q=>sculpted(makeHero(q),bodyFor(q),{race:q.race,arms:armsFor(q),who:q})
import {beside,aslant,astray,turnTo} from './sight.js'
import {fleshed,prime,summon,faceOf} from './beasts.js'
import {tradeOf} from './villagers.js'
import {legendName,openTier,classes,races,specs,orders,slots,look,stats,give,roll,initGear,gearPanel,price,mantle,temper,adopt,leanSwap,leanText,leanPowers} from './gear.js'
import {bounties,bountyText,bountyEvent,bountyShare,bountyLevel,dungeonShare,herbName,affixes} from './bounties.js'
import {wearRelics} from './relicwear.js'
import {ladders,bestOmen,clearOmen,omenScale,omenText,omenTraits,openOmen} from './omens.js'
import {weekly,weekText,weekEvent,bossTwist,floorTwist,daysLeft,weekMarks,weekBonus,weekGold} from './weekly.js'
import {gearPowers,relicDrop,keeperTable,omenTable,omenRelic,strayRelic,trophy,relics,markGain,seekSun,sunMissed,sunText} from './rewards.js'
import {troves,nextPiece,roadPiece,luckyPiece,regional,ofMode} from './troves.js'
import {arsenal,roadArm,luckyArm,landArm,armOfMode,armName,hasArm} from './families.js'
import {Fight,upgradeTalents,gainsAt,kitOf,skillArt,describe,priceText} from './kit.js'
import {land,levels,beasts,kinds,seconds,secondKinds,chapter,finds,ruins,story,closing,courier,rare,keepers,roles,classesInfo,unlock,skillNames,foeHp,keepProgress,need,xpKill,finding,powers,rarityColor,icon,portrait,arenaModes} from './lore.js'
import {openCourt,within} from './courts.js'
import {climb,floors} from './spire.js'
import {muster} from './strife.js'
import {waves,courtWave,muster as gather} from './raid.js'
import {gems} from './halls.js'
import {audio,castSound} from './audio.js'
import {Soundscape} from './soundscape.js'
import {Critters} from './critters.js'
import {Festival} from './festival.js'
import {Motes} from './motes.js'
import {veil as fallVeil} from './water.js'
import {sights,sightID,closePage,noticed,everything} from './fieldnotes.js'
import {Incidental} from './incidental.js'
import {spots,cave,throne,warden,way,heading} from './places.js'
import {placesOf,setPlaces,LivingWorld} from './townsfolk.js'
import {Byways} from './byways.js'
import {Strange} from './strange.js'
import {riftOf,turnRift,riftSpot,riftCard,offers,finishRift,takeStone,stones,stoneOf as stoneNamed,setStone,holder,riftLimit,insides,insideOf} from './rifts.js'
import {riftland,rent} from './riftland.js'
import {ways as waysDown,wayOf,underLevel,underOf,findWay,runs as liftRuns,prize as bedPrize,carryOut,blind,settleUnder,underCard} from './undermere.js'
import {underland,liftModel} from './underland.js'
import {manor,coach} from './manor.js'
import {trials,provingRun,provingCard,provingWon,provingOf,provingLevel,evenGear,provenItem,provenId,clockText} from './proving.js'
import {trophyHall,hallCard,hallLevel,choices as hallChoices,put as hallPut,placed as hallPlaced} from './trophyhall.js'
import {dinnerLevel,dinnerDye,coachAt,coachLand,invited,dined,wayToCoach,finish as settleDinner,endings as dinnerEnds} from './masks.js'
import {doorsOf,doors as talkers} from './talkdoors.js'
import {carried as strangeThing,oddStats,oddities,begun,potionShare,edible,firstBlow,echoShare,echoAfter,burnShare,burnReach,pageEvery,pageCost,purseShare} from './oddities.js'
import {blessed,stonePace,stoneGold,stoneRage,stoneFind,stoneThorn,stoneSave,stoneOf} from './stones.js'
import {lay as layBets,pick as pickBoast,alive as betAlive,breakBet,clock as betClock,betText,settle as settleBets,forfeit as loseBets,shirted,boastTile,boastLevel} from './boasts.js'
import {nightCard,nightRun,nightWon,nightFall,NightSky,nightLevel,nightOf,canDark} from './longnight.js'
import {pedestal,secretHeight} from './secretprops.js'
import {fell as fellHere} from './memory.js'
import {perilOf,peril,perilCard,grimWin,grimNeed} from './peril.js'
import {townGap,townPlaces} from './towns.js'
import {Climate,Showers,applyLight,weatherName} from './weather.js'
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
const toil=new Toil({get p(){return p},get t(){return t},get el(){return $('#craft')},float:(...a)=>floatAt(p,...a),announce,sound,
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
  if(!e.zone||e.pattern===2||e.unbreakable||e.wait)return false
  remove(e.safe);e.safe=null;remove(e.zone);e.zone=null
  if(e.m)e.m.userData.dance=null
  e.bigAt=t+7;e.afraid=Math.max(e.afraid,t+1.6);if(!e.minor)bounty({type:'break'})
  witness('break',e);floatAt(e,'Broken','#ffe9a0',e.boss?4.6:2.6);sound('burst');return true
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
 attack(p,foe,wide&&k!==1?2:1,()=>fight.land(c,foe),s.leap?14:s.reach||0)
 p.move=undefined
 // A blow given up for a roll costs nothing.
 const mine=impacts.at(-1)
 if(mine?.source===p)mine.undo=()=>{undo();castLock=0;dash=null;if(s.summon)for(const f of friends.filter(f=>f.leaves))dismiss(f)}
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
 lull();effects=[];entities=[];near=[];friends=[];markers=[];target=null;looting=null;approach=false;queued=0;html('#labels','');html('#notice','');text('#telegraph','');text('#shieldTime','');display('target',false);display('use',false)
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
function validSpot(o){
 if(allowed(o.x,o.z))return o
 for(let r=1;r<=9;r++)for(let a=0;a<6.28;a+=.66)if(allowed(o.x+r*Math.cos(a),o.z+r*Math.sin(a)))return{x:o.x+r*Math.cos(a),z:o.z+r*Math.sin(a)}
 return o
}
const locationTypes=['camp','scout','rescue','vault']
const shrineNames=['Hollow Forge','Small Hours','Altar of Snow','The Dark Lens','The Salt Tomb','The Last Nest','The Ember Gate','The Dawn Mirror']
// A town belongs to its people. A beast's spot moves outward until it is clear of every house and doorstep.
function beyondTown(i,x,z,gap){
 const l=Math.hypot(x,z)
 for(let r=l;r<l+26;r+=1.5){const u=x/l*r,v=z/l*r;if(townGap(i,u,v)>=gap&&allowed(pos(i,u,v).x,pos(i,u,v).z))return pos(i,u,v)}
 return pos(i,x,z)
}
// Pack sizes from the nearest to the furthest. The first beasts of a land hunt in threes.
const packs=[3,3,4,4,4,5]
// The leader is tougher than its kin. The last of a pack is the one that shoots, heals or shields.
const ranks=(i,k,size)=>k?{factor:.7,force:.6,share:.75,...k===size-1?{kind:secondKinds[i],name:seconds[i]}:null}:{leader:true,factor:1.35,force:1,share:1.5}
function population(i){
 const lvl=levels[i],end=levels[i+1]-1,home=i===0,v=home?vale(p):null,saved=home&&p.progress[0]>=8
 ;locationTypes.forEach((poi,j)=>unit({...validSpot(pos(i,...spots[i][poi])),i,poi,name:['Road camp','Lookout','Lost traveller',shrineNames[i]][j]}))
 if(!p.far?.includes(i))unit({...wonderSpot(i,centres[i]),i,poi:'wonder',name:wonders[i].name,verb:wonders[i].verb.split(' ')[0]+' ',prompt:wonders[i].verb,use:()=>findWonder(i)})
 unit({...pos(i),i,poi:'guide',name:courier[i],cls:(i+1)%9,race:home?1:(i+2)%9})
 unit({...pos(i,...cave(i)),i,poi:'cave',name:ruins[i]})
 if(!p.found.includes(i))unit({...validSpot(pos(i,...spots[i].chest)),i,poi:'chest',name:'Lost coffer'})
 ;(home?clueSpots:[[-9,12],[10,8],[-22,-20]]).forEach(([x,z],j)=>{if(!tales[i]&&!p.picked.includes(i*3+j))unit({...validSpot(pos(i,x,z)),i,j,poi:'find',name:home?clues[j][0]:finds[i],verb:home?'Examine ':undefined})})
 if(home)valePeople()
 // Three stand alone in the fields. The rest hunt in packs: a leader, its kin and one of the land's second creature.
 for(let j=0;j<3+packs.length;j++){
  // Sunvale's pack keeps to the fields once the gate is clear.
  const size=packs[j-3]||0,rank=size?4+(j-3)*4:j
  let a=rank*2.4,r=home?Math.max(37,30+rank*1.75):size?Math.max(33,19+rank*2.13):19+rank*2.13
  if(home&&Math.hypot(r*Math.sin(a)-4,r*Math.cos(a)-46)<19)a+=.75
  if(j<3&&!home){a=[1.75,5.05,5.95][j];r=36}
  let place=validSpot(j<3&&home&&!saved?pos(i,...pack[j]):beyondTown(i,r*Math.sin(a),r*Math.cos(a),size?8:6))
  const foe={i,enemy:true,level:lvl+Math.floor((end-lvl)*rank/25),kind:kinds[i],name:beasts[i],pack:j<3}
  if(!size){unit({...place,...foe});continue}
  for(let k=0;k<size;k++){
   const w=a+k*6.28/(size-1),at=k?validSpot({x:place.x+2.7*Math.sin(w),z:place.z+2.7*Math.cos(w)}):place
   unit({...at,...foe,...ranks(i,k,size),mates:i+'/'+j})
  }
 }
 unit({...validSpot(pos(i,...spots[i].rare)),i,enemy:true,kind:4,level:lvl+3,name:rare[i],rare:true,factor:2.3,force:1.35})
 unit({...validSpot(pos(i,...warden(i))),i,enemy:true,kind:3,level:lvl+3,name:'Shard Warden',elite:true,factor:3,force:1.5})
 // Cairnmaw is still under the oak until the first cellar run drives it out.
 if(!home||saved||p.trial||p.level===60)unit({...pos(i,...throne(i)),i,enemy:true,kind:home?0:4,level:p.level===60?60:end,name:keepers[i],boss:true,factor:p.level===60?11+i*1.85:6.5,force:p.level===60?1.5+i*.16:1.86,affix:bossTwist(p,i)})
 for(let j=0;j<4;j++)unit({...validSpot(pos(i,[6,-12,-26,24][j],[10,0,22,-22][j])),i,wander:true,name:['Lio','Maren','Brannoc','Quill','Edda','Ulric','Ivo','Nyra','Renn','Talvi','Cedra','Wren'][(i*4+j)%12],cls:(i*4+j+2)%9,race:(i+j*3)%9})
}
// Odile's place at the post house.
const desk=[4.8,-6.2]
function valePeople(){
 const v=vale(p),add=(poi,who,x,z,o={})=>{if(!entities.some(e=>e.who===who))unit({...validSpot(pos(0,x,z)),i:0,poi,who,...o})}
 if(v.writer){
  add('drain','drain',drain.x-centres[0][0],drain.z-centres[0][1],{name:'The old drain'})
  add('folk','odile',...desk,{name:'Odile',cls:6,race:1})
  const e=entities.find(e=>e.i===0&&e.poi==='rescue');if(e){e.name='Odile’s wagon';e.empty=true;removeUnit(e)}
 }
 if(v.pell)add('folk','pell',-4.6,-4.8,{name:'Pell',cls:2,race:4})
}
// Lady Amaranth's coach stands outside Dawnspire until the evening has been had.
// --- Undermere ---
// Inside somewhere with no trees, seams or water of its own. Undermere has all but the trees.
const walled=()=>!!run&&!run.deep
// Everything found down there comes in twos, and now and then something blind is on the line.
function deepFind(r,j){
 if(r.n){addGoods(p,craftSkills[j.skill].kind,j.g,r.n);const f=j.skill==='fish'&&blind(p);if(f){announce(f.n,(f.fresh?f.say+' ':'')+(f.grams/1000).toFixed(1)+' kg'+(f.best&&!f.fresh?' · Your heaviest':''),5200);sting('discover');underDone();save()}}
 toil.gain(j.skill,r.n?{...r,n:r.n*2}:r,{g:j.g});stocked=true;if(r.up||r.heart)save()
}
const underDone=()=>{const won=settleUnder(p);if(won)gifts.push(['You know all of Undermere',won.gold.toLocaleString('en')+' gold · You earned the '+won.tint+' dye'])}
// The lift up here stands on clear ground beside the dungeon.
const liftAt={}
function liftPlace(i){
 if(liftAt[i])return {...liftAt[i]}
 const c=pos(i,...cave(i))
 for(const r of [8,10,12,14,17])for(let k=0;k<16;k++){const a=k*Math.PI/8,x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;if(paved(x,z)<.2&&[0,1,2,3,4,5,6,7].every(q=>allowed(x+Math.sin(q*Math.PI/4)*2.6,z+Math.cos(q*Math.PI/4)*2.6))&&allowed(x,z)&&!entities.some(e=>e.i===i&&e.poi&&!e.lift&&Math.hypot(e.baseX-x,e.baseZ-z)<4.5)){liftAt[i]={x,z};return {x,z}}}
 return c
}
function raiseLift(i){if(!p.under?.ways.includes(i))return;unit({...liftPlace(i),i,poi:'lift',lift:true,name:'The lift to Undermere',prompt:'Ride down to Undermere',far:80,build:()=>{const m=liftModel(3.2);m.rotation.y=i;return m},use:()=>t<aggro?notify('Finish the fight first.'):enterUnder(wayOf(i))})}
function enterUnder(start=0){
 if(run)return
 const i=waysDown[start].i
 closePanel();save();clearUnits();unseat();remove(model);model=null
 run={home:{x:p.x,z:p.z,angle:p.angle},i,mode:'Undermere',deep:true,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 scene=new T.Scene()
 arriveAt(underland(scene,{__proto__:lent(),start,level:p.level,lands:waysDown.map(w=>land[w.i]),prize:()=>bedPrize(p),runs:k=>liftRuns(p,waysDown[k].i),work,
  woke:()=>{underOf(p).woke++;aggro=Math.max(aggro,t+2);save()},
  carry:id=>{const got=carryOut(p,id);if(!got)return;if(got.marks)addMarks(got.marks);underDone();save();sting('victory');announce('You got away with it',got.text,4600)},
  lift:k=>{const i=waysDown[k].i,fresh=findWay(p,i);underDone();Object.assign(run.home,liftPlace(i));leaveRun();checkZone();announce(fresh?'A lift to '+land[i]:land[i],fresh?'It runs both ways now':'The air smells of weather',3200);save()}}))
}
// Found in the floor of a hidden room. The dungeon is left behind, and its way down stays open.
function goDown(i){
 const fresh=findWay(p,i);leaveRun(false);Object.assign(p,liftPlace(i));enterUnder(wayOf(i));underDone();save()
 if(fresh)sting('discover')
}
// A night rift, where the world has one. rifts.js says when.
const riftPlace=i=>riftSpot(i,centres[i],allowed,paved)||pos(i,24,26)
function tear(){const i=p.rift.at;unit({...riftPlace(i),i,poi:'rift',rift:true,name:'A night rift',prompt:'Look into the rift',far:95,build:()=>rent('#b48cff',1.05),use:askRift})}
function riftWatch(){
 const was=turnRift(p,climate.hour,here());if(!was)return
 if(was==='close'){const e=entities.find(e=>e.rift);if(e){entities.splice(entities.indexOf(e),1);removeUnit(e);updateNear()}untrackRift();save();return}
 tear();updateNear();save();const at=riftPlace(p.rift.at),c=centres[p.rift.at]
 gifts.push(['The air tears open','A night rift, '+heading(at.x-c[0],at.z-c[1])+' of the town in '+land[p.rift.at]+'. It closes at dawn. Your map shows it.'])
}
const untrackRift=()=>{if(pinned(p)?.rift)untrack(p)}
function askRift(){
 const e=entities.find(e=>e.rift);if(!e)return
 if(t<aggro)return notify('Finish the fight first.')
 const k=insideOf(e.i),last=riftOf(p).won.length>=stones.length
 speak(e,{name:'A night rift',lines:['Through the tear you can see '+land[e.i]+', and something is wrong with it. '+insides[k].say,'Five islands, and something at the far end that holds the tear open. '+(last?'You have every stone, so it pays double in gold.':'Close it and you keep a stone with a small power in it.')],choices:[['Step through',()=>byways.g.later(()=>enterRift(),120)],['Not tonight',()=>{}]]})
}
function enterRift(deep){
 const i=run?.i??riftOf(p).at;if(i==null||run)return
 closePanel();save();clearUnits();unseat();remove(model);model=null
 run={home:{x:p.x,z:p.z,angle:p.angle},i,mode:'Night rift',rift:true,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 scene=new T.Scene();const chests=p.hoards??=[]
 arriveAt(riftland(scene,{__proto__:lent(),i,land:land[i],hue:gems[i],start:deep?.isle||0,level:p.level,beast:{kind:kinds[i],name:beasts[i]},second:{kind:secondKinds[i],name:seconds[i]},keeper:keepers[i],me:{cls:p.cls,race:p.race,she:p.she,name:p.name+', the other way up'},
  hoard:()=>{const n=4*p.level;p.gold+=n;for(const k of ['ore','herbs','hides'])addGoods(p,k,i,5);announce('A chest nobody came back for',n+' gold · Five each of the ore, herbs and hides of '+land[i],3600);save()}}))
}
function riftVictory(){
 run.done=true;const pay=finishRift(p),pick=offers(p);p.hp=st.maxHp;if(pay.marks)addMarks(pay.marks);save();sting('victory')
 const got='<div class="tile prize"><b>'+pay.gold.toLocaleString('en')+' gold'+(pay.marks?' · 1 order mark':'')+'</b><p>The rift in '+land[run.i]+' is closed. Another opens tomorrow at dusk.</p></div>'
 dialog('The tear closes',got+(pick.length?'<p>Three stones are left where it was. You have time to take one.</p><div class="list stones">'+pick.map(s=>btn('rift-take_'+s.id,stoneHTML(s),'tile')).join('')+'</div>':'<p>You already have all twelve stones, so you were paid double.</p><div class="row">'+btn('return','Return to the world','btn')+'</div>'))
}
const stoneHTML=(s,more='')=>'<b><i class="stone" style="--tone:'+s.c+'"></i>'+s.n+'</b><small>'+s.t+more+'</small>'
function stoneDialog(slot){
 const item=p.gear[slot];if(!item||!riftOf(p).won.length)return
 dialog('Rift stone','<p>Choose a stone for '+item.name+'. A stone sits in one piece at a time, and the first '+['no','one','two','three'][riftLimit]+' you wear count.</p><div class="list stones">'+p.rift.won.map(id=>{const s=stoneNamed(id),at=holder(p,id);return btn('rift-set_'+slot+'_'+id,stoneHTML(s,at===item?' In this piece now.':at?' Now in '+at.name+'.':''),'tile'+(at===item?' active':''))}).join('')+'</div><div class="row">'+(item.rift?btn('rift-set_'+slot+'_none','Take the stone out'):'')+btn('close','Keep it as it is')+'</div>')
}
function riftAct(n){
 const {0:what,1:a,2:b}=n.split('_')
 if(what==='guide'){const i=riftOf(p).at;if(i!=null){track(p,'pin',{...riftPlace(i),n:'A night rift',say:'Open until dawn',rift:true});save();closePanel();uiTick()}}
 if(what==='stone')stoneDialog(a)
 if(what==='take'&&run?.rift&&run.done&&!run.took&&takeStone(p,a)){run.took=a;save();sound('mastery');const s=stoneNamed(a);dialog(s.n,'<div class="tile prize">'+stoneHTML(s)+'</div><p>Put it in any piece you wear: open Gear, tap the piece and choose Rift stone.</p><div class="row">'+btn('return','Return to the world','btn')+'</div>')}
 if(what==='set'&&setStone(p,p.gear[a],b==='none'?null:b)){restat();save();sound('equip');openPanel('Gear')}
}
function coachWaits(){if(!dined(p))unit({...validSpot(pos(coachLand,...coachAt)),i:coachLand,poi:'coach',coach:true,name:'A black coach',prompt:'Look inside the coach',far:70,turned:Math.atan2(-coachAt[0],-coachAt[1])+1.57,build:coach,use:boardCoach})}
function boardCoach(){
 const e=entities.find(e=>e.coach)
 if(!invited(p))return speak(e||p,{name:'The coachman',lines:['“Lady Amaranth is giving a dinner, and you aren’t on the list. Yet.”','Come back at level '+dinnerLevel+'.'],choices:[['Another time',()=>{}]]})
 if(t<aggro)return notify('Finish the fight first.')
 speak(e||p,{name:'The coachman',lines:p.dinner?.met?['“They’re still on the soup,” says the coachman. “You haven’t missed anything except soup.”']:['“Lady Amaranth’s compliments,” says the coachman. “Six guests, all in masks, and one of them came to hurt somebody. She’d like you to work out which.”','No fighting. You can leave and come back. It only ends once.'],choices:[['Step into the coach',()=>byways.g.later(enterDinner,120)],['Not tonight',()=>{}]]})
}
function dinnerCard(){
 if(dined(p)){const e=dinnerEnds[p.dinner.end];return '<div class="tile trail" style="--tone:#c9a2ff"><b>The masked dinner · '+e.n+'</b><p>'+e.after+'</p></div>'}
 return invited(p)?'<div class="tile trail" style="--tone:#c9a2ff"><b>An invitation</b><p>“Dinner, in masks. One of my guests is not a guest. Do come.” It is signed Lady Amaranth. '+wayToCoach()+'</p>'+btn('dinner-way','Lead me there','edge')+'</div>':''
}
function populate(){
 clearUnits();lightWonders();living.renew();for(let i=0;i<8;i++){population(i);living.populate(i);byways.populate(i);wordsmith.populate(i);strange.populate(i);if(i===riftOf(p).at)tear();raiseLift(i);if(i===coachLand)coachWaits()
  if(!i)smallShadow();raiseNodes(p,i,unit,(i,x,z)=>validSpot(pos(i,x,z)),(e,o)=>harvest.begin(e,o))}
 living.roam()
 if(p.level===60)for(const e of entities)if(e.boss&&e.i+1>p.maxTier)e.locked=true
 placeBounties();tale.place(here());fieldParty();companion();updateNear();camY=ground(p.x,p.z);closingIn=0;pullIn=1
}
function fieldParty(){
 if(run||!p.fieldParty)return
 const others=['Tank','Healer','Damage'].filter(r=>r!==role())
 others.forEach((job,k)=>unit({...validSpot({x:p.x+(k?2:-2),z:p.z+1}),i:here(),ally:job,field:true,name:k?'Eira':'Caspian',cls:job==='Tank'?0:job==='Healer'?6:2,race:k?1:3}))
}
function companion(){
 if(p.cls===2&&p.spec===0||p.cls===5&&p.spec===0)unit({x:p.x-1.5,z:p.z+1,i:run?.i??here(),kind:p.cls===2?0:3,ally:'Pet',name:p.cls===2?'Bramble':'Wisp',pet:true})
}
function objectModel(e){
 if(locationTypes.includes(e.poi))return landmark(e.poi,e.i,e.empty)
 if(isNode(e))return nodeModel(e)
 if(e.poi==='herb')return forage(e.kindTrade,e.i)
 const m=new T.Group(),part=(geo,c,x,y,z,glow=false)=>{let o=new T.Mesh(geo,glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.6}));o.position.set(x,y,z);m.add(o);return o}
 if(e.poi==='cave'){
  part(new T.OctahedronGeometry(.26),0x8cffff,0,2.5,1,true).scale.y=1.7
 }else if(e.poi==='chest'){
  part(new T.BoxGeometry(1.65,.83,1),0x682e15,0,.48,0)
  for(const x of [-.64,0,.64])part(new T.BoxGeometry(.15,.95,1.09),0xffb845,x,.48,0)
  part(new T.BoxGeometry(1.69,.12,1.1),0xffda77,0,.61,0)
  coffer(m)
 }else{
  const g=part(new T.OctahedronGeometry(.24),e.poi==='herb'?0x3fd67a:0xffb52e,0,1,0);g.scale.y=1.8;Object.assign(g.material,{roughness:.2,flatShading:true});g.material.emissive.set(e.poi==='herb'?0x0c6a34:0x8a4a00)
  let r=ring(0xffe897,.38);r.position.y=1;r.rotation.x=.4;m.add(r)
 }return m
}
// At half health the Long Shadow lets go of the hero's shape. It waits for its true form to be downloaded,
// keeps it while the fight lasts, and wears the hero again if it wins or the hero walks away.
function takeForm(e){
 const back=e.unveiled&&!e.active&&!e.dead&&!e.wait&&e.hp>=e.max
 if(!back&&!(e.turning&&t>e.turning&&e.m))return
 const stance=e.m?.userData.stance,v=e.m?.rotation.y,chosen=target===e
 e.turning=0;e.unveiled=!back;removeUnit(e)
 if(!showUnit(e)){near=near.filter(o=>o!==e);return}
 e.m.userData.stance=stance;if(v!=null)e.m.rotation.y=v
 if(chosen)target=e
}
// Answers whether they are standing there. One that cannot be made is left out and tried again shortly.
function showUnit(e){
 if(e.m)return true
 if(e.slip>t)return false
 try{steady(()=>{if(e.m)removeUnit(e);raise(e)});return true}catch(err){console.warn('Could not show '+e.name,err);removeUnit(e);e.slip=t+4;return false}
}
function raise(e){
 if(e.unveiled&&e.hp>=e.max)e.unveiled=false
 if(e.unveiled){e.m=longShadow(makeHero({cls:4,race:0,gear:{}}));e.m.scale.setScalar(2.2)}
 else if(e.self){if(e.grand)callShadow();e.m=someone({cls:p.cls,race:p.race,she:p.she,name:p.name,gear:look(p)});if(e.grand)e.m.scale.set(1.5,2.4,1.5);darken(e.m,e.shade)}
 else  e.m=e.look?storyProp(e):e.build?e.build():e.poi&&e.cls==null?objectModel(e):e.kind!=null?fleshed(makeBeast(e.kind,e.i,!!e.boss,e.name),e):someone({cls:e.cls,race:e.race,simple:true,name:e.name,trade:e.trade||tradeOf(e.name),town:e.i,chief:e.poi==='guide',gear:{chest:e.enemy?{tier:7,rarity:3}:{tier:e.wander?1+(e.i+e.cls)%4:2,rarity:3},shoulders:{tier:e.enemy?7:1+(e.i+e.cls)%4,rarity:3},weapon:{rarity:2}}})
 if(e.pet)e.m.scale.multiplyScalar(.69)
 if(e.tow){const cart=storyProp({look:e.tow});cart.position.z=-2.7;e.m.add(cart)}
 if(e.elite)e.m.scale.multiplyScalar(1.27)
 if(e.leader)e.m.scale.multiplyScalar(1.2)
 if((!e.poi||e.cls!=null||e.folk)&&!e.prop)shadow(e.m,e.boss?2.15:.88);else casts(e.m)
 e.m.rotation.y=e.wander?Math.PI:e.v
 if(e.folk&&!e.prop)e.m.rotation.y=e.turnTo??e.v
 else if(e.poi||e.ally||run)e.m.rotation.y=e.turned??(e.ally?Math.PI:0)
 if(e.shade==='stone')darken(e.m,'stone')
 e.m.position.set(e.x,ground(e.x,e.z),e.z);scene.add(e.m)
 e.label=doc.createElement('div');e.label.className='label'+(e.enemy?' hostile':e.folk?' folk':e.poi?' place':'');$('#labels').append(e.label)
 e.label.style.color=e.ally?'#8cfde3':e.folk?'#ffeecb':e.poi?'#ffdc6c':e.wander?'#a4edff':e.boss?'#ff9868':e.rare?'#a6c4ff':'#fff4d4'
 e.label.innerHTML=(e.enemy?e.level+' · ':'')+e.name+(e.leader?' leader':'')+(opts.words&&e.ally&&!e.pet&&!e.guest&&e.ally!=='Ward'?' · '+e.ally:'')+(e.enemy?'<i></i>':'')
}
function cleanse(e){e.dots=null;e.slow=null;e.mark=null;e.threat=e.foe=e.taunted=null;e.afraid=0;e.stunSafe=0}
// Dressing a newcomer takes a moment. On the road, people and creatures step in one a frame, nearest first.
let arriving=[]
function welcome(){
 if(!arriving.length)return
 let k=0;for(let i=1;i<arriving.length;i++)if(dist(p,arriving[i])<dist(p,arriving[k]))k=i
 const e=arriving.splice(k,1)[0]
 if(e.m||e.dead||e.wait||e.away||!entities.includes(e))return
 if(showUnit(e))near.push(e)
}
function updateNear(calmly=false){
 if(!run)prime(here())
 near=[];arriving=[]
 for(const e of entities){
  if(e.roadside&&!talking()&&dist(p,e)>36){const v=validSpot(pos(0,...desk));e.x=e.baseX=v.x;e.z=e.baseZ=v.z;e.roadside=false}
  let d=dist(p,e)
  if(e.wait&&t>=e.wait&&!run){if(e.ambush||e.champion||e.event||e.tale){e.dead=true;continue}e.wait=0;e.x=e.baseX;e.z=e.baseZ;e.hp=e.max;e.active=false;cleanse(e)}
  if(!e.dead&&!e.wait&&!e.away&&(d<(e.far?e.far*(quality?1:.65):e.boss||e.poi?65:34)||e.ally||run)){if(calmly&&!e.m&&!e.ally&&d>14)arriving.push(e);else if(showUnit(e))near.push(e)}
  else if(e.m)removeUnit(e)
 }
}
const lodging=i=>validSpot(placesOf(i).find(q=>q.kind==='home')||pos(i))
// Something that is down for the moment is still worth walking to, and says when it is back.
const back=e=>e&&e.wait>t?' · Back in '+Math.ceil(e.wait-t)+' s':''
const standingOr=(list,up)=>nearestOf(list.filter(up))||list.filter(e=>e.wait>t).sort((a,b)=>a.wait-b.wait)[0]
const nearestOf=arr=>arr.sort((a,b)=>dist(p,a)-dist(p,b))[0]
// The one thing the hero has chosen to follow, in whichever land it lies. Nothing chosen means the story.
function followed(i=here()){
 if(run)return
 const pin=pinned(p);if(pin){const who=pin.key&&entities.find(e=>e.key===pin.key&&!e.away);return [pin.n,pin.say||'Your marker',who||pin]}
 const living_=entities.filter(b=>b.i===i&&!b.dead&&!b.wait&&!b.event)
 const k=p.hunt?.track&&p.hunt.task;if(k){const to=quarries();return ['Long hunt',huntLine(p)+back(to),to||pos(k.i)]}
 const other=tradeGoal(p,i,living_,nearestOf)||fishingGoal(p)||errand(p,entities)||bondGoal(p,entities)||townGoal(p,entities,lodging,living.fest)
 if(other)return other
 const r=Number.isInteger(p.trackAt)?p.trackAt:i,all=entities.filter(b=>b.i===r&&!b.dead&&!b.event),up=b=>!b.wait
 const hunt=p.trackBounty&&!p.trackSide&&bounties(p,r).find(b=>b.type===p.trackBounty)
 if(hunt)return bountyTask(hunt,all)
 if(p.trackSide&&!contract(p,r).done)return sideTask(r,all)
}
const quarries=()=>standingOr(entities.filter(e=>isQuarry(p,e)&&!e.dead&&!e.event),e=>!e.wait)
function bountyTask(hunt,all=entities.filter(b=>b.i===hunt.i&&!b.dead&&!b.event)){
 const [n,d]=bountyText(hunt,words),up=b=>!b.wait,is=f=>standingOr(all.filter(f),up)
 const to=hunt.type==='champion'?is(e=>e.champion):hunt.type==='gather'?is(e=>e.poi==='herb'):hunt.type==='parcel'?entities.find(e=>e.poi==='guide'&&e.i===hunt.to):hunt.type==='delve'?all.find(e=>e.poi==='cave'):hunt.type==='break'?is(e=>e.elite):is(e=>e.enemy&&!e.boss&&!e.elite&&(hunt.type!=='cull'||e.name===beasts[hunt.i]))
 return [n,(hunt.type==='champion'?'Hunt the '+affixes[hunt.affix].n.toLowerCase()+' champion':d)+(hunt.goal>1?' · '+hunt.count+'/'+hunt.goal:'')+back(to),to]
}
function sideTask(i,all=entities.filter(b=>b.i===i&&!b.dead&&!b.event)){
 const q=contract(p,i),event=q.event
 const to=standingOr(all.filter(b=>event==='kill'?b.name===beasts[i]:['rare','boss','elite'].includes(event)?b[event]:b.poi===({courier:'guide',dungeon:'cave'}[event]||event)),b=>!b.wait)
 return [q.name,({kill:'Hunt '+plural(i),rare:'Hunt '+rare[i],elite:'Defeat a Shard Warden',courier:'Speak to '+courier[i],dungeon:'Finish '+ruins[i],camp:'Visit the camp',scout:'Survey the lookout',rescue:'Help the traveller'}[event]||q.detail)+(q.goal>1?' · '+q.count+'/'+q.goal:'')+back(to),to]
}
const tracking=(kind,id,at)=>kind==='bounty'&&p.trackBounty===id&&(p.trackAt??at)===at
const nextTask=(i=here())=>followed(i)||storyTask(i)
function storyTask(i=here()){
 const n=p.progress[i],a=entities.filter(b=>b.i===i&&!b.dead&&!b.wait&&!b.event),nearest=nearestOf
 // With every beast down for the moment, the marker waits where the next one returns.
 const prey=()=>standingOr(entities.filter(b=>b.i===i&&b.enemy&&!b.dead&&!b.event&&b.name===beasts[i]),b=>!b.wait)
 if(i===0&&!p.trial&&n<8)return courierStep(p,valeTask(p,k=>k==='wolf'?nearest(a.filter(b=>b.pack))||nearest(a.filter(b=>b.enemy&&b.name===beasts[0])):k==='clue'?a.filter(b=>b.poi==='find').sort((x,y)=>x.j-y.j)[0]:a.find(b=>b.poi===k)))
 if(p.trial)return tierHunt('The eight orders')
 const trailTo=ninthAt(p),scene=(tales[i]&&n<8||trailTo===i||againLeads(p,i))&&tale.task(i)
 if(scene)return [tale.bookAt(i)===ninth?ninthName:tales[tale.bookAt(i)]?.name||chapter[i],scene.line,scene.to==='guide'||scene.to==='cave'?a.find(b=>b.poi===scene.to):scene.to==='beast'?prey():scene.to]
 if(n<3)return [chapter[i],'Defeat '+plural(i)+' · '+n+'/3',prey()]
 if(n<6)return ['Recovered traces',finds[i]+' · '+(n-3)+'/3',nearest(a.filter(b=>b.poi==='find'))]
 if(n===6)return ['The courier’s word','Speak to '+courier[i],a.find(b=>b.poi==='guide')]
 if(n===7)return ['At the cave','Defeat the Warden or clear '+ruins[i],a.find(b=>b.poi==='cave')]
 if(trailTo!=null)return [ninthName,(trailTo?'Follow the trail to ':'Return to ')+land[trailTo],pos(trailTo)]
 const east=i===0&&afterCellar(p,pos(1));if(east&&p.level<16)return east
 if((p.level<60||p.maxTier>=i+1)&&!p.bosses.includes(i)&&p.level>=levels[i+1]-1)return ['Keeper hunt','Defeat '+keepers[i],a.find(b=>b.boss)]
 const j=p.progress.findIndex(n=>n<8),next=j<0?60:levels[j]
 if(j>=0&&p.level>=next)return [land[j]+' · Level '+next,'Reach the next region',pos(j)]
 if(p.level===60)return tierHunt('Eight orders')
 // Too early to move on: the work of this land leads the way there.
 const work=[!contract(p,i).done&&sideTask(i),...bounties(p,i).map(b=>bountyTask(b))].find(w=>w&&w[2])||['','Hunt '+plural(i),prey()]
 return [j<0?'The last ascent · Level 60':land[j]+' · Level '+next,'Until then: '+work[1],work[2]]
}
// At 60 the keeper of the highest open tier is the one to hunt outdoors.
const tierHunt=title=>{const e=entities.find(e=>e.boss&&e.i===p.maxTier-1);return [title,'Defeat '+keepers[p.maxTier-1]+' or open Challenges for tier '+p.maxTier+' gear'+back(e),e]}
// Who has a quest or news for the hero. They carry a gold mark until it is heard.
let news=new Set(),newsAt=0
const unheard=i=>[i*2,i*2+1].find(n=>settled(p,n)&&!p.requests?.visits?.[n])
const asking=e=>e.folk?[e.i*2,e.i*2+1].find(n=>requests[n]?.speaker===e.name&&!settled(p,n)&&!p.requests?.visits?.[n]&&p.requests?.active!==n):undefined
const waitsOn=e=>storyTask(e.i)[2]===e||p.bounties?.some?.(l=>l?.some?.(b=>b.type==='parcel'&&b.to===e.i))||(p.contracts?.[e.i]||e.i===here())&&!contract(p,e.i).done&&contract(p,e.i).event==='courier'
function hasNews(e){
 if(run||e.dead||e.wait||e.away||e.enemy||e.ally||e.prop||e.poi!=='guide'&&!e.folk)return false
 // The first steps of the story come before anyone else's errands.
 if(e.i===0&&!p.trial&&p.progress[0]<3)return storyTask(0)[2]===e
 return e.poi==='guide'?!!waitsOn(e)||unheard(e.i)!=null:asking(e)!=null||storyTask(e.i)[2]===e
}
// Talking to them opens what they have to say. Somebody who also trades does so the next time.
const asked=new Set()
function hearOut(e){
 const n=e.poi==='guide'?waitsOn(e)?null:unheard(e.i):asked.has(p.id+e.name)||!hasNews(e)?null:asking(e)
 if(n==null)return false
 if(e.poi==='guide')track(p,'request',n);else asked.add(p.id+e.name)
 looting=null;display('use',false);openPanel('Requests',{first:n});return true
}
// One line the first time supplies reach the next upgrade of something worn.
let able=null,stocked=false
function upgradesReady(){
 const list=Object.values(p.gear).filter(i=>i&&upgrade(p,i).ready),key=i=>i.slot+i.name+(i.plus||0)
 if(able?.p!==p){able={p,told:new Set(list.map(key))};return}
 const fresh=list.filter(i=>!able.told.has(key(i)));for(const i of fresh)able.told.add(key(i))
 const {0:i}=fresh;if(i)notify('You have enough to upgrade '+i.name+' to +'+((i.plus||0)+1)+(fresh.length>1?' and '+(fresh.length-1)+' more':'')+'. Open Skills to do it.',4600)
}
const plural=i=>i===0?'Briarwolves':beasts[i]+'s'
// Bounties pay the moment they are finished. A new one takes the place.
let bountyRegion=-1
// What each kind of quest pays. The journal shows the same numbers.
const bountyPay=b=>{const at=bountyLevel(p,b.i,levels);return {xp:need(at)*bountyShare[b.type],gold:at*5+15}}
const sidePay=(i,final)=>({xp:need(Math.min(p.level,levels[i+1]-1))*(final?.34:.088),gold:levels[i]*4+5})
const chapterPay=i=>({xp:need(p.level)*.82,gold:30+levels[i]})
const payText=(pay,...extra)=>[p.level<60&&pay?.xp?Math.round(pay.xp*(p.fast?4:1)).toLocaleString('en')+' XP':'',pay?.gold?Math.round(pay.gold)+' gold':'',...extra].filter(Boolean).join(' · ')
function bounty(event,i=here()){
 if(run&&!['delve','break'].includes(event.type))return
 const done=bountyEvent(p,event,run?run.i:i)
 for(const b of done){
  credit(p,b.i);noteLocal(p,b.i,'bounty')
  const {0:name}=bountyText(b,words)
  const pay=bountyPay(b);earn(pay.xp,pay.gold);if(p.level===60)addMarks(1)
  for(const e of entities)if(e.poi==='herb'&&b.type==='gather'&&e.i===b.i)e.dead=true
  sound('discover');announce(name,b.cache?'Bounty complete · Keeper’s cache earned':'Bounty complete',3000)
  if(b.cache)p.caches=(p.caches||0)+1
  if(p.trackBounty===b.type&&(p.trackAt??b.i)===b.i)untrack(p)
 }
 if(done.length){if(!run)placeBounties(i);save()}
}
const words={beasts,land,courier,ruins,keepers,plural:i=>plural(i)}
// Champions and herbs exist only while a bounty asks for them.
function placeBounties(i=here()){
 if(p.trial&&!p.zones.includes(i))return
 bountyRegion=i
 const spots=[[24,30],[-30,22],[34,-12],[-18,-34],[14,-42],[-40,6]]
 for(const b of bounties(p,i)){
  if(b.type==='champion'&&!entities.some(e=>e.champion&&e.i===i&&!e.dead)){
   const [x,z]=spots[b.spot%6]
   unit({...beyondTown(i,x,z,6),i,enemy:true,champion:true,affix:b.affix,level:bountyLevel(p,i,levels),kind:(kinds[i]+2)%4,name:b.name,factor:2.6,force:1.2})
  }
  if(b.type==='gather'&&!entities.some(e=>e.poi==='herb'&&e.i===i&&!e.dead))for(let j=b.count;j<b.goal;j++){
   const a=b.spot+j*1.7,r=16+j*6;unit({...validSpot(pos(i,r*Math.sin(a),r*Math.cos(a))),i,poi:'herb',name:herbName(i)})
  }
 }
}
function openCache(){
 if(!p.caches)return
 const weak=slots.map(s=>[s,p.gear[s]?.ilvl||0]).sort((a,b)=>a[1]-b[1]).slice(0,4)
 dialog('Keeper’s cache','<p>Choose what the smith makes for you. It arrives as a rare piece at your level, sometimes epic.</p><div class="cacheSlots">'+weak.map(([s,n])=>btn('cache-'+s,s.charAt(0).toUpperCase()+s.slice(1)+'<small>'+(n?'Worn: item level '+n:'Empty')+'</small>','tile')).join('')+'</div>',true)
}
function objective(i,event){
 const result=contractEvent(p,i,event)
 if(!result)return false
 const current=contract(p,i)
 const pay=sidePay(i,result.final);earn(pay.xp,pay.gold)
 if(result.final){if(p.trackSide)untrack(p);loot({rarity:2,level:Math.min(p.level+2,levels[i+1]+2)})}
 // The courier's trail comes first. The letters wait in the journal until it is told.
 if(i!==0||p.trackSide||result.final||p.progress[0]>7)announce(result.name,result.final?'Contract complete · Rare gear earned':current.detail,3900)
 return true
}
// Hero and companions raise their weapons together. Foes cut it short.
function cheer(delay=.35){
 model.userData.gesture={kind:'triumph',start:t+delay,length:1.9}
 for(const e of near)if(e.ally&&e.m&&!e.down&&dist(e,p)<14)e.m.userData.gesture={kind:'triumph',start:t+delay+.1+Math.random()*.35,length:1.7}
}
function earn(xp,gold=0){
 p.gold+=Math.round(gold);if(p.level===60)return
 p.xp+=Math.round(xp*(p.fast?4:1));let old=p.level
 while(p.level<60&&p.xp>=need(p.level)){p.xp-=need(p.level);p.level++}
 if(old!==p.level){
  const gained=p.level===60?['Tier hunts unlocked']:[]
  for(let l=old+1;l<=p.level;l++)for(const g of gainsAt(p,l))gained.push(g.kind==='point'?'Talent point earned':g.kind==='tech'?'Technique: '+g.name:'New skill: '+g.name)
  if(p.level===60)p.xp=0
  if(gained.length)changes=true
  restat();p.hp=st.maxHp;refreshUI();sting('level');cheer();ascend(1,1.15,2.3,6)
  announce('Level '+p.level,gained.length?gained.slice(0,2).join(' · '):'Health restored',gained.length>1?4200:3000)
  if(p.level===60&&!run){for(let e of entities.filter(e=>e.boss)){e.level=60;e.max=e.hp=Math.round(foeHp(60)*(11+e.i*1.85));e.dmg=81*(1.5+e.i*.16);e.locked=e.i+1>p.maxTier;e.affix=bossTwist(p,e.i);if(e.m)removeUnit(e)}}
 }
}
// What looking around is worth: a share of a level, counted at the level of the land it was found in. Answers the words for it.
function explored(i,share){
 if(p.level===60)return ''
 const xp=Math.round(share*need(Math.min(p.level,levels[i+1]-1)));earn(xp);return ' · '+(xp*(p.fast?4:1)).toLocaleString('en')+' XP'
}
// Painted light climbs around the hero: gold for a level, the item's own colour for a fine find.
function ascend(hue,scale=1,length=1.9,spark=6){
 if(!model)return
 const o=new T.Vector3(p.x,ground(p.x,p.z),p.z)
 spells.event({rise:true,origin:o,target:o,focus:model,hue,spark,scale,start:t,land:t,end:t+length})
}
// A find is shown, not just named.
function found(item,note=''){
 notify('Found '+item.name+note,3200);const e=$('#toast');e.insertAdjacentHTML('afterbegin',picture(p.cls,item));e.insertAdjacentHTML('beforeend','<small>Open Gear to compare</small>');e.classList.add('withArt','r'+(item.rarity||0));hydrate(e)
}
function loot(opts={},quiet=false){
 const item=give(p,opts)
 if(odd()==='purse'&&edible(p,item)){p.inventory.splice(p.inventory.indexOf(item),1);const n=Math.round(price(item)*purseShare);p.gold+=n;sound('coin');floatAt(p,'Eaten · +'+n+' gold','#ffd76a',2.7);return item}
 changes=true;sound('loot'+Math.min(3,Math.max(0,item.rarity??1)));if(item.rarity>2)ascend(item.rarity===4?0:3,.8,1.6,6);if(!offerGear(item)&&!quiet)found(item,lootNote(p,item));return item
}
// Offer a plain upgrade on the spot. Set pieces and legendaries stay a choice for the bag.
function offerGear(item){
 const worn=p.gear[item.slot]
 if(run||item.tier||item.suit||item.arm||worn?.tier||worn?.suit||worn?.arm||worn?.rarity===4||item.ilvl<=(worn?.ilvl||0))return false
 offer=item;offerUntil=t+(p.kills===1?18:10);return true
}
function wearOffer(){
 const n=p.inventory.indexOf(offer);offer=null
 if(n<0)return
 const [item]=p.inventory.splice(n,1),worn=p.gear[item.slot]
 if(worn)p.inventory.splice(n,0,worn)
 p.gear[item.slot]=item;if(!p.inventory.some(i=>i.ilvl>(p.gear[i.slot]?.ilvl||0)))changes=false
 const tier=openTier(p)
 sound('equip');gearChanged();flash(p,0xffdd7c,1.6);learn('bag');notify(item.name+' equipped'+(tier?'. Tier '+tier+' is open.':''),tier?4000:1600)
}
function gearChanged(){
 if(p.maxTier>seenTier){if(selectedTier===seenTier)selectedTier=p.maxTier;seenTier=p.maxTier}
 if(role()!=='Healer')ward=null
 const prev=st,kit=fight.kit;restat();if(fight.kit!==kit)for(const f of friends.filter(f=>f.leaves))dismiss(f)
 p.hp=Math.max(1,Math.min(st.maxHp,p.hp+st.maxHp-prev.maxHp));makePlayer()
 for(const e of entities)if(e.boss&&!run){e.locked=p.level===60&&e.i+1>p.maxTier;if(p.level===60&&e.hp===e.max)e.affix=bossTwist(p,e.i)}
 const rematch=run?!run.solo&&role()!==run.role:!!p.fieldParty
 for(const e of friends.filter(e=>e.pet&&!e.leaves||rematch&&!e.pet&&!e.guest&&e.ally!=='Ward')){removeUnit(e);entities.splice(entities.indexOf(e),1);friends.splice(friends.indexOf(e),1)}
 if(rematch){if(run)matchTeam();else fieldParty()}companion();updateNear();refreshUI();save()
 const left=Math.floor(p.level/2)-p.talents.reduce((a,b)=>a+b,0)
 const badge=$('#nav .count');if(badge){badge.textContent=left;badge.hidden=left<1}
}
// A second chapter is over: gold, something rare, and how it ended.
function encoreEnds(i){const l=p.level;earn(.12*need(l),60+l*22);loot({rarity:3,level:l});save();const h=p;setTimeout(()=>{if(p===h&&ui==='play'&&!run&&!screen)cinematic(againBook+i,true)},4200)}
function finishChapter(i,show=true,how='elite'){
 if(p.progress[i]!==7||!tale.ends(i,how))return false
 p.progress[i]=8;p.completed.push(i);gifts.push(['You earned the '+tints[i].name+' dye','Open your gear and choose Appearance and dyes to wear it.']);const pay=chapterPay(i);earn(pay.xp,pay.gold);const arm=roadArm(p,i);loot(arm||{level:p.level,rarity:2,slot:'weapon'});temper(p);setDial(p.completed.length);save();if(show)cinematic(i,true)
 return true
}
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
// Finished pages of the task book of this land, and prizes for the whole collection.
let shelfAt=0
const prizeNews=got=>'You earned '+got.map(q=>q.n.replace(/^The /,'the ')).join(', and ')+'.'
function turnBook(){
 const won=settleBook(p,here());if(won.length){
  const q=won[won.length-1],first=won[0].page===0;save();sting('chapter');announce(land[q.i]+' · '+bookPages[q.page]+' page finished',(first?'You earned the cape of '+land[q.i]+'. Wear it from Skills, under Capes. ':'Its cape is finer now. ')+won.reduce((n,a)=>n+a.gold,0)+' gold.',5200)
  if(p.craft?.cape===bookCape(q.i))gearChanged();return
 }
 if(t>shelfAt||t<shelfAt-40){shelfAt=t+20;const got=claimPrizes(p,catalog(p));if(got.length){save();sting('chapter');announce(got[got.length-1].at+'% of everything found',prizeNews(got),5200)}}
}
// A weekly goal pays the moment it is met. The third one of the week pays again.
function weekGoal(e){
 const {done,all}=weekEvent(p,e);if(!done.length)return ''
 for(const g of done){addMarks(weekMarks);p.gold+=weekGold}
 const prize=all?weekPrize():'',line=weekMarks*done.length+' order marks and '+weekGold*done.length+' gold.'+prize
 sting('discover');announce('Weekly goal met',line,3600);save();return ' Weekly goal met: '+line
}
// Gale Tyrant answers a feat: an omen broken for the first time, or a whole week of goals.
function gale(tier){
 const ilvl=75+tier*10,slot=nextPiece(p,'galetyrant',ilvl),arm=hasArm(p,'galetyrant')?luckyArm(p,'galetyrant',ilvl):{arm:'galetyrant',level:60,ilvl};if(arm)loot(arm);return slot?loot({suit:'galetyrant',slot,ilvl}):null
}
function weekPrize(){
 const won=gale(p.maxTier)
 addMarks(weekBonus);p.caches=(p.caches||0)+1;const dye=weeklyTint(p);if(dye!=null)grantTint(p,dye)
 return ' All three are done: '+weekBonus+' more marks'+(dye!=null?', a keeper’s cache and a new dye, '+tints[dye].name+'.':' and a keeper’s cache.')+(won?' You also earned '+won.name+'.':'')
}
function weekCard(){
 const q=!run&&weekly(p);if(!q)return ''
 return '<details class="week"><summary>This week’s goals · '+q.goals.filter(g=>g.done).length+' of 3</summary>'+q.goals.map((g,j)=>{const [n,d]=weekText(g,words);return '<div class="tile"><b>'+(g.done?'✓ ':'')+n+'</b><p>'+d+'</p>'+(g.done?'':btn('week-'+j,'Go there'))+'</div>'}).join('')+'<small>Each pays '+weekMarks+' order marks and '+weekGold+' gold. All three add '+weekBonus+' marks, '+(weeklyTint(p)!=null?'a keeper’s cache, a new dye':'a keeper’s cache')+' and a piece of Gale Tyrant armour. New goals in '+daysLeft()+(daysLeft()===1?' day.':' days.')+'</small></details>'
}
function addMarks(n){p.marks=(p.marks||0)+n;floatAt(p,'+'+n+(n===1?' order mark':' order marks'),'#ffe08a',3.3)}
function rollSet(tier,chance){
 if(Math.random()<chance)return loot({tier})
 return loot({rarity:Math.random()<.35?3:2})
}
const chance={Heroic:.45,Tower:.33,Raid:.62,Battleground:.36}
function role(){return (p.cls===0||p.cls===1)&&p.spec===0||p.cls===8&&p.spec===1?'Tank':p.cls===6&&p.spec===0||p.cls===7&&p.spec===1?'Healer':'Damage'}
// The Root Cellar belongs to the courier's story. Talan opens it.
const barred=()=>here()===0&&!p.trial&&p.progress[0]<7
function launch(mode,solo,route,deep=false){
 if(!run&&mode==='Dungeon'&&barred())return notify('Find out what happened to the courier first. Follow your quest.')
 if(run||(!arenaModes.includes(mode)&&mode!=='Vault')||(!['Dungeon','Vault'].includes(mode)&&p.level<60))return
 const i=here(),tier=cl(selectedTier,1,p.maxTier)
 closePanel();save();clearUnits();unseat();remove(model);model=null
 const bet=layBets(p,betList,mode,i);betList=[]
 run={boast:bet,home:{x:p.x,z:p.z,angle:p.angle},i,mode,tier,solo,wave:0,total:{Raid:waves,Tower:3,Battleground:2,Dungeon:2+Math.floor(i*.55),Heroic:3,Vault:2}[mode],between:0,omen:Math.min(omenPicks[mode]||0,openOmen(p,mode,tier)),traits:omenTraits()}
 if(mode==='Raid'&&['normal','hard'].includes(route))summon(),run.echo=hallRun({p,run,mode:route,time:()=>t,max:()=>st.maxHp,friends:()=>friends,unit,chase,ring,remove,retire,select,add:o=>scene.add(o),update:updateNear,raise:rise,announce,save,hurtAlly,damage,heal})
 if(mode==='Dungeon')return i?enterDelve(deep):enterCellar(route,deep)
 // A Heroic past Sunvale is the same place at level 60, on the usual tiers and omens.
 if(mode==='Heroic'&&i)return enterDelve(deep)
 if(mode==='Tower')return enterSpire(deep)
 if(mode==='Battleground')return enterField()
 scene=new T.Scene();run.tick=openCourt(scene,mode==='Vault'?i:mode==='Raid'?8:9,{hue:gems[tier-1],tier,region:i,plain:renderer instanceof SoftwareRenderer,hero:()=>p,detail:()=>budget.detail(quality)});dressScene(scene,false)
 p.x=0;p.z=9;p.angle=Math.PI;p.hp=st.maxHp;yaw=0;camY=0;closingIn=swing=0;pullIn=1;guard=0;aggro=0;cooldown.fill(0);rescueAt=0;fight.reset();restat();makePlayer()
 matchTeam();companion();spawnWave();refreshUI()
}
// What the Tower and the Battleground borrow from the game.
const lent=()=>({
 plain:renderer instanceof SoftwareRenderer,get detail(){return budget.detail(quality)},get p(){return p},get t(){return t},get reduced(){return calm()},
 second:i=>({name:seconds[i],kind:secondKinds[i]}),unit,move,chase,ring,remove,select,announce,say:remark,play:playSound,friends:()=>friends,foes:()=>entities,dead:()=>death,damage,evading,attack,hurt,hurtAlly,
 random:()=>Math.random(),max:()=>st.maxHp,float:(o,s,c)=>floatAt(o,s,c),pulse:(o,hue)=>flash(o,hue,2.6),burst:arena.burst,arrive:updateNear,
 turn:a=>{yaw=a;pullIn=1},rest:()=>{p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.35);for(const f of friends)if(f.down)rise(f)},
 camera:(x,y,z,u,w,k)=>{camera.position.set(x,y,z);camera.lookAt(u,w,k)},leave:()=>leaveRun(),win:victory
})
// Step into a place that has its own floor plan.
function arriveAt(c){
 run.crawl=c;run.tick=(time,cam)=>c.tick(time,cam);run.wave=0;run.total=1;dressScene(scene,false)
 const at=c.entry;p.x=at.x;p.z=at.z;p.angle=at.angle;yaw=at.yaw;p.hp=st.maxHp;camY=0;closingIn=swing=0;pullIn=1;guard=0;aggro=0;cooldown.fill(0);rescueAt=0;fight.reset();fight.load();restat();makePlayer()
 matchTeam();companion();for(const [j,f] of friends.entries()){f.x=p.x+(j%2?1:-1)*(1.3+j*.5);f.z=p.z+1.2}
 c.populate();updateNear();refreshUI()
}
// Five floors for each armour tier. A fall starts again from the floor it happened on.
function enterSpire(from){
 const {tier,traits}=run,omen=run.omen?omenScale(run.omen):null,twist=floorTwist(p,tier)
 scene=new T.Scene()
 arriveAt(climb(scene,{__proto__:lent(),hue:gems[tier-1],order:orders[tier-1],
  region:n=>n%8,beast:i=>({kind:kinds[i],name:beasts[i]}),omen,guard:omen?traits.guard:undefined,boss:omen&&run.omen>3?traits.keeper:undefined,
  floor:(n,f)=>{if(twist?.f===f)weekGoal({type:'floor',tier,...twist});const best=n>(p.spire||0);p.gold+=20*run.tier;if(best){p.spire=n;addMarks(1)}announce('Floor '+n+' cleared',best?'Your highest yet · 1 order mark':'');sting('discover');save()}
 },{tier,start:from?.floor||0,twist}))
}
function enterField(){
 scene=new T.Scene()
 arriveAt(muster(scene,{__proto__:lent(),hue:gems[run.tier-1],region:run.i,party:!run.solo,retire,drop,lose:routed},{tier:run.tier}))
}
function routed(){
 run.done=true;sting('fallen');save()
 dialog('The field is lost','<p>Your rivals reached 100 first. Take a second flag early, and leave a flag only when nobody is coming for it.</p><div class="row">'+btn('replay','Try again','btn')+btn('return','Return to world')+'</div>')
}
// Lend the cellar the game's own combat, sound and camera.
function enterCellar(route,deep){
 const v=vale(p);route??=v.path==='drain'&&v.writer?'drain':'door';if(route==='drain'&&!v.writer)route='door'
 run.route=route;run.scape='cellar';run.wave=0;run.total=1
 scene=new T.Scene()
 const level=Math.max(1,Math.min(p.level,levels[1]-1)),solo=run.solo
 const c=run.crawl=buildCellar(scene,{
  plain:renderer instanceof SoftwareRenderer,get detail(){return budget.detail(quality)},
  get p(){return p},get t(){return t},level,party:!solo,get reduced(){return calm()},unit,chase,move,ring,remove,select,announce,
  say:remark,play:playSound,friends:()=>friends,moving:()=>striding,dead:()=>death,
  attack,damage,evading,windup:(e,pattern,length)=>feel.emit('windup',{model:e.m,x:e.x,z:e.z,name:e.name,beast:true,boss:true,pattern,length}),
  flinch:e=>{if(e.m)e.m.userData.flinch=t},
  face:a=>{p.angle=a;model.rotation.y=a},
  camera:(x,y,z,u,w,k)=>{camera.position.set(x,y,z);camera.lookAt(u,w,k)},
  burst:(e,n)=>{const at=new T.Vector3(e.x,2.1,e.z);for(let j=0;j<3;j++)spells.event({origin:at,target:at,hue:[9,1,8][j],height:1.4,action:2,start:t+j*.12,land:t+j*.12,end:t+1.1+j*.2,scale:1.5+j*.3})},
  heal:()=>heal(st.maxHp),
  sweep:()=>{impacts.length=0;for(const e of entities)if(e.enemy&&!e.escape&&!e.wait){e.hp=0;e.wait=1e9;retire(e)}},
  retire:e=>{e.wait=1e9;removeUnit(e)},
  hoard:()=>{sound('chest');if(!v.hoard){v.hoard=true;p.gold+=35;earn(.4*need(p.level));loot({level:p.level+1,rarity:2,slot:'head'});remark('','A courier’s helm, wrapped in unsent letters. Odile was keeping it for someone.')}else if(!v.refill)remark('','The chest is empty. Odile leaves something new after each hunt.');else{v.refill=false;const n=12+int(14);p.gold+=n;announce('Odile’s chest',n+' gold')};save()},
  opened:()=>{v.opened=true;save()},leave:()=>leaveRun(),win:victory
 },{route,first:!v.pell,lantern:v.writer&&(route==='drain'||v.pell),opened:v.opened})
 run.tick=c.tick;dressScene(scene,false)
 const at=deep?{x:0,z:-36.4,angle:Math.PI,yaw:0}:entry[route]
 p.x=at.x;p.z=at.z;p.angle=at.angle;yaw=at.yaw;p.hp=st.maxHp;camY=0;closingIn=swing=0;guard=0;aggro=0;cooldown.fill(0);rescueAt=0;fight.reset();fight.load();makePlayer()
 matchTeam();companion();for(const [j,f] of friends.entries()){f.x=p.x-Math.sin(at.yaw)*1.2+Math.cos(at.yaw)*(j%2?1:-1)*1.3;f.z=p.z+Math.cos(at.yaw)*1.2+Math.sin(at.yaw)*(j%2?1:-1)*1.3}
 c.populate();if(deep)for(const e of entities)if(e.enemy&&!e.boss)e.dead=true
 updateNear();refreshUI();announce(ruins[0],route==='drain'?'Through the old drain':'By the cellar door')
}
// The seven other dungeons share one builder and borrow the same tools.
function enterDelve(deep){
 const {i,solo,tier,traits}=run,heroic=run.mode==='Heroic',omen=run.omen?omenScale(run.omen):null;run.wave=0;run.total=1
 scene=new T.Scene()
 const level=heroic?60:Math.max(levels[i]+1,Math.min(p.level+1,levels[i+1]-1)),chests=p.hoards??=[]
 const c=run.crawl=buildDelve(scene,{
  plain:renderer instanceof SoftwareRenderer,get detail(){return budget.detail(quality)},
  get p(){return p},get t(){return t},get reduced(){return calm()},level,party:!solo,depth:1+Math.floor(i*.55),beast:beasts[i],kind:kinds[i],ranks:(k,n)=>ranks(i,k,n),keeper:keepers[i],title:'Keeper of '+land[i],guard:'Warden’s '+beasts[i],
  unit,select,announce,say:remark,play:playSound,friends:()=>friends,foes:()=>entities,dead:()=>death,damage,evading,
  pulse:(o,hue)=>flash(o,hue,2.6),camera:(x,y,z,u,w,k)=>{camera.position.set(x,y,z);camera.lookAt(u,w,k)},
  sweep:e=>{e.hp=0;e.wait=1e9;retire(e)},
  lesson:e=>keeperFight(e,arena,i),
  // The same health, blows and weekly traits a Heroic has always had.
  heroic:heroic?{keeper:10,hp:(1+(tier-1)*.175)*(omen?.hp||1),hit:(1+(tier-1)*.16)*(omen?.hit||1),grip:solo?1:2.2,guard:omen?traits.guard:undefined,boss:omen&&run.omen>3?traits.keeper:undefined}:null,
  down:run.mode==='Dungeon'&&wayOf(i)>=0?{at:waysDown[wayOf(i)].hole,ready:p.level>=underLevel,level:underLevel,go:()=>goDown(i)}:null,
  hoard:()=>{if(!chests.includes(i)){chests.push(i);const gold=30+levels[i]*4;p.gold+=gold;earn(.2*need(p.level));const item=loot({level:Math.min(p.level+1,levels[i+1]),rarity:2});announce('Hidden chest',item.name+' · '+gold+' gold')}else{heal(st.maxHp);announce('Hidden chest','A healing draught · Full health')};save()},
  leave:()=>leaveRun(),win:victory
 },i,{deep})
 run.tick=c.tick;dressScene(scene,false)
 const at=c.entry;p.x=at.x;p.z=at.z;p.angle=at.angle;yaw=at.yaw;p.hp=st.maxHp;camY=0;closingIn=swing=0;pullIn=1;guard=0;aggro=0;cooldown.fill(0);rescueAt=0;fight.reset();fight.load();restat();makePlayer()
 matchTeam();companion();for(const [j,f] of friends.entries()){f.x=p.x-Math.sin(at.yaw)*1.2+Math.cos(at.yaw)*(j%2?1:-1)*1.3;f.z=p.z+Math.cos(at.yaw)*1.2+Math.sin(at.yaw)*(j%2?1:-1)*1.3}
 c.populate();updateNear();refreshUI();announce(ruins[i],(heroic?'Heroic · Tier '+tier+(run.omen?' · Omen '+run.omen:'')+' · ':'')+(solo?'Solo':'Party ready'))
}
// The trial of the hero's own class, in lent gear.
function enterProving(){
 if(run||p.level<provingLevel)return
 const c=trials[p.cls],q=provingOf(p);q.tries=(q.tries||0)+1
 closePanel();save();clearUnits();unseat();remove(model);model=null
 run={home:{x:p.x,z:p.z,angle:p.angle},i:c.region,mode:'Proving',proving:true,tier:1,solo:true,wave:0,total:c.waves,between:0,omen:0}
 const mine=run,plain=renderer instanceof SoftwareRenderer
 scene=new T.Scene();const court=openCourt(scene,c.court,{hue:c.hue,tier:1,region:c.region,plain,hero:()=>p,detail:()=>budget.detail(quality)}),dusk=p.cls===3?new NightSky(scene,plain):null;dressScene(scene,false)
 p.x=0;p.z=9;p.angle=Math.PI;yaw=0;camY=0;closingIn=swing=0;pullIn=1;guard=0;aggro=0;cooldown.fill(0);rescueAt=0;fight.reset();restat();p.hp=st.maxHp;makePlayer()
 const off=e=>{e.hp=0;e.wait=1e9;removeUnit(e);if(!run.between&&!entities.some(a=>a.enemy&&!a.wait)){run.between=t+3;run.wave++}}
 run.echo=provingRun({__proto__:lent(),run,time:()=>t,add:o=>scene.add(o),update:updateNear,save,sound,slip:off,guest:q=>unit({...q,i:c.region,poi:'guest',cls:6,build:()=>{const m=someone({...q,cls:6});for(const l of m.userData.rig.limbs)if(l.weapon){l.weapon.removeFromParent();l.weapon=null}return m}}),
  later:(fn,ms)=>setTimeout(()=>{if(run===mine&&!run.done&&!death&&ui==='play')fn()},ms),shake:()=>tremor.add(t,.5,Math.sin(p.angle),Math.cos(p.angle)),burst:o=>flash(o,0x9dffb0,2.6),hidden:()=>evading(),yaw:()=>-yaw,lose:provingLost})
 let was=t;run.tick=(time,cam)=>{const dt=Math.min(.1,Math.max(0,time-was));was=time;court(time,cam);dusk?.tick(time,dt,p,.55);if(run===mine&&!run.done&&!death&&ui==='play'&&!screen){aggro=Math.max(aggro,t+1);run.echo.tick(time,dt)}}
 spawnWave();refreshUI()
}
function provingLost(why){
 run.done=true;sting('fallen');save()
 dialog('Not this time','<p>'+why+'</p><div class="row">'+btn('replay','Try again','btn')+btn('return','Return to world')+'</div>')
}
function provingVictory(){
 run.done=true;const s=run.echo.seconds(),won=provingWon(p,s);p.hp=st.maxHp;cheer(1);save();sting('victory')
 const item=provenItem(p,legendName(p)),end=()=>dialog(won.first?'Proven':'You did it again','<h2>'+trials[p.cls].n+'</h2><p>'+trials[p.cls].by+'</p><div class="tile prize"><b>'+clockText(s)+(won.best&&!won.first?' · Your best yet':'')+'</b><p>'+won.gold.toLocaleString('en')+' gold'+(won.first?'. '+item.name+' is a look for any weapon you carry. Change it under Hero, My look.':'')+'</p></div><div class="row">'+btn('return','Return to the world','btn')+btn('replay','Do it again')+'</div>')
 if(!won.first)return end()
 p.collection[provenId]=item;save()
 if(!reveal(item,end)){p.transmog.weapon=provenId;save();end()}
}
// The trophy hall. Nobody fights there, and the hero steps out where they stepped in.
function enterHall(){
 if(run||p.level<opensAt(p,'hall'))return
 if(t<aggro)return notify('Finish the fight first.')
 closePanel();save();clearUnits();unseat();remove(model);model=null
 run={home:{x:p.x,z:p.z,angle:p.angle},i:here(),mode:'Trophy hall',hall:true,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 scene=new T.Scene()
 arriveAt(trophyHall(scene,{__proto__:lent(),hue:gems[here()],take:e=>{const k=entities.indexOf(e);if(k>=0)entities.splice(k,1);removeUnit(e);updateNear()},scrap:m=>remove(m),pick:hallPick,book:()=>{closePanel();openPanel('Notes')},
  dress:id=>{const gear=id==='now'?look(p):gearOf(p,id),m=dressed({race:p.race,she:p.she,cls:p.cls,gear});wearRelics(m,gear);return m}}))
 save()
}
function hallPick(kind,k){
 const now=hallPlaced(p,kind)[k],list=hallChoices(p,kind),what={stand:'armour stand',arm:'weapon rack',mount:'round step'}[kind]
 dialog({stand:'Armour',arm:'Weapons',mount:'Mounts'}[kind],list.length?'<p>What goes on this '+what+'?</p><div class="hallList">'+list.map(o=>btn('hall-'+[kind,k,o.id].join('_'),'<b>'+o.n+'</b><small>'+(o.id===now?'Here now':o.at>=0?'Somewhere else in the hall':'')+'</small>','tile'+(o.id===now?' active':''))).join('')+'</div><div class="row">'+(now!=null?btn('hall-'+[kind,k,'none'].join('_'),'Leave it empty'):'')+btn('close','Keep it as it is')+'</div>':'<p>'+{stand:'Find four pieces of an armour set and it can stand here.',arm:'Win a named weapon and it goes up here.',mount:'Defeat a keeper and its mount can stand here.'}[kind]+'</p><div class="row">'+btn('close','Carry on','btn')+'</div>',true)
}
// One evening at Lady Amaranth's. Nobody fights, and it ends once.
function enterDinner(){
 if(run||!invited(p))return
 closePanel();save();clearUnits();unseat();remove(model);model=null
 run={home:{x:p.x,z:p.z,angle:p.angle},i:coachLand,mode:'Dinner',dinner:true,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 scene=new T.Scene();const mine=run
 arriveAt(manor(scene,{__proto__:lent(),hue:'#c9a2ff',person:q=>{const m=someone(q);for(const l of m.userData.rig.limbs)if(l.weapon){l.weapon.removeFromParent();l.weapon=null}return m},save,sound,sting,speak:(...a)=>speak(...a),speaking:e=>chat?.e===e,later:(fn,ms)=>setTimeout(()=>{if(run===mine&&!run.done&&ui==='play')fn()},ms),over:dinnerOver}))
 save()
}
function dinnerOver(how,named){
 const won=settleDinner(p,how,named);if(!won)return leaveRun()
 run.done=true;save();sting(won.end==='wrong'?'fallen':'chapter')
 dialog(dinnerEnds[won.end].n,dinnerEnds[won.end].say(p.dinner).map(s=>'<p>'+s+'</p>').join('')+'<div class="tile prize"><b>'+won.gold.toLocaleString('en')+' gold</b><p>'+(won.fresh?'You earned the '+tints[dinnerDye].name+' dye for your armour.':'')+' Lady Amaranth says you must keep the evening to yourself. She has already told everybody.</p></div><div class="row">'+btn('return','Go home in the coach','btn')+'</div>')
}
// The Long Night borrows the court of the Ember Gate and puts the light out.
// The Arena uses the Grand Court, with people in the stands.
let stands=null
function enterArena(bet){
 if(run||p.level<opensAt(p,'arena'))return
 closePanel();save();clearUnits();unseat();remove(model);model=null
 const bout=bet?null:nextBout(p),plain=renderer instanceof SoftwareRenderer
 run={home:{x:p.x,z:p.z,angle:p.angle},i:here(),mode:'Arena',arena:true,bet,bout,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 scene=new T.Scene();const court=openCourt(scene,8,{hue:'#ffb35a',tier:5,region:4,plain,hero:()=>p,detail:()=>budget.detail(quality)});stands=new Stands(scene,plain);dressScene(scene,false)
 const mine=run,g={p,run,unit,stands,hunter:hunterModel,announce,save,update:updateNear,time:()=>t,attack,float:(o,s,c)=>floatAt(o,s,c,2.2),say:(who,line,ms)=>remark(who,line,ms),
  later:(fn,ms)=>setTimeout(()=>{if(run===mine&&!run.done&&!death&&ui==='play')fn()},ms),chant:n=>{stands.cheer(1);wordsmith.g.banner(n.toUpperCase()+'!','#ffb35a')},fall:e=>{retire(e);e.wait=1e9},done:()=>betOver()}
 run.echo=bet?watchRun(g,bet):arenaRun(g,bout)
 let was=t;run.tick=(time,cam)=>{const dt=Math.min(.1,Math.max(0,time-was));was=time;court(time,cam);stands.tick(time,dt,cam.position,p);if(!run?.done)run?.echo?.tick?.(time,dt)}
 p.x=bet?2.5:0;p.z=bet?6.4:9;p.angle=Math.PI;p.hp=st.maxHp;yaw=0;camY=0;closingIn=swing=0;pullIn=1;guard=0;aggro=0;cooldown.fill(0);rescueAt=0;fight.reset();restat();makePlayer()
 companion();spawnWave();refreshUI()
}
function betOver(){
 const b=run.bet;run.done=true;const gold=settleBet(p,b);save();sting(gold?'victory':'fallen')
 dialog(gold?'You won your bet':'You lost your bet','<p>'+(gold?'They count '+gold+' gold into your hand, slowly, hoping you’ll lose count.':'Your '+b.stake+' gold goes into somebody else’s hat.')+'</p><div class="row">'+btn('return','Return to the world','btn')+btn('arena-again','Back to the Arena')+'</div>')
}
// What a rank gives, besides gold. The look of each thing is the crowd's idea of you.
function arenaPrize(r){
 if(r===1){grantTint(p,34);return {text:'You earned the '+tints[34].name+' dye for your armour.'}}
 if(r===6){grantTint(p,35);return {text:'You earned the '+tints[35].name+' dye for your armour.'}}
 if(r===9)return {cape:true,text:'The title is yours, and you can choose what they call you. Somebody called Pip is waiting outside.'}
 const slot=['','','chest','shoulders','head','weapon','','legs','hands'][r],item=loot({slot,rarity:3,level:p.level});item.name='Arena '+item.name.split(' ').pop();return {item,text:'The armoury under the stands gives you '+item.name+'.'}
}
function arenaVictory(){
 run.done=true;const {bout}=run,was=arenaRank(p),won=arenaWon(p,bout),learned=bout.show?'':explored(7,bout.ranked?finding.bout:finding.bout/3);p.hp=st.maxHp;stands?.cheer(1.2);witness('win',null,{});const prize=won.rank?arenaPrize(won.rank):null;save();sting('victory')
 const end=()=>dialog(won.rank?'You are '+(won.rank===9?'the Grand Champion':'a '+arenaRanks[won.rank-1][0]+' now'):'You won','<h2>'+(won.rank===9?'They are all on their feet':bout.title)+'</h2>'+(bout.lost?'<p>“'+bout.lost+'”</p>':'')+'<div class="tile prize"><b>'+won.gold+' gold'+learned+'</b>'+(prize?'<p>'+prize.text+'</p>':'')+(won.rank&&won.rank<9?'<p>'+['','They have started to get your name right.','They know your name now.','Somebody has painted it on a wall.','Children argue over who gets to be you.','They shout it before you walk out.','They charge more when you fight.','Only one door is left.',''][won.rank-1]+'</p>':'')+'</div><div class="row">'+btn('arena-again','Next fight','btn')+btn('return','Return to the world')+'</div>')
 if(!prize?.cape||!reveal({slot:'back',cape:'arena',name:capeName('arena'),note:'Grand Champion of the Arena'},end))end()
}
const pals=new Pals({get p(){return p},time:()=>t,here:()=>here(),entities:()=>entities,near:()=>near,valid:o=>validSpot(o),unit:a=>unit(a),arrive:()=>updateNear(),remove:e=>byways.g.remove(e),chase:(...a)=>chase(...a),
 beast:i=>{const m=fleshed(makeBeast(i?4:0,i,true,keepers[i]),{name:keepers[i],kind:i?4:0,i,boss:true});m.scale.multiplyScalar(.125);return m},ahead:()=>Math.PI-yaw,free:(x,z)=>free(x,z),fighting:()=>t<aggro||!!target?.active,riding:()=>!!steed,quiet:()=>wordsmith.g.quiet(),remark,float:(o,s,c)=>floatAt(o,s,c,1.2),play:(n,e)=>playSound(n,e)})
const fan=new Fan({get p(){return p},entities:()=>entities,valid:o=>validSpot(o),unit:a=>unit(a),here:()=>here(),arrive:()=>updateNear(),remove:e=>{removeUnit(e);for(const a of [entities,near]){const j=a.indexOf(e);if(j>=0)a.splice(j,1)}},chase:(...a)=>chase(...a),time:()=>t,remark,quiet:()=>wordsmith.g.quiet(),small:q=>pipModel(dressed(q))})
function enterNight(hard){
 if(run||p.level<nightLevel)return
 const q=nightOf(p);if(hard&&!q.hard){q.hard=1;q.at=0}
 closePanel();save();clearUnits();unseat();remove(model);model=null
 run={home:{x:p.x,z:p.z,angle:p.angle},i:6,mode:'Night',night:true,tier:p.maxTier||1,solo:true,wave:0,total:24,between:0,omen:0}
 const plain=renderer instanceof SoftwareRenderer
 scene=new T.Scene();const court=openCourt(scene,6,{hue:'#ff8a3c',tier:1,region:6,plain,hero:()=>p,detail:()=>budget.detail(quality)}),dusk=new NightSky(scene,plain);dressScene(scene,false)
 run.echo=nightRun({p,run,unit,hunter:hunterModel,announce,save,heal:n=>heal(n,false),max:()=>st.maxHp,update:updateNear})
 let was=t;run.tick=(time,cam)=>{court(time,cam);dusk.tick(time,Math.min(.1,Math.max(0,time-was)),p,run.echo.dark);was=time}
 p.x=0;p.z=9;p.angle=Math.PI;p.hp=st.maxHp;yaw=0;camY=0;closingIn=swing=0;pullIn=1;guard=0;aggro=0;cooldown.fill(0);rescueAt=0;fight.reset();restat();makePlayer()
 spawnWave();refreshUI()
}
function nightVictory(){
 run.done=true;const won=nightWon(p);p.hp=st.maxHp;if(won.marks)addMarks(won.marks);save();sting('victory')
 const end=()=>dialog('Morning','<h2>'+(won.hard?'The Longest Night is over':'You kept the fire alive')+'</h2><p>The sun comes up over the Ashen Rift, late and red, and finds you still standing in the middle of it.</p><div class="tile prize"><b>'+capeName(won.cape)+'</b><p>'+won.gold+' gold'+(won.marks?' · '+won.marks+' order marks':'')+(won.first?'':' · Won again')+'</p></div>'+(won.hard?'':p.level===60?'<p>The Longest Night is open to you now. It has one fire, harder enemies and a darker cloak.</p>':'')+'<div class="row">'+btn('return','Return to the world','btn')+'</div>')
 if(!won.first||!reveal({slot:'back',cape:won.cape,name:capeName(won.cape),note:won.hard?'The Longest Night':'The Long Night'},end))end()
}
function matchTeam(){
 if(!run||run.solo)return
 const {i,mode}=run;run.role=role()
 {
  let arr=['Tank','Healer','Damage'];arr.splice(arr.indexOf(role()),1)
  if(mode==='Raid')arr.push('Damage')
  arr.forEach((a,k)=>unit({x:(k%2?1:-1)*(k+1),z:9,i,ally:a,name:['Kora','Renn','Ysra'][k],cls:a==='Tank'?0:a==='Healer'?6:2,race:[3,2,0][k]}))
 }
}
function spawnWave(){
 if(run.echo)return run.echo.spawn()
 let {i,mode,tier,wave,total,solo}=run
 const omen=run.omen?omenScale(run.omen):null,traits=run.traits
 if(mode==='Raid'){
  const w=courtWave(tier,wave),c=gather(p,wave),a=Math.atan2(c.x-p.x,c.z-p.z),n=Math.sin(a),m=Math.cos(a)
  for(const {x,z,factor,force,...f} of w.foes){
   const big=f.boss,x1=c.x-m*x+n*z,z1=c.z+n*x+m*z,d=Math.max(1,Math.hypot(x1,z1)/15.5),look=f.duel
   unit({...f,x:x1/d,z:z1/d,enemy:true,level:60,mates:big?undefined:'court'+wave,factor:factor*(1+(tier-1)*.175)*(solo?1:1.45)*(omen?.hp||1),force:force*(1+(tier-1)*.16)*(omen?.hit||1),affix:omen?big&&!look?run.omen>3?traits.keeper:undefined:traits.guard:undefined,
    ...look&&{cls:look.cls,race:look.race,build:()=>{const g=dressed({cls:look.cls,race:look.race,she:look.she,name:look.name,gear:Object.fromEntries(slots.map(s=>[s,{slot:s,tier,rarity:3,level:60}]))});g.scale.multiplyScalar(1.45);return g}}}).grip=solo?1:2.2
  }
  run.between=0;for(const f of friends)if(f.down)rise(f);updateNear()
  if(wave>0)yaw=Math.atan2(c.x-p.x,p.z-c.z)
  return announce(w.title,w.sub||'Raid · Tier '+tier+(run.omen?' · Omen '+run.omen:'')+' · '+(wave+1)+' of '+total)
 }
 const last=wave===total-1,trial=mode!=='Dungeon'&&mode!=='Vault',bg=mode==='Battleground',level=trial?60:Math.max(levels[i]+1,Math.min(p.level+1,levels[i+1]-1))
 const count=last&&!bg?1:mode==='Tower'?1:2
 for(let j=0;j<count;j++){
  const boss=last&&!bg
  const factor=(boss?(mode==='Raid'?14:mode==='Heroic'?10:mode==='Tower'?8:mode==='Vault'?6:4.2+wave*.3):bg?2.4:mode==='Tower'?2.6:1.4)*(trial?1+(tier-1)*.175:1)*(solo?1:1.45)*(omen?.hp||1)
  let tag=mode==='Vault'&&boss?'Echo of '+rare[i]:bg?['Silverblade','Ashwalker','Night Arrow','Oathkeeper'][wave*2+j]:boss?(mode==='Tower'?'Warden of '+orders[tier-1]:keepers[i]):mode==='Tower'?'Spire guard':beasts[i]
  const angle=wave*.88,px=(count===1?0:j?3:-3)*Math.cos(angle)-Math.sin(angle)*7,pz=-7*Math.cos(angle)+(count===1?0:j?3:-3)*Math.sin(angle)
  unit({x:px,z:pz,i,enemy:true,name:tag,level,boss,kind:bg?null:boss?(i+wave)%2?4:3:mode==='Tower'?(kinds[i]+j+wave)%4:kinds[i],cls:[3,1,2,0][wave*2+j],race:j?4:2,factor,force:(boss?1.4:bg?.85:.7)*(trial?1+(tier-1)*.16:1)*(omen?.hit||1),affix:omen?boss?run.omen>3?traits.keeper:undefined:traits.guard:undefined,bg}).grip=solo?1:{Dungeon:1.8,Heroic:2.2,Raid:2.2,Battleground:1.7}[mode]||1
 }
 run.between=0;for(const f of friends)if(f.down)rise(f);updateNear()
 if(wave>0){let b=nearestEnemy();if(b)yaw=Math.atan2(b.x-p.x,p.z-b.z)}
 announce(mode==='Dungeon'?ruins[i]:mode==='Vault'?shrineNames[i]:mode+' · Tier '+tier+(run.omen?' · Omen '+run.omen:''),(solo?'Solo':'Party ready')+' · Wave '+(wave+1)+' of '+total)
}
function victory(){
 if(run.night)return nightVictory()
 if(run.arena)return arenaVictory()
 if(run.proving)return provingVictory()
 if(run.rift)return riftVictory()
 const {i,mode,tier}=run;run.done=true
 p.wins[mode]=(p.wins[mode]||0)+1;witness('win',null,{i,echo:!!run.echo})
 // A named weapon is shown after the other reward, in a moment of its own.
 p.hp=st.maxHp;let item,more='',second=null
 if(mode==='Vault'){
  earn(.08*need(Math.min(p.level,levels[i+1]-1)),45+i*8)
  const road=roadPiece(p,i);if(road&&p.level===60)more=' You also won '+loot(road).name+'.'
  item=p.level===60?rollSet(Math.min(i+1,p.maxTier),.39):loot(road||{level:Math.min(p.level+2,levels[i+1]),rarity:Math.random()<.23?3:2})
  const arm=roadArm(p,i,.5);if(arm)more+=' You also won '+(second=loot(arm)).name+'.'
  more+=' The hidden keeper has fallen.'
  if(wordParts(p,i)===1&&learnWord(p,i,2))more+=' On the wall behind it you read the second part of your word. It is '+wordSaid(p,i)+' now. '+wordBook[i].does(1)
  else if(!wordParts(p,i)&&p.level>=8)more+=' There are letters on the wall behind it. They mean nothing to you yet.'
 }else if(mode==='Dungeon'&&!i){
  const v=vale(p),xp=Math.max(65,dungeonShare(p.level)*need(Math.min(p.level,levels[1]-1)))
  objective(0,'dungeon');v.pell=v.refill=true;run.first=!mantle(p)
  if(p.progress[0]===7){run.chapter=true;finishChapter(0,false)}
  earn(xp,27);item=mantle(p)
  if(run.first){item=give(p,{slot:'back',rarity:3});Object.assign(item,{name:'Dawnbroken Mantle',lean:undefined,look:'shardclasp',ilvl:p.level+12});adopt(p,item);changes=true}
  else{temper(p);item=loot({level:Math.min(p.level,levels[1]-1),rarity:Math.random()<.12?3:2});more=' Your mantle was tempered to item level '+mantle(p).ilvl+'.'}
  const arm=roadArm(p,0);if(arm)more+=' '+keepers[0]+' also dropped '+(second=loot(arm)).name+'.'
  if(!run.drank)bounty({type:'delve'},0)
  const relic=!run.first&&relicDrop(p,0,'keeper',.12)
  if(relic){loot({relic:relic.id});more+=' '+keepers[0]+' also dropped '+relic.n+'.'}
 }else if(mode==='Dungeon'){
  objective(i,'dungeon')
  if(finishChapter(i,false,'dungeon'))run.chapter=true
  earn(Math.max(65,dungeonShare(p.level)*need(Math.min(p.level,levels[i+1]-1))),(levels[i]+8)*3)
  if(!run.drank)bounty({type:'delve'},i)
  const relic=relicDrop(p,i,'keeper',.12)
  if(relic){loot({relic:relic.id});more+=' '+keepers[i]+' also dropped '+relic.n+'.'}
  item=loot(roadPiece(p,i)||{level:Math.min(p.level,levels[i+1]-1),rarity:Math.random()<.08?3:2})
  const arm=roadArm(p,i);if(arm)more+=' You also won '+(second=loot(arm)).name+'.'
 }else{
  p.gold+=130*tier;p.marks=(p.marks||0)+markGain[mode];more+=' '+markGain[mode]+(markGain[mode]===1?' order mark':' order marks')+' earned.'
  if(mode==='Tower'){p.floors++;if(p.floors===1){give(p,{slot:'back',rarity:3}).name='Spirewalker’s Cape';more+=' Your first ascent also earned the Spirewalker’s Cape.'}}
  if(p.legend===1&&mode==='Tower'){p.legend=2;more+=' The forge awaits a heroic victory.'}
  else if(p.legend===2&&mode==='Heroic'){p.legend=3;p.sun=0;more+=' Seek the sun fragment in a raid or tower.'}
  const seeking=p.legend===3&&(mode==='Raid'||mode==='Tower')
  if(seeking&&seekSun(p)){item=loot({rarity:4});p.legend=4}
  else item=rollSet(tier,chance[mode]+omenScale(run.omen||0).drop)
  if(seeking&&p.legend===3)more+=' No sun fragment this time. '+sunText(p.sun)
  if(run.omen){
   const pay=omenScale(run.omen);p.marks+=pay.marks;more+=' The omen adds '+pay.marks+'.'
   // The rank counts first, so a relic won with it arrives at its full strength.
   const best=bestOmen(p)
   if(clearOmen(p,mode,run.omen)){p.caches=(p.caches||0)+1;omenPicks[mode]=openOmen(p,mode,p.maxTier);const won=gale(tier);if(won)more+=' You also won '+won.name+'.';more+=' Omen '+run.omen+' is broken. You earn a keeper’s cache'+(bestOmen(p)>best?' and your relics can be tempered further.':'.')}
   const relic=omenRelic(p,run.omen)||strayRelic(p,pay.relic);if(relic){loot({relic:relic.id});more+=' '+relic.n+' dropped too.'}
  }
 }
 if(run.echo){
  more+=run.echo.finish()
  const ilvl=75+tier*10+(run.route==='hard'?5:0),slot=nextPiece(p,'hollowchoir',ilvl)
  if(slot){more+=' You also won '+item.name+'.';item=loot({suit:'hollowchoir',slot,ilvl})}
 }else if(p.level===60&&ofMode(mode)){
  const won=luckyPiece(p,ofMode(mode),75+tier*10)
  if(won){if(item.rarity===4)more+=' You also won '+loot(won).name+'.';else{more+=' You also won '+item.name+'.';item=loot(won)}}
 }
 const arm=p.level===60&&(run.echo?'hollowchoir':armOfMode(mode)),drop=arm&&luckyArm(p,arm,75+tier*10);if(drop)more+=' You also won '+(second=loot(drop)).name+'.'
 if(mode==='Raid'||mode==='Heroic'||mode==='Battleground')more+=weekGoal({type:{Raid:'raid',Heroic:'heroic',Battleground:'field'}[mode],i,them:run.crawl?.score?.[1]})
 const bets=settleBets(p,run.boast);if(bets)more+=bets.text
 save();sting('victory');run.result={item,more,show:[item,second]};uiTick();results()
}
// Set pieces and legendaries get their own moment before the reckoning.
let shown=null
function reveal(item,then){
 if(!item||!(item.cape||item.tier||item.suit||item.arm||item.rarity===4||item.fable)||shown===item)return false
 shown=item;display('toast',false);resetInput()
 const was=screen;screen='dialog';holdFocus();display('panel',true)
 const beat=k=>{if(k==='gather')playSound('omen',p);else if(k==='strike'){sound('loot3');sting('level')}}
 if(!unveil($('#panel'),{p,item,look,set:item.tier?orders[item.tier-1]:troves[item.suit]?.n||arsenal[item.arm]?.n||'',ring:beat,buttons:btn('unveil-1','Wear it','btn')+btn('unveil-0',item.cape||item.look==='proven'?'Not now':'Keep in bag')})){screen=was;display('panel',false);return false}
 unveiled=then;return true
}
let unveiled=null
function endReveal(wear){
 const then=unveiled,item=shown;unveiled=null
 if(wear&&item.cape){craft(p).cape=item.cape;showCape(p);sound('equip');gearChanged()}
 else if(item.look==='proven'){if(wear){p.transmog.weapon=provenId;sound('equip')}save()}
 else if(wear){offer=item;wearOffer();save()}
 if(then)then();else closePanel()
}
function results(){
 if(run.crawl&&run.first){run.crawl.reward();boon();return}
 while(run.result.show.length)if(reveal(run.result.show.shift(),results))return
 const {item,more}=run.result,better=!item.tier&&!item.suit&&p.inventory.includes(item)&&!p.gear[item.slot]?.tier&&!p.gear[item.slot]?.suit&&p.gear[item.slot]?.rarity!==4&&item.ilvl>(p.gear[item.slot]?.ilvl||0)
 dialog('Victory','<h2>'+ (run.mode==='Dungeon'?ruins[run.i]:run.mode==='Vault'?shrineNames[run.i]:run.mode+' · Tier '+run.tier+(run.omen?' · Omen '+run.omen:''))+'</h2><div class="tile prize">'+picture(p.cls,item)+'<b style="color:'+rarityColor[item.rarity]+'">'+item.name+'</b><p>Item level '+item.ilvl+' · '+(item.lean?leanText(p,item)+' · ':'')+(better?'+'+(item.ilvl-(p.gear[item.slot]?.ilvl||0))+' over what you wear.':p.gear[item.slot]===item?'Equipped.':'Added to your bag.')+more+'</p></div><div class="row">'+btn('return','Return to world','btn')+(better?btn('wear','Equip now'):'')+btn('replay','Play again')+(run.omen&&openOmen(p,run.mode,p.maxTier)>run.omen?btn('climb','Try Omen '+(run.omen+1)):'')+'</div>');hydrate($('#panel'))
}
function boon(){
 const item=mantle(p),worn=p.gear.back===item,n=Math.max(1,p.completed.length)
 display('boon',true)
 html('#boon',picture(p.cls,item)+'<span class="eyebrow">'+(worn?'Worn':'Torn from Cairnmaw’s jaw')+'</span><h2>'+item.name+'</h2><p>'+(worn?'One ray burns. Seven are dark. Each shard you recover will light another.':'The shard has set itself in the broken ring of an old sun.')+'</p><small>Epic cloak · Item level '+item.ilvl+' · +'+n+'% power and health, rising with every shard</small>'+(worn?btn('return','Return to Sunvale','btn'):btn('wear','Put it on','btn')));hydrate($('#boon'))
}
function wearBoon(){
 const item=mantle(p),j=p.inventory.indexOf(item);if(j<0)return
 p.inventory.splice(j,1);if(p.gear.back)p.inventory.push(p.gear.back);p.gear.back=item;showCape(p)
 restat();p.hp=st.maxHp;makePlayer();changes=false
 const at=new T.Vector3(p.x,1.35,p.z);for(let k=0;k<4;k++)spells.event({origin:at,target:at,hue:[1,9,6,1][k],height:1.3,action:2,start:t+k*.14,land:t+k*.14,end:t+1+k*.2,scale:1+k*.35})
 cue(model,3,1.5);flash(p,0xffd36c,4);sting('level');playSound('bell',p);save();boon();remark('Pell','That’s a piece of the sun on your back. Talan will want to see this.',6000)
}
function leaveRun(finish=true){
 if(!run)return
 const r=run;display('boon',false);stopScene();Object.assign(p,r.home);run=null;yaw=0;death=false;aggro=0;guard=0;cooldown.fill(0);rescueAt=0;fight.reset();restat()
 // Coming out into daylight is a breather. Nobody is waiting behind the door.
 ambushAt=Math.max(ambushAt,t+75)
 makePlayer();populate();refreshUI();closePanel();save()
 if(finish&&r.chapter)cinematic(r.i,true)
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
 cast(k)
 if(k===4||ui!=='play'||screen||death||held()||!target?.m||target.wait||target.locked)return
 const to=Math.atan2(target.x-p.x,target.z-p.z)
 if(t-rollAt>=rollTime)p.angle=to
 if(!drag?.len&&astray(Math.PI-to-yaw-swing,dist(p,target),cameraDist,Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect))){if(autoTurn<=t)spin=0;autoTurn=t+1.3;pressed=true}
}
const earlyBy=.45
function cast(k){
 if(ui!=='play'||screen||death||held()||p.level<unlock[k])return
 const wait=Math.max(cooldown[k],k!==3&&k!==4&&k>0?castLock:0)-t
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
 // A blow asked for in the middle of a roll follows as the hero stands.
 if(t-rollAt<rollTime){rollCast=k;return}
 if(!target)select(nearestEnemy())
 if(!target||target.locked)return notify('Select an available enemy.')
 const reach=Math.max(range(),s.leap?14:s.reach||0)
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
  scene.add(e.zone);e.resolve=t+(a===3?1.55:2.35);cue(e.m,2,(e.resolve-t)/.48)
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
 if(e.boss&&e.grip>1&&e.breath&&t>e.breathing+.3)e.breath=false
 if(e.boss&&e.grip>1&&t>=(e.roarAt??=t+8)-2.6&&!e.breath){
  // Every roar follows its warning by the same time. A stun or another attack starts the breath again.
  e.breath=true;e.roarAt=t+2.6;floatAt(e,'Draws a deep breath','#ffd38a',4.4);cue(e.m,2,.4)
 }
 if(e.breath)e.breathing=t
 if(e.boss&&e.grip>1&&t>=e.roarAt){
  e.breath=false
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
// The corner picture is the hero as they stand. The painting of their class waits there until it is taken.
let mug={}
const myFace=()=>mug.of===model&&mug.url?'background-image:url('+mug.url+');background-size:cover;background-position:center':portrait(p.cls)
function sit(){
 const f=model?.userData.figure
 if(!f||mug.of===model||renderer instanceof SoftwareRenderer||death||ui!=='play')return
 if(mug.next!==model){mug.next=model;mug.at=t+.7}
 if(t<mug.at||t<castLock||model.userData.rig.gait>.3)return
 mug={of:model,url:likeness(model)};$('#face').style.cssText=myFace()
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
// The class resource sits under the health bar, with lasting effects beside it.
function drawResource(){
 const r=fight.kit.res;let el=$('#resource')
 if(!el){$('#player .bar').insertAdjacentHTML('afterend','<span id="resource"></span>');$('#hud').insertAdjacentHTML('beforeend','<div id="boons" aria-hidden="true"></div>');el=$('#resource')}
 if(!el?.style)return
 el.hidden=p.level<3;el.className=r.pips?'pips':'';el.style.setProperty?.('--res',r.colour)
 el.innerHTML=(r.pips?'<i></i>'.repeat(r.max):'<i></i>')+'<small>'+r.name+'</small>'
}
// Companions and anyone under protection. A healer taps a name to choose who is mended first.
let partyText=''
// Which cards are open and which have folded into a badge.
const quiet=new Quiet(),shut='<em data-fold aria-label="Hide" role="button">×</em>'
let askedParty=0,askedSkills=0
// The left column stacks from the objective down, so no card ever covers another.
let taskBox=null
function stackCards(){
 let above=$('#objective')
 if(!above?.offsetHeight||run?.crawl?.cine){$('#notice').style.top='';return}
 for(const id of ['#event','#bark','#gain','#party']){
  const el=$(id);if(!el||el.hidden||!el.offsetHeight)continue
  if(id==='#party'&&opts.hand){
   // The skills are on this side, so the companions move across, under the map and the tools.
   const low=[$('#radar'),$('#shortcuts')].map(o=>o?.getBoundingClientRect?.().bottom||0)
   el.style.top=Math.max(...low)+18+'px';continue
  }
  // Badges sit side by side. Open cards stack.
  const small=o=>o.classList.contains('badge')||o.classList.contains('folded')
  if(small(el)&&small(above)){el.style.top=above.offsetTop+'px';el.style.left=above.offsetLeft+above.offsetWidth+8+'px'}
  else{el.style.top=above.offsetTop+above.offsetHeight+6+'px';el.style.left=''}
  above=el
 }
 // On a short screen the companions sit two or three abreast, clear of the thumb below them.
 const el=$('#party'),pad=$('#stick');
 if(el?.offsetHeight&&pad?.offsetHeight&&!el.classList.contains('folded')){
  const n=el.querySelectorAll('button').length,row=el.children[0].offsetHeight+4,room=pad.offsetTop-12-el.offsetTop,wide=[1,2,3].find(k=>Math.ceil(n/k)*row-4<=room)||3
  el.classList.toggle('pair',wide===2);el.classList.toggle('trio',wide===3)
  // Where even one row will not fit, they stand beside the stick instead.
  const tight=Math.ceil(n/wide)*row-4>room,side=opts.hand?'right':'left',beside=pad.offsetWidth+26+(opts.hand?innerWidth-pad.offsetLeft-pad.offsetWidth:pad.offsetLeft)
  el.style.left=el.style.right=''
  if(tight){el.classList.remove('trio');el.style[side]=beside+'px';el.style.top=innerHeight-34-n*row+'px'}
 }
 // The objective's marker keeps off its own card.
 const card=$('#objective');taskBox=[card.offsetLeft,card.offsetTop,card.offsetLeft+card.offsetWidth,card.offsetTop+card.offsetHeight]
 // Upright, the chapter banner sits under that column, and under the buttons where the screen is narrow.
 const banner=$('#notice'),foot=Math.max(above.offsetTop+above.offsetHeight,innerWidth<480?$('#shortcuts')?.getBoundingClientRect?.().bottom||0:0)+10
 banner.style.top=innerHeight>innerWidth&&foot>innerHeight*.39&&!held()&&!run?.crawl?.cine?foot+'px':''
}
function tickParty(){
 const list=allies(),wide=partyOpen(list,{fight:t<aggro||!!target?.enemy,run:!!run,away:opts.away,always:opts.words,asked:t<askedParty})
 const h=!wide&&list.length?'<button data-act="company" class="badge'+(needy(list)?' low':'')+'" aria-label="Show your companions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.4"/><path d="M2.800 20c.3-4 2.600-6.300 6.200-6.300s5.900 2.300 6.200 6.300M15.500 5a3.300 3.300 0 0 1 0 6.200M17.500 14c2.300.8 3.600 2.800 3.800 6"/></svg></button>':list.map((f,j)=>{
  const share=f.down?0:f.hp/f.max
  return '<button data-act="ward-'+j+'" class="'+(f===ward||f.covered>t?'chosen ':'')+(f.down?'down':share<.35?'low':'')+'" aria-label="'+f.name+', '+Math.round(share*100)+'% health"><b>'+f.name+'</b><small>'+(f.down?'Down '+Math.ceil(f.down-t):f.ally==='Ward'?'Protect':f.ally)+'</small><i style="width:'+Math.round(share*100)+'%"></i></button>'
 }).join('')+(list.some(f=>f.ally!=='Ward')?'<button data-act="order" class="order" aria-label="Party order: '+plan+'. Tap to change"><b>'+plan+'</b><small>Order</small></button>':'')+(list.length?shut:'')
 let el=$('#party');if(!el){if(!list.length)return;$('#stick').insertAdjacentHTML('beforebegin','<div id="party"></div>');el=$('#party')}
 if(!el?.style)return
 if(h!==partyText){partyText=h;html('#party',h)}
 el.classList?.toggle('folded',!wide&&!!list.length)

}
let boonText=''
function tickResource(){
 const el=$('#resource'),r=fight.kit.res,full=fight.full
 if(!el?.children)return
 if(r.pips)for(let j=0;j<r.max;j++)el.children[j].style.setProperty('--fill',cl(fight.res-j,0,1))
 else el.children[0].style.setProperty('--fill',fight.res/r.max)
 el.classList.toggle('full',full)
 const boons=[]
 if(fight.shield>0)boons.push(['Shield '+Math.ceil(fight.shield),'#8fe6ff'])
 const seen=new Set()
 for(const b of fight.buffs)if(b.end>t&&!seen.has(b.stat)){seen.add(b.stat);boons.push([({pow:'Power',haste:'Haste',crit:'Critical',leech:'Drain',def:'Resist',pet:'Pack'}[b.stat])+' '+Math.ceil(b.end-t),'#ffdf8a'])}
 for(const k in fight.free)boons.push([k==='next'?'Next skill is free':fight.skill(+k).n+' is free',r.colour])
 for(const k in fight.boost)boons.push([fight.skill(+k).n+' +'+Math.round(fight.boost[k]*100)+'%',r.colour])
 const h=boons.slice(0,4).map(([n,c])=>'<span style="--tone:'+c+'">'+n+'</span>').join('')
 if(h!==boonText){boonText=h;html('#boons',h)}
}
const radar=$('#compass').getContext('2d')
const skyIcons={sun:'M12 7a5 5 0 1 0 .01 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2',moon:'M20 14A9 9 0 1 1 10 4a7 7 0 0 0 10 10z',rain:'M7 14a5 5 0 1 1 1-9 6 6 0 0 1 11 3 3 3 0 0 1-1 6zM8 17l-1 4m6-4-1 4m6-4-1 4',storm:'M7 14a5 5 0 1 1 1-9 6 6 0 0 1 11 3 3 3 0 0 1-1 6M13 11l-3 6h4l-2 6',snow:'M12 2v20M3 7l18 10M3 17 21 7M9 3l3 3 3-3M9 21l3-3 3 3',haze:'M3 7h13m3 0h2M3 12h4m3 0h11M3 17h11m3 0h4'}
let skyShown=''
function showSky(){
 const kind=climate.report.kind,name=run?'':({rain:'rain',storm:'storm',firestorm:'storm',snow:'snow',blizzard:'snow',mist:'haze',dust:'haze',ash:'haze'})[kind]||(climate.night>.6?'moon':'sun')
 if(name===skyShown)return
 skyShown=name;$('#sky').hidden=!name
 if(name)html('#sky','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+skyIcons[name]+'"/></svg>')
}
let watchAt=0,sunUp=null,snared=0,betList=[]
function hunterModel({tier,...q}){const g=dressed({...q,gear:q.gear||Object.fromEntries(slots.map(s=>[s,{slot:s,tier,rarity:3,level:60}]))});g.scale.multiplyScalar(1.12);return g}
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
 if(s!==task){html('#objective',s);task=s}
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
 if(story){$('#event').classList?.toggle('badge',!quiet.open('event',story.name+story.goal,t,{always:opts.words}));text('#event b',story.name);text('#event span',story.goal+' · '+story.metres+' m');$('#event i').style.transform='rotate('+story.turn+'rad)'}
 showSky()
 const warning=near.find(e=>e.zone&&!e.minor)||near.find(e=>e.zone&&e.warn)||near.find(e=>e.zone)
 const winded=!warning&&near.find(e=>e.winded>t&&e.active&&!e.minor)
 text('#telegraph',run?.echo?.warning()||(winded?winded.name+' is winded · Strike now':warning?warning.minor?warning.warn:warning.warn&&warning.warn+(warning===target&&warning.pattern!==2&&fight.ready(6)?', or break it with '+fight.skill(6).n:'')||['Heavy strike · Leave the circle','Shockwave · Move away','Sanctuary · Stay in the green ring','Flash fire · Move now'][warning.pattern]+(warning===target&&warning.pattern!==2&&fight.ready(6)?', or break it with '+fight.skill(6).n:''):run?.crawl?.warning()||''))
 $('#telegraph').classList.toggle('open',!!winded||!!run?.crawl?.exposed())
 text('#shieldTime',guard>t?'Guard '+Math.ceil(guard-t)+'s':'')
 $('#telegraph').classList.toggle('shelter',warning?.pattern===2)
 display('ride',!run&&!held()&&(!harvest.job||harvest.job.skill==='hunt')&&t>aggro&&!target?.enemy&&myMount(p)!=null);$('#ride').classList.toggle('on',!!steed)
 const rest=cl(1-(t-rollAt)/rollRest,0,1),roller=$('#dodge')
 roller.classList.toggle('resting',rest>0);roller.style.setProperty('--angle',rest*360+'deg')
 let hiding=false
 $('#combat').childNodes.forEach((b,k)=>{
  let x=p.level<unlock[k]?'Lv '+unlock[k]:cooldown[k]>t?Math.ceil(cooldown[k]-t)+'':''
  if(b.firstChild.textContent!==x)b.firstChild.textContent=x
  const remain=k>0?cl((cooldown[k]-t)/(k?fight.cd(k):1),0,1):0
  const lock=p.level<unlock[k]
  b.classList.toggle('locked',lock)
  if(remain||b.classList.contains('cooling'))b.style.setProperty('--angle',remain*360+'deg')
  b.classList.toggle('cooling',remain>0)
  b.classList.toggle('lit',(k===0&&!!target)||k>0&&(k===queued||k===early?.k)||k===6&&!!warning&&warning===target&&warning.pattern!==2&&fight.ready(6))
  b.classList.toggle('poor',k>0&&!lock&&!remain&&!fight.canPay(k))
  const away=tucked(k,{all:opts.spread||t<askedSkills,health:p.hp/st.maxHp,breakable:!!warning&&warning===target&&warning.pattern!==2,fight:t<aggro&&!!target?.enemy,ready:!lock&&!remain,chosen:k===queued})
  b.classList.toggle('tucked',away);if(away&&!b.hidden)hiding=true
  b.classList.toggle('primed',k>0&&!lock&&!remain&&(fight.isFree(k)||!!fight.boost[k]||k===8&&fight.ripe(8)||k===5&&fight.full&&!!fight.skill(5).all))
 })
 display('spread',hiding)
}
// What the button by the thumb would do here. The thing being followed comes first.
function offerUse(aim){
 const want=e=>dist(e,p)+(e.paws?4:e.folk?1.6:0)-(e===aim?4:0)
 looting=run&&!run.deep?run.crawl?.use()||null:run?.crawl.use()||near.filter(e=>e.poi&&e.poi!=='shoal'&&!e.dead&&!e.mute&&!e.duty&&dist(p,e)<4.8&&usable(p,e,!!target||t<aggro)).sort((a,b)=>want(a)-want(b))[0]
 if(!run)looting=requestUse(p,entities,()=>openPanel('Requests'))||bondUse(p,entities,()=>openPanel('Bonds'))||looting
 if(run?.deep&&!looting&&harvest.h.shore(p)&&!harvest.job){const e=near.filter(e=>e.poi==='shoal').sort((a,b)=>dist(a,p)-dist(b,p))[0];if(e&&dist(e,p)<8)looting={x:p.x,z:p.z,prompt:harvest.refuse(e)?e.name+' · Fishing '+skillGates[e.i]:'Fish here',use:()=>harvest.begin(e)}}
 if(!run&&p.standing?.task)looting=townUse(p,townGoal(p,entities,lodging,living.fest),()=>openPanel('Standing'))||looting
 if(!run&&canCast(p,here())&&(!looting||fishingGoal(p)))looting={x:p.x,z:p.z,prompt:'Fish here',use:()=>{const e=near.find(e=>e.poi==='shoal'&&e.i===here());fishingGoal(p)?openPanel('Fishing'):e&&harvest.begin(e)}}
}
// The hero walks over to what was tapped and does it there. Any steering, skill or fight calls it off.
let trip=null,aim=null
function goTo(e,act,stop=isNode(e)?4:e.folk||e.cls!=null?2.6:3.4){
 harvest.stop();trip=null
 if(dist(p,e)<=Math.max(stop+.1,act?4.7:0))return act?.()
 select(null);trip={e,act,stop,best:1e9,since:t}
}
function walkOver(dt){
 const {e,act,stop}=trip,d=dist(p,e)
 if(e.dead||e.away||e.wait){trip=null;return false}
 if(d<trip.best-.3){trip.best=d;trip.since=t}
 const on=d>stop+.05&&chase(p,e,6.6,dt,stop);p.angle=Math.atan2(e.x-p.x,e.z-p.z)
 if(d<=stop+.1){trip=null;act?.();return false}
 if(t-trip.since>2){trip=null;if(d<4.7&&act)act();else notify('The way is blocked.');return false}
 return on
}
// A ring on the ground around what the hero is walking to or working on.
function ringAim(){
 const e=trip?.e||(harvest.job?.skill==='hunt'?null:harvest.job?.e)
 if(aim&&(aim.e!==e||aim.ring.parent!==scene)){remove(aim.ring);aim=null}
 if(!e||e.spent)return
 if(!aim){const o=ring(new T.Color(e.skill?craftSkills[e.skill].tint:'#ffd98a').getHex(),1.25,.8);scene.add(o);aim={e,ring:o}}
 aim.ring.position.set(e.x,(e.poi==='shoal'?e.water??2.42:ground(e.x,e.z))+.1,e.z);aim.ring.scale.setScalar((e.skill==='wood'?1.15:1.45)+.07*Math.sin(t*5))
}
const useText=e=>e.prompt||(news.has(e)&&'Talk to '||e.verb&&e.verb.trim()+' '||({guide:'Talk to ',find:'Collect ',herb:'Gather ',chest:'Open ',cave:'Enter ',scout:'Survey ',camp:'Rest at ',rescue:e.empty?'Search ':'Help ',vault:'Inspect ',folk:'Talk to ',drain:'Enter '})[e.poi])+e.name.replace(/^(The|An?|Claw) /,a=>a.toLowerCase())
// What lies under a finger: the closest enemy, person, place, tree, rock or shoal. A tree answers all the way up.
function under(x,y){
 let best=null,score=1e6
 for(const e of t<aggro?near:[...near,...fallen.filter(f=>f.body?.m&&!f.gone&&!f.body.done).map(f=>f.body)]){
  if(!e.m||e.wait||(!e.enemy&&!e.poi))continue
  if(dist(p,e)>4.8&&(e.secret&&!e.found||e.poi==='dig'&&!p.trail?.won))continue
  const tall=e.skill==='wood'&&!e.spent
  for(const h of tall?[.97,2.3,3.6]:[e.boss?2:e.poi==='shoal'?(e.water??2.4)+.05-(e.water==null?e.m.position.y:0):.97]){
   vec.set(e.x,e.m.position.y+h,e.z).project(camera)
   if(vec.z>1||vec.z<0)continue
   const d=Math.hypot((vec.x+1)*.5*innerWidth-x,(1-vec.y)*.5*innerHeight-y)
   if(d<Math.max(30,innerHeight*(e.boss?2.4:1.3)/Math.max(1,camera.position.distanceTo(e.m.position)))&&d<score){best=e;score=d}
  }
 }
 return best
}
const enter=e=>{looting=e;interact()}
const inspect=e=>notify(isNode(e)?harvest.examine(e):e.enemy?e.name+': level '+e.level+', '+Math.ceil(e.hp)+' of '+e.max+' health.':e.name+', '+Math.round(dist(p,e))+' metres away.',4200)
function work(e,o){if(o?.keep&&e.spent)e=harvest.next(e)||e;const no=harvest.refuse(e,o?.method);no?notify(no,2600):goTo(e,()=>harvest.begin(e,o))}
// Every choice for what is under the finger. The first is what a tap does.
const menu=new Choices({get root(){return $('#play')},sound,find(x,y,ask){
 if(ui!=='play'||screen||walled()||death||held()||t<aggro||target?.active)return null
 const e=under(x,y);if(!e||e.secret&&!e.found||ask)return e&&!(e.secret&&!e.found)?[]:null
 if(e.poi==='body')return [['Skin',e.name,craftSkills.hunt.tint,()=>goTo(e,()=>harvest.skin(e),2.6)],['Walk here','','',()=>goTo(e,null,2.4)]]
 const node=isNode(e),tone=e.enemy?'#ffd84a':e.folk||e.cls!=null?'#ffe98a':'',list=[]
 if(node){
  const s=craftSkills[e.skill]
  for(const {0:verb,1:what,2:o} of harvest.choices(e))list.push([verb,what,s.tint,()=>{craft(p).chose=1;work(e,o)}])
  list.push(['Examine',e.name,s.tint,()=>inspect(e)],['Open',s.n,s.tint,()=>openPanel('Trades',e.skill)])
 }else{
  if(e.pal)list.push(['Pet',e.name,tone,()=>goTo(e,e.use,2)])
  else if(e.enemy)list.push(['Attack',e.name,tone,()=>select(e)])
  else if(!e.mute&&!e.duty&&dist(p,e)<45&&usable(p,e,false)){const {0:verb,1:what=''}=useText(e).split(/ (?=[^ ]*[A-Z])(.*)/s);list.push([verb,what,tone,()=>goTo(e,()=>enter(e))])}
  list.push(['Examine',e.name,tone,()=>inspect(e)])
 }
 list.splice(-1,0,['Walk here','','',()=>goTo(e,null,2.4)])
 return list
}})
function guideTick(){
 if(offer&&(t>offerUntil||!p.inventory.includes(offer)))offer=null
 // The offer waits its turn while someone is being heard.
 const heard=!$('#bark').hidden||!!(target&&p.progress[0]<3&&!p.trial)
 if(offer&&heard)offerUntil=Math.max(offerUntil,t+8)
 display('gain',!!offer&&!heard)
 if(offer){const up=offer.ilvl-(p.gear[offer.slot]?.ilvl||0),swap=leanSwap(p,p.gear[offer.slot],offer);const line=shut+picture(p.cls,offer)+'<small>Better gear</small><b>'+offer.name+'</b><span>+'+up+' item level · Equip</span>'+(swap.length?'<small class="swap">'+swap.map(s=>'<i class="'+(s[0]==='+'?'more':'less')+'">'+s+'</i>').join('')+'</small>':'');if($('#gain').dataset.item!==line){$('#gain').dataset.item=line;html('#gain',line);hydrate($('#gain'))}}
 const next=$('#notice').textContent||run||looting||offer&&!heard?'':nextLesson(p,{region:here(),loot:p.inventory.length>0&&!offer,fighting:!!target&&dist(p,target)<range()+2,busy:!!target||t<aggro})
 if(next!==hint){hint=next;$('#coach').className='at-'+hint;$('#hud').dataset.hint=hint}
 text('#coach',direction(hint,keyboard,fight.skill(1).n))
}
// A marker over the objective, or an arrow at the edge when it is out of view.
function wayfind(){
 const el=$('#way'),d=goal?dist(p,goal):0
 const on=!!goal&&!target&&d>4.7
 el.hidden=!on;if(!on)return null
 vec.set(goal.x,ground(goal.x,goal.z)+3.2,goal.z).applyMatrix4(camera.matrixWorldInverse)
 const at=bearing(vec,camera.aspect,camera.fov,innerWidth,innerHeight)
 // It drops just below the objective card instead of printing over it.
 const rise=at.edge?20:40
 if(taskBox&&at.x>taskBox[0]-16&&at.x<taskBox[2]+16&&at.y>taskBox[1]&&at.y-rise<taskBox[3])at.y=taskBox[3]+rise+4
 el.style.transform='translate('+Math.round(at.x)+'px,'+Math.round(at.y)+'px) translate(-50%,'+(at.edge?-50:-100)+'%)'
 el.classList.toggle('afar',at.edge);el.lastElementChild.style.transform='rotate('+(at.edge?at.turn:Math.PI/2)+'rad)'
 text('#way span',Math.round(d)+' m');return at
}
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
  if((innerHeight>innerWidth&&Y<(news.has(e)&&folded?205:300)&&X-len<innerWidth*.68)||(Y<65&&target&&Math.abs(X-innerWidth/2)<len+110)||(Y<(talking?190:136)&&X<innerWidth*.29+len)||(Y<125&&X>innerWidth-129-len)||(Y<63&&X>innerWidth-255-len)){e.label.hidden=true;continue}
  if(e!==target&&(Y>innerHeight-150&&(X-len<142||X+len>innerWidth-(innerHeight>innerWidth?142:210))||(Y<60&&X<innerWidth*.28)||(Y<100&&X>innerWidth-120)||placed.some(a=>Math.abs(X-a.x)<a.w+len&&Math.abs(Y-a.y)<23))){e.label.hidden=true;continue}
  placed.push({x:X,y:Y,w:len})
  e.label.classList.toggle('chosen',target===e);e.label.classList.toggle('news',news.has(e))
  if(e.enemy){let b=e.label.firstChild.nextSibling;b.style.width=Math.max(1,e.hp/e.max*100)+'%';b.hidden=e.hp===e.max&&target!==e}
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
 return '<div class="flow"><h3>Find your way</h3><p>Move with your left thumb. Drag anywhere on the world to turn the camera. Pinch to move it closer or further away. The gold marker and the ring on the map lead to your objective. Tap the quest to open the journal, where every quest shows its reward and has a Follow button. A gold mark over somebody, or beside them on the round map, means they have a quest or news for you. Use Match field companions there to recruit two allies for outdoor hunts.</p><h3>Use the map</h3><p>Tap the round map to see the land around you. Drag it, pinch it, and tap a marker or any open ground to be led there. World map travels between lands.</p><h3>Trade</h3><p>Smiths and traders in every town buy and sell. The market has new stock every day and at every level. Anything you sell can be bought back. Spare gear can also be broken down into supplies, and towns buy supplies you do not need. Lock a piece in your bag and it is never sold or broken.</p><h3>Fight</h3><p>Tap an enemy or the crossed swords to approach and attack. Your basic attack repeats in range. Tap the enemy’s health bar to stop. The blue bar shows when your next automatic attack is ready. Use the smaller buttons as they recharge. The bar under your health is your class’s own resource. Some skills fill it and stronger ones spend it. You have four attack skills by level 10, and the fourth costs nothing. Press one a moment early and it follows by itself. A bright ring means a skill would hit harder right now. New skills also arrive at levels 20 and 35. Talents explains each one. Raise your guard just before a heavy strike to block all of it, or break the strike with your level 20 skill. Move out of red circles before a heavy strike. Stay inside a green ring to recover health. Tap the roll button to dodge in the direction you are moving. A well-timed roll slips through any blow.</p><h3>Fight together</h3><p>Companions appear on the left with their health. Tap Order to change how they stand. Focus hits hardest. Gather makes them tougher and easier to heal. Spread protects them when a keeper draws a deep breath to roar. As a healer, tap a name to heal that companion first. As a tank, tap a name to rush over and take the blows for them.</p><h3>Climb the omens</h3><p>At level 60, Challenges offers omens for the Tower, Heroics and Raids on your highest armour tier. Each rank is harder and pays more. Enemy traits change every Monday.</p><h3>Grow stronger</h3><p>Open the bag to compare loot. For a faster campaign, open Menu and change Classic XP to Fast XP. Use the Outfitter on an equipped slot to buy an upgrade. Spend a talent point every two levels. Bounties in the journal pay as you hunt, and every third one earns a cache. Keepers and rare creatures drop relics that change how you fight. At 60, equip four pieces from one tier to unlock the next. Use Appearance to keep an older look or dye your armour. Each keeper you defeat leaves a mount, and the Stable in the Menu holds them all. Riding ends when a fight starts.</p><h3>Save and return</h3><p>Heroes save in this browser on this device. Clearing site data removes them, so use Back up heroes in the Menu now and then. Add Everreach to your Home Screen to play full screen and offline. An interrupted challenge returns you to the field. Use landscape view. On a keyboard use WASD to move, Shift to roll, Q and E to turn, Space to attack, 1 to 7 for skills, F to interact, R to ride and G to wear a better item.</p></div>'
}
// Everything there is to do, each with the trail that leads there: this land's work first, then what waits elsewhere.
const againPay='Experience, gold and rare gear'
function questList(){
 const i=here(),out=[],add=(kind,id,at,tag,n,line,to,on,pic,pays)=>out.push({kind,id,at,tag,n,line,to,on,pic,pays})
 const chapterGift=j=>payText(chapterPay(j),tints[j].name+' dye',landArm(j)&&!hasArm(p,landArm(j))&&p.level>=levels[j]?armName(landArm(j),p.cls):'weapon'),firstWin=j=>payText(null,mounts[j].name+' to ride',tints[j+8].name+' dye',landArm(j)&&!hasArm(p,landArm(j))?armName(landArm(j),p.cls):'')
 const loose=!following(p),story_=storyTask(i);add('story',0,i,againLeads(p,i)&&story_[0]===encores[i].name?'Second chapter':'Story',story_[0],story_[1],story_[2],loose,'lantern',p.trial?'':p.progress[i]<8?chapterGift(i):againLeads(p,i)&&story_[0]===encores[i].name?againPay:story_[0]==='Keeper hunt'?firstWin(i):story_[1].startsWith('Until then')?'The rewards of the quests below':'')
 if(againOpen(p,i)&&!againDone(p,i)&&!againLeads(p,i)&&ninthAt(p)!==i)add('second',i,i,'Second chapter',encores[i].name,'Something the first chapter left behind',pos(i),false,'lantern',againPay)
 const side=(j,near)=>{const q=contract(p,j);if(q.done||!near&&!p.contracts?.[j])return;const {0:n,1:line,2:to}=sideTask(j);add('side',0,j,'Side quest '+(q.step+1)+' of 5',n,line,to,!!p.trackSide&&(p.trackAt??i)===j,'book',payText(sidePay(j,q.step>3),q.step>3?'rare gear':'rare gear at the end'))}
 const hunt=(b,j)=>{const {0:n,1:line,2:to}=bountyTask(b);add('bounty',b.type,j,'Bounty',n,line,to,tracking('bounty',b.type,j),'purse',payText(bountyPay(b),p.level===60?'1 mark':'',(p.bountyDone||0)%3===2?'keeper’s cache':''))}
 const ask=(n,near)=>{
  const q=requests[n],s=p.requests||{},told=!!settled(p,n);if(s.visits?.[n]||!near&&!told&&s.active!==n)return
  const at=Math.floor(n/2),to=entities.find(e=>e.i===at&&e.poi===(told?'guide':q.site))
  add('request',n,at,'Request',q.title,told?'Tell '+q.speaker+' what you decided':'Help '+q.speaker+' · '+(to?.name||land[at]),to,s.active===n,'letter',payText(requestPay(p,at)))
 }
 side(i,true);for(const b of bounties(p,i))hunt(b,i);if(p.hunt?.task){const k=p.hunt.task;add('hunt',0,k.i,'Long hunt',(k.of-k.left)+' of '+k.of,huntLine(p),quarries()||pos(k.i),!!p.hunt.track,'hides',payText({gold:huntGold(p)},pointsFor((p.hunt.streak||0)+1)+' hunting points'))}ask(i*2,true);ask(i*2+1,true)
 const town=standing(p,i);if(town.rank>=4&&!p.standing[i].job)add('town','job',i,'Town work',townJobs[i].job,'Bring '+townJobs[i].cost+' '+townJobs[i].stock+' · You have '+owned(p,townJobs[i].stock),entities.find(e=>e.i===i&&e.poi===townJobs[i].site),p.standing.task==='job'&&p.standing.town===i,'hands',payText({gold:jobPay},'town trust'))
 for(let j=0;j<8;j++)if(j!==i){
  side(j);for(const b of p.bounties?.[j]||[])if(b.type==='parcel'&&b.to===i||tracking('bounty',b.type,j))hunt(b,j);ask(j*2);ask(j*2+1)
  if(againOpen(p,j)&&!againDone(p,j))add('chapter',j,j,'Second chapter',encores[j].name,'Waiting in '+land[j],pos(j),pinned(p)?.n===encores[j].name,'lantern',againPay)
  if(!p.trial&&p.progress[j]>0&&p.progress[j]<8)add('chapter',j,j,'Chapter '+(j+1),chapter[j],'Carry on in '+land[j],pos(j),pinned(p)?.n===chapter[j],'lantern',chapterGift(j))
 }
 stories.forEach((v,k)=>{const step=v.steps[p.pacts?.paths?.[k]];if(step){const to=entities.find(e=>e.i===step[0]&&e.poi===step[1]);add('bond',k,step[0],'Companion',v.name+' · Part '+(p.pacts.paths[k]+1)+' of 3',land[step[0]]+(to?' · '+to.name:''),to,p.pacts.active===k,'hands',p.pacts.paths[k]>1?'New move: '+bondMoves[k].name:'Part 3 teaches '+bondMoves[k].name)}})
 return out
}
function followQuest(n){
 const q=questList()[n];if(!q)return
 if(q.kind==='second'){p.lead=q.at;untrack(p)}
 else if(q.on||q.kind==='story'){if(q.kind==='story'&&q.on)delete p.lead;untrack(p)}
 else if(q.kind==='chapter'){if(q.tag==='Second chapter')p.lead=q.at;track(p,'pin',{...pos(q.at),n:q.n},q.at)}
 else track(p,q.kind,q.id,q.at)
 save();closePanel();uiTick();notify(q.on&&q.kind!=='story'?'Back to the story':'Following · '+q.n,2200)
}
const metres=to=>to?(d=>d<1000?d+'\u00a0m':(d/1000).toFixed(1)+'\u00a0km')(Math.round(dist(p,to))):''
function questLog(){
 const i=here(),list=questList(),{0:n,1:line,2:to}=nextTask(),free=following(p)
 const card=(q,k)=>'<div class="tile quest'+(q.on?' active':'')+'">'+pic(q.pic)+'<div><small>'+q.tag+(q.at!==i?' · '+land[q.at]:'')+(q.to?' · '+metres(q.to):'')+'</small><b>'+q.n+'</b><p>'+q.line+'</p></div>'+(q.on?'<span class="onIt">Following</span>':btn('follow-'+k,'Follow','edge','aria-label="Follow '+q.n+'"'))+(q.pays?'<p class="pays"><span>Reward</span> '+q.pays+'</p>':'')+'</div>'
 const all=list.map((q,k)=>[q,k]),mine=list.find(q=>q.on),near=all.filter(({0:q})=>q.at===i&&q.kind!=='bond'&&!q.on),far=all.filter(({0:q})=>(q.at!==i||q.kind==='bond')&&!q.on)
 return '<div class="tile following"><small>Following now</small><h3>'+n+'</h3><p>'+line+(to?' · '+metres(to):'')+'</p>'+(mine?.pays?'<p class="pays"><span>Reward</span> '+mine.pays+'</p>':'')+'<div class="row">'+(to?btn('Map','Show on map','btn'):'')+(free?btn('unfollow','Stop following'):'')+'</div></div><h3>'+(near.length?'Also in ':'Nothing else to do in ')+land[i]+'</h3><div class="list quests">'+near.map(({0:q,1:k})=>card(q,k)).join('')+'</div><small>'+(3-(p.bountyDone||0)%3)+' more '+(3-(p.bountyDone||0)%3===1?'bounty':'bounties')+' for the next keeper’s cache.</small>'+(p.caches?btn('caches','Open keeper’s cache · '+p.caches,'btn'):'')+tuck('far','Waiting elsewhere',far.length?'<div class="list quests">'+far.map(({0:q,1:k})=>card(q,k)).join('')+'</div>':'',far.length+(far.length===1?' quest':' quests'))
}
const lootTable=(list,from=()=>'')=>'<ul class="relics">'+list.map(r=>'<li class="'+(p.relics?.includes(r.id)?'have':'')+'"><b>'+r.n+'</b> · '+from(r)+r.slot+'<br>'+r.t+'</li>').join('')+'</ul>'
function journal(){
 let i=run?.i??here(),n=p.progress[i];const again=!run&&!!p.again?.includes(i)&&ninthAt(p)!==i,late=!again&&!run&&ninthOpen(p)&&(!ninthDone(p)||i===0),book=encores[i]
 const extra=run?[]:[byways.card(),riftCard(p,btn,i=>{const q=riftPlace(i);return heading(q.x-centres[i][0],q.z-centres[i][1])}),underCard(p),wordsmith.card(),dinnerCard(),strange.card(),byways.stoneCard()].filter(Boolean)
 return '<div class="split journal">'+(run?run.crawl?.notes?'<div class="flow">'+run.crawl.notes()+'</div>':'':'<div class="flow">'+questLog()+tuck('odd','Trails and strange things',extra.join(''),extra.length+' to look at')+'</div>')+'<div class="flow"><div class="chapterSeal" style="background-position:'+(i%2*100)+'% '+(Math.floor(i/2)*100/3)+'%"><span class="eyebrow">'+land[i]+(again?' · A second chapter':' · Chapter '+(late?9:i+1))+'</span><h2>'+(again?book.name:late?ninthName:chapter[i])+'</h2></div>'+tuck('tale','Read the chapter','<div class="story">'+(again?againDone(p,i)?againEnd(p,i):book.story:late?ninthDone(p)?ninthEnd(p):ninthStory:n===8?closing[i]+(remembered(p,i)?' '+remembered(p,i):''):story[i])+'</div>')+'<div class="list">'+(tales[i]||late||again?chapterSteps(p,again?againBook+i:late?ninth:i).map(s=>[s.text,s.done,s.now]):valeSteps.map((name,j)=>[name,n>=[3,6,7,8][j],n<[3,6,7,8][j]&&(!j||n>=[3,6,7,8][j-1])])).filter(({1:done,2:now})=>done||now).map(([name,done,now])=>'<div class="tile'+(now?' active':'')+'">'+(done?'✓ ':'◇ ')+name+'</div>').join('')+'</div>'+(!run?btn('companions',p.fieldParty?'Dismiss field party':'Match field companions'):'')+tuck('notes','Field notes and relics','<p>Look for a lost coffer '+way(i,'chest')+' of town, a rare creature in the '+way(i,'rare')+', a cave in the '+way(i,'cave')+' and a keeper in the '+way(i,'boss')+'. Defeat the rare creature to unlock a hidden vault '+way(i,'vault')+' of town.</p><div class="tile"><b>'+rare[i]+'</b>'+(p.rares.includes(i)?'Defeated':'Rare hunt')+lootTable([trophy(i)])+'</div><div class="tile"><b>'+keepers[i]+'</b>'+(p.bosses.includes(i)?'Defeated':'World boss · also in '+ruins[i])+lootTable(keeperTable(i))+'</div>')+tuck('legend','Your legendary weapon','<p>'+['Defeat a world boss at level 60.','Finish a tower run.','Win a heroic dungeon.','A sun fragment can now drop in any Tower or Raid. '+sunText(sunMissed(p)),'The forge is lit. Your legendary weapon is yours.'][p.legend]+'</p>',p.legend>3?'Yours':'Step '+(p.legend+1)+' of 5')+'<div class="row">'+btn('Journey','Challenges')+btn('Map','Map')+'</div></div></div>'
}
// From the Armoury to the chase: the gold marker for a keeper, or the right page of Challenges.
function huntArm(q,name){
 if(!q||run)return
 if(q.mode){selectedMode=q.mode;openPanel('Journey');$('.encounter')?.scrollIntoView?.({block:'start'});return}
 const e=entities.find(e=>e.boss&&e.i===q.land&&!e.locked)||entities.find(e=>e.poi==='cave'&&e.i===q.land);if(!e)return
 track(p,'pin',{x:e.x,z:e.z,n:name,key:e.key,say:(e.boss?'Defeat '+e.name:'Clear '+ruins[q.land])+' in '+land[q.land]},q.land);save();closePanel();uiTick()
 notify('Following · '+name,2200)
}
function illustration(mode){
 const n=['Dungeon','Heroic','Tower','Raid','Battleground','Vault'].indexOf(mode)
 return 'background-position:'+n%2*100+'% '+Math.floor(n/2)*50+'%'
}
function challenge(){
 const team=role(),names=skillNames(p)
 if(run?.crawl)return '<div class="flow"><h2>'+(run.crawl.title||ruins[run.i])+'</h2><p>'+run.crawl.objective()+'</p><p>'+(run.hall?'Nothing here can hurt you. You step out where you came in.':run.dinner?'You can leave and come back. Everybody will pretend you never left.':'If you leave, you start again next time. You keep everything you have found.')+'</p><div class="row">'+btn('close','Keep going','btn')+btn('return',run.crawl.title?'Leave '+run.crawl.title.replace('The masked','the').replace('The','the'):run.i?'Leave the dungeon':'Leave the cellar')+'</div></div>'
 if(run?.night)return '<div class="flow"><h2>'+run.echo.objective()[0]+'</h2><p>'+run.echo.objective()[1]+'</p><p>Leave whenever you like. The night waits for you at this wave.</p><div class="row">'+btn('close','Keep fighting','btn')+btn('return','Leave the fire')+'</div></div>'
 if(run?.proving)return '<div class="flow"><h2>'+trials[p.cls].n+'</h2><p>'+trials[p.cls].rule+' '+trials[p.cls].lose+'</p><div class="row">'+btn('close','Keep going','btn')+btn('return','Leave the trial')+'</div></div>'
 if(run?.arena)return '<div class="flow"><h2>The Arena</h2><p>'+(run.bet?'Your gold is on the sand. If you leave now, you lose it.':'If you leave now, nobody counts it as a loss. You start this fight again next time.')+'</p><div class="row">'+btn('close',run.bet?'Keep watching':'Keep fighting','btn')+btn('return','Leave the Arena')+'</div></div>'
 if(run)return '<div class="flow"><h2>'+run.mode+'</h2><p>Wave '+Math.min(run.wave+1,run.total)+' of '+run.total+' · '+(run.solo?'Solo':friends.filter(f=>!f.pet).map(f=>f.name+' · '+f.ally).join(' / '))+'</p><p>Leaving ends this encounter. You keep all previously earned rewards.</p><div class="row">'+btn('close','Keep fighting','btn')+btn('return','Leave encounter')+'</div></div>'
 const mode=selectedMode,normal=mode==='Dungeon',sealed=normal&&barred(),locked=!normal&&p.level<60||sealed
 const brief={Dungeon:sealed?'Something has moved into the cellar under the great oak. Find out what happened to the courier before you go down there.':here()===0?'Cross the flooded cistern, then lure Cairnmaw into the timbers that hold up its den. Enter by the door or the old drain.':'Find your way through, open the keeper’s door, then beat the keeper. A chest is hidden along the way. Win experience and a rare or epic item.',Tower:'Climb floors '+((selectedTier-1)*floors+1)+' to '+selectedTier*floors+' alone. Every floor has its own room, enemies and rule, and a warden holds the last. '+(p.spire?'Your highest floor is '+p.spire+' of 40.':'Your first win also awards a special cape.'),Heroic:here()?'Return to '+ruins[here()]+' at full strength. Open the keeper’s door again, then face what waits behind it. Win solo or bring two allies.':'Fight a stronger pack and its keeper. Win solo or bring two allies.',Raid:'Four fights in the Grand Court, all from the tier you choose: a hunting pack, a champion in that tier’s armour, the keeper’s guard and the keeper. Fight alone or bring three allies.',Battleground:'Raise three flags across the Banner Fields and hold them. Each one earns points, and the first side to 100 wins. Three soldiers fight beside you, solo or with your party.'}
 const shown=p.trial&&p.level<60?[]:[[opensAt(p,'hunt'),'Long hunts',()=>huntCard(p,btn,k=>'<span class="pic mountFace" style="'+faceOf({name:(k.second?seconds:beasts)[k.i],kind:(k.second?secondKinds:kinds)[k.i],i:k.i})+'"></span>'),()=>huntLine(p)||'Ask for a hunt'],[opensAt(p,'hall'),'Your trophy hall',()=>hallCard(p,btn),()=>''],[opensAt(p,'arena'),'The Arena',()=>arenaCard(p,btn),()=>arenaRank(p)?arenaRank(p)+' of 9 ranks':'Nobody yet'],[nightLevel,'The Long Night',()=>nightCard(p,btn,{ember:capeName('ember'),ash:capeName('ash')}),()=>p.night?.at>0?'Wave '+(p.night.at+1):''],[provingLevel,'The Proving',()=>provingCard(p,btn),()=>p.proving?.wins?'Won':'']].filter(c=>!p.trial||c[1]!=='Long hunts')
 const open=shown.filter(c=>p.level>=c[0]),shut=[...shown.filter(c=>p.level<c[0]),...p.level<60?[[60,'Heroic, Tower, Raid and Battleground']]:[]],modes='<div class="list modes">'+arenaModes.filter(m=>m==='Dungeon'||p.level>=60||m===mode).map(m=>btn('mode-'+m,'<span class="encIcon" style="'+illustration(m)+'"></span><b>'+(m==='Dungeon'?ruins[here()]:m)+'</b><small>'+(m==='Dungeon'?'Dungeon · '+(barred()?'Opens with the courier’s story':'Level '+levels[here()]+'+'):p.level<60?'Unlocks at level 60':Math.round(100*chance[m])+'% set drop')+' · '+(p.wins[m]||0)+' wins</small>','tile'+(m===mode?' active':''))).join('')+'</div>'
 return '<div class="split"><div class="flow"><div class="eyebrow">'+(p.trial?'Level 60 trial · Separate save':p.name+' · '+classes[p.cls])+'</div>'+modes+'<div class="encounter" style="'+illustration(mode)+'"><h2>'+mode+'</h2></div><p>'+brief[mode]+'</p>'+setHere(mode)+(!normal?'<label class="eyebrow">Armour tier</label><select id="tierChoice">'+orders.map((n,i)=>'<option value="'+(i+1)+'" '+(selectedTier===i+1?'selected':'')+' '+(i+1>p.maxTier?'disabled':'')+'>T'+(i+1)+' · '+n+(i+1>p.maxTier?' · Locked':'')+'</option>').join('')+'</select>'+omenPick(mode):'')+(sealed||locked?'':boastTile(p,mode,here(),betList,btn))+(sealed?'':locked?'<p>Reach level 60 or create a separate trial hero.</p>':'<div class="row">'+btn('solo','Enter solo','btn')+(mode!=='Tower'?btn('party','Match AI party'):'')+'</div>')+'<small>'+(normal?'The local dungeon follows your level within the region.':'Each win gives one item. Equip four matching pieces to unlock the next tier.')+(mode!=='Tower'?' Your role is '+team.toLowerCase()+'. AI allies fill the remaining roles.':'')+'</small>'+(mode==='Raid'?hallMenu(p,selectedTier,btn):'')+(openOmen(p,mode,selectedTier)?'<h3>Omen relics</h3>'+lootTable(omenTable,r=>'Omen '+r.omen+' · '):'')+ (p.level>=2?btn('Talents','Talents · '+(Math.floor(p.level/2)-p.talents.reduce((a,b)=>a+b))+' unspent'):'')+'</div><div class="flow">'+weekCard()+open.map(c=>tuck('ch-'+c[1],c[1],c[2](),c[3]())).join('')+tuck('later','Opens later',shut.map(c=>'<div class="tile"><b>'+c[1]+'</b><small>Level '+c[0]+'</small></div>').join(''),shut.length+' more')+'</div></div>'
}
// The armour set a place gives, and how near the next piece is.
function setHere(mode){
 const arm=mode==='Dungeon'?landArm(here()):armOfMode(mode),mine=arm?'<p><b style="color:'+arsenal[arm].tint+'">'+armName(arm,p.cls)+'</b>, '+(hasArm(p,arm)?'found. A stronger one can still drop here.':mode==='Dungeon'?'certain from your next win here.':4-(p.armless?.[arm]||0)===1?'certain from your next win.':'a weapon that drops about one win in four, certain within '+(4-(p.armless?.[arm]||0))+' wins.')+'</p>':''
 const id=mode==='Dungeon'?regional(here()):ofMode(mode),s=troves[id];if(!s)return mine
 const n=s.slots.filter(k=>p.collection[k+'-3-0-'+id]).length,left=3-(p.missed?.[id]||0)
 return '<p><b style="color:'+s.tint+'">'+s.n+'</b> armour, '+n+' of 8 found. '+(mode==='Dungeon'?'Each win here gives a piece.':left===1?'Your next win is certain to give a piece.':'A win gives a piece about one time in three, and it is certain within '+left+' wins.')+'</p>'+mine
}
// Rank zero is the ordinary fight. The next rank opens when the last one is beaten.
function omenPick(mode){
 const open=openOmen(p,mode,selectedTier);if(!open)return p.level===60&&ladders.includes(mode)?'<small>Omens need your highest armour tier.</small>':''
 const n=Math.min(omenPicks[mode]||0,open)
 return '<label class="eyebrow">Omen · best '+bestOmen(p,mode)+'</label><select id="omenChoice">'+Array.from({length:open+1},(_,k)=>'<option value="'+k+'"'+(k===n?' selected':'')+'>'+(k?'Omen '+k+(k>bestOmen(p,mode)?' · Not yet beaten':''):'No omen')+'</option>').join('')+'</select><small id="omenSay">'+omenText(n)+'</small>'
}
// What stands where, for the map of the land.
let wideMap=false,mapAt=null
function mapPins(){
 const out=[],knows=i=>i===here()||p.zones.includes(i),task=nextTask(),goal=task[2],seen=k=>p.scouted?.includes(k)
 const put=(k,e,n,s,more)=>{if(e&&e!==goal)out.push({k,x:e.x,z:e.z,n,s,key:e.key,...more,...(e.poi==='guide'||e.folk?hasNews(e)&&{news:true,s:e.poi==='guide'?'Has news for you':(k==='guide'?'':s+' · ')+'Has a request for you'}:null)})}
 if(goal&&knows(zoneAt(goal.x,goal.z)))out.push({k:'goal',x:goal.x,z:goal.z,n:task[0],s:task[1]})
 for(const e of entities){
  const i=e.i;if(!knows(i)||e.dead||e.ally)continue
  if(e.boss)put('boss',e,e.name,'World boss'+(e.locked?' · Opens with tier '+(i+1):'')+back(e))
  else if(e.rare)put('rare',e,e.name,'Rare creature'+back(e))
  else if(e.champion)put('rare',e,e.name,'Champion, wanted for a bounty')
  else if(e.folk==='smith')put('smith',e,e.name,'Smith · Buys and sells')
  else if(e.folk==='seller')put('trade',e,e.name,'Trader · Buys and sells')
  else if(e.poi==='guide'||e.folk&&hasNews(e))put('guide',e,e.name,'Quests and news')
  else if(e.poi==='cave')put('cave',e,e.name,'Dungeon')
  else if(e.poi==='camp')put('camp',e,e.name,seen('camp'+i)?'You have rested here':'Rest here once and you can travel back to it',seen('camp'+i)&&!run?{trip:true}:null)
  else if(e.poi==='scout')put('scout',e,e.name,seen('scout'+i)?'Visited':'Shows what is hidden nearby')
  else if(e.poi==='rescue')put('rescue',e,e.name,seen('rescue'+i)?'Visited':'Somebody needs help')
  else if(e.poi==='vault')put('vault',e,e.name,p.rares.includes(i)?'Hidden vault':'Opens once '+rare[i]+' is defeated')
  else if(e.word!=null)(wordParts(p,e.word)>=e.part||seen('scout'+i)&&e.part===1)&&put('wonder',e,'Black wall',wordParts(p,e.word)>=e.part?'You have read this one':'Seen from the lookout')
  else if(e.door!=null)p.doors?.met?.includes(e.door)&&put('cave',e,e.name,p.doors.open?.includes(e.door)?'A talking door, open':talkers[e.door].want)
  else if(e.odd)!e.mute&&begun(p,e.odd)&&put('wonder',e,e.name,oddities[i].task)
  else if(e.rift)put('wonder',e,e.name,'Open until dawn')
  else if(e.lift)put('wonder',e,e.name,'Runs both ways')
  else if(e.mark)put('scout',e,e.name,'You set it down here',odd()==='stone'?{trip:true}:null)
  else if(e.secret)e.found&&put('wonder',e,e.name,'A secret place you found')
  else if(e.poi==='chest'&&seen('scout'+i))put('chest',e,e.name,'Seen from the lookout')
 }
 for(let i=0;i<8;i++)if(knows(i)){
  const got=p.far?.includes(i);if(got||seen('scout'+i))put('wonder',wonderAt(i,centres[i]),wonders[i].name,got?'Found':'Not explored yet')
  put('pool',bank(i),land[i]+' pool','Fishing')
  const name=k=>entities.find(e=>e.i===i&&e.skill===k)?.name||'',mid=a=>({0:a.reduce((s,q)=>s+q[0],0)/a.length,1:a.reduce((s,q)=>s+q[1],0)/a.length})
  for(const a of [groves[i].slice(0,4),groves[i].slice(4)]){const {0:x,1:z}=mid(a);put('wood',pos(i,x,z),name('wood'),'Woodcutting')}
  plots[i].forEach(({0:x,1:z},j)=>put(j%2?'ore':'herbs',pos(i,x,z),name(j%2?'mine':'herb'),j%2?'Mining':'Foraging'))
 }
 const tale_=following(p)&&storyTask();if(tale_?.[2]&&knows(zoneAt(tale_[2].x,tale_[2].z)))out.push({k:'story',x:tale_[2].x,z:tale_[2].z,n:tale_[0],s:tale_[1],follow:true})
 return out
}
function guideTo(q){
 if(q.follow)untrack(p)
 else if(q.k!=='goal')track(p,'pin',q)
 save();closePanel();uiTick();if(q.k!=='goal')notify('Following · '+q.n,2000)
}
// A marker picked on the map is done with once the hero stands there.
function arrive(){
 const q=pinned(p);if(!q||run||dist(p,followed()?.[2]||q)>4.6)return
 untrack(p);save();notify('You have arrived · '+q.n,2200)
}
function mapHTML(){
 const i=run?.i??here(),m=selectedMap
 let svg='<svg class="map" viewBox="0 0 760 412" xmlns="http://www.w3.org/2000/svg"><image href="map.webp?v=920c56dc03de" width="760" height="412" preserveAspectRatio="none"/>'
 for(let j=0;j<8;j++){
  const [x,z]=centres[j],sel=m===j,shift=!run&&i===j&&Math.abs(p.z-z)<43?(p.z>=z?-39:39):0
  svg+='<g transform="translate('+(x+380)+' '+(z+206+shift)+')" data-place="'+j+'" style="cursor:pointer"><rect x="-90" y="'+(-90-shift)+'" width="180" height="180" fill="transparent"/><path d="M-82 0l9 -28H73L82 0 73 28H-73Z" fill="'+(sel?'#163446':'#081321')+'" fill-opacity=".9" stroke="'+(sel?'#ffe59d':'#c59a58')+'" stroke-width="'+(sel?4:2)+'"/><g text-anchor="middle" font-weight="bold" fill="#fff6da" font-family="Inter"><text font-size="20" y="-3">'+land[j]+'</text><text fill="#ffda91" y="20" font-size="17">'+(p.completed.includes(j)?'✓ ':p.zones.includes(j)?'◇ ':'')+levels[j]+' – '+(levels[j+1]-1)+'</text></g></g>'
 }
 // Landmarks: gold once found, hollow once a lookout has pointed one out.
 for(let j=0;j<8;j++){const got=p.far?.includes(j);if(!got&&!p.scouted?.includes('scout'+j))continue;const q=wonderAt(j,centres[j]);svg+='<path pointer-events="none" transform="translate('+(q.x+380)+' '+(q.z+206)+')" d="M0-11L8 0 0 11-8 0Z" fill="'+(got?'#ffd36c':'#0e2446')+'" stroke="'+(got?'#5a3410':'#ffd36c')+'" stroke-width="3"/>'}
 if(!run)svg+='<g pointer-events="none"><circle cx="'+(380+p.x)+'" cy="'+(206+p.z)+'" r="10" fill="#0e2446"/><circle cx="'+(380+p.x)+'" cy="'+(206+p.z)+'" r="8" fill="#39dcff" stroke="white" stroke-width="3"/></g>'
 svg+='</svg>'
 return '<div class="split atlas"><div>'+svg+'</div><div class="flow"><span class="eyebrow">'+(m<4?'Avenor':'Ilyra')+' · '+levels[m]+' to '+(levels[m+1]-1)+'</span><h2>'+land[m]+'</h2><p>'+story[m]+'</p><p>'+ruins[m]+' · '+keepers[m]+'</p><div class="row">'+(run?'Leave the encounter to travel.':p.zones.includes(m)||p.level>=levels[m]?btn('travel',i===m?'Return to town':'Travel to '+land[m],'btn'):'Walk here to unlock travel, or reach level '+levels[m]+'.')+(!run&&(i===m||p.zones.includes(m))?btn('closer','Look closer'):'')+'</div><small>Tap any region to inspect it. The blue dot shows your location. Cross the strait on either bridge.</small></div></div>'
}
// An animal or bird the hero has watched for a moment, written down once.
function sighted(zone,bird){
 const id=sightID(zone,bird);if(p.trial||(p.sights??=[]).includes(id))return
 p.sights.push(id);const [name,about]=sights[zone][bird];sound('page');earn(.015*need(p.level),1);notify(name+' · '+about,4200);save()
}
function turnPage(){
 const i=p.trial?-1:closePage(p);if(i<0)return
 earn(.12*need(p.level),20+levels[i]*3);save()
 // A new skill or a new friend may be on the banner already.
 const h=p;setTimeout(()=>{if(p!==h||ui!=='play')return;sting('chapter');announce(land[i]+' · Field notes finished','You have noticed everything there is to notice here. Experience and gold earned.',4400)},5200)
}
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
const setting=(a,label,value)=>'<button class="setting" data-act="'+a+'"><span>'+label+'</span><b>'+value+'</b></button>'
// Every few levels, in town and with nothing going on, the game asks for a backup. Never in the first twenty
// seconds: the card stops the game, and over a world still being drawn that looks like a start that hangs.
let guarded={}
function askBackup(){
 if(guarded.p!==p)guarded={p,at:t+20}
 if(t<guarded.at&&t>guarded.at-21)return false
 if(!p||run||screen||ui!=='play'||death||t<aggro||chat||!persist||!shouldAsk(p)||dist(p,pos(here()))>29)return false
 askedBackup(p);dialog('Keep '+p.name+' safe','<p>You are level '+p.level+', and '+(opts.kept?'the last backup is '+atRisk(p)+' levels old.':'there is no backup yet.')+' Browsers can clear saves they think are unused. A backup is a small file you keep, and Restore on the title screen brings every hero back.</p><div class="row">'+btn('backup','Back up now','btn')+btn('close','Later')+'</div>',true);return true
}
// Something new has opened. One card says what it is, in a quiet moment and never two in a row.
let introAt=0
function showNew(){
 if(!p||run||screen||ui!=='play'||death||t<aggro||target?.active||chat||t<introAt||steed||harvest.job||living.event||$('#notice').innerHTML)return
 const k=nextIntro(p);if(!k)return
 introAt=t+90;wasShown(p,k);save();sting('discover');dialog(introName(k),introHTML(k,here(),btn),true)
}
function leadTo(k){
 const i=here();closePanel()
 if(k==='door'||k==='odd')strange.act(k==='door'?'door':'thing')
 else if(k==='word'){const w=[i,0,1].find(w=>wordsmith.next(w));if(w!=null)wordsmith.act('find'+w)}
 else if(k==='stone'){const e=entities.find(e=>e.stone===i);if(e){track(p,'pin',{x:e.x,z:e.z,n:e.name,say:'Lay a hand on the old stone'});save()}}
 else if(k==='stalk')byways.stalkers.list()
 else{selectedMode=p.level===60?selectedMode:'Dungeon';unfold('ch-'+{hunt:'Long hunts',arena:'The Arena',hall:'Your trophy hall'}[k]);openPanel('Journey');$('#pane [data-keep="ch-'+{hunt:'Long hunts',arena:'The Arena',hall:'Your trophy hall'}[k]+'"]')?.scrollIntoView?.({block:'start'})}
 uiTick()
}
let retiring=''
async function backup(){
 // The hero being played stays the one that is saved from here on. Only the file gets a copy.
 save();const kept=persist?loadHeroes(store).heroes:[],list=kept.length?kept:heroes
 const name='everreach-heroes-'+new Date().toISOString().slice(0,10)+'.json',file=new File([backupText(list)],name,{type:'application/json'})
 try{
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))await navigator.share({files:[file]})
  else{const a=doc.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
  markKept(list);if(ui==='title')home();else if(screen==='dialog')closePanel();else if(screen==='Settings')openPanel('Settings')
  notify('Backup ready · '+list.length+(list.length===1?' hero':' heroes'))
 }catch(e){if(e.name!=='AbortError')notify('The backup could not be shared from this browser.')}
}
function restore(){
 const pick=doc.createElement('input');pick.type='file';pick.accept='.json,application/json,text/plain'
 pick.onchange=async()=>{
  const file=pick.files[0];if(!file)return
  if(file.size>2e7)return notify('That file is too large to be a backup.')
  const text=await file.text();save()
  const r=restoreText(store,text)
  if(r.error)return notify(r.error,4000)
  reloadHeroes();home();if(heroes.length)roster()
  notify(r.added?r.added+(r.added===1?' hero restored':' heroes restored')+(r.kept?' · '+r.kept+' already up to date':''):'Your heroes here already have more time played.',4500)
 }
 pick.click()
}
function roster(){
 dialog('Your heroes','<div class="row">'+btn('new','Create hero','btn')+btn('trial','Level 60 trial')+btn('backup','Back up')+btn('restore','Restore')+'</div>'+heroes.map((h,j)=>'<div class="rosterRow">'+btn('load-'+j,'<div class="row"><span class="portrait" style="'+portrait(h.cls)+'"></span><div><b>'+h.name+' · '+h.level+'</b><small>'+classes[h.cls]+' · '+(h.trial?'Trial':'Campaign')+' · '+land[zoneAt(h.x,h.z)]+' · '+(h.played<3600?Math.floor(h.played/60)+' min':(h.played/3600).toFixed(1)+' h')+' played</small></div></div>','tile')+btn('retire-'+j,retiring===h.id?'Delete forever':'Delete',retiring===h.id?'edge danger':'edge','aria-label="'+(retiring===h.id?'Confirm: delete '+h.name+' forever':'Delete '+h.name)+'"')+'</div>').join(''),true)
}
let preparing=false
function openRealm(a,n){
 const go=()=>{
  if(a==='load'||a==='continue')startHero(heroes[+(n||0)])
  else {closePanel();newHero(a==='trial')}
 }
 if(renderer){go();return}
 // Let the loading state paint before building the static terrain buffers.
 const veil=$('#arrival')
 preparing=true;veil.hidden=false
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{go()}finally{preparing=false;veil.hidden=true}
 }))
}
// Anything that is only words goes away when tapped.
function fold(e){
 const mark=e.target.closest('[data-fold]'),card=e.target.closest('#objective,#event,#party,#notice,#toast,#coach,#bark,#gain');if(!card)return false
 const id=card.id;if(!id)return false
 if(id==='objective'&&card.classList.contains('badge')){quiet.unfold('task',t);uiTick();return true}
 if(id==='event'){if(card.classList.contains('badge'))quiet.unfold('event',t);else quiet.fold('event');uiTick();return true}
 if(id==='notice'){clearTimeout(noticeTime);html('#notice','');return true}
 if(id==='toast'){clearTimeout(toastTime);display('toast',false);return true}
 if(id==='bark'){hush();return true}
 if(id==='coach'){if(hint)learn(hint);text('#coach','');return true}
 if(!mark)return false
 if(id==='objective')quiet.fold('task')
 if(id==='party'){opts.away=true;askedParty=0;keepOptions()}
 if(id==='gain')offer=null
 uiTick();return true
}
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
