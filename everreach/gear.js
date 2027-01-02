import * as T from './three.js';
import {makeHero} from './models.js';
import {sculpted,bodyFor,armsFor} from './figures.js';
import {SoftwareRenderer} from './software.js';
import {wearRelics} from './relicwear.js';
import {canBorrow,exhibit} from './studio.js';
import {calm} from './settings.js';
import {artMark,hydrate,tileOf} from './itemart.js';
import {tints,owns,setTint,withTint,wearable} from './tints.js';
import {hideable,isHidden,setHidden,styled,lender,weaponSets,setWeapon,foundOf,wearLook} from './wardrobe.js';
import {bestOmen} from './omens.js';
import {troves,wornOf,gradeOf,share,roadFirst} from './troves.js';
import {arsenal,families,armName,hasArm,armPlace,armWhere,armHunt} from './families.js';
import {levels} from './lore.js';
import {wornCape,capeName,goods,kinds,have,add,salvage,pooled,listed as goodsText} from './skills.js';
import {lump,uses} from './workshop.js';
import {stageOf,deedsHTML} from './deeds.js';
import {outfitAt,saveOutfit,clearOutfit,wearOutfit,wearing,lacking,spaces} from './outfits.js';
import {glowOf} from './proving.js';
import {stoneOf} from './rifts.js';
import {relics,legendPowers,orderPowers,classPowers,crownPowers,piecePrice} from './rewards.js';
import {gather,kitOf,skillOf,describe,priceText,talentState,talentText,earned,spentPoints as spent,slotLevel,techLevel,skillArt} from './kit.js';

