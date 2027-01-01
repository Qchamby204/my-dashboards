// Dyes a painting to match a set of armour. Each picture is split by hue into steel, gilding,
// stones and shadow, and every part is repainted along its own ramp, so light, wear and
// brushwork survive the change of colour. Used by the item pictures and the weapons in hand.
const sheets={}
export const sheet=name=>sheets[name]??=new Promise(done=>{if(typeof Image==='undefined')return;const img=new Image();img.onload=()=>done(img);img.src=name})
// Set stones on the weapon sheet: x, y and radius for each picture in arms.webp.
const stones=[[[215,78,22]],[[190,80,24],[60,262,22]],[[120,118,20]],[[227,110,20]],[[152,148,18],[220,55,60],[185,25,30],[155,75,32]],[],[[160,88,14]],[],[[150,147,38]],[[149,234,26],[248,60,62]]]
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
// own keeps the painter's colours. With rows (a weapon sheet) alpha records what should glow.
export function repaint(ctx,img,tile,rows,colours,own,size){
 const [metal,cloth,trim,glow]=colours.map(parts),k=img.naturalWidth/4,inset=rows?0:3,fabric=!rows&&(tile===7||tile===6)
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,tile%4*k+inset,Math.floor(tile/4)*k+inset,k-inset*2,k-inset*2,0,0,size,size)
 const im=ctx.getImageData(0,0,size,size),d=im.data,out=[0,0,0]
 for(let i=0;i<d.length;i+=4){
  const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,hi=Math.max(r,g,b),lo=Math.min(r,g,b),l=(hi+lo)/2,s=hi-lo,sat=s/(hi+.001)
  const h=s<.004?0:(hi===r?((g-b)/s+6)%6:hi===g?(b-r)/s+2:(r-g)/s+4)*60
  const vivid=smooth(.32,.55,sat),back=near(h,222,24)*smooth(.30,.12,hi)*smooth(.35,.6,sat)
  const hide=near(h,14,12)*vivid*smooth(.62,.42,hi),gilt=near(h,38,17)*smooth(.28,.44,sat)*(1-hide)
  const blue=near(h,222,16)*vivid*(1-back),light=(near(h,190,14)+near(h,115,42))*vivid
  const plum=near(h,290,28)*smooth(.2,.4,sat)
  let w=[back*2.2,hide*1.5,gilt*1.4,blue*1.3,light*1.3,plum],sum=w.reduce((a,x)=>a+x,0),steel=Math.max(.02,1-sum);sum+=steel
  // On weapons only the set stones shine. Other blue is wrapping or enamel, and takes the cloth colour.
  const q=i>>2,field=fabric||rows&&!stones[tile].some(([x,y,r])=>(q%size-x*size/300)**2+((q/size|0)-y*size/300)**2<(r*size/300)**2)
  if(rows)d[i+3]=255-125*Math.min(1,((field?0:w[3])*(1-gilt)+w[4])/sum*smooth(.28,.6,l))
  if(own)continue
  out[0]=out[1]=out[2]=0
  ramp(metal,l,.46,.86,out,steel/sum)
  if(w[0]>.01)for(let j=0;j<3;j++)out[j]+=w[0]/sum*(l*(.42+glow[j]*1.15)*1.05)
  if(w[1]>.01)ramp(cloth,l,.30,.5,out,w[1]/sum)
  if(w[2]>.01)ramp(trim,l,.47,.82,out,w[2]/sum)
  if(w[3]>.01)ramp(field?cloth:glow,l,field?.36:.44,field?.5:.75,out,w[3]/sum)
  if(w[4]>.01)ramp(glow,l,.44,.88,out,w[4]/sum)
  if(w[5]>.01)ramp(cloth,l,.32,.6,out,w[5]/sum)
  for(let j=0;j<3;j++)d[i+j]=Math.max(0,Math.min(255,out[j]*255))
 }
 ctx.putImageData(im,0,0)
}
// Finer plate, robes and leathers are painted with ivory cloth. This follows dyed() in regalia.js, so
// the picture and the hero match: ivory takes the colour, gilding the trim, steel only a tint.
// Armour has ivory only on the legs and cloak, so its bright gilding is never taken for cloth.
// Leather stays leather, except the hood and cloak, which are soft enough to take the dye.
export function redye(ctx,img,tile,kind,colours,size){
 const plate=kind==='plate',hide=kind==='leather',soft=hide&&(tile===0||tile===7),woven=!plate&&!hide||soft||tile===5||tile===7||hide&&tile===4
 const [metal,cloth,trim]=colours.map(parts),weave=(plate?cloth:metal).map(x=>x**1.3),k=img.naturalWidth/4
 ctx.imageSmoothingQuality='high';ctx.drawImage(img,tile%4*k,Math.floor(tile/4)*k,k,k,0,0,size,size)
 const im=ctx.getImageData(0,0,size,size),d=im.data,out=[0,0,0]
 for(let i=0;i<d.length;i+=4){
  const p=[d[i]/255,d[i+1]/255,d[i+2]/255],[r,g,b]=p,hi=Math.max(r,g,b),lo=Math.min(r,g,b),l=(hi+lo)/2,s=hi-lo,sat=s/(hi+.001)
  const h=s<.004?0:(hi===r?((g-b)/s+6)%6:hi===g?(b-r)/s+2:(r-g)/s+4)*60
  // Ivory is warm and pale. Its folds are darker and browner, so they are let in by hue.
  const ivory=!woven?0:soft?near(h,28,14)*(1-smooth(.66,.76,hi)*smooth(.5,.62,sat)):near(h,38,14)*(1-smooth(.36,.5,sat))*smooth(.2,.34,hi),grey=(1-ivory)*(1-smooth(.3,.42,sat))*smooth(.14,.24,hi)*(plate?.45:0)
  const gilt=near(h,40,9)*smooth(.46,.6,sat)*smooth(.3,.5,hi)*(hide?0:.8)*(1-ivory),stay=1-ivory-grey-gilt
  for(let j=0;j<3;j++)out[j]=p[j]*stay
  if(grey>.01)ramp(metal,l,.44,.8,out,grey)
  if(gilt>.01)ramp(trim,l,.45,.7,out,gilt)
  if(ivory>.01)ramp(weave,l,soft?.4:.72,.35,out,ivory)
  for(let j=0;j<3;j++)d[i+j]=Math.max(0,Math.min(255,out[j]*255))
 }
 ctx.putImageData(im,0,0)
}
// Uncommon pieces are the starting clothes in new cloth. The same rule as `tone` in regalia.js.
export function retone(ctx,img,cell,colours,size,tier=0){
 const cloth=parts(colours[1]),k=img.naturalWidth/4
 ctx.imageSmoothingQuality='high';ctx.drawImage(img,cell%4*k,Math.floor(cell/4)*k,k,k,0,0,size,size)
 const im=ctx.getImageData(0,0,size,size),d=im.data,out=[0,0,0]
 for(let i=0;i<d.length;i+=4){
  const p=[d[i]/255,d[i+1]/255,d[i+2]/255],[r,g,b]=p,hi=Math.max(r,g,b),lo=Math.min(r,g,b),l=(hi+lo)/2,s=hi-lo
  if(s<.004)continue
  const h=(hi===r?((g-b)/s+6)%6:hi===g?(b-r)/s+2:(r-g)/s+4)*60,faint=tier===8?.1:.24,w=smooth(faint,faint+.22,s/(hi+.001))*smooth(17,25,h>34?(h-34)*(tier?.55:1):34-h)*.92
  if(w<.01)continue
  for(let j=0;j<3;j++)out[j]=p[j]*(1-w)
  ramp(cloth,l,tier===8?.62:.3,.55,out,w)
  for(let j=0;j<3;j++)d[i+j]=Math.max(0,Math.min(255,out[j]*255))
 }
 ctx.putImageData(im,0,0)
}
