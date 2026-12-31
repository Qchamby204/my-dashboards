// Dyes the painted equipment pictures to match what the hero is actually wearing.
// Each painting is split by hue into steel, gilding, stones and shadow, and every part is
// repainted along its own ramp, so light, wear and brushwork survive the change of colour.
import {finery} from './models.js'
const size=168,sheets={},done=new Map(),waiting=[]
function sheet(name){
 if(sheets[name])return sheets[name]
 const s=sheets[name]={ready:false,img:new Image()}
 s.img.onload=()=>{s.ready=true;for(const f of waiting.splice(0))f()}
 s.img.src=name;return s
}
const parts=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const near=(h,mid,wide,soft=12)=>{const d=Math.abs((h-mid+540)%360-180);return 1-smooth(wide,wide+soft,d)}
// Dark plum in the creases, the dye itself in the middle, then a warm or bright edge.
function ramp(c,l,mid,shine,out,w){
 const t=l/mid
 for(let i=0;i<3;i++){
  const deep=c[i]*[.20,.14,.24][i],top=c[i]+(1-c[i])*shine
  out[i]+=w*(t<1?deep+(c[i]-deep)*t:c[i]+(top-c[i])*Math.min(1,(t-1)*mid/(1-mid)*1.25))
 }
}
function dyeTile(img,tile,[metal,cloth,trim,glow]){
 const c=document.createElement('canvas');c.width=c.height=size
 const ctx=c.getContext('2d',{willReadFrequently:true}),k=img.naturalWidth/4
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,tile%4*k+3,Math.floor(tile/4)*k+3,k-6,k-6,0,0,size,size)
 const im=ctx.getImageData(0,0,size,size),d=im.data,out=[0,0,0]
 for(let i=0;i<d.length;i+=4){
  const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,hi=Math.max(r,g,b),lo=Math.min(r,g,b),l=(hi+lo)/2,s=hi-lo,sat=s/(hi+.001)
  const h=s<.004?0:(hi===r?((g-b)/s+6)%6:hi===g?(b-r)/s+2:(r-g)/s+4)*60
  const vivid=smooth(.32,.55,sat),back=near(h,222,24)*smooth(.30,.12,hi)*smooth(.35,.6,sat)
  const hide=near(h,14,12)*vivid*smooth(.62,.42,hi),gilt=near(h,38,17)*smooth(.28,.44,sat)*(1-hide)
  const blue=near(h,222,16)*vivid*(1-back),light=(near(h,190,14)+near(h,115,42))*vivid
  const plum=near(h,290,28)*smooth(.2,.4,sat)
  let w=[back*2.2,hide*1.5,gilt*1.4,blue*1.3,light*1.3,plum],sum=w.reduce((a,x)=>a+x,0),steel=Math.max(.02,1-sum);sum+=steel
  out[0]=out[1]=out[2]=0
  ramp(metal,l,.46,.86,out,steel/sum)
  if(w[0]>.01)for(let j=0;j<3;j++)out[j]+=w[0]/sum*(l*(.42+glow[j]*1.15)*1.05)
  if(w[1]>.01)ramp(cloth,l,.30,.5,out,w[1]/sum)
  if(w[2]>.01)ramp(trim,l,.47,.82,out,w[2]/sum)
  if(w[3]>.01)ramp(tile===7||tile===6?cloth:glow,l,tile===7||tile===6?.36:.44,.75,out,w[3]/sum)
  if(w[4]>.01)ramp(glow,l,.44,.88,out,w[4]/sum)
  if(w[5]>.01)ramp(cloth,l,.32,.6,out,w[5]/sum)
  for(let j=0;j<3;j++)d[i+j]=Math.max(0,Math.min(255,out[j]*255))
 }
 ctx.putImageData(im,0,0);return c.toDataURL('image/webp',.92)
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
 const s=sheet('items.webp'),go=()=>root.querySelectorAll?.('i[data-dye]').forEach(e=>{
  const key=e.dataset.dye;let url=done.get(key)
  if(!url){const [cls,tile,tier,rarity,level]=key.split(',').map(Number);url=dyeTile(s.img,tile,finery(cls,{tier,rarity,level}).map(parts));if(done.size>160)done.clear();done.set(key,url)}
  e.style.background='url('+url+') center/100% 100%';delete e.dataset.dye
 })
 s.ready?go():waiting.push(go)
}
