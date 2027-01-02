// Outside the fighting: settings, backups, the list of heroes, and the cards that introduce new things.
// Split off from main.js, which hands over what it shares in `game`.
import {shouldAsk,asked as askedBackup,atRisk,kept as markKept} from './keepsafe.js'
import {opts,keepOptions} from './settings.js'
import {nextIntro,shown as wasShown,introName,introHTML} from './opens.js'
import {track} from './trail.js'
import {unfold} from './folds.js'
import {loadHeroes,backupText,restoreText} from './saves.js'
import {portrait,land} from './lore.js'
import {classes} from './gear.js'
import {zoneAt} from './world.js'
import {hush} from './talk.js'
import {learn} from './coach.js'
import {skills} from './skills.js'
export function realm(game){
const {btn,display,doc,here,home,html,living,newHero,pos,quiet,reloadHeroes,startHero,store}=game
const setting=(a,label,value)=>'<button class="setting" data-act="'+a+'"><span>'+label+'</span><b>'+value+'</b></button>'
// Every few levels, in town and with nothing going on, the game asks for a backup. Never in the first twenty
// seconds: the card stops the game, and over a world still being drawn that looks like a start that hangs.
let guarded={}
function askBackup(){
 if(guarded.p!==game.p)guarded={p:game.p,at:game.t+20}
 if(game.t<guarded.at&&game.t>guarded.at-21)return false
 if(!game.p||game.run||game.screen||game.ui!=='play'||game.death||game.t<game.aggro||game.chat||!game.persist||!shouldAsk(game.p)||game.dist(game.p,pos(here()))>29)return false
 askedBackup(game.p);game.dialog('Keep '+game.p.name+' safe','<p>You are level '+game.p.level+', and '+(opts.kept?'the last backup is '+atRisk(game.p)+' levels old.':'there is no backup yet.')+' Browsers can clear saves they think are unused. A backup is a small file you keep, and Restore on the title screen brings every hero back.</p><div class="row">'+btn('backup','Back up now','btn')+btn('close','Later')+'</div>',true);return true
}
function showNew(){
 if(!game.p||game.run||game.screen||game.ui!=='play'||game.death||game.t<game.aggro||game.target?.active||game.chat||game.t<game.introAt||game.steed||game.harvest.job||living.event||game.$('#notice').innerHTML)return
 const k=nextIntro(game.p);if(!k)return
 game.introAt=game.t+90;wasShown(game.p,k);game.save();game.sting('discover');game.dialog(introName(k),introHTML(k,here(),btn),true)
}
function leadTo(k){
 const i=here();game.closePanel()
 if(k==='door'||k==='odd')game.strange.act(k==='door'?'door':'thing')
 else if(k==='word'){const w=[i,0,1].find(w=>game.wordsmith.next(w));if(w!=null)game.wordsmith.act('find'+w)}
 else if(k==='stone'){const e=game.entities.find(e=>e.stone===i);if(e){track(game.p,'pin',{x:e.x,z:e.z,n:e.name,say:'Lay a hand on the old stone'});game.save()}}
 else if(k==='stalk')game.byways.stalkers.list()
 else{game.selectedMode=game.p.level===60?game.selectedMode:'Dungeon';unfold('ch-'+{hunt:'Long hunts',arena:'The Arena',hall:'Your trophy hall'}[k]);game.openPanel('Journey');game.$('#pane [data-keep="ch-'+{hunt:'Long hunts',arena:'The Arena',hall:'Your trophy hall'}[k]+'"]')?.scrollIntoView?.({block:'start'})}
 game.uiTick()
}
async function backup(){
 // The hero being played stays the one that is saved from here on. Only the file gets a copy.
 game.save();const kept=game.persist?loadHeroes(store).heroes:[],list=kept.length?kept:game.heroes
 const name='everreach-heroes-'+new Date().toISOString().slice(0,10)+'.json',file=new File([backupText(list)],name,{type:'application/json'})
 try{
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))await navigator.share({files:[file]})
  else{const a=doc.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
  markKept(list);if(game.ui==='title')home();else if(game.screen==='dialog')game.closePanel();else if(game.screen==='Settings')game.openPanel('Settings')
  game.notify('Backup ready · '+list.length+(list.length===1?' hero':' heroes'))
 }catch(e){if(e.name!=='AbortError')game.notify('The backup could not be shared from this browser.')}
}
function restore(){
 const pick=doc.createElement('input');pick.type='file';pick.accept='.json,application/json,text/plain'
 pick.onchange=async()=>{
  const file=pick.files[0];if(!file)return
  if(file.size>2e7)return game.notify('That file is too large to be a backup.')
  const text=await file.text();game.save()
  const r=restoreText(store,text)
  if(r.error)return game.notify(r.error,4000)
  reloadHeroes();home();if(game.heroes.length)roster()
  game.notify(r.added?r.added+(r.added===1?' hero restored':' heroes restored')+(r.kept?' · '+r.kept+' already up to date':''):'Your heroes here already have more time played.',4500)
 }
 pick.click()
}
function roster(){
 game.dialog('Your heroes','<div class="row">'+btn('new','Create hero','btn')+btn('trial','Level 60 trial')+btn('backup','Back up')+btn('restore','Restore')+'</div>'+game.heroes.map((h,j)=>'<div class="rosterRow">'+btn('load-'+j,'<div class="row"><span class="portrait" style="'+portrait(h.cls)+'"></span><div><b>'+h.name+' · '+h.level+'</b><small>'+classes[h.cls]+' · '+(h.trial?'Trial':'Campaign')+' · '+land[zoneAt(h.x,h.z)]+' · '+(h.played<3600?Math.floor(h.played/60)+' min':(h.played/3600).toFixed(1)+' h')+' played</small></div></div>','tile')+btn('retire-'+j,game.retiring===h.id?'Delete forever':'Delete',game.retiring===h.id?'edge danger':'edge','aria-label="'+(game.retiring===h.id?'Confirm: delete '+h.name+' forever':'Delete '+h.name)+'"')+'</div>').join(''),true)
}
function openRealm(a,n){
 const go=()=>{
  if(a==='load'||a==='continue')startHero(game.heroes[+(n||0)])
  else {game.closePanel();newHero(a==='trial')}
 }
 if(game.renderer){go();return}
 // Let the loading state paint before building the static terrain buffers.
 const veil=game.$('#arrival')
 game.preparing=true;veil.hidden=false
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{go()}finally{game.preparing=false;veil.hidden=true}
 }))
}
// Anything that is only words goes away when tapped.
function fold(e){
 const mark=e.target.closest('[data-fold]'),card=e.target.closest('#objective,#event,#party,#notice,#toast,#coach,#bark,#gain,#craft');if(!card)return false
 const id=card.id;if(!id)return false
 if(id==='objective'&&card.classList.contains('badge')){quiet.unfold('task',game.t);game.uiTick();return true}
 if(id==='event'){if(card.classList.contains('badge'))quiet.unfold('event',game.t);else quiet.fold('event');game.uiTick();return true}
 if(id==='notice'){clearTimeout(game.noticeTime);html('#notice','');return true}
 if(id==='toast'){clearTimeout(game.toastTime);display('toast',false);return true}
 if(id==='bark'){hush();return true}
 if(id==='coach'){if(game.hint)learn(game.hint);game.text('#coach','');return true}
 if(!mark)return false
 if(id==='objective')quiet.fold('task')
 if(id==='party'){opts.away=true;game.askedParty=0;keepOptions()}
 if(id==='gain')game.offer=null
 if(id==='craft'){const k=game.toil.k;opts.hushed=[...new Set([...opts.hushed,k])];keepOptions();game.notify(skills[k].n+' box hidden. Settings can bring it back.',2600)}
 game.uiTick();return true
}
return {setting,askBackup,showNew,leadTo,backup,restore,roster,openRealm,fold}
}
