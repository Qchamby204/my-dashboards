// The world and minimap use the same terrain sampler and collision boundaries.
import {stamp,hail} from './atlas.js'
import {road,height,allowed,zoneAt,centres} from './world.js'
let parchment
// What the small round map shows as a picture instead of a dot.
const signs={guide:'guide',cave:'cave',camp:'camp',scout:'scout',rescue:'rescue',vault:'vault',chest:'chest',wonder:'wonder',drain:'cave',herb:'herbs',find:'goal',tale:'goal',smith:'smith',seller:'trade',pedlar:'trade',wood:'wood',mine:'ore'}
const wash=['#608844','#ad6a2d','#97b7cc','#775799','#c29148','#337b52','#833d39','#529588']
function survey(){
 const m=parchment=document.createElement('canvas')
 m.width=1440;m.height=720
 const g=m.getContext('2d'),img=g.createImageData(1440,720),data=img.data
 const ink=wash.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)))
 for(let j=0,n=0;j<720;j++){
  const z=j*.5-180
  for(let i=0;i<1440;i++){
   const x=i*.5-360,d=road(x,z),y=height(x,z)
   const ocean=Math.abs(x)<14&&Math.abs(Math.abs(z)-90)>3.6||y<.25
   const col=ocean?[24,89,123]:d<2.1?[221,182,107]:d<2.65?[131,103,62]:!allowed(x,z)?[44,58,46]:ink[zoneAt(x,z)]
   const l=.88+Math.random()*.17+.07*Math.sin(x*1.7+z*.65)+.17*Math.min(1,Math.max(-1,height(x-1,z-1)-y))
   data[n++]=col[0]*l;data[n++]=col[1]*l;data[n++]=col[2]*l;data[n++]=255
  }
 }
 g.putImageData(img,0,0)
}
export const parchmentOf=()=>{if(!parchment)survey();return parchment}
// One land, three dots to the metre, with roofs where the town stands. Painted the first time its map is opened.
const fine=[]
export function detail(i){
 if(fine[i])return fine[i]
 const n=540,m=document.createElement('canvas');m.width=m.height=n
 const g=m.getContext('2d'),img=g.createImageData(n,n),data=img.data,[a,b]=centres[i],ink=[1,3,5].map(k=>parseInt(wash[i].slice(k,k+2),16)),last=new Float32Array(n)
 for(let j=0,o=0;j<n;j++){
  let west=0
  for(let k=0;k<n;k++){
   const x=a+k/3-90,z=b+j/3-90,y=height(x,z),d=road(x,z),wall=!allowed(x,z),near=Math.hypot(x-a,z-b)
   const ocean=Math.abs(x)<14&&Math.abs(Math.abs(z)-90)>3.6||y<.25
   const col=ocean?[24,89,123]:wall?near<33?[126,82,54]:[44,62,46]:d<2.1?[226,190,118]:d<2.65?[131,103,62]:near<15?[188,160,108]:ink
   const l=.94+((x*12.9898+z*78.233)%1+1)%1*.05+.06*Math.sin(x*.7+z*.3)+.2*Math.min(1,Math.max(-1,(k&&j?(west+last[k])/2:y)-y))
   west=last[k]=y
   data[o++]=col[0]*l;data[o++]=col[1]*l;data[o++]=col[2]*l;data[o++]=255
  }
 }
 g.putImageData(img,0,0);return fine[i]=m
}
export function compass(c,p,yaw,run,near,dest,focus,news){
 if(!parchment)survey()
 const s=run?3.95:2
 c.fillStyle=run?'#372a39':'#185775';c.fillRect(0,0,200,200)
 c.save();c.translate(100,100);c.rotate(-yaw)
 if(!run)c.drawImage(parchment,-720-p.x*2,-360-p.z*2)
 else if(run.crawl){
  const {rects,den}=run.crawl.map;c.fillStyle='#a08a72'
  for(const [a,b,d,e] of rects)c.fillRect((a-p.x)*s-3,(d-p.z)*s-3,(b-a)*s+6,(e-d)*s+6)
  c.beginPath();c.arc((den.x-p.x)*s,(den.z-p.z)*s,den.r*s+3,0,7);c.fill()
  c.fillStyle='#ffb84a';for(const b of run.crawl.braces)if(!b.broken){c.beginPath();c.arc((b.x-p.x)*s,(b.z-p.z)*s,5,0,7);c.fill()}
 }else{
  c.strokeStyle='#bd914f';c.lineWidth=2
  for(const r of [15,62,68]){c.beginPath();c.arc(-p.x*s,-p.z*s,r,0,7);c.stroke()}
 }
 let shade=c.createRadialGradient(0,0,30,0,0,99);shade.addColorStop(0,'#0e161700');shade.addColorStop(1,'#020e1da1')
 c.fillStyle=shade;c.fillRect(-101,-101,202,202)
 for(let a=0;a<32;a++){
  c.strokeStyle=a%8?'#efd5958c':'#fff7cb';c.lineWidth=a%8?1.5:3
  c.beginPath();c.moveTo(0,96);c.lineTo(0,a%8?91:84);c.stroke();c.rotate(Math.PI/16)
 }
 c.lineWidth=2
 for(const e of near){
  if(e.wait||e.dead)continue
  const x=(e.x-p.x)*s,y=(e.z-p.z)*s
  if(x*x+y*y>8464)continue
  const kind=e.boss?'boss':e.rare?'rare':e.enemy||e.ally?'':signs[e.poi]||signs[e.folk]||(e.skill&&!e.spent?signs[e.skill]:'')
  if(kind){c.save();c.translate(x,y);c.rotate(yaw);stamp(c,kind,0,0,e.boss||!['supply','shoal'].includes(e.poi)?21:15,{on:e===focus,plain:['supply','shoal'].includes(e.poi)});if(news?.has(e))hail(c,9,-9,25);c.restore();continue}
  if(e.poi==='supply'||e.poi==='shoal'||e.prop)continue
  c.fillStyle=e.enemy?'#ff6a55':e.folk?'#d9f2e4':e.poi?'#ffde62':'#6adfff'
  c.strokeStyle=e===focus?'#fff':'#19252d'
  c.beginPath();c.arc(x,y,e===focus?6:e.folk?3:4,0,7)
  c.fill();c.stroke()
  if(news?.has(e)){c.save();c.translate(x,y);c.rotate(yaw);hail(c,0,0,30);c.restore()}
 }
 if(dest){
  const f=Math.min(s,76/Math.max(.1,Math.hypot(p.x-dest.x,p.z-dest.z))),x=(dest.x-p.x)*f,z=(dest.z-p.z)*f
  c.strokeStyle='#fff5a3';c.lineWidth=4;c.beginPath();c.arc(x,z,11,0,7);c.stroke()
 }
 c.translate(0,-79);c.rotate(yaw)
 c.fillStyle='#fff1c7';c.strokeStyle='#0d1825';c.lineWidth=5;c.textAlign='center';c.font='bold 22px Cinzel'
 c.strokeText('N',0,7);c.fillText('N',0,7);c.restore()
 c.fillStyle='#fcffef';c.strokeStyle='#132434';c.lineWidth=3
 c.beginPath();c.moveTo(100,84);c.lineTo(111,111);c.lineTo(100,107);c.lineTo(89,111);c.closePath();c.stroke();c.fill()
}
