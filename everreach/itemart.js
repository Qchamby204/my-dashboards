// Dyes the painted equipment pictures to match what the hero is actually wearing.
import {finery} from './models.js'
import {sheet,repaint} from './dyes.js'
const size=168,done=new Map()
let art=null,asked=false
const waiting=[]
function dyeTile(tile,colours){
 const c=document.createElement('canvas');c.width=c.height=size
 repaint(c.getContext('2d',{willReadFrequently:true}),art,tile,0,colours,false,size);return c.toDataURL('image/webp',.92)
}
const arms=[8,9,10,11,12,13,14,12,15],places=['head','shoulders','chest','hands','waist','legs','feet','back']
export const tileOf=(cls,slot)=>slot==='weapon'?arms[cls]:places.indexOf(slot)
// One finished icon for a message or a button. It paints itself in once the sheet has loaded.
export function picture(cls,item,rim){
 return '<span class="find r'+(item.rarity||0)+'"><i'+(item.slot==='weapon'&&item.rarity===4?' style="background-position:'+tileOf(cls,'weapon')%4*100/3+'% '+Math.floor(tileOf(cls,'weapon')/4)*100/3+'%"':artMark(cls,item,tileOf(cls,item.slot)))+'></i></span>'
}
// Marks an icon for dyeing. hydrate() paints it once it is on the page.
export const artMark=(cls,item,tile)=>' data-dye="'+[cls,tile,item.tier||0,item.rarity||0,Math.round((item.level||60)/12)*12].join()+'"'
export function hydrate(root){
 if(typeof Image==='undefined')return
 const go=()=>root.querySelectorAll?.('i[data-dye]').forEach(e=>{
  const key=e.dataset.dye;let url=done.get(key)
  if(!url){const [cls,tile,tier,rarity,level]=key.split(',').map(Number);url=dyeTile(tile,finery(cls,{tier,rarity,level}));if(done.size>160)done.clear();done.set(key,url)}
  e.style.background='url('+url+') center/100% 100%';delete e.dataset.dye
 })
 if(art)return go()
 waiting.push(go);if(!asked){asked=true;sheet('items.webp').then(img=>{art=img;for(const f of waiting.splice(0))f()})}
}
