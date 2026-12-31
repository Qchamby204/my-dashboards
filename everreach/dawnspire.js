// Aurelane, the town of Dawnspire. White halls with sea-green roofs, two stone knights
// who cross their swords over the south road, and a sky-blue dragon resting round the
// castle's tower, facing the morning.
// Kit textures are by Quaternius (CC0). towns.js keeps the colliders and the
// plain version that shows until this loads.
import * as T from './three.js'
import {request} from './sculpt.js'
import {lightShader} from './light.js'
import {Joiner,thin,openKit,dressMaterial,breeze} from './joiner.js'
import {horn,slab,beam,sheet,carve,lay,yard,moving} from './carve.js'
import {TOWN,stack,forge,glow} from './hamlet.js'
import {layouts} from './towns.js'
import {raiseLair} from './lairs.js'
import {calm} from './settings.js'
const {PI,sin,cos,max,min,abs,sign,floor,hypot,atan2,sqrt}=Math,TAU=PI*2
const CX=270,CZ=90,sea='#7ff0d8',shade='#b9cfe4',pearl='#6fb4ee',amber='#ffd592'
export const OATH=[4,47]
export const dawnway=yard([CX,CZ])
const both=f=>[-1,1].flatMap(f)

function lights(kit){
 const marble=new T.MeshStandardMaterial({color:0xfff6e6,name:'Marble'}),scale=new T.MeshStandardMaterial({color:0xffffff,name:'Scale',side:T.DoubleSide}),dawn=new T.MeshStandardMaterial({color:0xffe9a8,name:'Dawn',emissive:0xffb63a,emissiveIntensity:1.15})
 // Cut stone: courses and joints on the upright faces, a few veins of gold.
 marble.onBeforeCompile=s=>{
  lightShader(s,'0.')
  s.vertexShader='varying vec3 vOld;varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOld=position;vFace=normal;')
  s.fragmentShader='varying vec3 vOld;varying vec3 vFace;float vein;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 q=vOld,f=abs(vFace);float across=f.x>f.z?q.z:q.x,row=floor(q.y/1.15),u=across/2.1+.5*mod(row,2.);vec2 w=vec2(fract(u),fract(q.y/1.15));float upright=1.-smoothstep(.45,.75,f.y);
   float e=min(min(w.x,1.-w.x)*2.1,min(w.y,1.-w.y)*1.15),aa=fwidth(q.y)+fwidth(across)+.012,joint=(1.-smoothstep(.02,.03+aa,e))*upright*min(1.,.05/aa*2.),lip=smoothstep(.03,.12,e);float s=fract(sin(dot(vec2(floor(u),row),vec2(12.98,78.2)))*43758.5);
   float n=sin(q.x*.8+2.*sin(q.y*.5+q.z*.3))*sin(q.z*.9+1.6*sin(q.y*.6));
   diffuseColor.rgb*=mix(vec3(.80,.87,.98),vec3(1.06,1.02,.95),smoothstep(-.6,.8,vFace.y+n*.5))*mix(1.,.9+.16*s,upright)*(1.-.42*joint);
   vec3 p=q*.42;p+=.7*sin(p.yzx*2.1+1.)+.25*sin(p.zxy*5.3);vein=(1.-smoothstep(.0,.028,abs(sin(p.x*1.3+p.y*.8+p.z*.6))))*step(.0,n);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.66,.24),vein*.75);}`)
 }
 // Rows of rounded scales with a sheen that shifts as you walk round.
 scale.onBeforeCompile=s=>{
  lightShader(s,'0.')
  s.vertexShader='varying vec2 vRow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRow=uv;')
  s.fragmentShader='varying vec2 vRow;float rimmed;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 q=vRow*vec2(6.5,5.);float col=floor(q.x);q.y+=.5*mod(col,2.);vec2 w=vec2(fract(q.x),fract(q.y)-.5);float d=length(vec2(w.x*.9,w.y*1.35)),edge=smoothstep(.5,.72,d),aa=min(1.,fwidth(q.x)*1.2);
   diffuseColor.rgb*=mix(mix(1.1,.52,edge),.86,aa);rimmed=smoothstep(.42,.5,d)*(1.-smoothstep(.5,.6,d))*(1.-aa);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.74,.32),rimmed*.7);}`)
   .replace('#include <emissivemap_fragment>','{float v=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=mix(vec3(.1,.5,.62),vec3(.9,.35,.6),smoothstep(.35,.95,v))*v*v*.42*diffuseColor.rgb+diffuseColor.rgb*.18*nightGlow;}')
 }
 dawn.onBeforeCompile=s=>{lightShader(s,'1.');s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=.62+1.1*nightGlow;')}
 for(const m of [marble,scale,dawn]){m.customProgramCacheKey=()=>'dawn'+m.name;dressMaterial(m);kit.materials.set(m.name,m)}
 marble.roughness=.5;marble.envMapIntensity=.8;scale.roughness=.32;scale.envMapIntensity=1.2;dawn.roughness=.2
}
const rays=(r,n,inner=.62,d=.2)=>{const p=[];for(let k=0;k<n*2;k++){const a=k*PI/n,q=k%2?r*inner:k%4?r*.84:r;p.push([sin(a)*q,cos(a)*q])}return slab(p,d,.05)}
// One feathered wing, spread from the root at zero toward +x.
const feathers=(n,size)=>{const list=[];for(let row=0;row<3;row++)for(let k=0;k<n-row*2;k++){const t=k/(n-1),a=1.25-t*1.75-row*.06,l=size*(1-.28*row)*(.62+.38*sin((1-t)*PI*.62)),g=slab([[-.09*size,0],[.09*size,0],[.12*size,l*.66],[.0,l],[-.1*size,l*.62]],.05,.03);g.rotateZ(a-PI/2);g.translate(size*(.12+.5*(1-t)*(1-row*.18)),size*.34*(1-t)*(1-row*.2),row*.09);list.push([g,row%2?'Gold':'Marble',3,row?undefined:'#ffffff'])}return list}
function parts(kit){
 const M='Marble',G='Gold'
 // An oathkeeper, facing +z, sword raised in both hands.
 const k=[],steel='#cfdcf2'
 k.push([sheet((r,c)=>{const a=c*TAU,R=(2.65-1.25*r**.8)*(1+.075*(1-r*.6)*sin(a*11)),front=max(0,cos(a))*.35*(1-r);return [sin(a)*R,1.9+r*6.4,cos(a)*(R*.86+front)]},8,44,{}),M,3,'#e6ecfa'])
 k.push([sheet((r,c)=>{const a=c*TAU,w=[1.4,1.62,2.05,2.15,1.5,.7][Math.round(r*5)],d=[1.1,1.25,1.5,1.4,1.05,.6][Math.round(r*5)],y=[8,9,10.6,12,12.9,13.3][Math.round(r*5)];return [sin(a)*w,y,cos(a)*d+.12*sin(r*PI)]},5,18,{}),M,3,steel])
 k.push([new T.TorusGeometry(1.36,.24,6,20).scale(1.06,1,.86).rotateX(PI/2).translate(0,8.1,0),G],[rays(.95,8,.55,.22).translate(0,10.9,1.55),G],[new T.SphereGeometry(.36,9,6).translate(0,10.9,1.72),'Dawn'],[slab([[-.75,0],[.75,0],[.95,-5.4],[0,-6],[-.95,-5.4]],.12,.05).rotateX(-.2).translate(0,8,1.32),M,3,'#5fc9b8'],[rays(.55,8,.5,.12).rotateX(-.2).translate(0,5,2.05),G])
 k.push([sheet((r,c)=>{const u=c*2-1,y=12.9-r*11,s=1.5+1.9*r;return [u*s,y,-1.05-1.9*r**1.3-.3*(1-u*u)+.2*r*sin(c*24)]},9,24,{both:true}),M,3,'#5fc9b8'])
 for(const e of [-1,1]){
  for(let q=0;q<3;q++)k.push([new T.SphereGeometry(1.35-.12*q,12,5,0,TAU,0,PI*.52).scale(1.15,.95,1.12).rotateZ(-e*(.42+.32*q)).translate(e*(2.25+.32*q),12.35-.5*q,.05),M,3,q%2?'#eef2ff':steel],[new T.TorusGeometry((1.35-.12*q)*1.12,.1,5,20).rotateX(PI/2).rotateZ(-e*(.42+.32*q)).translate(e*(2.25+.32*q),12.32-.5*q,.05),G])
  k.push([horn([[e*2.3,13.4,0],[e*3.3,14.4,-.1],[e*3.7,15.9,-.2]],.42,.04,{rings:7,sides:6,bands:2}),G],[horn([[e*2.9,13,.1],[e*4.2,13.5,0],[e*4.9,14.6,0]],.36,.04,{rings:7,sides:6,bands:2}),G])
  k.push([horn([[e*2.5,12,.2],[e*2.6,10.8,1.6],[e*1.7,11.6,2.9],[e*.35,12.7+.35*e,3.5]],.78,.56,{rings:10,sides:9,bands:3}),M,3,steel],[new T.SphereGeometry(.62,9,6).translate(e*.22,12.8+.4*e,3.45),M,3,'#e9eefb'],[new T.CylinderGeometry(.72,.62,.5,10).rotateX(PI/2).rotateY(e*-.8).translate(e*1.25,11.95,3),G],[new T.BoxGeometry(1,.7,2).translate(e*.95,2.2,2.35),M,3,steel])
  // Helm wings.
  for(let q=0;q<4;q++)k.push([slab([[-.13,0],[.15,0],[.22,1.5-.2*q],[-.02,2.1-.3*q],[-.16,1.3-.2*q]],.07,.03).rotateZ(-e*(.35+.3*q)).translate(e*(.92+.05*q),14.7-.16*q,-.1-.1*q),G])
 }
 k.push([new T.SphereGeometry(1.02,14,10).scale(.95,1.15,1.05).translate(0,14.45,.1),M,3,steel],[slab([[-.62,.2],[.62,.2],[.62,-.35],[.2,-1.3],[-.2,-1.3],[-.62,-.35]],.5,.08).translate(0,14.35,.9),M,3,'#eef2ff'],[new T.BoxGeometry(1.15,.16,.2).translate(0,14.62,1.24),'Dawn'],[new T.BoxGeometry(.14,.9,.3).translate(0,14.1,1.26),G],[slab([[-1.1,-.2],[.8,-.2],[1.1,.5],[.4,1.25],[-.8,1.3],[-1.7,.4]],.16,.06).rotateY(PI/2).translate(0,15.5,-.1),G])
 const sword=[[slab([[-.42,1],[.42,1],[.5,8.6],[0,10.2],[-.5,8.6]],.1,.12),M,3,'#ffffff'],[slab([[-.1,1],[.1,1],[.09,8],[0,8.8],[-.09,8]],.3,.02),'Dawn'],[slab([[-1.5,.85],[-1.1,.45],[0,.65],[1.1,.45],[1.5,.85],[0,1.2]],.36,.1),G],[new T.CylinderGeometry(.17,.17,2,8).translate(0,-.35,0),'WoodTrim',3,'#6a4a3a'],[new T.OctahedronGeometry(.42,0).translate(0,-1.45,0),'Dawn'],[new T.TorusGeometry(.42,.1,5,12).translate(0,-1.45,0),G]]
 for(const [g,...o] of sword)k.push([g.rotateY(PI/2).rotateX(.77).translate(0,12.7,3.5),...o])
 carve(kit,'Knight',k)
 carve(kit,'Halo',[[rays(2.5,16,.7,.14),G],[new T.TorusGeometry(1.55,.16,6,28),G],[new T.SphereGeometry(1.05,14,10).scale(1,1,.5),'Dawn'],...Array.from({length:8},(_,i)=>[new T.OctahedronGeometry(.24,0).translate(sin(i*PI/4)*2.95,cos(i*PI/4)*2.95,0),'Dawn'])])
 carve(kit,'Wing',feathers(8,2.2));carve(kit,'Sunburst',[[rays(1,12,.62,.12),G],[new T.SphereGeometry(.45,10,7).scale(1,1,.4),'Dawn']])
 carve(kit,'Pediment',[[slab([[-3.9,0],[3.9,0],[0,2.05]],.5,.05),M,3],[beam([-4.1,-.02,.1],[.05,2.25,.1],.3,.95),G],[beam([4.1,-.02,.1],[-.05,2.25,.1],.3,.95),G],[beam([-4.1,-.1,.1],[4.1,-.1,.1],.28,.95),G]])
 carve(kit,'Lancet',[[slab([[-.5,0],[.5,0],[.5,2.4],[0,3.5],[-.5,2.4]],.14,.02),'Dawn',3,'#a8f0ff'],...both(e=>[[beam([e*.55,-.1,.06],[e*.55,2.45,.06],.16,.3),G],[beam([e*.55,2.4,.06],[0,3.7,.06],.16,.3),G]]),[beam([-.66,-.1,.06],[.66,-.1,.06],.2,.42),G],[beam([0,0,.1],[0,3.3,.1],.07,.12),G]])
 carve(kit,'Merlon',[[slab([[-.5,0],[.5,0],[.5,1],[0,1.5],[-.5,1]],.5,.05),M]])
 carve(kit,'Standard',[[slab([[-.62,0],[.62,0],[.62,-2.5],[0,-3.2],[-.62,-2.5]],.05,.02),M,3,'#3fb7a6'],[slab([[-.42,-.2],[.42,-.2],[.42,-2.35],[0,-2.85],[-.42,-2.35]],.12,.01),M,3,'#74dcca'],[beam([-.8,.05,0],[.8,.05,0],.13,.16),G],[rays(.36,8,.55,.1).translate(0,-1.2,.08),G]])
 carve(kit,'Villa',[[new T.BoxGeometry(6.1,7,6.1).translate(0,2.6,0),M],[new T.BoxGeometry(6.6,1.7,6.6).translate(0,-.2,0),M,3,shade],...[.68,3.1,5.95].map(y=>[new T.BoxGeometry(6.5,.22,6.5).translate(0,y,0),G]),...both(e=>both(v=>[[new T.BoxGeometry(.8,6.1,.8).translate(e*2.85,3,v*2.85),M]]))])
 // The castle's plain masses.
 carve(kit,'Hall',[[new T.BoxGeometry(17,13.4,11).translate(0,5.7,-3),M],[new T.BoxGeometry(17.8,2.4,11.8).translate(0,.2,-3),M,3,shade],...[1.45,7.6,12.1].map(y=>[new T.BoxGeometry(17.7,.3,11.7).translate(0,y,-3),G]),[new T.BoxGeometry(17.9,.6,11.9).translate(0,11.75,-3),M],
  ...[-6.6,-3.5,3.5,6.6].map(u=>[slab([[0,-1],[1.3,-1],[1,4],[.55,7],[.5,11.4],[0,11.6]],.8,.06).rotateY(-PI/2).translate(u,0,2.45),M]),[new T.TorusGeometry(1.95,.26,6,26).translate(0,9.6,2.6),G],[new T.CylinderGeometry(1.85,1.85,.16,24).rotateX(PI/2).translate(0,9.6,2.56),'Dawn',3,'#a8f0ff'],...Array.from({length:8},(_,i)=>[beam([0,9.6,2.7],[sin(i*PI/4)*1.85,9.6+cos(i*PI/4)*1.85,2.7],.1,.1),G]),[rays(.7,8,.55,.12).translate(0,9.6,2.78),G]])
 // The dragon. Its body winds up the tower, and its head rests facing the square.
 const path=[[-8,9,4.2],[-6.8,12.6,2.6],[-4.6,13.2,3.2]],turns=1.9,n=18;for(let i=0;i<=n;i++){const t=i/n,a=-.75+t*turns*TAU,R=4.35-.3*t;path.push([sin(a)*R,13.4+t*7.6,cos(a)*R])}
 const end=path.at(-1),enda=-.75+turns*TAU;path.push([sin(enda+.5)*4.4,21.9,cos(enda+.5)*4.4]);path.push([1.6,23.6,5],[.6,25.4,6.4],[0,25.2,8.4])
 const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),thick=t=>t<.12?.12+t*5:t<.62?.72+.68*sin((t-.12)/.5*PI/2):1.4-.62*((t-.62)/.38)**1.1
 const d=[[horn(path,thick,0,{rings:96,sides:12}),'Scale',3,pearl]]
 for(let i=2;i<46;i++){const t=i/47,p=curve.getPoint(t),r=thick(t),out=new T.Vector3(p.x,0,p.z).normalize(),up=t>.86?new T.Vector3(0,1,-.4).normalize():out.multiplyScalar(.75).add(new T.Vector3(0,.8,0)).normalize(),s=.55+.75*sin(t*PI),tan=curve.getTangent(t),g=slab([[-.42,0],[.42,0],[-.35,1.25]],.08,.04);const side=new T.Vector3().crossVectors(tan,up).normalize(),u2=new T.Vector3().crossVectors(side,tan).normalize();g.scale(s,s,s);g.applyMatrix4(new T.Matrix4().makeBasis(tan,u2,side).setPosition(p.x+u2.x*r*.93,p.y+u2.y*r*.93,p.z+u2.z*r*.93));d.push([g,G])}
 d.push([horn([[0,25.3,7.4],[0,25.5,9.2],[0,25,11],[0,24.7,12.2]],q=>1.12-.55*q+.16*sin(q*PI*2.2),0,{rings:11,sides:12,flat:.86}),'Scale',3,pearl],[horn([[0,24.6,8.4],[0,24.2,10],[0,24.05,11.7]],.72,.34,{rings:7,sides:9}),'Scale',3,amber],[new T.SphereGeometry(.58,10,7).scale(1,.72,.8).translate(0,24.75,12.2),'Scale',3,pearl])
 for(const e of [-1,1]){
  d.push([new T.SphereGeometry(.24,8,6).scale(.7,1,1.2).translate(e*.92,25.75,9.6),'Dawn'],[horn([[e*.5,26.2,9.9],[e*1.05,26.2,9.5],[e*1.15,25.9,8.7]],.24,.1,{rings:5,sides:6}),G])
  d.push([horn([[e*.6,26,8.4],[e*1.3,27.2,6.8],[e*2,28.8,5.6],[e*1.8,30.4,5.2]],.42,.04,{rings:12,sides:7,bands:2}),G],[horn([[e*.95,25.4,8.2],[e*2,25.6,7],[e*2.9,26.5,6.2]],.3,.03,{rings:8,sides:6,bands:2}),G],[horn([[e*.85,24.6,8.8],[e*1.7,24.1,8],[e*2.4,24.3,7.2]],.24,.03,{rings:6,sides:5}),G],[horn([[e*.42,24.7,12.4],[e*1.3,24.3,13.2],[e*1.7,22.9,13],[e*1.4,21.7,13.3]],.09,.02,{rings:9,sides:4}),G],[new T.SphereGeometry(.12,6,4).translate(e*.26,25.05,12.55),'WoodTrim',3,'#2a2030'])
  for(let i=0;i<5;i++)d.push([new T.ConeGeometry(.09,.4,5).rotateX(PI).translate(e*(.5-.03*i),24.45,9.8+i*.5),M])
  // Wings: an arm, four long fingers and the skin between them.
  const S=[e*1.8,20.6,-3.9],E=[e*5,25.4,-5.2],W=[e*8.2,28.6,-4.2],F=[[e*17.4,30.6,-2.4],[e*16.6,24.6,-1.6],[e*13.2,20,-1.4],[e*8.6,17.6,-2],[e*3.4,17.2,-3.8]]
  d.push([horn([S,E,W],.75,.42,{rings:9,sides:8}),'Scale',3,pearl],[horn([W,[W[0]+e*.5,W[1]+1.4,W[2]+.4],[W[0]+e*.2,W[1]+2.5,W[2]+1.1]],.26,.03,{rings:5,sides:5}),G]);const bend=(i,t)=>{const a=i<4?W:E,b=F[i];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+1.7*sin(t*PI)*(i<4?1:.2),a[2]+(b[2]-a[2])*t+.9*sin(t*PI)]}
  for(let i=0;i<5;i++)d.push([horn([0,.35,.7,1].map(t=>bend(i,t)),.3,.05,{rings:9,sides:5}),i<4?'Scale':'Scale',3,amber])
  for(let i=0;i<4;i++)d.push([sheet((r,c)=>{const pull=1-.2*sin(c*PI)*r,A=bend(i,r*pull),B=bend(i+1,r*pull);return A.map((v,q)=>v+(B[q]-v)*c+(q===2?.5*sin(c*PI)*sin(r*PI):0))},8,5,{wide:1.2}),'Scale',3,i%2?'#f0b85e':'#ffd07a'])
 }
 for(let i=0;i<4;i++){const a=[.6,2.4,3.9,5.4][i],y=[15,17.4,16.2,19.2][i],s=sin(a),c=cos(a);for(let q=-1;q<2;q++)d.push([horn([[sin(a+q*.13)*4.2,y+.9,cos(a+q*.13)*4.2],[sin(a+q*.17)*4,y,cos(a+q*.17)*4],[sin(a+q*.17)*3.35,y-.9,cos(a+q*.17)*3.35]],.26,.05,{rings:5,sides:5}),G])}
 carve(kit,'Dragon',d)
}
function spire(j,x,z,r,y0,H,roof){
 j.lathe('Marble',x,y0,z,[[0,r*1.28],[1.2,r*1.16],[1.25,r],[H,r*.94]],{sides:14});for(const t of [1.2,H*.5,H-1.2])j.lathe('Gold',x,y0+t,z,[[0,r],[.05,r*1.13],[.28,r*1.13],[.34,r]],{sides:14});j.lathe('Marble',x,y0+H,z,[[0,r*.94],[.7,r*1.28],[1.7,r*1.3],[1.72,r*.6]],{sides:14})
 for(let k=0;k<7;k++){const a=(k+.5)*TAU/7;j.put('Merlon',x+sin(a)*r*1.2,y0+H+1.6,z+cos(a)*r*1.2,a,{s:[r*.42,.62,.6]})}
 j.lathe('RoundTilesBlue',x,y0+H+1.7,z,[[0,r*1.16],[roof*.16,r*.92],[roof*.5,r*.42],[roof,.07]],{sides:14,tile:1.9,tint:sea});j.lathe('Gold',x,y0+H+1.6+roof*.95,z,[[0,.12],[.12,.3],[.45,.3],[.6,.1],[2,0]],{sides:7});for(const a of [-.55,.55])j.put('Lancet',x+sin(a)*r*.98,y0+H*.62,z+cos(a)*r*.98,a,{s:[.62,.62,1]})
}
function keep(j,h){
 const x=CX+11,z=CZ-31,y=h(x,z);j.eave=null;j.frame(x,y,z,0);j.put('Hall',0,0,0)
 for(const i of [-1,1]){spire(j,i*8.33,2,2.35,-.6,14+(i>0?2:0),7.6);spire(j,i*7,-7.5,2,8,i>0?10:8,6.6)}
 for(let i=-5;i<=5;i++)for(const v of [2.4,-8.3])j.put('Merlon',i*1.4,12.2,v,0,{s:[.9,.95,1]});for(const u of [-5.05,5.05]){j.put('Lancet',u,2.7,2.56,0,{s:[1.35,1.25,1]});j.put('Lancet',u,8.2,2.56,0,{s:[1.1,.85,1]})}for(const u of [-8.55,8.55])for(const v of [-1.5,-4.5])for(const q of [2.4,8.2])j.put('Lancet',u,q,v,u>0?PI/2:-PI/2,{s:[1.1,.95,1]})
 for(const e of [-1,1]){j.put('Standard',e*2.75,7.3,2.95,0,{s:[1.6,1.6,1]});j.put('Wing',e*.7,7.1,3.1,e>0?0:PI,{s:[1.1,1.1,e>0?1:-1]});j.put('Lantern_Wall',e*2.25,2.6,3,0,{s:1.4});glow(j,e*2.25,3.02,4.3,.16)}
 j.put('DoorFrame_Round_Brick',0,-.1,2.75,0,{s:[2.9,2.1,3],tint:amber});for(const e of [-1,1])j.put('Door_8_Round',e*1.45,-.05,2.95,e>0?PI:0,{s:[1.42,2.05,1.3],tint:'#79d8c8'});j.put('Sunburst',0,6.55,3.3,0,{s:1.1});for(let i=0;i<4;i++)j.put('Stairs_Exterior_Straight_Center',(i-1.5)*1.75,-.35,4.3,0,{s:[1,.7,.9],tint:'#ffffff'})
 // The high tower, with the morning lamp under its roof.
 j.frame(x,y,z-2,0);j.lathe('Marble',0,10,0,[[0,3.35],[11.5,3]],{sides:18});for(const t of [12.4,17,21])j.lathe('Gold',0,t,0,[[0,3.05],[.06,3.5],[.34,3.5],[.4,3.05]],{sides:18});j.lathe('Marble',0,21.4,0,[[0,3],[.8,3.9],[1.5,3.95],[1.52,0]],{sides:18})
 for(let k=0;k<8;k++){const a=(k+.5)*TAU/8;j.lathe('Marble',sin(a)*3.2,22.8,cos(a)*3.2,[[0,.42],[.3,.3],[3.4,.26],[3.8,.45]],{sides:8})}j.lathe('Dawn',0,22.8,0,[[0,.4],[.9,1.35],[2.2,1.35],[3.6,.1]],{sides:8});j.lathe('Marble',0,26.4,0,[[0,3.1],[.1,4],[.8,4.1],[.9,3]],{sides:18});j.lathe('Gold',0,27.1,0,[[0,4],[.05,4.25],[.25,4.25],[.3,3.6]],{sides:18})
 j.lathe('RoundTilesBlue',0,27.3,0,[[0,4],[1.4,3.05],[4.6,1.5],[9.6,.12]],{sides:18,tile:2,tint:sea});j.lathe('Gold',0,36.5,0,[[0,.2],[.2,.5],[.7,.5],[.95,.16],[3.6,0]],{sides:8});j.put('Sunburst',0,40.6,0,0,{s:1.2})
 j.put('Dragon',0,0,0)
}
function villa(j,h,x,z,a,s,n){
 const y=h(x,z)+.1;j.eave=null;j.frame(x,y,z,a,s*.98);j.put('Villa',0,0,0);j.swap={RoundTiles:'RoundTilesBlue'};j.put('Roof_RoundTiles_6x6',0,6,0,0,{tint:sea});j.swap={};for(const k of [0,PI])j.put('Roof_Front_Brick6',0,6,k?-3:3,k,{tint:'#ffffff'})
 for(const [u,v,r] of [[3.06,1.5,PI/2],[3.06,-1.5,PI/2],[-3.06,1.5,-PI/2],[-3.06,-1.5,-PI/2],[1.5,-3.06,PI],[-1.5,-3.06,PI]])for(const [q,k] of [[1.05,.55],[3.4,.62]])j.put('Lancet',u,q,v,r,{s:[.95,k,1]});for(const u of [-2,2])j.put('Lancet',u,1.05,3.06,0,{s:[.85,.55,1]})
 j.put('DoorFrame_Round_Brick',0,-.05,3.1,0,{s:[1.2,1.05,1.5],tint:amber});j.put('Door_8_Round',-.6,0,3.12,0,{s:[1.15,1.02,1.1],tint:'#79d8c8'})
 j.lathe('Marble',0,-1,4.1,[[0,5],[.98,4.9],[1,0]],{sides:4,from:PI/4});for(const u of [-3.1,-1.35,1.35,3.1]){j.lathe('Marble',u,0,4.7,[[0,.44],[.25,.44],[.35,.3],[3.9,.25],[4.1,.42]],{sides:9});for(const t of [.25,3.95])j.lathe('Gold',u,t,4.7,[[0,.28],[.04,.44],[.2,.44],[.24,.26]],{sides:9})}
 j.lathe('Marble',0,4.2,4.1,[[0,4.95],[.5,4.95],[.52,0]],{sides:4,from:PI/4});j.put('Pediment',0,4.85,4.75,0,{s:[.98,.95,1.2]});j.put('Sunburst',0,5.6,5.25,0,{s:.62});for(const e of [-1,1])j.put('Wing',0,7,4.8,e>0?0:PI,{s:[.62,.62,e>0?.62:-.62]})
 const e=n%2?1:-1;spire(j,e*3.1,-2.4,1.15,-.8,7.6,4.6);for(const u of [-1,1]){j.put('Lantern_Wall',u*1.35,2.2,5,0,{s:.85});glow(j,u*1.35,2.46,5.75,.1);j.lathe('Marble',u*4.1,-.4,5.6,[[0,.5],[.7,.68],[.95,.72],[.97,.3]],{sides:9});j.lathe('Gold',u*4.1,.3,5.6,[[0,.66],[.04,.76],[.2,.76],[.24,.6]],{sides:9});j.put('Prop_Vine1',u*4.1,1.7,5.6,n,{s:.5})}
 stack(j,h,x,z,a,[[n%2?'Vase_2':'Vase_4',-e*3.3*s,5.9*s,.4,{s:1.2,tint:'#ffffff'}]])
}
function rotunda(j,h,x,z,s,turning,spin){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,0,s);j.lathe('Marble',0,-1,0,[[0,4.3],[1.2,4.1],[1.25,3.8],[1.5,3.75],[1.52,0]],{sides:20});j.lathe('Gold',0,.15,0,[[0,4],[.05,4.2],[.2,4.2],[.25,3.8]],{sides:20})
 for(let k=0;k<8;k++){const a=(k+.5)*TAU/8,u=sin(a)*3.15,v=cos(a)*3.15;j.lathe('Marble',u,.5,v,[[0,.46],[.3,.46],[.4,.3],[4.2,.26],[4.5,.46]],{sides:9});for(const t of [.8,4.75])j.lathe('Gold',u,t,v,[[0,.3],[.04,.46],[.2,.46],[.24,.28]],{sides:9})}
 j.lathe('Marble',0,5,0,[[0,3],[0,3.75],[.7,3.85],[.75,3.3]],{sides:20});j.lathe('Gold',0,5.65,0,[[0,3.7],[.05,4],[.25,4],[.3,3.4]],{sides:20});j.lathe('RoundTilesBlue',0,5.85,0,[[0,3.6],[1,3.35],[2.1,2.5],[2.9,1.3],[3.2,.4]],{sides:20,tile:1.9,tint:sea});j.lathe('Gold',0,9,0,[[0,.5],[.15,.62],[.5,.3],[2,0]],{sides:8})
 j.lathe('Marble',0,.5,0,[[0,1.2],[.7,.9],[.9,1.1],[1,0]],{sides:12});spin('Halo',x,y+3.1*s,z,.52*s,(g,t)=>g.rotation.y=t*.5)
}
function colonnade(j,h,x,z){
 for(let i=0;i<5;i++){const Z=z-8+i*4,y=h(x,Z);j.eave=null;j.frame(x,h(x,z),Z,0);const g=y-h(x,z);j.lathe('Marble',0,g-.8,0,[[0,.95],[1.4,.85],[1.45,.62],[1.7,.44]],{sides:10});j.lathe('Marble',0,g+.8,0,[[0,.4],[4.9-g,.33],[5.3-g,.62]],{sides:10});for(const t of [g+.75,5.8])j.lathe('Gold',0,t,0,[[0,.42],[.05,.64],[.25,.64],[.3,.4]],{sides:10})
  j.lathe('Marble',0,6.1,0,[[0,.62],[.9,.6],[.92,0]],{sides:4,from:PI/4});for(const e of [-1,1])j.put('Wing',0,7.35,0,e>0?PI/2:-PI/2,{s:[.42,.42,e>0?.42:-.42]});j.lathe('Dawn',0,7,0,[[0,.12],[.35,.36],[.7,.36],[1.1,0]],{sides:8});if(i%2)for(const e of [-1,1])j.put('Standard',e*.5,5.4,0,e*PI/2,{s:.95});if(i<4)j.put('Arcade',0,5.4,2,0)}
}
function lamp(j,h,x,z,e,s=1){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,0,s);j.lathe('Marble',0,-.4,0,[[0,.95],[.8,.85],[.85,.62],[1.3,.5],[1.35,.32],[4.7,.2]],{sides:10});for(const t of [1.25,3,4.6])j.lathe('Gold',0,t,0,[[0,.2],[.05,.42],[.2,.42],[.25,.18]],{sides:9})
 for(const d of [-1,1])j.put('Wing',d*.15,4.9,0,d>0?0:PI,{s:[.8,.8,d>0?.8:-.8]});j.lathe('Dawn',0,5.05,0,[[0,.1],[.3,.46],[.75,.52],[1.2,.36],[1.45,0]],{sides:10});j.lathe('Gold',0,4.85,0,[[0,.2],[.25,.5],[.35,.5],[.4,.3]],{sides:9});for(const d of [0,PI])j.put('Standard',0,4.3,d?-.36:.36,d,{s:.78})
}
const sunlit={key:'aurelane',map:'UnevenBrick',paint:`
   // Pale slabs cut square, a great sun in gold and sea glass, and worn edges.
   vec2 m=vLay-vec2(${CX},${CZ});vec3 g=texture2D(grain,vLay/4.).rgb;float r=length(m),a=atan(m.x,m.y),lum=dot(g,vec3(.35,.45,.2));
   vec2 c=vLay/vec2(1.9,1.25);c.x+=.5*mod(floor(c.y),2.);if(r<10.4){c=vec2(a*floor(4.+r*1.3)/3.14159*1.,r/1.25);}vec2 w=fract(c);float s=fract(sin(dot(floor(c),vec2(12.98,78.2)))*43758.5),e=min(min(w.x,1.-w.x)*1.7,min(w.y,1.-w.y)*1.2),gap=smoothstep(.03,.09,e);
   vec3 stone=mix(vec3(.56,.56,.57),vec3(.72,.65,.54),s)*(.8+.42*lum)*mix(.52,1.,gap);
   float p=abs(fract(a*16./6.2832+.5)-.5)*2.,q=abs(fract(a*8./6.2832)-.5)*2.,ray=max(step(r,1./mix(.108,.36,min(1.,p*1.35))),step(r,1./mix(.14,.36,min(1.,q*1.35))));
   float ring=smoothstep(.24,.15,abs(r-9.7))+smoothstep(.18,.1,abs(r-10.4))+smoothstep(.22,.13,abs(r-2.7));
   vec3 glass=vec3(.1,.44,.44)*(.75+.4*s)*mix(.6,1.,gap),gold=vec3(.85,.52,.14)*(.72+.35*s)*mix(.6,1.,gap);
   vec3 k=mix(stone,glass,step(r,9.7)*.8);k=mix(k,stone*1.08,ray*step(2.7,r));k=mix(k,gold,step(r,2.7)*.9);k=mix(k,vec3(1.,.68,.22),min(1.,ring));
   float worn=smoothstep(.35,.95,1.-vPaved+.3*sin(vLay.x*.9+sin(vLay.y))*sin(vLay.y*.8)+.2*(1.-gap));diffuseColor.rgb=mix(k,vec3(.62,.6,.42),worn*.55);
   diffuseColor.a=smoothstep(.05,.42,vPaved+.2*(gap-.6));`}
