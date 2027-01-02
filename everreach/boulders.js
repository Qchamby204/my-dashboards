// Painted boulders: chiselled stones for all eight regions, cut and painted here from nothing but numbers.
// Each stone is a solid block with planes sliced off it. Every edge is then bevelled, and the bevels catch
// the light the way a brushed edge does in a painting. The colour comes from strokes, bands, moss or snow.
import * as T from './three.js'
import {lightShader} from './light.js'
import {dressMaterial} from './joiner.js'
import {paintTile} from './water.js'
const {sin,cos,abs,min,max,hypot,sqrt,PI}=Math,TAU=PI*2
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=hypot(...v)||1;return v.map(n=>n/l)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// A dice of its own, so the world keeps every roll it had.
const dice=s=>()=>((s=Math.imul(s,48271)%2147483647)<0?s+=2147483647:s)/2147483647
// Slices a cube by planes [normal, distance]. Gives flat faces as rings of corners.
function slice(planes){
 const B=3;let faces=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]].map(([a,s])=>{const n=[0,0,0],b=(a+1)%3,c=(a+2)%3;n[a]=s;return {n,ring:[[-B,-B],[B,-B],[B,B],[-B,B]].map(([u,v])=>{const p=[0,0,0];p[a]=s*B;p[b]=u;p[c]=v;return p})}})
 for(const [n,d] of planes){
  const cut=[],next=[]
  for(const f of faces){
   const ring=[]
   for(let i=0;i<f.ring.length;i++){
    const a=f.ring[i],b=f.ring[(i+1)%f.ring.length],p=dot(a,n)-d,q=dot(b,n)-d
    if(p<=0)ring.push(a)
    if(p*q<0){const c=mix(a,b,p/(p-q));ring.push(c);cut.push(c)}
   }
   if(ring.length>2)next.push({n:f.n,ring})
  }
  if(cut.length>5){
   const mid=cut.reduce((a,b)=>a.map((v,i)=>v+b[i]/cut.length),[0,0,0]),u=unit(sub(cut[0],mid)),v=cross(n,u),ring=[]
   for(const c of cut.map(c=>[Math.atan2(dot(sub(c,mid),v),dot(sub(c,mid),u)),c]).sort((a,b)=>a[0]-b[0]))if(!ring.length||hypot(...sub(c[1],ring.at(-1)))>1e-4)ring.push(c[1])
   while(ring.length>1&&hypot(...sub(ring[0],ring.at(-1)))<1e-4)ring.pop()
   if(ring.length>2)next.push({n,ring})
  }
  faces=next
 }
 return faces
}
const sheet=()=>({p:[],n:[],u:[],i:[]})
// Adds one stone. place moves a corner into the cluster; edge is the width of the bevel, none for a far copy.
function stone(out,planes,place,turnNormal,edge,r){
 const faces=slice(planes),corners=[],find=p=>{let k=corners.findIndex(c=>hypot(...sub(c.at,p))<2e-3);if(k<0)k=corners.push({at:p,n:[0,0,0],own:[]})-1;return corners[k]}
 const put=(p,n,e,share)=>{out.p.push(...place(p));out.n.push(...unit(turnNormal(n)));out.u.push(e,share);return out.p.length/3-1}
 const tri=(a,b,c,n)=>{const P=k=>out.p.slice(k*3,k*3+3),w=cross(sub(P(b),P(a)),sub(P(c),P(a)));if(hypot(...w)<1e-9)return;dot(w,turnNormal(n))<0?out.i.push(a,c,b):out.i.push(a,b,c)}
 const seams=new Map()
 for(const f of faces){
  const share=r(),mid=f.ring.reduce((a,b)=>a.map((v,i)=>v+b[i]/f.ring.length),[0,0,0]),n=f.ring.length
  const near=min(...f.ring.map((a,i)=>{const b=f.ring[(i+1)%n],d=unit(sub(b,a));return hypot(...cross(sub(mid,a),d))})),t=edge?min(.42,edge/max(near,.01)):0
  const inner=f.ring.map(p=>mix(p,mid,t)),flat=inner.map(p=>put(p,f.n,0,share))
  for(let i=1;i<n-1;i++)tri(flat[0],flat[i],flat[i+1],f.n)
  if(!edge)continue
  const rim=inner.map(p=>put(p,f.n,1,share)),own=f.ring.map(find)
  own.forEach((c,i)=>{c.own.push([rim[i],inner[i]]);c.n=c.n.map((v,j)=>v+f.n[j])})
  own.forEach((c,i)=>{const j=(i+1)%n,a=corners.indexOf(c),b=corners.indexOf(own[j]),key=min(a,b)+'/'+max(a,b),q=seams.get(key),mine=[rim[i],rim[j],f.n];if(!q)seams.set(key,mine);else{const m=unit(f.n.map((v,k)=>v+q[2][k]));tri(mine[0],mine[1],q[0],m);tri(mine[0],q[0],q[1],m)}})
 }
 for(const c of corners)if(c.own.length>2){
  const n=unit(c.n),u=unit(cross(n,abs(n[1])<.9?[0,1,0]:[1,0,0])),v=cross(n,u),ring=c.own.map(([k,p])=>[Math.atan2(dot(sub(p,c.at),v),dot(sub(p,c.at),u)),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])
  for(let i=1;i<ring.length-1;i++)tri(ring[0],ring[i],ring[i+1],n)
 }
}
// The planes of one stone: cuts all round, a slanted top and a few broken corners.
function hew(r,{sides=6,top=.8,lean=.25,chips=4,round=1}={}){
 const list=[[unit([(r()-.5)*lean,1,(r()-.5)*lean]),top],[[0,-1,0],.5]],spin=r()*TAU
 for(let k=0;k<sides;k++){const a=spin+(k+.55*(r()-.5))*TAU/sides;list.push([unit([sin(a),.16+.34*r()*round-.1,cos(a)]),.78+.2*r()])}
 for(let k=0;k<chips;k++){const a=r()*TAU;list.push([unit([sin(a),.75+.6*r(),cos(a)]),.74+.16*r()+.12*(top-.8)])}
 return list
}
// What lies together: [x, z, radius, height, rise, tilt, hew options].
const groups={
 // One great block with two that broke from it.
 boulder:[[0,0,1.28,1.5,.5,.06,{sides:7,chips:5}],[1.05,.55,.66,.72,.22,.16,{sides:6,chips:2}],[-.86,.86,.5,.5,.16,.2,{sides:5,chips:2}]],
 round:[[-.3,-.1,1.12,1.34,.46,.05,{sides:8,chips:7}],[.82,.28,.84,.92,.3,.1,{sides:7,chips:5}],[.1,1.02,.46,.5,.16,.2,{sides:6,chips:3}]],
 // Flat beds of sandstone, each set back from the one below.
 stack:[[0,0,1.4,.62,.2,.02,{sides:8,chips:0,round:.1,lean:.06}],[-.1,-.06,1.16,.6,.66,.03,{sides:7,chips:1,round:.1,lean:.06}],[.1,.04,.92,.62,1.12,.05,{sides:7,chips:2,round:.1,lean:.12}],[1.25,.75,.46,.46,.12,.2,{sides:5,chips:1}]],
 // Tall splinters leaning out of one root.
 shard:[[0,0,.78,2.3,.8,.10,{sides:5,top:.9,lean:1.3,chips:2,round:0}],[.72,.18,.56,1.5,.5,-.34,{sides:5,top:.9,lean:1.4,chips:1,round:0}],[-.68,.26,.52,1.25,.42,.38,{sides:5,top:.9,lean:1.2,chips:1,round:0}],[.1,.84,.5,.62,.2,.24,{sides:5,chips:2}]]
}
function carve(name,seed,fine){
 const r=dice(seed),out=sheet(),list=groups[name]
 list.forEach(([x,z,w,h,y,tilt,o],k)=>{
  if(!fine&&k>1&&w<.6){r();return}
  const a=r()*TAU,ca=cos(a),sa=sin(a),ct=cos(tilt),st=sin(tilt),j=.92+.16*r()
  const turn=([u,v,q])=>{const U=u*ca-q*sa,Q=u*sa+q*ca;return [U*ct-v*st,U*st+v*ct,Q]}
  const place=p=>{const [u,v,q]=turn([p[0]*w*j,p[1]*h*.8,p[2]*w*j]);return [u+x,v+y,q+z]},lean=n=>turn([n[0]/w,n[1]/(h*.8),n[2]/w])
  // The dice run the same for both copies, so the far stone has the near one's shape.
  const own=dice(seed*7+k*131);stone(out,hew(own,o),place,lean,fine?.055/sqrt(w):0,dice(seed+k))
 })
 return {p:new Float32Array(out.p),n:new Float32Array(out.n),u:new Float32Array(out.u),c:null,i:new Uint16Array(out.i)}
}
// Each region's stone: shapes, its cap (moss, leaves, sand or snow), how much of it, bands, and light in the cracks.
const beds=[
 {shapes:['boulder','round','boulder'],cap:'#6f9a2c',grown:.40,tone:['#b3a790','#a39a88'],band:.10},
 {shapes:['stack','boulder','stack'],cap:'#d9701e',grown:.26,tone:['#d09a78','#bd8468'],band:.42},
 {shapes:['boulder','shard','boulder'],cap:'#dcecff',grown:.78,tone:['#9fb6d0','#88a2c2'],band:.12},
 {shapes:['shard','shard','boulder'],cap:'#7d4fc0',grown:.22,tone:['#a49ad0','#8c80bc'],band:.10,glow:'#c77bff',heat:1.1},
 {shapes:['stack','stack','round'],cap:'#e2b64c',grown:.24,tone:['#e0a06c','#cf8a58'],band:.55},
 {shapes:['round','boulder','round'],cap:'#3f9a3a',grown:.60,tone:['#93a892','#7f9686'],band:.08},
 {shapes:['shard','boulder','shard'],cap:'#3a2c34',grown:.12,tone:['#6c5660','#5a4852'],band:.12,glow:'#ff5a1c',heat:3.2},
 {shapes:['boulder','stack','round'],cap:'#8fc46a',grown:.26,tone:['#d2cabb','#c2beb8'],band:.14,glow:'#ffcf5c',heat:.34}
]
function coat(k){
 const B=beds[k],m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),strokes={value:paintTile()}
 m.name='Flower_Boulder'+k;m.onBeforeCompile=s=>lightShader(s,'0.');m.customProgramCacheKey=()=>'boulder'
 dressMaterial(m,{leaf:0});const was=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'|paint2'
 m.onBeforeCompile=(s,r)=>{
  was.call(m,s,r);Object.assign(s.uniforms,{strokes,cap:{value:new T.Color(B.cap)},bed:{value:new T.Vector4(B.grown,B.band,B.heat||0,k===2?1:0)},ember:{value:new T.Color(B.glow||'#000')}})
  s.vertexShader='varying vec2 vEdge;varying vec3 vLie,vFace;varying float vFoot,vGhost;uniform vec4 heroView;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   // Strokes are laid in metres and start elsewhere on every stone, so no two are painted alike.
   {vec3 up=normal;vLie=position;vFoot=position.y;
   #ifdef USE_INSTANCING
    up=mat3(instanceMatrix)*(up/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));
    vLie=mat3(instanceMatrix)*position+fract(instanceMatrix[3].xyz*.37)*vec3(9.,2.,9.);
   #endif
   vFace=up;vEdge=uv;}
   // A large stone that stands before the hero thins out whole, so no cut face is ever seen.
   vGhost=0.;
   #ifdef USE_INSTANCING
   if(heroView.w>0.){
    float r=1.35*length(instanceMatrix[0].xyz);vec3 c=(modelMatrix*instanceMatrix[3]).xyz,eye=cameraPosition,way=heroView.xyz-eye;
    c.y+=.5*r;float f=dot(c-eye,way)/dot(way,way);
    if(r>.9&&f>-.2&&f<.9)vGhost=1.-smoothstep(r+1.1,r+1.9,length(c-eye-way*clamp(f,0.,1.)));
   }
   #endif`)
  s.fragmentShader='varying vec2 vEdge;varying vec3 vLie,vFace;varying float vFoot,vGhost;uniform sampler2D strokes;uniform vec3 cap,ember;uniform vec4 bed;vec3 glowing;float rough1;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 f=normalize(vFace),k=abs(f);vec2 q=k.y>max(k.x,k.z)?vLie.xz:k.x>k.z?vLie.zy:vLie.xy;
    float a=texture2D(strokes,q*.13+vEdge.y).g,b=texture2D(strokes,q*vec2(.62,.40)+a*.25).g,c=texture2D(strokes,q*1.9).g;vec4 e=texture2D(strokes,q*.15+b*.07+vEdge.y);
    vec3 hue=diffuseColor.rgb;
    // Broad wet strokes, each face a little lighter or darker than the next, warm where light and cool where dark.
    float tone=.46+.50*smoothstep(.28,.72,a)+.30*(smoothstep(.34,.66,b)-.5)+.16*(c-.5)+.22*(vEdge.y-.5);
    hue*=tone;hue*=mix(vec3(.82,.90,1.20),vec3(1.10,1.02,.88),smoothstep(.45,1.0,tone+.12*f.y));
    // Beds laid down one over another.
    float bands=sin(vLie.y*7.5+(a-.5)*5.+b*1.5),seam=smoothstep(.55,.95,bands)*(1.-k.y);
    hue*=1.-bed.y*seam*.75;hue=mix(hue,hue*vec3(1.22,.94,.72),bed.y*smoothstep(-.2,-.9,bands));
    float crack=(1.-smoothstep(.0,.06,e.r))*smoothstep(.47,.58,a);hue*=1.-.62*crack;
    // The bevel is brushed bright above and left dark below.
    float worn=vEdge.x*smoothstep(.40,.60,b*.5+c*.5);
    hue=mix(hue,diffuseColor.rgb*(f.y>-.1?1.22:.5)+.03,worn*(.16+.50*smoothstep(-.1,.8,f.y)));
    // Dark and damp at the foot.
    hue*=mix(.46,1.,smoothstep(-.05,.62,vFoot+(b-.5)*.3));
    float g=smoothstep(.60,.70,f.y*.62+(a-.5)*.75+(c-.5)*.30+bed.x*.62);
    vec3 grown=cap*(bed.w>.5?.74+.30*b:.30+.90*smoothstep(.3,.7,c*.6+b*.4));
    hue=mix(hue*(1.-.35*smoothstep(.50,.60,f.y*.62+(a-.5)*.75+(c-.5)*.30+bed.x*.62)),grown,g);
    glowing=ember*bed.z*((1.-smoothstep(.0,.05,e.r))*smoothstep(.47,.58,a)*(1.-g)*(1.-smoothstep(.6,1.5,vFoot)*.6));
    diffuseColor.rgb=hue;}`).replace('#include <opaque_fragment>',`
   // Light thrown back off the grass keeps the shaded side painted rather than black.
   outgoingLight+=diffuseColor.rgb*(.16+.10*normalize(vFace).y)+glowing*(.55+.75*nightGlow);
   #include <opaque_fragment>`).replace('gl_FragColor.a=keep;','gl_FragColor.a=keep*(1.-.74*vGhost);')
 }
 return m
}
export const rockTone=k=>beds[k].tone
// Adds a region's three stones to a kit, near and far. They stand where the kit's own rocks stood.
export function quarry(kit,k){
 const m=coat(k);kit.materials.set(m.name,m)
 beds[k].shapes.forEach((name,j)=>{for(const fine of [true,false])kit.parts.set('Boulder_'+k+'_'+(j+1)+(fine?'':'_far'),[{...carve(name,911+k*53+j*17,fine),m:m.name}])})
}
