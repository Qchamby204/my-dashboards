// The capes for level 99: one for each skill and one for all ten. A cape is worn over whatever lies on
// the hero's back and hides it. Cloth, trim and emblem are painted here, so nothing is downloaded.
import * as T from './three.js'
import {skills,ids} from './skills.js'
const {sin,cos,PI,abs,min,max}=Math

// Emblems on a 24 unit grid, drawn as outlines. Also the icons of the skills page.
export const emblem={
 fish:'M2.5 12C6 6.500 12 5.500 16.500 10L21.500 6.500Q20 12 21.500 17.500L16.500 14C12 18.500 6 17.500 2.500 12ZM7 10.800h.01M11 8Q13 12 11 16',
 wood:'M5 21.500L16 2.500M14.500 5C17 5.500 19 4.500 20.500 2.500C23 6.500 22.500 11 19.500 14.500C18.500 11.500 15.500 10 11.800 9.700',
 mine:'M5 21.500L15 8.500M3.500 9.500C8 3.500 15.500 2 21.500 5.500C15.500 5.500 12 7.500 9.500 11M21.500 5.500C22.500 9 22 13 20 16.500C19.500 12 18 9.500 15 8',
 herb:'M12 22V10M12 14C7 14.500 4 11.500 3.500 6.500C8.500 6.500 11.500 9 12 14ZM12 11C12 6 15 3 20.500 2.500C20.500 8 17.500 11 12 11ZM12 19C15 19 17.500 17.500 18.500 14.500C15 14 12.500 16 12 19Z',
 hunt:'M12 21.500C7.500 21.500 6 18 8 15.500C9.500 13.500 10.500 12.500 12 12.500C13.500 12.500 14.500 13.500 16 15.500C18 18 16.500 21.500 12 21.500ZM5 9.500q-2 2 0 4.500q2.500-1 0-4.500M19 9.500q2 2 0 4.500q-2.500-1 0-4.500M9 3q-2.500 2.500-.5 6q3-2 .5-6M15 3q2.500 2.500.5 6q-3-2-.5-6',
 smith:'M3 9H15V7.500H21.500C21 11 18 12.500 15.500 13V15.500L18.500 19.500H6.500L9.500 15.500V13C6.500 13 4 12 3 9ZM8 5L10 2M12 5V1.500M16 5L14.500 2.500',
 carve:'M6 2.500C16 5 20 12 18 21.500M6 2.500L18 21.500M3 15.500L15 8.500M15 8.500L11.500 8M15 8.500L13.500 11.500M3 15.500L3.500 18.500M3 15.500L5.800 16.500',
 sew:'M4 20.500L18.500 4.500C20.500 2.500 22.500 4.500 20.500 6.500L4 20.500ZM17.500 7.500C10 3 4 7 7.500 11C11 15 18 12 19.500 16.500C20.500 20 15 22 11.500 19.500',
 cook:'M3 11.500H21C21 17 18 20.500 15 21H9C6 20.500 3 17 3 11.500ZM8 8.500q-2-2 0-4q1.500-1.500 0-3M12 8.500q-2-2 0-4q1.500-1.500 0-3M16 8.500q-2-2 0-4q1.500-1.500 0-3',
 brew:'M9.500 2.500H14.500M10.500 2.500V8.500L4.500 18C3.500 20 4.500 21.500 6.500 21.500H17.500C19.500 21.500 20.500 20 19.500 18L13.500 8.500V2.500M7 15H17M10 18h.01M13.500 17.500h.01',
 all:'M12 1.500L14.500 8L21.500 8.500L16 13L18 20L12 16L6 20L8 13L2.500 8.500L9.500 8ZM12 9.500L13.500 12L12 14.500L10.500 12Z'
}
export const icon=(k,size=24)=>'<svg class="mark" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" aria-hidden="true"><path d="'+emblem[k]+'" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const all={tint:'#ffe2a0',deep:'#1c1838'}
const hues=k=>k==='all'?all:skills[k]

