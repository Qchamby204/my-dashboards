// Stillhollow, the town of Copperwood. Miners live under steep copper roofs gone
// green with rain, distil by the light of their fires, and come and go beneath the
// Old Foreman: a copper giant that knelt over the road one autumn and never got up.
// Kit textures are by Quaternius (CC0). towns.js keeps the colliders and the
// plain version that shows until this loads.
import * as T from './three.js'
import {request} from './sculpt.js'
import {lightShader} from './light.js'
import {Joiner,thin,openKit,dressMaterial,breeze} from './joiner.js'
import {horn,slab,beam,sheet,carve,lay,yard} from './carve.js'
import {TOWN,stack,forge,glow} from './hamlet.js'
import {layouts} from './towns.js'
import {raiseLair} from './lairs.js'
const {PI,sin,cos,max,min,abs,hypot,atan2}=Math,TAU=PI*2
const CX=-90,CZ=90,brick='#c98a72',dark='#7a4a34'
export const FOREMAN=[3.6,42]
export const setts=yard([CX,CZ])
const seeded=n=>abs(sin(n*91.7+2.3)*43758.5)%1
const both=f=>[-1,1].flatMap(f)

function metals(kit){
 const copper=new T.MeshStandardMaterial({color:0xe07a3c,name:'Copper',metalness:.72,roughness:.36,envMapIntensity:1.25}),ore=new T.MeshStandardMaterial({color:0x2fd6b4,name:'Ore',emissive:0x0c8f78,emissiveIntensity:.7,roughness:.15,envMapIntensity:1.4})
 // Rain turns copper green from the top down, and runs in streaks.
 copper.onBeforeCompile=s=>{
  lightShader(s,'0.')
  s.vertexShader='varying vec3 vOld;varying float vTop;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOld=position;vTop=normal.y;')
  s.fragmentShader='varying vec3 vOld;varying float vTop;float green;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float a=vOld.x*1.3+vOld.z*1.1,n=sin(a+sin(vOld.y*.7+a*.4)*1.4)+.6*sin(a*2.7+vOld.y*.35)+.5*sin(vOld.y*1.9+vOld.x*2.3)*sin(vOld.z*2.1);
   
   vec3 d=vOld*2.6;float dent=sin(d.x+1.7*sin(d.y*.9+d.z*.5))*sin(d.y*1.1+1.5*sin(d.z*1.2))*sin(d.z+1.4*sin(d.x*.8+1.));float fleck=sin(d.x*3.1+2.*sin(d.z*2.3))*sin(d.y*3.7+2.*sin(d.x*1.9))*sin(d.z*3.3+1.);
   float wet=vTop*.95+n*.34+dent*.45+fleck*.16+.16;green=smoothstep(.32,.62,wet);float edge=smoothstep(.12,.34,wet)*(1.-green);
   vec3 rust=diffuseColor.rgb*mix(.7,1.12,smoothstep(-1.4,1.2,n))*(1.+.3*dent)*mix(1.,.5,edge);
   diffuseColor.rgb=mix(rust,mix(vec3(.012,.24,.19),vec3(.07,.5,.36),smoothstep(-.6,1.5,n+vTop+dent+fleck*.6)),green*.94);}`)
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor*=1.-green*.85;')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.75,green);')
 }
 ore.onBeforeCompile=s=>{lightShader(s,'0.');s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=.7+1.8*nightGlow;')}
 for(const m of [copper,ore]){m.customProgramCacheKey=()=>'copper'+m.name;dressMaterial(m);kit.materials.set(m.name,m)}
}
// Rounded plate shells. rows are [z, half width, half height, middle height]. Every other joint has a raised lip.
const barrel=(rows,sides=14,lip=.16)=>{
 const list=[];for(const [i,q] of rows.entries()){list.push(q);if(i&&i<rows.length-1)list.push([q[0]+.02,q[1]+lip,q[2]+lip,q[3]],[q[0]+.45,q[1]+lip,q[2]+lip,q[3]],[q[0]+.47,q[1],q[2],q[3]])}
 const n=list.length-1;return sheet((r,c)=>{const [z,w,h,y]=list[Math.round(r*n)],a=c*TAU;return [cos(a)*w,y+sin(a)*h,z]},n,sides)
}
const stud=(x,y,z,r=.2)=>[new T.OctahedronGeometry(r,0).translate(x,y,z),'Copper',3,'#ffd9a8']
function foreman(kit){
 const g=[],C='Copper',deep='#b8754a'
 g.push([barrel([[-9.4,.4,.4,10.4],[-9.1,2.6,2.2,10.4],[-7,3.6,2.8,10.4],[-4.4,3.2,2.4,10.9],[-1.6,3.9,2.9,11.5],[1.6,5,3.4,12],[4.4,5.1,3.3,11.9],[6.2,3.4,2.4,11.5],[6.9,.6,.5,11.2]],16),C])
 // A belt, a spine of fins, and rivets along every plate.
 g.push([barrel([[-5.1,3.4,2.6,10.8],[-5,3.75,2.95,10.8],[-4,3.7,2.9,11],[-3.9,3.3,2.5,11]],14,0),'WoodTrim',3,'#7a4630'])
 for(let k=0;k<6;k++){const z=-7+k*2.2,y=13.1+1.1*sin((k+1)/7*PI)+k*.18;g.push([slab([[-.8,-.6],[.9,-.6],[.5,.5],[-.5,1.5]],.3,.1).rotateY(PI/2).translate(0,y,z),C,3,'#ffc48a'])}
 for(let k=0;k<11;k++){const a=.15+k/10*(PI-.3);g.push(stud(cos(a)*5.18,12+sin(a)*3.55,1.85),stud(cos(a)*3.8,10.4+sin(a)*3,-6.75,.17))}
 // The furnace in the chest still burns. It can be seen from below.
 g.push([new T.CylinderGeometry(1.7,1.5,.5,12).translate(0,8.75,2),C,3,deep],[new T.CylinderGeometry(1.35,1.35,.2,12).translate(0,8.45,2),'Flame'])
 for(let k=-1;k<2;k++)g.push([beam([k*.75,8.3,.5],[k*.75,8.3,3.5],.16,.16),'Copper',3,deep])
 for(const e of [-1,1]){
  // Arms like tree trunks, planted either side of the road.
  g.push([new T.SphereGeometry(2.75,12,8).scale(1,.95,1.05).translate(e*5.5,12.1,3.9),C],[new T.TorusGeometry(2.7,.3,5,16).rotateY(PI/2).rotateZ(e*-.35).translate(e*6.2,11.7,3.9),C,3,'#ffc48a'])
  g.push([horn([[e*5.8,13.9,3.6],[e*7.2,15.6,3],[e*8.4,18,2.6]],.85,.08,{rings:8,sides:7,bands:2}),C,3,'#ffc48a'],[horn([[e*7.2,13.2,4],[e*8.9,14.2,3.8],[e*10.3,16,3.6]],.65,.07,{rings:7,sides:6,bands:2}),C,3,'#ffc48a'])
  g.push([horn([[e*6.2,11.6,4],[e*7.5,9.2,4.2],[e*7.9,6.8,4.8]],1.55,1.25,{rings:6,sides:10,bands:3}),C],[new T.SphereGeometry(1.6,10,7).translate(e*7.9,6.6,4.8),C,3,deep])
  g.push([horn([[e*7.9,6.7,4.8],[e*7.6,4.4,5.6],[e*7.1,1.4,6.4]],1.45,2.05,{rings:8,sides:10,bands:2}),C]);g.push([new T.CylinderGeometry(2.3,2.35,.8,12).translate(e*7.1,2.2,6.2),C,3,'#ffc48a'])
  g.push([new T.BoxGeometry(3.3,1.5,2.6).translate(e*7,.7,7.2),C,3,deep]);for(let k=0;k<4;k++)g.push([horn([[e*(5.8+k*.85),1.1,8],[e*(5.7+k*.9),1.3,9.3],[e*(5.6+k*.95),.1,10.2]],.46,.36,{rings:5,sides:7,bands:2}),C]);g.push([horn([[e*5.5,1,6.8],[e*4.4,.9,7.8],[e*4,.1,8.8]],.5,.38,{rings:5,sides:7}),C])
  // Legs folded under it.
  g.push([new T.SphereGeometry(2.1,10,7).translate(e*3.7,10,-7.2),C,3,deep],[horn([[e*3.9,10,-7],[e*5.6,6.4,-5.4],[e*6.4,2,-4]],1.95,1.6,{rings:7,sides:10,bands:3}),C]);g.push([new T.SphereGeometry(2,10,7).scale(1,.9,1.1).translate(e*6.4,1.6,-3.8),C,3,'#ffc48a'])
  g.push([horn([[e*6.4,1.2,-4.4],[e*6.5,1.3,-8],[e*6.4,1,-12]],1.7,1.15,{rings:7,sides:9,bands:2}),C],[new T.SphereGeometry(1.7,10,7).scale(.95,1.15,.8).translate(e*6.4,.9,-12.6),C,3,deep])
  // Boiler pipes on the back.
  g.push([horn([[e*2.2,13.4,-2.4],[e*2.3,16,-3],[e*2.3,19+e,-3.2]],.8,.68,{rings:8,sides:9,bands:2}),C,3,deep],[new T.CylinderGeometry(1.15,.75,.9,10).translate(e*2.3,19.2+e,-3.2),C,3,'#ffc48a'],[new T.CylinderGeometry(.85,.6,.2,10).translate(e*2.3,19.6+e,-3.2),'Flame'])
 }
 // The head hangs over the road: miner's helm, one great lamp, tired eyes, a beard of plates.
 const X=0,Y=10.6,Z=9
 g.push([horn([[0,11.4,5.8],[0,11.2,7.2],[0,Y,Z]],1.7,1.5,{rings:4,sides:10}),C,3,deep],[new T.SphereGeometry(2.6,14,10).scale(.95,1.02,1).translate(X,Y,Z),C])
 g.push([new T.SphereGeometry(2.85,14,5,0,TAU,0,PI/2).translate(X,Y+.75,Z-.1),C,3,'#ffc48a'],[new T.CylinderGeometry(3.5,3.65,.32,16).translate(X,Y+.75,Z+.15),C,3,'#ffc48a'],[slab([[-2.9,0],[2.9,0],[1.6,1.1],[0,2.3],[-1.6,1.1]],.25,.1).rotateX(-.35).rotateY(PI/2).translate(X,Y+3.1,Z-.2),C])
 g.push([new T.CylinderGeometry(1.15,1.3,.9,12).rotateX(PI/2).translate(X,Y+2.15,Z+2.6),C,3,deep],[new T.CylinderGeometry(.95,.95,.12,12).rotateX(PI/2).translate(X,Y+2.15,Z+3.08),'Flame'])
 g.push([slab([[-.5,1.2],[.5,1.2],[.75,-.9],[0,-1.3],[-.75,-.9]],.8,.15).rotateX(-.12).translate(X,Y-.35,Z+2.65),C,3,'#ffc48a'])
 for(const e of [-1,1]){g.push([slab([[-.85,.45],[.8,-.05],[.8,.42],[-.8,.95]].map(([a,b])=>[a*-e,b]),.7,.1).translate(e*1.32,Y+.1,Z+2.35),C,3,deep],[slab([[-.6,-.3],[.6,-.3],[.6,.1],[-.6,.35]].map(([a,b])=>[a*-e,b]),.3,.04).translate(e*1.3,Y-.05,Z+2.33),'Flame'])
  g.push([new T.CylinderGeometry(.75,.75,.5,10).rotateZ(PI/2).translate(e*2.6,Y-.3,Z),C,3,deep])}
 for(let row=0;row<3;row++)for(let k=0;k<5-row;k++){const u=(k-(4-row)/2)*.98,z=Z+2.35-abs(u)*.42-row*.12;g.push([slab([[-.5,.9],[.5,.9],[.42,-.7],[0,-1.5],[-.42,-.7]],.24,.08).rotateX(.12).translate(u,Y-1.7-row*1.15,z),C,3,row%2?'#ffc48a':'#d88a58'])}
 carve(kit,'Foreman',g)
 // Its pick, dropped where it knelt.
 carve(kit,'Pick',[[horn([[0,-1.5,0],[0,6,0],[0,14.6,0]],.62,.5,{rings:10,sides:8}),'WoodTrim',3,'#a86a42'],...[3,7.4,11].map(y=>[new T.CylinderGeometry(.78,.78,.5,9).translate(0,y,0),'Copper']),
  [slab([[-1.1,-1],[1.1,-1],[1.1,1.1],[-1.1,1.1]],1.5,.2).translate(0,13.4,0),'Copper',3,deep],...both(e=>[[horn([[e*.7,13.5,0],[e*3.6,13.3,0],[e*6.4,12,0],[e*8.2,9.9,0]],.95,.06,{rings:12,sides:6,bands:4}),'Copper']])])
}
// A steep roof that swoops out at the eaves, laid in long copper sheets with raised seams.
const slope=t=>[4.75*(1-t)**1.28,2.55+7.1*t**1.06+.55*max(0,.22-t)/.22],bow=v=>.75*(v/4.1)**4
function parts(kit){
 const roof=[];for(const e of [-1,1]){
  roof.push([sheet((r,c)=>{const [x,y]=slope(r),z=(c*2-1)*4.1;return [e*x,y+bow(z),z]},8,8,{flip:e>0}),'Copper'],[sheet((r,c)=>{const [x,y]=slope(r),z=(c*2-1)*4.1;return [e*(x-.16),y-.22+bow(z),z]},8,3,{flip:e<0}),'WoodTrim',3,'#6b4030'])
  for(let k=0;k<7;k++){const z=-4.02+k*1.34;for(let q=0;q<4;q++){const A=slope(q/4),B=slope((q+1)/4);roof.push([beam([e*A[0],A[1]+.06+bow(z),z],[e*B[0],B[1]+.06+bow(z),z],k%6?.15:.4,k%6?.2:.42),'Copper',3,k%6?'#f0a878':'#ffc48a'])}}
 }
 for(let k=0;k<6;k++){const a=-4.4+k*8.8/6,b=a+8.8/6;roof.push([beam([0,9.72+bow(a),a],[0,9.72+bow(b),b],.5,.5),'Copper',3,'#ffc48a'])}
 // Crossed finials, like antlers.
 for(const v of [-4.3,4.3])for(const e of [-1,1])roof.push([horn([[e*-.5,9.3,v],[e*.9,11.2,v],[e*1.3,13.1,v]],.26,.05,{rings:6,sides:5}),'Copper',3,'#ffc48a'],[horn([[e*.75,10.9,v],[e*1.7,11.4,v],[e*2.1,12.4,v]],.16,.04,{rings:4,sides:4}),'Copper',3,'#ffc48a'])
 carve(kit,'Swoop',roof)
 // Walls of squared logs with the ends left long.
 const wall=[],shade=['#d8a070','#c48a5c','#b87c50'];for(let q=0;q<13;q++){const y=.5+q*.62,lim=y<2.8?3.15:4.75*(1-min(1,max(0,(y-2.3)/7.1))**.94)**1.28-.3;if(lim<.4)break;for(const v of [-1,1]){const ends=y<2.8?.45:0;wall.push([beam([-lim-ends,y,v*3.2],[lim+ends,y,v*3.2],.58,.5),'WoodTrim',3,shade[(q*2+(v>0?1:0))%3]])}if(y<2.8)for(const e of [-1,1])wall.push([beam([e*3.1,y+.3,-3.65],[e*3.1,y+.3,3.65],.5,.58),'WoodTrim',3,shade[(q+e+1)%3]])}
 carve(kit,'Logs',wall)
 carve(kit,'Footing',[[new T.BoxGeometry(7.1,1.9,7.1).translate(0,-.75,0),'UnevenBrick',2.7]])
 for(const [n,r] of [['Gear',1.15]]){const q=[[new T.TorusGeometry(r*.8,r*.16,5,18),'Copper',3,'#ffc48a'],[new T.CylinderGeometry(r*.24,r*.24,.4,8).rotateX(PI/2),'Copper']];for(let k=0;k<10;k++){const a=k*TAU/10;q.push([new T.BoxGeometry(r*.24,r*.26,.3).translate(0,r*1.02,0).rotateZ(a),'Copper',3,'#ffc48a']);if(k%2)q.push([new T.BoxGeometry(r*.12,r*.8,.16).translate(0,r*.42,0).rotateZ(a),'Copper'])}carve(kit,n,q)}
 // The swan neck that joins a still to its cooling tub.
 carve(kit,'Neck',[[horn([[0,8.6,0],[0,11.4,0],[-1.5,12.6,.3],[-3.7,11,.7],[-4.3,7,.8],[-4.3,3.2,.8]],.72,.26,{rings:20,sides:8,bands:4}),'Copper',3,'#ffc48a']])
 // The winding tower.
 const w=[],T1='#a4683f',T2='#7d4c30';for(const e of [-1,1]){for(const v of [-1,1])w.push([beam([e*3.3,-.6,v*3.1],[e*1.25,11.4,v*1.2],.62,.62),'WoodTrim',3,T1]);w.push([beam([e*1.2,10.6,-1.2],[e*2.2,-.5,-8],.5,.5),'WoodTrim',3,T2]);for(const [y0,y1] of [[.6,4.4],[4.4,8.2]]){const f=y=>[3.3-(y+.6)/12*2.05,3.1-(y+.6)/12*1.9],[a,b]=f(y0),[c,d]=f(y1);w.push([beam([e*a,y0,-b],[e*c,y1,d],.32,.28),'WoodTrim',3,T2],[beam([e*a,y0,b],[e*c,y1,-d],.32,.28),'WoodTrim',3,T2],[beam([-a*e,y0,b],[c*e,y1,d],.32,.28),'WoodTrim',3,T2],[beam([-c,y1,e*d],[c,y1,e*d],.44,.44),'WoodTrim',3,T1],[beam([e*c,y1,-d],[e*c,y1,d],.44,.44),'WoodTrim',3,T1])}}
 for(const e of [-1,1])w.push([beam([e*1.3,11.2,-2.2],[e*1.3,11.2,2.4],.6,.6),'WoodTrim',3,T1],[beam([e*1.1,11.2,0],[e*.95,14.2,0],.6,.5),'WoodTrim',3,T1])
 w.push([new T.TorusGeometry(2.9,.28,6,24).rotateY(PI/2).translate(0,14.2,0),'Copper',3,'#ffc48a'],[new T.CylinderGeometry(.55,.55,2.4,8).rotateZ(PI/2).translate(0,14.2,0),'Copper']);for(let k=0;k<8;k++){const a=k*TAU/8;w.push([beam([0,14.2,0],[0,14.2+sin(a)*2.8,cos(a)*2.8],.2,.2),'Copper'])}
 w.push([beam([0,14.2,2.9],[0,2.2,.4],.1,.1),'Copper',3,'#6b4030'])
 carve(kit,'Winder',w)
 carve(kit,'Lode',[[new T.ConeGeometry(.5,2.6,6,1).toNonIndexed().translate(0,1.1,0),'Ore'],[new T.ConeGeometry(.32,1.6,5,1).toNonIndexed().rotateZ(-.45).translate(.55,.6,.1),'Ore'],[new T.ConeGeometry(.26,1.3,5,1).toNonIndexed().rotateZ(.5).translate(-.45,.5,-.1),'Ore']])
 carve(kit,'Boulder',[[new T.IcosahedronGeometry(1,1).toNonIndexed(),'UnevenBrick',2.2,'#b88a78']])
 carve(kit,'Crook',[[horn([[0,0,0],[0,2.6,0],[.1,4.6,0],[1.1,5.7,0],[2.2,5.3,0],[2.3,4.7,0]],.24,.13,{rings:14,sides:7,bands:4}),'Copper',3,'#ffc48a']])
}
function lodge(j,h,x,z,a,s,n){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,a,s);j.put('Footing',0,0,0,0,{tint:brick});j.put('Logs',0,0,0);j.put('Swoop',0,0,0)
 j.put('DoorFrame_Round_WoodDark',0,.2,3.42,0,{s:[1.2,1.05,1.5]});j.put('Door_8_Round',-.6,.22,3.42,0,{s:[1.15,1.02,1.1],tint:'#6fc4ac'})
 for(const e of [-1,1]){j.put('Window_Wide_Round1',e*2.05,.65,3.42,0,{s:.86});j.put('Lantern_Wall',e*1.12,1.9,3.5,0,{s:.85});glow(j,e*1.12,2.17,4.3,.1)}
 j.put('Window_Wide_Flat1',0,3.75,3.42,0,{s:1.05});j.put('Gear',0,7.1,3.62,n,{s:1});j.put('Balcony_Cross_Straight',0,3.05,3.95,0,{s:[1.5,.9,1]})
 // A copper flue with an elbow.
 const q=n%2?1:-1;j.lathe('Copper',q*2.3,4.4,-1.6,[[0,.55],[5.2,.5]],{sides:9,tint:'#e8a070'});for(const t of [6.6,9])j.lathe('Copper',q*2.3,t,-1.6,[[0,.52],[.04,.7],[.36,.7],[.4,.52]],{sides:9});j.lathe('Copper',q*2.3,9.9,-1.6,[[0,.35],[.1,1],[.7,.3],[1.1,0]],{sides:9})
 j.put('Stairs_Exterior_Straight_Center',0,-.55,4.4,0,{s:[1.1,.8,.8],tint:brick})
 stack(j,h,x,z,a,[['Barrel',3.9*s,4.6*s,.4,{s:1.1}],['Crate_Wooden',-3.6*s,4.5*s,.2],n%2?['Barrel_Apples',-2.6*s,4.7*s,1]:['Bag',2.9*s,4.7*s,1]])
}
function still(j,h,x,z,s,n){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,n?-.3:0,s)
 j.lathe('UnevenBrick',0,-.8,0,[[0,3.2,.7],[2.9,2.9],[3,3.15],[3.4,3.1],[3.42,2.4]],{sides:12,tile:2.6,tint:brick})
 j.lathe('Copper',0,2.55,0,[[0,2.3],[.5,2.85],[1.5,3.05],[2.6,2.75],[3.7,1.9],[4.5,1.15],[5.2,.95],[6.2,.8]],{sides:16});j.lathe('Copper',0,4,0,[[0,2.95],[.05,3.2],[.4,3.18],[.45,2.9]],{sides:16,tint:'#ffc48a'});j.lathe('Copper',0,6.6,0,[[0,1.3],[.05,1.55],[.35,1.5],[.4,1.1]],{sides:12,tint:'#ffc48a'})
 j.put('Neck',0,0,0,n*2.2);const a=n*2.2,X=-4.3*cos(a)+.8*sin(a),Z=4.3*sin(a)+.8*cos(a);j.lathe('WoodTrim',X,-.6,Z,[[0,1.05,.7],[1.9,1.3],[3.9,1.1],[3.92,.3]],{sides:12,tint:'#c98a58'});for(const t of [.5,2.6])j.lathe('Copper',X,t,Z,[[0,1.2],[.02,1.36],[.3,1.36],[.32,1.2]],{sides:12})
 // Fire mouths all round.
 for(let k=0;k<3;k++){const b=(k-1)*1.15;j.put('DoorFrame_Round_Brick',sin(b)*3.2,-.35,cos(b)*3.2,b,{s:[1.4,1.02,1.6],tint:'#e0b49c'});j.lathe('Flame',sin(b)*2.6,-.3,cos(b)*2.6,[[0,.66],[1.2,.62],[1.9,.4],[2.05,0]],{sides:8})}
 for(let k=0;k<14;k++){const b=k*TAU/14;j.lathe('Copper',sin(b)*3.06,3.95,cos(b)*3.06,[[0,0],[.08,.13],[.2,0]],{sides:4,tint:'#ffd9a8'})}
}
function winder(j,h,x,z){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,.5,1.12);j.put('Winder',0,0,0);j.lathe('UnevenBrick',0,-.6,0,[[0,2.3,.7],[1.5,2.1],[1.55,2.3],[1.9,2.25],[1.92,1.7]],{sides:10,tile:2.4,tint:brick});j.lathe('Ore',0,.9,0,[[0,1.8],[.1,0]],{sides:10})
 j.lathe('Copper',0,1.9,.4,[[0,.7],[1.2,1],[1.22,.6]],{sides:9});for(let k=0;k<3;k++)j.put('Lode',.4*sin(k*2.1),2.8,.4+.4*cos(k*2.1),k,{s:.42})
 for(const e of [-1,1]){j.put('Lantern_Wall',e*2,5.4,2.3,0,{s:1.2});glow(j,e*2,5.78,3.4,.14)}
}
function heap(j,h,x,z,s=1){
 for(let k=0;k<9;k++){const a=k*2.4,r=k?1.1+.42*k**.7:0,X=x+sin(a)*r*s,Z=z+cos(a)*r*s,q=(1.7-.12*k)*s;j.frame(X,h(X,Z)-.15,Z,k*1.7);j.put('Boulder',0,q*.35,0,0,{s:[q*1.1,q*.85,q],rx:.2*sin(k)});if(k<6)j.put('Lode',.1,q*.75,.1,k,{s:q*.62,rz:.3*sin(k*3),rx:.3*cos(k*2)})}
}
function lamp(j,h,x,z,e,s=1){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,e>0?PI:0,s);j.lathe('UnevenBrick',0,-.4,0,[[0,.8,.7],[1.1,.62],[1.12,.78],[1.35,.74],[1.37,.2]],{sides:8,tile:2,tint:brick});j.put('Crook',0,.7,0)
 j.lathe('Copper',2.3,4.75,0,[[0,.62],[.1,.66],[.5,.14],[.75,0]],{sides:8,tint:'#ffc48a'});j.lathe('Flame',2.3,4.05,0,[[0,.2],[.15,.34],[.6,.36],[.72,.2]],{sides:8});for(let k=0;k<6;k++){const a=k*TAU/6;j.lathe('Copper',2.3+sin(a)*.44,3.95,cos(a)*.44,[[0,.035],[.85,.035]],{sides:3})}j.lathe('Copper',2.3,3.75,0,[[0,0],[.08,.3],[.24,.5],[.3,.4]],{sides:8})
 j.put('Gear',0,2.6,.02,PI/2,{s:.5})
}
const leafy={key:'stillhollow',map:'UnevenBrick',paint:`
   // Warm setts with copper bands let into them, and leaves blown in from the edges.
   vec3 g=texture2D(grain,vLay/3.).rgb;float gap=smoothstep(.12,.34,dot(g,vec3(.3,.5,.2))),r=length(vLay-vec2(${CX},${CZ})),a=atan(vLay.x-float(${CX}),vLay.y-float(${CZ}));
   vec3 dye=mix(vec3(1.18,.82,.62),vec3(.98,.72,.66),.5+.5*sin(vLay.x*.5+sin(vLay.y*.36)*2.));
   float band=smoothstep(.34,.24,abs(r-9.2))+smoothstep(.3,.2,abs(r-3.4))+smoothstep(.16,.08,abs(r-6.3)-.0)*.8;band+=smoothstep(.12,.05,abs(fract(a*12./6.2832)-.5)*r*.52)*step(3.4,r)*step(r,9.2);
   vec3 old=mix(vec3(.75,.33,.13),vec3(.25,.6,.5),smoothstep(-.3,1.,sin(vLay.x*1.7)*sin(vLay.y*1.9+vLay.x)));
   vec2 c=floor(vLay*3.1);vec2 w=fract(vLay*3.1)-.5;float s=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5),t=s*6.28;w=mat2(cos(t),-sin(t),sin(t),cos(t))*(w+vec2(s-.5,fract(s*7.)-.5)*.35);
   float leaf=smoothstep(.02,-.02,length(vec2(w.x*2.1,w.y))-.3+.1*abs(w.x))*step(s,1.05-vPaved*.92+.25*sin(vLay.x*.6)*sin(vLay.y*.5));
   vec3 fall=mix(vec3(.95,.55,.1),vec3(.8,.2,.07),fract(s*13.));
   diffuseColor.rgb=mix(mix(g*dye*1.15,old*(.55+.6*gap),min(1.,band)*.9),fall,leaf);
   diffuseColor.a=max(smoothstep(.05,.42,vPaved+.2*(gap-.5)),leaf*smoothstep(.0,.1,vPaved));`}
export async function raiseCopperwood(scene,{height:h,road}){
 const a=await request(TOWN);if(!a)return null
 const kit=openKit(a),group=new T.Group();group.name='Stillhollow'
 for(const m of kit.materials.values())dressMaterial(m,{leaf:m.name==='Banner'?.03:0})
 forge(kit);metals(kit);foreman(kit);parts(kit)
 const j=new Joiner(kit,h);let n=0,m=0
 for(const [kind,u,v,s=1,tu=0,tv=0] of layouts[1]){
  const x=CX+u,z=CZ+v
  if(kind==='log')lodge(j,h,x,z,atan2(tu-u,tv-v),s,n++)
  else if(kind==='kiln')still(j,h,x,z,s,m++)
  else if(kind==='headframe')winder(j,h,x,z)
  else if(kind==='ore')heap(j,h,x,z)
 }
 const [X,Z]=[CX+FOREMAN[0],CZ+FOREMAN[1]];j.eave=null;j.frame(X,h(X,Z)-.35,Z,0);j.put('Foreman',0,0,0)
 {const x=X-13.5,z=Z+3;j.frame(x,h(x,z),z,.5);j.put('Pick',0,0,0,0,{rz:.2,rx:-.1});for(const [u,v,q] of [[1.3,.4,1],[-1,1,.8],[0,-1.2,.9]]){j.frame(x+u,h(x+u,z+v)-.2,z+v,u);j.put('Boulder',0,0,0,0,{s:q})}}
 for(const [u,v,q] of [[-10,-9,.7],[10.5,1,.8]])heap(j,h,X+u,Z+v,q)
 for(const d of [-1,1]){lamp(j,h,CX+4.5*d,CZ+15,d,1.1);lamp(j,h,CX+22.5*d,CZ-4.3,d,.9)}
 group.add(lay(kit,h,[CX,CZ],(x,z)=>setts(x,z,road),leafy))
 const lair=raiseLair(1,kit,j,h,[CX,CZ],group),street=j.raise(group);scene.add(group)
 return {group,tick(time,camera,level){breeze.value=time;lair(time,camera);thin(street,camera,level)}}
}
