import {hunters} from './stalkers.js'
import {readings} from './inscriptions.js'
import {bearer} from './deeds.js'
import {allParts} from './words.js'
import {champion,rankName} from './ladder.js'
import {wholeBooks,claim,prizeHTML,bookHTML} from './taskbooks.js'
import {land,beasts,rare,keepers} from './lore.js'
import {orders,slots,classes} from './gear.js'
import {troves} from './troves.js'
import {wonders} from './wonders.js'
import {notesHTML,sights} from './fieldnotes.js'
import {fishList} from './fishing.js'
import {recipes,learnedRecipe} from './trades.js'
import {secretRows} from './secrets.js'
import {isGrim,grimNeed} from './peril.js'
import {allDoors} from './talkdoors.js'
import {oddAll} from './oddities.js'
import {dined} from './masks.js'
import {proven} from './proving.js'
import {banner,fishPic,recipePic,beastPic,pic} from './panelart.js'

function book(p){
 if(!p.book||typeof p.book!=='object'||Array.isArray(p.book))p.book={}
 if(!Array.isArray(p.book.seen))p.book.seen=[]
 return p.book
}
export function encounter(p,e){
 if(e.name!==beasts[e.i])return
 const {seen}=book(p)
 if(!seen.includes(e.i))seen.push(e.i)
}
const row=(name,done,detail)=>({name,done:!!done,detail})
export function catalog(p){
 const b=book(p)
 const Creatures=land.flatMap((place,i)=>[
  row(beasts[i],b.seen.includes(i),place+' · Defeat in the wild'),
  row(rare[i],p.rares?.includes(i),place+' · Rare hunt'),
  row(keepers[i],p.bosses?.includes(i),place+' · Keeper'),
  ...sights[i].map(([name],j)=>row(name,p.sights?.includes(i*2+j),place+' · Observe quietly'))
 ])
 const Landmarks=wonders.map((w,i)=>row(w.name,p.far?.includes(i),land[i]+' · '+(p.far?.includes(i)?w.read:'Survey the lookout for a clue.')))
 const Fish=fishList.map(f=>{
  const record=p.fishing?.records?.[f.id]
  const got=Number.isSafeInteger(record?.count)&&record.count>0
  return row(f.name,got,land[f.i]+' · '+(f.rank===3?'Legendary · ':'')+(got?Number(record.best||0)+' g · '+record.count+' caught':f.hint))
 })
 const Recipes=recipes.map(r=>row(r.name,learnedRecipe(p,r),r.kind+' · '+(p.trades?.made?.[r.id]?'Crafted':r.region<0?'Starter':wonders[r.region].name)))
 const items=[...Object.values(p.collection||{}),...Object.values(p.gear||{}),...p.inventory||[]]
 const Armour=orders.map((name,i)=>{
  const missing=slots.slice(0,8).filter(slot=>!items.some(it=>it?.tier===i+1&&it.slot===slot))
  return row('T'+(i+1)+' · '+name+' '+classes[p.cls],!missing.length,missing.length?(8-missing.length)+'/8 · Missing '+missing.join(', '):'All eight pieces collected')
 })
 for(const [id,s] of Object.entries(troves)){
  const missing=s.slots.filter(slot=>!items.some(it=>it?.suit===id&&it.slot===slot))
  Armour.push(row(s.n+' '+classes[p.cls],!missing.length,missing.length?(8-missing.length)+'/8 · Missing '+missing.join(', '):'All eight pieces collected'))
 }
 const Secrets=secretRows(p)
 const Feats=[
  row('Wayfinder',Landmarks.some(x=>x.done),'Discover a hidden landmark'),
  row('Deepwater',Fish.some((x,j)=>j%4===3&&x.done),'Land a legendary fish'),
  row('Stitchkeeper',Armour.some(x=>x.done),'Collect one complete tier set'),
  row('Keeper of Maps',Landmarks.every(x=>x.done),'Visit all eight hidden landmarks'),
  row('Dawn Naturalist',Creatures.every(x=>x.done),'Record all 40 creatures'),
  row('Master of Six',recipes.every(r=>p.trades?.made?.[r.id]===true),'Make all eleven recipes'),
  row('Local Hero',Array.from({length:16},(_,i)=>p.requests?.visits?.[i]===true).every(Boolean),'Resolve all sixteen local requests'),
  row('Last Cast',Fish.every(x=>x.done),'Catch all 32 species'),
  row('Looks Behind Things',Secrets.every(x=>x.done),'Find all 24 secret places'),
  row('Treasure Hunter',(p.trailsDone||0)>=5,'Finish five treasure trails'),
  row('The Grim',isGrim(p),'Beat '+grimNeed+' different keepers with the world set to Grim'),
  row('Word of Honour',(p.boasted?.won||0)>=10,'Keep ten boasts'),
  row('Hunts the Hunters',hunters.every(h=>p.stalked?.[h.id]?.won),'Beat all eight hunters for hire'),
  row('Saw the Morning',!!p.night?.wins,'Last the Long Night'),
  row(bearer(p)||'Bearer of a Named Weapon',!!bearer(p),'Finish all three deeds of a named weapon'),
  row('Speaker of the Dawn',allParts(p)===24,'Learn all three parts of all eight Words of Dawn'),
  row(champion(p)?rankName(p):'Grand Champion',champion(p),'Win all nine ranks of the Arena'),
  row('Relentless',(p.hunt?.best||0)>=20,'Finish 20 long hunts in a row'),
  row('Something Small Loves You',p.young?.length>0,'Be followed home by a keeper’s young'),
  row('Knows Every Road',wholeBooks(p),'Finish the task books of all eight lands'),
  row('The Collector',p.shown>=3,'Find 75% of everything in these pages'),
  row('Has Seen It All',p.shown>=4,'Find everything in these pages'),
  row('On Speaking Terms with Doors',allDoors(p),'Get all eight talking doors to open'),
  row('Keeper of Strange Things',oddAll(p),'Own all eight strange things'),
  row('Proven',proven(p),'Win your class’s trial in the Proving'),
  row('The Seventh Guest',dined(p),'Go to dinner at Lady Amaranth’s')
 ]
 return {Creatures,Landmarks,Secrets,Fish,Recipes,Armour,Feats,Lore:readings(p)}
}
const covers=['Amber','Sea glass','Steel','Indigo','Moss','Copper','Rose','Pearl','Violet','Treasure gold','Blood red','Tavern brass','Dusk','Ember','Gold leaf','Black stone','Arena red','Huntsman green','Warm fur','Road dust','Museum blue','Gilt','Door oak','Ghost light']
// The title the hero wears, for anybody who has to say it out loud.
export function titleOf(p){const n=p.book?.award;if(!Number.isInteger(n)||n<0)return '';const f=catalog(p).Feats[n];return f?.done?f.name:''}
export function equipAward(p,n){
 if(!Number.isInteger(n)||n!==-1&&!catalog(p).Feats[n]?.done)return false
 book(p).award=n
 return true
}
const picture=(page,k,done)=>page==='Fish'?fishPic(Math.floor(k/4),k%4,done):page==='Recipes'?recipePic(k,done?'':'unknown'):
 page==='Creatures'&&k%5<3?beastPic(k%5===2?[3,1,5,3,4,2,3,4][Math.floor(k/5)]:[0,1,2,3,0,2,1,4][Math.floor(k/5)],done):
 page==='Feats'?pic(['key','rod','smithing','book','lantern','alchemy','letter','rod','key','purse','smithing','purse','lantern','lantern','smithing','book','purse','hides','hands','book','key','lantern','key','lantern','smithing','letter'][k],done?'':'unknown'):''
