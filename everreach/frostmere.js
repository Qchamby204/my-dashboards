// Whalesend, the town of Frostmere. Boat people live under their upturned
// longships, and the road in runs through the bones of a sea dragon.
// Kit textures are by Quaternius (CC0). towns.js keeps the colliders and the
// plain version that shows until this loads.
import * as T from './three.js'
import {request} from './sculpt.js'
import {lightShader} from './light.js'
import {Joiner,thin,openKit,dressMaterial,breeze} from './joiner.js'
import {horn,slab,beam,sheet,carve,lay} from './carve.js'
import {TOWN,stack,forge,glow} from './hamlet.js'
import {layouts} from './towns.js'
const {PI,sin,cos,max,min,abs,hypot,atan2}=Math,TAU=PI*2
const CX=-270,CZ=-90,ice='#b4d2e6',slate='#7f9bb4',bone='#f2ecd8'

// The turtled hull: t runs from bow to stern, a from gunwale to keel.
const wide=t=>3.45*(1-max(0,-t)**3*.9)*(1-max(0,t-.4)*.1),high=t=>5.5+.7*t*t+(t<0?1.3*t*t:0)
const skin=(t,a,out=0)=>[(cos(a)*wide(t)+cos(a)*out),.75+sin(a)**.86*(high(t)-.75)+sin(a)*out,t*4.7]
function timbers(kit){
 const snow=new T.MeshStandardMaterial({color:0xf4faff,name:'Snow',roughness:.8}),frost=new T.MeshStandardMaterial({color:0x7fdcff,name:'Ice',emissive:0x1a8fd0,emissiveIntensity:.55})
 snow.onBeforeCompile=s=>lightShader(s,'0.')
 frost.onBeforeCompile=s=>{lightShader(s,'0.');s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);totalEmissiveRadiance=totalEmissiveRadiance*(.55+1.5*nightGlow)+vec3(.25,.6,.75)*rim;')}
 for(const m of [snow,frost]){m.customProgramCacheKey=()=>'winter'+m.name;dressMaterial(m);kit.materials.set(m.name,m)}
 snow.roughness=.8;snow.envMapIntensity=.6;frost.roughness=.12;frost.envMapIntensity=1.5
 // Overlapping strakes. Every third one is painted.
 const N=8,hull=[],paint=['#8fc4ee','#f0b27c','#d89058','#a8dcf4','#e8a468','#cc8450']
 for(const e of [-1,1]){
  for(let q=0;q<N;q++){const a0=q/N*PI/2,a1=min(PI/2,(q+1.12)/N*PI/2);hull.push([sheet((r,c)=>{const p=skin(r*2-1,a0+(a1-a0)*c,.17*(1-c));return [p[0]*e,p[1],p[2]]},9,1,{flip:e<0,wide:3.2}),'WoodTrim',3,paint[q%6]])
   hull.push([sheet((r,c)=>{const p=skin(r*2-1,a0,.17*(1-c)-.02);return [p[0]*e,p[1],p[2]]},9,1,{flip:e>0,wide:3.2}),'WoodTrim',3,'#4a3428'])}
  for(const t of [-.62,-.1,.42,.9]){for(let k=0;k<5;k++){const A=skin(t,k/5*PI/2,.2),B=skin(t,(k+1)/5*PI/2,.2);hull.push([beam([A[0]*e,A[1],A[2]],[B[0]*e,B[1],B[2]],.3,.26),'WoodTrim',3,'#8a5a3c'])}}
 }
 // Snow lies along the keel and slides down to a ragged edge.
 const drift=[];for(const e of [-1,1])drift.push([sheet((r,c)=>{const t=r*1.96-.98,low=.98+.17*sin(r*21)+.1*sin(r*47+e),p=skin(t,PI/2-(PI/2-low)*c,.36-.2*c*c);return [p[0]*e,p[1],p[2]]},16,3,{flip:e<0}),'Snow'])
 const prow=high(1),keel=[];for(let k=0;k<8;k++){const a=k/4-1,b=(k+1)/4-1;keel.push([beam([0,high(a)+.3,a*4.7],[0,high(b)+.3,b*4.7],.42,.5),'WoodTrim',3,'#7a4c34'])}
 // The bow wall: upright planks cut to the curve of the hull.
 const wall=[];for(let k=-5;k<=5;k++){const x=k*.6,lim=min(1,abs(x)/wide(1)),top=.75+sin(Math.acos(lim))**.86*(high(1)-.75);wall.push([beam([x,.6,4.55],[x,top,4.55],.57,.22),'WoodTrim',3,k%2?'#c98f60':'#b87a4e'])}
 for(const y of [2.95,4.4])wall.push([beam([-2.9+(y>4?.8:0),y,4.72],[2.9-(y>4?.8:0),y,4.72],.3,.24),'WoodTrim',3,'#7a4c34'])
 carve(kit,'Hull',[...hull,...drift,...keel,...wall])
 // A carved dragon rears over the door.
 const head=slab([[-.5,-.3],[.5,-.5],[1.5,-.15],[2.7,-.35],[2.85,.05],[1.9,.35],[2.8,.5],[2.75,.95],[1.5,1.15],[.9,1.75],[-.2,1.3],[-1.6,1.75],[-.7,.8]],.62,.2);head.rotateY(-PI/2);head.translate(0,prow+3,6.5)
 carve(kit,'Prow',[[horn([[0,prow-.4,4.2],[0,prow+.3,5.6],[0,prow+1.6,6.4],[0,prow+3.3,6.3]],.46,.42,{rings:9,sides:7,bands:3}),'WoodTrim',3,'#a8683f'],[head,'Gold'],...[-1,1].flatMap(e=>[[horn([[e*.3,prow+4.3,6.2],[e*.75,prow+5,5.4],[e*.7,prow+5.9,5]],.17,.03,{rings:6,sides:5}),'RockTrim',3,bone],[new T.OctahedronGeometry(.17).translate(e*.36,prow+3.95,7.4),'Ice']]),
  [horn([[0,high(-1),-4.4],[0,high(-1)+.8,-5.7],[0,high(-1)+2.3,-6],[0,high(-1)+3,-5.2],[0,high(-1)+2.4,-4.7]],.36,.1,{rings:12,sides:6}),'WoodTrim',3,'#a8683f']])
 const disc=new T.CylinderGeometry(.62,.68,.12,12).rotateZ(PI/2),boss=new T.SphereGeometry(.2,7,4).translate(.1,0,0),rim=new T.TorusGeometry(.63,.06,4,14).rotateY(PI/2)
 for(const [n,c] of [['A','#2f86c9'],['B','#e8e2d0'],['C','#c8503c']])carve(kit,'Shield'+n,[[disc.clone(),'Snow',3,c],[boss,'Gold'],[rim,'Gold']])
 carve(kit,'Plinth',[[new T.BoxGeometry(6.9,2,9.4),'UnevenBrick',2.7]])
 const lip=(w,l)=>sheet((r,c)=>{const a=r*TAU,x=sin(a),z=cos(a),k=1/max(abs(x),abs(z)),f=[1,1.06,.9,.6][Math.round(c*3)],y=[-.1,.05,.26,.24][Math.round(c*3)];return [x*k*w*f,y+.05*sin(r*37),z*k*l*f]},28,3,{flip:true})
 carve(kit,'Drift',[[lip(3.55,4.8),'Snow']])
 carve(kit,'Mound',[[sheet((r,c)=>{const a=r*TAU,d=1-c;return [sin(a)*d*(1+.14*sin(a*3)),.8*(1-d*d)-.12,cos(a)*d*(1+.12*cos(a*2+1))]},12,4,{flip:true}),'Snow']])
 carve(kit,'Shard',[[new T.ConeGeometry(.5,3,5,1).toNonIndexed().translate(0,1.2,0),'Ice'],[new T.ConeGeometry(.3,1.7,5,1).toNonIndexed().rotateZ(-.4).translate(.55,.6,.1),'Ice']])
 carve(kit,'Tooth',[[horn([[0,.2,0],[.05,-.8,.12],[0,-1.9,.5]],.34,.03,{rings:6,sides:6}),'RockTrim']])
 carve(kit,'RibBone',[[horn([[6,-1.3,0],[7,2.6,.2],[6.1,6.6,.5],[3.2,9.3,.3],[.5,9.9,0]],.36,.52,{rings:14,sides:7}),'RockTrim'],[horn([[6.2,-1,0],[6.05,-.2,0],[6.3,.5,0]],.62,.4,{rings:3,sides:7}),'RockTrim']])
 carve(kit,'Vertebra',[[new T.CylinderGeometry(.75,.9,1.5,8).rotateX(PI/2).translate(0,10.1,0),'RockTrim',5],[horn([[0,10.6,.2],[0,12,-.1],[0,13.3,-1]],.42,.06,{rings:6,sides:5,flat:.6}),'RockTrim'],...[-1,1].map(e=>[horn([[e*.6,10.2,0],[e*1.7,10.7,-.2],[e*2.4,10.5,-.5]],.3,.08,{rings:4,sides:5}),'RockTrim'])])
 // The skull. Rows run from the back of the head to the snout: [z, half width, height, base].
 const rows=[[-7,4.2,3.4,4.6],[-5.5,5.8,5,4.2],[-3,6.7,5.9,4.4],[-.5,6.5,5.3,5],[1.5,5.3,3.9,5.9],[4.5,4.2,2.7,6.5],[8,3.6,2.3,6.6],[10.4,3.1,2.2,6.3],[11.9,1.9,1.4,6.2]]
 const row=r=>{const q=r*(rows.length-1),i=min(rows.length-2,Math.floor(q)),f=q-i;return rows[i].map((v,k)=>v+(rows[i+1][k]-v)*f)}
 const shell=inner=>(r,c)=>{const [z,w,h,b]=row(r),a=-.42+c*(PI+.84),e=abs(cos(a)),brow=(z>-2.4&&z<1.4&&e>.62&&e<.9?.62:0),ridge=(abs(cos(a))<.2?.34:0)+(z>3&&e>.35&&e<.62?.25:0),k=inner?.86:1;return [cos(a)*(w*k+brow),b+sin(a)*h*k+(inner?0:ridge+brow*.6),z*(inner?.985:1)]}
 const skull=[[sheet(shell(false),24,16,{flip:false}),'RockTrim'],[sheet(shell(true),12,10,{flip:true}),'RockTrim',3,'#8f8a86']]
 const edge=[];for(const c of [0,1])for(let k=0;k<12;k++){const A=shell(false)(k/12,c),B=shell(false)((k+1)/12,c);edge.push([beam(A,B,.62,.62),'RockTrim'])}
 for(let k=0;k<9;k++){const A=shell(false)(0,k/9),B=shell(false)(0,(k+1)/9);edge.push([beam(A,B,.7,.7),'RockTrim'])}
 for(let k=0;k<9;k++){const A=shell(false)(1,k/9),B=shell(false)(1,(k+1)/9);edge.push([beam(A,B,.7,.7),'RockTrim'])}
 for(const e of [-1,1]){
  const eye=new T.SphereGeometry(1.35,10,7).scale(.45,.72,1);eye.rotateY(-e*.25);eye.translate(e*6.15,6.75,-.3);edge.push([eye,'Snow',3,'#101820']);const orb=new T.OctahedronGeometry(.85,1).toNonIndexed().scale(.75,1,1).translate(e*6.8,6.8,.55);orb.computeVertexNormals();edge.push([orb,'Ice'])
  edge.push([new T.SphereGeometry(.6,7,5).scale(.7,.5,1.3).translate(e*1.5,8.45,10),'Snow',3,'#101820'])
  // Horns sweep back from the brow, and the jaw lies open along the road.
  edge.push([horn([[e*4.4,8.6,-3.6],[e*6.6,11.4,-6],[e*7.6,14.6,-9.4],[e*6.2,17.6,-11.6]],1.15,.07,{rings:16,sides:8,bands:3}),'RockTrim',3,'#a9a094'],[horn([[e*5.8,6.6,-4.4],[e*8.6,7.4,-6.6],[e*10.4,9.6,-8.6]],.8,.06,{rings:12,sides:7,bands:3}),'RockTrim',3,'#a9a094'],[horn([[e*2.4,9.9,-4.6],[e*2.9,12.2,-7.6],[e*2.6,13.6,-10.6]],.62,.05,{rings:10,sides:6,bands:3}),'RockTrim',3,'#a9a094'])
  edge.push([horn([[e*6,5,-5.6],[e*6.7,2.2,-5.4],[e*6.8,.5,-3.6],[e*6.5,.35,1.5],[e*5.7,.3,6.4],[e*4.7,1.4,9.4]],1.02,.42,{rings:16,sides:8}),'RockTrim'])
 }
 carve(kit,'Skull',[...skull,...edge])
 kit.jaw=shell(false)
}
const seeded=n=>abs(sin(n*127.1+3.7)*43758.5)%1
function mounds(j,h,x,z,r,n,s=1){for(let k=0;k<n;k++){const a=k*TAU/n+seeded(k+x)*.8,q=r+seeded(k*3+z)*.6,X=x+sin(a)*q,Z=z+cos(a)*q,w=(.9+seeded(k*7+x)*1.1)*s;j.frame(X,h(X,Z)-.05,Z,a);j.put('Mound',0,0,0,0,{s:[w*1.3,w*.55,w]})}}
function longhouse(j,h,x,z,a,s,n){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,a,s);j.put('Plinth',0,-.15,0,0,{tint:ice});j.put('Drift',0,.8,0);j.put('Hull',0,0,0);j.put('Prow',0,0,0)
 j.put('DoorFrame_Round_WoodDark',0,.72,4.62,0,{s:[1.15,1.05,1.4]});j.put('Door_8_Round',-.6,.75,4.62,0,{s:[1.12,1.02,1.1],tint:'#7fb4d8'});for(const u of [-1,1]){j.put('Window_Thin_Round1',u*1.95,1.35,4.68,0,{s:.95});j.put('Lantern_Wall',u*1.12,2.2,4.75,0,{s:.85});glow(j,u*1.12,2.47,5.6,.1)}
 for(const e of [-1,1])for(let k=0;k<5;k++){const t=-.42+k*.26,p=skin(t,.24,.32);j.put('Shield'+'ABC'[(k+n)%3],p[0]*e,p[1],p[2],e>0?0:PI,{s:1.08,rz:.2})}
 for(let k=0;k<7;k++){const u=-2.4+k*.8;j.lathe('Ice',u,3.02-(.35+.4*seeded(k+n)),4.98,[[0,0],[.35+.4*seeded(k+n),.09]],{sides:5})}
 j.put('Stairs_Exterior_Straight_Center',0,-.18,5.55,0,{s:[1.1,.9,.9],tint:ice})
 stack(j,h,x,z,a,[['Barrel',2.5*s,5.5*s,.4,{s:1.1}],['Crate_Wooden',-2.6*s,5.5*s,.2],['Barrel',-3.4*s,5.2*s,1,{s:1}]]);mounds(j,h,x,z,4.7*s,7)
}
function dragon(j,h){
 // Ribs line the road behind the skull.
 const z0=CZ+31;j.eave=null
 for(let i=0;i<5;i++){const z=z0-11+i*4.6,s=.9+.06*i;for(const e of [-1,1]){j.frame(CX,h(CX+e*5.6,z),z,0,s);j.put('RibBone',0,0,0,0,{s:[e*5.6/6/s,1,1],rx:(i%2?.05:-.04),tint:bone})}
  j.frame(CX,h(CX,z)+.3*i,z,0,s);j.put('Vertebra',0,-.25,0,0,{tint:bone});j.put('Vertebra',0,-.12,2.5,0,{s:[.9,1,.9],tint:bone})
  if(i%2===0){j.put('Lantern_Wall',0,6.6,-.95,0,{s:1.5});glow(j,0,7.05,.5,.2);j.lathe('Trim_Metal',0,7.4,.45,[[0,.03],[2.2,.03]],{sides:4})}}
 const x=CX-1,z=CZ+47,y=h(x,z)-.1;j.frame(x,y,z,0);j.put('Skull',0,0,0,0,{tint:bone})
 for(const e of [0,1])for(let k=0;k<11;k++){const p=j.kit.jaw(.4+k*.057,e),big=k===7||k===3?1.7:1+.3*seeded(k);j.put('Tooth',p[0]*.97,p[1]+.1,p[2],e?-.3:.3,{s:[big*.95,big,big*.95],tint:'#fff8e4'})}
 for(let k=0;k<5;k++)j.put('Tooth',-1.7+k*.85,5.75,11.7,0,{s:[1.1,k===1||k===3?1.9:1.1,1.1],tint:'#fff8e4'})
 for(const e of [-1,1])for(let k=0;k<8;k++)j.put('Tooth',e*(6.65-.016*k*k-.05*k),.8+.1*(k>6?4:0),-2.4+k*1.45,0,{s:[1.05,-.85-.35*(k%3===1),1.05],tint:'#fff8e4'})
 // Snow and ice have settled on the old bones.
 for(let k=0;k<9;k++){const p=j.kit.jaw(.12+k*.085,.5);j.put('Mound',.5*sin(k*2),p[1]+.05,p[2],k,{s:[2.5-.14*k,.55,1.7]})}
 for(const e of [0,1])for(let k=0;k<10;k++){const p=j.kit.jaw(.08+k*.09,e),l=.6+1.1*seeded(k+e*9);j.lathe('Ice',p[0]*.93,p[1]-l,p[2]+.4,[[0,0],[l,.13]],{sides:5})}
 for(const [u,v,s,a] of [[-9.6,2.5,1.5,.3],[9.4,-1.5,1.8,2],[-9,-6.5,1.2,1],[10,5,1.1,4]]){const X=x+u,Z=z+v;j.frame(X,h(X,Z)-.2,Z,a);j.put('Shard',0,0,0,0,{s,rz:.12})}
 for(const e of [-1,1])for(const v of [-5.5,-1,4,8]){const X=x+e*7.4,Z=z+v;j.frame(X,h(X,Z)-.15,Z,v);j.put('Mound',0,0,0,0,{s:[1.7,.8,2.3]})}
}
// The bell light. A cold fire burns on top, for boats that never came home.
function beacon(j,h,x,z){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,0,1.25)
 j.lathe('UnevenBrick',0,-1,0,[[0,2.4,.7],[1.8,2.1],[11,1.45]],{sides:12,tile:2.7,tint:ice});for(const t of [3.6,7.6])j.lathe('RockTrim',0,t,0,[[0,1.7],[.05,2.25-t*.05],[.4,2.2-t*.05],[.45,1.6]],{sides:12,tile:1.6,tint:slate}),j.lathe('Snow',0,t+.4,0,[[0,2.25-t*.05],[.16,2.1-t*.05],[.2,1.5]],{sides:12})
 j.lathe('WoodTrim',0,10,0,[[0,1.5],[.4,2.5,.7],[.75,2.6],[.8,0]],{sides:12});for(let i=0;i<8;i++){const a=i*TAU/8;j.put('Corner_Exterior_Wood',sin(a)*2.3,10.7,cos(a)*2.3,a,{s:[1,.98,1]});j.lathe('Ice',sin(a+.4)*2.5,9.2,cos(a+.4)*2.5,[[0,0],[.95,.12]],{sides:5})}
 j.put('Shard',-.2,10.8,0,0,{s:[2.2,.95,2.2]});j.put('Shard',.2,10.8,0,2.4,{s:[1.8,.8,1.8]})
 j.lathe('RoundTilesBlue',0,13.55,0,[[0,3.1],[1.2,1.9],[3.6,.3]],{sides:12,tile:1.8});j.lathe('Snow',0,14.7,0,[[0,2.05],[.25,1.9],[2.7,.36],[2.9,0]],{sides:12});j.lathe('Gold',0,17.3,0,[[0,.2],[.3,.3],[.6,.1],[1.8,0]],{sides:7})
 j.put('DoorFrame_Round_Brick',0,-.1,1.95,0,{tint:ice});j.put('Door_8_Round',-.52,0,1.95,0,{tint:'#7fb4d8'});for(const [a,q] of [[.5,3],[2.2,5],[-1.2,6]])j.put('Window_Thin_Round1',sin(a)*1.78,q,cos(a)*1.78,a,{s:.9})
 mounds(j,h,x,z,3.4,6)
}
// Whale-rib lamp posts.
function lamp(j,h,x,z,e,s=1){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,e>0?0:PI,s);j.lathe('UnevenBrick',0,-.4,0,[[0,.85,.7],[.9,.7],[.95,.85],[1.15,.8],[1.17,.2]],{sides:8,tile:2,tint:ice});j.lathe('Snow',0,.74,0,[[0,.84],[.12,.7],[.16,0]],{sides:8})
 j.put('RibBone',-3.6,1.1,0,0,{s:[.55,.48,.9],tint:bone});j.lathe('Trim_Metal',-2.6,4.55,.12,[[0,.03],[1.15,.03]],{sides:4});j.lathe('Gold',-2.6,4.3,.12,[[0,.34],[.08,.36],[.32,.08],[.34,0]],{sides:6});j.lathe('Ice',-2.6,3.55,.12,[[0,.14],[.08,.24],[.74,.3],[.76,0]],{sides:6});j.lathe('Gold',-2.6,3.36,.12,[[0,0],[.05,.1],[.17,.28],[.21,.2]],{sides:6})
}
export function flags(x,z,road){
 const u=x-CX,v=z-CZ;if(abs(u)>44||v>58||v<-42)return 0
 const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)},rough=.7*sin(x*1.3+sin(z*.9)*2)*sin(z*1.5+x*.6)+.3*sin(x*3.7+z*3.1)
 return max(ease((11.6-hypot(u,v)+rough)/1.6),ease((2.8-road(x,z)+rough)/1.4)*(1-ease((v-44)/12))*(1-ease((abs(u)-26)/14))*ease((v+38)/5))
}
const cobbled={key:'whalesend',map:'UnevenBrick',paint:`
   // Old harbour stones, swept clear down the middle and drifted over at the edges.
   vec3 g=texture2D(grain,vLay/3.2).rgb;float gap=smoothstep(.14,.34,dot(g,vec3(.3,.5,.2))),r=length(vLay-vec2(${CX}.,${CZ}.));
   float ring=smoothstep(.55,.45,abs(r-9.2))+smoothstep(.45,.35,abs(r-3.4));
   vec3 dye=mix(vec3(.62,.86,1.12),vec3(.86,1.0,1.12),.5+.5*sin(vLay.x*.4+sin(vLay.y*.3)*2.));dye=mix(dye,vec3(.28,.75,1.25),min(1.,ring)*.8);
   float drift=smoothstep(.25,.95,1.-vPaved+.35*sin(vLay.x*.8+sin(vLay.y*1.1))*sin(vLay.y*.7)+.3*(1.-gap));
   diffuseColor.rgb=mix(g*dye*1.25,vec3(.86,.93,1.),drift*.9);
   diffuseColor.a=smoothstep(.05,.4,vPaved);`}
export async function raiseFrostmere(scene,{height:h,road}){
 const a=await request(TOWN);if(!a)return null
 const kit=openKit(a),group=new T.Group();group.name='Whalesend'
 for(const m of kit.materials.values())dressMaterial(m,{leaf:m.name==='Banner'?.03:0})
 forge(kit);timbers(kit)
 const j=new Joiner(kit,h);let n=0
 for(const [kind,u,v,s=1,tu=0,tv=0] of layouts[2]){
  const x=CX+u,z=CZ+v
  if(kind==='hull')longhouse(j,h,x,z,atan2(tu-u,tv-v),s,n++)
  else if(kind==='ribs')dragon(j,h)
  else if(kind==='bell')beacon(j,h,x,z)
 }
 for(const d of [-1,1]){lamp(j,h,CX+4.5*d,CZ+15,d,1.1);lamp(j,h,CX+22.5*d,CZ-4.3,d,.9)}
 group.add(lay(kit,h,[CX,CZ],(x,z)=>flags(x,z,road),cobbled))
 const street=j.raise(group);scene.add(group)
 return {group,tick(time,camera,level){breeze.value=time;thin(street,camera,level)}}
}
