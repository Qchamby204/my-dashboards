// Lanternreach, the town of Starfall. Stargazers live under domes painted with the
// night sky. Two stone hands rise beside the south road and hold the star they caught.
// Kit textures are by Quaternius (CC0). towns.js keeps the colliders and the
// plain version that shows until this loads.
import * as T from './three.js'
import {request} from './sculpt.js'
import {lightShader} from './light.js'
import {Joiner,thin,openKit,dressMaterial,breeze} from './joiner.js'
import {horn,slab,beam,sheet,carve,lay,yard} from './carve.js'
import {TOWN,stack,forge,glow} from './hamlet.js'
import {layouts} from './towns.js'
import {calm} from './settings.js'
const {PI,sin,cos,max,min,abs,sign,hypot,atan2}=Math,TAU=PI*2
const CX=-90,CZ=-90,lilac='#cdbdf0',plum='#8f78c4'
export const HANDS=[-.4,42]
export const starway=yard([CX,CZ])
const both=f=>[-1,1].flatMap(f)

function skies(kit){
 const night=new T.MeshStandardMaterial({color:0x2a2488,name:'Night',roughness:.28,metalness:.15,envMapIntensity:1.1}),moon=new T.MeshStandardMaterial({color:0xcbbcf2,name:'Moonstone',roughness:.62,envMapIntensity:.8}),star=new T.MeshStandardMaterial({color:0x9fe8ff,name:'Star',emissive:0x49c8ff,emissiveIntensity:1.1,roughness:.12,envMapIntensity:1.5})
 // Stars and a drift of nebula painted on the domes. They twinkle, and shine out after dark.
 night.onBeforeCompile=s=>{
  lightShader(s,'0.');s.uniforms.breeze=breeze
  s.vertexShader='varying vec3 vSky;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSky=position;')
  s.fragmentShader='varying vec3 vSky;uniform float breeze;vec3 spark;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float n=sin(vSky.x*.9+2.*sin(vSky.y*.6+vSky.z*.4))*sin(vSky.z*.8+1.6*sin(vSky.y*.7))+.5*sin(vSky.y*1.7+vSky.x*1.3);
   diffuseColor.rgb*=mix(vec3(.55,.6,.9),vec3(2.6,1.1,1.9),smoothstep(.1,1.4,n));spark=vec3(0.);
   for(int k=0;k<2;k++){float f=k==0?.95:2.1;vec3 q=vSky*f,c=floor(q),w=fract(q)-.5;vec3 r=fract(sin(vec3(dot(c,vec3(12.98,78.2,37.7)),dot(c,vec3(39.3,11.1,83.1)),dot(c,vec3(73.1,52.2,9.1))))*43758.5);
    vec3 d=abs(w-(r-.5)*.5);float l=length(d),ray=max(0.,1.-l*(k==0?3.6:4.6));spark+=mix(vec3(1.,.78,.32),vec3(.75,.92,1.),r.z)*(smoothstep(.45,.9,ray)+.35*ray*ray)*step(.35,r.x)*(.75+.25*sin(breeze*2.+r.y*40.));}
   diffuseColor.rgb+=spark*.5;}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=spark*(.55+1.3*nightGlow)+vec3(.05,.03,.16)*nightGlow;')
 }
 // Pale stone, broken once and mended with light.
 moon.onBeforeCompile=s=>{
  lightShader(s,'0.');s.uniforms.breeze=breeze
  s.vertexShader='varying vec3 vOld;varying float vTop;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOld=position;vTop=normal.y;')
  s.fragmentShader='varying vec3 vOld;varying float vTop;uniform float breeze;float seam;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 q=vOld*.5;q+=.6*sin(q.yzx*2.3+1.)+.22*sin(q.zxy*5.7);float a=abs(sin(q.x*1.6+q.y*.7)),b=abs(sin(q.y*1.3-q.z*1.5+1.)),n=sin(vOld.x*1.9+2.*sin(vOld.y*1.3))*sin(vOld.z*2.3+vOld.y)+.4*sin(vOld.y*6.+3.*sin(vOld.x*2.));
   seam=max(1.-smoothstep(.0,.05,a),(1.-smoothstep(.0,.04,b))*.8);diffuseColor.rgb*=(.86+.13*n)*mix(.72,1.12,smoothstep(-.8,.9,vTop))*(1.-.5*(1.-smoothstep(.03,.2,a)));}`)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.72,.25)*seam*(.75+.25*sin(breeze*1.3+vOld.y*.6))*(.8+1.2*nightGlow);')
 }
 star.onBeforeCompile=s=>{lightShader(s,'0.');s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','float rim=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance=totalEmissiveRadiance*(.6+1.2*nightGlow)+vec3(.55,.85,1.)*rim*rim*.9;')}
 for(const m of [night,moon,star]){m.customProgramCacheKey=()=>'starfall'+m.name;dressMaterial(m);kit.materials.set(m.name,m)}
}
const bulb=[[0,3.3],[.5,3.75],[1.4,3.95],[2.4,3.72],[3.4,3.05],[4.3,2],[5.1,1.05],[6,.45],[7.2,.1]]
const crescent=(r,d=.3)=>{const p=[],n=12;for(let k=0;k<=n;k++){const a=-2.2+4.4*k/n;p.push([cos(a)*-r,sin(a)*r])}for(let k=n;k-->1;){const a=-2.2+4.4*k/n;p.push([cos(a)*-r*.72+r*.42*(1-abs(k/n*2-1)**2*.6),sin(a)*r*.82])}return slab(p,d,.06)}
const spark=(r,d=.3)=>{const p=[];for(let k=0;k<16;k++){const a=k*TAU/16,q=k%2?r*.26:k%4?r*.5:r;p.push([sin(a)*q,cos(a)*q])}return slab(p,d,.05)}
function parts(kit){
 const g=[];for(const e of [-1,1]){
  // A robe cuff of folded stone, a wrist, then the cupped palm and fingers.
  g.push([sheet((r,c)=>{const a=c*TAU,t=r,R=(3.5-1.1*t+.9*max(0,t-.75)*4)*(1+.07*sin(a*9)*(1-t*.4));return [e*(8.6-1.3*t)+cos(a)*R,-1.6+t*5.6,sin(a)*R]},7,36,{flip:e<0}),'Moonstone',3,'#8a74cc'],[sheet((r,c)=>{const a=c*TAU,R=3.3-r*1.2;return [e*7.3+cos(a)*R,4-r*1.3,sin(a)*R]},2,18,{flip:e<0}),'Moonstone',3,'#4c3f86'])
  g.push([new T.TorusGeometry(3.32,.26,6,26).rotateX(PI/2).translate(e*7.3,3.95,0),'Gold'],[new T.TorusGeometry(2.95,.18,5,24).rotateX(PI/2).translate(e*7.85,1.6,0),'Gold'])
  g.push([horn([[e*7.7,1,0],[e*7,4.6,0],[e*6.5,7.4,0]],1.75,1.72,{rings:6,sides:12}),'Moonstone'],[new T.TorusGeometry(1.95,.3,6,20).rotateX(PI/2).rotateZ(e*-.17).translate(e*6.95,5.2,0),'Gold'])
  g.push([sheet((r,c)=>{const a=c*TAU,t=r,C=cos(a),S=sin(a),round=t>.88?(1-(t-.88)/.12*.5):1,z=2+1.05*min(1,t*1.6),x=1.55-.35*t,cup=C*-e>0?.45*sin(t*PI):0;return [e*(6.55+.55*sin(t*PI*.8))+sign(C)*abs(C)**.75*(x-cup)*round,6.2+t*6,sign(S)*abs(S)**.75*z*(round*.2+.8)]},10,20,{flip:e<0}),'Moonstone'])
  for(let k=0;k<4;k++){const z=(k-1.5)*1.45,l=[.88,1.02,1,.84][k],p=[[e*6.9,11.3,z],[e*7.1,14.2*l+.2,z*1.2],[e*5.6,17.1*l,z*1.22],[e*3.2,18.2*l,z*1.1]];g.push([horn(p,.86,.5,{rings:11,sides:9}),'Moonstone']);g.push([new T.SphereGeometry(.52,9,6).translate(...p[3]),'Moonstone']);for(const [i,r] of [[1,.92],[2,.78]])g.push([new T.SphereGeometry(r,9,6).translate(p[i][0],p[i][1],p[i][2]),'Moonstone'])
   if(k===1+(e>0))g.push([new T.TorusGeometry(.98,.2,6,14).rotateX(PI/2).translate(e*7.08,12.9,z*1.1),'Gold'],[new T.OctahedronGeometry(.5,0).translate(e*8.1,12.9,z*1.1),'Star'])}
  g.push([horn([[e*6.3,8,1.8],[e*5.2,9.6,4.3],[e*3.7,11.3,4.6],[e*2.7,12.4,3.6]],1.05,.55,{rings:10,sides:9}),'Moonstone'],[new T.SphereGeometry(.57,9,6).translate(e*2.7,12.4,3.6),'Moonstone'],[new T.SphereGeometry(1.02,9,6).translate(e*5.2,9.6,4.3),'Moonstone'])
  // An eye that watches the road is set in each cuff.
  g.push([spark(1.15,.4).translate(0,0,0).rotateY(e*-.5).translate(e*7.1,1.9,3.35),'Gold'],[new T.OctahedronGeometry(.42,0).translate(e*6.95,1.9,3.75),'Star'])
 }
 carve(kit,'Hands',g)
 const comet=[[new T.IcosahedronGeometry(1.75,0).toNonIndexed(),'Star']];for(let k=0;k<12;k++){const d=new T.Vector3().setFromSphericalCoords(1,Math.acos(1-2*(k+.5)/12),k*2.4),c=new T.ConeGeometry(.55,k%3?2:3.1,4).toNonIndexed();c.translate(0,k%3?2:2.4,0);c.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d));comet.push([c,'Star'])}
 carve(kit,'Fallen',comet)
 const hoop=(r,w)=>[new T.TorusGeometry(r,w,5,40),'Gold']
 carve(kit,'Hoop',[hoop(3.3,.09),hoop(3.6,.05),...[0,1,2,3].map(k=>[new T.OctahedronGeometry(.24,0).translate(cos(k*PI/2)*3.45,sin(k*PI/2)*3.45,0),'Star'])])
 carve(kit,'Orbit',[hoop(4.2,.12),[new T.SphereGeometry(.62,12,8).translate(4.2,0,0),'Night'],[new T.TorusGeometry(.95,.07,4,18).rotateX(1.2).translate(4.2,0,0),'Gold'],[new T.SphereGeometry(.34,9,6).translate(-4.2,0,0),'Moonstone']])
 carve(kit,'Sunball',[[new T.IcosahedronGeometry(1.25,1).toNonIndexed(),'Star'],...Array.from({length:10},(_,k)=>[spark(.5,.16).translate(0,2,0).rotateZ(k*TAU/10),'Gold'])])
 const ribs=[];for(let k=0;k<8;k++){const a=k*TAU/8+PI/8;ribs.push([horn(bulb.slice(0,8).map(([y,r])=>[sin(a)*(r+.04),y,cos(a)*(r+.04)]),.15,.07,{rings:9,sides:4}),'Gold'])}
 ribs.push([crescent(.85).translate(0,8,0),'Gold'],[new T.OctahedronGeometry(.26,0).translate(.12,8.05,0),'Star'],[new T.SphereGeometry(.3,8,6).translate(0,6.6,0),'Gold']);carve(kit,'Ribs',ribs)
 const barrel=(r,l,list=[])=>[[new T.CylinderGeometry(r,r*.82,l*.55,12).translate(0,l*.72,0),'Gold',3,'#ffd890'],[new T.CylinderGeometry(r*.72,r*.66,l*.5,12).translate(0,l*.24,0),'Night'],...[.45,.72,.985].map(t=>[new T.CylinderGeometry(r*1.16,r*1.16,r*.35,12).translate(0,l*t,0),'Gold']),[new T.CylinderGeometry(r*.92,r*.92,.06,12).translate(0,l*1.01,0),'Star'],...list]
 carve(kit,'Spyglass',barrel(.42,4.2).map(([g,...o])=>[g.rotateX(.95),...o]))
 carve(kit,'GreatGlass',barrel(1.45,15,[[new T.TorusGeometry(2,.16,5,18).rotateX(PI/2).translate(0,14.8,0),'Gold'],...[0,1,2,3].map(k=>[beam([cos(k*PI/2)*1.5,10,sin(k*PI/2)*1.5],[cos(k*PI/2)*2,14.8,sin(k*PI/2)*2],.16,.16),'Gold'])]).map(([g,...o])=>[g.rotateX(.86),...o]))
 const big=[];for(let k=0;k<12;k++){const a=k*TAU/12+PI/12;if(abs(((a+PI)%TAU)-PI)<.35)continue;big.push([horn([0,.3,.6,.9,1.2,1.45].map(t=>[sin(a)*6.55*cos(t),6.5*sin(t),cos(a)*6.55*cos(t)]),.24,.12,{rings:8,sides:4}),'Gold'])}carve(kit,'GreatRibs',big)
 carve(kit,'Crescent',[[crescent(1.5,.34),'Gold']]);carve(kit,'Spark',[[spark(1,.22),'Gold']])
 carve(kit,'Buttress',[[slab([[0,-1],[1.9,-1],[1.5,3.2],[.7,5.6],[.55,8.4],[0,9]],.9,.12),'RockTrim',2.4,'#b7a4e4'],[slab([[-.3,8.6],[.3,8.6],[0,11.2]],.5,.08),'Gold']])
 const cr=(r,l,t,a)=>[new T.CylinderGeometry(r*.62,r,l,6,1).toNonIndexed().translate(0,l/2-.5,0).rotateZ(t).rotateY(a),'Star'],tip=(r,l,t,a)=>[new T.ConeGeometry(r*.62,r*1.6,6,1).toNonIndexed().translate(0,l-.5+r*.8,0).rotateZ(t).rotateY(a),'Star'],P=[]
 for(const q of [[.85,5.4,.06,0],[.6,3.8,-.32,.6],[.55,3.2,.42,1.1],[.5,2.6,-.5,2.4],[.42,2.1,.62,3.4],[.4,1.7,-.7,4.4]])P.push(cr(...q),tip(...q));carve(kit,'Prism',P)
}
// Turning pieces stay out of the merged town, one mesh for each material.
function moving(kit,name){
 const by=new Map();for(const q of kit.parts.get(name)){if(!by.has(q.m))by.set(q.m,[]);by.get(q.m).push(q)}
 const group=new T.Group();for(const [m,list] of by){const p=[],n=[],c=[],i=[];for(const q of list){const o=p.length/3;p.push(...q.p);n.push(...q.n);for(let k=0;k<q.p.length/3;k++)c.push(...(q.c?q.c.slice(k*3,k*3+3):[1,1,1]));i.push(...Array.from(q.i,v=>v+o))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(i);group.add(new T.Mesh(g,kit.materials.get(m)))}
 return group
}
function cottage(j,h,x,z,a,s,n){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,a,s)
 j.lathe('UnevenBrick',0,-1,0,[[0,3.95,.7],[1.25,3.6,.85],[1.3,3.45],[4.7,3.3]],{sides:16,tile:2.7,tint:lilac});j.lathe('RockTrim',0,3.5,0,[[0,3.3],[.1,3.75],[.45,3.8],[.55,3.3]],{sides:16,tile:1.6,tint:plum});j.lathe('Gold',0,3.95,0,[[0,3.7],[.06,3.86],[.18,3.86],[.24,3.6]],{sides:16})
 j.lathe('Night',0,4,0,bulb,{sides:16});j.put('Ribs',0,4,0)
 j.put('DoorFrame_Round_Brick',0,0,3.36,0,{s:[1.2,1.05,1.5],tint:plum});j.put('Door_8_Round',-.6,.05,3.4,0,{s:[1.15,1.02,1.1],tint:'#8a7ae0'});j.put('Spark',0,3.15,3.6,0,{s:.5})
 for(const b of [-.95,.95,2,-2,PI]){j.put('Window_Thin_Round1',sin(b)*3.38,.95,cos(b)*3.38,b,{s:1.05});j.put('Spark',sin(b)*3.42,3,cos(b)*3.42,b,{s:.28})}
 for(const e of [-1,1]){j.put('Lantern_Wall',e*1.2,1.95,3.35,e*.3,{s:.9});glow(j,e*1.42,2.23,4.15,.1)}
 j.put('Spyglass',0,6,0,(n*1.7)%2-1,{s:[1.25,1.25,1.25]})
 // A low wing with its own small dome.
 const e=n%2?1:-1;j.lathe('UnevenBrick',e*3.3,-1,-1.9,[[0,1.9,.7],[3.3,1.65]],{sides:12,tile:2.7,tint:lilac});j.lathe('Gold',e*3.3,2.25,-1.9,[[0,1.65],[.05,1.9],[.24,1.9],[.3,1.6]],{sides:12});j.lathe('Night',e*3.3,2.5,-1.9,bulb.map(([v,r])=>[v*.46,r*.46]),{sides:12});j.put('Window_Thin_Round1',e*4.15,.4,-.5,e*.55,{s:.85})
 stack(j,h,x,z,a,[['Crate_Wooden',-e*3.1*s,3.9*s,.2],['Scroll_1',-e*3.1*s,3.9*s,.5],['Vase_4',e*2.6*s,4.2*s,.4,{s:1.2}],['Barrel',-e*4*s,2.7*s,1]].filter(q=>j.kit.parts.has(q[0])&&q[0]!=='Scroll_1'))
}
function observatory(j,h,x,z){
 const y=h(x,z)-.1;j.eave=null;j.frame(x,y,z,-.42)
 j.lathe('UnevenBrick',0,-1.2,0,[[0,7.5,.7],[1.7,7,.85],[1.8,6.7],[8.2,6.4]],{sides:20,tile:2.7,tint:lilac});for(const [t,r] of [[2.6,6.62],[6.2,6.4]]){j.lathe('RockTrim',0,t,0,[[0,r],[.12,r+.5],[.6,r+.55],[.75,r]],{sides:20,tile:1.6,tint:plum});j.lathe('Gold',0,t+.6,0,[[0,r+.5],[.05,r+.62],[.2,r+.62],[.25,r+.4]],{sides:20})}
 j.lathe('Night',0,6.9,0,[0,.2,.4,.6,.8,1,1.2,1.4,PI/2].map(t=>[6.5*sin(t),6.55*cos(t)+.001]),{sides:24});j.put('GreatRibs',0,6.9,0);j.lathe('Gold',0,13.2,0,[[0,.9],[.2,1],[.5,.5],[2.6,0]],{sides:8});j.put('Crescent',0,16.6,0,0,{s:.9})
 j.put('GreatGlass',0,7.6,.4,0);for(const e of [-1,1])j.put('Buttress',e*2.35,6.4,4.2,-PI/2,{s:[.9,.62,.9]})
 for(let k=0;k<10;k++){const a=k*TAU/10+PI/10;j.put('Buttress',sin(a)*6.35,0,cos(a)*6.35,a-PI/2,{s:[.8,.76,.9]})}
 j.put('DoorFrame_Round_Brick',0,-.1,6.95,0,{s:[2.2,1.75,2.4],tint:plum});for(const e of [-1,1])j.put('Door_8_Round',e*1.1,-.05,7.05,e>0?PI:0,{s:[1.08,1.7,1.1],tint:'#8a7ae0'});j.put('Spark',0,5,7.15,0,{s:.95})
 for(let k=1;k<10;k++){if(k===5)continue;const a=k*TAU/10;for(const t of [.4,3.7])j.put('Window_Thin_Round1',sin(a)*6.55,t,cos(a)*6.55,a,{s:1.2})}
 for(let i=0;i<3;i++)j.put('Stairs_Exterior_Straight_Center',(i-1)*1.75,-.5,8.2,0,{s:[1,.7,.9],tint:lilac});for(const e of [-1,1]){j.put('Lantern_Wall',e*1.75,2.2,6.8,0,{s:1.3});glow(j,e*1.75,2.6,8,.15)}
}
function crescentLamp(j,h,x,z,e,s=1){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,e>0?0:PI,s);j.lathe('UnevenBrick',0,-.4,0,[[0,.8,.7],[1.1,.6],[1.12,.78],[1.35,.74],[1.37,.2]],{sides:8,tile:2,tint:lilac});j.lathe('Night',0,.9,0,[[0,.34],[2,.2],[4.6,.15]],{sides:8});for(const t of [1.1,3,4.9])j.lathe('Gold',0,t,0,[[0,.2],[.06,.36],[.2,.36],[.26,.15]],{sides:8})
 j.put('Crescent',0,6.3,0,PI,{s:.95});j.lathe('Gold',-.2,6.35,0,[[0,.02],[.75,.02]],{sides:3});j.put('Prism',-.2,5.55,0,0,{s:[.42,.12,.42]});j.lathe('Star',-.2,5.6,0,[[0,0],[.5,.34],[1.05,0]],{sides:6})
}
const inlaid={key:'lanternreach',map:'UnevenBrick',glow:'totalEmissiveRadiance+=vec3(.5,.42,.9)*fire*(.25+.9*nightGlow);',paint:`
   // Midnight flagstones, a compass star in brass, and constellations let in with pale stone.
   vec3 g=texture2D(grain,vLay/3.1).rgb;vec2 m=vLay-vec2(${CX},${CZ});float gap=smoothstep(.12,.34,dot(g,vec3(.3,.5,.2))),r=length(m),a=atan(m.x,m.y);
   vec3 dye=mix(vec3(.62,.52,1.12),vec3(.86,.62,1.05),.5+.5*sin(vLay.x*.45+sin(vLay.y*.33)*2.));
   float p=abs(fract(a*8./6.2832+.5)-.5)*2.,q=abs(fract(a*8./6.2832)-.5)*2.,ray=max(step(r,1./mix(.116,.5,min(1.,p*1.5))),step(r,1./mix(.17,.5,min(1.,q*1.5))));
   float ring=smoothstep(.3,.2,abs(r-9.4))+smoothstep(.22,.12,abs(r-10.3))+smoothstep(.2,.1,abs(r-2.2));
   dye=mix(dye,vec3(.3,.26,.85),step(r,9.4)*.75);dye=mix(dye,vec3(1.5,1.2,1.75),ray*step(2.2,r)*.75);
   vec2 c=floor(vLay/2.4),w=fract(vLay/2.4)-.5;float s=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);w-=vec2(s-.5,fract(s*7.)-.5)*.5;w=abs(w);
   fire=smoothstep(.012,.0,min(w.x,w.y)*(.12+max(w.x,w.y)*1.4))*smoothstep(.3,.05,max(w.x,w.y))*step(.45,s)*step(9.8,r);
   vec3 brass=vec3(1.,.66,.22);diffuseColor.rgb=mix(g*dye*1.15,brass*(.5+.6*gap),min(1.,ring));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.9,.7),fire*.8);
   fire*=vPaved;diffuseColor.a=smoothstep(.05,.42,vPaved+.2*(gap-.5));`}
export async function raiseStarfall(scene,{height:h,road}){
 const a=await request(TOWN);if(!a)return null
 const kit=openKit(a),group=new T.Group();group.name='Lanternreach'
 for(const m of kit.materials.values())dressMaterial(m,{leaf:m.name==='Banner'?.03:0})
 forge(kit);skies(kit);parts(kit)
 const j=new Joiner(kit,h),turning=[];let n=0
 const spin=(name,x,y,z,s,turn)=>{const g=moving(kit,name);g.position.set(x,y,z);g.scale.setScalar(s);group.add(g);turning.push([g,turn])}
 for(const [kind,u,v,s=1,tu=0,tv=0] of layouts[3]){
  const x=CX+u,z=CZ+v,y=h(x,z)
  if(kind==='dome')cottage(j,h,x,z,atan2(tu-u,tv-v),s,n++)
  else if(kind==='observatory')observatory(j,h,x,z)
  else if(kind==='orrery'){
   j.eave=null;j.frame(x,y,z,0);j.lathe('UnevenBrick',0,-.8,0,[[0,2.9,.7],[1.2,2.7],[1.25,2.9],[1.6,2.85],[1.62,1.8],[2.3,1.6],[2.35,1.8],[2.7,1.75],[2.72,.3]],{sides:16,tile:2.6,tint:lilac});j.lathe('Gold',0,1.8,0,[[0,.9],[.3,.5],[2.6,.22],[3,.5],[3.2,.2]],{sides:10});for(let k=0;k<8;k++)j.put('Spark',sin(k*TAU/8)*2.9,.25,cos(k*TAU/8)*2.9,k*TAU/8,{s:.42})
   spin('Sunball',x,y+6.7,z,1,(g,t)=>g.rotation.set(0,t*.3,0));for(const [q,r,i] of [[.72,.5,0],[1,.32,1],[1.28,.2,2]])spin('Orbit',x,y+6.7,z,q,(g,t)=>{g.rotation.set(PI/2+.28*cos(i*2.1),.3*sin(i*2.1+1),t*r+i*2)})
  }else if(kind==='prisms'){j.eave=null;for(const [p,q,r,c] of [[0,0,1.3,0],[2,1.1,.75,2],[-1.9,.8,.8,4],[.4,-1.9,.6,1]]){const X=x+p,Z=z+q;j.frame(X,h(X,Z)-.2,Z,c);j.put('Prism',0,0,0,0,{s:r})}}
 }
 const [X,Z]=[CX+HANDS[0],CZ+HANDS[1]],Y=h(X,Z)-.3;j.eave=null;j.frame(X,Y,Z,0);j.put('Hands',0,0,0)
 spin('Fallen',X,Y+14.2,Z,1.05,(g,t)=>{g.rotation.set(t*.12,t*.21,0);g.position.y=Y+14.2+.25*sin(t*.8)});for(const [i,q] of [1.05,1.3].entries())spin('Hoop',X,Y+14.2,Z,q,(g,t)=>g.rotation.set(1.2+.35*i+.2*sin(t*.2),t*(i?-.3:.24)+i,0))
 for(const [u,v,s,c] of [[-11.5,3,.6,1],[11.8,-3,.7,3],[-10.8,-4.5,.45,5]]){const x=X+u,z=Z+v;j.frame(x,h(x,z)-.2,z,c);j.put('Prism',0,0,0,0,{s})}
 for(const d of [-1,1]){crescentLamp(j,h,CX+4.5*d,CZ+15,d,1.05);crescentLamp(j,h,CX+22.5*d,CZ-4.3,d,.9)}
 group.add(lay(kit,h,[CX,CZ],(x,z)=>starway(x,z,road),inlaid))
 const street=j.raise(group);scene.add(group);for(const [g,turn] of turning)turn(g,2)
 return {group,tick(time,camera,level){breeze.value=time;thin(street,camera,level);if(!calm())for(const [g,turn] of turning)turn(g,time)}}
}