// The collection holds one copy of each appearance. Equipment and inventory hold distinct rolls.
export const classes=['Warrior','Paladin','Hunter','Rogue','Mage','Warlock','Priest','Druid','Shaman'];
export const races=['Human','High Elf','Dark Elf','Dwarf','Orc','Undead','Dragonkin','Fellborn','Auralin'];
export const specs=[['Vanguard','Ravager'],['Dawnshield','Justicar'],['Beastkeeper','Marksman'],['Shade','Duelist'],['Ember','Rime'],['Binder','Hexer'],['Radiance','Dusk'],['Wildheart','Grove'],['Tempest','Earthward']];
export const slots=['head','shoulders','chest','hands','waist','legs','feet','back','weapon'];
export const orders=['Wayfarer','Copperthorn','Winterglass','Astral','Sunlion','Wildroot','Cinder','Firstlight'];
const regions=['Sunvale','Copperwood','Frostmere','Starfall','Goldsteppe','Thornwild','Ashen Rift','Dawnspire'];
const colours=['#70b6eb','#e9a46b','#9ce5f8','#c9a4fa','#f5c76b','#88d69b','#ff9271','#fff4c4'];
const ranks=['Common','Uncommon','Rare','Epic','Legendary'];
const rareColour=['#cfd9e7','#8bde9a','#70bbff','#d69aff','#ffb665'];
const titles=['Bastion','Oath','Quiver','Veil','Conclave','Pact','Vigil','Spiritbark','Totem'];
const weapons=['Greatsword','Maul','Longbow','Daggers','Staff','Sceptre','Crook','Branch','Axe'];
const pieces=['Crown','Mantle','Raiment','Grips','Sash','Legguards','Treads','Cape'];
const prefix=[['Roadworn','Iron','Linen'],['Riverstone','Windwoven','Hillguard'],['Wolfstar','Skybreaker','Nightfall'],['Crownfire','Aurora','Twilight']];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const choose=a=>a[Math.floor(Math.random()*a.length)];
const tierName=(p,t)=>orders[t-1]+' '+titles[p.cls];
export const price=i=>Math.max(1,Math.round(i.ilvl*.3*(1+i.rarity)));
const isArm=s=>s!=='weapon';
const styleID=i=>i.slot+'-'+i.rarity+'-'+i.tier+(i.look?'-'+i.look:'')+(i.relic?'-'+i.relic:'')+(i.suit?'-'+i.suit:'')+(i.arm?'-'+i.arm:'');
// One of a kind. These items cannot be sold.
export const treasured=i=>i.rarity===4||!!i.look;
// A relic grows with its owner. At 60 it can match the armour tier the hero has reached.
const relicLevel=p=>p.level<60?p.level+16:75+p.maxTier*10+bestOmen(p);
const temperCost=p=>p.level<60?30*p.level:1800+500*p.maxTier;
function make(p,{level=p.level,tier=0,rarity,slot,relic,suit,arm,ilvl:given}={}){
  if(relic){
    const r=relics[relic],item={tier:0,level:p.level,rarity:3,slot:r.slot,name:r.n,ilvl:p.level<60?Math.min(p.level,level)+16:relicLevel(p),relic};
    p.collection[styleID(item)]??={...item};
    p.relics??=[];if(!p.relics.includes(relic))p.relics.push(relic);
    return item;
  }
  if(suit){
    const item={tier:0,level:troves[suit].region==null?60:level,rarity:3,slot,name:troves[suit].n+' '+titles[p.cls]+' '+pieces[slots.indexOf(slot)],ilvl:given||85,suit};
    p.collection[styleID(item)]={...item};return item;
  }
  if(arm){
    const item={tier:0,level,rarity:3,slot:'weapon',name:armName(arm,p.cls),ilvl:given||level+16,arm};
    p.collection[styleID(item)]={...item};return item;
  }
  level=Math.max(1,Math.min(60,Math.floor(level)));
  if(tier){rarity=3;level=60}
  if(rarity==null){const r=Math.random();rarity=r<.004?3:r<.044?2:r<.34?1:0}
  if(rarity===4)slot='weapon';
  if(!slot||tier&&slot==='weapon')slot=choose(tier?slots.slice(0,8):slots);
  const ilvl=tier?75+tier*10:level+[0,3,10,16,110][rarity];
  const type=isArm(slot)?pieces[slots.indexOf(slot)]:weapons[p.cls];
  const name=tier?tierName(p,tier)+' '+type:rarity===4?legends[p.cls][0]:choose(!rarity&&!isArm(slot)?['Roadworn','Iron','Steel']:prefix[rarity])+' '+type;
  const item={tier,level,rarity,slot,name,ilvl},lean=tier?undefined:leaning(rarity);
  if(lean)item.lean=lean;
  p.collection[styleID(item)]={...item};
  return item;
}
// Ordinary pieces lean one way or another, so two of the same level are a choice.
// `lean` on an item lists [what, how much]. Older items have none and stay as they were.
const leans={pow:['power',.012],hp:['health',.018],def:['defence',.007],haste:['haste',.01],crit:['critical chance',.012],skill:['',.05]};
const stat5=['pow','hp','def','haste','crit'],skillLean=k=>/^d[125]$/.test(k);
export function leaning(rarity){
  if(!rarity||rarity>3)return undefined;
  const all=Object.keys(leans),take=()=>all.splice(Math.floor(Math.random()*all.length),1)[0];
  const put=(k,n)=>[k==='skill'?choose(['d1','d2','d5']):k,+(leans[k][1]*n).toFixed(4)];
  if(rarity===1)return [put(take(),1)];
  // Half of the better pieces are specialists: far more of one thing, less of another.
  if(Math.random()<.5){const first=take();if(all.includes('skill'))all.splice(all.indexOf('skill'),1);return [put(first,rarity===3?3.4:2.6),put(take(),-1)]}
  const n=rarity===3?1.5:1.1;return [put(take(),n),put(take(),n)];
}
const leansOf=i=>Array.isArray(i?.lean)?i.lean.filter(a=>Array.isArray(a)&&(stat5.includes(a[0])||skillLean(a[0]))&&Math.abs(a[1])<=.25):[];
const leanLine=(p,[k,v])=>(v>0?'+':'−')+ +(Math.abs(v)*100).toFixed(1)+'% '+(skillLean(k)?skillOf(kitOf(p),+k[1]).n+' damage':leans[k][0]);
export const leanText=(p,i)=>leansOf(i).map(a=>leanLine(p,a)).join(' · ');
// What changing from one piece to another gives and takes, gains first.
export function leanSwap(p,from,to){
  const sum={};for(const [k,v] of leansOf(to))sum[k]=(sum[k]||0)+v;for(const [k,v] of leansOf(from))sum[k]=(sum[k]||0)-v;
  return Object.entries(sum).filter(a=>Math.abs(a[1])>=.0005).sort((a,b)=>b[1]-a[1]).map(a=>leanLine(p,a));
}
// Leans on a skill join the talents and relics in the fight.
export function leanPowers(p){
  const m={};for(const i of Object.values(p.gear||{}))for(const [k,v] of leansOf(i))if(skillLean(k))m[k]=(m[k]||0)+v;
  return Object.keys(m).length?[{m}]:[];
}
export {make as roll};
export function initGear(p){
  p.gear={}; p.inventory=[]; p.transmog={};p.collection={};
  p.maxTier=1;p.talents=Array(13).fill(0);p.talentBook=2;p.spec=p.spec||0;
  const trial=p.level===60;
  for(const slot of trial?slots:['chest','legs','feet','weapon'])p.gear[slot]=make(p,{slot,rarity:trial?2:0});
  return p;
}
export function look(p){
  const g={...p.gear};
  for(const s in p.transmog){const i=styled(p,s,p.transmog[s]);if(i&&g[s])g[s]=i}
  for(const s of wearable)if(g[s])g[s]=withTint(p,s,g[s]);
  if(g.back?.look)g.back={...g.back,shards:shardsLit(p)};
  // A look picked for the back goes over a cape of mastery too. Putting such a cape on clears the pick.
  const cape=wornCape(p);if(cape&&!styled(p,'back',p.transmog?.back))g.back={slot:'back',tier:0,rarity:0,name:capeName(cape.id),skillcape:cape};
  // Weapons are never part of a set, so four matching pieces lend the weapon their look.
  // A weapon style the player picked stays as picked.
  if(g.weapon&&!g.weapon.tier&&!g.weapon.arm&&g.weapon===p.gear.weapon&&p.transmog?.weapon!=='own'){
    const set=lender(g);if(set)g.weapon={...g.weapon,...(troves[set]?{arm:set}:{tier:set})};
  }
  // A named weapon in the hand shows what it has earned. A look borrowed from another weapon shows nothing.
  const lit=g.weapon?.arm&&g.weapon.arm===p.gear.weapon?.arm?stageOf(p,g.weapon.arm):0;
  if(lit)g.weapon={...g.weapon,lit:{stage:lit,tint:arsenal[g.weapon.arm].tint}};
  if(g.weapon?.look==='proven')g.weapon={...g.weapon,lit:{stage:2,tint:glowOf[p.cls],form:1}};
  // A hidden cloak leaves the back bare. Without a helm or shoulders the hero wears what is underneath.
  for(const s of hideable)if(isHidden(p,s)){if(s==='back')g.back={slot:'back',tier:0,rarity:0,hidden:true};else delete g[s]}
  return g;
}
// The Dawnbroken Mantle has one ray for each shard. It lights a ray and is
// tempered to the hero's level whenever a chapter ends, so it stays useful.
export const mantle=p=>p.gear.back?.look==='shardclasp'?p.gear.back:p.inventory.find(i=>i.look==='shardclasp');
export const shardsLit=p=>Math.max(1,Math.min(8,p.completed?.length||0));
export function adopt(p,i){p.collection[styleID(i)]={...i}}
export function temper(p){const i=mantle(p);if(i){i.level=p.level;i.ilvl=Math.max(i.ilvl,p.level+12);adopt(p,i)}return i}
export function give(p,opts={}){
  const item=make(p,opts);item.fresh=true;p.inventory.push(item);return item;
}
export function countTier(p,t){return Object.values(p.gear).filter(i=>i.tier===t).length}
// Four pieces of the highest open tier open the next, wherever they were put on.
export function openTier(p){let n=0;while(p.maxTier<8&&countTier(p,p.maxTier)>=4){p.maxTier++;n=p.maxTier}return n}
const effects=['power','health','defence','haste','critical chance'];
const desc=a=>a.flatMap((v,i)=>v?['+'+ +(v*100).toFixed(1)+'% '+effects[i]]:[]).join(' · ');
// The last threshold reinforces the class even when the player changes specialization.
const mastery=[
 ['Unbroken line',[0,.08,.02]], ['Solar guard',[0,0,.025,.02]], ['Eagle sight',[.02,0,0,0,.04]],
 ['Edge dance',[0,0,0,.035,.02]], ['Elemental tide',[.04,0,0,.02]], ['Blood moon',[.05,.03]],
 ['Inner sun',[0,.06,0,.03]], ['Living bark',[0,.1,0,0,.01]], ['Storm pulse',[0,0,.01,.04]]
];
const sets=(p,t)=>{
  const top=[.11+t*.02,0,0,0,.02+t*.005];
  mastery[p.cls][1].forEach((v,i)=>top[i]+=v);
  return [[.035+t*.005],[0,.06+t*.01,.01+t*.002],[0,0,0,.03+t*.005],top];
};
// The same four steps for a set that is not a tier.
const suitSets=(p,id)=>sets(p,gradeOf(p,id)).map(v=>v.map(x=>x*share(id)));
export const legendName=p=>legends[p.cls][0];
const legends=[
 ['The Last Rampart',[.1,.1,.04]],['Oath of Noon',[.08,0,.06,.04]],['Horizon String',[.09,0,0,0,.09]],
 ['The Silent Twins',[.05,0,0,.06,.08]],['Dawn Engine',[.12,0,0,.06]],['Mouth of the Void',[.14,.08]],
 ['Beacon of Mercy',[0,.18,0,.08]],['The Oldest Bough',[.06,.14,0,0,.06]],['Storm Divider',[.08,0,0,.05,.06]]
];
export function stats(p){
  let armor=0,weapon=0;
  const a=[0,0,0,0,0];
  const add=(fx,n=1)=>fx.forEach((v,i)=>a[i]+=v*n);
  for(const i of Object.values(p.gear)){
    if(isArm(i.slot))armor+=i.ilvl;
    else weapon=i.ilvl;
    if(i.rarity===4)add(legends[p.cls][1]);
    for(const [k,v] of leansOf(i))if(stat5.includes(k))a[stat5.indexOf(k)]+=v;
    if(i.look==='shardclasp')add([.01,.01],shardsLit(p));
  }
  const {m}=gather(p);
  add([m.pow||0,m.hp||0,m.def||0,m.haste||0,m.crit||0]);
  for(let t=1;t<=8;t++){
    const n=countTier(p,t);
    if(n>=2)sets(p,t).forEach((v,j)=>{if(n>=2*j+2)add(v)});
  }
  for(const id in troves){const n=wornOf(p,id);if(n>=2)suitSets(p,id).forEach((v,j)=>{if(n>=2*j+2)add(v)})}
  return {
    power:Math.round((10+p.level*2.02+weapon*.58+armor*.072)*(1+a[0])),
    maxHp:Math.round((100+p.level*14+armor*.7)*(1+a[1])),
    defence:Math.min(.6,.035+.56*armor/(armor+1600)+a[2]),
    haste:Math.min(.5,a[3]),crit:Math.min(.75,.06+weapon/2400+a[4]),score:armor+weapon
  }
}
// Icons share a 24 unit grid and inherit the item's rarity or order colour.
const forms={
 head:'M4 19V9L7 5 12 3 17 5 20 9V19L14 22V14L18 11H6L10 14V22Z M12 3V10',
 shoulders:'M2 15L4 7 10 4 11 11 7 17ZM22 15L20 7 14 4 13 11 17 17ZM3 18L7 20M21 18L17 20',
 chest:'M3 6L8 3 12 8 16 3 21 6 18 12 17 21 12 22 7 21 6 12ZM6 12L12 15 18 12M12 15V22',
 hands:'M7 21L6 16 2 10 4 8 8 12 7 4 10 3 11 9 12 2H14L15 9 17 4 19 5 18 14 16 17 17 21ZM6 16L16 17',
 waist:'M2 7L9 9V16L2 14ZM22 7L15 9V16L22 14ZM9 7H15V18H9ZM11 12H13',
 legs:'M5 3H19L20 21H14L12 10 10 21H4ZM5 7H19M5 16H10M14 16H20',
 feet:'M7 3H18L16 12 20 19 19 21H3L2 18 9 13ZM8 7H17M9 13L14 16M3 18H19',
 back:'M7 4L12 2 17 4 21 20 14 19 9 22 3 19ZM7 4L12 8 17 4M12 8L9 21M15 12L16 19',
 weapon:'M7 14L17 3 22 2 21 7 10 17ZM4 12L12 20M8 16L3 21M2 20L4 22',
 gold:'M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12ZM12 6L16 12 12 18 8 12Z',
 star:'M12 2L15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',
 check:'M4 12L10 18 20 6',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
 spin:'M5 7C-3 11 4 16 12 16C23 16 26 10 18 7M9 13L13 16 9 19',
 health:'M12 21L3 12C-1 4 6 1 12 7C18 1 25 4 21 12Z',
 defence:'M12 2Q17 6 21 5Q21 16 12 22Q3 16 3 5Q7 6 12 2ZM12 5V19',
 haste:'M15 2L5 14H11L9 22L20 9H13Z',
 crit:'M12 2V6M12 18V22M2 12H6M18 12H22M4 12A8 8 0 1 0 20 12A8 8 0 1 0 4 12ZM10 12L12 10 14 12 12 14Z',
 score:'M3 7L7 11 12 4 17 11 21 7 19 17H5ZM6 20H18'
};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+forms[k]+'" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>';
const gold=n=>'<span class="g-gold">'+ico('gold')+' '+n+'</span>';
const sprite=(i,n=4)=>'background-position:'+(i%n)*(100/(n-1))+'% '+Math.floor(i/n)*(100/(n-1))+'%';
const glyph=(p,i,s)=>{
  const tile=tileOf(p.cls,s);
  const art=i?'<i'+artMark(p.cls,i,tile)+' style="'+sprite(tile)+'"></i>':ico(s);
  return '<span class="g-icon'+(i?'':' g-empty')+'" style="--tone:'+(i?rareColour[i.rarity]:'#7f97a9')+'">'+art+'</span>'
};
const talentGlyph=(i,hue=0)=>'<span class="g-icon g-skill"><i style="'+sprite(i)+(hue?';filter:hue-rotate('+hue+'deg)':'')+'"></i></span>';
const abilityGlyph=(p,k)=>'<span class="g-icon g-skill"><i style="'+skillArt(p,k).replaceAll('"','')+'"></i></span>';
const classGlyph=p=>'<span class="g-icon g-face"><i style="'+sprite(p.cls,3)+'"></i></span>';
const meter=(v,n=8)=>'<span class="g-meter" aria-hidden="true">'+Array.from({length:n},(_,i)=>'<i'+(i<v?' class="on"':'')+'></i>').join('')+'</span>';
// Only re-render a still when its equipment or angle changes. The parked
// world keeps its WebGL context, even on phones with a one-context limit.
function fitHero(canvas,p,gear,state,tint){
 if(!canvas?.isConnected)return;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const who={race:p.race,she:p.she,cls:p.cls,gear},live3d=canBorrow(),figure=live3d?sculpted(makeHero(who),bodyFor(who),{race:p.race,arms:armsFor(who),who}):makeHero(who);wearRelics(figure,gear);
 const bounds=new T.Box3().setFromObject(figure,true),height=bounds.max.y-bounds.min.y;
 if(live3d){
  const live=exhibit(canvas,figure,state,{tint,still:calm()});
  canvas.parentElement.classList.add('g-live');steer(canvas,state,live.draw);return;
 }
 const stage=new T.Scene();
 stage.fog=new T.FogExp2(0x163248,.011);
 stage.add(figure);
 const camera=new T.PerspectiveCamera(23,1,.1,65);
 const y=bounds.min.y+height*.49;
 camera.position.set(0,y+.42,Math.max(height,Math.min(3.3,bounds.max.x-bounds.min.x)*.92)*2.88);
 camera.lookAt(0,y,0);
 // Reuse the depth pass to composite the actor over the etched dais.
 const renderer=new SoftwareRenderer({getContext:()=>({
   createImageData:(w,h)=>ctx.createImageData(w,h),
   putImageData:im=>{
     const depth=renderer.depth;
     for(let i=0;i<depth.length;i++)if(!depth[i])im.data[i*4+3]=0;
     ctx.putImageData(im,0,0);
   }
 })});
 const side=canvas.width=canvas.height=Math.max(300,Math.min(640,Math.round(canvas.clientWidth*Math.max(1.5,window.devicePixelRatio||1))));
 renderer.setPixelRatio(1);renderer.setSize(side,side);
 const draw=()=>{
   if(!canvas.isConnected)return;
   figure.rotation.y=state.yaw;
   renderer.render(stage,camera);
 };
 steer(canvas,state,draw);draw()
}
// Turn the figure by dragging or with the arrow keys.
function steer(canvas,state,draw){
 let queued=false,drag;
 const spin=offset=>{
   state.yaw+=offset;
   if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}
 };
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX}};
 canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   spin((e.clientX-drag.x)*4.6/canvas.clientWidth);drag.x=e.clientX
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=undefined};
 canvas.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();spin(e.key==='ArrowLeft'?-.35:.35)}};
}
function studio(title,left,right,caption,tint='#66caeb'){
 return '<div class="g-studio" style="--light:'+tint+'"><div class="g-arc"></div><div class="g-dais"></div><canvas class="g-actor" tabindex="0" aria-label="Rotate '+title+' by dragging or using the arrow keys"></canvas><div class="g-rack">'+left+'</div><div class="g-rack">'+right+'</div><div class="g-caption">'+ico('spin')+caption+'</div></div>'
}
const field=(a,b=[])=>Object.keys(a).map((k,j)=>{
 const pct=j>1&&j<5,x=a[k],y=b[k],d=y-x;
 const diff=(!d||(pct&&Math.abs(d)<.0005))?'':'<em class="'+(d>0?'gain':'loss')+'">'+(d>0?'+':'')+(pct?+(d*100).toFixed(1)+'%':d)+'</em>';
 return '<span>'+ico(['weapon','health','defence','haste','crit','score'][j])+['Power','Health','Defence','Haste','Critical','Score'][j]+'<b>'+(pct?+(x*100).toFixed(1)+'%':x)+diff+'</b></span>'
}).join('');
const label=i=>(i.relic?'Relic · ':'')+(i.tier?'T'+i.tier+' · ':'')+ranks[i.rarity]+' · '+cap(i.slot)+' · iLvl '+i.ilvl;
const row=(p,i,s,extra='')=>glyph(p,i,s)+'<span class="g-txt"><strong style="color:'+(i?rareColour[i.rarity]:'inherit')+'">'+(i?i.name+(i.plus?' +'+i.plus:''):cap(s))+'</strong><small>'+(i?label(i):'Empty slot')+'</small>'+(leansOf(i).length?'<small class="g-lean">'+leanText(p,i)+'</small>':'')+'</span>'+extra;
const pane=(a,b)=>'<section class="g-pane">'+a+'</section><section class="g-pane">'+b+'</section>';
const button=(id,name,cls='',disabled=false,hint='')=>'<button type="button" '+(hint?'aria-label="'+hint+'" title="'+hint+'" ':'')+'class="'+cls+'" data-gear-action="'+id+'" '+(disabled?'disabled':'')+'>'+name+'</button>';
// Earned dyes are buttons. The others say where they come from.
function palette(p,slot){
  const worn=p.dyed?.[slot]??null,have=tints.filter(c=>owns(p,c.id)),locked=tints.filter(c=>c.id<16&&!owns(p,c.id));
  const chip=c=>button('dye:'+c.id,'<i style="--dye:'+c.hex+'"></i>','g-dye'+(worn===c.id?' active':''),false,c.name);
  return '<div class="g-palette"><h5>Dye<small>'+(worn==null?'Original colour':tints[worn].name)+'</small></h5><div>'+button('dye:','<i></i>','g-dye g-plain'+(worn==null?' active':''),false,'Original colour')+have.map(chip).join('')
    +locked.map(c=>'<span class="g-dye" title="'+c.name+': '+c.from+'"><i style="--dye:'+c.hex+'"></i></span>').join('')+'</div>'
    +(have.length?'<div class="g-actions">'+button('dyeall',worn==null?'Original colour on all armour':tints[worn].name+' on all armour')+'</div>':'')
    +(locked.length?'<small>Next: '+locked[0].name+'. '+locked[0].from+'.</small>':'')+'</div>'
}
const bonuses=(p,t,n=countTier(p,t))=>'<div class="g-bonuses"><h4>'+tierName(p,t)+' · '+n+'/8</h4>'+sets(p,t).map((v,i)=>'<div class="'+(n>=i*2+2?'gain':'')+'"><b>'+(i*2+2)+'</b> '+(i===3?mastery[p.cls][0]+' · ':i===1?orderPowers[t-1].n+' · ':'')+desc(v)+(i===1?'. '+orderPowers[t-1].t+' Your weapon takes on this set\'s look.':i===3?'. '+classPowers[p.cls].t+' '+crownPowers[t-1].n+': '+crownPowers[t-1].t:'')+'</div>').join('')+'</div>';
const troveBonuses=(p,id,n=wornOf(p,id))=>{const s=troves[id];return '<div class="g-bonuses"><h4>'+s.n+' · '+n+'/8</h4>'+suitSets(p,id).map((v,i)=>{const k=i*2+2,w=s.powers[k];return '<div class="'+(n>=k?'gain':'')+'"><b>'+k+'</b> '+(w?w.n+' · ':'')+desc(v)+(w?'. '+w.t:'')+(k===4&&arsenal[id]?' Your weapon takes on this set\'s look.':'')+'</div>'}).join('')+'</div>'};