// What grows, swims or burns along the hem of each cape.
const motif={
 fish:(g,x,y,s)=>{g.moveTo(x-s,y);g.quadraticCurveTo(x-s*.5,y-s*.7,x,y);g.quadraticCurveTo(x+s*.5,y+s*.7,x+s,y)},
 wood:(g,x,y,s)=>{g.moveTo(x,y+s);g.lineTo(x,y-s);g.moveTo(x-s*.6,y);g.lineTo(x,y-s*.7);g.lineTo(x+s*.6,y);g.moveTo(x-s*.6,y+s*.6);g.lineTo(x,y-s*.1);g.lineTo(x+s*.6,y+s*.6)},
 mine:(g,x,y,s)=>{g.moveTo(x,y-s);g.lineTo(x+s*.6,y);g.lineTo(x,y+s);g.lineTo(x-s*.6,y);g.closePath();g.moveTo(x-s*.6,y);g.lineTo(x+s*.6,y)},
 herb:(g,x,y,s)=>{g.moveTo(x,y+s);g.quadraticCurveTo(x-s,y,x,y-s);g.quadraticCurveTo(x+s,y,x,y+s);g.lineTo(x,y-s*.5)},
 hunt:(g,x,y,s)=>{for(const k of [-.5,0,.5]){g.moveTo(x+k*s+s*.2,y-s);g.quadraticCurveTo(x+k*s,y,x+k*s-s*.25,y+s)}},
 smith:(g,x,y,s)=>{g.moveTo(x,y-s);g.quadraticCurveTo(x+s*.9,y+s*.1,x,y+s);g.quadraticCurveTo(x-s*.9,y+s*.1,x,y-s);g.moveTo(x,y);g.lineTo(x,y+s*.8)},
 carve:(g,x,y,s)=>{g.moveTo(x-s,y+s*.5);g.lineTo(x,y-s*.5);g.lineTo(x+s,y+s*.5);g.moveTo(x-s,y+s);g.lineTo(x,y);g.lineTo(x+s,y+s)},
 sew:(g,x,y,s)=>{g.moveTo(x-s*.7,y-s*.7);g.lineTo(x+s*.7,y+s*.7);g.moveTo(x+s*.7,y-s*.7);g.lineTo(x-s*.7,y+s*.7)},
 cook:(g,x,y,s)=>{g.moveTo(x,y+s);g.bezierCurveTo(x-s*1.2,y,x+s*.9,y,x,y-s)},
 brew:(g,x,y,s)=>{g.moveTo(x+s*.5,y);g.arc(x,y,s*.5,0,PI*2);g.moveTo(x+s*.75,y-s*.8);g.arc(x+s*.5,y-s*.8,s*.25,0,PI*2)},
 all:(g,x,y,s)=>{for(let i=0;i<4;i++){const a=i*PI/4;g.moveTo(x-sin(a)*s,y-cos(a)*s);g.lineTo(x+sin(a)*s,y+cos(a)*s)}}
}
const W=512,H=768,gold='#f2c35c'
// style: 'night' is dark cloth lit from within, 'guild' is full colour with a broad border,
// 'wild' is dark cloth that turns into its element towards a torn hem.
export const styles=['night','guild','wild']
const sheets=new Map()
function sheet(k,trim,style){
 const key=k+trim+style;if(sheets.has(key))return sheets.get(key)
 const {tint,deep}=hues(k),pair=[0,1].map(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c}),[g,l]=pair.map(c=>c.getContext('2d'))
 const edge=trim?gold:style==='guild'?'#f4ead2':tint,path=new Path2D(emblem[k])
 const back=g.createLinearGradient(0,0,0,H)
 if(style==='guild'){back.addColorStop(0,deep);back.addColorStop(.3,tint);back.addColorStop(1,tint)}
 else{back.addColorStop(0,'#0c0d14');back.addColorStop(.5,'#151722');back.addColorStop(1,style==='wild'?deep:'#10121b')}
 g.fillStyle=back;g.fillRect(0,0,W,H);l.fillStyle='#000';l.fillRect(0,0,W,H)
 if(style==='guild'){g.fillStyle=deep;g.globalAlpha=.34;g.fillRect(0,0,W,H);g.globalAlpha=1}
 // The weave, and the long folds of heavy cloth.
 for(let i=0;i<900;i++){g.fillStyle=i%2?'#ffffff08':'#00000014';g.fillRect(Math.random()*W,Math.random()*H,1+Math.random()*2,14+Math.random()*70)}
 for(let i=0;i<9;i++){const x=(i+.5)*W/9,f=g.createLinearGradient(x-28,0,x+28,0);f.addColorStop(0,'#00000000');f.addColorStop(.45,'#00000055');f.addColorStop(.62,'#ffffff12');f.addColorStop(1,'#00000000');g.fillStyle=f;g.fillRect(x-28,0,56,H)}
 const ink=(c,draw,colour,width,blur=0,alpha=1)=>{c.save();c.globalAlpha=alpha;c.strokeStyle=c.fillStyle=colour;c.lineWidth=width;c.lineCap=c.lineJoin='round';if(blur){c.shadowColor=colour;c.shadowBlur=blur}draw(c);c.restore()}
 const border=(c,inset)=>{c.beginPath();c.moveTo(inset,0);c.lineTo(inset,H-inset*1.1);c.lineTo(W-inset,H-inset*1.1);c.lineTo(W-inset,0);c.stroke()}
 const row=(c,y,s,n,alpha=1)=>{for(let i=0;i<n;i++){c.globalAlpha=alpha;c.beginPath();motif[k](c,(i+.5)*W/n,y,s);c.stroke()}}
 // The same sign, woven dark on dark across the whole cloth.
 const damask=c=>{for(let j=0;j<13;j++)ink(c,q=>row(q,40+j*54,13,7+(j%2),.1),tint,2)}
 if(style==='wild'){
  // The element climbs from the hem and thins out as it rises.
  for(let r=0;r<9;r++){const y=H-40-r*44,a=(1-r/9)**1.5;for(const c of [g,l])ink(c,q=>row(q,y,19-r*1.3,9+(r%2),a),tint,3.2-r*.2,12)}
  const rise=c=>{const f=c.createLinearGradient(0,H,0,H*.45);f.addColorStop(0,tint);f.addColorStop(.14,tint+'66');f.addColorStop(.45,tint+'22');f.addColorStop(1,tint+'00');c.globalAlpha=c===l?.34:.6;c.fillStyle=f;c.fillRect(0,0,W,H);c.globalAlpha=1};rise(g);rise(l)
 }else{
  ink(g,c=>border(c,20),style==='guild'?deep:'#05060a',36);ink(g,c=>border(c,20),edge,style==='guild'?20:5,style==='guild'?0:6);ink(g,c=>border(c,54),edge,2,0,.7)
  ink(g,c=>row(c,H-88,15,9),edge,3,style==='guild'?0:8,.95)
  if(style==='night'){ink(l,c=>border(c,20),trim?gold:tint,4,14,.7);ink(l,c=>row(c,H-88,15,9),trim?gold:tint,3,12,.7);damask(g)}
 }
 const big=c=>{c.translate(W/2,H*.4);const s=style==='guild'?14:11.500;c.scale(s,s*.82);c.translate(-12,-12)}
 // A dial of two rings with eight long points, as on the compass of the map.
 const frame=c=>{
  c.translate(W/2,H*.4);c.scale(1,.82)
  for(const r of [158,172]){c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke()}
  for(let i=0;i<48;i++){const a=i*PI/24;c.beginPath();c.moveTo(sin(a)*158,cos(a)*158);c.lineTo(sin(a)*(i%2?164:172),cos(a)*(i%2?164:172));c.stroke()}
  for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?206:i===4?270:236,w=.07;c.beginPath();c.moveTo(sin(a-w)*174,-cos(a-w)*174);c.lineTo(sin(a)*r,-cos(a)*r);c.lineTo(sin(a+w)*174,-cos(a+w)*174);i%2?c.stroke():c.fill()}
 }
 const halo=(c,a)=>{const f=c.createRadialGradient(W/2,H*.4,10,W/2,H*.4,190);f.addColorStop(0,tint+'66');f.addColorStop(1,tint+'00');c.globalAlpha=a;c.fillStyle=f;c.fillRect(0,0,W,H);c.globalAlpha=1}
 if(style==='guild'){ink(g,c=>{big(c);c.fill(path);c.stroke(path)},deep,3.4,0);ink(g,c=>{big(c);c.stroke(path)},'#fff6e0',1.700)}
 else{
  halo(g,.55);halo(l,.45)
  for(const c of [g,l]){ink(c,frame,trim?gold:tint,2.6,12,.9);ink(c,q=>{big(q);q.globalAlpha=.2;q.fill(path);q.globalAlpha=1;q.stroke(path)},tint,1.25,22);ink(c,q=>{big(q);q.stroke(path)},'#ffffff',.38,6,.8)}
 }
 const [map,lit]=pair.map(c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})
 const s={map,lit};sheets.set(key,s);return s
}
// The cloth: over the shoulders at the top, full at the hem. `torn` cuts the hem into tails.
const cloths=new Map(),clock={value:0}
export const capeClock=t=>{clock.value=t%628.3185}
function cloth(torn){
 if(cloths.has(torn))return cloths.get(torn)
 const nx=22,ny=20,at=[],uv=[],ix=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny,s=u*2-1,wide=.225+.2*Math.pow(v,.75),tail=torn?.11*abs(sin(u*PI*4.5))+.05*sin(u*23):.045*s*s
  const long=1.2-tail*v**(torn?7:2),fold=.022*v*sin(s*PI*4.2)
  at.push(s*wide*(1+.05*(1-v)),-v*long+.055*(1-v)**6*(1-s*s),-.02-.15*v-.03*(1-s*s)+fold+.17*(1-v)**2.5*s*s*s*s+.05*s*s*v);uv.push(u,1-v)
 }
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;ix.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();g.userData.shared=true;g.dispose=()=>{}
 cloths.set(torn,g);return g
}
const coats=new Map()
function coat(k,trim,style){
 const key=k+trim+style;if(coats.has(key))return coats.get(key)
 const {map,lit}=sheet(k,trim,style),m=new T.MeshStandardMaterial({map,emissiveMap:lit,emissive:'#ffffff',emissiveIntensity:style==='guild'?.3:1.25,roughness:.82,metalness:0,side:T.DoubleSide})
 if(style==='guild'){m.emissiveMap=map;m.emissiveIntensity=.16}
 m.userData={shared:true};m.dispose=()=>{}
 m.onBeforeCompile=s=>{
  s.uniforms.air=clock
  s.vertexShader='uniform float air;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n {float v=1.-uv.y;transformed.z+=v*v*(.035*sin(air*1.9+uv.x*5.)+.02*sin(air*3.1-v*6.));transformed.x+=v*v*.018*sin(air*1.3+v*4.);}')
  s.fragmentShader='uniform float air;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   ${style==='guild'?'':'totalEmissiveRadiance*=.8+.28*sin(air*1.7+vMapUv.y*9.);'}
   // The lining is plain and dark.
   if(!gl_FrontFacing){diffuseColor.rgb=vec3(.035,.032,.045);totalEmissiveRadiance*=.0;}`)
 }
 m.customProgramCacheKey=()=>'skillcape'+(style==='guild');coats.set(key,m);return m
}
let fashion='wild'
export const setFashion=s=>{fashion=styles.includes(s)?s:'wild'}
// Hangs the cape on a hero. `q` is {id, trim} from wornCape().
export function wearCape(model,q){
 const f=model.userData.rig;if(!f?.cape||!q||typeof document==='undefined'||!hues(q.id))return
 const style=q.style||fashion,hang=new T.Group(),m=new T.Mesh(cloth(style==='wild'),coat(q.id,!!q.trim,style));m.castShadow=true;hang.name='relic';m.name='relic'
 const metal=new T.MeshStandardMaterial({color:q.trim?gold:'#aab4c4',metalness:.75,roughness:.3}),stone=new T.MeshStandardMaterial({color:hues(q.id).tint,emissive:hues(q.id).tint,emissiveIntensity:.9,roughness:.2})
 for(const s of [-1,1]){const a=new T.Mesh(new T.CylinderGeometry(.055,.065,.03,8),metal),b=new T.Mesh(new T.OctahedronGeometry(.034),stone);a.rotation.x=PI/2-.5;a.position.set(s*.2,.0,.1);b.position.set(s*.2,.008,.122);for(const o of [a,b]){o.name='relic';hang.add(o)}}
 hang.add(m);f.cape.add(hang);f.skillcape=hang
}
