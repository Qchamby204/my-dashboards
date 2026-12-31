// Greenhollow, the town of Thornwild. People live in acorns the size of towers under
// a tree with a face. The Antler King, grown out of root and thorn, bows over the
// south road, and the second heart of the forest beats behind its ribs.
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
const {PI,sin,cos,max,min,abs,floor,hypot,atan2,sqrt}=Math,TAU=PI*2
const CX=270,CZ=-90,moss='#9fb58a',root='#a87850',nut='#d99250',petal=['#ff8fb4','#ffd05a','#c78cff','#ff6a7a']
export const KING=[-1,43]
export const mossway=yard([CX,CZ])
const both=f=>[-1,1].flatMap(f),seeded=n=>abs(sin(n*127.1+9.2)*43758.5)%1

function growth(kit){
 const bark=new T.MeshStandardMaterial({color:0xffffff,name:'Bark'}),leaf=new T.MeshStandardMaterial({color:0xffffff,name:'Leaf',side:T.DoubleSide}),bloom=new T.MeshStandardMaterial({color:0xffffff,name:'Bloom',side:T.DoubleSide}),sap=new T.MeshStandardMaterial({color:0xbaff6a,name:'Sap',emissive:0x6cff2a,emissiveIntensity:1.2})
 // Long grain, and moss wherever rain settles.
 bark.onBeforeCompile=s=>{
  lightShader(s,'0.')
  s.vertexShader='varying vec3 vOld;varying float vTop;varying vec2 vGrain;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOld=position;vTop=normal.y;vGrain=uv;')
  s.fragmentShader='varying vec3 vOld;varying float vTop;varying vec2 vGrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 q=vOld;float a=q.x*2.3+q.z*2.1,g=abs(sin(a+1.3*sin(q.y*.55+a*.3)+.5*sin(q.y*1.7))),n=sin(q.x*1.2+2.*sin(q.y*.7))*sin(q.z*1.4+1.5*sin(q.x*.8+q.y*.5));
   float fleck=sin(q.x*7.+2.*sin(q.z*5.))*sin(q.y*8.+2.*sin(q.x*4.))*sin(q.z*7.);
   diffuseColor.rgb*=mix(.5,1.12,smoothstep(.0,.55,g))*(.92+.16*n)*mix(.75,1.12,smoothstep(-.8,.8,vTop));
   float m=smoothstep(.42,.66,vTop*.75+n*.4+fleck*.14+.1);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.35*smoothstep(.2,.45,vTop*.75+n*.4+.1)*(1.-m)),mix(vec3(.1,.24,.04),vec3(.36,.56,.1),smoothstep(-.7,1.1,fleck+n)),m*.95);}`)
 }
 leaf.onBeforeCompile=s=>{lightShader(s,'0.');s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.16;')}
 bloom.onBeforeCompile=s=>{lightShader(s,'0.');s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.18+.5*nightGlow);')}
 sap.onBeforeCompile=s=>{lightShader(s,'1.');s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=.75+.9*nightGlow;')}
 for(const m of [bark,leaf,bloom,sap]){m.customProgramCacheKey=()=>'thorn'+m.name;dressMaterial(m,{leaf:m===leaf?.05:0});kit.materials.set(m.name,m)}
 sap.roughness=.2
}
// Big painted leaves facing out from a ball, lit as one soft crown.
function clump(n,size,seed,wide=.42){
 const p=[],q=[],v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 for(let k=0;k<n;k++){
  const y=1-1.75*(k+.5)/n,t=k*2.39996+seed,r=sqrt(max(0,1-y*y)),R=.72+.3*seeded(k*3+seed);v.set(cos(t)*r,y,sin(t)*r);a.set(-sin(t),0,cos(t)).applyAxisAngle(v,(seeded(k+seed*7)-.5)*2.4);b.crossVectors(v,a).normalize()
  const l=size*(.75+.6*seeded(k*5+seed)),w=l*wide,o=v.clone().multiplyScalar(R),up=b.multiplyScalar(-1).addScaledVector(v,.45).normalize()
  const root=o.clone().addScaledVector(up,-l*.5),tip=o.clone().addScaledVector(up,l*.5).addScaledVector(v,-l*.18),L=o.clone().addScaledVector(a,w).addScaledVector(v,-l*.1),Q=o.clone().addScaledVector(a,-w).addScaledVector(v,-l*.1),mid=o.clone().addScaledVector(v,l*.06)
  for(const [A,B,C] of [[root,L,mid],[L,tip,mid],[tip,Q,mid],[Q,root,mid]])for(const e of [A,B,C]){p.push(e.x,e.y,e.z);c.copy(v).multiplyScalar(.8).add(e).normalize();q.push(c.x,c.y,c.z)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));return g
}
// A flower: petals folded round a glowing middle.
const flower=(r,n=6)=>{const p=[],m=[0,.12*r,0];for(let k=0;k<n;k++){const a=k*TAU/n,w=PI/n*1.05,at=(q,d,y)=>[sin(a+q)*d*r,y*r,cos(a+q)*d*r],A=at(-w,.55,.16),B=at(w,.55,.16),C=at(0,1,.42),D=at(0,.55,.05);p.push(...m,...A,...D,...m,...D,...B,...A,...C,...D,...D,...C,...B)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
function parts(kit){
 const B='Bark',g=[],dark='#7d5638',pale='#c79a6c'
 for(const [k,s] of [3,17,41].entries())carve(kit,'Clump'+k,[[clump(40,.72,s),'Leaf']])
 carve(kit,'Flower',[[flower(1),'Bloom'],[new T.IcosahedronGeometry(.2,0).toNonIndexed().translate(0,.2,0),'Sap']])
 // The Antler King. Twisted strands make every limb.
 const twist=(pts,r0,r1,n,turn,wide,colour,o={})=>{const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),F=path.computeFrenetFrames(9,false);for(let s=0;s<n;s++){const list=[];for(let k=0;k<=9;k++){const t=k/9,at=path.getPoint(t),a=s*TAU/n+turn*t,R=wide*(1-t)+wide*(r1/r0)*t;list.push([at.x+(F.normals[k].x*cos(a)+F.binormals[k].x*sin(a))*R,at.y+(F.normals[k].y*cos(a)+F.binormals[k].y*sin(a))*R,at.z+(F.normals[k].z*cos(a)+F.binormals[k].z*sin(a))*R])}g.push([horn(list,r0,r1,{rings:o.rings||12,sides:o.sides||6}),B,3,s%2?colour:dark])}}
 for(const e of [-1,1]){
  for(const [z,lean] of [[5,.6],[-5.6,-.7]]){twist([[e*2.4,12.6,z-lean],[e*4.2,9.2,z+lean],[e*4.9,6.2,z+lean*.9],[e*5.6,3,z-lean*.5],[e*5.9,-.3,z]],.86,.5,3,2.6,.68,root);g.push([new T.ConeGeometry(1.25,2.1,7).translate(e*5.95,.3,z+.15),B,3,'#5c4432']);for(let k=0;k<4;k++){const a=k*1.7+e;g.push([horn([[e*5.9,.5,z],[e*5.9+sin(a)*1.5,.3,z+cos(a)*1.5],[e*5.9+sin(a)*2.6,-.6,z+cos(a)*2.6]],.4,.1,{rings:5,sides:5}),B,3,root])}
   g.push([new T.SphereGeometry(1.8,9,7).scale(1,1.15,1.1).translate(e*2.7,12.4,z-lean),B,3,root]);for(let k=0;k<4;k++)g.push([horn([[e*(3.6+k*.45),10.4-k*1.9,z+lean],[e*(4.6+k*.42),11-k*1.9,z+lean*1.6],[e*(5.4+k*.4),12-k*1.9,z+lean*1.6]],.17,.02,{rings:4,sides:4}),B,3,pale])}
  // An open cage of ribs.
  for(let k=0;k<7;k++){const z=-4.4+k*1.35,w=1-.03*(k-3)**2;g.push([horn([[0,14.7,z],[e*2.9*w,14,z+.2],[e*3.7*w,11.6,z+.5],[e*2.7*w,9.1,z+.4],[e*.7,8.3,z+.1]],.42,.17,{rings:11,sides:6}),B,3,k%2?root:pale])}
  // Antlers, as wide as a house.
  const main=[[e*.8,13.6,12.2],[e*3.4,15.6,11],[e*7.4,17.7,10.4],[e*10.6,21.4,11.2],[e*11,25.8,12.6],[e*9.2,29,14]];g.push([horn(main,.86,.12,{rings:20,sides:8}),B,3,pale])
  for(const [i,to,r] of [[1,[[e*3.6,19,12.4],[e*2.8,22,13.6]],.5],[2,[[e*6.8,21.6,11.6],[e*5.6,25.4,12.8],[e*5.8,27.6,13.6]],.58],[2,[[e*9.8,17.4,12.4],[e*12.6,18.6,14.4]],.44],[3,[[e*13.2,22.6,11.6],[e*15.4,25.6,12.4]],.5],[4,[[e*13,28,12.4],[e*13.6,30.6,13]],.4],[1,[[e*2.2,16.8,13.6],[e*.9,18.4,15]],.36]])g.push([horn([main[i],...to],r,.05,{rings:9,sides:6}),B,3,pale])
  // Face, ears and lit eyes.
  g.push([new T.SphereGeometry(.42,9,6).scale(.6,1,1.15).translate(e*1.22,12.1,14.1),'Sap'],[horn([[e*.7,13.1,13.4],[e*1.45,12.95,14.1],[e*1.5,12.2,15.1]],.34,.14,{rings:6,sides:5}),B,3,dark],[horn([[e*1.2,13,12.2],[e*2.9,13.7,11.8],[e*4.6,13.1,11.8]],.62,.05,{rings:8,sides:6,flat:.42}),B,3,root],[new T.SphereGeometry(.2,6,4).translate(e*.42,9.35,17.35),B,3,'#2a1c14'])
 }
 twist([[0,14.6,-7.4],[0,15.1,-3],[0,14.9,1.5],[0,14.5,5.2]],.8,.95,3,3,.55,root);twist([[0,14.2,4.4],[0,15.2,7.4],[0,14.6,10.2],[0,13,12.2]],1.25,.85,4,2.8,.95,root)
 g.push([horn([[0,13.4,11.4],[0,12.5,13.4],[0,10.8,15.6],[0,9.3,17.2]],1.62,.62,{rings:9,sides:10}),B,3,pale],[horn([[0,11.4,12.4],[0,10.4,14],[0,9,16.2]],.95,.45,{rings:7,sides:8}),B,3,dark],[new T.SphereGeometry(.62,9,6).scale(1,.75,.8).translate(0,9.5,17.4),B,3,'#4a3324'])
 for(let k=0;k<6;k++)g.push([horn([[(k-2.5)*.25,10-.25*k%1,15.4-k*.6],[(k-2.5)*.4,8.6,15.2-k*.6],[(k-2.5)*.35,7.2-.5*(k%3),15-k*.5]],.2,.03,{rings:5,sides:4}),B,3,'#7f9a4e'])
 g.push([horn([[0,14.6,-7.2],[0,14.2,-8.8],[0,12,-9.6]],.7,.12,{rings:6,sides:6}),B,3,root])
 carve(kit,'King',g)
 carve(kit,'Heart',[[(()=>{const g=new T.SphereGeometry(1.5,14,11),P=g.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),y=P.getY(k),z=P.getZ(k);P.setXYZ(k,x*1.02,y*1.05+abs(x)*.5-.2-.25*max(0,-y),z*.8)}g.computeVertexNormals();return g})(),'Sap'],...both(e=>[[horn([[e*.5,1.6,0],[e*.7,2.6,.2],[e*.3,3.4,0]],.32,.2,{rings:5,sides:6}),'Sap']])])
 // An acorn on roots, its cap of scales, and the deck around its waist.
 const a=[];a.push([new T.LatheGeometry([[0,-.8],[2.6,-.8],[2.9,.4],[3.45,2.2],[3.6,4.2],[3.35,6.2],[2.9,7.6]].map(([r,y])=>new T.Vector2(r,y)),18),B,3,nut]);for(let k=0;k<7;k++){const t=.55+k*(TAU-1.1)/6,c=cos(t),s=sin(t);a.push([horn([[s*2.9,2.4,c*2.9],[s*3.9,.9,c*3.9],[s*5.2,-.7,c*5.2]],.62,.2,{rings:6,sides:6}),B,3,root])}
 a.push([new T.CylinderGeometry(4.25,4.05,.24,18).translate(0,5.15,0),'WoodTrim',3,'#b9885a']);for(let k=0;k<12;k++){const t=(k+.5)*TAU/12,n=t+TAU/12,A=[sin(t)*4.1,cos(t)*4.1],C=[sin(n)*4.1,cos(n)*4.1];a.push([beam([A[0],5.1,A[1]],[A[0],6.15,A[1]],.17,.17),B,3,root]);if(k%3)a.push([beam([A[0],6.1,A[1]],[C[0],6.1,C[1]],.14,.14),B,3,pale])}
 for(let k=0;k<5;k++){const t=k*TAU/5+.6;a.push([horn([[sin(t)*3.3,3.6,cos(t)*3.3],[sin(t)*3.9,4.4,cos(t)*3.9],[sin(t)*4,5.1,cos(t)*4]],.2,.16,{rings:4,sides:5}),B,3,root])}
 const scale=[];for(let r=0;r<6;r++){const n=[17,16,14,12,9,5][r],y=[7.3,8.15,9,9.8,10.5,11.05][r],R=[4.05,4.12,3.75,3.05,2.1,1.05][r],w=TAU/n*R*.62;for(let k=0;k<n;k++){const t=(k+(r%2)/2)*TAU/n,q=slab([[-w,.62],[w,.62],[w*.92,-.35],[0,-.95],[-w*.92,-.35]],.1,.07);q.rotateX(-.35-.17*r);q.translate(0,y,R);q.rotateY(t);scale.push([q,B,3,(k*7+r*3)%5<2?'#9c7038':(k+r)%2?'#86602f':'#b08444'])}}
 a.push(...scale,[new T.LatheGeometry([[4.05,6.95],[3.95,8.2],[3.3,9.6],[1.9,10.9],[0,11.5]].map(([r,y])=>new T.Vector2(r,y)),16),B,3,'#6b4c28'],[new T.LatheGeometry([[2.7,7.3],[4.05,6.95]].map(([r,y])=>new T.Vector2(r,y)),16),B,3,'#5a4022'],[horn([[0,11,0],[.1,12.3,0],[.7,13.5,.1],[1.7,13.9,.2]],.42,.24,{rings:7,sides:7}),B,3,root])
 carve(kit,'Acorn',a)
 // A tree with a face. Its mouth is the door.
 const t=[];t.push([sheet((r,c)=>{const q=c*TAU,y=-1+r*15.5,b=5.4-2.6*min(1,r*1.25)**.7+1.1*max(0,r-.78)/.22,l=1+(.13-.05*r)*sin(q*6+r*2.6)+.05*sin(q*11-r*3),f=max(0,cos(q))**6*(r>.42&&r<.62?.5:0);return [sin(q)*b*l,y,cos(q)*(b*l+f)]},16,42),B,3,root])
 for(let k=0;k<9;k++){const q=.62+k*(TAU-1.24)/8,s=sin(q),c=cos(q);t.push([horn([[s*4,3.6,c*4],[s*5.6,1.6,c*5.6],[sin(q+.15)*7.6,.4,cos(q+.15)*7.6],[sin(q+.1)*9.4,-1.1,cos(q+.1)*9.4]],1.25,.3,{rings:8,sides:7}),B,3,k%2?root:dark])}
 for(const e of [-1,1]){t.push([new T.SphereGeometry(.85,10,7).scale(1.1,.62,.5).rotateZ(e*.22).translate(e*1.55,9.2,3.05),'Sap'],[horn([[e*.35,9.7,3.9],[e*1.6,10.5,3.75],[e*3.1,11.4,2.4]],.72,.2,{rings:8,sides:7}),B,3,dark],[horn([[e*.6,8.6,3.6],[e*1.7,8.25,3.6],[e*2.7,8.9,2.7]],.34,.12,{rings:6,sides:5}),B,3,dark],[horn([[e*.5,6.4,4.4],[e*2,6.7,4.5],[e*3.4,5.3,4],[e*4.1,3.4,3.7]],.62,.14,{rings:9,sides:7}),B,3,pale],[horn([[e*2.4,-.4,5.2],[e*2.5,3,5],[e*1.4,5.2,4.8],[0,5.9,4.8]],.5,.46,{rings:10,sides:7}),B,3,dark])}
 t.push([horn([[0,9.9,3.6],[0,8.4,4.3],[0,7.1,4.9],[0,6.7,4.4]],.5,.72,{rings:7,sides:8}),B,3,pale],[slab([[-2.2,-.5],[2.2,-.5],[2.2,3],[1.2,4.9],[0,5.6],[-1.2,4.9],[-2.2,3]],.3,.02).translate(0,0,4.35),'Sap',3,'#e6ff9a'])
 for(let k=0;k<9;k++){const q=k*TAU/9+.2,s=sin(q),c=cos(q),h=17.5+2*sin(k*2.3);t.push([horn([[s*2,12.4,c*2],[s*3.8,14.4,c*3.8],[s*6.2,h-1.4,c*6.2],[s*8.4,h,c*8.4]],1.15,.3,{rings:9,sides:7}),B,3,k%2?root:dark])}
 carve(kit,'Elder',t)
 // A curled fern for a lamp post, and creepers.
 const curl=[];for(let k=0;k<=14;k++){const a=-1.6+k*.62,r=1.25*(1-k/17);curl.push([1.25+-cos(a+1.6)*r*1,5.2+sin(a+1.6)*r,0])}carve(kit,'Frond',[[horn([[0,-.4,0],[-.25,1.8,0],[-.1,3.8,0],...curl],.32,.1,{rings:34,sides:7}),B,3,'#7fae48'],...Array.from({length:9},(_,k)=>[horn([[-.2,1+k*.45,0],[-.8,1.4+k*.45,.35*(k%2?1:-1)],[-1.25,1.25+k*.45,.6*(k%2?1:-1)]],.1,.02,{rings:4,sides:4}),B,3,'#8fc458'])])
 carve(kit,'Bud',[[new T.SphereGeometry(.42,9,7).scale(1,1.25,1),'Sap'],...Array.from({length:5},(_,k)=>[horn([[0,.75,0],[sin(k*TAU/5)*.5,.4,cos(k*TAU/5)*.5],[sin(k*TAU/5)*.55,-.35,cos(k*TAU/5)*.55]],.14,.05,{rings:4,sides:5,flat:.5}),B,3,'#6da23e'])])
}
const greens=['#3f8f34','#5aa83a','#2f7a3c','#86bc3c']
const crown=(j,x,y,z,r,k,tint)=>j.put('Clump'+k%3,x,y,z,k*1.3,{s:[r*1.08,r*.86,r*1.08],tint:tint||greens[k%4]})
function acorn(j,h,x,z,a,s,n){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,a,s);j.put('Acorn',0,0,0)
 j.put('DoorFrame_Round_WoodDark',0,-.05,2.98,0,{s:[1.25,1.08,2]});j.put('Door_8_Round',-.62,0,3.1,0,{s:[1.2,1.05,1.2],tint:'#7fc46a'});for(const b of [-.8,.8]){j.put('Window_Thin_Round1',sin(b)*3.36,1.25,cos(b)*3.36,b,{s:1.05});j.put('Window_Wide_Round1',sin(b*1.9)*3.6,2.6,cos(b*1.9)*3.6,b*1.9,{s:.85})}j.put('Window_Wide_Round1',0,5.4,3.45,0,{s:.95})
 for(const e of [-1,1]){j.put('Bud',e*1.45,2.55,3.75,0,{s:.55});j.put('Flower',e*2.3,5.35,3.7,n+e,{s:.75,rx:.7,tint:petal[(n+(e>0))%4]})}
 for(let k=0;k<5;k++){const t=k*TAU/5+n;crown(j,sin(t)*4.35,5.3+.3*sin(k*3),cos(t)*4.35,1.15,k+n);j.put('Flower',sin(t+.25)*4.75,5.9,cos(t+.25)*4.75,k,{s:.5,rx:.5*cos(t),rz:-.5*sin(t),tint:petal[(k+n)%4]})}
 crown(j,1.9,13.9,.3,1.25,n+1);crown(j,.4,12.2,.4,.9,n+2)
 j.put('Stairs_Exterior_Straight_Center',0,-.55,4.2,0,{s:[1.1,.8,.8],tint:moss});stack(j,h,x,z,a,[['Bucket_Wooden_1',-2.5*s,4.9*s,.3,{s:1.3}],['Barrel_Apples',2.7*s,5*s,1]])
}
function elder(j,h,x,z){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,-.42);j.put('Elder',0,0,0)
 for(const e of [-1,1])j.put('Door_8_Round',e*1.42,-.1,4.95,e>0?PI:0,{s:[1.4,1.95,1.3],tint:'#8fcf6a'})
 for(let k=0;k<9;k++){const q=k*TAU/9+.2,H=17.5+2*sin(k*2.3);crown(j,sin(q)*8.4,H+1.2,cos(q)*8.4,4.3,k);crown(j,sin(q+.35)*5.4,H+3.9,cos(q+.35)*5.4,3.6,k+1)}crown(j,0,23.6,0,5,3,'#7cb840');crown(j,2.5,21.4,3.4,4,1);crown(j,-2.8,21.4,2.4,4,2)
 for(let k=0;k<8;k++){const q=k*2.4,r=4.4-.12*k,Y=2.2+k*1.35;j.put('Flower',sin(q)*r,Y,cos(q)*r,q,{s:.75,rx:1.1*cos(q),rz:-1.1*sin(q),tint:petal[k%4]})}for(let k=0;k<7;k++){const q=k*TAU/7+.5,L=2.4+1.6*seeded(k);j.lathe('Bark',sin(q)*8,16-L,cos(q)*8,[[0,.06],[L+1.5,.06]],{sides:4,tint:'#6d8f3c'});j.put('Bud',sin(q)*8,15.6-L,cos(q)*8,k,{s:1.1})}
 for(let i=0;i<3;i++)j.put('Stairs_Exterior_Straight_Center',(i-1)*1.75,-.45,6.3,0,{s:[1,.65,.9],tint:moss});for(let k=0;k<5;k++)j.put('Clump'+k%3,(k<2?-1:1)*(3.9+k*.5),.5,5-k*.5,k,{s:.9,tint:greens[k%4]})
}
function toadstool(j,h,x,z,s,n){
 const cap=['#d8344a','#b03ad0','#f07a2a'][n%3];for(const [u,v,q,lean] of [[0,0,1,0],[2.7,1.5,.42,.16],[-2.2,2.3,.32,-.2],[-2.5,-1.7,.5,-.1],[1.2,-2.8,.28,.1]]){
  const X=x+u*s,Z=z+v*s;j.eave=null;j.frame(X,h(X,Z)-.1,Z,n+u,s*q)
  j.lathe('Bloom',0,-.4,0,[[0,1.6],[.7,1.25],[2.6,.92],[4.6,1]],{sides:12,tint:'#f4e6c8'});j.lathe('Bloom',0,3.2,0,[[0,1],[-.2,1.6],[-.5,1.75],[-.1,1.1],[.2,.95]].reverse(),{sides:14,tint:'#fff2d8'})
  j.lathe('Sap',0,4.1,0,[[-.1,3.5],[.1,2.4],[.25,.8]],{sides:18,tint:'#d8ffb0'});j.lathe('Bloom',0,3.85,0,[[0,3.75],[.35,4],[1.2,3.7],[2.1,2.7],[2.7,1.3],[2.9,0]],{sides:18,tint:cap})
  for(let k=0;k<11;k++){const a=k*2.4,r=.7+3*sqrt(k/11),Y=3.85+2.9*sqrt(max(0,1-(r/4.05)**2))**.9;j.lathe('Bloom',sin(a)*r,Y-.08,cos(a)*r,[[0,.42-.02*k],[.14,.3],[.2,0]],{sides:7,tint:'#fff6dc'})}}
}
function king(j,h){
 const [x,z]=[CX+KING[0],CZ+KING[1]];j.eave=null;j.frame(x,h(x,z)-.2,z,0,.9);j.put('King',0,0,0)
 for(const e of [-1,1])for(const [k,[u,y,v,r]] of [[2.8,22.4,13.6,1.5],[5.8,28,13.6,1.9],[12.8,19,14.6,1.4],[15.4,26,12.4,1.7],[13.6,31,13,1.6],[9.1,29.6,14.1,1.9],[11.2,24,12.2,1.3],[7.6,18.4,10.4,1.2]].entries()){crown(j,e*u,y,v,r,k,k%3===1?'#a6cc46':undefined);j.put('Flower',e*u+.5,y+r*.55,v+r*.75,k,{s:1,rx:.95,tint:petal[(k+(e>0))%4]});if(k%2)j.put('Flower',e*u-.9,y-.2,v+r*.95,k,{s:.8,rx:1.3,tint:petal[(k+1)%4]});if(k<5){j.lathe('Bark',e*u,y-2.9,v,[[0,.05],[2.4,.05]],{sides:3,tint:'#6d8f3c'});j.put('Bud',e*u,y-3.3,v,k,{s:1.15})}}
 // A mane of leaves down the neck and back.
 for(let k=0;k<10;k++){const t=k/9,Z=10.6-t*17.5,Y=15.5+(Z>5?.6*sin((Z-5)/6*PI):0);crown(j,.5*sin(k*2.4),Y,Z,1.35+.35*sin(t*PI),k);if(k%2)j.put('Flower',1.1*sin(k*4),Y+1.1,Z,k,{s:.72,rx:.2,tint:petal[k%4]})}
 for(const e of [-1,1])for(const v of [5,-5.6]){crown(j,e*3.4,13.6,v,1.6,floor(v)+9);crown(j,e*5.9,.7,v-1.3,.8,2)}
}
function lamp(j,h,x,z,e,s=1){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,e>0?PI:0,s);j.lathe('UnevenBrick',0,-.4,0,[[0,.85,.7],[1,.62],[1.02,.8],[1.25,.76],[1.27,.2]],{sides:8,tile:2,tint:moss});j.put('Frond',0,.7,0);j.lathe('Bark',2.4,4.6,0,[[0,.04],[1.3,.04]],{sides:3,tint:'#7fae48'});j.put('Bud',2.4,4,0,0,{s:1.25});crown(j,0,1,0,.75,1);j.put('Flower',.5,1.5,.5,1,{s:.45,tint:petal[e>0?0:1]})
}
const mossy={key:'greenhollow',map:'UnevenBrick',glow:'totalEmissiveRadiance+=vec3(.35,1.,.25)*fire*(.35+1.1*nightGlow);',paint:`
   // Old stones held together by moss, with a root spiral and spots of lit fungus.
   vec3 g=texture2D(grain,vLay/3.1).rgb;vec2 m=vLay-vec2(${CX},${CZ});float gap=smoothstep(.12,.36,dot(g,vec3(.3,.5,.2))),r=length(m),a=atan(m.x,m.y);
   vec3 dye=mix(vec3(.82,.98,.78),vec3(1.05,.96,.74),.5+.5*sin(vLay.x*.5+sin(vLay.y*.36)*2.));
   float w=abs(fract(a*5./6.2832+r*.11+.03*sin(r*2.3))-.5),arm=smoothstep(.13,.07,w*min(1.,r*.3))*step(2.2,r)*step(r,10.2)*step(.06,w+.06),ring=smoothstep(.4,.28,abs(r-10.4+.18*sin(a*9.)))+smoothstep(.3,.2,abs(r-2.4+.1*sin(a*5.)));
   vec3 wood=vec3(.42,.25,.12)*(.75+.35*abs(sin(r*5.+a*12.)));vec3 c=mix(g*dye*1.12,wood,min(1.,max(arm,ring))*.92);
   float n=sin(vLay.x*.9+2.*sin(vLay.y*.7))*sin(vLay.y*1.1+vLay.x*.3),grow=smoothstep(.25,.8,(1.-gap)*.75+n*.3+(1.-vPaved)*.9);
   c=mix(c,mix(vec3(.12,.27,.04),vec3(.34,.52,.1),.5+.5*sin(vLay.x*5.)*sin(vLay.y*6.+n*3.)),grow*.9);
   vec2 q=floor(vLay*1.4),v=fract(vLay*1.4)-.5;float s=fract(sin(dot(q,vec2(12.98,78.2)))*43758.5);v-=vec2(s-.5,fract(s*7.)-.5)*.6;fire=smoothstep(.1,.03,length(v)*(1.+s))*step(.8,s)*vPaved;
   diffuseColor.rgb=mix(c,vec3(.8,1.,.55),fire);diffuseColor.a=smoothstep(.05,.42,vPaved+.2*(gap-.5));`}
export async function raiseThornwild(scene,{height:h,road}){
 const a=await request(TOWN);if(!a)return null
 const kit=openKit(a),group=new T.Group();group.name='Greenhollow'
 for(const m of kit.materials.values())dressMaterial(m,{leaf:m.name==='Banner'?.03:0})
 forge(kit);growth(kit);parts(kit)
 const j=new Joiner(kit,h);let n=0,m=0
 for(const [kind,u,v,s=1,tu=0,tv=0] of layouts[5]){
  const x=CX+u,z=CZ+v
  if(kind==='stump')acorn(j,h,x,z,atan2(tu-u,tv-v),s,n++)
  else if(kind==='heart')elder(j,h,x,z)
  else if(kind==='cap')toadstool(j,h,x,z,s,m++)
 }
 king(j,h);for(const d of [-1,1]){lamp(j,h,CX+4.5*d,CZ+15,d,1.1);lamp(j,h,CX+22.5*d,CZ-4.3,d,.9)}
 const heart=moving(kit,'Heart');heart.position.set(CX+KING[0],h(CX+KING[0],CZ+KING[1])-.2+11.2*.9,CZ+KING[1]);group.add(heart)
 group.add(lay(kit,h,[CX,CZ],(x,z)=>mossway(x,z,road),mossy))
 const lair=raiseLair(5,kit,j,h,[CX,CZ],group),street=j.raise(group);scene.add(group)
 return {group,tick(time,camera,level){breeze.value=time;lair(time,camera);thin(street,camera,level);const t=time*1.1%1,b=calm()?0:max(sin(t*PI*6)*(t<.17),.6*sin((t-.22)*PI*6)*(t>.22&&t<.39));heart.scale.setScalar(1+.14*b)}}
}
