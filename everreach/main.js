import {FrameBudget,frameGap} from './performance.js'
import {loadHeroes,writeHero,removeHero,keepSpare,backupText,restoreText,storage} from './saves.js'
import {addThreat,jobs,chooseFoe,downFor,heroThreat,mostHurt,outfit,raise as rise,strike as strikeAlly,taunt} from './party.js'
import {opts,loadOptions,keepOptions,applyOptions,changeOption,optionButtons,calm,cameraSpeed} from './settings.js'
import {lesson,lessonText,learn,learned,skipLessons,route,bearing} from './coach.js'
import {preloadWorld,dressScene,enableSoftwareArt} from './paint.js'
import {attachShadow} from './shadows.js'
import {pose} from './motion.js'
import {feel,materialOf} from './feel.js'
import {swingLength,heldFor,swingPhase,hold,wound,reaction,flashAt,Tremor,watchImpacts} from './impact.js'
import {finishClock} from './finish.js'
import {SpellBatch} from './spells.js'
import {compass} from './interface.js'
import {contract,contractEvent} from './contracts.js'
import {landmark} from './landmarks.js'
import {Tale,tales,chapterState,chapterSteps,remembered} from './story.js'
import {storyProp,faceProp,propHeight} from './props.js'
import {SoftwareRenderer} from './software.js'
import * as T from './three.js'
import {centres,allowed,zoneAt,height,buildWorld} from './world.js'
import {makeHero,makeBeast} from './models.js'
import {classes,races,specs,orders,slots,look,stats,give,initGear,gearPanel} from './gear.js?v=6d29bcf3ec3e'
import {bounties,bountyText,bountyEvent,bountyShare,bountyLevel,dungeonShare,herbName,affixes} from './bounties.js'
import {gearPowers,relicDrop,keeperTable,trophy,relics,markGain} from './rewards.js'
import {Fight,upgradeTalents,gainsAt,kitOf,skillArt,describe,priceText} from './kit.js'
import {land,levels,beasts,kinds,chapter,finds,ruins,story,closing,courier,rare,keepers,roles,classesInfo,unlock,skillNames,foeHp,keepProgress,need,xpKill,powers,rarityColor,icon,portrait,arenaModes} from './lore.js'
import {buildArena} from './arena.js'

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
let ui='title',p,run,st,scene,model,renderer,camera,worldScene,stepWorld,preview,previewGear,rotation,screen='',movieEnd,movieTime=0,heroTime=0,t=0,last=0,saveTimer=0,ac,frame=0,toastTime,noticeTime,spawnTime=0
let queued=0,autoTurn=0,closingIn=0, ambushAt=0, target,looting,approach=false,yaw=0,tilt=.245,cameraDist=opts.zoom,auto=0,guard=0,castLock=0,moveTime=0,aggro=0,hitTime=0,healTime=0,death=false,camY=0
let cooldown=Array(8).fill(0),stick={x:0,z:0},keys={},drag,stickId,changes=false,selectedTier=1,selectedMap=0,selectedMode='Dungeon',lastCombat='',effects=[],entities=[],near=[],friends=[],markers=[],task='',tempIcon='',targetFrame='',fightId=0,goal=null,hint='',walked=0,looked=0,keyboard=false,offer=null,offerUntil=0,priorFocus=null
const vec=new T.Vector3(),ray=new T.Raycaster(),proj=new T.Vector3(),geomCircle=new T.RingGeometry(.91,1,40),blob=new T.CircleGeometry(1,20),sharedShadow=new T.MeshBasicMaterial({color:0x152237,transparent:true,opacity:.26,depthWrite:false})
const display=(id,on)=>{$('#'+id).hidden=!on;if(id==='panel'){for(const k of ['play','title','create'])$('#'+k).inert=on;if(!on){priorFocus?.isConnected&&priorFocus.focus?.({preventScroll:true});priorFocus=null}}}
const here=()=>zoneAt(p.x,p.z)
const ground=(x,z)=>run?0:height(x,z)
const free=(x,z)=>run?Math.hypot(x,z)<17:allowed(x,z)
function notify(msg,ms=2400){clearTimeout(toastTime);text('#toast',msg);display('toast',true);toastTime=setTimeout(()=>display('toast',false),ms)}
function announce(msg,sub='',ms=2400){clearTimeout(noticeTime);html('#notice',msg+(sub?'<small>'+sub+'</small>':''));noticeTime=setTimeout(()=>html('#notice',''),ms)}
function sound(type=0){
 if(muted)return
 try{
  ac??=new (window.AudioContext||window.webkitAudioContext)()
  if(ac.state==='suspended')ac.resume()
  const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime,d=[.065,.16,.26,.48,.17,.22][type]
  o.type=type===1?'triangle':'sine';o.frequency.setValueAtTime([610,170,370,540,110,780][type],a)
  o.frequency.exponentialRampToValueAtTime([330,34,90,1090,42,1240][type],a+d)
  g.gain.setValueAtTime(.001,a);g.gain.exponentialRampToValueAtTime(type===1?.15:.045,a+.012);g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g).connect(ac.destination);o.start(a);o.stop(a+d+.02)
 }catch{}
}
function save(){
 if(!p||taken||!heroes.includes(p))return
 let data
 if(run)data={...p,...run.home,hp:Math.max(1,Math.min(p.hp,st.maxHp))}
 const result=writeHero(store,heroes,p,data)
 if(result==='failed'){if(persist)notify('This browser could not save. Keep this tab open and use Back up heroes in the Menu.',7000);persist=false}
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
function resetInput(){stick={x:0,z:0};keys={};drag=null;stickId=null;$('#stick i').style.transform='none'}
function home(){
 if(run)leaveRun(false)
 save();stopScene();p=null;preview=null;screen='';display('panel',false);setUI('title');reloadHeroes()
 html('#start',heroes.length?btn('continue','Continue','btn')+btn('roster','Choose hero'):btn('new','Create hero','btn')+btn('trial','Level 60 trial')+btn('restore','Restore a backup','plain'))
 if(heroes[0]){
  const h=heroes[0];$('#start').insertAdjacentHTML('beforeend','<div class="lastHero"><span class="portrait" style="'+portrait(h.cls)+'"></span><span>'+h.name+' · Level '+h.level+' '+classes[h.cls]+'</span></div>')
 }
 html('#utilities',ico('help','book','How to play')+ico('sound',muted?'mute':'sound',muted?'Enable sound':'Mute sound'))
}
function init3d(){
 if(renderer)return true
 const context=world.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 if(!context)enableSoftwareArt()
 renderer=context?new T.WebGLRenderer({canvas:world,context,antialias:true}):new SoftwareRenderer(world)
 camera=new T.PerspectiveCamera(54,1,.11,420)
 resize();worldScene=new T.Scene();stepWorld=buildWorld(worldScene);dressScene(worldScene);scene=worldScene;return true
}
function resize(){
 budget.reset()
 if(!renderer)return
 fitViewport()
}
function fitViewport(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
 const scale=budget.resolution(w,h,devicePixelRatio,quality,renderer instanceof SoftwareRenderer)
 renderer.setPixelRatio(scale);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
}
function remove(m){
 if(!m)return;m.removeFromParent()
 m.traverse(k=>{if(k.isInstancedMesh)k.dispose();if(!k.isSprite&&k.geometry&&k.geometry!==geomCircle&&k.geometry!==blob)k.geometry.dispose();if(k.material&&!k.material.userData.shared&&k.material!==sharedShadow)k.material.dispose()})
}
function shadow(m,size=.74){
 let sh=new T.Mesh(blob,sharedShadow);sh.scale.set(size,size*.84,1);sh.rotation.x=-Math.PI/2;sh.position.y=.055;sh.userData.shadow=true;m.add(sh)
 if(!preview)attachShadow(m,size,ground)
 if(typeof Image!=='undefined'&&!sharedShadow.map){
  const c=doc.createElement('canvas');c.width=c.height=96
  const g=c.getContext('2d'),fade=g.createRadialGradient(48,48,0,48,48,48)
  fade.addColorStop(0,'#fff');fade.addColorStop(.45,'#ffffffac');fade.addColorStop(1,'#ffffff00')
  g.fillStyle=fade;g.fillRect(0,0,96,96);sharedShadow.opacity=.63;sharedShadow.map=new T.CanvasTexture(c);sharedShadow.needsUpdate=true
 }
}
function ring(color,r,a=1,solid=false){
 let v=new T.Mesh(solid?blob:geomCircle,new T.MeshBasicMaterial({color,transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide}))
 v.rotation.x=-Math.PI/2;v.scale.setScalar(r);return v
}
function stopScene(){
 clearUnits();remove(model);model=null
 if(scene&&scene!==worldScene)remove(scene);scene=worldScene
}
function makePlayer(){
 remove(model);model=makeHero({cls:p.cls,race:p.race,gear:look(p)});shadow(model);scene.add(model);model.rotation.y=p.angle??Math.PI;model.position.set(p.x,ground(p.x,p.z),p.z)
}
function newHero(trial){
 if(!init3d())return
 stopScene();preview={cls:0,race:0,spec:0,level:trial?60:1,trial,name:'',tier:0,choice:'cls'}
 rotation=-.19;scene=worldScene;setUI('create');createUI()
}
function createUI(){
 let q=preview,s2=$('#create .right .flow')?.scrollTop||0
 let tab=(n,arr)=>arr.map((a,i)=>btn(n+'-'+i,(n!=='spec'?'<span class="portrait '+(n==='race'?'lineage':'')+'" style="'+portrait(i)+'"></span>':'')+a,'pick'+(q[n]===i?' active':''))).join('')
 html('#create','<div><div class="row">'+ico('home','close','Return to title')+'<h2>'+(q.trial?'Level 60 trial':'New hero')+'</h2></div><div class="picker"><div class="chooseTabs">'+btn('pick-cls','Class<small>'+classes[q.cls]+'</small>',q.choice==='cls'?'here':'')+btn('pick-race','Ancestry<small>'+races[q.race]+'</small>',q.choice==='race'?'here':'')+'</div><div class="grid3">'+(q.choice==='race'?tab('race',races):tab('cls',classes))+'</div></div></div><aside id="heroSpin"></aside>'+btn('demo','Preview attack','edge demonstration')+'<div class="classInfo"><h2>'+classes[q.cls]+'</h2><b>'+classesInfo[q.cls]+'</b></div><div class="right"><div class="flow"><label><span class="eyebrow">Hero name</span><input maxlength="16" id="heroName" autocomplete="off" placeholder="Aren" value="'+q.name+'"></label><span class="eyebrow">Specialization</span><div class="row">'+tab('spec',specs[q.cls])+'</div><div class="tile"><b>'+kitOf(q).res.name+'</b>'+kitOf(q).how+'</div><label><span class="eyebrow">Preview armour</span><select id="try"><option value="0">Starting equipment</option>'+orders.map((n,i)=>'<option value="'+(i+1)+'" '+(q.tier===i+1?'selected':'')+'>Tier '+(i+1)+' · '+n+'</option>').join('')+'</select></label><small>'+(q.trial?'Separate save. Start at level 60 in rare gear.':'Start at level 1. Earn previewed armour at 60.')+'</small></div>'+btn('begin',q.trial?'Start trial':'Enter world','btn')+'</div>')
 $('#create .right .flow').scrollTop=s2
 $('#heroName').oninput=e=>{q.name=e.target.value.replace(/[^\p{L}0-9 '-]/gu,'').slice(0,16);e.target.value=q.name}
 $('#try').onchange=e=>{q.tier=+e.target.value;showPreview()}
 $('#heroSpin').onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX};e.target.setPointerCapture(e.pointerId)}
 $('#heroSpin').onpointermove=e=>{if(drag&&drag.id===e.pointerId){rotation+=(e.clientX-drag.x)*.015;drag.x=e.clientX}}
 showPreview()
}
function showPreview(){
 spells.reset();remove(model);const q=preview
 previewGear=q.tier?Object.fromEntries(slots.map(s=>[s,{tier:s==='weapon'?0:q.tier,rarity:s==='weapon'?4:3,level:60}])):initGear({...q}).gear
 model=makeHero({...q,gear:previewGear})
 const top=new T.Box3().setFromObject(model,true).max.y
 q.height=cl(top,2.25,3.85)
 // A revolving stone dais separates the figure from the path underfoot.
 const dais=new T.Group();model.add(dais)
 for(const [r,y,h,c] of [[1.31,-.13,.105,0x2a3344],[1.29,-.075,.03,0xc99044],[1.23,-.047,.055,0x445566],[1.21,-.023,.019,0xe6b753],[1.16,-.012,.019,0x15273c]]){
  let stone=new T.Mesh(new T.CylinderGeometry(r,r+.014,h,64),new T.MeshPhongMaterial({color:c,shininess:22}));stone.position.y=y;dais.add(stone)
 }
 for(const [radius,colour] of [[1.07,0xfbd385],[.91,0x66cbed],[.72,0xbb9359]]){
  const disk=new T.Mesh(new T.RingGeometry(radius-.017,radius,72),new T.MeshBasicMaterial({color:colour}))
  disk.rotation.x=-Math.PI/2;disk.position.y=.006;dais.add(disk)
 }
 const points=[]
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,h=i%3?.951:.82
  for(const [r,d] of [[1.035,-.058],[1.035,.058],[h,0]])points.push(r*Math.cos(a+d),.009,r*Math.sin(a+d))
 }
 const sigil=new T.BufferGeometry();sigil.setAttribute('position',new T.Float32BufferAttribute(points,3))
 dais.add(new T.Mesh(sigil,new T.MeshBasicMaterial({color:0xe9bc6e,side:T.DoubleSide})))
 shadow(model);scene.add(model);model.position.set(-270,height(-270,120)+.19,120)
}
function begin(){
 const q=preview
 p=initGear({id:Date.now(),name:q.name.trim()||'Aren',race:q.race,cls:q.cls,spec:q.spec,trial:q.trial,level:q.level,xp:0,trackSide:false,scouted:[],clues:[],fast:false,curve:2,gold:q.trial?900:0,x:-270,z:120,angle:Math.PI,kills:0,found:[],zones:q.trial?[0,1,2,3,4,5,6,7]:[0],progress:Array(8).fill(0),picked:[],bosses:[],wins:{},legend:0,played:0,completed:[],rares:[],floors:0})
 p.hp=stats(p).maxHp;heroes.unshift(p);navigator.storage?.persist?.().catch?.(()=>{});startHero(p,true)
}
function startHero(h,fresh=false){
 if(!init3d())return
 closePanel();stopScene();p=h;preview=null;heroes=[h,...heroes.filter(a=>a!==p)];taken=false;offer=null;goal=null;if(!fresh)keepSpare(store)
 if(!allowed(p.x,p.z)){const s=validSpot({x:p.x,z:p.z});if(allowed(s.x,s.z))Object.assign(p,s);else Object.assign(p,pos(here(),0,18))}
 const rebuilt=upgradeTalents(p);keepProgress(p);fight.reset();restat();p.hp=cl(p.hp,1,st.maxHp)
 if(rebuilt)setTimeout(()=>notify('Talents have been rebuilt. Your points are ready to spend again.',6000),3200)
 p.clues??=[];p.scouted??=[];p.timers??={};p.fast??=false;ambushAt=t+75;changes=false;selectedTier=p.maxTier;selectedMap=here();selectedMode=p.level===60?'Tower':'Dungeon';yaw=0;tilt=.245;cooldown.fill(0);death=false;aggro=0;guard=0;auto=0;castLock=0;frame=0;makePlayer();populate();refreshUI();save()
 if(fresh&&!p.trial)cinematic(0,false)
 else {setUI('play');if(p.trial&&fresh){uiTick();openPanel('Journey')}else announce(land[here()],'Welcome back, '+p.name)}
}
function cinematic(i,end){
 setUI('movie');movieTime=0
 html('#movie',ico('next','close','Skip scene')+'<div class="eyebrow">'+(end?'Shard recovered':'Chapter '+(i+1))+' · '+land[i]+'</div><h2>'+chapter[i]+'</h2><p class="story">'+(end?closing[i]+(remembered(p,i)?'<br><br>'+remembered(p,i):''):story[i])+'</p>'+btn('next',end?'Continue':'Set out','btn'))
 movieEnd=()=>{setUI('play');yaw=0;if(i===0&&!end)announce('Sunvale','The pack is at the gates.',2850)}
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
function animatePreview(dt){
 const a=model.position,port=innerHeight>innerWidth
 model.rotation.y=rotation;animateActor(model,false)
 let d=port?Math.max(7.42,preview.height*3.21):Math.max(4.14,preview.height*1.64,Math.min(5.48,9.55/camera.aspect))
 camera.position.set(a.x,a.y+1.51,a.z+d);camera.lookAt(a.x,a.y+(port?-.78:preview.height*.402),a.z)
}
function animateMovie(dt){
 movieTime+=dt;let a=model.position,f=Math.min(1,movieTime/10),d=14-7*f
 camera.position.set(a.x-d*.53*(1-f),a.y+4+7*(1-f),a.z+d);camera.lookAt(a.x,a.y+2,a.z-14+f*10);pose(model,t,false)
}
const spells=new SpellBatch()
// The class rules live in kit.js. This is everything they may touch in the world.
const fight=new Fight({
 get p(){return p},get st(){return st},get t(){return t},get cooldown(){return cooldown},get guard(){return guard},get target(){return target},
 foes:()=>near.filter(e=>e.enemy&&e.m&&!e.wait&&!e.locked),
 raise(s){guard=Math.max(guard,t+s);if(role()==='Tank')rally()},
 heal(n,show=true){heal(n,show);if(role()==='Healer')mendAlly(n*.6,false)},
 say(msg){floatAt(p,msg,'#ffe9a0',2.5)},
 hurt(e,n,look){
  if(look.crit&&!look.proc)lastCrit=true
  floatAt(e,(look.crit?'✦ ':'')+n,look.crit?'#ffdf62':look.dot?'#d9a6ff':look.skill?'#adefff':'#fff',e.boss?3.9:1.85)
  if(!look.dot&&!look.proc)sound(look.skill?2:1)
  e.bySkill=!!look.skill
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
  e.bigAt=t+7;e.afraid=Math.max(e.afraid,t+1.6);bounty({type:'break'})
  floatAt(e,'Broken','#ffe9a0',e.boss?4.6:2.6);sound(3);return true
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
  for(let j=0;j<count;j++)unit({x:p.x+(j-1)*1.6,z:p.z+1.4,i:run?.i??here(),kind:p.cls===5?2:0,ally:'Pet',name,pet:true,leaves:t+seconds})
  updateNear()
 },
 mend(share){for(const f of allies())mendAlly(f.max*share,true,f)}
})
function restat(){st=stats(p);fight.load(gearPowers(p));for(const f of friends)outfit(f,st.maxHp);return st}
// Companions. party.js holds the rules, this is their place in the world.
const allies=()=>friends.filter(f=>!f.pet)
let ward=null
function mendAlly(n,show=true,f=ward&&!ward.down&&ward.hp<ward.max?ward:mostHurt(allies())){
 if(!f?.m||f.down)return
 n=Math.min(f.max-f.hp,Math.round(n));if(n<1)return
 f.hp+=n;if(show||n>f.max*.03)floatAt(f,'+'+n,'#83ff9e')
}
// Raising a guard as a tank turns every nearby enemy toward you.
function rally(who=p,r=12){for(const e of near)if(e.enemy&&!e.wait&&!e.locked&&e.active&&dist(who,e)<r)taunt(e,who,5,t)}
function hurtAlly(e,f,n){
 if(f.down)return
 const was=f.hp,fell=strikeAlly(f,n,t);aggro=t+4
 floatAt(f,'−'+Math.max(1,was-f.hp),'#ffb48f')
 if(fell){f.fell=t;floatAt(f,f.name+' is down','#ff8b79',2.6);sound(4);tale.fell(f)}
}
function dismiss(f){
 if(target===f)select(null)
 removeUnit(f)
 for(const list of [entities,friends,near,markers]){const n=list.indexOf(f);if(n>=0)list.splice(n,1)}
}
// A thorned champion returns a little of every direct blow. It can never finish the hero.
function thorns(e,n){const back=Math.min(p.hp-1,Math.ceil(Math.min(n*.12,st.maxHp*.035)));if(back>0){p.hp-=back;floatAt(p,'−'+back,'#ffb37a')}}
function petBite(foe,n){
 if(foe.wait||foe.locked)return
 n=Math.round(n*(.92+Math.random()*.16));floatAt(foe,''+n,'#ffc58d',foe.boss?3.4:1.5);const biter=friends.find(f=>f.pet&&!f.down);if(biter)addThreat(foe,biter,n*jobs.Pet.threat)
 if(fight.v('petLeech'))heal(n*fight.v('petLeech'),false)
 hurt(foe,n)
}
let dash=null,torch=null
// Chapters two to eight. story.js decides what happens, this is all it may touch.
const tale=new Tale({
 get p(){return p},get t(){return t},random:()=>Math.random(),dist:(a,b)=>dist(a,b),
 unit:o=>{const e=unit(o);updateNear();return e},drop:dismiss,spot:(i,x,z)=>validSpot(pos(i,x,z)),centre:i=>pos(i),
 say:(title,line)=>announce(title,line,4600),
 speak(name,words){dialog(name,'<p class="spoken">'+words+'</p>'+btn('close','Continue','btn'),true)},
 ask(name,words,picks){dialog(name,'<p class="spoken">'+words+'</p><div class="choices">'+picks.map((c,k)=>btn('tale-'+k,c.b+'<small>'+c.t+'</small>','tile')).join('')+'</div>',true)},
 reward(share,o={}){const l=Math.min(p.level,levels[here()+1]-1);earn(share*need(l),Math.round((o.gold||0)*(60+l*22)));if(o.gear)loot({slot:o.gear,rarity:3,level:Math.min(60,l+2)})},
 chime(k,v=1){if(k===6){if(v>0)sound(5)}else sound(k)},
 pulse:(o,colour,r)=>flash(o,colour,r),
 ring(o,r,colour){const m=new T.Group();m.add(ring(colour,r,.75),ring(colour,r,.09,true));m.position.set(o.x,ground(o.x,o.z)+.13,o.z);scene.add(m);return {remove(){remove(m)}}},
 face(e,a,lit){faceProp(e.m,a,lit)},
 torch(v){
  if(!v){if(torch){remove(torch);torch=null}return}
  if(!torch){torch=new T.Group();torch.add(new T.Mesh(new T.OctahedronGeometry(.2),new T.MeshBasicMaterial({color:'#fff0a0'})),new T.Mesh(new T.OctahedronGeometry(.36),new T.MeshBasicMaterial({color:'#ff8a2a',transparent:true,opacity:.55,depthWrite:false})));scene.add(torch)}
  torch.position.set(p.x+Math.sin(p.angle+.9)*.62,ground(p.x,p.z)+1.75+.05*Math.sin(t*9),p.z+Math.cos(p.angle+.9)*.62);torch.scale.setScalar(.45+.8*v);torch.rotation.y=t*3
 },
 name:i=>chapter[i],guide:i=>courier[i],beast:i=>beasts[i],kind:i=>kinds[i],level:i=>cl(p.level,levels[i],levels[i+1]-1),save:()=>save()
})
const impacts=[],fallen=[],shoves=[],tremor=new Tremor()
watchImpacts(tremor,()=>t,()=>p,()=>ui==='play'&&quality>0&&!calm())
// A roll carries the hero 4.4 metres. Nothing lands during its first part.
const rollTime=.52,rollSafe=.38,rollRest=2.4
let rollAt=-9,rollDir=0
const evading=()=>t-rollAt<rollSafe
const rollReady=()=>t-rollAt>=rollRest
function dodge(){
 if(ui!=='play'||screen||death||!rollReady())return
 let dx=stick.x+Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),dz=stick.z+Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
 // Standing still, roll straight back from the enemy.
 rollDir=Math.hypot(dx,dz)>.09?Math.atan2(dx,dz)-yaw:target?Math.atan2(p.x-target.x,p.z-target.z):p.angle
 rollAt=t;approach=false;queued=0;hitTime=0;p.angle=rollDir
 model.rotation.y=rollDir;model.userData.dance=null
 // A swing that has not landed is given up. Arrows and spells in flight carry on.
 for(let i=impacts.length-1;i>=0;i--)if(impacts[i].source===p&&t<impacts[i].event.land-impacts[i].event.flight){impacts[i].event.end=t-.1;impacts.splice(i,1)}
 feel.emit('roll',{x:p.x,z:p.z,cls:p.cls})
}
let fallTime=0, lastCrit=false
function cue(actor,action,length,combo=0,move=''){
 if(!actor)return 0
 const u=actor.userData,variant=combo===2?2:((u.dance?.variant??1)&1)^1
 u.dance={action,length,start:t,variant,move}
 return variant
}
function animateActor(m,walking,offset=0,down=0,roll=0){
 const data=m.userData,motion=data.dance
 const q=motion?swingPhase(motion,t):0
 flashAt(data,t)
 pose(m,t+offset,walking,q,q?motion.action:-1,reaction(data,t),down,motion?.variant??0,{move:motion?.move,power:data.flinchPower,roll})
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
 const ranged=self?range()>4||reach>6:hostile?source.bg&&cls===2:source.wander?rangeFor(source)>4:source.ally==='Damage'||source.ally==='Healer'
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
   scale:source.boss?1.43:self?1.12:.78,enemy:hostile,weak:!self,end:land+(action===2?.62:.43)}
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
  const {m,start,y}=fallen[i],q=(t-start)/.96
  if(q>=1){remove(m);fallen.splice(i,1);continue}
  // Thrown back by the blow that felled it.
  const thrown=cl(q*3.2,0,1);m.position.x=fallen[i].x+fallen[i].dx*(1-(1-thrown)**2);m.position.z=fallen[i].z+fallen[i].dz*(1-(1-thrown)**2)
  animateActor(m,false,0,cl(q*1.27,0,1))
  m.position.y=y-Math.max(0,(q-.63)/.37)**2*2.45
  m.userData.castShadowAt?.(t,q>.71?100:0)
 }
 for(let i=impacts.length-1;i>=0;i--){
  const {source,victim,event,resolve,cls,action,reach}=impacts[i]
  if(source.wait||victim.wait||victim.dead||victim!==p&&!victim.m||source!==p&&!source.m){
   event.end=t-.1;impacts.splice(i,1);continue
  }
  if(event.land>t)continue
  impacts.splice(i,1)
  if(source.enemy&&!event.flight&&dist(source,p)>(source.boss?5.65:4.15)){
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
  if(lastCrit&&own){event.crit=true;wound(body,t,1.7,pause*1.35);if(!event.flight)hold(model,t,pause*1.35)}
  if(own&&(weighty||lastCrit)&&!victim.wait&&!victim.boss&&!victim.elite)shoves.push({e:victim,x:victim.x-p.x,z:victim.z-p.z,start:t,far:action===2?1.5:.9})
  if(death||ui!=='play'||screen)return
 }
}
function retire(e){
 const m=e.m
 if(m&&m.userData.rig){
  const away=Math.hypot(e.x-p.x,e.z-p.z)||1,far=e.boss?.3:lastCrit?1.5:.8
  fallen.push({m,start:t,y:m.position.y,x:m.position.x,z:m.position.z,dx:(e.x-p.x)/away*far,dz:(e.z-p.z)/away*far})
  const y=e.boss?1.63:.74,loc=m.position.clone();loc.y+=y
  feel.emit('fall',{x:loc.x,y:loc.y,z:loc.z,beast:!!m.userData.rig.beast,boss:!!e.boss})
  spells.event({origin:loc,target:loc,hue:e.boss?1:11,scale:e.boss?1.94:.74,action:0,start:t+.19,land:t+.19,end:t+.84,height:y,weak:true,fall:true})
  e.m=null
 }
 removeUnit(e)
}
function playerAttack(foe,k){
 if(!k)return attack(p,foe,0,()=>fight.deal(foe,1,{k:0,s:{}}))
 const s=fight.skill(k),c=fight.commit(k,foe),wide=s.area||fight.v('area'+k)
 if(s.leap&&dist(p,foe)>3)dash={foe,end:t+.45}
 p.move=s.move||(s.leap?'leap':undefined)
 attack(p,foe,wide&&k!==1?2:1,()=>fight.land(c,foe),s.leap?14:s.reach||0)
 p.move=undefined
}

