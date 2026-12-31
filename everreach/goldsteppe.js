// Hornmarket, the town of Goldsteppe. Traders camp under striped silk, round a stone
// elephant that carried a palace on its back until it stopped to let the road go under.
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
const {PI,sin,cos,max,min,abs,sign,floor,hypot,atan2}=Math,TAU=PI*2
const CX=90,CZ=-90,sand='#ecc692',clay='#c98a58',ivory='#fff0d0'
const dyes=['#d02a24','#138f8a','#5a3fb0','#e0661a','#b8246e','#1f62b4']
export const PALACE=[0,44.6]
export const mosaic=yard([CX,CZ])

function cloths(kit){
 const silk=new T.MeshStandardMaterial({color:0xffffff,name:'Silk',roughness:.55,envMapIntensity:.7}),hide=new T.MeshStandardMaterial({color:0x7f86b4,name:'Hide',roughness:.72,envMapIntensity:.7}),ruby=new T.MeshStandardMaterial({color:0xff2f4e,name:'Ruby',emissive:0xc00828,emissiveIntensity:.6,roughness:.1,envMapIntensity:1.6})
 // uv.x runs from the ridge to the hem, uv.y across the stripes. The hem is worked in gold.
 silk.onBeforeCompile=s=>{
  lightShader(s,'0.');s.uniforms.breeze=breeze
  s.vertexShader='varying vec2 vWeave;varying vec3 vOld;uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWeave=uv;vOld=position;transformed.xz+=normal.xz*.05*sin(breeze*2.1+position.x*1.3+position.y*2.+position.z)*smoothstep(.55,1.,uv.x);')
  s.fragmentShader='varying vec2 vWeave;varying vec3 vOld;float gilt;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float t=vWeave.x,b=vWeave.y,k=fract(b),w=fwidth(b)+.01,band=smoothstep(.5-w,.5+w,k)*(1.-smoothstep(1.-w,1.,k))+(1.-smoothstep(0.,w,k))*.5;vec3 dye=diffuseColor.rgb,cream=vec3(.95,.84,.62);
   vec3 c=mix(dye,cream,band);float h=step(.84,t)*step(t,.97),e=smoothstep(.83,.845,t)*(1.-smoothstep(.855,.87,t))+smoothstep(.94,.955,t);
   float d=abs(fract(b*2.)-.5)+abs((t-.9)/.07)*.5;c=mix(c,dye*.42,h);gilt=max(min(1.,e),h*(1.-smoothstep(.3,.38,d))*step(.12,d));
   float s=abs(k-.5);gilt=max(gilt,(1.-smoothstep(.03,.05,abs(s-.25)))*step(t,.83)*.0);
   c*=.84+.16*sin(b*6.2832)+.05*sin(vOld.y*30.);diffuseColor.rgb=mix(c,vec3(1.,.62,.14),gilt);}`)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.05+.34*nightGlow);')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=gilt*.6;')
 }
 // Old hide of stone: folds, wear on top, and the painter's white rings and dots.
 hide.onBeforeCompile=s=>{
  lightShader(s,'0.')
  s.vertexShader='varying vec3 vOld;varying float vTop;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOld=position;vTop=normal.y;')
  s.fragmentShader='varying vec3 vOld;varying float vTop;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 q=vOld;float n=sin(q.x*1.1+2.*sin(q.y*.8))*sin(q.z*1.3+1.5*sin(q.y*.9+q.x)),f=abs(sin(q.y*4.2+1.4*sin(q.x*1.7+q.z*1.1)+.8*sin(q.z*3.1)));
   diffuseColor.rgb*=(.84+.16*n)*mix(.66,1.18,smoothstep(-.9,.9,vTop))*mix(.62,1.,smoothstep(.0,.22,f));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.68,.42),smoothstep(.72,1.,vTop+.2*n)*.55);}`)
 }
 ruby.onBeforeCompile=s=>{lightShader(s,'0.');s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=.6+1.6*nightGlow;')}
 for(const m of [silk,hide,ruby]){m.customProgramCacheKey=()=>'steppe'+m.name;dressMaterial(m);kit.materials.set(m.name,m)}
}
// A peaked roof that sags between its poles, with a scalloped hem. n poles, R wide, up from y0 to y1.
const peak=(n,R,y0,y1,low=.55)=>sheet((r,c)=>{const a=c*TAU,t=min(1,r/.84),u=max(0,(r-.84)/.16),sag=abs(sin(a*n/2)),q=R*(.03+.97*t**1.35)*(1-.055*sag*t);return [sin(a)*(q+.12*u),y0+(y1-y0)*(1-t)**1.45-.2*sag*t*t-u*low*(.55+.45*sag),cos(a)*(q+.12*u)]},12,n*4,{both:true})
const weave=(g,n)=>{const u=g.userData.strip;for(let k=1;k<u.length;k+=2)u[k]*=n;for(let k=0;k<u.length;k+=2)u[k]/=3;return g}
const pennon=(l,w)=>{const g=sheet((r,c)=>[r*l,(c-.5)*w*(1-r*.85)-.25*r*r,.12*sin(r*7)],6,1,{both:true});return weave(g,1)}
function parts(kit){
 for(const [i,dye] of dyes.entries()){
  const top=weave(peak(10,4.75,3.2,8.9),20),cap=weave(peak(8,1.75,8.1,10.9,.4),16),wall=weave(sheet((r,c)=>{const a=.42+c*(TAU-.84),R=3.85+.09*sin(a*30);return [sin(a)*R,3.35-r*3.5,cos(a)*R]},2,60,{both:true}),20)
  const flaps=both(e=>[[weave(sheet((r,c)=>{const y=3.1-r*3.1,w=.1+1.35*(1-sin(r*PI*.75)*.72)*c;return [e*(1.75-w),y,3.75+.16*sin(c*9)]},8,6,{both:true}),2),'Silk',3,ivory]])
  carve(kit,'Pavilion'+i,[[top,'Silk',3,dye],[cap,'Silk',3,dye],[wall,'Silk',3,dye],...flaps,[new T.CylinderGeometry(3.4,3.4,3,14,1,true).translate(0,1.6,0),'WoodTrim',3,'#5a2a20'],
   ...Array.from({length:10},(_,k)=>{const a=k*TAU/10;return [new T.CylinderGeometry(.11,.13,4,6).translate(sin(a)*4.6,1.45,cos(a)*4.6),'Gold']}).filter((_,k)=>k),
   ...Array.from({length:10},(_,k)=>{const a=k*TAU/10;return [new T.OctahedronGeometry(.24,0).scale(.8,1.4,.8).translate(sin(a)*4.6,3.62,cos(a)*4.6),'Gold']}),
   [new T.CylinderGeometry(.06,.1,1.8,6).translate(0,11.4,0),'Gold'],[new T.SphereGeometry(.34,8,6).translate(0,10.95,0),'Gold'],[pennon(2.6,.95).translate(.05,11.9,0),'Silk',3,dyes[(i+3)%6]]])
 }
 const g=[],H='Hide',rows=[[-9.2,.3,.3,12.2],[-8.9,2.6,2.3,12.1],[-7.6,4.4,3.7,12],[-5,5.2,4.3,12],[-1.5,5.4,4.4,12.1],[2,5.2,4.4,12.5],[4.6,4.5,4,13.1],[6.6,3.2,3,13.7],[7.6,.6,.6,13.9]]
 const at=z=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const f=max(0,min(1,(z-rows[i][0])/(rows[i+1][0]-rows[i][0])));return rows[i].map((v,k)=>v+(rows[i+1][k]-v)*f)}
 g.push([sheet((r,c)=>{const q=rows[Math.round(r*8)],a=c*TAU;return [cos(a)*q[1],q[3]+sin(a)*q[2],q[0]]},8,22),H])
 for(const e of [-1,1]){
  for(const [z,x] of [[4.2,7],[-5.8,7]]){g.push([horn([[e*3.3,12.6,z],[e*5,9,z],[e*x,4.6,z+(z>0?.35:-.2)],[e*x,-1,z]],2.75,1.75,{rings:9,sides:12}),H],[new T.CylinderGeometry(1.95,2.3,1.5,14).translate(e*x,.55,z),H]);for(const y of [1.9,4.4])g.push([new T.CylinderGeometry(2.3,2.35,.55,16).translate(e*x,y,z+.1),'Gold']);for(let k=0;k<5;k++){const a=-1+k*.5;g.push([new T.SphereGeometry(.5,7,4).scale(1,1,.6).translate(e*x+sin(a)*2.1,.3,z+cos(a)*2.1),'RockTrim',3,'#fff0d8'])}for(let k=0;k<8;k++){const a=k*TAU/8;g.push([new T.OctahedronGeometry(.3,0).translate(e*x+sin(a)*2.3,3.9,z+.1+cos(a)*2.3),k%2?'Ruby':'Gold'])}}
  // Ears like sails, edged with gold.
  const ear=(r,c)=>{const a=.62-c*2.2,R=(5.6+1.2*sin(c*PI*1.1)-1.1*c)*r;return [e*(1.9+cos(a)*R*.94+.2),15.3+sin(a)*R,8-cos(a)*R*.42+.35*sin(r*5+c*4)]};g.push([sheet(ear,6,14,{both:true}),H,3,'#c9c4e4']);for(let k=0;k<14;k++)g.push([beam(ear(1,k/14),ear(1,(k+1)/14),.3,.3),'Gold']);for(let k=0;k<3;k++){const p=ear(1,.86+k*.06);g.push([new T.TorusGeometry(.5,.1,5,12).translate(p[0],p[1]-.6,p[2]),'Gold'],[new T.OctahedronGeometry(.3,0).scale(.8,1.5,.8).translate(p[0],p[1]-1.5,p[2]),'Ruby'])}
  g.push([new T.SphereGeometry(2,12,8).translate(e*1.15,16.3,9.3),H],[new T.SphereGeometry(.5,10,7).translate(e*2.52,15,11),'Gold'],[new T.SphereGeometry(.34,8,6).translate(e*2.66,15,11.27),'Ruby'],[horn([[e*1.6,15.4,11.6],[e*2.6,15.75,11.2],[e*3,15.3,10.2]],.34,.2,{rings:5,sides:6}),H])
  // Tusks, ringed with gold.
  g.push([horn([[e*1.5,13.4,10],[e*2.8,11.3,12.6],[e*3.6,11,15.9],[e*3.1,13.4,18.6],[e*2.2,16.4,19.4]],.78,.06,{rings:16,sides:9}),'RockTrim',3,'#fff4e0']);for(const [x,y,z,t] of [[2.45,11.85,11.9,.9],[3.35,10.95,14.4,.2]])g.push([new T.CylinderGeometry(.92,.92,.5,10).rotateX(PI/2+(t>.5?.7:.05)).translate(e*x,y,z),'Gold'])
 }
 g.push([new T.SphereGeometry(3.1,14,10).scale(.98,1.02,1).translate(0,14.7,8.9),H])
 g.push([horn([[0,13.9,11],[0,11.9,13.2],[0,12.2,16],[0,14.8,17.8],[0,17,17.7],[0,18.3,16.4],[0,18.2,15]],1.55,.5,{rings:22,sides:11,bands:2}),H])
 for(const [y,z,r] of [[12,13.6,1.45],[12.9,16.6,1.28],[16.4,18.1,1.05]])g.push([new T.TorusGeometry(r,.2,6,16).rotateX(y>16?PI/2:z>16?.8:0).translate(0,y,z),'Gold'])
 // A headpiece of gold plates and one great ruby.
 g.push([slab([[-1.5,2.6],[0,3.4],[1.5,2.6],[1.7,.6],[.8,-1.4],[0,-2.6],[-.8,-1.4],[-1.7,.6]],.35,.16).rotateX(-.36).translate(0,15.9,11.7),'Gold'],[new T.OctahedronGeometry(.95,0).scale(.8,1.25,.7).rotateX(-.36).translate(0,16.3,12.1),'Ruby'])
 for(let k=0;k<9;k++){const a=(k-4)*.3;g.push([new T.ConeGeometry(.24,1.6+.7*cos(a*1.2),5).translate(0,.8,0).rotateZ(-a*.8).translate(sin(a)*2.6,17.9+cos(a)*.6,9.4),'Gold'])}
 // The caparison, down both flanks, with bells along its hem.
 for(const e of [-1,1])g.push([weave(sheet((r,c)=>{const z=-7.6+c*10.6,q=at(z),t=PI/2-r*1.95,out=.28+.25*r,dip=r*r*(1.1+.5*abs(sin(c*PI*7)));return [e*max(0,cos(t))*(q[1]+out)+(t<0?e*0:0),q[3]+sin(t)*(q[2]+out)-dip,z]},10,42,{both:true}),14),'Silk',3,dyes[0]])
 for(const e of [-1,1])for(let k=0;k<=7;k++){const z=-7.6+k*10.6/7,q=at(z);g.push([new T.SphereGeometry(.34,7,5).scale(1,1.3,1).translate(e*(q[1]*.93+.5),q[3]-.37*(q[2]+.5)-1.5,z),'Gold'])}
 g.push([weave(sheet((r,c)=>{const x=(c-.5)*3.4*(1-.25*r),a=r*1.5;return [x,11.4+(cos(a))*5.2-.4*abs(sin(c*PI*3))*r,-7.4-sin(a)*2.5]},7,10,{both:true}),5),'Silk',3,dyes[3]])
 // The palace: a gilded deck, lattice rails, slim columns, one great roof and two small.
 g.push([new T.BoxGeometry(8.4,.8,9.6).translate(0,17.1,-2.4),'WoodTrim',3,'#a85c3c'],[new T.BoxGeometry(8.9,.32,10.1).translate(0,17.6,-2.4),'Gold']);for(const e of [-1,1]){for(let k=0;k<7;k++)g.push([slab([[-.6,-.9],[.6,-.9],[.42,.1],[0,.7],[-.42,.1]],.16,.05).rotateY(PI/2).rotateX(PI).translate(e*4.4,16.4,-6.6+k*1.4),'Gold']);for(let k=0;k<4;k++)g.push([beam([e*3.9,16.8,-6+k*2.4],[e*3.3,13.6,-6+k*2.4],.36,.36),'WoodTrim',3,'#8a4a30'])
  for(let k=0;k<9;k++)g.push([new T.CylinderGeometry(.09,.09,1.1,5).translate(e*4.2,18.3,-7+k*1.15),'Gold']);g.push([beam([e*4.2,18.9,-7.2],[e*4.2,18.9,2.4],.2,.2),'Gold'])}
 for(const z of [-7.1,2.3]){for(let k=0;k<7;k++)g.push([new T.CylinderGeometry(.09,.09,1.1,5).translate(-3.6+k*1.2,18.3,z),'Gold']);g.push([beam([-4.2,18.9,z],[4.2,18.9,z],.2,.2),'Gold'])}
 for(let k=0;k<8;k++){const a=k*TAU/8+PI/8;g.push([new T.CylinderGeometry(.17,.2,5,7).translate(sin(a)*3.9,20.1,-2.6+cos(a)*3.9),'Gold'])}
 g.push([new T.CylinderGeometry(2.4,2.6,6,10).translate(0,20.6,-2.6),'WoodTrim',3,'#7a3428'],[weave(peak(10,5.9,22,28.6,.8),20).translate(0,0,-2.6),'Silk',3,dyes[0]],[weave(peak(8,2.3,27.6,31.6,.5),16).translate(0,0,-2.6),'Silk',3,dyes[0]],[new T.SphereGeometry(.5,9,7).translate(0,31.7,-2.6),'Gold'],[new T.CylinderGeometry(.05,.12,3,6).translate(0,33.2,-2.6),'Gold'],[pennon(3.6,1.3).translate(.05,34,-2.6),'Silk',3,dyes[3]])
 for(const e of [-1,1])for(const z of [1.5,-6.4]){g.push([weave(peak(6,1.45,20.2,22.7,.4),12).translate(e*3.6,0,z),'Silk',3,dyes[z>0?3:1]],[new T.CylinderGeometry(.12,.12,2.7,6).translate(e*3.6,19,z),'Gold'],[new T.OctahedronGeometry(.3,0).scale(.7,1.6,.7).translate(e*3.6,22.9,z),'Gold'])}
 carve(kit,'Elephant',g)
 // Wind wheel: six silk sails on gilded spars.
 const w=[[new T.CylinderGeometry(.6,.6,1.3,10).rotateX(PI/2),'Gold'],[new T.ConeGeometry(.6,1,8).rotateX(PI/2).translate(0,0,1.1),'Gold']];for(let k=0;k<6;k++){const a=k*TAU/6;w.push([beam([0,0,.1],[sin(a)*5.4,cos(a)*5.4,.1],.18,.18),'WoodTrim',3,'#a4683f'],[weave(sheet((r,c)=>{const l=1+r*4.2,u=c*(1.25+r*1.1);return [sin(a)*l+cos(a)*u,cos(a)*l-sin(a)*u,.1+.5*c*c]},5,3,{both:true}),2),'Silk',3,dyes[k%2?0:3]])}carve(kit,'Sails',w)
 carve(kit,'Onion',[[new T.LatheGeometry([[0,1.5],[.4,1.9],[1.1,2.05],[1.9,1.75],[2.6,1.1],[3.2,.5],[4,.16],[4.9,.02]].map(([y,r])=>new T.Vector2(r,y)),14),'Gold']])
 carve(kit,'Merlon',[[slab([[-.5,0],[.5,0],[.5,.65],[.26,.65],[.26,1],[0,1.3],[-.26,1],[-.26,.65],[-.5,.65]],.4,.05),'UnevenBrick',2.6,sand]])
 carve(kit,'Rug',[[weave(sheet((r,c)=>[(c-.5)*2.6,.05,(r-.5)*4.2],1,1,{flip:true}),3),'Silk']])
 carve(kit,'Goose',[[horn([[0,0,0],[0,3.4,0],[.2,5.4,0],[1.3,6.3,0],[2.4,5.7,0]],.22,.09,{rings:14,sides:7,bands:4}),'Gold']])
 const lan=[[0,.1],[.12,.5],[.5,.78],[1,.78],[1.4,.5],[1.52,.16]];carve(kit,'Lantern',[[weave((()=>{const g=sheet((r,c)=>{const [y,R]=lan[Math.round(r*5)],a=c*TAU;return [sin(a)*R,1.52-y,cos(a)*R]},5,14,{flip:true});return g})(),8),'Silk'],[new T.CylinderGeometry(.2,.34,.2,8).translate(0,1.6,0),'Gold'],[new T.ConeGeometry(.12,.6,6).rotateX(PI).translate(0,-.3,0),'Gold']])
}
const both=f=>[-1,1].flatMap(f)
function pavilion(j,h,x,z,a,s,n){
 const y=h(x,z),dye=n%6;j.eave=null;j.frame(x,y,z,a,s);j.lathe('UnevenBrick',0,-.9,0,[[0,4.5,.8],[.98,4.35],[1,4.1],[1,0]],{sides:20,tile:2.7,tint:sand});j.put('Pavilion'+dye,0,.1,0)
 j.put('Rug',0,.12,4.6,0,{tint:dyes[(dye+2)%6]});for(const e of [-1,1]){j.put('Lantern',e*1.75,2.05,4.75,0,{s:.55,tint:dyes[(dye+3)%6]});glow(j,e*1.75,2.45,5.3,.1)}
 stack(j,h,x,z,a,[['Vase_2',2.9*s,5.1*s,.4,{s:1.3}],['Vase_4',3.6*s,4.8*s,.8,{s:1.2}],['Bag',-2.9*s,5.1*s,1,{s:1.2}],n%2?['FarmCrate_Apple',-3.8*s,4.9*s,.3]:['FarmCrate_Carrot',-3.8*s,4.9*s,.3]])
}
function turret(j,h,x,z,H,s=1){const y=h(x,z);j.eave=null;j.frame(x,y,z,0,s);j.lathe('UnevenBrick',0,-1,0,[[0,1.7,.75],[1.3,1.45],[H+1,1.25]],{sides:12,tile:2.6,tint:sand});for(const t of [H-.5,H*.5])j.lathe('RockTrim',0,t,0,[[0,1.3],[.1,1.65],[.4,1.65],[.5,1.3]],{sides:12,tile:1.5,tint:clay});j.put('Onion',0,H,0,0,{s:.86});for(let k=0;k<4;k++)j.put('Window_Thin_Round1',sin(k*PI/2+.6)*1.36,H-2.4,cos(k*PI/2+.6)*1.36,k*PI/2+.6,{s:.62})}
function court(j,h,x,z){
 for(const [u,v,H] of [[-7,7.4,6],[6.6,7.4,5],[-7,-5.4,5],[6.6,0,4.6]])turret(j,h,x+u,z+v,H)
 const wall=(u,v,a,n)=>{for(let k=0;k<n;k++){const X=x+u+cos(a)*k*2,Z=z+v-sin(a)*k*2,y=h(X,Z)-.3;j.frame(X,y,Z,a);for(const d of [0,PI])j.put('Wall_UnevenBrick_Straight',0,0,d?-.3:.3,d,{s:[1.02,.95,1],skip:'WoodTrim',tint:sand});j.put('Prop_ExteriorBorder_Straight1',0,2.75,-.5,0,{s:[1.02,1.5,1.45],tint:clay});for(const e of [-.5,.5])j.put('Merlon',e,3,0,0)}}
 wall(-5.4,7.4,0,6);wall(-7,5.8,PI/2,6);wall(6.6,6,PI/2,3)
 for(const [u,v,a,n] of [[-3.4,3.8,.3,1],[2.4,4.4,-.4,0]]){const X=x+u,Z=z+v,y=h(X,Z);j.frame(X,y,Z,a);j.put('Prop_Wagon',0,.05,0,0,{s:1.15});j.put('Lantern',0,2.5,0,0,{s:.6,tint:dyes[n]})}
 stack(j,h,x,z,0,[['Barrel',-5.4,.6,.2],['Barrel',-5.5,-.6,1],['Crate_Wooden',-5.3,-2,.3],['Bag',4.9,2.4,1,{s:1.3}],['Vase_4',5.2,5.8,1,{s:1.4}],['Crate_Wooden',-.4,6.1,.5]])
}
function mill(j,h,x,z,s,n){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,.3,s);j.lathe('UnevenBrick',0,-1,0,[[0,3.1,.7],[1.6,2.75,.9],[11,1.9]],{sides:12,tile:2.7,tint:sand});for(const [t,r] of [[3.4,2.6],[6.6,2.3],[9.6,1.98]])j.lathe('RockTrim',0,t,0,[[0,r],[.1,r+.35],[.45,r+.35],[.55,r]],{sides:12,tile:1.6,tint:clay});j.lathe('Gold',0,10,0,[[0,1.9],[.1,2.5],[.35,2.5],[.5,1.7]],{sides:12});j.put('Onion',0,10.3,0,0,{s:1.15})
 for(let k=0;k<10;k++){const a=k*TAU/10;j.put('Merlon',sin(a)*2.2,10.25,cos(a)*2.2,a,{s:.62})}
 j.put('DoorFrame_Round_Brick',0,-.1,2.75,0,{s:[1.2,1.05,1.7],tint:clay});j.put('Door_8_Round',-.6,-.05,2.78,0,{s:[1.15,1.02,1.1],tint:'#3fb0a8'});for(const [a,q] of [[1.4,4.4],[-1.4,4.4],[0,4.3],[2.6,7.4]])j.put('Window_Thin_Round1',sin(a)*2.5,q,cos(a)*2.5,a,{s:.95})
}
function well(j,h,x,z){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,0);j.lathe('UnevenBrick',0,-1,0,[[0,4,.7],[1.2,3.9],[1.22,2.2],[2,2.1],[2.2,2.35],[2.35,2.3],[2.37,1.8]],{sides:16,tile:2.6,tint:sand});j.lathe('Gold',0,1.15,0,[[0,2.3],[.05,2.46],[.2,2.46],[.25,1.9]],{sides:16});j.lathe('Pool',0,1.05,0,[[0,1.9],[.05,0]],{sides:16})
 for(let k=0;k<8;k++){const a=(k+.5)*TAU/8,u=sin(a)*3.1,v=cos(a)*3.1;j.lathe('RockTrim',u,.2,v,[[0,.42],[.3,.42],[.4,.26],[3.7,.22],[3.9,.42],[4.2,.45]],{sides:8,tile:1.6,tint:ivory});j.lathe('Gold',u,4.1,v,[[0,.3],[.06,.5],[.2,.5],[.26,.3]],{sides:8});j.put('Lantern',sin(a+.39)*3.1,3,cos(a+.39)*3.1,0,{s:.42,tint:dyes[k%6]})}
 j.lathe('RockTrim',0,4.35,0,[[0,3],[0,3.7],[.5,3.85],[.6,3.4]],{sides:16,tile:1.6,tint:clay});j.put('Onion',0,4.8,0,0,{s:[1.75,1.35,1.75]})
}
function campfire(j,h,x,z){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,0);j.lathe('UnevenBrick',0,-.6,0,[[0,1.7,.8],[1,1.5],[1.05,1.65],[1.25,1.6],[1.27,1]],{sides:12,tile:2,tint:clay});for(let k=0;k<6;k++){const a=k*TAU/6;j.lathe('Flame',sin(a)*.5,.4,cos(a)*.5,[[0,.35],[.4,.42],[1.1+.5*(k%2),0]],{sides:6})}j.lathe('Flame',0,.4,0,[[0,.5],[.7,.6],[2.4,0]],{sides:7})
 for(let k=0;k<6;k++){const a=k*TAU/6+.4,X=x+sin(a)*3.7,Z=z+cos(a)*3.7;j.frame(X,h(X,Z),Z,a+PI/2);j.put('Rug',0,0,0,0,{s:[.72,1,.72],tint:dyes[k%6]});j.put('Bag',.1,.05,.5,k,{s:1.1})}
}
function lamp(j,h,x,z,e,s=1){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,e>0?PI:0,s);j.lathe('UnevenBrick',0,-.4,0,[[0,.8,.7],[1.1,.62],[1.12,.78],[1.35,.74],[1.37,.2]],{sides:8,tile:2,tint:sand});j.put('Goose',0,.7,0)
 j.put('Lantern',2.4,4.65,0,0,{s:1,tint:dyes[0]});j.put('Lantern',1.35,4.9,.1,0,{s:.62,tint:dyes[3]});j.put('Lantern',2.4,3.35,0,0,{s:.55,tint:dyes[1]});j.lathe('Gold',1.35,5.9,.1,[[0,.02],[1,.02]],{sides:3})
}
const tiled={key:'hornmarket',map:'UnevenBrick',paint:`
   // Sun-baked tiles, a market rosette in glaze, and sand over the edges.
   vec3 g=texture2D(grain,vLay/2.9).rgb;vec2 m=vLay-vec2(${CX},${CZ});float gap=smoothstep(.12,.34,dot(g,vec3(.3,.5,.2))),r=length(m),a=atan(m.x,m.y);
   vec3 dye=mix(vec3(1.32,1.02,.7),vec3(1.2,.84,.6),.5+.5*sin(vLay.x*.5+sin(vLay.y*.36)*2.));
   float k=a*12./6.2832,p=abs(fract(k)-.5)*2.,petal=smoothstep(.06,-.06,abs(r-6.4)/2.3+pow(p,1.6)-1.),inner=smoothstep(.06,-.06,abs(r-6.4)/1.5+pow(p,1.6)-.62);
   float mask=step(r,10.4);dye=mix(dye,vec3(.22,.62,.72),mask*step(3.7,r)*.85);dye=mix(dye,vec3(1.35,.32,.2),petal*mask*step(3.7,r)*.92);dye=mix(dye,vec3(1.6,1.22,.62),inner*step(3.7,r));dye=mix(dye,vec3(1.3,.34,.22),step(r,3.3)*.85);
   float ring=smoothstep(.26,.16,abs(r-10.2))+smoothstep(.26,.16,abs(r-3.6))+smoothstep(.2,.1,abs(r-9.3));
   vec3 c=mix(g*dye*1.12,vec3(1.,.66,.22)*(.5+.6*gap),min(1.,ring));
   float dune=smoothstep(.3,.95,1.-vPaved+.3*sin(vLay.x*.8+sin(vLay.y*1.1))*sin(vLay.y*.7)+.25*(1.-gap));diffuseColor.rgb=mix(c,vec3(.86,.6,.28)*(.93+.07*sin(vLay.y*5.+2.*sin(vLay.x*.9))),dune*.85);
   diffuseColor.a=smoothstep(.05,.4,vPaved);`}