// --- The bag, shared with the market ---
const plain=i=>!i.tier&&!i.suit&&!i.arm;
export const gain=(p,i)=>i.ilvl-(p.gear[i.slot]?.ilvl||0);
// The strongest plain piece for every slot. Sets, named weapons and legendaries stay a choice, worn or not.
export function bestPicks(p){
  return slots.map(s=>{const worn=p.gear[s];if(worn&&(!plain(worn)||treasured(worn)))return null;
    return p.inventory.filter(i=>i.slot===s&&plain(i)&&gain(p,i)>0).sort((a,b)=>b.ilvl-a.ilvl||b.rarity-a.rarity)[0]}).filter(Boolean);
}
export function wearBest(p){
  const picks=bestPicks(p);
  for(const i of picks){const j=p.inventory.indexOf(i),worn=p.gear[i.slot];if(worn)p.inventory.splice(j,1,worn);else p.inventory.splice(j,1);p.gear[i.slot]=i;delete i.fresh}
  return picks.length;
}
// What is sold can be bought back at any market for what it brought in.
export const shelf=12;
export function sell(p,i){
  const j=p.inventory.indexOf(i);if(j<0||treasured(i)||i.kept)return 0;
  p.inventory.splice(j,1);const n=price(i);p.gold+=n;delete i.fresh;
  p.sold=[i,...Array.isArray(p.sold)?p.sold:[]].slice(0,shelf);return n;
}
// Breaks one piece from the bag into supplies. Answers what came out, or nothing for a piece that stays whole.
export function breakUp(p,i){
  const at=p.inventory.indexOf(i);if(at<0||i.kept||treasured(i))return null;
  const parts=salvage(p,i);p.inventory.splice(at,1);for(const {0:k,1:g,2:n} of parts)add(p,k,g,n);return parts
}
export const spares=p=>p.inventory.filter(i=>!i.kept&&i.rarity<2&&gain(p,i)<=0);
export function cell(p,i,id,{active=false,foot='',dim=false}={}){
  const d=gain(p,i),hint=(i.name+', '+label(i)+(d>0?', '+d+' better than yours':'')+(i.kept?', locked':'')).replaceAll('"','');
  return button(id,glyph(p,i,i.slot)+'<b>'+(foot||i.ilvl)+'</b>'+(d>0?'<em class="g-up">+'+d+'</em>':'')+(i.kept?'<u>'+ico('lock')+'</u>':i.fresh?'<s></s>':''),'g-cell'+(active?' active':'')+(dim?' g-veiled':''),dim,hint);
}
// One piece in full: what it is, and what changes when it goes on.
export function details(p,i,worn=p.gear[i.slot]){
  const swap=leanSwap(p,worn,i).filter(s=>s.endsWith(' damage'));
  return '<div class="g-stats">'+field(stats(p),stats({...p,gear:{...p.gear,[i.slot]:i}}))+'</div>'+(swap.length?'<p class="g-swap">'+swap.map(s=>'<span class="'+(s[0]==='+'?'gain':'loss')+'">'+s+'</span>').join('')+'</p>':'');
}
export const heading=(p,i)=>'<div class="g-row g-detail" style="--tone:'+rareColour[i.rarity]+'">'+row(p,i,i.slot)+'</div>';
export {gold,pane,button};
const sorts={new:'Newest',best:'Strongest',type:'By slot'};
export function gearPanel(el,p,tab,onChange,hunt,busy=()=>false){
  const root=document.createElement('div');
  root.className='gear g-'+tab.toLowerCase(); el.replaceChildren(root);
  const pose={yaw:-.32};
  let bag=!!p.inventory.length,slot='weapon',sel=p.inventory.length-1,appearance=false,tier=p.level<60&&roadFirst.filter(id=>levels[troves[id].region]<=Math.max(p.level,levels[1])).pop()||p.maxTier,confirm='',said='',filter='',book=false,armoury=false,wardrobe=false,family=p.gear.weapon?.arm||families.find(id=>!hasArm(p,id))||families[0];
  const order=()=>sorts[p.bagSort]?p.bagSort:'new';
  const listed=()=>{
    const all=p.inventory.map((i,j)=>({i,j})).filter(({i})=>!filter||(filter==='better'?gain(p,i)>0:i.slot===filter)).reverse(),by=order();
    return by==='best'?all.sort((a,b)=>b.i.ilvl-a.i.ilvl||b.i.rarity-a.i.rarity):by==='type'?all.sort((a,b)=>slots.indexOf(a.i.slot)-slots.indexOf(b.i.slot)||b.i.ilvl-a.i.ilvl):all;
  };
  const first=()=>listed()[0]?.j??-1;
  let supplies=false,good='',closet=false;
  const armed=id=>({slot:'weapon',tier:0,rarity:3,level:60,arm:id,name:armName(id,p.cls)});
  const ownedArms=()=>families.filter(id=>hasArm(p,id)).length;
  const doors=at=>[['armour','Armour'],['armoury','Weapons'],['wardrobe','My look']].map(([id,n])=>button(id,n,id===at?'active':'')).join('');
  // The pieces of the hero as they show in the world. Tapping one opens its looks.
  function rack(indices,g=p.gear,own=false){return indices.map(k=>{
    const s=slots[k],i=g[s],veiled=isHidden(p,s)&&!!p.gear[s];
    const hint=cap(s)+' · '+(veiled?'Hidden':own?(i?styleName(i):'Empty'):i?i.name+' · Level '+i.ilvl:'Empty');
    const content=glyph(p,own?i:withTint(p,s,i),s)+(p.transmog[s]||p.dyed?.[s]!=null?'<span class="g-lustre">'+ico('star')+'</span>':'');
    return button('slot:'+s,content,'g-slot'+(s===slot?' active':'')+(veiled?' g-veiled':''),false,hint)
  }).join('')}
  const styleName=i=>i.skillcape?i.name:i.tier?orders[i.tier-1]:i.suit?troves[i.suit].n:i.arm?armName(i.arm,p.cls):i.look||i.relic?i.name:ranks[i.rarity]+' '+i.slot;
  // Everything one slot can look like: shown or hidden, the styles found so far, and the dyes.
  function styles(){
    const worn=p.gear[slot],now=p.transmog[slot],bare=(key,i,name,on)=>button('look:'+key,glyph(p,withTint(p,slot,i),slot)+'<span>'+name+'</span>','g-style'+(on?' active':''),false,name);
    let out='<div class="g-toggles">'+hideable.map(s=>button('hide:'+s,'<i></i>'+{back:'Cloak',head:'Helmet',shoulders:'Shoulders'}[s],'g-toggle'+(isHidden(p,s)?'':' on'),false,(isHidden(p,s)?'Show ':'Hide ')+{back:'cloak',head:'helmet',shoulders:'shoulders'}[s])).join('')+'</div>';
    if(!worn&&!(slot==='back'&&wornCape(p)))return out+'<p>You wear nothing on your '+slot+' yet. Equip a piece there and you can choose how it looks.</p>';
    const auto=look({...p,unseen:{},transmog:{...p.transmog,[slot]:undefined}})[slot],lent=slot==='weapon'&&lender(look({...p,unseen:{}}))&&auto!==worn&&(auto.arm!==worn.arm||auto.tier!==worn.tier);
    const have=Object.values(p.collection).filter(i=>i.slot===slot&&(!worn||styleID(i)!==styleID(worn)||now===styleID(i))).sort((a,b)=>(b.tier||0)-(a.tier||0)||!!b.suit-!!a.suit||!!b.arm-!!a.arm||b.rarity-a.rarity);
    const sets=slot==='weapon'?weaponSets(p).filter(s=>!(troves[s]&&hasArm(p,s))):[];
    const picked=styled(p,slot,now)||now==='own'&&slot==='weapon'?now:undefined;
    out+='<h5 class="g-title">'+cap(slot)+'<small>'+(isHidden(p,slot)?'Hidden':picked==='own'?styleName(worn):styleName(styled(p,slot,picked)||auto))+'</small></h5><div class="g-styles">';
    out+=bare('',auto,lent?'Match my armour':'As equipped',!picked);
    if(lent)out+=bare('own',worn,'As equipped',picked==='own');
    for(const s of sets)out+=bare('set-'+s,setWeapon(s),troves[s]?armName(s,p.cls):orders[s-1],picked==='set-'+s);
    for(const i of have){const id=styleID(i);out+=bare(id,i,styleName(i),picked===id)}
    return out+'</div>'+(wearable.includes(slot)?palette(p,slot):'')+'<p>Looks never change your stats. Every piece you find adds its look here for good, even after you sell it.'+(slot==='weapon'?' Four pieces of an armour set also unlock the look of its weapon.':'')+'</p>'+(Object.keys(p.transmog).length?'<div class="g-actions">'+button('unlook','Show all my equipped gear')+'</div>':'');
  }
  function showLook(){
    const g=look({...p,unseen:{}});
    return pane('<div class="g-tools">'+doors('wardrobe')+'</div>'+studio('your look',rack([0,1,2,7,8],g,true),rack([3,4,5,6],g,true),'As others see you'),styles());
  }
  // Every named weapon of this class, what it does and where it drops.
  function showArms(){
    const a=arsenal[family],low=a.region==null?60:Math.max(1,levels[a.region]),held=p.gear.weapon?.arm===family;
    const left='<div class="g-tools">'+(tab==='Sets'?doors('armoury'):button('shut','Back')+'<h4>Armoury</h4>')+'<small>'+ownedArms()+' of '+families.length+' found</small></div>'+
      families.map(id=>{const f=arsenal[id],has=hasArm(p,id),l=f.region==null?60:levels[f.region];
        return button('family:'+id,glyph(p,armed(id),'weapon')+'<span class="g-txt"><strong style="color:'+f.tint+'">'+armName(id,p.cls)+'</strong><small>'+f.n+' · '+armPlace(id)+'</small></span>'+(p.gear.weapon?.arm===id?'<small>Equipped</small>':has?ico('check'):p.level<l?ico('lock'):''),'g-row '+(id===family?'active':''))}).join('');
    const right='<div class="g-collection"><h4 style="color:'+a.tint+'">'+armName(family,p.cls)+'</h4>'+huntFor(family)+studio(armName(family,p.cls),'','','Preview',a.tint)+'</div>'+
      '<p class="g-power">'+a.power.t+'</p>'+deedsHTML(p,family)+'<p>'+armWhere(family)+'</p><p>'+(held?'You are carrying it now.':hasArm(p,family)?'Found. You can wear its look on any weapon.':(p.level<low?'Opens at level '+low+'.':'Not found yet.')+(lentLook(family)?' Your '+a.n+' armour already lets you use its look.':''))+'</p>'+
      (p.gear.weapon&&(hasArm(p,family)||lentLook(family))?'<div class="g-actions">'+(look(p).weapon.arm===family?'<small>On your hero now</small>':button('wield:'+family,'Use this look'))+'</div>':'');
    return pane(left,right);
  }
  const huntFor=id=>{const q=hunt&&armHunt(p,id);return q?'<div class="g-actions">'+button('hunt:'+id,'Hunt this','primary')+'</div>':''};
  const lentLook=id=>weaponSets(p).includes(id);
  const pageSize=60;
  const spareTier=i=>(i.tier||i.suit)&&[...p.inventory,...Object.values(p.gear)].filter(o=>o.tier===i.tier&&o.suit===i.suit&&o.slot===i.slot).length>1;
  function markProgress(){
    const part=root.firstElementChild,active=part.querySelector('.g-row.active,.g-cell.active');
    part.scrollTop=active?Math.max(0,active.offsetTop-60):0
  }
  function showGear(){
    const pick=bag?p.inventory[sel]:p.gear[slot];
    if(pick)slot=pick.slot;
    const equipped=p.gear[slot];
    const old=stats(p);
    const test=i=>stats({...p,gear:{...p.gear,[i.slot]:i}});
    const headings=button('worn','Worn',!bag&&!supplies?'active':'')+button('bag','Bag '+p.inventory.length,bag?'active':'')+button('supplies','Supplies',supplies?'active':'')+button('closet','Outfits');
    let left='<div class="g-tools">'+headings+gold(p.gold)+'</div>'+(said?'<p class="g-say" role="status">'+said+'</p>':'');
    if(supplies)return showSupplies(left);
    if(pick?.fresh)delete pick.fresh;
    if(bag){
      const better=p.inventory.filter(i=>gain(p,i)>0).length,best=bestPicks(p).length;
      if(!p.inventory.length)left+='<p>Your bag is empty. Hunt creatures, find a chest or visit a market to collect equipment.</p>';
      else left+='<div class="g-chips">'+button('filter:','All',filter?'':'active')+button('filter:better','Better · '+better,filter==='better'?'active':'',!better)+slots.filter(s=>p.inventory.some(i=>i.slot===s)).map(s=>button('filter:'+s,ico(s),filter===s?'active':'',false,cap(s)+' only')).join('')+'</div>'+
        '<div class="g-actions g-order">'+button('wearbest',best?'Wear best · '+best:'Wearing your best',best?'primary':'',!best)+button('sort',sorts[order()],'',false,'Sorted: '+sorts[order()]+'. Change the order')+'<button type="button" data-act="Market">Market</button></div>';
      const list=listed(),page=Math.max(0,Math.floor(list.findIndex(o=>o.j===sel)/pageSize));
      if(list.length>pageSize)left+='<div class="g-actions">'+button('page:'+(page-1),'Back','',page===0)+button('page:'+(page+1),'More','',(page+1)*pageSize>=list.length)+'</div>';
      left+='<div class="g-grid">'+list.slice(page*pageSize,(page+1)*pageSize).map(({i,j})=>cell(p,i,'item:'+j,{active:sel===j})).join('')+'</div>';
    }else{
      left+=studio(classes[p.cls],rack([0,1,2,7,8]),rack([3,4,5,6]),classes[p.cls]+' · Lv. '+p.level)
    }
    let right='';
    if(appearance&&equipped){
      right='<div class="g-tools">'+button('done','Done','active')+'<h4>Appearance</h4></div>'+styles();
      return pane(left,right);
    }
    if(pick){
      right='<div class="g-row g-detail" style="--tone:'+rareColour[pick.rarity]+'">'+row(p,pick,slot)+'</div>';
      if(bag){
        right+='<div class="g-actions">'+button('equip','Equip','primary')+button('keep',ico('lock')+(pick.kept?'Unlock':'Lock'),pick.kept?'active':'',false,pick.kept?'Unlock, so it can be sold':'Lock, so it is never sold')+(pick.kept?'':treasured(pick)?'<small class="g-gold">'+(pick.look?'One of a kind':'Legendary')+' · Cannot sell</small>':button('sell',(confirm==='sell'?'Confirm ':'')+(spareTier(pick)?'Melt · 2 marks + ':confirm==='sell'?'sale ':'Sell ')+gold(price(pick)))+(spareTier(pick)?'':button('break',confirm==='break'?'Confirm break down':'Break down')))+'</div>';
        if(!pick.kept&&!treasured(pick)&&!spareTier(pick))right+='<p>Breaks down into '+goodsText(salvage(p,pick))+'.</p>';
        right+='<p>Replaces '+(equipped?equipped.name+' · iLvl '+equipped.ilvl:'an empty slot')+'</p>';
      }else right+='<div class="g-actions">'+button('style','Appearance'+(wearable.includes(slot)?' and dyes':'')+(p.transmog[slot]||p.dyed?.[slot]!=null?' · Active':''))+(pick.look||pick.relic?'':'<button type="button" data-act="upgrade-'+slot+'">Upgrade</button>')+(p.rift?.won?.length?'<button type="button" data-act="rift-stone_'+slot+'">Rift stone</button>':'')+'</div>';
    }else right+='<div class="g-row g-detail">'+(bag?classGlyph(p):glyph(p,null,slot))+'<h4>'+(bag?'Character stats':cap(slot)+' · Empty')+'</h4></div>';
    right+='<div class="g-stats">'+field(old,bag&&pick?test(pick):undefined)+'</div>';
    const swap=bag&&pick?leanSwap(p,equipped,pick).filter(s=>s.endsWith(' damage')):[]; // the grid shows the rest
    if(swap.length)right+='<p class="g-swap">'+swap.map(s=>'<span class="'+(s[0]==='+'?'gain':'loss')+'">'+s+'</span>').join('')+'</p>';
    if(pick?.rarity===4)right+='<p class="g-power">'+legendPowers[p.cls].t+' '+desc(legends[p.cls][1])+'.</p>';
    if(arsenal[pick?.arm])right+='<p class="g-power">'+arsenal[pick.arm].n+'. '+arsenal[pick.arm].power.t+'</p>'+deedsHTML(p,pick.arm);
    if(pick?.rift&&p.rift?.won?.includes(pick.rift))right+='<p class="g-power">'+stoneOf(pick.rift).n+'. '+stoneOf(pick.rift).t+'</p>';
    if(pick?.look)right+='<p class="g-gold">'+shardsLit(p)+' of 8 rays lit · +'+shardsLit(p)+'% power and health. Each recovered shard lights another and tempers the cloak to your level.</p>';
    if(relics[pick?.relic]){
      right+='<p class="g-power">'+relics[pick.relic].t+'</p>';
      if(pick.ilvl<relicLevel(p))right+=button('temper',(confirm==='temper'?'Confirm: ':'')+'Temper to iLvl '+relicLevel(p)+' for '+gold(temperCost(p)),'',p.gold<temperCost(p));
    }
    if(pick?.tier){
      let n=countTier(p,pick.tier);
      if(bag&&equipped?.tier!==pick.tier)n++;
      right+=(bag?'<p>Set after equipping</p>':'')+bonuses(p,pick.tier,n);
    }
    if(troves[pick?.suit])right+=(bag?'<p>Set after equipping</p>':'')+troveBonuses(p,pick.suit,wornOf(p,pick.suit)+(bag&&equipped?.suit!==pick.suit?1:0));
    if(bag&&!filter){
      const extra=spares(p);
      if(extra.length>1){
        right+='<p>Sell or break down '+extra.length+' common or uncommon items no stronger than your worn gear. Locked items stay.</p>'+'<div class="g-actions">'+button('clear',(confirm==='clear'?'Confirm sale ':'Sell spares ')+gold(extra.reduce((sum,i)=>sum+price(i),0)))+button('breakall',confirm==='breakall'?'Confirm break down':'Break down spares')+'</div><p>Breaking them all gives '+goodsText(pooled(extra.map(i=>salvage(p,i))))+'.</p>';
      }
    }
    if(slot==='weapon')right+='<div class="g-actions">'+button('armoury','Every weapon · '+ownedArms()+' of '+families.length+' found')+'</div>';
    if(!bag){
      const owned=p.inventory.filter(i=>i.slot===slot).length;
      if(owned)right+='<div class="g-actions">'+button('inspect','Compare bag items · '+owned)+'</div>';
      right+='<div class="g-actions"><button type="button" data-act="Market">Look for '+(slot==='weapon'?'a weapon':cap(slot).toLowerCase()+' gear')+' at the market</button></div>';
    }
    return pane(left,right)
  }
  // Three saved outfits. What an outfit is called comes from what is in it.
  const outfitName=n=>{const o=outfitAt(p,n);return o?specs[p.cls][o.spec]:'Empty'};
  function outfitLook(n){
    const o=outfitAt(p,n),gear={};if(!o)return null;
    const have=[...Object.values(p.gear),...p.inventory];
    for(const s of slots){const i=have.find(i=>i?.oid&&i.oid===o.gear[s])||(o.gear[s]?null:p.gear[s]);if(i)gear[s]=i}
    return {...p,gear,spec:o.spec,talents:o.talents,transmog:o.transmog,unseen:o.unseen,dyed:o.dyed,craft:{...p.craft,cape:o.cape}};
  }
  function showOutfits(){
    const quiet=!busy();
    let a='<div class="g-tools">'+button('shut','Back')+'<h4>Outfits</h4>'+'<small>'+[0,1,2].filter(n=>outfitAt(p,n)).length+' of '+spaces+' saved</small></div>'+(said?'<p class="g-say" role="status">'+said+'</p>':'');
    for(let n=0;n<spaces;n++){
      const o=outfitAt(p,n),as=outfitLook(n),on=wearing(p,n),gone=lacking(p,n);
      if(!o){a+='<div class="g-outfit g-bare"><b>Outfit '+(n+1)+'</b><small>Nothing saved here yet.</small>'+'<div class="g-actions">'+button('fitsave:'+n,'Save what I have on','primary')+'</div></div>';continue}
      const g=look(as),st=stats(as),spend=o.talents.reduce((x,y)=>x+y,0);
      a+='<div class="g-outfit'+(on?' active':'')+'"><b>'+(n+1)+' · '+outfitName(n)+'</b><small>'+kitOf(as).how+'</small><div class="g-fit">'+slots.map(s=>'<span'+(gone.includes(s)?' class="g-veiled"':'')+'>'+glyph(p,g[s],s)+'</span>').join('')+'</div>'+
        '<small>Power '+st.power+' · Health '+st.maxHp+' · '+spend+' talent '+(spend===1?'point':'points')+'</small>'+(gone.length?'<small class="loss">Gone from your bag: '+gone.map(s=>o.names[s]).join(', ')+'. What you wear there now stays on.</small>':'')+
        '<div class="g-actions">'+(on?'<small>'+ico('check')+' You have this on</small>':button('fitwear:'+n,'Change into this','primary',!quiet)+button('fitsave:'+n,confirm==='fitsave:'+n?'Replace it, sure?':'Save over it'))+button('fitclear:'+n,confirm==='fitclear:'+n?'Empty it, sure?':'Empty')+'</div></div>';
    }
    return pane(a,studio('your hero',rack([0,1,2,7,8],look(p),true),rack([3,4,5,6],look(p),true),specs[p.cls][p.spec]+' · '+stats(p).score+' gear score')+'<p>'+(quiet?'An outfit holds your gear, your specialization with its talents, and the looks, dyes and cape you picked. One tap changes all of it.':'You are in a fight. You can change once it is over.')+'</p><p>Pieces in an outfit are locked, so they are never sold or broken down by accident. Upgrading a piece upgrades it in every outfit.</p>');
  }
  // Everything gathered and made, by kind. One tap says where more comes from and what it is for.
  function showSupplies(left){
    const held=kinds.flatMap(k=>goods[k].map((n,g)=>({k,g,n,id:k+g,c:have(p,k,g)}))).filter(o=>o.c>0),now=held.find(o=>o.id===good)||held[0];
    const named={wood:'Wood',ore:'Ore',bar:'Bars',herbs:'Herbs',hides:'Hides',fish:'Fish',meal:'Meals',dose:'Draughts',heart:'Heartstones'};
    if(!held.length)left+='<p>No supplies yet. Chop a tree, mine a seam, pick herbs or fish near any town.</p>';
    for(const k of kinds){const list=held.filter(o=>o.k===k);if(list.length)left+='<h5 class="g-title">'+named[k]+'</h5><div class="g-goods">'+list.map(o=>button('good:'+o.id,lump(o.k,o.g,24)+'<span class="g-txt">'+o.n+'</span><b>'+o.c+'</b>','g-row'+(now===o?' active':''))).join('')+'</div>'}
    return pane(left,(now?'<div class="g-row g-detail">'+lump(now.k,now.g,40)+'<span class="g-txt"><strong>'+now.n+'</strong><small>You have '+now.c+'</small></span></div><p>'+uses[now.k]+'</p>':'')+'<div class="g-actions"><button type="button" data-act="Trades">Open skills</button><button type="button" data-act="Market">Buy supplies</button></div>');
  }
  function showSets(){
    let left='<div class="g-tools">'+doors('armour')+'</div>';
    const rows={};
    for(const id of roadFirst){
      const s=troves[id],low=s.region==null?60:levels[s.region],found=s.slots.filter(k=>p.collection[k+'-3-0-'+id]).length,n=wornOf(p,id);
      rows[id]=button('tier:'+id,'<span class="g-crest" style="--tone:'+s.tint+'">'+ico('star')+'</span><span class="g-txt"><strong>'+s.n+'</strong><small>'+found+'/8 found · '+(p.level<low?'Level '+low:n+' worn')+'</small>'+meter(found)+'</span>'+(p.level<low?ico('lock'):n===8?ico('star'):''),'g-row '+(tier===id?'active':''));
    }
    // On the way to 60 the sets that can be won there come first.
    const road=p.level<60?roadFirst.filter(id=>troves[id].region!=null):[];
    for(const id of road)left+=rows[id];
    for(let t=1;t<=8;t++){
      let n=countTier(p,t);
      const found=slots.filter(s=>p.collection[s+'-3-'+t]).length,locked=p.level<60||p.maxTier<t;
      const emblem='<span class="g-crest" style="--tone:'+colours[t-1]+'">'+['I','II','III','IV','V','VI','VII','VIII'][t-1]+'</span>';
      left+=button('tier:'+t,emblem+'<span class="g-txt"><strong>'+tierName(p,t)+'</strong><small>'+found+'/8 found · '+(locked?'Locked':n+' worn')+'</small>'+meter(found)+'</span>'+(locked?ico('lock'):n===8?ico('star'):''),'g-row '+(tier===t?'active':''));
    }
    for(const id of roadFirst)if(!road.includes(id))left+=rows[id];
    const own=troves[tier],tone=own?own.tint:colours[tier-1],title=own?own.n:tierName(p,tier);
    const source=p.level<60?'Reach level 60 to hunt sets. ':p.maxTier<tier?'Wear four tier '+(tier-1)+' pieces to unlock this set. ':tier===p.maxTier&&tier<8?'Wear four pieces to unlock tier '+(tier+1)+' permanently. ':'';
    const shelf=indices=>indices.map(k=>{
      const s=slots[k],worn=own?p.gear[s]?.suit===tier:p.gear[s]?.tier===tier, found=!!p.collection[s+'-3-'+(own?'0-'+tier:tier)];
      const state=worn?'Worn':found?'Found':'Missing';
      return '<span class="g-item '+(worn?'gain':found?'g-found':'g-missing')+'" title="'+cap(s)+' · '+state+'">'+glyph(p,own?{rarity:3,tier:0,suit:tier}:{rarity:3,tier},s)+'<span>'+cap(s)+'<small>'+state+'</small></span></span>'
    }).join('');
    const right='<div class="g-collection"><h4 style="color:'+tone+'">'+(own?'':'T'+tier+' · ')+title+'</h4>'+
      studio(title,shelf([0,1,2,7]),shelf([3,4,5,6]),'Preview',tone)+'</div>'+wield()+
      (own?troveBonuses(p,tier)+'<p>'+own.where+'</p>':bonuses(p,tier)+forge()+'<p>'+source+'Find pieces in tier '+tier+' Tower, Heroic, Raid or Battleground encounters and from the '+regions[tier-1]+' world boss.</p>');
    return pane(left,right);
  }
  // The preview holds the weapon that goes with the set, so this says whether the hero has it.
  function wield(){
    const own=troves[tier],set=own&&!arsenal[tier]?null:tier,now=look(p).weapon,n=foundOf(p,tier).filter(s=>p.gear[s]).length;
    const name=own?armName(tier,p.cls):'the '+orders[tier-1]+' weapon',on=set&&(own?now?.arm===tier:now?.tier===tier);
    return (set?'<p>Shown holding '+name+'. '+(on?'Your hero carries this look now.':own&&hasArm(p,tier)||lentLook(tier)?'You can use its look.':'You don\'t have its look yet: '+(own?'find the weapon or ':'')+'collect four pieces of the set.')+'</p>':'')+
      (n?'<div class="g-actions">'+button('wearset','Wear this look · '+n+(n===1?' piece':' pieces'))+'</div>':'');
  }
  // Marks turn bad luck into a choice: name the missing piece and forge it.
  function forge(){
    if(p.level<60||tier>p.maxTier)return '';
    const n=p.marks||0,own=[...p.inventory,...Object.values(p.gear)];
    const gaps=slots.slice(0,8).filter(s=>!own.some(i=>i.tier===tier&&i.slot===s));
    return '<div class="g-forge"><h4>'+ico('star')+'Order marks · '+n+'</h4><p>'+(gaps.length?'Forge a missing piece for '+piecePrice+' marks. Earn marks from every level 60 victory and by melting duplicates.':'Every piece of this order is yours.')+'</p><div>'+
      gaps.map(s=>button('forge:'+s,(confirm==='forge:'+s?'Confirm ':'')+cap(s),'',n<piecePrice)).join('')+'</div></div>'
  }
  function showTalents(){
    const used=spent(p),left=earned(p)-used,{kit,m}=gather(p);
    const a='<div class="g-tools">'+classGlyph(p)+'<h4>'+classes[p.cls]+'</h4><strong>'+left+' '+(left===1?'point':'points')+' left</strong></div>'+
      specs[p.cls].map((name,k)=>{const o=kitOf({...p,spec:k});return button('spec:'+k,abilityGlyph({...p,spec:k},5)+'<span class="g-txt"><strong>'+(confirm==='spec:'+k?'Confirm '+name+'?':name)+'</strong><small>'+o.res.name+' · '+o.how+'</small></span>'+(p.spec===k?ico('check'):''),'g-row g-spec '+(p.spec===k?'active':''))}).join('')+
      '<div class="g-actions">'+button('book',book?'Show talents':'Show abilities','primary')+button('reset',confirm==='reset'?'Confirm reset':'Reset '+used+' points','',!used)+'</div>'+
      '<p>Earn a point every two levels. Changing specialization returns all spent points.</p>'+
      '<div class="g-stats">'+field(stats(p))+'</div>';
    if(book){
      const item=(l,icon,name,text,price)=>'<div class="g-row g-detail g-ability'+(p.level<l?' g-locked':'')+'">'+icon+'<span class="g-txt"><strong>'+name+'</strong><small>'+(p.level<l?'Level '+l+(price?' · ':''):'')+(price||'')+'</small><small>'+text+'</small></span></div>';
      const list=[1,2,3,5,6,7,8].map(k=>{const s=skillOf(kit,k);return [slotLevel[k],abilityGlyph(p,k),s.n,(s.t?s.t+' ':'')+describe(p,k,m),priceText(p,k,m)]});
      kit.tech.forEach((t,i)=>list.push([techLevel[i],'<span class="g-icon g-tech">'+ico('star')+'</span>',t[0],t[1],'Technique']));
      list.sort((x,y)=>x[0]-y[0]);
      const next=list.find(x=>x[0]>p.level);
      return pane(a,'<div class="g-tools"><h4>'+specs[p.cls][p.spec]+' abilities</h4>'+(next?'<small>Next at level '+next[0]+'</small>':'<small>All learned</small>')+'</div>'+list.map(x=>item(...x)).join(''));
    }
    let b='<div class="g-tools"><h4>'+specs[p.cls][p.spec]+' talents</h4><small>'+used+' of '+earned(p)+' spent</small></div>';
    for(let row=0;row<5;row++){
      const ids=kit.talents.map((_,i)=>i).filter(i=>talentState(p,i).row===row),first=talentState(p,ids[0]);
      if(row)b+='<div class="g-rule '+(first.need?'':'g-open')+'">'+ico(first.need?'lock':'star')+(first.need?'Spend '+first.need+' more '+(first.need===1?'point':'points'):['','Craft','Path','Mastery','Legacy'][row])+'</div>';
      b+='<div class="g-tree g-row'+row+'">';
      for(const i of ids){
        const [name,tile,text]=kit.talents[i],s=talentState(p,i),pair=(i===6||i===9);
        b+=(pair?'<div class="g-choice"><span>Choose one</span>':'')+
          button('point:'+i,'<span class="g-node-icon">'+talentGlyph(tile)+'<b>'+s.rank+'/'+s.max+'</b></span><strong>'+name+'</strong><small>'+talentText(text,s.rank)+(s.rank&&s.rank<s.max&&/\{/.test(text)?' <em>Next: '+talentText(text,s.rank+1).match(/[\d.]+/)[0]+'</em>':'')+'</small>'+(s.max>1?meter(s.rank,s.max):''),
          'g-node '+(s.rank?'learned ':'')+(s.need||s.rival?'g-locked':''),!s.open)+(i===7||i===10?'</div>':'');
      }
      b+='</div>';
    }
    return pane(a,b)
  }
  function draw(save=false,keep=true){
    const scroll=[...root.children].map(e=>e.scrollTop);
    const prior=root.querySelector?.('.g-actor');
    const focused=document.activeElement?.matches?.(':focus-visible')&&document.activeElement.dataset.gearAction;
    root.innerHTML=tab==='Talents'?showTalents():closet?showOutfits():armoury?showArms():wardrobe?showLook():tab==='Sets'?showSets():showGear();
    root.classList?.toggle('g-look',wardrobe&&!armoury);
    [...root.children].forEach((e,i)=>{if(scroll[i]&&(!i||keep))e.scrollTop=scroll[i]});
    const canvas=root.querySelector?.('.g-actor');
    if(canvas){
      const kit=armoury?{...look(p),weapon:{...armed(family),...stageOf(p,family)?{lit:{stage:stageOf(p,family),tint:arsenal[family].tint}}:null}}:wardrobe?look(p):tab==='Sets'?Object.fromEntries(slots.map(s=>[s,troves[tier]?s==='weapon'&&arsenal[tier]?armed(tier):{slot:s,tier:0,suit:tier,rarity:3,level:60}:{slot:s,tier,rarity:3,level:60}])):look(p);
      // Reuse the rendered portrait while browsing slots or opening the wardrobe.
      // Choosing a weapon or a cloak brings it into view.
      const held=armoury||wardrobe&&slot==='weapon',turned=wardrobe&&slot==='back',key=JSON.stringify(kit)+held+turned;
      if(wardrobe&&turned!==!!pose.turned){pose.turned=turned;pose.yaw=turned?2.75:-.32}
      if(prior?.dataset?.loadout===key)canvas.replaceWith(prior);
      else{
        if(canvas.dataset)canvas.dataset.loadout=key;
        requestAnimationFrame(()=>fitHero(canvas,p,kit,Object.assign(pose,{guard:held}),armoury?arsenal[family].tint:wardrobe?undefined:tab==='Sets'?troves[tier]?.tint||colours[tier-1]:undefined));
      }
    }
    if(focused)root.querySelector('[data-gear-action="'+focused+'"]')?.focus({preventScroll:true});
    hydrate(root);
    if(save)onChange();
  }
  root.onclick=e=>{
    const b=e.target.closest('button[data-gear-action]');if(!b||b.disabled)return;
    const action=b.dataset.gearAction,[cmd,arg]=action.split(':');
    let save=false,keep=false,next='',word='';
    switch(cmd){
      case 'worn': filter='';bag=supplies=false;appearance=false;break;
      case 'supplies': bag=false;supplies=true;appearance=false;break;
      case 'good': good=arg;break;
      case 'filter': filter=arg;if(!listed().some(o=>o.j===sel))sel=first();break;
      case 'sort':{const k=Object.keys(sorts);p.bagSort=k[(k.indexOf(order())+1)%k.length];sel=first();save=keep=true;break}
      case 'keep': if(p.inventory[sel]){const i=p.inventory[sel];if(i.kept)delete i.kept;else i.kept=true;save=keep=true}break;
      case 'wearbest': if(wearBest(p)){openTier(p);filter='';sel=first();save=true}break;
      case 'page': sel=listed()[+arg*pageSize].j;break;
      case 'bag': filter='';bag=true;supplies=false;appearance=false;sel=first();break;
      case 'slot': filter='';bag=supplies=closet=false;appearance=false;slot=arg;break;
      case 'item': sel=+arg;appearance=false;break;
      case 'equip':{
        const [item]=p.inventory.splice(sel,1);
        if(p.gear[item.slot])p.inventory.splice(sel,0,p.gear[item.slot]);
        p.gear[item.slot]=item;slot=item.slot;delete item.fresh;save=true;
        // Stay in the bag: the piece that came off is there to put straight back on.
        if(!p.inventory[sel]||filter&&!listed().some(o=>o.j===sel)){if(filter&&!listed().length)filter='';sel=first()}
        bag=p.inventory.length>0;
        openTier(p);
        break;
      }
      case 'sell':
        // The legendary quest completes once per hero. Keep its reward.
        if(!bag||!p.inventory[sel]||treasured(p.inventory[sel])||p.inventory[sel].kept)return;
        if(confirm!=='sell'&&p.inventory[sel].rarity>=2){next='sell';keep=true;break}
        {const at=listed().findIndex(o=>o.j===sel),i=p.inventory[sel];
        // A melted piece pays marks and is gone. Anything else can be bought back.
        if(spareTier(i)){p.marks=(p.marks||0)+2;p.gold+=price(i);p.inventory.splice(sel,1)}else sell(p,i);
        if(filter&&!listed().length)filter='';
        const left=listed();sel=left[Math.min(at,left.length-1)]?.j??-1;save=true;break}
      case 'break':case 'breakall':{
        const all=cmd==='breakall',list=all?spares(p):[p.inventory[sel]].filter(i=>i&&!spareTier(i));
        if(!bag||!list.length||list.some(i=>i.kept||treasured(i)))return;
        if(confirm!==cmd&&(all||list[0].rarity>=2)){next=cmd;keep=true;break}
        const at=listed().findIndex(o=>o.j===sel);word='You got '+goodsText(pooled(list.map(i=>breakUp(p,i))))+'.';
        if(filter&&!listed().length)filter='';
        const left=listed();sel=left[Math.min(all?0:at,left.length-1)]?.j??-1;save=true;break}
      case 'hunt':return hunt?.(armHunt(p,arg),armName(arg,p.cls));
      case 'clear':
        if(confirm!=='clear'){next='clear';keep=true;break}
        for(const i of spares(p))sell(p,i);
        sel=first();save=true;break;
      case 'inspect':
        filter=slot;sel=first();bag=true;break;
      case 'temper':{
        const item=bag?p.inventory[sel]:p.gear[slot];keep=true;
        if(confirm!=='temper'){next='temper';break}
        if(item?.relic&&p.gold>=temperCost(p)&&item.ilvl<relicLevel(p)){p.gold-=temperCost(p);item.ilvl=relicLevel(p);item.level=p.level;save=true}
        break;
      }
      case 'forge':
        keep=true;
        if(confirm!==action){next=action;break}
        if((p.marks||0)>=piecePrice&&p.level===60&&tier<=p.maxTier){p.marks-=piecePrice;give(p,{tier,slot:arg});save=true}
        break;
      case 'style': appearance=true;break;
      case 'done': appearance=false;break;
      case 'look': if(arg)p.transmog[slot]=arg;else delete p.transmog[slot];setHidden(p,slot,false);save=keep=true;break;
      case 'hide': setHidden(p,arg,!isHidden(p,arg));save=keep=true;break;
      case 'unlook': p.transmog={};save=keep=true;break;
      case 'wearset': wearLook(p,tier);wardrobe=true;save=true;break;
      case 'wield': p.transmog.weapon=hasArm(p,arg)?'weapon-3-0-'+arg:'set-'+arg;save=keep=true;break;
      case 'wardrobe': armoury=false;wardrobe=true;break;
      case 'dye': setTint(p,slot,arg===''?null:+arg);save=keep=true;break;
      case 'dyeall':for(const s of wearable)setTint(p,s,p.dyed?.[slot]??null);save=keep=true;break;
      case 'armoury': armoury=true;break;
      case 'armour': case 'shut': armoury=wardrobe=closet=false;break;
      case 'closet': closet=true;bag=supplies=appearance=false;break;
      case 'fitsave':if(outfitAt(p,+arg)&&confirm!==action){next=action;keep=true;break}saveOutfit(p,+arg);word='Saved.';save=keep=true;break;
      case 'fitclear':if(confirm!==action){next=action;keep=true;break}clearOutfit(p,+arg);save=keep=true;break;
      case 'fitwear':{if(busy())return;const gone=wearOutfit(p,+arg);if(!gone)return;openTier(p);word=outfitName(+arg)+' is on.';save=keep=true;break}
      case 'family': family=arg;break;
      case 'tier': tier=troves[arg]?arg:+arg;break;
      case 'spec':
        if(p.spec!==+arg){
          if(!spent(p)||confirm===action){p.spec=+arg;p.talents.fill(0);save=true}
          else next=action;
        }
        break;
      case 'book':book=!book;break;
      case 'reset':if(confirm==='reset'){p.talents.fill(0);save=true}else next='reset';break;
      case 'point':if(talentState(p,+arg).open){p.talents[+arg]++;save=keep=true}break;
    }
    confirm=next;said=word;draw(save,keep);
    if(['inspect','sort','filter','bag','worn','page','armoury','armour','shut','wardrobe','wearset'].includes(cmd)||(['clear','wearbest'].includes(cmd)&&save))markProgress();
  };
  draw();
  if(tab==='Sets')markProgress()
}
