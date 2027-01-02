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
 ember:'M12 2C15 7 19 9.500 18.500 15C18 19.500 15 22 12 22C9 22 6 19.500 5.500 15C5.200 11.500 8 10 8.500 6.500C10.500 8 11 9.500 11 11C12.500 9 13 5.500 12 2Z',
 ash:'M12 3a9 9 0 1 0 .01 0ZM12 7a5 5 0 1 0 .01 0ZM12 .8v2M12 21.200v2M.8 12h2M21.200 12h2',
 arena:'M6 2.500L18 19M18 2.500L6 19M3.500 15.500L9 20.500M20.500 15.500L15 20.500M12 2.500L13.200 5.500L12 8L10.800 5.500ZM5 21.500h3M16 21.500h3',
 chase:'M12 21.500C12 17 11 14.500 8.500 12.500M12 21.500C12 17 13 14.500 15.500 12.500M8.500 12.500C4 11.500 2 8 2.500 2.500M15.500 12.500C20 11.500 22 8 21.500 2.500M4 8.500L7.500 7M20 8.500L16.500 7M6 11.500L9.500 9.500M18 11.500L14.500 9.500M12 12v.01',
 atlas:'M12 2a10 10 0 1 0 .01 0ZM12 2C7.500 6 7.500 18 12 22M12 2C16.500 6 16.500 18 12 22M2 12H22M4 7H20M4 17H20',
 land0:'M3 17H21M6 17a6 6 0 0 1 12 0M12 7V3M5 10L2.500 7.500M19 10L21.500 7.500M6 21H18',
 land1:'M12 2L17.500 9.500H14.500L19 16H5L9.500 9.500H6.500ZM12 16V22M8.500 22H15.500',
 land2:'M12 2V22M3.300 7L20.700 17M20.700 7L3.300 17M9.500 3.500L12 6L14.500 3.500M9.500 20.500L12 18L14.500 20.500M3.500 10.500L6.800 9L6.500 5.500M20.500 13.500L17.200 15L17.500 18.500M20.500 10.500L17.200 9L17.500 5.500M3.500 13.500L6.800 15L6.500 18.500',
 land3:'M15 2L16.500 7.500L22 9L16.500 10.500L15 16L13.500 10.500L8 9L13.500 7.500ZM11.500 12.500L2.500 21.500M9 11L3.500 16.500M13 15L8.500 19.500',
 land4:'M12 5.500a6.500 6.500 0 1 0 .01 0ZM12 1.500V4M12 20V22.500M1.500 12H4M20 12H22.500M4.600 4.600L6.500 6.500M19.400 4.600L17.500 6.500M4.600 19.400L6.500 17.500M19.400 19.400L17.500 17.500M9.500 10.500v.01M14.500 10.500v.01M12 12L10.800 14H13.200ZM9.500 15.500Q12 17.500 14.500 15.500',
 land5:'M12 22C12 15 11.500 9 12 2.500M12 2.500C6 5 3.500 10 5 17C8.500 17 11 15 12 12M12 2.500C18 5 20.500 10 19 17C15.500 17 13 15 12 12M8 9.500L6 9M16 9.500L18 9M8 14L6.500 14.500M16 14L17.500 14.500',
 land6:'M2.500 21.500L9 8.500L11 11L13 8.500L21.500 21.500ZM12 6C10.500 4.500 12.500 3.500 12 1.500C14.500 3 14 5 13 6.500M10 15L12 13L12.500 16.500L15 15.500L14 21.500H9L10.500 18Z',
 land7:'M9 22V9.500L12 5L15 9.500V22M6.500 22H17.500M12 5V2M12 12v4M5.500 9L2.500 7.500M18.500 9L21.500 7.500M6.500 5L4.500 2.500M17.500 5L19.500 2.500',
 all:'M12 1.500L14.500 8L21.500 8.500L16 13L18 20L12 16L6 20L8 13L2.500 8.500L9.500 8ZM12 9.500L13.500 12L12 14.500L10.500 12Z'
}
export const icon=(k,size=24)=>'<svg class="mark" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" aria-hidden="true"><path d="'+emblem[k]+'" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const all={tint:'#ffe2a0',deep:'#1c1838'}
const nights={ember:{tint:'#ff8a34',deep:'#3a1208',hot:'#ffd27a'},ash:{tint:'#dfe8ff',deep:'#0b0c12',hot:'#ffffff'}}
const arena={tint:'#ffb04a',deep:'#3a0d10'}
const more={chase:{tint:'#9fe07a',deep:'#0e2415'},atlas:{tint:'#8fd0ff',deep:'#0d1c38'},
 land0:{tint:'#ffd25e',deep:'#3a2408'},land1:{tint:'#ff9a58',deep:'#361408'},land2:{tint:'#9fe8ff',deep:'#0a2638'},land3:{tint:'#c79bff',deep:'#1e0f3a'},land4:{tint:'#ffb938',deep:'#3a2006'},land5:{tint:'#7fe08a',deep:'#0a2a16'},land6:{tint:'#ff6a3a',deep:'#380c06'},land7:{tint:'#ffe9c2',deep:'#2c2440'}}