export async function raiseDawnspire(scene,{height:h,road}){
 const a=await request(TOWN);if(!a)return null
 const kit=openKit(a),group=new T.Group();group.name='Aurelane'
 for(const m of kit.materials.values())dressMaterial(m,{leaf:m.name==='Banner'?.03:0})
 forge(kit);lights(kit);parts(kit)
 carve(kit,'Arcade',[[sheet((r,c)=>{const t=r*PI,o=c<.5?0:1,R=1.62+(c===1||c===0?0:.42);return [(c<.4||c>.9?-.3:.3)*1,-1+sin(t)*R*1.05,cos(t)*R]},10,1,{both:true}),'Marble'],[horn([[0,-1,-1.75],[0,.35,-1.2],[0,.85,0],[0,.35,1.2],[0,-1,1.75]],.24,.24,{rings:12,sides:6}),'Gold'],[new T.BoxGeometry(.9,.55,4.1).translate(0,1.1,0),'Marble'],[new T.BoxGeometry(1.1,.16,4.2).translate(0,1.42,0),'Gold']])
 const j=new Joiner(kit,h),turning=[];let n=0
 const spin=(name,x,y,z,s,turn)=>{const g=moving(kit,name);g.position.set(x,y,z);g.scale.setScalar(s);group.add(g);turning.push([g,turn])}
 for(const [kind,u,v,s=1,tu=0,tv=0] of layouts[7]){
  const x=CX+u,z=CZ+v
  if(kind==='villa')villa(j,h,x,z,atan2(tu-u,tv-v),s,n++)
  else if(kind==='keep')keep(j,h)
  else if(kind==='rotunda')rotunda(j,h,x,z,s,turning,spin)
  else if(kind==='colonnade')colonnade(j,h,x,z)
 }
 const [X,Z]=[CX+OATH[0],CZ+OATH[1]],Y=h(X,Z);
 for(const e of [-1,1]){j.eave=null;j.frame(X+e*7.6,Y-.3,Z+e*.22,-e*PI/2,1.08);j.lathe('Marble',0,-1,0,[[0,3.6],[1.4,3.3],[1.45,2.95],[2.5,2.8],[2.55,3.05],[2.9,3],[2.92,0]],{sides:8,from:PI/8});j.lathe('Gold',0,1.55,0,[[0,2.8],[.05,3.12],[.22,3.12],[.27,2.8]],{sides:8,from:PI/8});j.put('Knight',0,0,0);j.put('Sunburst',0,.95,2.85,0,{s:.8})}
 spin('Halo',X,Y+18.1,Z,.8,(g,t)=>g.rotation.z=t*.15)
 for(const d of [-1,1]){lamp(j,h,CX+4.5*d,CZ+15,d,1.1);lamp(j,h,CX+22.5*d,CZ-4.3,d,.9)}
 group.add(lay(kit,h,[CX,CZ],(x,z)=>dawnway(x,z,road),sunlit))
 const lair=raiseLair(7,kit,j,h,[CX,CZ],group),street=j.raise(group);scene.add(group);for(const [g,turn] of turning)turn(g,1)
 return {group,tick(time,camera,level){breeze.value=time;lair(time,camera);thin(street,camera,level);if(!calm())for(const [g,turn] of turning)turn(g,time)}}
}