function clearUnits(){
 tale.clear()
 ward=null
 for(const a of fallen)remove(a.m)
 fallen.length=0;impacts.length=0;shoves.length=0;tremor.reset();rollAt=-9;spells.reset();hitTime=0;dash=null;fight.clear()

 targetFrame='';task=''
 for(const e of entities){removeUnit(e)}
 for(const ef of effects){remove(ef.m);ef.el?.remove()}
 effects=[];entities=[];near=[];friends=[];markers=[];target=null;looting=null;approach=false;queued=0;html('#labels','');html('#notice','');text('#telegraph','');text('#shieldTime','');display('target',false);display('use',false)
}
function removeUnit(e){remove(e.m);e.m=null;e.label?.remove();e.label=null;remove(e.safe);e.safe=null;remove(e.zone);e.zone=null}
function unit(a){
 let b={...a,baseX:a.x,baseZ:a.z,v:Math.random()*8,active:false,next:0,wait:0,afraid:0}
 if(a.enemy){
  let f=a.level
  b.max=b.hp=Math.ceil(foeHp(f)*(a.factor||1))
  b.dmg=(6+1.25*f)*(a.force||1)
  b.bigAt=t+4+Math.random()*4
 }
 if(!run&&(b.rare||b.elite||b.boss)){b.spawnID=b.i+'/'+b.name;const ms=p.timers?.[b.spawnID]-Date.now();if(ms>0)b.wait=t+ms/1000}
 entities.push(b);if(b.ally){friends.push(b);outfit(b,st.maxHp)};if(b.poi)markers.push(b)
 return b
}
function validSpot(o){
 if(allowed(o.x,o.z))return o
 for(let r=1;r<=9;r++)for(let a=0;a<6.28;a+=.66)if(allowed(o.x+r*Math.cos(a),o.z+r*Math.sin(a)))return{x:o.x+r*Math.cos(a),z:o.z+r*Math.sin(a)}
 return o
}
const locationTypes=['camp','scout','rescue','vault']
const shrineNames=['Hollow Forge','Small Hours','Altar of Snow','The Dark Lens','The Salt Tomb','The Last Nest','The Ember Gate','The Dawn Mirror']
function population(i){
 const lvl=levels[i],end=levels[i+1]-1
 ;[[53,11],[-32,-62],[8,58],[-57,-9]].forEach(([x,z],j)=>unit({...validSpot(pos(i,x,z)),i,poi:locationTypes[j],name:['Road camp','Lookout','Lost traveller',shrineNames[i]][j]}))
 unit({...pos(i),i,poi:'guide',name:courier[i],cls:(i+1)%9,race:(i+2)%9})
 unit({...pos(i,-46,-40),i,poi:'cave',name:ruins[i]})
 if(!p.found.includes(i))unit({...validSpot(pos(i,38,35)),i,poi:'chest',name:'Lost coffer'})
 ;[[-9,12],[10,8],[-22,-20]].forEach(([x,z],j)=>{if(!tales[i]&&!p.picked.includes(i*3+j))unit({...validSpot(pos(i,x,z)),i,j,poi:'find',name:finds[i]})})
 for(let j=0;j<25;j++){
  const a=j*2.4,r=19+j*2.13
  let place=validSpot(j<3?pos(i,[-2,3,-6][j],[22,16,16][j]):pos(i,r*Math.sin(a),r*Math.cos(a)))
  unit({...place,i,enemy:true,level:lvl+Math.floor((end-lvl)*j/25),kind:kinds[i],name:beasts[i]})
 }
 unit({...validSpot(pos(i,-48,42)),i,enemy:true,kind:4,level:lvl+3,name:rare[i],rare:true,factor:2.3,force:1.35})
 unit({...pos(i,-43,-36),i,enemy:true,kind:3,level:lvl+3,name:'Shard Warden',elite:true,factor:3,force:1.5})
 unit({...pos(i,46,-40),i,enemy:true,kind:4,level:p.level===60?60:end,name:keepers[i],boss:true,factor:p.level===60?11+i*1.85:6.5,force:p.level===60?1.5+i*.16:1.86})
 for(let j=0;j<4;j++)unit({...validSpot(pos(i,[6,-12,-26,24][j],[10,0,22,-22][j])),i,wander:true,name:['Lio','Maren','Brannoc','Quill','Edda','Ulric','Ivo','Nyra','Renn','Talvi','Cedra','Wren'][(i*4+j)%12],cls:(i*4+j+2)%9,race:(i+j*3)%9})
}
function populate(){
 clearUnits();for(let i=0;i<8;i++)population(i)
 if(p.level===60)for(const e of entities)if(e.boss&&e.i+1>p.maxTier)e.locked=true
 placeBounties();tale.place(here());fieldParty();companion();updateNear();camY=ground(p.x,p.z);closingIn=0
}
function fieldParty(){
 if(run||!p.fieldParty)return
 const others=['Tank','Healer','Damage'].filter(r=>r!==role())
 others.forEach((job,k)=>unit({...validSpot({x:p.x+(k?2:-2),z:p.z+1}),i:here(),ally:job,field:true,name:k?'Eira':'Caspian',cls:job==='Tank'?0:job==='Healer'?6:2,race:k?1:3}))
}
function companion(){
 if(p.cls===2&&p.spec===0||p.cls===5&&p.spec===0)unit({x:p.x-1.5,z:p.z+1,i:run?.i??here(),kind:p.cls===2?0:2,ally:'Pet',name:p.cls===2?'Bramble':'Wisp',pet:true})
}
function objectModel(e){
 if(locationTypes.includes(e.poi))return landmark(e.poi,e.i)
 const m=new T.Group(),part=(geo,c,x,y,z,glow=false)=>{let o=new T.Mesh(geo,glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.6}));o.position.set(x,y,z);m.add(o);return o}
 if(e.poi==='cave'){
  const r=ring(0x77faff,1.6,.8);r.rotation.x=0;r.position.y=1.75;m.add(r)
  part(new T.CircleGeometry(1.5,20),0x1a577f,0,1.75,0,true).material.transparent=true;m.children[1].material.opacity=.65
  part(new T.OctahedronGeometry(.55),0x8cffff,0,1.75,.2,true)
 }else if(e.poi==='chest'){
  part(new T.BoxGeometry(1.65,.83,1),0x682e15,0,.48,0)
  for(const x of [-.64,0,.64])part(new T.BoxGeometry(.15,.95,1.09),0xffb845,x,.48,0)
  part(new T.BoxGeometry(1.69,.12,1.1),0xffda77,0,.61,0)
 }else{
  part(new T.OctahedronGeometry(.43),e.poi==='herb'?0x7dffa8:0xffdc72,0,1,0,true).scale.y=1.7
  let r=ring(0xffe897,.58);r.position.y=1;r.rotation.x=.4;m.add(r)
 }return m
}
function showUnit(e){
 if(e.m)return
 e.m=e.look?storyProp(e):e.poi&&e.poi!=='guide'?objectModel(e):e.kind!=null?makeBeast(e.kind,e.i,!!e.boss,e.name):makeHero({cls:e.cls,race:e.race,simple:true,gear:{shoulders:{tier:e.enemy?7:1,rarity:3},weapon:{rarity:2}}})
 if(e.pet)e.m.scale.multiplyScalar(.69)
 if(e.tow){const cart=storyProp({look:e.tow});cart.position.z=-2.7;e.m.add(cart)}
 if(e.elite)e.m.scale.multiplyScalar(1.27)
 if(!e.poi||e.poi==='guide')shadow(e.m,e.boss?2.15:.88)
 e.m.rotation.y=e.wander?Math.PI:e.v
 if(e.poi||e.ally||run)e.m.rotation.y=e.ally?Math.PI:0
 e.m.position.set(e.x,ground(e.x,e.z),e.z);scene.add(e.m)
 e.label=doc.createElement('div');e.label.className='label'+(e.enemy?' hostile':e.poi?' place':'');$('#labels').append(e.label)
 e.label.style.color=e.ally?'#8cfde3':e.poi?'#ffdc6c':e.wander?'#a4edff':e.boss?'#ff9868':e.rare?'#a6c4ff':'#fff4d4'
 e.label.innerHTML=(e.enemy?e.level+' · ':'')+e.name+(e.ally&&!e.pet&&e.ally!=='Ward'?' · '+e.ally:'')+(e.enemy?'<i></i>':'')
}
function cleanse(e){e.dots=null;e.slow=null;e.mark=null;e.afraid=0;e.stunSafe=0}
function updateNear(){
 near=[]
 for(const e of entities){
  let d=dist(p,e)
  if(e.wait&&t>=e.wait&&!run){if(e.ambush||e.champion||e.tale){e.dead=true;continue}e.wait=0;e.x=e.baseX;e.z=e.baseZ;e.hp=e.max;e.active=false;cleanse(e)}
  if(!e.dead&&!e.wait&&(d<(e.boss||e.poi?65:34)||e.ally||run)){showUnit(e);near.push(e)}
  else if(e.m)removeUnit(e)
 }
}
function nextTask(i=here()){
 const n=p.progress[i],a=entities.filter(b=>b.i===i&&!b.dead&&!b.wait)
 const nearest=arr=>arr.sort((a,b)=>dist(p,a)-dist(p,b))[0]
 const q=contract(p,i)
 const hunt=p.trackBounty&&!p.trackSide&&bounties(p,i).find(b=>b.type===p.trackBounty)
 if(hunt){
  const [n,d]=bountyText(hunt,words)
  return [n,(hunt.type==='champion'?'Hunt the '+affixes[hunt.affix].n.toLowerCase()+' champion':d)+(hunt.goal>1?' · '+hunt.count+'/'+hunt.goal:''),hunt.type==='champion'?a.find(e=>e.champion):hunt.type==='gather'?nearest(a.filter(e=>e.poi==='herb')):hunt.type==='parcel'?entities.find(e=>e.poi==='guide'&&e.i===hunt.to):hunt.type==='delve'?a.find(e=>e.poi==='cave'):hunt.type==='break'?a.find(e=>e.elite)||null:nearest(a.filter(e=>e.enemy&&!e.boss&&!e.elite))]
 }
 if(p.trial&&!p.trackSide)return ['The eight orders','Tier '+p.maxTier+' · Open Challenges',null]
 if(p.trackSide&&!q.done){
  const event=q.event
  const dest=nearest(a.filter(b=>event==='kill'?b.name===beasts[i]:['rare','boss','elite'].includes(event)?b[event]:b.poi===({courier:'guide',dungeon:'cave'}[event]||event)))
  return [q.name,({kill:'Hunt '+plural(i),rare:'Hunt '+rare[i],elite:'Defeat a Shard Warden',courier:'Speak to '+courier[i],dungeon:'Finish '+ruins[i],camp:'Visit the camp',scout:'Survey the lookout',rescue:'Help the traveller'}[event]||q.detail)+(q.goal>1?' · '+q.count+'/'+q.goal:''),dest]
 }
 const scene=tales[i]&&n<8&&tale.task(i)
 if(scene)return [chapter[i],scene.line,scene.to==='guide'||scene.to==='cave'?a.find(b=>b.poi===scene.to):scene.to==='beast'?nearest(a.filter(b=>b.enemy&&b.name===beasts[i])):scene.to]
 if(n<3)return [chapter[i],'Defeat '+plural(i)+' · '+n+'/3',nearest(a.filter(b=>b.enemy&&b.name===beasts[i]))]
 if(n<6)return ['Recovered traces',finds[i]+' · '+(n-3)+'/3',nearest(a.filter(b=>b.poi==='find'))]
 if(n===6)return ['The courier’s word','Speak to '+courier[i],a.find(b=>b.poi==='guide')]
 if(n===7)return ['At the cave','Defeat the Warden or clear '+ruins[i],a.find(b=>b.poi==='cave')]
 if((p.level<60||p.maxTier>=i+1)&&!p.bosses.includes(i)&&p.level>=levels[i+1]-1)return ['Keeper hunt','Defeat '+keepers[i],a.find(b=>b.boss)]
 if(p.level===60)return ['Eight orders','Open Challenges for tier '+p.maxTier+' gear',null]
 if(!q.done)return [q.name,'Track this side quest in the journal',null]
 const j=p.progress.findIndex(n=>n<8)
 return j<0?['The last ascent','Reach level 60',null]:[land[j]+' · Level '+levels[j],'Reach the next region',pos(j)]
}
const plural=i=>i===0?'Briarwolves':beasts[i]+'s'
// Bounties pay the moment they are finished. A new one takes the place.
let bountyRegion=-1
function bounty(event,i=here()){
 if(run&&!['delve','break'].includes(event.type))return
 const done=bountyEvent(p,event,run?run.i:i)
 for(const b of done){
  const at=bountyLevel(p,b.i,levels),[name]=bountyText(b,words)
  earn(need(at)*bountyShare[b.type],at*5+15);if(p.level===60)addMarks(1)
  for(const e of entities)if(e.poi==='herb'&&b.type==='gather'&&e.i===b.i)e.dead=true
  sound(5);announce(name,b.cache?'Bounty complete · Keeper’s cache earned':'Bounty complete',3000)
  if(b.cache)p.caches=(p.caches||0)+1
 }
 if(done.length){if(!run)placeBounties(i);save()}
}
const words={beasts,land,courier,ruins,plural:i=>plural(i)}
// Champions and herbs exist only while a bounty asks for them.
function placeBounties(i=here()){
 if(p.trial&&!p.zones.includes(i))return
 bountyRegion=i
 const spots=[[24,30],[-30,22],[34,-12],[-18,-34],[14,-42],[-40,6]]
 for(const b of bounties(p,i)){
  if(b.type==='champion'&&!entities.some(e=>e.champion&&e.i===i&&!e.dead)){
   const [x,z]=spots[b.spot%6]
   unit({...validSpot(pos(i,x,z)),i,enemy:true,champion:true,affix:b.affix,level:bountyLevel(p,i,levels),kind:(kinds[i]+2)%4,name:b.name,factor:2.6,force:1.2})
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
function bountyCard(i){
 const list=bounties(p,i)
 return '<div class="bounties"><h3>Bounties</h3>'+(p.caches?btn('caches','Open keeper’s cache · '+p.caches,'btn'):'')+list.map((b,j)=>{const [n,d]=bountyText(b,words);return '<div class="tile"><b>'+n+'</b><p>'+d+(b.goal>1?' · '+b.count+'/'+b.goal:'')+'</p>'+(run?'':btn('bounty-'+j,p.trackBounty===b.type?'Tracking':'Track'))+'</div>'}).join('')+'<small>'+(3-(p.bountyDone||0)%3)+' more for the next keeper’s cache.</small></div>'
}
function objective(i,event){
 const result=contractEvent(p,i,event)
 if(!result)return false
 const current=contract(p,i)
 earn(need(Math.min(p.level,levels[i+1]-1))*(result.final?.34:.088),levels[i]*4+5)
 if(result.final){p.trackSide=false;loot({rarity:2,level:Math.min(p.level+2,levels[i+1]+2)})}
 announce(result.name,result.final?'Contract complete · Rare gear earned':current.detail,3900)
 return true
}
function earn(xp,gold=0){
 p.gold+=gold;if(p.level===60)return
 p.xp+=Math.round(xp*(p.fast?4:1));let old=p.level
 while(p.level<60&&p.xp>=need(p.level)){p.xp-=need(p.level);p.level++}
 if(old!==p.level){
  const gained=p.level===60?['Tier hunts unlocked']:[]
  for(let l=old+1;l<=p.level;l++)for(const g of gainsAt(p,l))gained.push(g.kind==='point'?'Talent point earned':g.kind==='tech'?'Technique: '+g.name:'New skill: '+g.name)
  if(p.level===60)p.xp=0
  if(Math.floor(p.level/2)>Math.floor(old/2))changes=true
  restat();p.hp=st.maxHp;refreshUI();sound(3);flash(p,0xffdd7c,3)
  announce('Level '+p.level,gained.length?gained.slice(0,2).join(' · '):'Health restored',gained.length>1?4200:3000)
  if(p.level===60&&!run){for(let e of entities.filter(e=>e.boss)){e.level=60;e.max=e.hp=Math.round(foeHp(60)*(11+e.i*1.85));e.dmg=81*(1.5+e.i*.16);e.locked=e.i+1>p.maxTier;if(e.m)removeUnit(e)}}
 }
}
function loot(opts={}){
 const item=give(p,opts);changes=true;sound(5);if(!offerGear(item))notify('Found '+item.name+' · Open Gear to compare',2800);return item
}
// Offer a plain upgrade on the spot. Set pieces and legendaries stay a choice for the bag.
function offerGear(item){
 const worn=p.gear[item.slot]
 if(run||item.tier||worn?.tier||worn?.rarity===4||item.ilvl<=(worn?.ilvl||0))return false
 offer=item;offerUntil=t+10;return true
}
function wearOffer(){
 const n=p.inventory.indexOf(offer);offer=null
 if(n<0)return
 const [item]=p.inventory.splice(n,1),worn=p.gear[item.slot]
 if(worn)p.inventory.splice(n,0,worn)
 p.gear[item.slot]=item;if(!p.inventory.some(i=>i.ilvl>(p.gear[i.slot]?.ilvl||0)))changes=false
 gearChanged();flash(p,0xffdd7c,1.6);learn('bag');notify(item.name+' equipped',1600)
}
function gearChanged(){
 let prev=st;restat();p.hp=Math.max(1,Math.min(st.maxHp,p.hp+st.maxHp-prev.maxHp));makePlayer()
 for(const e of entities)if(e.boss&&!run)e.locked=p.level===60&&e.i+1>p.maxTier
 const rematch=run?!run.solo&&role()!==run.role:!!p.fieldParty
 for(const e of friends.filter(e=>e.pet||rematch&&e.ally!=='Ward')){removeUnit(e);entities.splice(entities.indexOf(e),1);friends.splice(friends.indexOf(e),1)}
 if(rematch){if(run)matchTeam();else fieldParty()}companion();updateNear();refreshUI();save()
 const badge=$('#nav .count'),left=Math.floor(p.level/2)-p.talents.reduce((a,b)=>a+b,0)
 if(badge){badge.textContent=left;badge.hidden=left<1}
}
function finishChapter(i,show=true,how='elite'){
 if(p.progress[i]!==7||!tale.ends(i,how))return false
 p.progress[i]=8;p.completed.push(i);earn(need(p.level)*.82,30+levels[i]);loot({level:p.level,rarity:2,slot:'weapon'});save();if(show)cinematic(i,true)
 return true
}
function interact(){
 let e=looting;if(!e||run||dist(p,e)>4.8)return
 const i=e.i
 if(e.poi==='guide'){
  bounty({type:'parcel'},i)
  const helped=objective(i,'courier')
  if(tale.talk(i)){}
  else if(!tales[i]&&p.progress[i]===6){p.progress[i]++;earn(.4*need(p.level));announce('The cave is open','Defeat the Warden or finish the dungeon.')}
  else if(!helped)openPanel('Journal')
 }else if(e.poi==='tale'){
  tale.use(e);looting=null;display('use',false);save();return
 }else if(e.poi==='find'){
  if(p.progress[i]<3)return notify('First defeat three '+plural(i)+' in '+land[i]+'.')
  p.picked.push(i*3+e.j);p.progress[i]++;e.dead=true;earn(.13*need(p.level),4);sound(5);flash(p,0xffdd7c,1.3)
 }else if(e.poi==='herb'){
  e.dead=true;sound(5);flash(p,0x8dffb0,1.3);bounty({type:'gather'},i)
 }else if(e.poi==='chest'){
  p.found.push(i);e.dead=true;earn(.32*need(p.level),p.level*3+10);loot({rarity:Math.random()<.4?2:1})
 }else if(e.poi==='vault'){
  if(!p.rares.includes(i))return notify('The seal needs a key from '+rare[i]+'. Hunt it southwest of town.',3800)
  selectedMode='Vault';launch('Vault',true);return
 }else if(locationTypes.includes(e.poi)){
  const first=!p.scouted.includes(e.poi+i)
  if(first){p.scouted.push(e.poi+i);earn(.12*need(Math.min(p.level,levels[i+1]-1)),5+levels[i])}
  if(e.poi==='camp'&&t>aggro)heal(st.maxHp)
  if(!objective(i,e.poi))announce(e.name,({camp:t>aggro?'Rested · Full health':'Rest when combat ends',rescue:'The traveller points west. A hidden shrine waits beyond the road.',scout:'From here you can see the keeper’s arch to the northeast.'})[e.poi])
 }else if(e.poi==='cave'){selectedMode='Dungeon';openPanel('Journey')}
 if(e.dead)removeUnit(e);looting=null;display('use',false);save()
}
function kill(e){
 if(!e.hp&&e.wait)return
 e.hp=0;e.active=false;e.wait=t+(e.boss?80:e.rare?65:e.elite?25:17);if(target===e)select(near.filter(a=>a!==e&&a.enemy&&a.active&&!a.wait&&!a.locked&&a.m&&dist(p,a)<9).sort((a,b)=>dist(p,a)-dist(p,b))[0]||null,false)
 fight.killed(e)
 if(e.spawnID)p.timers[e.spawnID]=Date.now()+(e.wait-t)*1000
 retire(e);p.kills++;sound(1)
 if(run){if(!run.between&&!entities.some(a=>a.enemy&&!a.wait)){run.between=t+1.1;run.wave++}return}
 const eligible=p.level===60&&e.level===60&&e.i+1<=p.maxTier
 let i=e.i,n=p.progress[i],delta=e.level-p.level
 const k=(e.boss?7:e.elite||e.duel?3:e.tale?.8:e.champion?3:e.rare?4:1),gain=Math.ceil(xpKill(e.level)*k*cl(1+delta*.12,.09,1.45))
 earn(gain,(2+e.level)*k)
 if(e.name===beasts[i])bounty({type:'cull'},i)
 if(e.bySkill)bounty({type:'finish'},i)
 bounty({type:'spree'},i)
 if(e.champion){bounty({type:'champion',name:e.name},i);e.dead=true}
 objective(i,e.rare?'rare':e.boss?'boss':e.elite?'elite':e.ambush?'ambush':'kill')
 if(e.duel)loot({level:e.level,rarity:Math.random()<.2?3:2})
 else if(e.ambush||e.champion)loot({level:e.level,rarity:Math.random()<(e.champion?.5:.18)?2:1})
 else if(e.boss){
  if(!p.bosses.includes(i))p.bosses.push(i)
  const relic=relicDrop(p,i,'keeper',.22)
  if(relic)loot({relic:relic.id,level:e.level})
  if(eligible)addMarks(markGain.World)
  if(eligible){if(p.legend===0){p.legend=1;announce('The last shard','Next, finish a tower run.')}rollSet(i+1,.49)}
  else loot({level:e.level,rarity:Math.random()<.16?3:2})
 }else if(e.rare){if(!p.rares.includes(i))p.rares.push(i);const relic=relicDrop(p,i,'rare',.3);if(relic)loot({relic:relic.id,level:e.level});loot({level:e.level,rarity:Math.random()<.085?3:2})}
 else if(e.elite||Math.random()<(e.tale?.12:.29)||p.kills===1)loot({level:e.level,rarity:p.kills===1?1:undefined,slot:p.kills===1?'shoulders':undefined})
 if(n<3&&!tales[i]&&e.name===beasts[i])p.progress[i]++
 tale.killed(e)
 if(e.elite)finishChapter(i)
 if(!run&&p.level<60)floatAt(p,'+'+gain*(p.fast?4:1)+' XP','#9cecfe',2.75)
 save()
}
function addMarks(n){p.marks=(p.marks||0)+n;floatAt(p,'+'+n+(n===1?' order mark':' order marks'),'#ffe08a',3.3)}
function rollSet(tier,chance){
 if(Math.random()<chance)return loot({tier})
 return loot({rarity:Math.random()<.35?3:2})
}
const chance={Heroic:.45,Tower:.33,Raid:.62,Battleground:.36}
function role(){return (p.cls===0||p.cls===1)&&p.spec===0||p.cls===8&&p.spec===1?'Tank':p.cls===6&&p.spec===0||p.cls===7&&p.spec===1?'Healer':'Damage'}
function launch(mode,solo){
 if(run||(!arenaModes.includes(mode)&&mode!=='Vault')||(!['Dungeon','Vault'].includes(mode)&&p.level<60))return
 const i=here(),tier=cl(selectedTier,1,p.maxTier)
 closePanel();save();clearUnits();remove(model);model=null
 run={home:{x:p.x,z:p.z,angle:p.angle},i,mode,tier,solo,wave:0,total:{Raid:3,Tower:3,Battleground:2,Dungeon:2+Math.floor(i*.55),Heroic:3,Vault:2}[mode],between:0}
 scene=new T.Scene();run.tick=buildArena(scene,i,mode==='Vault'?'Heroic':mode,tier);dressScene(scene,false)
 p.x=0;p.z=9;p.angle=Math.PI;p.hp=st.maxHp;yaw=0;camY=0;closingIn=0;guard=0;aggro=0;cooldown.fill(0);fight.reset();restat();makePlayer()
 matchTeam();companion();spawnWave();refreshUI()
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
 let {i,mode,tier,wave,total,solo}=run
 const last=wave===total-1,trial=mode!=='Dungeon'&&mode!=='Vault',bg=mode==='Battleground',level=trial?60:Math.max(levels[i]+1,Math.min(p.level+1,levels[i+1]-1))
 const count=last&&!bg?1:mode==='Tower'?1:2
 for(let j=0;j<count;j++){
  const boss=last&&!bg
  const factor=(boss?(mode==='Raid'?14:mode==='Heroic'?10:mode==='Tower'?8:mode==='Vault'?6:4.2+wave*.3):bg?2.4:mode==='Tower'?2.6:1.4)*(trial?1+(tier-1)*.175:1)*(solo?1:1.45)
  let tag=mode==='Vault'&&boss?'Echo of '+rare[i]:bg?['Silverblade','Ashwalker','Night Arrow','Oathkeeper'][wave*2+j]:boss?(mode==='Tower'?'Warden of '+orders[tier-1]:keepers[i]):mode==='Tower'?'Spire guard':beasts[i]
  const angle=wave*.88,px=(count===1?0:j?3:-3)*Math.cos(angle)-Math.sin(angle)*7,pz=-7*Math.cos(angle)+(count===1?0:j?3:-3)*Math.sin(angle)
  unit({x:px,z:pz,i,enemy:true,name:tag,level,boss,kind:bg?null:boss?(i+wave)%2?4:3:(kinds[i]+j+wave)%4,cls:[3,1,2,0][wave*2+j],race:j?4:2,factor,force:(boss?1.4:bg?.85:.7)*(trial?1+(tier-1)*.16:1),bg}).grip=solo?1:{Dungeon:1.8,Heroic:2.3,Raid:2.6,Battleground:1.7}[mode]||1
 }
 run.between=0;for(const f of friends)if(f.down)rise(f);updateNear()
 if(wave>0){let b=nearestEnemy();if(b)yaw=Math.atan2(b.x-p.x,p.z-b.z)}
 announce(mode==='Dungeon'?ruins[i]:mode==='Vault'?shrineNames[i]:mode+' · Tier '+tier,(solo?'Solo':'Party ready')+' · Wave '+(wave+1)+' of '+total)
}
function victory(){
 const {i,mode,tier}=run;run.done=true
 p.wins[mode]=(p.wins[mode]||0)+1
 p.hp=st.maxHp;let item,more=''
 if(mode==='Vault'){
  earn(.08*need(Math.min(p.level,levels[i+1]-1)),45+i*8)
  item=p.level===60?rollSet(Math.min(i+1,p.maxTier),.39):loot({level:Math.min(p.level+2,levels[i+1]),rarity:Math.random()<.23?3:2})
  more=' The hidden keeper has fallen.'
 }else if(mode==='Dungeon'){
  objective(i,'dungeon')
  if(finishChapter(i,false,'dungeon'))run.chapter=true
  earn(Math.max(65,dungeonShare(p.level)*need(Math.min(p.level,levels[i+1]-1))),(levels[i]+8)*3)
  if(!run.drank)bounty({type:'delve'},i)
  const relic=relicDrop(p,i,'keeper',.12)
  if(relic){loot({relic:relic.id});more+=' '+keepers[i]+' also dropped '+relic.n+'.'}
  item=loot({level:Math.min(p.level,levels[i+1]-1),rarity:Math.random()<.08?3:2})
 }else{
  p.gold+=130*tier;p.marks=(p.marks||0)+markGain[mode];more+=' '+markGain[mode]+(markGain[mode]===1?' order mark':' order marks')+' earned.'
  if(mode==='Tower'){p.floors++;if(p.floors===1){give(p,{slot:'back',rarity:3}).name='Spirewalker’s Cape';more+=' Your first ascent also earned the Spirewalker’s Cape.'}}
  if(p.legend===1&&mode==='Tower'){p.legend=2;more+=' The forge awaits a heroic victory.'}
  else if(p.legend===2&&mode==='Heroic'){p.legend=3;more+=' Seek the sun fragment in a raid or tower.'}
  if(p.legend===3&&(mode==='Raid'||mode==='Tower')&&Math.random()<.017){item=loot({rarity:4});p.legend=4}
  else item=rollSet(tier,chance[mode])
 }
 save();sound(3);run.result={item,more};uiTick();results()
}
function results(){
 const {item,more}=run.result,better=!item.tier&&p.inventory.includes(item)&&!p.gear[item.slot]?.tier&&p.gear[item.slot]?.rarity!==4&&item.ilvl>(p.gear[item.slot]?.ilvl||0)
 dialog('Victory','<h2>'+ (run.mode==='Dungeon'?ruins[run.i]:run.mode==='Vault'?shrineNames[run.i]:run.mode+' · Tier '+run.tier)+'</h2><div class="tile"><b style="color:'+rarityColor[item.rarity]+'">'+item.name+'</b><p>Item level '+item.ilvl+' · '+(better?'+'+(item.ilvl-(p.gear[item.slot]?.ilvl||0))+' over what you wear.':p.gear[item.slot]===item?'Equipped.':'Added to your bag.')+more+'</p></div><div class="row">'+btn('return','Return to world','btn')+(better?btn('wear','Equip now'):'')+btn('replay','Play again')+'</div>')
}
function leaveRun(finish=true){
 if(!run)return
 const r=run;stopScene();Object.assign(p,r.home);run=null;yaw=0;death=false;aggro=0;guard=0;cooldown.fill(0);fight.reset();restat()
 makePlayer();populate();refreshUI();closePanel();save()
 if(finish&&r.chapter)cinematic(r.i,true)
}
function defeat(){
 death=true;fallTime=t;select(null);sound(4);resetInput()
 impacts.length=0
}
function defeatedPanel(){
 dialog('Fallen','<p>Keep all your gear and experience. Recover at the nearest town.</p><div class="row">'+btn('revive','Return to town','btn')+(run?btn('replay','Retry encounter'):'')+'</div>')
}
function teleport(i,n=18){
 select(null);p.x=centres[i][0];p.z=centres[i][1]+n;p.angle=Math.PI;camY=height(p.x,p.z);yaw=0;aggro=0;guard=0;death=false;populate();closePanel();checkZone();save()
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
function flash(o,color,r,from){
 let m=from?new T.Mesh(new T.SphereGeometry(.104,10,8),new T.MeshBasicMaterial({color})):ring(color,1)
 const b=new T.Vector3(o.x,ground(o.x,o.z)+(from?1.25:.14),o.z)
 m.position.copy(b);scene.add(m)
 effects.push({m,b,r,start:t,d:from?.18:.42,a:from?new T.Vector3(from.x,ground(from.x,from.z)+1.55,from.z):null})
}
function project(el,x,y,z){
 proj.set(x,y,z).project(camera)
 let ok=proj.z>0&&proj.z<1&&Math.abs(proj.x)<1&&Math.abs(proj.y)<1
 el.hidden=!ok
 if(ok)el.style.transform='translate('+Math.round((proj.x+1)*innerWidth*.5)+'px,'+Math.round((1-proj.y)*innerHeight*.5)+'px) translate(-50%,-100%)'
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
function select(e,walk=true){
 if(target?.halo){remove(target.halo);target.halo=null}
 if(e)learn('attack')
 target=e;queued=0;autoTurn=e?t+.65:0;approach=!!e&&walk;targetFrame='';display('target',!!e)
 if(e){
  e.halo=ring(0xffc544,e.boss?2.2:1.14);e.halo.position.y=.12;e.m?.add(e.halo)
  if(e.locked)notify('Unlock tier '+(e.i+1)+' before fighting this keeper.')
 }
}
function nearestEnemy(){return near.filter(e=>e.enemy&&!e.wait&&!e.locked).sort((a,b)=>dist(p,a)-dist(p,b))[0]}
function hurt(e,dmg){
 if(e.wait||e.locked)return
 e.hp-=Math.round(dmg);e.active=true;aggro=t+4
 if(e.hp<=0)kill(e)
}
function heal(value,show=true){
 let n=Math.min(st.maxHp-p.hp,Math.round(value));p.hp+=n
 if(show&&n>0){floatAt(p,'+'+n,'#83ff9e');flash(p,0x43eba5,2)}
}
function cast(k){
 if(ui!=='play'||screen||death||cooldown[k]>t||p.level<unlock[k]||(k!==3&&k!==4&&k>0&&castLock>t))return
 if(k===0){
  if(target&&!target.wait){approach=true;return}
  let e=nearestEnemy();if(e)select(e);else notify('Move closer to an enemy.');return
 }
 const s=fight.skill(k)
 if(k===4){
  if(p.hp>=st.maxHp)return notify('Already at full health.')
  support(p,4,12);heal(st.maxHp*(s.heal+fight.v('potion')));sound(5);cooldown[4]=t+fight.cd(4);if(run)run.drank=true;fight.fire('potion',{k:4});return
 }
 learn('skill')
 if(!fight.canPay(k))return notify(s.n+' needs '+s.cost+' '+fight.kit.res.name+'.',1100)
 if(k===3||s.self){
  p.move=s.move;support(p,k===3||s.guard||s.shield?3:4,k===3?9:powerHue(p.cls,p.spec,1),k===7?1.6:1);p.move=undefined
  fight.commit(k,target);sound(k===7?3:2);if(k!==3)castLock=t+.45;return
 }
 if(!target)select(nearestEnemy())
 if(!target||target.locked)return notify('Select an available enemy.')
 const reach=Math.max(range(),s.leap?14:s.reach||0)
 if(dist(p,target)>reach+(target.boss?1.2:0)){approach=true;queued=k;return notify(s.n+' queued',950)}
 castLock=t+.62;playerAttack(target,k)
}
function move(a,dx,dz){
 if(free(a.x+dx,a.z+dz)){a.x+=dx;a.z+=dz}
 else if(free(a.x+dx,a.z))a.x+=dx
 else if(free(a.x,a.z+dz))a.z+=dz
}
const detours=new WeakMap()
function chase(e,o,speed,dt,stop){
 let d=dist(e,o)
 if(d<=stop+.015)return false
 let a=Math.atan2(o.x-e.x,o.z-e.z)
 if(e.m)e.m.rotation.y=a
 let step=Math.min(speed*dt,d-stop)
 const x=e.x,z=e.z
 move(e,Math.sin(a)*step,Math.cos(a)*step)
 // Blocked by a trunk or a wall: slip around it, keeping to one side.
 if(Math.hypot(e.x-x,e.z-z)<step*.35){
  const way=detours.get(e)||{side:1,end:0};detours.set(e,way)
  if(t>way.end)way.side=-way.side
  way.end=t+1.2
  for(const bend of [1.1,1.7,2.3])if(free(x+Math.sin(a+way.side*bend)*step,z+Math.cos(a+way.side*bend)*step)){e.x=x+Math.sin(a+way.side*bend)*step;e.z=z+Math.cos(a+way.side*bend)*step;break}
 }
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
 if(evading())return floatAt(p,'Dodged','#9df0ff')
 if(guard>t)feel.emit('guard',{x:p.x,z:p.z,cls:p.cls})
 const amount=fight.struck(e,n,heavy)
 aggro=t+4;if(!amount)return
 p.hp=Math.max(0,p.hp-amount);tale.hurt();if(!run&&p.hp<st.maxHp/2)bountyEvent(p,{type:'spree',reset:true},here());floatAt(p,'−'+amount,'#ff8b79');sound(4)
 if(p.hp<=0)defeat()
}
function enemyAI(e,dt){
 let d=dist(e,p)
 if(e.locked)return false
 if(!e.active&&(e.boss||e.elite||e.duel||run)&&d<(run?9:5)){e.active=true;e.bigAt=t+5}
 if(!e.active)return e.boss||e.elite||e.duel||run?false:wander(e,dt)
 if(!run&&(d>26||Math.hypot(e.x-e.baseX,e.z-e.baseZ)>32)){
  e.active=false;e.threat=null;e.hp=e.max;e.x=e.baseX;e.z=e.baseZ;remove(e.safe);e.safe=null;remove(e.zone);e.zone=null;cleanse(e);if(target===e)select(null);return false
 }
 if(e.afraid>t)return false
 const foe=chooseFoe(e,p,friends,t)
 if((e.boss||e.elite||e.duel)&&t>=e.bigAt&&!e.zone&&d<16){
  e.strikes=(e.strikes||0)+1
  e.pattern=e.elite?0:((run&&run.mode!=='Dungeon'?run.tier-1:e.i)+e.strikes-1)%4
  const a=e.pattern
  const centre=a===1?e:p
  e.zone=ring(0xff3924,a===1?6:a===2?5:a===3?4.6:3.9,.43,true)
  e.zone.position.set(centre.x,ground(centre.x,centre.z)+.13,centre.z)
  if(a===2){
   e.safe=ring(0x42fcbd,2.7,.88);e.safe.position.set(p.x,ground(p.x,p.z)+.19,p.z);scene.add(e.safe)
  }
  scene.add(e.zone);e.resolve=t+(a===3?1.55:2.35);cue(e.m,2,(e.resolve-t)/.48)
  feel.emit('windup',{model:e.m,x:e.x,z:e.z,beast:!!e.m?.userData.rig?.beast,boss:!!e.boss,pattern:e.pattern,length:e.resolve-t})
 }
 if(e.zone){
  if(t>=e.resolve){
   const r=dist(p,e.zone.position),fail=e.pattern===2?r>2.7:r<(e.pattern===1?6:e.pattern===3?4.6:3.9)
   if(fail&&evading())floatAt(p,'Dodged','#9df0ff')
   else if(fail){wound(model,t,1.6,.07);tremor.add(t,.8,p.x-e.x,p.z-e.z);damage(e,e.dmg*(e.pattern===3?2.05:2.7)*(e.grip>1?1.2:1),true)}
   else if(e.pattern===2)heal(st.maxHp*.13)
   const centre=e.zone.position.clone();centre.y+=.33
   spells.event({origin:centre,target:centre,hue:e.pattern===2?7:e.pattern===3?0:10,height:.46,action:2,start:t,land:t,end:t+.74,scale:1.42,enemy:true})
   remove(e.safe);e.safe=null;remove(e.zone);e.zone=null;e.bigAt=t+7
   e.next=Math.max(e.next,t+.64)
  }
  return false
 }
 // A keeper facing a whole party also strikes everyone at once. This is what the healer is for.
 if(e.boss&&e.grip>1&&t>=(e.roarAt??=t+8)){
  e.roarAt=t+11;floatAt(e,'Roar','#ffb37a',4.4);flash(e,0xff7a45,9);cue(e.m,2,.9);tremor.add(t,.4,p.x-e.x,p.z-e.z)
  for(const f of allies())hurtAlly(e,f,f.max*.17)
  damage(e,st.maxHp*.14);if(death)return false
 }
 let attackRange=e.bg&&e.cls===2?10:e.boss?4.1:2.85
 const drag=e.slow?.end>t?e.slow.v:0,rush=e.affix===0?1.33:e.affix===2&&e.hp<e.max*.4?2:1
 if(chase(e,foe,(e.boss?4:3.45)*(1-drag)*Math.min(1.33,rush),dt,attackRange))return true
 e.m.rotation.y=Math.atan2(foe.x-e.x,foe.z-e.z)
 if(t>=e.next){e.next=t+1.85*(1+drag*.6)/rush;attack(e,foe,0,()=>{if(foe!==p)return hurtAlly(e,foe,e.dmg*(e.grip||1));const was=p.hp;damage(e,e.dmg*(1+((e.grip||1)-1)*(role()==='Tank'?1:.6)));if(e.affix===3&&p.hp<was)e.hp=Math.min(e.max,e.hp+e.max*.035)})}
 return false
}
function allyAI(e,dt){
 if(e.leaves&&t>e.leaves){dismiss(e);return false}
 if(e.down){
  // Healers bring a friend back quickly. Anyone else needs to catch their breath.
  if(t>e.down||t>=aggro&&t>e.fell+3||t>e.fell+6&&(role()==='Healer'||friends.some(f=>f.ally==='Healer'&&!f.down))){rise(e);floatAt(e,'Back on their feet','#9dffc0')}
  return false
 }
 if(t>=aggro&&e.hp<e.max&&t>(e.mended||0)){e.mended=t+1;e.hp=Math.min(e.max,e.hp+e.max*.1)}
 if(e.ally==='Ward')return tale.walk(e,dt)
 if((e.ally==='Tank'||e.pet&&p.cls===2&&!e.leaves)&&t>(e.calls||0)&&t<aggro){e.calls=t+(e.pet?12:8);if(e.pet){if(target?.active)taunt(target,e,4,t)}else rally(e)}
 let foe=target&&!target.locked?target:near.find(f=>f.active&&!f.wait)
 let j=friends.indexOf(e),side=j%2?-1:1
 const dest={x:p.x+Math.cos(yaw)*side*(2.55+j*.55)-Math.sin(yaw)*.65,z:p.z+Math.sin(yaw)*side*(2.55+j*.55)+Math.cos(yaw)*.65}
 if(dist(e,p)>17){e.x=p.x;e.z=p.z}
 if(e.ally==='Healer'&&t>e.next){
  const hurtOne=mostHurt(allies()),need=hurtOne&&hurtOne.hp/hurtOne.max<Math.min(.92,p.hp/st.maxHp)?hurtOne:p.hp<st.maxHp*.9?p:null
  if(need){e.next=t+3.2;support(e,4,12);flash(need,0x76ff83,2,e);if(need===p)heal(st.maxHp*.095);else mendAlly(need.max*.1,true,need)}
 }
 if(!foe||!foe.active||e.ally==='Healer')return chase(e,dest,8.4,dt,.6)
 const ranged=e.ally==='Damage'
 if(chase(e,foe,7,dt,ranged?10:2.45))return true
 e.m.rotation.y=Math.atan2(foe.x-e.x,foe.z-e.z)
 if(t>e.next){
  e.next=t+1.85;const damage=st.power*(ranged?.69:e.pet?.41:.36)
  attack(e,foe,0,()=>e.pet?petBite(foe,damage*(1+fight.v('pet')+fight.buff('pet')+(fight.dotted(foe)?fight.v('petBleed'):0))):(addThreat(foe,e,damage*jobs[e.ally].threat),hurt(foe,damage)))
 }
 return false
}
function refreshUI(){
 restat();p.hp=Math.min(p.hp,st.maxHp)
 text('#who',p.name);text('#lv',p.level)
 $('#face').style.cssText=portrait(p.cls)
 html('#shortcuts',ico('Gear','Gear','Equipment and bag','tool')+ico('Journey','Journey','Challenges','tool')+ico('Menu','menu','Game menu','tool'))
 html('#combat',[0,1,2,3,4,5,6,7].map(k=>{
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
function tickParty(){
 const list=allies(),h=list.map((f,j)=>{
  const share=f.down?0:f.hp/f.max
  return '<button data-act="ward-'+j+'" class="'+(f===ward?'chosen ':'')+(f.down?'down':share<.35?'low':'')+'" aria-label="'+f.name+', '+Math.round(share*100)+'% health"><b>'+f.name+'</b><small>'+(f.down?'Down '+Math.ceil(f.down-t):f.ally==='Ward'?'Protect':f.ally)+'</small><i style="width:'+Math.round(share*100)+'%"></i></button>'
 }).join('')
 let el=$('#party');if(!el){if(!list.length)return;$('#hud').insertAdjacentHTML('beforeend','<div id="party"></div>');el=$('#party')}
 if(!el?.style)return
 if(h!==partyText){partyText=h;html('#party',h)}
 const above=$($('#gain')?.hidden===false?'#gain':'#objective');el.style.top=above.offsetTop+above.offsetHeight+6+'px'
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
function uiTick(){
 text('#hpText',Math.ceil(p.hp)+' / '+st.maxHp);$('#hp').style.width=100*p.hp/st.maxHp+'%'
 text('#region',run?run.mode:land[here()])
 if(target?.wait||target&&!target.m)select(null)
 if(target){
  if($('#notice').textContent)html('#notice','')
  let s=target.name+' · '+target.level
  if(s!==targetFrame){
   targetFrame=s;const k=target.kind??5
   html('#target','<span class="portrait monster" style="background-position:'+k%3*50+'% '+Math.floor(k/3)*100+'%"></span><span class="unitInfo"><b>'+s+'</b><span class="bar"><i></i><small></small></span></span>')
  }
  $('#target i').style.width=target.hp/target.max*100+'%';text('#target small',Math.ceil(target.hp)+' HP · '+Math.round(dist(p,target))+' m')
 }
 let obj=run?[run.mode+(['Dungeon','Vault'].includes(run.mode)?'':' · T'+run.tier),'Wave '+Math.min(run.wave+1,run.total)+' of '+run.total+' · Leave',null]:nextTask()
 let s='<b>'+obj[0]+'</b>'+obj[1]+(obj[2]?' <small>'+Math.round(dist(p,obj[2]))+' m</small>':'')
 if(s!==task){html('#objective',s);task=s}
 $('#xp i').style.width=(p.level===60?100:100*p.xp/need(p.level))+'%'
 text('#xp span',p.level===60?'Gear '+st.score+' · Tier '+p.maxTier:p.xp+' / '+need(p.level)+' XP')
 if(changes&&!$('#shortcuts .tool i'))$('#shortcuts .tool').insertAdjacentHTML('beforeend','<i></i>')
 goal=run?null:route(p,obj[2]);compass(radar,p,yaw,run,near,goal,target);guideTick()
 $('#player .windup i').style.width=(100*cl(1-(auto-t)/((p.cls===3?1:1.42)*(1-fight.haste)),0,1))+'%'
 $('#player').classList.toggle('wounded',p.hp<st.maxHp*.25)
 $('#player').classList.toggle('guarded',guard>t)
 looting=run?null:near.filter(e=>e.poi&&!e.dead&&!e.mute&&dist(p,e)<4.8).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 display('use',!!looting);if(looting)text('#use',(({guide:'Talk to ',find:'Collect ',herb:'Gather ',chest:'Open ',cave:'Enter ',scout:'Survey ',camp:'Rest at ',rescue:'Help ',vault:'Inspect '})[looting.poi]||looting.verb+' ')+looting.name.replace(/^The /,'the '))
 tickResource();tickParty()
 const warning=near.find(e=>e.zone)
 text('#telegraph',warning?['Heavy strike · Leave the circle','Shockwave · Move away','Sanctuary · Stay in the green ring','Flash fire · Move now'][warning.pattern]+(warning===target&&warning.pattern!==2&&fight.ready(6)?', or break it with '+fight.skill(6).n:''):'')
 text('#shieldTime',guard>t?'Guard '+Math.ceil(guard-t)+'s':'')
 $('#telegraph').classList.toggle('shelter',warning?.pattern===2)
 const rest=cl(1-(t-rollAt)/rollRest,0,1),roller=$('#dodge')
 roller.classList.toggle('resting',rest>0);roller.style.setProperty('--angle',rest*360+'deg')
 $('#combat').childNodes.forEach((b,k)=>{
  let x=p.level<unlock[k]?'Lv '+unlock[k]:cooldown[k]>t?Math.ceil(cooldown[k]-t)+'':''
  if(b.firstChild.textContent!==x)b.firstChild.textContent=x
  const remain=k>0?cl((cooldown[k]-t)/(k?fight.cd(k):1),0,1):0
  const lock=p.level<unlock[k]
  b.classList.toggle('locked',lock)
  if(remain||b.classList.contains('cooling'))b.style.setProperty('--angle',remain*360+'deg')
  b.classList.toggle('cooling',remain>0)
  b.classList.toggle('lit',(k===0&&!!target)||k===queued&&k>0||k===6&&!!warning&&warning===target&&warning.pattern!==2&&fight.ready(6))
  b.classList.toggle('poor',k>0&&!lock&&!remain&&!fight.canPay(k))
  b.classList.toggle('primed',k>0&&!lock&&!remain&&(fight.isFree(k)||!!fight.boost[k]||k===5&&fight.full&&!!fight.skill(5).all))
 })
}
function guideTick(){
 if(offer&&(t>offerUntil||!p.inventory.includes(offer)))offer=null
 display('gain',!!offer)
 if(offer){const up=offer.ilvl-(p.gear[offer.slot]?.ilvl||0);const line='<small>Better gear</small><b>'+offer.name+'</b><span>+'+up+' · Equip</span>';if($('#gain').dataset.item!==line){$('#gain').dataset.item=line;html('#gain',line)}}
 const next=$('#notice').textContent||run||looting?'':lesson({loot:p.inventory.length>0&&!offer,fighting:!!target&&dist(p,target)<range()+2})
 if(next!==hint){hint=next;$('#coach').className='at-'+hint;$('#hud').dataset.hint=hint}
 text('#coach',lessonText(hint,keyboard))
}
// A marker over the objective, or an arrow at the edge when it is out of view.
function wayfind(){
 const el=$('#way'),d=goal?dist(p,goal):0
 const on=!!goal&&!target&&d>9
 el.hidden=!on;if(!on)return null
 vec.set(goal.x,ground(goal.x,goal.z)+3.2,goal.z).applyMatrix4(camera.matrixWorldInverse)
 const at=bearing(vec,camera.aspect,camera.fov,innerWidth,innerHeight)
 el.style.transform='translate('+Math.round(at.x)+'px,'+Math.round(at.y)+'px) translate(-50%,'+(at.edge?-50:-100)+'%)'
 el.classList.toggle('afar',at.edge);el.lastElementChild.style.transform='rotate('+(at.edge?at.turn:Math.PI/2)+'rad)'
 text('#way span',Math.round(d)+' m');return at
}
function stepPlay(dt){
 if(death){
  const q=cl((t-fallTime)/.91,0,1)
  animateActor(model,false,0,q)
  if(q>=1)defeatedPanel()
  return
 }
 advanceCombat()
 if(death||screen||ui!=='play')return
 if(run?.between&&t>run.between){
  if(run.wave>=run.total){victory();return}
  spawnWave()
 }
 if(t>=spawnTime){updateNear();spawnTime=t+.27}
 fight.tick(dt,t<aggro);if(!run)tale.tick(dt)
 if(death||ui!=='play'||screen)return
 const old=here()
 let dx=stick.x+Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),dz=stick.z+Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
 if(keys.q)yaw-=dt*2;if(keys.e)yaw+=dt*2
 let len=Math.hypot(dx,dz),moving=len>.09
 const rolling=t-rollAt<rollTime
 if(rolling){
  const pace=dt*11.4*(1-.62*(t-rollAt)/rollTime)
  move(p,Math.sin(rollDir)*pace,Math.cos(rollDir)*pace);p.angle=rollDir;moving=false;len=0
 }
 if(dash){
  if(dash.foe.wait||!dash.foe.m||t>dash.end||!chase(p,dash.foe,34,dt,dash.foe.boss?3.6:2.4))dash=null
  else{moving=true;p.angle=Math.atan2(dash.foe.x-p.x,dash.foe.z-p.z)}
 }else if(moving){
  if(!run&&t>=ambushAt&&dist(p,pos(here()))>29&&!target){
   ambushAt=t+65+int(70)
   const i=here(),a=validSpot({x:p.x+7*Math.sin(yaw),z:p.z-7*Math.cos(yaw)})
   const e=unit({...a,i,level:cl(p.level,levels[i],levels[i+1]-1),enemy:true,kind:(kinds[i]+1)%4,name:'Shardsworn prowler',ambush:true,factor:1.8,force:1.15})
   e.active=true;updateNear();announce('Ambush','A prowler blocks the road. Defeat it for bonus loot.')
  }
  approach=false;queued=0;autoTurn=0
  let a=Math.atan2(dx,dz)-yaw,s=Math.min(len,1)*dt*7.6
  move(p,Math.sin(a)*s,Math.cos(a)*s);p.angle=a
  if(walked<4&&(walked+=s)>=4)learn('move')
 }
 if(!run&&old!==here()){checkZone();if(ui==='movie')return}
 if(target&&(!target.m||target.wait||dist(p,target)>39))select(null)
 if(target&&!target.locked&&!rolling){
  if(autoTurn>t&&!drag){
   const diff=Math.atan2(target.x-p.x,p.z-target.z)-yaw
   yaw+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(dt*8,1)
  }
  const reach=range()+(target.boss?1.2:0)
  if(dist(p,target)>reach){
   if(approach){moving=chase(p,target,6.6,dt,reach-.08);p.angle=Math.atan2(target.x-p.x,target.z-p.z)}
  }else{
   approach=false
   if(queued&&t>=castLock){let k=queued;queued=0;cast(k)}
   if(target&&auto<=t&&t>=hitTime){auto=t+(p.cls===3?1:1.42)*(1-fight.haste);playerAttack(target,0)}
  }
 }
 if(ui!=='play')return
 if(!run&&here()!==old&&!p.zones.includes(here())){checkZone();if(ui==='movie')return}
 const y=ground(p.x,p.z);camY+=cl(dt*10,0,1)*(y-camY)
 model.position.set(p.x,y,p.z)
 // Maintain the direction of a committed swing. Ease back into travel on recovery.
 const facing=t<hitTime&&target?.m?Math.atan2(target.x-p.x,target.z-p.z):p.angle
 const turn=facing-model.rotation.y
 model.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*17))
 model.userData.ready=!!(target?.enemy&&dist(p,target)<range()+7)||t<aggro
 animateActor(model,moving||rolling,0,0,rolling?Math.max(.001,(t-rollAt)/rollTime):0)
 for(const e of near){
  if(!e.m||e.wait||e.dead)continue
  e.m.userData.ready=!!(e.active||e.ally&&t<aggro)
  let walk=e.enemy?enemyAI(e,dt):e.ally?allyAI(e,dt):e.wander?wander(e,dt):false
  if(death||ui!=='play')return
  if(!e.m)continue
  let h=ground(e.x,e.z)
  e.m.position.set(e.x,h,e.z)
  if(e.poi==='find'||e.poi==='herb'){e.m.rotation.y=t*1.8;e.m.position.y+=.18*Math.sin(t*2)}
  else if(e.face!=null&&!e.look){e.m.rotation.y=e.face;animateActor(e.m,walk,e.v)}
  else if(e.m.userData.rig&&(dist(e,p)<18||e.active||e.ally||frame%2===0))animateActor(e.m,walk,e.v,e.down?cl((t-e.fell)/.9,0,1):0)
 }
 if(t>aggro&&p.hp<st.maxHp&&t>healTime){healTime=t+1;heal(st.maxHp*.06,false)}
 if(t>saveTimer){saveTimer=t+6;save()}
 if(frame===1||frame%3===0)uiTick()
 closingIn+=(Number(!!target&&dist(p,target)<6.3)-closingIn)*Math.min(1,dt*5)
 const a=cl(tilt+closingIn*.37,-.05,1.18),d=(cameraDist+closingIn*.95)*Math.cos(a),cx=p.x-Math.sin(yaw)*d,cz=p.z+Math.cos(yaw)*d,cy=Math.max(camY+1.62+Math.sin(a)*(cameraDist+closingIn*.95),ground(cx,cz)+1.2)
 // Step to one side in a close fight, so the hero never hides the enemy.
 const aside=run?0:closingIn*.95,ax=Math.cos(yaw)*aside,az=Math.sin(yaw)*aside
 camera.position.set(cx+ax,cy,cz+az)
 tremor.apply(camera,t)
 camera.lookAt(p.x+Math.sin(yaw)*1.9+ax*.35,camY+1.67,p.z-Math.cos(yaw)*1.9+az*.35)
}
function labels(){
 const placed=[],mark=wayfind()
 if(mark)placed.push({x:mark.x,y:mark.y-(mark.edge?0:18),w:16})
 const sorted=near.filter(e=>e.label&&e.m&&!e.wait).sort((a,b)=>a===target?-1:b===target?1:dist(a,p)-dist(b,p))
 for(const e of sorted){
  if(!e.label||!e.m||e.wait)continue
  let d=dist(e,p)
  if((d>(e.boss?33:e.poi?25:e.wander?10:run?24:16)||e.poi==='find'&&(p.progress[e.i]<3||p.trial)&&d>4.8)&&target!==e){e.label.hidden=true;continue}
  let y=e.look?propHeight(e):locationTypes.includes(e.poi)?4.8:e.boss?4.95:e.poi==='find'?2:e.poi==='cave'?3.85:e.poi==='chest'?1.4:e.enemy&&e.kind!=null&&!e.elite?2.03:2.83
  project(e.label,e.x,e.m.position.y+y,e.z)
  if(e.label.hidden)continue
  const X=(proj.x+1)*innerWidth/2,Y=(1-proj.y)*innerHeight/2
  const len=Math.max(45,e.name.length*3.3+18)
  if((Y<65&&target&&Math.abs(X-innerWidth/2)<len+110)||(Y<136&&X<innerWidth*.29+len)||(Y<125&&X>innerWidth-129-len)||(Y<63&&X>innerWidth-255-len)){e.label.hidden=true;continue}
  if(e!==target&&((Y<60&&X<innerWidth*.28)||(Y<100&&X>innerWidth-120)||placed.some(a=>Math.abs(X-a.x)<a.w+len&&Math.abs(Y-a.y)<23))){e.label.hidden=true;continue}
  placed.push({x:X,y:Y,w:len})
  e.label.classList.toggle('chosen',target===e)
  if(e.enemy){let b=e.label.firstChild.nextSibling;b.style.width=Math.max(1,e.hp/e.max*100)+'%';b.hidden=e.hp===e.max&&target!==e}
 }
 drawFx()
}
function loop(now){
 requestAnimationFrame(loop)
 const elapsed=now-last
 if(elapsed>0&&elapsed<frameGap(opts.saver))return
 const dt=Math.min(elapsed/1000,.12);last=now
 if(taken){yieldHero();return}
 if(!renderer||ui==='title'||screen||doc.hidden)return
 if(frame>4&&budget.sample(elapsed))fitViewport()
 const level=budget.detail(quality)
 t+=dt;frame++;finishClock(t)
 if(ui==='create')animatePreview(dt)
 if(ui==='movie')animateMovie(dt)
 if(ui==='play'){p.played+=dt;stepPlay(dt)}
 if(screen)return
 if(run)run.tick(t,camera);else stepWorld(t,camera,level)
 model?.userData.castShadowAt?.(t)
 if(p)for(const e of near)e.m?.userData.castShadowAt?.(t,level>0?dist(e,p):99)
 if(ui==='play'||ui==='create')spells.update(scene,camera,t,level,near,ui==='play'&&guard>t?model:null)
 else spells.reset()
 scene.userData.paintTick?.(t,run?run.i:ui==='create'?0:here(),level)
 renderer.render(scene,camera)
 if(renderer instanceof SoftwareRenderer&&spells.mesh.visible)spells.software(renderer)
 if(ui==='play')labels()
}
function closePanel(){
 if(death||run?.done)return
 display('panel',false);screen='';resetInput();frame=0
}
function dialog(title,body,esc=false){
 display('toast',false)
 resetInput();screen='dialog';holdFocus();display('panel',true)
 html('#panel','<div class="sheet" style="max-width:660px;height:auto;max-height:100%;padding:20px"><div class="row" style="justify-content:space-between;margin-bottom:14px"><h2>'+title+'</h2>'+(esc?ico('close','close','Close'):'')+'</div><div class="flow" style="overflow:auto">'+body+'</div></div>')
 $('#panel').setAttribute?.('aria-label',title);$('#panel').focus?.({preventScroll:true})
}
function holdFocus(){if($('#panel').hidden)priorFocus=doc.activeElement}
function guide(){
 return '<div class="flow"><h3>Find your way</h3><p>Move with your left thumb. Drag anywhere on the world to turn the camera. Pinch to move it closer or further away. The gold marker and the ring on the map lead to your objective. Tap the map to travel. Tap the quest to read the journal. Use Match field companions in the journal to recruit two allies for outdoor hunts.</p><h3>Fight</h3><p>Tap an enemy or the crossed swords to approach and attack. Your basic attack repeats in range. Tap the enemy’s health bar to stop. The blue bar shows when your next automatic attack is ready. Use the smaller buttons as they recharge. The bar under your health is your class’s own resource. Some skills fill it and stronger ones spend it. New skills arrive at levels 10, 20 and 35. Talents explains each one. Raise your guard just before a heavy strike to block all of it, or break the strike with your level 20 skill. Move out of red circles before a heavy strike. Stay inside a green ring to recover health. Tap the roll button to dodge in the direction you are moving. A well-timed roll slips through any blow.</p><h3>Grow stronger</h3><p>Open the bag to compare loot. For a faster campaign, open Menu and change Classic XP to Fast XP. Use the Outfitter on an equipped slot to buy an upgrade. Spend a talent point every two levels. Bounties in the journal pay as you hunt, and every third one earns a cache. Keepers and rare creatures drop relics that change how you fight. At 60, equip four pieces from one tier to unlock the next. Use Appearance to keep an older look.</p><h3>Save and return</h3><p>Heroes save in this browser on this device. Clearing site data removes them, so use Back up heroes in the Menu now and then. Add Everreach to your Home Screen to play full screen and offline. An interrupted challenge returns you to the field. Use landscape view. On a keyboard use WASD to move, Shift to roll, Q and E to turn, Space to attack, 1 to 7 for skills, F to interact and G to wear a better item.</p></div>'
}
function contractCard(i){
 let q=contract(p,i)
 return '<div class="tile"><div class="over">Side quest · '+(q.done?'Complete':(q.step+1)+' of 5')+'</div><b>'+q.name+'</b><p>'+q.detail+(q.goal>1&&!q.done?' · '+q.count+'/'+q.goal:'')+'</p>'+(!q.done&&!run?btn('side',p.trackSide?'Track main quest':'Track side quest'):'')+'</div>'
}
const lootTable=list=>'<ul class="relics">'+list.map(r=>'<li class="'+(p.relics?.includes(r.id)?'have':'')+'"><b>'+r.n+'</b> · '+r.slot+'<br>'+r.t+'</li>').join('')+'</ul>'
function journal(){
 let i=run?.i??here(),n=p.progress[i],q=run?null:nextTask(i)
 return '<div class="split"><div class="flow"><div class="chapterSeal" style="background-position:'+(i%2*100)+'% '+(Math.floor(i/2)*100/3)+'%"><span class="eyebrow">'+land[i]+' · Chapter '+(i+1)+'</span><h2>'+chapter[i]+'</h2></div><div class="story">'+(n===8?closing[i]+(remembered(p,i)?' '+remembered(p,i):''):story[i])+'</div><div class="list">'+(tales[i]?chapterSteps(p,i).map(s=>[s.text,s.done,s.now]):['Defeat three '+plural(i),'Collect three '+finds[i].toLowerCase(),'Return to '+courier[i],'Defeat the Shard Warden near the cave or clear '+ruins[i]].map((name,j)=>[name,n>=[3,6,7,8][j],n<[3,6,7,8][j]&&(!j||n>=[3,6,7,8][j-1])])).filter(([,done,now])=>done||now).map(([name,done,now])=>'<div class="tile'+(now?' active':'')+'">'+(done?'✓ ':'◇ ')+name+'</div>').join('')+'</div></div><div class="flow">'+contractCard(i)+bountyCard(i)+(!run?btn('companions',p.fieldParty?'Dismiss field party':'Match field companions'):'')+'<h3>Field notes</h3><p>Look for a lost coffer southeast of town, a rare creature in the southwest, a cave in the northwest and a keeper in the northeast. Defeat the rare creature to unlock a hidden vault west of town.</p><div class="tile"><b>'+rare[i]+'</b>'+(p.rares.includes(i)?'Defeated':'Rare hunt')+lootTable([trophy(i)])+'</div><div class="tile"><b>'+keepers[i]+'</b>'+(p.bosses.includes(i)?'Defeated':'World boss · also in '+ruins[i])+lootTable(keeperTable(i))+'</div><span class="eyebrow">The last shard · Legendary weapon</span><p>'+['Defeat a world boss at level 60.','Finish a tower run.','Win a heroic dungeon.','A sun fragment can now drop in any tower or raid. Each victory has a 1.7% chance.','The forge is lit. Your legendary weapon is yours.'][p.legend]+'</p><div class="row">'+btn('Journey','Challenges')+btn('Map','World map')+'</div></div></div>'
}
function illustration(mode){
 const n=['Dungeon','Heroic','Tower','Raid','Battleground','Vault'].indexOf(mode)
 return 'background-position:'+n%2*100+'% '+Math.floor(n/2)*50+'%'
}
function challenge(){
 const team=role(),names=skillNames(p)
 if(run)return '<div class="flow"><h2>'+run.mode+'</h2><p>Wave '+Math.min(run.wave+1,run.total)+' of '+run.total+' · '+(run.solo?'Solo':friends.filter(f=>!f.pet).map(f=>f.name+' · '+f.ally).join(' / '))+'</p><p>Leaving ends this encounter. You keep all previously earned rewards.</p><div class="row">'+btn('close','Keep fighting','btn')+btn('return','Leave encounter')+'</div></div>'
 const mode=selectedMode,normal=mode==='Dungeon',locked=!normal&&p.level<60
 const brief={Dungeon:'Fight through a pack and its keeper. Win experience and a rare or epic item.',Tower:'Face three waves alone. Your first win also awards a special cape.',Heroic:'Fight a stronger pack and its keeper. Win solo or bring two allies.',Raid:'Survive two waves of guards and defeat a powerful keeper. Fight alone or bring three allies.',Battleground:'Defeat two teams of rival AI adventurers.'}
 return '<div class="split"><div class="flow"><div class="eyebrow">'+(p.trial?'Level 60 trial · Separate save':p.name+' · '+classes[p.cls])+'</div><div class="list">'+arenaModes.map(m=>btn('mode-'+m,'<span class="encIcon" style="'+illustration(m)+'"></span><b>'+(m==='Dungeon'?ruins[here()]:m)+'</b><small>'+(m==='Dungeon'?'Dungeon · Level '+levels[here()]+'+':p.level<60?'Unlocks at level 60':Math.round(100*chance[m])+'% set drop')+' · '+(p.wins[m]||0)+' wins</small>','tile'+(m===mode?' active':''))).join('')+'</div></div><div class="flow"><div class="encounter" style="'+illustration(mode)+'"><h2>'+mode+'</h2></div><p>'+brief[mode]+'</p>'+(!normal?'<label class="eyebrow">Armour tier</label><select id="tierChoice">'+orders.map((n,i)=>'<option value="'+(i+1)+'" '+(selectedTier===i+1?'selected':'')+' '+(i+1>p.maxTier?'disabled':'')+'>T'+(i+1)+' · '+n+(i+1>p.maxTier?' · Locked':'')+'</option>').join('')+'</select>':'')+(locked?'<p>Reach level 60 or create a separate trial hero.</p>':'<div class="row">'+btn('solo','Enter solo','btn')+(mode!=='Tower'?btn('party','Match AI party'):'')+'</div>')+'<small>'+(normal?'The local dungeon follows your level within the region.':'Each win gives one item. Equip four matching pieces to unlock the next tier.')+(mode!=='Tower'?' Your role is '+team.toLowerCase()+'. AI allies fill the remaining roles.':'')+'</small>'+ (p.level>=2?btn('Talents','Talents · '+(Math.floor(p.level/2)-p.talents.reduce((a,b)=>a+b))+' unspent'):'')+'</div></div>'
}
function mapHTML(){
 const i=run?.i??here(),m=selectedMap
 let svg='<svg class="map" viewBox="0 0 760 412" xmlns="http://www.w3.org/2000/svg"><image href="map.webp" width="760" height="412" preserveAspectRatio="none"/>'
 for(let j=0;j<8;j++){
  const [x,z]=centres[j],sel=m===j,shift=!run&&i===j&&Math.abs(p.z-z)<43?(p.z>=z?-39:39):0
  svg+='<g transform="translate('+(x+380)+' '+(z+206+shift)+')" data-place="'+j+'" style="cursor:pointer"><rect x="-90" y="'+(-90-shift)+'" width="180" height="180" fill="transparent"/><path d="M-82 0l9 -28H73L82 0 73 28H-73Z" fill="'+(sel?'#163446':'#081321')+'" fill-opacity=".9" stroke="'+(sel?'#ffe59d':'#c59a58')+'" stroke-width="'+(sel?4:2)+'"/><g text-anchor="middle" font-weight="bold" fill="#fff6da" font-family="Inter"><text font-size="20" y="-3">'+land[j]+'</text><text fill="#ffda91" y="20" font-size="17">'+(p.completed.includes(j)?'✓ ':p.zones.includes(j)?'◇ ':'')+levels[j]+' – '+(levels[j+1]-1)+'</text></g></g>'
 }
 if(!run)svg+='<g pointer-events="none"><circle cx="'+(380+p.x)+'" cy="'+(206+p.z)+'" r="10" fill="#0e2446"/><circle cx="'+(380+p.x)+'" cy="'+(206+p.z)+'" r="8" fill="#39dcff" stroke="white" stroke-width="3"/></g>'
 svg+='</svg>'
 return '<div class="split atlas"><div>'+svg+'</div><div class="flow"><span class="eyebrow">'+(m<4?'Avenor':'Ilyra')+' · '+levels[m]+' to '+(levels[m+1]-1)+'</span><h2>'+land[m]+'</h2><p>'+story[m]+'</p><p>'+ruins[m]+' · '+keepers[m]+'</p><div class="row">'+(run?'Leave the encounter to travel.':p.zones.includes(m)||p.level>=levels[m]?btn('travel',i===m?'Return to town':'Travel to '+land[m],'btn'):'Walk here to unlock travel, or reach level '+levels[m]+'.')+'</div><small>Tap any region to inspect it. The blue dot shows your location. Cross the strait on either bridge.</small></div></div>'
}
function openPanel(tab){
 if(!p)return
 if(death||run?.done)return
 const again=screen===tab,scrolls=again?[$('#pane'),...$('#pane').querySelectorAll('.flow,.list')].map(e=>e.scrollTop):[],act=doc.activeElement?.dataset?.act
 display('toast',false);resetInput();screen=tab;holdFocus();display('panel',true);save()
 if(tab==='Gear')learn('bag')
 offer=null
 const points=Math.floor(p.level/2)-p.talents.reduce((a,b)=>a+b,0)
 const tabs=['Gear','Talents','Sets','Journal','Journey','Map','Menu']
 html('#panel','<section class="sheet"><div id="nav"><div class="tabs">'+tabs.map(a=>btn(a,(a==='Journey'?'Challenges':a)+(a==='Talents'&&points>0?'<i class="count" aria-label="'+points+' to spend">'+points+'</i>':''),a===tab?'active':'',a===tab?'aria-current="page"':'')).join('')+'</div>'+ico('close','close','Back to game')+'</div><div id="pane"></div></section>')
 $('#nav .active').scrollIntoView({block:'nearest',inline:'nearest'})
 let pane=$('#pane')
 if(['Gear','Talents','Sets'].includes(tab)){
  if(tab==='Gear'){changes=false;$('#shortcuts .tool i')?.remove()}
  gearPanel(pane,p,tab,gearChanged)
 }else if(tab==='Journey'){
  pane.innerHTML=challenge();let el=$('#tierChoice');if(el)el.onchange=()=>selectedTier=+el.value
 }else if(tab==='Map'){
  pane.innerHTML=mapHTML();pane.onclick=e=>{let region=e.target.closest('[data-place]');if(region){selectedMap=+region.dataset.place;openPanel('Map')}}
 }else if(tab==='Journal')pane.innerHTML=journal()
 else{
  pane.innerHTML='<div class="split"><div class="flow"><div class="row"><span class="portrait" style="'+portrait(p.cls)+'"></span><div><h2>'+p.name+'</h2><small>Level '+p.level+' · '+specs[p.cls][p.spec]+' '+classes[p.cls]+'</small></div></div><p>'+p.kills+(p.kills===1?' foe':' foes')+' defeated · '+p.completed.length+'/8 shards · '+Math.floor(p.played/60)+' minutes played</p><div class="row">'+btn('home','Save and exit','btn')+btn('help','How to play')+'</div><div class="settings">'+setting('sound','Sound',muted?'Off':'On')+setting('quality','Graphics',['Low','Balanced','High'][quality])+(p.level<60?setting('speed','XP pace',p.fast?'Fast · 4×':'Classic · 1×'):'')+optionButtons()+(doc.documentElement.requestFullscreen?setting('full','Full screen',doc.fullscreenElement?'On':'Off'):'')+'</div><p>'+(persist?'This hero saves automatically on this device. Browsers can clear saves they think are unused, so keep a backup.':'Saves are not working in this browser. Back up your heroes before you close it.')+'</p><div class="row">'+btn('backup','Back up heroes')+'</div><p>'+fight.kit.res.name+' · '+fight.kit.how+'</p><small>Adaptive graphics · '+(budget.fps?budget.fps+' FPS · ':'')+world.width+' × '+world.height+' · '+(renderer instanceof SoftwareRenderer?'Software':'WebGL')+'</small></div><div class="list">'+[0,1,2,3,4,5,6,7].map(j=>'<div class="tile"><span class="menuIcon" style="'+skillArt(p,j)+'"></span><b>'+fight.skill(j).n+(j?' · '+priceText(p,j,fight.m):'')+'</b><small>'+describe(p,j,fight.m)+(unlock[j]>p.level?' Unlocks at '+unlock[j]+'.':'')+'</small></div>').join('')+'</div></div>'
 }
 $('#panel').setAttribute('aria-label',tab==='Journey'?'Challenges':tab)
 if(again)[pane,...pane.querySelectorAll('.flow,.list')].forEach((e,i)=>e.scrollTop=scrolls[i]||0)
 const seen=()=>$('#nav .active')?.scrollIntoView({block:'nearest',inline:'center'})
 seen();if(doc.fonts?.status==='loading')doc.fonts.ready.then(seen)
 const back=act&&$('#panel [data-act="'+act+'"]');(back||$('#panel')).focus({preventScroll:true})
}
const setting=(a,label,value)=>'<button class="setting" data-act="'+a+'"><span>'+label+'</span><b>'+value+'</b></button>'
let retiring=''
async function backup(){
 save();reloadHeroes()
 const name='everreach-heroes-'+new Date().toISOString().slice(0,10)+'.json',file=new File([backupText(heroes)],name,{type:'application/json'})
 try{
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))await navigator.share({files:[file]})
  else{const a=doc.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
  notify('Backup ready · '+heroes.length+(heroes.length===1?' hero':' heroes'))
 }catch(e){if(e.name!=='AbortError')notify('The backup could not be shared from this browser.')}
}
function restore(){
 const pick=doc.createElement('input');pick.type='file';pick.accept='.json,application/json,text/plain'
 pick.onchange=async()=>{
  const file=pick.files[0];if(!file)return
  if(file.size>2e7)return notify('That file is too large to be a backup.')
  const r=restoreText(store,await file.text())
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
doc.addEventListener('click',e=>{
 if(preparing)return
 let b=e.target.closest('button[data-act]');if(!b||b.disabled)return
 const [a,n]=b.dataset.act.split('-')
 if(a!=='skill'&&a!=='dodge')sound()
 if(a!=='retire')retiring=''
 switch(a){
  case 'sound':muted=!muted;try{localStorage.setItem('er.mute',muted?'1':'0')}catch{};if(ui==='title')home();else openPanel('Menu');break
  case 'quality':quality=(quality+1)%3;try{localStorage.setItem('er.res',quality)}catch{};resize();openPanel('Menu');break
  case 'opt':changeOption(n);applyOptions(doc.documentElement);budget.target=opts.saver?30:60;budget.reset();fitViewport();openPanel('Menu');break
  case 'full':(doc.fullscreenElement?doc.exitFullscreen():doc.documentElement.requestFullscreen()).catch(()=>notify('Full screen is not available here.')).then(()=>{if(screen==='Menu')openPanel('Menu')});break
  case 'backup':backup();break
  case 'restore':restore();break
  case 'retire':{
   const h=heroes[+n];if(!h)break
   if(retiring!==h.id){retiring=h.id;roster();break}
   retiring='';if(!removeHero(store,h.id)){notify('This browser could not delete the hero.');break}
   heroes=heroes.filter(a=>a!==h);home();if(heroes.length)roster();notify(h.name+' deleted');break
  }
  case 'gain':wearOffer();break
  case 'wear':if(run?.result){offer=run.result.item;wearOffer();results()}break
  case 'help':dialog('Field guide',guide(),true);break
  case 'roster':roster();break
  case 'load':case 'continue':case 'new':case 'trial':openRealm(a,n);break
  case 'begin':begin();break
  case 'demo':previewAttack();break
  case 'home':home();break
  case 'next':movieEnd?.();break
  case 'pick':preview.choice=n;createUI();break
  case 'cls':case 'race':case 'spec':preview[a]=+n;createUI();break
  case 'close':closePanel();break
  case 'clear':select(null);break
  case 'skill':cast(+n);break
  case 'dodge':dodge();break
  case 'companions':{
   if(run)break
   p.fieldParty=!p.fieldParty
   for(const e of friends.filter(f=>f.field)){removeUnit(e);entities.splice(entities.indexOf(e),1);friends.splice(friends.indexOf(e),1)}
   fieldParty();updateNear();save();closePanel();announce(p.fieldParty?'Party matched':'Party dismissed',p.fieldParty?friends.filter(e=>e.field).map(e=>e.name+' · '+e.ally).join(' / '):'Exploring alone');break
  }
  case 'bounty':{const b=bounties(p,here())[n];p.trackBounty=p.trackBounty===b?.type?null:b?.type;p.trackSide=false;save();closePanel();break}
  case 'caches':openCache();break
  case 'cache':if(p.caches){p.caches--;closePanel();loot({slot:n,rarity:Math.random()<.12?3:2});save()}break
  case 'side':p.trackSide=!p.trackSide;save();closePanel();break
  case 'speed':p.fast=!p.fast;openPanel('Menu');break
  case 'use':interact();break
  case 'Map':selectedMap=run?.i??here();openPanel('Map');break
  case 'ward':{const f=allies()[n];ward=ward===f?null:f;if(role()==='Healer'&&ward)notify('Your healing goes to '+f.name+' first.',1600);break}
  case 'tale':closePanel();tale.pick(+n);break
  case 'Journal':openPanel(run||p.trial&&b.id==='objective'&&!p.trackSide?'Journey':'Journal');break
  case 'Journey':if(selectedMode==='Vault'&&!run)selectedMode='Dungeon';openPanel('Journey');break
  case 'Gear':case 'Talents':case 'Sets':case 'Menu':openPanel(a);break
  case 'mode':selectedMode=n;openPanel('Journey');break
  case 'travel':if(!run&&(p.zones.includes(selectedMap)||p.level>=levels[selectedMap]))teleport(selectedMap);break
  case 'solo':case 'party':launch(selectedMode,a==='solo'||selectedMode==='Tower');break
  case 'return':leaveRun();break
  case 'revive':if(run)leaveRun();p.hp=st.maxHp;death=false;teleport(here());break
  case 'replay':{
   let r=run;leaveRun(false);p.hp=st.maxHp;launch(r.mode,r.solo);break
  }
 }
})
function updateStick(e){
 const b=$('#stick').getBoundingClientRect(),r=b.width*.37,dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,d=Math.max(r,Math.hypot(dx,dy))
 stick.x=dx/d;stick.z=dy/d;$('#stick i').style.transform='translate('+stick.x*r+'px,'+stick.z*r+'px)'
}
$('#stick').onpointerdown=e=>{stickId=e.pointerId;e.currentTarget.setPointerCapture(stickId);updateStick(e)}
$('#stick').onpointermove=e=>{if(e.pointerId===stickId)updateStick(e)}
$('#view').onpointerdown=e=>{
 e.target.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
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
 if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(touches.size===2){const g=gap();if(spread>20&&g>20)zoom(spread/g);spread=g;return}
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.len+=Math.abs(dx)+Math.abs(dy)
 autoTurn=0;const k=cameraSpeed();yaw-=dx*k;tilt=cl(tilt+dy*k*(opts.flip?-.83:.83),-.05,1.1)
 if(looked<90&&(looked+=Math.abs(dx))>=90)learn('look')
}
function point(x,y){
 let best=null,score=1e6
 for(const e of near){
  if(!e.m||e.wait||(!e.enemy&&!e.poi))continue
  vec.set(e.x,e.m.position.y+(e.boss?2:.97),e.z).project(camera)
  if(vec.z>1||vec.z<0)continue
  let d=Math.hypot((vec.x+1)*.5*innerWidth-x,(1-vec.y)*.5*innerHeight-y)
  if(d<Math.max(30,innerHeight*(e.boss?2.4:1.3)/Math.max(1,camera.position.distanceTo(e.m.position)))&&d<score){best=e;score=d}
 }
 if(best?.enemy)select(best)
 else if(best?.poi){if(dist(p,best)<4.8){looting=best;interact()}else notify('Move within 4 metres of '+best.name+'.')}
 // A missed tap in the middle of a fight keeps the target.
 else if(!target?.active||dist(p,target)>20)select(null)
}
function pointerEnd(e){
 if(e.pointerId===stickId){stickId=null;stick.x=stick.z=0;$('#stick i').style.transform='none'}
 if(touches.delete(e.pointerId)&&touches.size===1)keepOptions()
 if(drag?.id===e.pointerId){
  if(e.type==='pointerup'&&ui==='play'&&!screen&&drag.len<9)point(e.clientX,e.clientY)
  drag=null
 }
}
doc.addEventListener('pointerup',pointerEnd);doc.addEventListener('pointercancel',pointerEnd)
doc.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 keyboard=true
 let k=e.key.toLowerCase()
 if(k==='escape'){
  if(screen)closePanel();else if(ui==='play')openPanel('Menu');else if(ui==='create')home();else if(ui==='movie')movieEnd();return
 }
 if(ui!=='play'||screen)return
 if(k===' '||k.startsWith('arrow'))e.preventDefault()
 if(e.repeat)return
 if(k==='q'||k==='e')learn('look')
 keys[k]=true
 if(k===' '||k==='tab'){e.preventDefault();cast(0)}
 if(k==='shift'||k==='c')dodge()
 if(k>='1'&&k<='7'&&k.length===1)cast(+k)
 if(k==='f')interact()
 if(k==='g'&&offer)wearOffer()
 if(k==='i'||k==='m'||k==='j')openPanel(({i:'Gear',m:'Map',j:'Journal'})[k])
})
doc.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false})
doc.addEventListener('visibilitychange',()=>{if(doc.hidden){resetInput();save()}})
window.addEventListener('blur',resetInput);window.addEventListener('pagehide',save);window.addEventListener('resize',resize)
world.addEventListener('webglcontextlost',e=>{e.preventDefault();save();notify('Graphics paused. Your hero is saved.',6000)})
world.addEventListener('webglcontextrestored',()=>location.reload())
$('.embers').innerHTML=Array.from({length:38},(_,i)=>'<i style="left:'+((37*i)%100)+'%;bottom:'+((71*i)%70)+'%;animation-delay:-'+(i*.47)+'s;animation-duration:'+(5+i%6)+'s"></i>').join('')
doc.addEventListener('pointerdown',e=>{keyboard=e.pointerType==='mouse'},true)
doc.addEventListener('contextmenu',e=>{if(e.target.closest('#play,#create'))e.preventDefault()})
window.addEventListener('storage',e=>{if(e.key===storage&&ui==='title'&&!screen)home()})
applyOptions(doc.documentElement)
home();if(saveNote)notify(saveNote,8000)
requestAnimationFrame(loop)
// The title comes first. Scenery and panel art follow once it is on screen.
const settle=async()=>{
 preloadWorld()
 for(const f of ['600 16px Cinzel','700 16px Cinzel','600 16px Inter','700 16px Inter','16px Lora'])doc.fonts.load(f).catch(()=>{})
 await Promise.all(['faces','abilities','rim','tools','ancestry','navy','items','beasts','map','encounters','chapters'].map(n=>new Promise(done=>{const i=new Image();i.fetchPriority='low';i.onload=i.onerror=done;i.src=n+'.webp'})))
 const sw=navigator.serviceWorker;if(!sw)return
 try{
  await sw.register('sw.js');const ready=await sw.ready
  ready.active?.postMessage({shelve:[location.href.split(/[?#]/)[0],...['cinzel-latin-600','cinzel-latin-800','inter-latin-400','inter-latin-600','inter-latin-700','lora-latin-400'].map(f=>new URL(f+'-normal.woff2',location.href).href),...new Set(performance.getEntriesByType('resource').map(r=>r.name))]})
 }catch{}
}
if(doc.readyState==='complete')settle();else window.addEventListener('load',settle)
