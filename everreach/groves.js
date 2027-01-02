// Trees for every region, and bushes, stones and crystals for the seven beyond Sunvale.
// world.js sows them and shows plain ones until models/wild.glb arrives.
// Trees are by Quaternius (CC0). Stones come from boulders.js. Crystals are cut here.
import {cleared} from './lairs.js'
import {haunted} from './gates.js'
import * as T from './three.js'
import {request} from './sculpt.js'
import {lightShader} from './light.js'
import {centres} from './world.js'
import {WILD} from './hamlet.js'
import {Grove,openKit,dressMaterial} from './joiner.js'
import {paintTile} from './water.js'
import {quarry,rockTone} from './boulders.js'
const {PI,sin,cos,hypot,floor}=Math,TAU=PI*2
let seed=11
const rnd2=(x,z)=>{const v=sin(x*12.9898+z*78.233)*43758.5453;return v-floor(v)}
const rnd=()=>{seed=seed+0x6D2B79F5|0;let v=Math.imul(seed^seed>>>15,1|seed);v=v+Math.imul(v^v>>>7,61|v)^v;return((v^v>>>14)>>>0)/4294967296},range=(a,b)=>a+(b-a)*rnd(),pick=a=>a[floor(rnd()*a.length)]
// What grows where. Trees are [model, size, share]. Great trees stand by the roads.
const N='Tone_CommonTree_',W='Tone_TwistedTree_',P='Tone_Pine_'
const lands=[
 {tree:[[N+1,1.18],[N+2,1.18],[N+3,1.18]],great:[W+1,.74],fir:[P+4,1.2],leaf:['#5fa52e','#76b23a','#4a9038','#93b640'],crown:['#f5ae1c','#f08e1a','#f7be34'],pine:['#5c9a4a','#4f8f55','#6ba648']},
 {tree:[[N+1,1.2],[N+3,1.15],[W+3,.46]],great:[W+1,.74],fir:[P+2,1.2],leaf:['#f0761e','#e2521c','#ffa327','#c93a1c','#ffbe3a'],crown:['#ff8a1f','#ffb02e','#e8501c'],pine:['#a85a24','#c2702a'],bush:['#d9591f','#e88a26','#b8431d']},
 {tree:[['Snow_Pine_2',1.2],['Snow_Pine_4',1.2]],great:['Snow_Pine_5',1.75],fir:['Snow_Pine_4',1.3],leaf:['#3f8f8c','#357a86','#4a9a86'],crown:['#3f8f8c'],pine:['#357a86','#2f6f80'],bush:['#4a8f8e','#5a9c9c'],snow:true,gems:.22,gem:['#6fd6ff','#a4ecff','#58b4f4']},
 {tree:[[N+2,1.2],[W+3,.48],[N+5,1.15]],great:[W+1,.76],fir:[P+4,1.25],leaf:['#a04be0','#c65fe0','#7c4ae6','#e07ad8'],crown:['#d76cf0','#b255f2','#f08ae0'],pine:['#5a43c0','#6b4fd0'],bush:['#9a52d8','#c069dc'],gems:.55,gem:['#b46bff','#ff7ae6','#7b7bff']},
 {tree:[[W+3,.44,1.35],[N+5,1.05,1.3]],great:[W+3,.72,1.3],fir:[W+1,.4,1.3],leaf:['#c9b02c','#a9a832','#dfc038','#b59a28'],crown:['#d8bc34','#c0ac30'],pine:['#a39a30','#b8a634'],bush:['#b8a236','#cbb040']},
 {tree:[[N+1,1.3],[W+1,.46],[N+2,1.3]],great:[W+1,.86],fir:[P+5,1.35],leaf:['#1f9c58','#2fb566','#188a5a','#4cc060'],crown:['#28a860','#3cbc66'],pine:['#1c7a56','#23885a'],bush:['#27a45c','#3cb868'],shrooms:.3},
 {tree:[[W+3,.46],[W+1,.42]],great:[W+1,.7],fir:[P+5,1.2],leaf:['#b01c16','#d8341a','#8e1418','#f05a1c'],crown:['#d42a18','#f2601c'],pine:['#5e1c22','#7a2422'],bush:['#a8261c','#d0461e'],gems:.34,gem:['#ff3a14','#ff7a1c','#ff2a2a']},
 {tree:[[N+3,1.2],[N+1,1.2],[W+3,.46]],great:[W+1,.76],fir:[P+2,1.25],leaf:['#3cc4b8','#5cd6c0','#36a8c0','#8ee0c4'],crown:['#ffd45c','#ffe28a','#ffc23c'],pine:['#2c98a4','#36a8ac'],bush:['#46c4b4','#f0c850'],gems:.42,gem:['#49dcff','#ffd75a','#8ff0ff']}]

