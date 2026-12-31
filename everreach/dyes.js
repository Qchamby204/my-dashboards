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
// Robes and leathers are drawn from the sculpts, so they are split the way regalia.js splits the
// body: gilding, crimson, cold light and the rest. Leather keeps its hide and dyes only the green.
export function redye(ctx,img,tile,hide,colours,size){
 const [metal,cloth,trim,glow]=colours.map(parts),k=img.naturalWidth/4
 ctx.imageSmoothingQuality='high';ctx.drawImage(img,tile%4*k,Math.floor(tile/4)*k,k,k,0,0,size,size)
 const im=ctx.getImageData(0,0,size,size),d=im.data,out=[0,0,0]
 for(let i=0;i<d.length;i+=4){
  const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,hi=Math.max(r,g,b),lo=Math.min(r,g,b),l=(hi+lo)/2,s=hi-lo,sat=s/(hi+.001)
  const h=s<.004?0:(hi===r?((g-b)/s+6)%6:hi===g?(b-r)/s+2:(r-g)/s+4)*60
  const gilt=near(h,42,10)*smooth(.5,.66,sat)*smooth(.34,.5,hi),light=near(h,188,20)*smooth(.16,.34,sat)*smooth(.55,.75,hi)
  const red=hide?0:near(h,342,24)*smooth(.35,.55,sat)*smooth(.12,.22,hi)*(1-gilt),main=(hide?near(h,122,32)*smooth(.14,.3,sat):1-gilt-red-light)*smooth(.05,.15,hide?hi:l)
  const sum=Math.max(1,gilt+light+red+main),stay=Math.max(0,1-gilt-light-red-main)
  out[0]=r*stay;out[1]=g*stay;out[2]=b*stay
  if(main>.01)ramp(metal,l,hide?.24:.34,.8,out,main/sum)
  if(gilt>.01)ramp(trim,l,.47,.82,out,gilt/sum)
  if(red>.01)ramp(cloth,l,.27,.5,out,red/sum)
  if(light>.01)ramp(glow,l,.6,.85,out,light/sum)
  for(let j=0;j<3;j++)d[i+j]=Math.max(0,Math.min(255,out[j]*255))
 }
 ctx.putImageData(im,0,0)
}
