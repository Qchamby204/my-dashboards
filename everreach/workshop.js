// The Skills screen: all ten at a glance, a page for each, making things, upgrading worn gear and the
// capes. The rules are in skills.js. Anything that makes an item or changes the hero goes through `host`.
import {showCape} from './wardrobe.js'
import * as S from './skills.js'
import {icon} from './skillcape.js'
import {ring,share} from './toil.js'
import {startGame} from './tradegames.js'
import {recipes as old,learnedRecipe,finishTrade,affordable,needs,options,trains,stock} from './trades.js'
import {pic,recipePic} from './panelart.js'
import {picture,hydrate} from './itemart.js'
import {land,levels} from './lore.js'

const {skills}=S,cap=s=>s[0].toUpperCase()+s.slice(1),num=n=>Math.floor(n).toLocaleString('en')
const order=['weapon','head','shoulders','chest','hands','waist','legs','feet','back']
const rare=['#cfd9e7','#8bde9a','#70bbff','#d69aff','#ffb665']
// What a crafted piece is called, by slot and by how heavy the class dresses.
const arms=['greatsword','maul','longbow','daggers','staff','sceptre','crook','branch','axe']
const nouns={plate:{head:'helm',shoulders:'pauldrons',chest:'breastplate',hands:'gauntlets',waist:'girdle',legs:'greaves',feet:'sabatons',back:'cloak'},
 hide:{head:'hood',shoulders:'mantle',chest:'jerkin',hands:'gloves',waist:'belt',legs:'leggings',feet:'boots',back:'cloak'},
 cloth:{head:'cowl',shoulders:'mantle',chest:'robe',hands:'wraps',waist:'sash',legs:'legwraps',feet:'slippers',back:'cloak'}}
export const pieceName=(cls,slot,g)=>{
 const main=slot==='weapon'?(S.weaponSkill(cls)==='smith'?'bar':'wood'):cls<2&&slot!=='back'?'bar':[4,5,6].includes(cls)?'herbs':'hides'
 const of=S.goods[main][g].replace(/ bar$/,'')
 return of+' '+(slot==='weapon'?arms[cls]:nouns[cls<2?'plate':[4,5,6].includes(cls)?'cloth':'hide'][slot])
}
// Colours of the eight grades, so a pile can be told apart at a glance.
const grades=['#a8b2bd','#d98250','#a9dcf0','#cdb9ff','#ffcc4a','#62d596','#ff7a40','#fff0b4']
const markOf={wood:'wood',ore:'mine',bar:'smith',herbs:'herb',hides:'hunt',fish:'fish',meal:'cook',dose:'brew',heart:'all'}
const lump=(kind,g,size=22)=>'<i class="sk-good" style="--tone:'+(kind==='heart'?'#ff9ad0':grades[g])+'">'+icon(markOf[kind],size)+'</i>'
const b=(id,name,look='edge',off=false,label='')=>'<button class="'+look+'" data-craft="'+id+'"'+(off?' disabled':'')+(label?' aria-label="'+label+'"':'')+'>'+name+'</button>'
const bar=(p,k)=>'<span class="sk-bar" style="--tone:'+skills[k].tint+'"><i style="width:'+(S.level(p,k)>=S.top?100:100*share(p,k)).toFixed(1)+'%"></i></span>'

