// Weapons and shields the hero carries: the item paintings themselves, cut out and raised
// into shape, so what is in the hand is what the bag shows. Colours come from dyes.js.
import * as T from './three.js'
import shapes,{ornaments} from './relief.js'
import {lightShader} from './light.js'
import {sheet,repaint} from './dyes.js'
// Class to shape. The ninth shape is the shield.
const forms=[0,1,2,3,4,5,6,4,7],SHIELD=8,ORNAMENT=9,art='arms.webp'
let on=false
// The plain renderer cannot draw pictures on shapes, so it keeps the simpler weapons.
export const drawArms=v=>{on=v}
export const armed=()=>on
const read=(s,Kind)=>new Kind(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
const cut=[],coats=new Map(),clock={value:0}
export const tickArms=t=>{clock.value=t}
export function relief(n){
 if(cut[n])return cut[n]
 const V=read(shapes[n][0],Int16Array),I=read(shapes[n][1],Uint16Array),c=V.length/5,P=new Float32Array(c*6),U=new Float32Array(c*4),X=new Uint16Array(I.length*2)
 for(let i=0;i<c;i++)for(let f=0;f<2;f++){
  const j=i+f*c,[x,y,h,u,v]=V.subarray(i*5,i*5+5);let z=h/1e4*(f?-1:1)
  // A shield bows away from the arm, and a bow is drawn edge on.
  if(n===SHIELD)z=.07+h/1e4*(f?.72:1.12)
  P[j*3]=n===2?z:x/1e4;P[j*3+1]=y/1e4;P[j*3+2]=n===2?-x/1e4:z;U[j*2]=u/2e4;U[j*2+1]=1-v/2e4
 }
 for(let i=0;i<I.length;i+=3){X.set([I[i],I[i+1],I[i+2]],i);X.set([I[i]+c,I[i+2]+c,I[i+1]+c],I.length+i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(X,1))
 g.computeVertexNormals();g.userData.shared=true;return cut[n]=g
}
// What each of the eight orders adds: ornament, place across (in half widths), rise, lean outward
// in degrees and length. Every row is mirrored on the other side.
const orders=[null,
 [['feather',1,-.02,158,.30],['feather',1.3,-.02,138,.23]],
 [['thorn',1,0,34,.34],['thorn',1.15,-.02,78,.24],['ray',.6,.05,14,.22]],
 [['crystal',.95,0,26,.36],['crystal',1.2,-.02,58,.26],['crystal',.55,.08,9,.24]],
 [['star',1.55,.14,0,.17],['star',2.1,-.03,18,.11],['crystal',1,0,48,.24]],
 [['ray',.7,.04,16,.36],['ray',.85,.02,38,.33],['ray',1,-.01,60,.28],['ray',1.05,-.04,84,.22]],
 [['horn',1,0,24,.42],['thorn',1.15,-.01,72,.26]],
 [['horn',1.05,-.01,54,.42],['horn',.75,.05,20,.32],['ray',1.15,-.04,98,.22]],
 [['wing',.9,0,20,.50],['wing',1,-.04,62,.38]]
]
// Where they sit on each shape: height, half width, depth and scale.
const seats=[[.21,.12,0,.95],[.60,.27,0,.9],[.40,.05,0,.7],[.15,.07,0,.55],[.93,.09,0,.85],[1.0,.12,0,.9],[.86,.10,0,.9],[.66,.10,0,.85],[.40,.24,.10,.9]]
const sets=new Map()
export function adorn(n,tier){
 const name=n+'/'+tier;if(sets.has(name))return sets.get(name)
 const P=[],U=[],X=[],[Y,W,Z,k]=seats[n]
 const put=(kind,x,y,turn,size,side)=>{
  const V=read(ornaments[kind][0],Int16Array),I=read(ornaments[kind][1],Uint16Array),c=V.length/5,cos=Math.cos(turn),sin=Math.sin(turn)
  for(const face of [1,-1]){
   const at=P.length/3
   for(let i=0;i<c;i++){
    const [a,b,h,u,v]=V.subarray(i*5,i*5+5),u1=-side*a/1e4*size,v1=b/1e4*size,px=x+u1*cos+v1*sin,py=y+v1*cos-u1*sin,pz=Z+h/1e4*size*face
    if(n===2)P.push(pz,py,-px);else P.push(px,py,pz)
    U.push(u/2e4,1-v/2e4)
   }
   for(let i=0;i<I.length;i+=3)face*side<0?X.push(at+I[i],at+I[i+1],at+I[i+2]):X.push(at+I[i],at+I[i+2],at+I[i+1])
  }
 }
 for(const [kind,across,rise,lean,size] of orders[tier]){
  const a=lean*Math.PI/180
  // A bow wears them on its outer curve, one set on each limb.
  if(n===2)for(const up of [1,-1])put(kind,-.05*across,up*(Y+rise),up>0?-a:Math.PI+a,size*k,-up)
  else for(const side of [-1,1])put(kind,side*W*across,Y+rise*k,side*a,size*k,side)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(X);g.computeVertexNormals();g.userData.shared=true
 sets.set(name,g);return g
}
// One coat of paint per shape and colour set. The alpha channel says what glows.
function coat(n,key,colours,own,power){
 const name=n+'/'+key;if(coats.has(name))return coats.get(name)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=300
 const g=canvas.getContext('2d',{willReadFrequently:true});g.fillStyle=colours[0];g.fillRect(0,0,300,300)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.MeshPhongMaterial({map,specular:0x33313c,shininess:26});m.userData.shared=true
 m.onBeforeCompile=shader=>{
  lightShader(shader,'charge');shader.uniforms.armClock=clock;shader.uniforms.power={value:power}
  shader.fragmentShader='uniform float armClock,power;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec4 paint=texture2D(map,vMapUv);diffuseColor.rgb*=paint.rgb;
   float charge=clamp((1.-paint.a)*2.05,0.,1.);`).replace('#include <opaque_fragment>',`
   float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   outgoingLight+=(diffuseColor.rgb*.45+.03)*edge*edge*edge;
   outgoingLight+=diffuseColor.rgb*charge*power*(1.+.28*sin(armClock*2.6+vMapUv.x*9.+vMapUv.y*7.));
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'arms'
 sheet(art).then(img=>{repaint(g,img,n,3,colours,own,300);map.needsUpdate=true})
 if(coats.size>40){const [k,old]=coats.entries().next().value;coats.delete(k);old.userData.shared=false}
 coats.set(name,m);return m
}
export function forge(cls,offhand,item,colours){
 const n=offhand?SHIELD:forms[cls],tier=item?.tier||0,r=item?.rarity||0
 const mesh=new T.Mesh(relief(n),coat(n,[cls,tier,r,colours].join(),colours,r===4,tier||r>2?.95:r===2?.6:r?.35:.12))
 // Drawn a little larger than life, so they read from behind on a phone.
 mesh.scale.setScalar(offhand?1.1:[1.12,1.14,1,1.2,1,1,1,1,1.16][cls])
 mesh.castShadow=true;mesh.receiveShadow=true
 if(tier){
  const extra=new T.Mesh(adorn(n,tier),coat(ORNAMENT,[cls,tier,r,colours].join(),colours,false,.95));extra.castShadow=true;mesh.add(extra)
 }
 return mesh
}