// A crystal is a six-sided shaft, wider at the shoulder, with a tip off centre.
function cluster(count,s){
 let q=s;const r=()=>(q=q*48271%2147483647)/2147483647,p=[],n=[],u=[],i=[]
 const tri=(a,b,c,shade,h)=>{const e=b.map((v,k)=>v-a[k]),f=c.map((v,k)=>v-a[k]),m=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=hypot(...m)||1;for(const [v,t] of [[a,h[0]],[b,h[1]],[c,h[2]]]){i.push(p.length/3);p.push(...v);n.push(...m.map(x=>x/l));u.push(shade,t)}}
 for(let k=0;k<count;k++){
  const a=k*2.4+r(),out=k?.28+.5*r():0,lean=k?.22+.5*r():.05,H=k?.75+1.5*r():2.9,R=k?.15+.17*r():.42,turn=r()*TAU
  const ax=[sin(a)*sin(lean),cos(lean),cos(a)*sin(lean)],sx=[cos(a),0,-sin(a)],sz=[sin(a)*cos(lean),-sin(lean),cos(a)*cos(lean)],shape=Array.from({length:6},()=>.8+.4*r())
  const at=(j,t,w)=>{const b=turn+j*TAU/6,x=sin(b)*w*shape[j%6],z=cos(b)*w*shape[j%6];return [0,1,2].map(m=>(m===1?-.25:ax[m]*0+(m?cos(a):sin(a))*out)+ax[m]*t*H+sx[m]*x+sz[m]*z)}
  const tip=[0,1,2].map(m=>(m===1?-.25:(m?cos(a):sin(a))*out)+ax[m]*H*1.04+sx[m]*R*.3*(r()-.5)*2)
  for(let j=0;j<6;j++){const c=r(),A=at(j,0,R*.72),B=at(j+1,0,R*.72),C=at(j+1,.7+.1*shape[(j+1)%6]-.08,R),D=at(j,.7+.1*shape[j]-.08,R);tri(A,B,C,c,[0,0,.72]);tri(A,C,D,c,[0,.72,.72]);tri(D,C,tip,(c+.35)%1,[.72,.72,1])}
 }
 return {p:new Float32Array(p),n:new Float32Array(n),u:new Float32Array(u),c:null,i:new Uint16Array(i),m:'Flower_Gem'}
}
function after(m,key,change){const was=m.onBeforeCompile,k=m.customProgramCacheKey?.()||'';m.onBeforeCompile=(s,r)=>{was?.call(m,s,r);change(s)};m.customProgramCacheKey=()=>k+'|'+key;return m}
function outfit(kit){
 const {parts,materials}=kit,strokes={value:paintTile()}
 const copy=(name,as,change,key)=>{const o=materials.get(name),m=o.clone();m.userData={};m.name=as;m.onBeforeCompile=s=>lightShader(s,'0.');m.customProgramCacheKey=()=>'grove';dressMaterial(m,{leaf:/^Lea/.test(name)?.045:0});after(m,key,change);materials.set(as,m);return m}
 // The paint keeps its light and dark and takes its hue from each tree.
 const grey=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {float l=dot(diffuseColor.rgb,vec3(.30,.55,.15));diffuseColor.rgb=mix(vec3(.80,.86,1.12),vec3(1.10,1.03,.86),smoothstep(.10,.55,l))*(.10+1.02*l);}`)}
 const snow=(s,low)=>{s.uniforms.strokes=strokes
  s.vertexShader='varying vec3 vRest;varying float vUp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vRest=position;{vec3 up=normal;
   #ifdef USE_INSTANCING
    up=mat3(instanceMatrix)*up;
   #endif
   vUp=normalize(up).y;}`)
  s.fragmentShader='varying vec3 vRest;varying float vUp;\n'+(s.fragmentShader.startsWith('uniform sampler2D strokes')?'':'uniform sampler2D strokes;\n')+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float n=texture2D(strokes,vRest.xz*.23+vRest.y*.11).g;float w=smoothstep(${low},vUp+(n-.5)*.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.80,.94)*(.62+.38*vColor.g),w);}`)}
 copy('Leaves_NormalTree','Leaf_A',grey,'grey');copy('Leaves_TwistedTree','Leaf_B',grey,'grey');const needle=s=>{grey(s);s.uniforms.strokes=strokes;s.fragmentShader='uniform sampler2D strokes;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n {float a=texture2D(strokes,vMapUv*vec2(1.1,3.4)).g,b=texture2D(strokes,vMapUv*vec2(4.5,1.6)).g;diffuseColor.rgb*=.42+.62*smoothstep(.3,.68,a)+.5*smoothstep(.35,.7,b);}')}
 copy('Leaves_Pine','Leaf_C',needle,'needle');copy('Leaves_TwistedTree','Leaf_Frost',s=>{grey(s);snow(s,'.38,.95')},'frost')
 copy('Leaves_Pine','Leaf_Snow',s=>{needle(s);snow(s,'.52,.86')},'snow')
 const swap={Leaves_NormalTree:'Leaf_A',Leaves_TwistedTree:'Leaf_B',Leaves_Pine:'Leaf_C'}
 copy('Leaves','Leaf_D',grey,'grey');if(parts.has('Fern_1')){const f=parts.get('Fern_1').map(o=>({...o,m:'Leaf_D'}));parts.set('Tone_Fern_1',f);parts.set('Tone_Fern_1_far',f.map(o=>({...o,i:alternate(o)})))}
 for(const [name,list] of [...parts]){
  if(/Tree_|Pine_|Bush_Common(_far)?$/.test(name))parts.set('Tone_'+name,list.map(o=>({...o,m:swap[o.m]||o.m})))
  if(/^Bush_Common(_far)?$/.test(name))parts.set('Snow_'+name,list.map(o=>({...o,m:'Leaf_Frost'})))
  if(/^Pine_/.test(name))parts.set('Snow_'+name,list.map(o=>({...o,m:o.m==='Leaves_Pine'?'Leaf_Snow':o.m})))
 }
 const gem=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.05,envMapIntensity:.9});gem.name='Flower_Gem'
 gem.onBeforeCompile=s=>lightShader(s,'0.');gem.customProgramCacheKey=()=>'gem';dressMaterial(gem,{leaf:0});gem.roughness=.24;gem.envMapIntensity=.9
 after(gem,'gem',s=>{s.uniforms.strokes=strokes
  s.vertexShader='attribute vec2 uv2x;varying vec2 vCut;varying vec3 vIn;\n'.replace('attribute vec2 uv2x;','')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCut=uv;vIn=position;')
  s.fragmentShader='varying vec2 vCut;varying vec3 vIn;uniform sampler2D strokes;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 hue=diffuseColor.rgb;float vein=texture2D(strokes,vec2(vIn.x+vIn.z,vIn.y*.35)*.42+vCut.x).g,crack=texture2D(strokes,vec2(vIn.x-vIn.z*.7,vIn.y*.6)*.23+vCut.x).r;
   // Dark at the root, deep in the shaft and pale at the tip. Each face takes its own share of light.
   float rise=vCut.y+(vein-.5)*.5;
   diffuseColor.rgb=mix(hue*hue*.22+vec3(.012,.01,.02),hue*.82,smoothstep(-.05,.6,rise));
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(hue*1.15,vec3(1.,.9,.72),.34),smoothstep(.72,1.12,rise));
   diffuseColor.rgb*=.66+.62*vCut.x;diffuseColor.rgb+=hue*(1.-smoothstep(.01,.09,crack))*.34;`).replace('#include <opaque_fragment>',`
   float rim=1.-abs(dot(normalize(vViewPosition),normal));outgoingLight+=hue*(rim*rim*.38+.10+.30*nightGlow*smoothstep(.1,.9,vCut.y));
   #include <opaque_fragment>`)})
 materials.set('Flower_Gem',gem)
 for(const [k,s] of [71,1999,40961].entries()){parts.set('Gem_'+k,[cluster(8,s)]);parts.set('Gem_'+k+'_far',[cluster(4,s)])}
}
// Landmarks the towns raise and lines of sight the stories need, as [east, south, radius] from the middle of each region.
const kept={0:[[-22,-40,13]],1:[[15.4,44,11],[3.6,45,13],[3.6,33,10],[-9.9,45,9],[15,-30,10],[-15.5,-31,8]],2:[[-14,50,12],[-1,47,13],[0,31,9],[32,13,6],[-10,-46,3.6]],3:[[-12,45.5,11],[-1.6,42,14],[15,-32,11],[-14.5,-29,8],[-24,26.6,2.6]],4:[[-14,51,13],[0,45,15],[0,60,9],[-15.5,-30,9],[-20.5,-34.5,8],[14.5,-29.5,7],[24,20,8],[-14,36,4.6]],5:[[-14.5,45,13],[-1,46,16],[-1,60,9],[15.5,-32,13],[-14.5,-29,7],[-15,29,6],[16,30,6]],6:[[15.5,-32,9],[-14.5,-29,9],[0,36,9]],7:[[4,48,14],[4,62,9],[11,-32,15],[-14.5,-30,7],[18,30,6],[-20.5,30.6,4]]}
export const uprooted=(k,x,z)=>!!kept[k]?.some(([u,v,r])=>hypot(x-u,z-v)<r)
// Every other loose piece of a plant, for a copy seen from afar.
function alternate({p,i}){
 const at=new Map(),up=[...Array(p.length/3).keys()],root=v=>{while(up[v]!==v)v=up[v]=up[up[v]];return v}
 for(let v=0;v<up.length;v++){const k=[0,1,2].map(j=>Math.round(p[v*3+j]*2000)).join();if(at.has(k))up[root(v)]=root(at.get(k));else at.set(k,v)}
 for(let k=0;k<i.length;k+=3){up[root(i[k])]=root(i[k+1]);up[root(i[k+1])]=root(i[k+2])}
 const order=new Map(),out=[]
 for(let k=0;k<i.length;k+=3){const r=root(i[k]);if(!order.has(r))order.set(r,order.size);if(order.get(r)%2===0)out.push(i[k],i[k+1],i[k+2])}
 return new i.constructor(out)
}
// The files of a land's own trees, for places outside the world.
export const treeFiles=i=>painted[i].files
// Trees painted as whole shapes: one or two models for each region, fetched on the way there. The kit's
// trees stand until they arrive. Each entry is [model, metres tall]. Tones only nudge the paint.
const painted={
 0:{files:['models/tree-sunvale-a.glb?v=363a09ace175','models/tree-sunvale-b.glb?v=56c0610c9888'],tree:[['A',7.8],['A',8.8]],great:['A',13],fir:['B',11],lift:1.15,tone:['#ffffff','#fff4d8','#f2ffe0','#ffeecb']},
 1:{files:['models/tree-copperwood-a.glb?v=d21c63795f8c','models/tree-copperwood-b.glb?v=51573af84788'],tree:[['A',7.8],['B',10.5]],great:['A',12.5],fir:['B',13],lift:1.25,tone:['#ffffff','#fff0dc','#ffe6d0','#fff6e6']},
 2:{files:['models/tree-frostmere-a.glb?v=6a76fb2045a4','models/tree-frostmere-b.glb?v=09273f84fdeb'],tree:[['B',9.4],['B',11]],great:['A',12.5],fir:['B',12.5],lift:1.05,tone:['#ffffff','#f0f8ff','#e8f4ff','#f6fbff']},
 3:{files:['models/tree-starfall-a.glb?v=97a0a31ea801','models/tree-starfall-b.glb?v=d5bd0461861c'],tree:[['A',8.4],['B',9.6]],great:['A',12.5],fir:['B',11.5],lift:1.6,tone:['#ffe6ee','#fff0e6','#ffeafa','#e8ecff']},
 4:{files:['models/tree-goldsteppe-a.glb?v=c3d892baea39','models/tree-goldsteppe-b.glb?v=c707725d960b'],tree:[['A',7],['A',7.8]],great:['A',10.5],fir:['B',5.2],lift:1.3,tone:['#ffffff','#fff2dc','#fbffe2','#ffe9cc']},
 5:{files:['models/tree-thornwild-a.glb?v=7b14a2c28b38','models/tree-thornwild-b.glb?v=c33de379b492'],tree:[['A',8.2],['B',9]],great:['A',13.5],fir:['B',12.5],lift:1.4,tone:['#ffffff','#f4ffe6','#e6fff4','#fff6e0']},
 6:{files:['models/tree-ashenrift-a.glb?v=82ecec0f61bf'],tree:[['A',7.6],['A',9]],great:['A',12.5],fir:['A',10.5],lift:1.6,tone:['#ffffff','#fff0e6','#f6eaea','#ffe9dc']},
 7:{files:['models/tree-dawnspire-a.glb?v=c53814865cc2','models/tree-dawnspire-b.glb?v=94764cc1b752'],tree:[['A',8.2],['B',9.4]],great:['A',12.5],fir:['B',11.5],lift:1.15,tone:['#ffffff','#fff6e4','#f0fffb','#fff0e8']}
}
// Some of these trees were sculpted standing on a flat piece of ground. Laid on a real hillside it cuts through
// the grass as big straight-edged dark shapes, and throws shadows of the same kind. Push it under the earth.
// The feet of the roots share its edge, so they stretch down with it and nothing tears. p is ten metres tall.
export function sinkPlate({p,i}){
 const spot=new Map(),at=new Int32Array(p.length/3);for(let v=0;v<at.length;v++){const k=p[v*3].toFixed(3)+','+p[v*3+1].toFixed(3)+','+p[v*3+2].toFixed(3);if(!spot.has(k))spot.set(k,spot.size);at[v]=spot.get(k)}
 const up=Array.from({length:spot.size},(_,k)=>k),root=k=>{while(up[k]!==k)k=up[k]=up[up[k]];return k},flat=[],size=new Map()
 for(let t=0;t<i.length;t+=3){
  const a=i[t]*3,b=i[t+1]*3,c=i[t+2]*3;if(Math.max(p[a+1],p[b+1],p[c+1])>.95)continue
  const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,area=Math.hypot(nx,ny,nz)
  if(ny<area*.84)continue
  flat.push([at[i[t]],area/2]);up[root(at[i[t+1]])]=root(at[i[t]]);up[root(at[i[t+2]])]=root(at[i[t]])
 }
 for(const {0:k,1:area} of flat)size.set(root(k),(size.get(root(k))||0)+area)
 if(![...size.values()].some(a=>a>.6))return p
 const q=p.slice();for(let v=0;v<at.length;v++)if((size.get(root(at[v]))||0)>.6)q[v*3+1]-=1.5
 return q
}
// Reads one region's two files into kit parts: three weights of each tree, ten metres tall before sizing.
function boughs(assets,k){
 const parts=new Map(),materials=new Map()
 assets.forEach((asset,j)=>{
  const own=openKit(asset),kind='AB'[j]
  for(const [name,m] of own.materials){
   const c=m.clone(),lit=!!m.emissiveMap;c.userData={};c.name='Bough_'+k+kind+name;c.side=T.FrontSide
   // The paint is deep. Lift it, most of all in the shade under a crown, where the game's sky light is thin.
   c.onBeforeCompile=s=>{lightShader(s,lit?'step(.05,dot(totalEmissiveRadiance,vec3(1.)))':'0.');s.uniforms.lift={value:painted[k].lift}
    s.fragmentShader='uniform float lift;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     {float l=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb*=lift*(1.+1.1*(1.-smoothstep(0.,.22,l)));}`)};c.customProgramCacheKey=()=>'bough'+lit
   dressMaterial(c,{leaf:.03});materials.set(c.name,c)
  }
  let top=0;for(const [name,list] of own.parts)if(!/_lod/.test(name))for(const o of list)for(let i=1;i<o.p.length;i+=3)top=Math.max(top,o.p[i])
  for(const [name,list] of own.parts)parts.set(kind+['','_far','_bare'][name.match(/_lod(\d)/)?.[1]||0],list.map(o=>({...o,p:sinkPlate({p:o.p.map(v=>v/top*10),i:o.i}),m:'Bough_'+k+kind+o.m})))
 })
 return {parts,materials}
}
export async function raiseGroves(scene,{height,planted}){
 const asset=await request(WILD);if(!asset)return null
 const kit=openKit(asset);for(const m of kit.materials.values())dressMaterial(m,{leaf:/^Leaves_|^Leaf/.test(m.name)?.045:/^Leaves|^Flower/.test(m.name)?.1:0})
 outfit(kit);for(const k in lands)quarry(kit,+k)
 const spots=[],wild={}
 for(const {0:kind,1:x,2:z,3:s,4:k} of planted){
  // hamlet.js keeps Sunvale's own bushes, flowers and stones.
  const L=lands[k];if(!L||!k&&!/^(great|tree|fir)$/.test(kind))continue
  const [cx,cz]=centres[k];if(k&&cleared(k,x-cx,z-cz)||haunted(k,x-cx,z-cz)||uprooted(k,x-cx,z-cz))continue
  const q={x,z,turn:range(0,TAU),y:height(x,z)-.12},tone=list=>new T.Color(pick(list)).multiplyScalar(range(.9,1.12))
  const grow=({0:model,1:size,2:wide=1},f)=>{q.kind=model;const g=size*f;q.size=wide===1?g:[g*wide,g*.86,g*wide]}
  if(kind==='great'){grow(L.great,s);q.tone=tone(L.crown)}
  else if(kind==='tree'){grow(pick(L.tree),s*range(.92,1.12));q.tone=tone(L.leaf)}
  else if(kind==='fir'){grow(L.fir,s);q.tone=tone(L.pine)}
  else if(kind==='bush'){if(L.shrooms&&rnd()<L.shrooms)Object.assign(q,{kind:'Mushroom_Common',size:s*range(1.6,3.4),reach:70});else Object.assign(q,{kind:(L.snow?'Snow':'Tone')+'_Bush_Common',size:s*range(.85,1.1),tone:tone(L.bush),reach:95})}
  else if(kind==='fern')Object.assign(q,{kind:'Tone_Fern_1',tone:tone(L.bush).multiplyScalar(1.4),size:s*.75,reach:45,y:q.y+.08})
  else if(rnd()<(L.gems||0))Object.assign(q,{kind:'Gem_'+floor(rnd()*3),size:s*range(.5,.95),tone:tone(L.gem),y:q.y-.1})
  else{const g=s*range(.55,.85);Object.assign(q,{kind:'Boulder_'+k+'_'+(1+floor(rnd()*3)),size:[g*range(.9,1.25),g*range(.8,1.3),g],y:height(x,z)-.18*s,rx:range(-.12,.12),rz:range(-.12,.12),tone:tone(rockTone(k))})}
  if(painted[k]&&(kind==='great'||kind==='tree'||kind==='fir'))(wild[k]??=[]).push(q),q.grown=[kind,s,rnd2(x,z)]
  else spots.push(q)
 }
 const group=new T.Group();group.name='groves';const grove=new Grove(kit,group,spots,{near:16,far:120});scene.add(group)
 const woods={};for(const k in wild)woods[k]={grove:new Grove(kit,group,wild[k],{near:16,far:120}),asked:false}
 const repaint=async k=>{
  const P=painted[k],files=await Promise.all(P.files.map(f=>request(f)));if(!files.every(Boolean)){setTimeout(()=>{woods[k].asked=false},15000);return}
  const own=boughs(files,k),list=wild[k].map(({x,z,y,turn,grown:[kind,s,r]})=>{
   const [model,tall]=kind==='tree'?P.tree[r<.5?0:1]:P[kind],g=tall/10*s*(kind==='tree'?.86+.3*((r*7)%1):1)
   return {x,z,y,turn,kind:model,size:g,big:Math.max(1,g*1.15),tone:new T.Color(P.tone[floor(r*97)%P.tone.length])}})
  const old=woods[k].grove;woods[k].grove=new Grove(own,group,list,{near:22,far:130})
  group.remove(old.group);old.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.dispose?.()}})
 }
 return {group,grove,spots,tick(camera,level){
  grove.sort(camera,level)
  for(const k in woods){
   const w=woods[k],[cx,cz]=centres[k],off=Math.max(Math.abs(camera.position.x-cx),Math.abs(camera.position.z-cz))
   if(!w.asked&&off<130){w.asked=true;repaint(k)}
   // Beyond the next region nothing of these woods can be seen.
   w.grove.group.visible=off<230;if(off<230)w.grove.sort(camera,level)
  }
 }}
}
