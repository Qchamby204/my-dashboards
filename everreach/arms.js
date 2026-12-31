// Weapons and shields the hero carries: the item paintings themselves, cut out and raised
// into shape, so what is in the hand is what the bag shows. Colours come from dyes.js.
import * as T from './three.js'
import shapes from './relief.js'
import {lightShader} from './light.js'
import {sheet,repaint} from './dyes.js'
// Class to shape. The ninth shape is the shield.
const forms=[0,1,2,3,4,5,6,4,7],SHIELD=8,art='arms.webp'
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
 mesh.castShadow=true;mesh.receiveShadow=true;return mesh
}