const hues=k=>more[k]||(k==='all'?all:k==='arena'?arena:nights[k]||skills[k])
export const toneOf=k=>hues(k)?.tint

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
 arena:(g,x,y,s)=>{g.moveTo(x,y+s);g.lineTo(x-s*.25,y-s*.6);g.lineTo(x,y-s);g.lineTo(x+s*.25,y-s*.6);g.closePath();g.moveTo(x-s*.55,y+s*.45);g.lineTo(x+s*.55,y+s*.45)},
 all:(g,x,y,s)=>{for(let i=0;i<4;i++){const a=i*PI/4;g.moveTo(x-sin(a)*s,y-cos(a)*s);g.lineTo(x+sin(a)*s,y+cos(a)*s)}}
}
// Lands borrow the nearest of these, and have a flake and a falling star of their own.
motif.land2=(g,x,y,s)=>{for(let i=0;i<3;i++){const a=i*PI/3;g.moveTo(x-sin(a)*s,y-cos(a)*s);g.lineTo(x+sin(a)*s,y+cos(a)*s)}g.moveTo(x-s*.3,y-s);g.lineTo(x,y-s*.65);g.lineTo(x+s*.3,y-s)}
motif.land3=(g,x,y,s)=>{g.moveTo(x-s,y+s);g.lineTo(x+s*.3,y-s*.3);g.moveTo(x+s*.3,y-s);g.lineTo(x+s*.3,y+s*.4);g.moveTo(x-s*.4,y-s*.3);g.lineTo(x+s,y-s*.3)}
for(const [k,q] of [['chase','hunt'],['atlas','all'],['land0','all'],['land1','wood'],['land4','cook'],['land5','herb'],['land6','cook'],['land7','mine']])motif[k]=motif[q]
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
// A land's cape starts dull and burns brighter with every page of its book.
function coat(k,trim,style,tier=0){
 const key=k+trim+style+tier;if(coats.has(key))return coats.get(key)
 const {map,lit}=sheet(k,trim,style),m=new T.MeshStandardMaterial({map,emissiveMap:lit,emissive:'#ffffff',emissiveIntensity:style==='guild'?.3:tier?[.3,.75,1.15,1.6][tier-1]:1.25,roughness:.82,metalness:0,side:T.DoubleSide})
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
// --- The cloaks of the Long Night. Fire eats the hem and the cloth never runs out. ---
// Quinton picked "C: Dragonscale": black scales with fire showing between them.
function nightSheet(k){
 const key='night'+k;if(sheets.has(key))return sheets.get(key)
 const {tint,hot}=nights[k],white=k==='ash',pair=[0,1].map(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c}),[g,l]=pair.map(c=>c.getContext('2d'));let seed=white?41:17
 const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 const back=g.createLinearGradient(0,0,0,H);back.addColorStop(0,'#0b0b11');back.addColorStop(.55,'#100d12');back.addColorStop(1,white?'#07070b':'#1c0c0a');g.fillStyle=back;g.fillRect(0,0,W,H);l.fillStyle='#000';l.fillRect(0,0,W,H)
 for(let i=0;i<900;i++){g.fillStyle=i%2?'#ffffff07':'#00000018';g.fillRect(rnd()*W,rnd()*H,1+rnd()*2,14+rnd()*70)}
 for(let i=0;i<9;i++){const x=(i+.5)*W/9,f=g.createLinearGradient(x-28,0,x+28,0);f.addColorStop(0,'#00000000');f.addColorStop(.45,'#00000066');f.addColorStop(.62,white?'#cfd8ff18':'#ff9a5014');f.addColorStop(1,'#00000000');g.fillStyle=f;g.fillRect(x-28,0,56,H)}
 const line=(c,draw,colour,width,blur=0,alpha=1)=>{c.save();c.globalAlpha=alpha;c.strokeStyle=c.fillStyle=colour;c.lineWidth=width;c.lineCap=c.lineJoin='round';if(blur){c.shadowColor=colour;c.shadowBlur=blur}c.beginPath();draw(c);c.stroke();c.restore()}
 const lit=(draw,w,a=1)=>{line(l,draw,tint,w*2.6,18,.45*a);line(l,draw,tint,w*1.3,8,.9*a);line(l,draw,hot,w*.55,3,a);line(g,draw,white?'#9aa6c8':'#c8501c',w*1.6,5,.8*a)}
  // Rows of scales, laid from the hem up, with fire showing between them.
  for(let r=0;r<17;r++){const y=H+22-r*47,n=7,q=max(.06,(1-r/16)**1.35);for(let i=-1;i<=n;i++){const x=(i+.5+(r%2)*.5)*W/n,w=W/n*.56,h=92,path=c=>{c.moveTo(x-w,y-h);c.quadraticCurveTo(x-w*1.05,y-h*.3,x,y+6);c.quadraticCurveTo(x+w*1.05,y-h*.3,x+w,y-h)};
    for(const c of [g,l]){c.save();c.beginPath();path(c);c.closePath();const f=c.createLinearGradient(0,y-h,0,y+6);if(c===g){f.addColorStop(0,'#06060a');f.addColorStop(.7,white?'#171a24':'#1b1214');f.addColorStop(1,white?'#333a4c':'#4a1a0c')}else{f.addColorStop(0,'#000');f.addColorStop(.72,'#000');f.addColorStop(1,tint+Math.round(q*150).toString(16).padStart(2,'0'))}c.fillStyle=c===l?'#000':f;c.fill();if(c===l){c.fillStyle=f;c.fill()}c.restore()}
    lit(path,2.1,q);line(g,c=>{c.moveTo(x,y-h);c.lineTo(x,y)},'#00000066',2);for(const s of [-1,1])for(let j=1;j<5;j++)line(g,c=>{c.moveTo(x,y-h+j*19);c.lineTo(x+s*w*.62,y-h+j*19-13)},'#ffffff0c',1.4)}}
 const [map,glow]=pair.map(c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}),s={map,lit:glow};sheets.set(key,s);return s
}
function nightCoat(k){
 const key='night'+k;if(coats.has(key))return coats.get(key)
 const {map,lit}=nightSheet(k),{tint,hot}=nights[k],m=new T.MeshStandardMaterial({map,emissiveMap:lit,emissive:'#ffffff',emissiveIntensity:k==='ash'?1.5:1.7,roughness:.86,metalness:0,side:T.DoubleSide})
 m.userData={shared:true};m.dispose=()=>{};const fire=new T.Color(tint),white=new T.Color(hot)
 m.onBeforeCompile=s=>{
  s.uniforms.air=clock;s.uniforms.fire={value:fire};s.uniforms.white={value:white}
  s.vertexShader='uniform float air;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n {float v=1.-uv.y;transformed.z+=v*v*(.045*sin(air*1.9+uv.x*5.)+.025*sin(air*3.1-v*6.));transformed.x+=v*v*.022*sin(air*1.3+v*4.);}')
  s.fragmentShader=`uniform float air;uniform vec3 fire;uniform vec3 white;
   float nh(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
   float nn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1,0)),f.x),mix(nh(i+vec2(0,1)),nh(i+vec2(1,1)),f.x),f.y);}
   `+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec2 q=vMapUv;float n=.6*nn(q*vec2(8.,9.)+vec2(0.,-air*.35))+.4*nn(q*vec2(21.,24.)+vec2(3.,-air*.8));
   // The fire's edge wanders near the hem. Below it there is no cloth left.
   float e=q.y*4.6-n*.95+.12;if(e<0.)discard;
   float rim=exp(-e*9.),halo=exp(-e*2.4);
   totalEmissiveRadiance*=.55+.75*nn(q*vec2(5.,7.)+vec2(0.,-air*.6))+.25*sin(air*1.3+q.y*7.);
   totalEmissiveRadiance+=mix(fire,white,rim)*(rim*3.2+halo*.28);
   diffuseColor.rgb*=1.-.8*rim;
   if(!gl_FrontFacing){diffuseColor.rgb=vec3(.02,.018,.024);totalEmissiveRadiance*=.3;}}`)
 }
 m.customProgramCacheKey=()=>'nightcape';coats.set(key,m);return m
}
// Sparks that leave the hem and climb past the shoulders. They move in the shader, so they cost one draw.
let dot=null
const sparkles=new Map()
function sparks(k){
 if(!dot){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),f=x.createRadialGradient(16,16,0,16,16,16);f.addColorStop(0,'#fff');f.addColorStop(.35,'#ffffff90');f.addColorStop(1,'#ffffff00');x.fillStyle=f;x.fillRect(0,0,32,32);dot=new T.CanvasTexture(c)
  dot.userData={shared:true}}
 if(!sparkles.has(k)){
  const n=34,at=[],own=[];for(let i=0;i<n;i++){at.push((Math.random()-.5)*.8,-1.15,-.22-Math.random()*.12);own.push(Math.random(),.5+Math.random())}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('own',new T.Float32BufferAttribute(own,2));g.userData.shared=true;g.dispose=()=>{}
  const m=new T.PointsMaterial({size:.05,map:dot,color:hues(k).tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending});m.userData={shared:true};m.dispose=()=>{}
  m.onBeforeCompile=s=>{s.uniforms.air=clock;s.vertexShader='uniform float air;attribute vec2 own;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float life=fract(own.x+air*.22*own.y);transformed.y+=life*1.5;transformed.x+=.09*sin(air*1.7*own.y+own.x*40.);transformed.z-=.12*life;').replace('gl_PointSize = size;','gl_PointSize=size*(1.-life)*(.6+own.y);')}
  m.customProgramCacheKey=()=>'nightsparks';sparkles.set(k,[g,m])
 }
 const p=new T.Points(...sparkles.get(k));p.frustumCulled=false;p.name='relic';p.userData.shadow=true;return p
}
let fashion='wild'
export const setFashion=s=>{fashion=styles.includes(s)?s:'wild'}
// Hangs the cape on a hero. `q` is {id, trim} from wornCape().
export function wearCape(model,q){
 const f=model.userData.rig;if(!f?.cape||!q||typeof document==='undefined'||!hues(q.id))return
 const style=q.style||fashion,hang=new T.Group(),night=!!nights[q.id],m=new T.Mesh(cloth(night||style==='wild'),night?nightCoat(q.id):coat(q.id,!!q.trim,style,q.tier));if(night||q.tier===4||q.id==='atlas')hang.add(sparks(q.id));m.castShadow=true;hang.name='relic';m.name='relic'
 const metal=new T.MeshStandardMaterial({color:q.trim?gold:'#aab4c4',metalness:.75,roughness:.3}),stone=new T.MeshStandardMaterial({color:hues(q.id).tint,emissive:hues(q.id).tint,emissiveIntensity:.9,roughness:.2})
 for(const s of [-1,1]){const a=new T.Mesh(new T.CylinderGeometry(.055,.065,.03,8),metal),b=new T.Mesh(new T.OctahedronGeometry(.034),stone);a.rotation.x=PI/2-.5;a.position.set(s*.2,.0,.1);b.position.set(s*.2,.008,.122);for(const o of [a,b]){o.name='relic';hang.add(o)}}
 hang.add(m);f.cape.add(hang);f.skillcape=hang
}
