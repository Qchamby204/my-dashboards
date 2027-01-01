// Dyes the painted equipment pictures to match what the hero is actually wearing.
import {finery} from './models.js'
import {wrought,pictured} from './wrought.js'
import {troves} from './troves.js'
import {arsenal,shapes,kindOf} from './families.js'
import {sheet,repaint,redye,retone} from './dyes.js'
const size=168,done=new Map(),plated=new Set([0,1,8]),robed=new Set([4,5,6]),dyed=new Set(['items-plate','items-robe','items-leather']),art={},asked=new Set()
let waiting=[]
// The sheet an item is drawn on. It follows bodyFor() in figures.js, so the bag shows the armour
// the hero will wear. Sets with their own sculpt keep their own colours, the rest are dyed.
const sets={1:'wayfarer',2:'copperthorn',4:'astral',6:'wildroot',8:'firstlight'}
const tailored={3:['winterglass-plate','winterglass','winterglass-leather'],5:['sunlion','sunlion-robe','sunlion-leather'],7:['cinder','cinder-robe','cinder-leather']}
// Plain and uncommon pieces are the clothes each trade starts in. Its weapon is the ninth picture
// on the same sheet. Better ones have pictures of their own.
const recruits=['warrior','paladin','hunter','rogue','mage','warlock','priest','druid','shaman']
export function sheetFor(cls,tile,tier,rarity=3,suit=''){
 if(tile>7&&arsenal[suit])return 'arms-'+suit
 if(troves[suit]&&tile<8)return 'items-'+suit
 if(tile>7)return tier?'items':wrought(cls,rarity)?'arms-wrought':'items-recruit-'+recruits[cls]
 const cut=plated.has(cls)?0:robed.has(cls)?1:2,own=sets[tier]||tailored[tier]?.[cut]
 return own?'items-'+own:rarity<2?'items-recruit-'+recruits[cls]:['items-plate','items-robe','items-leather'][cut]
}
function dyeTile(name,tile,colours,rarity,dye,tier,cls){
 const c=document.createElement('canvas');c.width=c.height=size
 const ctx=c.getContext('2d',{willReadFrequently:true}),img=art[name],k=img.naturalWidth/4,own=name.startsWith('arms-'),cell=name==='arms-wrought'?pictured.indexOf(wrought(cls,rarity)):own?shapes.indexOf(kindOf(cls)):tile>7?8:tile
 if(name==='items')repaint(ctx,img,tile,0,colours,false,size)
 else if(dyed.has(name))redye(ctx,img,tile,name.slice(6),colours,size)
 else if(tile<8&&(dye||rarity===1&&name.startsWith('items-recruit')))retone(ctx,img,cell,colours,size,tier)
 else{ctx.imageSmoothingQuality='high';ctx.drawImage(img,cell%4*k,Math.floor(cell/4)*k,k,k,0,0,size,size)}
 return c.toDataURL('image/webp',.92)
}
const arms=[8,9,10,11,12,13,14,12,15],places=['head','shoulders','chest','hands','waist','legs','feet','back']
export const tileOf=(cls,slot)=>slot==='weapon'?arms[cls]:places.indexOf(slot)
// One finished icon for a message or a button. It paints itself in once the sheet has loaded.
export function picture(cls,item,rim){
 return '<span class="find r'+(item.rarity||0)+'"><i'+artMark(cls,item,tileOf(cls,item.slot))+'></i></span>'
}
// Marks an icon for dyeing. hydrate() paints it once it is on the page.
export const artMark=(cls,item,tile)=>' data-dye="'+[cls,tile,item.tier||0,item.rarity||0,Math.round((item.level||60)/12)*12,item.dye??'',item.suit||item.arm||''].join()+'"'
export function hydrate(root){
 if(typeof Image==='undefined')return
 let short=false
 root.querySelectorAll?.('i[data-dye]').forEach(e=>{
  const key=e.dataset.dye,[cls,tile,tier,rarity,level]=key.split(',').map(Number),dye=key.split(',')[5]||null,suit=key.split(',')[6];let url=done.get(key)
  if(!url){
   const name=sheetFor(cls,tile,tier,rarity,suit)
   if(!art[name]){
    short=true
    if(!asked.has(name)){asked.add(name);sheet(name+'.webp').then(img=>{art[name]=img;const now=waiting;waiting=[];for(const r of new Set(now))hydrate(r)})}
    return
   }
   url=dyeTile(name,tile,finery(cls,{tier,rarity,level,dye}),rarity,dye,tier,cls);if(done.size>160)done.clear();done.set(key,url)
  }
  e.style.background='url('+url+') center/100% 100%';delete e.dataset.dye
 })
 if(short)waiting.push(root)
}