export function collectionPanel({p,pane,i,save,won}){
 let page='Tasks',at=i
 const button=(key,text,on=false)=>`<button class="edge" data-book="${key}" aria-pressed="${on}">${text}</button>`
 function draw(){
  const pages=catalog(p),rows=pages[page],n=book(p).award
  const worn=Number.isInteger(n)&&pages.Feats[n]?.done?n:-1
  const body=page==='Tasks'?bookHTML(p,at):page==='Notes'?notesHTML(p,i):page==='Prizes'?prizeHTML(p,pages):`<h3>${page} · ${rows.filter(r=>r.done).length} of ${rows.length}</h3>
   <div class="folios">${rows.map((r,k)=>`<article class="tile ${r.done?'ink':''}"><div class="lead">${picture(page,k,r.done)}<div><b>${r.name}</b><small>${r.done?'Complete · ':''}${r.detail}</small></div></div>${page==='Feats'?(r.done?button(k,worn===k?'Remove title and cover':'Wear title · '+covers[k]+' cover',worn===k):'<small>Title and '+covers[k]+' cover</small>'):''}</article>`).join('')}</div>`
  pane.innerHTML=`<section class="work codex cover${worn}">${banner(i,'Field notes',p.name+(worn>=0?' · '+pages.Feats[worn].name:''))}
   <div class="ribbon">${['Tasks','Notes','Prizes',...Object.keys(pages)].map(k=>button(k,k==='Tasks'?'Task books':k,page===k)).join('')}</div>${body}</section>`
  pane.scrollTop=0
 }
 function click(e){
  const k=e.target.closest('[data-land]')?.dataset.land;if(k){at=+k;draw();return}
  const key=e.target.closest('[data-book]')?.dataset.book
  if(!key)return
  if(/^\d+$/.test(key)){equipAward(p,book(p).award===+key?-1:+key);save()}
  else page=key
  draw()
 }
 const fresh=claim(p,catalog(p));if(fresh.length){page='Prizes';save();won?.(fresh)}
 draw();pane.addEventListener('click',click)
 return ()=>pane.removeEventListener('click',click)
}