export async function raiseGoldsteppe(scene,{height:h,road}){
 const a=await request(TOWN);if(!a)return null
 const kit=openKit(a),group=new T.Group();group.name='Hornmarket'
 for(const m of kit.materials.values())dressMaterial(m,{leaf:m.name==='Banner'?.03:0})
 forge(kit);cloths(kit);parts(kit)
 const pool=new T.MeshStandardMaterial({color:0x1fb8c4,name:'Pool',emissive:0x0a6a78,roughness:.06,envMapIntensity:1.6});pool.onBeforeCompile=s=>lightShader(s,'0.');pool.customProgramCacheKey=()=>'steppePool';dressMaterial(pool);kit.materials.set('Pool',pool)
 const j=new Joiner(kit,h),turning=[];let n=0
 for(const [kind,u,v,s=1,tu=0,tv=0] of layouts[4]){
  const x=CX+u,z=CZ+v
  if(kind==='tent')pavilion(j,h,x,z,atan2(tu-u,tv-v),s,n++)
  else if(kind==='court')court(j,h,x,z)
  else if(kind==='well')well(j,h,x,z)
  else if(kind==='fire')campfire(j,h,x,z)
  else if(kind==='catcher'){mill(j,h,x,z,s,turning.length);const g=moving(kit,'Sails');g.position.set(x+sin(.3)*2.75*s,h(x,z)+8.2*s,z+cos(.3)*2.75*s);g.rotation.y=.3;g.scale.setScalar(s);group.add(g);turning.push(g)}
 }
 const [X,Z]=[CX+PALACE[0],CZ+PALACE[1]];j.eave=null;j.frame(X,h(X,Z)-.3,Z,0,.86);j.put('Elephant',0,0,0)
 for(const d of [-1,1]){lamp(j,h,CX+4.5*d,CZ+15,d,1.1);lamp(j,h,CX+22.5*d,CZ-4.3,d,.9)}
 group.add(lay(kit,h,[CX,CZ],(x,z)=>mosaic(x,z,road),tiled))
 const lair=raiseLair(4,kit,j,h,[CX,CZ],group),street=j.raise(group);scene.add(group)
 return {group,tick(time,camera,level){breeze.value=time;lair(time,camera);thin(street,camera,level);if(!calm())for(const [i,g] of turning.entries())g.rotation.z=-time*(.5+.13*i)}}
}
