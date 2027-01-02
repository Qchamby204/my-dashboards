// Who and what stands in the world: spawning, towns, companions, models, rifts and the way underground.
// Split off from main.js, which hands over what it shares in `game`.
import {allowed,centres,paved} from './world.js'
import {townGap} from './towns.js'
import {secondKinds,seconds,levels,courier,ruins,finds,kinds,beasts,rare,keepers,land} from './lore.js'
import {vale,clueSpots,clues,pack,drain} from './vale.js'
import {spots,cave,warden,throne,heading} from './places.js'
import {wonderSpot,wonders} from './wonders.js'
import {tales} from './story.js'
import {bossTwist} from './weekly.js'
import {add as addGoods,skills as craftSkills} from './skills.js'
import {blind,settleUnder,wayOf,ways as waysDown,prize as bedPrize,runs as liftRuns,underOf,carryOut,findWay} from './undermere.js'
import {liftModel,underland} from './underland.js'
import * as T from './three.js'
import {riftSpot,turnRift,insideOf,riftOf,stones,insides,finishRift,offers,riftLimit,stoneOf as stoneNamed,holder,takeStone,setStone} from './rifts.js'
import {rent,riftland} from './riftland.js'
import {pinned,untrack,track} from './trail.js'
import {gems} from './halls.js'
import {dined,coachLand,coachAt,invited,dinnerLevel,endings as dinnerEnds,wayToCoach} from './masks.js'
import {coach} from './manor.js'
import {raiseNodes,isNode,nodeModel} from './harvest.js'
import {landmark} from './landmarks.js'
import {forage} from './forage.js'
import {coffer} from './haunts.js'
import {longShadow,callShadow} from './figures.js'
import {makeHero,makeBeast} from './models.js'
import {look} from './gear.js'
import {darken} from './shade.js'
import {storyProp} from './storyprops.js'
import {fleshed,prime} from './beasts.js'
import {tradeOf} from './villagers.js'
import {casts} from './sun.js'
import {opts} from './settings.js'
import {talking} from './talk.js'
export function populace(game){
const {btn,checkZone,clearUnits,climate,doc,findWonder,ground,here,lightWonders,living,pos,remove,removeUnit,restat,ring,shadow,smallShadow,someone,sound,
  unit,unseat}=game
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
 const lvl=levels[i],end=levels[i+1]-1,home=i===0,v=home?vale(game.p):null,saved=home&&game.p.progress[0]>=8
 ;locationTypes.forEach((poi,j)=>unit({...validSpot(pos(i,...spots[i][poi])),i,poi,name:['Road camp','Lookout','Lost traveller',shrineNames[i]][j]}))
 if(!game.p.far?.includes(i))unit({...wonderSpot(i,centres[i]),i,poi:'wonder',name:wonders[i].name,verb:wonders[i].verb.split(' ')[0]+' ',prompt:wonders[i].verb,use:()=>findWonder(i)})
 unit({...pos(i),i,poi:'guide',name:courier[i],cls:(i+1)%9,race:home?1:(i+2)%9})
 unit({...pos(i,...cave(i)),i,poi:'cave',name:ruins[i]})
 if(!game.p.found.includes(i))unit({...validSpot(pos(i,...spots[i].chest)),i,poi:'chest',name:'Lost coffer'})
 ;(home?clueSpots:[[-9,12],[10,8],[-22,-20]]).forEach(([x,z],j)=>{if(!tales[i]&&!game.p.picked.includes(i*3+j))unit({...validSpot(pos(i,x,z)),i,j,poi:'find',name:home?clues[j][0]:finds[i],verb:home?'Examine ':undefined})})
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
 if(!home||saved||game.p.trial||game.p.level===60)unit({...pos(i,...throne(i)),i,enemy:true,kind:home?0:4,level:game.p.level===60?60:end,name:keepers[i],boss:true,factor:game.p.level===60?11+i*1.85:6.5,force:game.p.level===60?1.5+i*.16:1.86,affix:bossTwist(game.p,i)})
 for(let j=0;j<4;j++)unit({...validSpot(pos(i,[6,-12,-26,24][j],[10,0,22,-22][j])),i,wander:true,name:['Lio','Maren','Brannoc','Quill','Edda','Ulric','Ivo','Nyra','Renn','Talvi','Cedra','Wren'][(i*4+j)%12],cls:(i*4+j+2)%9,race:(i+j*3)%9})
}
// Odile's place at the post house.
const desk=[4.8,-6.2]
function valePeople(){
 const v=vale(game.p),add=(poi,who,x,z,o={})=>{if(!game.entities.some(e=>e.who===who))unit({...validSpot(pos(0,x,z)),i:0,poi,who,...o})}
 if(v.writer){
  add('drain','drain',drain.x-centres[0][0],drain.z-centres[0][1],{name:'The old drain'})
  add('folk','odile',...desk,{name:'Odile',cls:6,race:1})
  const e=game.entities.find(e=>e.i===0&&e.poi==='rescue');if(e){e.name='Odile’s wagon';e.empty=true;removeUnit(e)}
 }
 if(v.pell)add('folk','pell',-4.6,-4.8,{name:'Pell',cls:2,race:4})
}
// Lady Amaranth's coach stands outside Dawnspire until the evening has been had.
// --- Undermere ---
// Inside somewhere with no trees, seams or water of its own. Undermere has all but the trees.
const walled=()=>!!game.run&&!game.run.deep
// Everything found down there comes in twos, and now and then something blind is on the line.
function deepFind(r,j){
 if(r.n){addGoods(game.p,craftSkills[j.skill].kind,j.g,r.n);const f=j.skill==='fish'&&blind(game.p);if(f){game.announce(f.n,(f.fresh?f.say+' ':'')+(f.grams/1000).toFixed(1)+' kg'+(f.best&&!f.fresh?' · Your heaviest':''),5200);game.sting('discover');underDone();game.save()}}
 game.toil.gain(j.skill,r.n?{...r,n:r.n*2}:r,{g:j.g});game.stocked=true;if(r.up||r.heart)game.save()
}
const underDone=()=>{const won=settleUnder(game.p);if(won)game.gifts.push(['You know all of Undermere',won.gold.toLocaleString('en')+' gold · You earned the '+won.tint+' dye'])}
// The lift up here stands on clear ground beside the dungeon.
const liftAt={}
function liftPlace(i){
 if(liftAt[i])return {...liftAt[i]}
 const c=pos(i,...cave(i))
 for(const r of [8,10,12,14,17])for(let k=0;k<16;k++){const a=k*Math.PI/8,x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;if(paved(x,z)<.2&&[0,1,2,3,4,5,6,7].every(q=>allowed(x+Math.sin(q*Math.PI/4)*2.6,z+Math.cos(q*Math.PI/4)*2.6))&&allowed(x,z)&&!game.entities.some(e=>e.i===i&&e.poi&&!e.lift&&Math.hypot(e.baseX-x,e.baseZ-z)<4.5)){liftAt[i]={x,z};return {x,z}}}
 return c
}
function raiseLift(i){if(!game.p.under?.ways.includes(i))return;unit({...liftPlace(i),i,poi:'lift',lift:true,name:'The lift to Undermere',prompt:'Ride down to Undermere',far:80,build:()=>{const m=liftModel(3.2);m.rotation.y=i;return m},use:()=>game.t<game.aggro?game.notify('Finish the fight first.'):enterUnder(wayOf(i))})}
function enterUnder(start=0){
 if(game.run)return
 const i=waysDown[start].i
 game.closePanel();game.save();clearUnits();unseat();remove(game.model);game.model=null
 game.run={home:{x:game.p.x,z:game.p.z,angle:game.p.angle},i,mode:'Undermere',deep:true,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 game.scene=new T.Scene()
 game.arriveAt(underland(game.scene,{__proto__:game.lent(),start,level:game.p.level,lands:waysDown.map(w=>land[w.i]),prize:()=>bedPrize(game.p),runs:k=>liftRuns(game.p,waysDown[k].i),work:game.work,
  woke:()=>{underOf(game.p).woke++;game.aggro=Math.max(game.aggro,game.t+2);game.save()},
  carry:id=>{const got=carryOut(game.p,id);if(!got)return;if(got.marks)game.addMarks(got.marks);underDone();game.save();game.sting('victory');game.announce('You got away with it',got.text,4600)},
  lift:k=>{const i=waysDown[k].i,fresh=findWay(game.p,i);underDone();Object.assign(game.run.home,liftPlace(i));game.leaveRun();checkZone();game.announce(fresh?'A lift to '+land[i]:land[i],fresh?'It runs both ways now':'The air smells of weather',3200);game.save()}}))
}
// Found in the floor of a hidden room. The dungeon is left behind, and its way down stays open.
function goDown(i){
 const fresh=findWay(game.p,i);game.leaveRun(false);Object.assign(game.p,liftPlace(i));enterUnder(wayOf(i));underDone();game.save()
 if(fresh)game.sting('discover')
}
// A night rift, where the world has one. rifts.js says when.
const riftPlace=i=>riftSpot(i,centres[i],allowed,paved)||pos(i,24,26)
function tear(){const i=game.p.rift.at;unit({...riftPlace(i),i,poi:'rift',rift:true,name:'A night rift',prompt:'Look into the rift',far:95,build:()=>rent('#b48cff',1.05),use:askRift})}
function riftWatch(){
 const was=turnRift(game.p,climate.hour,here());if(!was)return
 if(was==='close'){const e=game.entities.find(e=>e.rift);if(e){game.entities.splice(game.entities.indexOf(e),1);removeUnit(e);updateNear()}untrackRift();game.save();return}
 tear();updateNear();game.save();const at=riftPlace(game.p.rift.at),c=centres[game.p.rift.at]
 game.gifts.push(['The air tears open','A night rift, '+heading(at.x-c[0],at.z-c[1])+' of the town in '+land[game.p.rift.at]+'. It closes at dawn. Your map shows it.'])
}
const untrackRift=()=>{if(pinned(game.p)?.rift)untrack(game.p)}
function askRift(){
 const e=game.entities.find(e=>e.rift);if(!e)return
 if(game.t<game.aggro)return game.notify('Finish the fight first.')
 const k=insideOf(e.i),last=riftOf(game.p).won.length>=stones.length
 game.speak(e,{name:'A night rift',lines:['Through the tear you can see '+land[e.i]+', and something is wrong with it. '+insides[k].say,'Five islands, and something at the far end that holds the tear open. '+(last?'You have every stone, so it pays double in gold.':'Close it and you keep a stone with a small power in it.')],choices:[['Step through',()=>game.byways.g.later(()=>enterRift(),120)],['Not tonight',()=>{}]]})
}
function enterRift(deep){
 const i=game.run?.i??riftOf(game.p).at;if(i==null||game.run)return
 game.closePanel();game.save();clearUnits();unseat();remove(game.model);game.model=null
 game.run={home:{x:game.p.x,z:game.p.z,angle:game.p.angle},i,mode:'Night rift',rift:true,tier:1,solo:true,wave:0,total:1,between:0,omen:0}
 game.scene=new T.Scene();const chests=game.p.hoards??=[]
 game.arriveAt(riftland(game.scene,{__proto__:game.lent(),i,land:land[i],hue:gems[i],start:deep?.isle||0,level:game.p.level,beast:{kind:kinds[i],name:beasts[i]},second:{kind:secondKinds[i],name:seconds[i]},keeper:keepers[i],me:{cls:game.p.cls,race:game.p.race,she:game.p.she,name:game.p.name+', the other way up'},
  hoard:()=>{const n=4*game.p.level;game.p.gold+=n;for(const k of ['ore','herbs','hides'])addGoods(game.p,k,i,5);game.announce('A chest nobody came back for',n+' gold · Five each of the ore, herbs and hides of '+land[i],3600);game.save()}}))
}
function riftVictory(){
 game.run.done=true;const pay=finishRift(game.p),pick=offers(game.p);game.p.hp=game.st.maxHp;if(pay.marks)game.addMarks(pay.marks);game.save();game.sting('victory')
 const got='<div class="tile prize"><b>'+pay.gold.toLocaleString('en')+' gold'+(pay.marks?' · 1 order mark':'')+'</b><p>The rift in '+land[game.run.i]+' is closed. Another opens tomorrow at dusk.</p></div>'
 game.dialog('The tear closes',got+(pick.length?'<p>Three stones are left where it was. You have time to take one.</p><div class="list stones">'+pick.map(s=>btn('rift-take_'+s.id,stoneHTML(s),'tile')).join('')+'</div>':'<p>You already have all twelve stones, so you were paid double.</p><div class="row">'+btn('return','Return to the world','btn')+'</div>'))
}
const stoneHTML=(s,more='')=>'<b><i class="stone" style="--tone:'+s.c+'"></i>'+s.n+'</b><small>'+s.t+more+'</small>'
function stoneDialog(slot){
 const item=game.p.gear[slot];if(!item||!riftOf(game.p).won.length)return
 game.dialog('Rift stone','<p>Choose a stone for '+item.name+'. A stone sits in one piece at a time, and the first '+['no','one','two','three'][riftLimit]+' you wear count.</p><div class="list stones">'+game.p.rift.won.map(id=>{const s=stoneNamed(id),at=holder(game.p,id);return btn('rift-set_'+slot+'_'+id,stoneHTML(s,at===item?' In this piece now.':at?' Now in '+at.name+'.':''),'tile'+(at===item?' active':''))}).join('')+'</div><div class="row">'+(item.rift?btn('rift-set_'+slot+'_none','Take the stone out'):'')+btn('close','Keep it as it is')+'</div>')
}
function riftAct(n){
 const {0:what,1:a,2:b}=n.split('_')
 if(what==='guide'){const i=riftOf(game.p).at;if(i!=null){track(game.p,'pin',{...riftPlace(i),n:'A night rift',say:'Open until dawn',rift:true});game.save();game.closePanel();game.uiTick()}}
 if(what==='stone')stoneDialog(a)
 if(what==='take'&&game.run?.rift&&game.run.done&&!game.run.took&&takeStone(game.p,a)){game.run.took=a;game.save();sound('mastery');const s=stoneNamed(a);game.dialog(s.n,'<div class="tile prize">'+stoneHTML(s)+'</div><p>Put it in any piece you wear: open Gear, tap the piece and choose Rift stone.</p><div class="row">'+btn('return','Return to the world','btn')+'</div>')}
 if(what==='set'&&setStone(game.p,game.p.gear[a],b==='none'?null:b)){restat();game.save();sound('equip');game.openPanel('Gear')}
}
function coachWaits(){if(!dined(game.p))unit({...validSpot(pos(coachLand,...coachAt)),i:coachLand,poi:'coach',coach:true,name:'A black coach',prompt:'Look inside the coach',far:70,turned:Math.atan2(-coachAt[0],-coachAt[1])+1.57,build:coach,use:boardCoach})}
function boardCoach(){
 const e=game.entities.find(e=>e.coach)
 if(!invited(game.p))return game.speak(e||game.p,{name:'The coachman',lines:['“Lady Amaranth is giving a dinner, and you aren’t on the list. Yet.”','Come back at level '+dinnerLevel+'.'],choices:[['Another time',()=>{}]]})
 if(game.t<game.aggro)return game.notify('Finish the fight first.')
 game.speak(e||game.p,{name:'The coachman',lines:game.p.dinner?.met?['“They’re still on the soup,” says the coachman. “You haven’t missed anything except soup.”']:['“Lady Amaranth’s compliments,” says the coachman. “Six guests, all in masks, and one of them came to hurt somebody. She’d like you to work out which.”','No fighting. You can leave and come back. It only ends once.'],choices:[['Step into the coach',()=>game.byways.g.later(game.enterDinner,120)],['Not tonight',()=>{}]]})
}
function dinnerCard(){
 if(dined(game.p)){const e=dinnerEnds[game.p.dinner.end];return '<div class="tile trail" style="--tone:#c9a2ff"><b>The masked dinner · '+e.n+'</b><p>'+e.after+'</p></div>'}
 return invited(game.p)?'<div class="tile trail" style="--tone:#c9a2ff"><b>An invitation</b><p>“Dinner, in masks. One of my guests is not a guest. Do come.” It is signed Lady Amaranth. '+wayToCoach()+'</p>'+btn('dinner-way','Lead me there','edge')+'</div>':''
}
function populate(){
 clearUnits();lightWonders();living.renew();for(let i=0;i<8;i++){population(i);living.populate(i);game.byways.populate(i);game.wordsmith.populate(i);game.strange.populate(i);if(i===riftOf(game.p).at)tear();raiseLift(i);if(i===coachLand)coachWaits()
  if(!i)smallShadow();raiseNodes(game.p,i,unit,(i,x,z)=>validSpot(pos(i,x,z)),(e,o)=>game.harvest.begin(e,o))}
 living.roam()
 if(game.p.level===60)for(const e of game.entities)if(e.boss&&e.i+1>game.p.maxTier)e.locked=true
 game.placeBounties();game.tale.place(here());fieldParty();companion();updateNear();game.camY=ground(game.p.x,game.p.z);game.closingIn=0;game.pullIn=1
}
function fieldParty(){
 if(game.run||!game.p.fieldParty)return
 const others=['Tank','Healer','Damage'].filter(r=>r!==game.role())
 others.forEach((job,k)=>unit({...validSpot({x:game.p.x+(k?2:-2),z:game.p.z+1}),i:here(),ally:job,field:true,name:k?'Eira':'Caspian',cls:job==='Tank'?0:job==='Healer'?6:2,race:k?1:3}))
}
function companion(){
 if(game.p.cls===2&&game.p.spec===0||game.p.cls===5&&game.p.spec===0)unit({x:game.p.x-1.5,z:game.p.z+1,i:game.run?.i??here(),kind:game.p.cls===2?0:3,ally:'Pet',name:game.p.cls===2?'Bramble':'Wisp',pet:true})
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
 if(!back&&!(e.turning&&game.t>e.turning&&e.m))return
 const stance=e.m?.userData.stance,v=e.m?.rotation.y,chosen=game.target===e
 e.turning=0;e.unveiled=!back;removeUnit(e)
 if(!showUnit(e)){game.near=game.near.filter(o=>o!==e);return}
 e.m.userData.stance=stance;if(v!=null)e.m.rotation.y=v
 if(chosen)game.target=e
}
// Answers whether they are standing there. One that cannot be made is left out and tried again shortly.
function showUnit(e){
 if(e.m)return true
 if(e.slip>game.t)return false
 try{game.steady(()=>{if(e.m)removeUnit(e);raise(e)});return true}catch(err){console.warn('Could not show '+e.name,err);removeUnit(e);e.slip=game.t+4;return false}
}
function raise(e){
 if(e.unveiled&&e.hp>=e.max)e.unveiled=false
 if(e.unveiled){e.m=longShadow(makeHero({cls:4,race:0,gear:{}}));e.m.scale.setScalar(2.2)}
 else if(e.self){if(e.grand)callShadow();e.m=someone({cls:game.p.cls,race:game.p.race,she:game.p.she,name:game.p.name,gear:look(game.p)});if(e.grand)e.m.scale.set(1.5,2.4,1.5);darken(e.m,e.shade)}
 else  e.m=e.look?storyProp(e):e.build?e.build():e.poi&&e.cls==null?objectModel(e):e.kind!=null?fleshed(makeBeast(e.kind,e.i,!!e.boss,e.name),e):someone({cls:e.cls,race:e.race,simple:true,name:e.name,trade:e.trade||tradeOf(e.name),town:e.i,chief:e.poi==='guide',gear:{chest:e.enemy?{tier:7,rarity:3}:{tier:e.wander?1+(e.i+e.cls)%4:2,rarity:3},shoulders:{tier:e.enemy?7:1+(e.i+e.cls)%4,rarity:3},weapon:{rarity:2}}})
 if(e.pet)e.m.scale.multiplyScalar(.69)
 if(e.tow){const cart=storyProp({look:e.tow});cart.position.z=-2.7;e.m.add(cart)}
 if(e.elite)e.m.scale.multiplyScalar(1.27)
 if(e.leader)e.m.scale.multiplyScalar(1.2)
 if((!e.poi||e.cls!=null||e.folk)&&!e.prop)shadow(e.m,e.boss?2.15:.88);else casts(e.m)
 e.m.rotation.y=e.wander?Math.PI:e.v
 if(e.folk&&!e.prop)e.m.rotation.y=e.turnTo??e.v
 else if(e.poi||e.ally||game.run)e.m.rotation.y=e.turned??(e.ally?Math.PI:0)
 if(e.shade==='stone')darken(e.m,'stone')
 e.m.position.set(e.x,ground(e.x,e.z),e.z);game.scene.add(e.m)
 e.label=doc.createElement('div');e.label.className='label'+(e.enemy?' hostile':e.folk?' folk':e.poi?' place':'');game.$('#labels').append(e.label)
 e.label.style.color=e.ally?'#8cfde3':e.folk?'#ffeecb':e.poi?'#ffdc6c':e.wander?'#a4edff':e.boss?'#ff9868':e.rare?'#a6c4ff':'#fff4d4'
 e.label.innerHTML=(e.enemy?e.level+' · ':'')+e.name+(e.leader?' leader':'')+(opts.words&&e.ally&&!e.pet&&!e.guest&&e.ally!=='Ward'?' · '+e.ally:'')+(e.enemy?'<i></i>':'')
}
function cleanse(e){e.dots=null;e.slow=null;e.mark=null;e.threat=e.foe=e.taunted=null;e.afraid=0;e.stunSafe=0}
function welcome(){
 if(!game.arriving.length)return
 let k=0;for(let i=1;i<game.arriving.length;i++)if(game.dist(game.p,game.arriving[i])<game.dist(game.p,game.arriving[k]))k=i
 const e=game.arriving.splice(k,1)[0]
 if(e.m||e.dead||e.wait||e.away||!game.entities.includes(e))return
 if(showUnit(e))game.near.push(e)
}
function updateNear(calmly=false){
 if(!game.run)prime(here())
 game.near=[];game.arriving=[]
 for(const e of game.entities){
  if(e.roadside&&!talking()&&game.dist(game.p,e)>36){const v=validSpot(pos(0,...desk));e.x=e.baseX=v.x;e.z=e.baseZ=v.z;e.roadside=false}
  let d=game.dist(game.p,e)
  if(e.wait&&game.t>=e.wait&&!game.run){if(e.ambush||e.champion||e.event||e.tale){e.dead=true;continue}e.wait=0;e.x=e.baseX;e.z=e.baseZ;e.hp=e.max;e.active=false;cleanse(e)}
  if(!e.dead&&!e.wait&&!e.away&&(d<(e.far?e.far*(game.quality?1:.65):e.boss||e.poi?65:34)||e.ally||game.run)){if(calmly&&!e.m&&!e.ally&&d>14)game.arriving.push(e);else if(showUnit(e))game.near.push(e)}
  else if(e.m)removeUnit(e)
 }
}
return {validSpot,locationTypes,shrineNames,beyondTown,packs,ranks,desk,valePeople,walled,deepFind,underDone,enterUnder,goDown,riftPlace,riftWatch,enterRift,
  riftVictory,riftAct,dinnerCard,populate,fieldParty,companion,takeForm,showUnit,cleanse,welcome,updateNear}
}