// host: p, pane, open, run, save, refresh, close, levelUp(k,n), sound, forge(spec,name), wear(item), cape()
export function workshopPanel(host){
 const {p,pane}=host;stock(p);S.craft(p)
 let {0:page='',1:picked=null}=String(host.open||'').split(':'),g=null,cancel=null,job=null,say='',fresh=null
 const stop=()=>{clearTimeout(job?.timer);job=null}
 const costs=list=>'<span class="costs">'+list.map(([k,gr,n])=>'<span class="'+(S.have(p,k,gr)<n?'short':'')+'">'+lump(k,gr,16)+S.have(p,k,gr)+'/'+n+' '+(k==='heart'?'Heartstone':S.goods[k][gr])+'</span>').join('')+'</span>'
 const head=(k,title,sub)=>'<header class="sk-head" style="--tone:'+(k?skills[k].tint:'#ffd98a')+'">'+b('home','<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5L8 12L15 19" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>','edge sk-back',false,'All skills')+(k?ring(k,share(p,k),54):'')+'<div><h2>'+title+'</h2><small>'+sub+'</small>'+(k?bar(p,k):'')+'</div>'+(k?'<b class="sk-level">'+S.level(p,k)+'</b>':'')+'</header>'
 const note=()=>'<p class="say" role="status">'+say+'</p>'

 function home(){
  const worn=S.craft(p).cape
  return '<section class="work sk"><header class="sk-top"><h2>Skills</h2><span>Total <b>'+S.totalLevel(p)+'</b> / '+S.ids.length*S.top+'</span></header>'+(say?note():'')+
   '<div class="sk-grid">'+S.ids.map(k=>'<button class="tile sk-tile'+(S.level(p,k)>=S.top?' mastered':'')+'" style="--tone:'+skills[k].tint+'" data-craft="page:'+k+'">'+icon(k,30)+'<span><b>'+skills[k].n+'</b>'+bar(p,k)+'</span><strong>'+S.level(p,k)+'</strong></button>').join('')+'</div>'+
   '<div class="sk-doors">'+b('page:upgrade',icon('smith',26)+'<span><b>Upgrade your gear</b><small>Raise worn pieces up to +10</small></span>','tile sk-door')+b('page:capes',icon('all',26)+'<span><b>Capes of mastery</b><small>'+(worn?'Wearing the '+S.capeName(worn):S.mastered(p).length+' of '+S.ids.length+' earned')+'</small></span>','tile sk-door')+'</div></section>'
 }
 function gatherPage(k){
  const s=skills[k],l=S.level(p,k),best=S.grade(p,k),t=S.tool(p,k),tracked=k==='fish'?Number.isInteger(p.fishing?.track):p.trades.track===s.kind
  const rows=S.goods[s.kind].map((n,i)=>'<div class="tile sk-row'+(l<S.gates[i]?' locked':'')+'">'+lump(s.kind,i,24)+'<div><b>'+n+'</b><small>'+land[i]+(l<S.gates[i]?'':' · '+S.base[i]*(k==='hunt'?5:1)+' XP')+'</small></div><strong>'+(l<S.gates[i]?'Level '+S.gates[i]:S.have(p,s.kind,i))+'</strong></div>').join('')
  return head(k,s.n,xpLine(k))+note()+'<p class="sk-about">'+s.about+' '+s.tool+': '+(t<0?'plain':S.goods.bar[t].replace(/ bar$/,'').toLowerCase())+'.</p><div class="choices">'+b('track:'+k,tracked?'Stop searching':'Find nearest','btn',host.run)+(k==='fish'?b('trophy','Trophy fishing','edge',host.run):'')+'</div><div class="sk-list">'+rows+'</div>'+capeTile(k)
 }
 const xpLine=k=>{const l=S.level(p,k),xp=S.craft(p).xp[k];return l>=S.top?num(xp)+' XP · Mastered':num(S.xpFor(l+1)-xp)+' XP to level '+(l+1)}
 const capeTile=k=>'<div class="tile sk-row sk-cape" style="--tone:'+skills[k].tint+'">'+icon(k,26)+'<div><b>'+S.capeName(k)+'</b><small>'+S.capePerk(k)+'</small></div>'+(S.level(p,k)>=S.top?b('cape:'+k,S.craft(p).cape===k?'Take off':'Wear','btn'):'<strong>Level '+S.top+'</strong>')+'</div>'
 // Everything one grade offers, with the highest the hero can work opened first.
 function makePage(k){
  const s=skills[k],l=S.level(p,k),best=S.grade(p,k);g??=best
  const list=S.recipes(p,k).filter(r=>r.g===g),patterns=old.filter(r=>trains[r.kind]===k&&learnedRecipe(p,r))
  const chips='<div class="ribbon" role="group" aria-label="Grade">'+S.gates.map((at,i)=>'<button class="edge sk-chip" data-craft="grade:'+i+'" aria-pressed="'+(i===g)+'" style="--tone:'+grades[i]+'">'+(l<at?'Lv '+at:S.goods[{smith:'bar',carve:'wood',sew:'hides',cook:'meal',brew:'dose'}[k]][i].replace(/ (bar|hide|draught)$|^Cooked /g,''))+'</button>').join('')+'</div>'
  return head(k,s.n,xpLine(k))+note()+fruit()+chips+'<div class="sk-list">'+list.map(r=>recipe(r,l)).join('')+'</div>'+
   (patterns.length?'<h3>Old recipes</h3><div class="sk-list">'+patterns.map(special).join('')+'</div>':'')+capeTile(k)
 }
 const title=r=>r.gear?pieceName(p.cls,r.slot,r.g):r.n
 function recipe(r,l){
  const open=l>=r.level,ready=!r.hero||p.level>=r.hero,n=S.times(p,r.cost),busy=job?.id===r.id,done=r.tool&&S.tool(p,r.tool)>=r.g
  const gear=r.gear&&S.pattern({...p,level:Math.max(p.level,r.hero)},r,()=>1),worn=gear&&p.gear[r.slot]
  const text=r.gear?cap(r.slot)+' · iLvl '+gear.ilvl+(worn?' · Yours '+worn.ilvl:''):r.say||(r.out?'You have '+S.have(p,r.out[0],r.out[1]):'')
  const gate=!open?'Level '+r.level:!ready?'Hero '+r.hero:done?'Owned':''
  const keep=!r.gear&&!r.tool
  return '<div class="tile sk-row sk-make'+(gate&&!done?' locked':'')+'">'+(r.gear?'<i class="sk-slot">'+picture(p.cls,{slot:r.slot,rarity:gear.rarity,tier:0,ilvl:gear.ilvl})+'</i>':r.tool?'<i class="sk-good" style="--tone:'+grades[r.g]+'">'+icon(r.tool,24)+'</i>':r.out?lump(r.out[0],r.g,24):lump(k2kind(r),r.g,24))+
   '<div><b>'+title(r)+'</b><small>'+text+' · '+num(r.xp)+' XP'+(S.burns(p,r)>0&&open?' · Burns '+Math.round(S.burns(p,r)*100)+'%':'')+'</small>'+costs(r.cost)+(busy?'<span class="sk-work"><i style="animation-duration:'+pace+'ms"></i></span>':'')+'</div>'+
   (gate?'<strong>'+gate+'</strong>':'<span class="sk-do">'+(busy?b('stop','Stop','btn'):b('make:'+r.id+':1','Make','btn',!n)+(keep&&n>1?b('make:'+r.id+':'+n,'All '+n,'edge'):''))+'</span>')+'</div>'
 }
 const k2kind=r=>r.cost[0][0]
 const special=r=>{const gear=r.kind==='smithing'&&options(p)[0],off=!affordable(p,r)||r.kind==='smithing'&&!gear
  return '<button class="tile recipe" data-craft="old:'+r.id+'"'+(off?' disabled':'')+'>'+recipePic(r.id)+'<div><b>'+r.name+'</b><small>'+(r.kind==='smithing'?gear?gear.name+' · +'+r.power+' item levels':'Needs a worn common or uncommon piece':r.kind==='cooking'?r.power+' s of faster recovery':r.power+' potion doses')+'</small><span class="costs">'+needs(r).map(([k,n])=>'<span class="'+(S.owned(p,k)<n?'short':'')+'">'+pic(k,'small')+n+' '+k+'</span>').join('')+'</span></div></button>'}
 // The piece that has just been made, ready to put on.
 function fruit(){
  if(!fresh||!p.inventory.includes(fresh))return ''
  const worn=p.gear[fresh.slot]
  return '<div class="tile sk-row sk-fresh" style="--tone:'+rare[fresh.rarity]+'">'+picture(p.cls,fresh)+'<div><b style="color:'+rare[fresh.rarity]+'">'+fresh.name+'</b><small>'+(fresh.rarity===3?'Masterpiece · ':'')+'iLvl '+fresh.ilvl+(worn?' · Yours '+worn.ilvl:'')+'</small></div>'+b('wear','Equip','btn')+'</div>'
 }
 function upgrades(){
  const list=order.filter(s=>p.gear[s])
  if(!list.includes(picked))picked=list[0]
  return head('','Upgrade your gear','Two item levels for each step')+note()+'<div class="sk-list">'+list.map(s=>{
   const i=p.gear[s],u=S.upgrade(p,i),face=picture(p.cls,i)+'<div><b style="color:'+rare[i.rarity]+'">'+i.name+(i.plus?' +'+i.plus:'')+'</b><small>iLvl '+i.ilvl+(u.full?' · '+u.full:u.capped?' · At its best for now':' → '+(i.ilvl+S.lift))+'</small>'
   if(s!==picked)return '<button class="tile sk-row" data-craft="pick:'+s+'">'+face+'</div></button>'
   return '<div class="tile sk-row sk-make active">'+face+(u.full?'':u.capped?'<small>'+(p.level<60?'Level up your hero to go further.':'Nothing in the realm is stronger yet.')+'</small>':costs(u.cost)+'<small class="'+(S.level(p,u.skill)<u.level?'sk-short':'')+'">'+skills[u.skill].n+' '+u.level+' · '+num(u.xp)+' XP</small>')+'</div>'+(u.full||u.capped?'':b('improve','+'+u.n,'btn sk-plus',!u.ready,'Upgrade to +'+u.n))+'</div>'
  }).join('')+'</div><p class="sk-about">Heartstones for +7 and beyond turn up now and then in trees, seams, beds and pools. You have '+S.have(p,'heart',0)+'.</p>'
 }
 function capes(){
  const have=S.capes(p)
  return head('','Capes of mastery',S.mastered(p).length+' of '+S.ids.length+' earned')+note()+'<p class="sk-about">A cape is worn over your own back piece, which keeps its strength. A second mastery trims every cape with gold.</p><div class="sk-list">'+S.ids.map(capeTile).join('')+'<div class="tile sk-row sk-cape" style="--tone:#ffe2a0">'+icon('all',26)+'<div><b>'+S.capeName('all')+'</b><small>'+S.capePerk('all')+'</small></div>'+(have.includes('all')?b('cape:all',S.craft(p).cape==='all'?'Take off':'Wear','btn'):'<strong>All ten</strong>')+'</div></div>'
 }
 function draw(keep=true){
  const top=pane.scrollTop
  pane.innerHTML=!page?home():'<section class="work sk">'+(page==='upgrade'?upgrades():page==='capes'?capes():skills[page].kind?gatherPage(page):makePage(page))+'</section>'
  hydrate(pane);pane.scrollTop=keep?top:0
  const chip=pane.querySelector('.sk-chip[aria-pressed=true]');if(chip)chip.parentNode.scrollLeft=chip.offsetLeft-chip.parentNode.offsetLeft-40
 }
 const pace=620
 function rise(k,up){if(up){say='<b class="sk-up">'+skills[k].n+' '+S.level(p,k)+'</b> '+S.gained(k,S.level(p,k)-up,S.level(p,k)).slice(0,2).join(' · ');host.levelUp(k,up)}}
 // One piece every beat, so a full bag of ore is a run of hammer blows and not one click.
 function work(id,left){
  const r=S.recipes(p,page).find(r=>r.id===id)
  if(!r||!S.craftable(p,r)){stop();draw();return}
  job={id,left,timer:setTimeout(()=>{
   const q=S.make(p,r);if(!q){stop();return draw()}
   host.sound({smith:'anvil',carve:'chop',sew:'snip',cook:'quench',brew:'potion'}[page])
   if(q.burnt)say='Burnt one.'
   else{
    say='+'+num(q.xp)+' XP'+(q.saved?' · Cost nothing':'')
    if(q.gear){fresh=host.forge(q.gear,pieceName(p.cls,q.gear.slot,r.g));host.sound('loot'+fresh.rarity)}
    rise(page,q.up)
   }
   host.save();if(job.left>1)work(id,job.left-1);else stop()
   draw()
  },pace)}
 }
 function play(r){
  const item=options(p)[0];pane.scrollTop=0
  cancel=startGame(pane,r.kind,q=>{
   const was=S.level(p,page),made=finishTrade(p,{recipe:r.id,kind:r.kind,item},q);cancel=null
   say=made||'Nothing spent. Try again when ready.';if(made){rise(page,S.level(p,page)-was);host.refresh()}
   draw()
  })
 }
 function click(e){
  const act=e.target.closest('[data-craft]')?.dataset.craft;if(!act)return
  const {0:a,1:x,2:n}=act.split(':')
  if(a==='stop'){stop();return draw()}
  if(a==='make'){stop();say='';work(x,+n);return draw()}
  stop()
  if(a!=='wear')say=''
  if(a==='home'){page='';fresh=null;return draw(false)}
  if(a==='page'){page=x;g=null;fresh=null;return draw(false)}
  if(a==='grade')g=+x
  if(a==='pick')picked=x
  if(a==='track'){
   const kind=skills[x].kind
   if(x==='fish'){const on=Number.isInteger(p.fishing?.track);p.trades.track='';(p.fishing??={}).track=on?null:host.zone}
   else{if(p.fishing)p.fishing.track=null;p.trades.track=p.trades.track===kind?'':kind}
   host.save();return host.close()
  }
  if(a==='trophy')return host.go('Fishing')
  if(a==='wear'&&fresh){host.wear(fresh);say=fresh.name+' equipped';fresh=null}
  if(a==='improve'){const i=p.gear[picked],q=S.improve(p,i);if(q){host.sound('anvil');say=i.name+' is now +'+i.plus;rise(q.skill,q.up);host.refresh()}}
  if(a==='cape'){const c=S.craft(p);c.cape=c.cape===x?undefined:x;if(!c.cape)delete c.cape;else showCape(p);host.sound('equip');host.refresh()}
  if(a==='old')return play(old[+x])
  draw()
 }
 pane.addEventListener('click',click);draw(false)
 return ()=>{stop();cancel?.();pane.removeEventListener('click',click)}
}
