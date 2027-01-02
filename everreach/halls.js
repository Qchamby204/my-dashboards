// The mason's yard for the level 60 places: one stone room or open terrace at a time,
// with its walls, floor, sky and lamplight. spires.js, field.js and courts.js draw with it.
// It decides how a place looks. Who may walk where is up to spire.js and strife.js.
import * as T from './three.js'
import {paintTile} from './water.js'
import {breath} from './joiner.js'
import {horn} from './carve.js'
import {lightField,stoneMaterial,Quarry,layFloor,air,settle,ROCK,TIMBER,METAL,GLOW,CRYSTAL,LEAF} from './vault.js'
const {PI,sin,cos,abs,max,min,hypot,floor,ceil,round}=Math,TAU=PI*2,Y=[0,1,0]
// One colour for each armour tier.
export const gems=['#68c5ff','#f89041','#a9f2ff','#c57aff','#ffce4f','#3df3bd','#ff5a2b','#ffec99']
export const metal={kind:METAL,bevel:.03,sink:.03},wood={kind:TIMBER,bevel:.03,sink:.03},cloth={kind:LEAF,bevel:.02,sink:.02}

// A sky all round, with a sea of cloud below it. deep is how far down the clouds lie.
export function heaven(into,{top,haze,low,stars=0,cloud=1,sun=null}){
 const now={value:0},sky=new T.Mesh(new T.SphereGeometry(150,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{now,strokes:{value:paintTile()},top:{value:new T.Color(top)},haze:{value:new T.Color(haze)},low:{value:new T.Color(low)},stars:{value:stars},cloud:{value:cloud},sun:{value:new T.Color(sun||haze)},glow:{value:sun?1:0}},
  vertexShader:'varying vec3 way;void main(){way=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float now,stars,cloud,glow;uniform sampler2D strokes;uniform vec3 top,haze,low,sun;varying vec3 way;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   void main(){vec3 d=normalize(way);vec3 c=mix(haze,top,smoothstep(.0,.62,d.y));
    float s=max(0.,dot(d,normalize(vec3(-.5,.16,-1.))));c+=sun*glow*(pow(s,6.)*.35+pow(s,90.)*.8);
    if(stars>0.&&d.y>.02){vec3 a=abs(d);vec2 q=(a.y>a.x&&a.y>a.z?d.xz/a.y:a.x>a.z?d.zy/a.x:d.xy/a.z)*26.,e=floor(q);float p=h(e);
     if(p>.6){vec2 o=q-e-.2-.6*vec2(h(e+7.),h(e+13.));c+=stars*mix(vec3(.7,.82,1.),vec3(1.,.86,.7),h(e+3.))*(.6+.35*sin(now*(1.+p*3.)+p*80.))*exp(-dot(o,o)*190.)*smoothstep(.02,.2,d.y);}}
    // Drifts of cloud: thin streaks above, a rolling floor below.
    vec2 u=d.xz/(abs(d.y)+.16);float a=texture2D(strokes,u*.07+now*.0016).g,b=texture2D(strokes,u*.19-now*.0011+a*.1).g,m=smoothstep(.42,.68,a*.65+b*.4);
    if(d.y>0.)c=mix(c,mix(haze,vec3(1.),.22),m*.42*cloud*smoothstep(.0,.12,d.y)*(1.-smoothstep(.35,.8,d.y)));
    else c=mix(c,mix(low,mix(haze,vec3(1.),.3),smoothstep(.34,.7,a*.6+b*.45)),smoothstep(.0,-.16,d.y)*cloud);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}))
 sky.renderOrder=-99;sky.frustumCulled=false;sky.name='heaven';into.add(sky)
 return (t,camera)=>{now.value=t;if(camera)sky.position.copy(camera.position)}
}

// look: {box:[x0,x1,z0,z1], hold(x,z), lamps:[[x,y,z,hue,strength,reach]], dim:[r,g,b], gloss, moss, grown, seed}
export class Hall{
 constructor(look,plain=false){
  this.look=look;this.plain=plain;this.group=new T.Group();this.out={lights:[],flames:[],shafts:[]};this.turning=[];this.ticks=[]
  const calm=hue=>'#'+new T.Color(hue).lerp(new T.Color('#ffe9cf'),.42).getHexString()
  this.field=plain?null:lightField(look.box,look.hold,look.lamps.map(([x,y,z,c,k,r])=>[x,y,z,calm(c),k,r]),look.dim)
  this.stone=plain?new T.MeshBasicMaterial({vertexColors:true}):stoneMaterial(this.field,{moss:look.moss,grown:look.grown??0,gloss:look.gloss??.4})
  // Whatever stands outside the floor and behind the hero is left undrawn, so the camera can back
  // out through a wall. look.open gives the floor's half width, half length or radius, and the
  // height below which the ground stays.
  if(!plain&&look.open){const {x=99,z=99,r=99,low=.12}=look.open,m=this.stone,was=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);this.aside={value:new T.Vector4(0,0,0,0)}
   m.onBeforeCompile=s=>{was.call(m,s);s.uniforms.aside=this.aside;s.uniforms.edge={value:new T.Vector4(x,z,r,low)}
    s.fragmentShader='uniform vec4 aside,edge;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(vAt.y>edge.w&&(abs(vAt.x)>edge.x||abs(vAt.z)>edge.y||length(vAt.xz)>edge.z)&&dot(vAt.xz-aside.xy,aside.zw)>0.)discard;')}
   m.customProgramCacheKey=()=>key()+'|open'}
  this.q=new Quarry(look.seed||7,18);this.rnd=()=>this.q.rnd()
 }
 r(a,b){return this.q.range(a,b)}
 pick(list){return list[floor(this.q.rnd()*list.length)]}
 // Pour what has been laid so far, and let a frame through.
 async pour(){this.q.raise(this.group,this.stone,{name:'hall'});await breath()}
 // Something that moves, lit by the same lamps.
 part(make,into=this.group){const o=new T.Object3D(),p=new Quarry(77);p.near='one';make(p);p.raise(o,this.stone,{cast:false});into.add(o);return o}
 // A wall from a to b, seen from its left as you walk along it. hole(u,y) leaves a gap.
 wall(a,b,h,{tones,trim,course=[.62,.95],long=[1,1.9],hole=()=>false,foot=0,bevel=.07,rough=.03,plinth=true}){
  const q=this.q,L=hypot(b[0]-a[0],b[1]-a[1]),U=[(b[0]-a[0])/L,0,(b[1]-a[1])/L],N=[-U[2],0,U[0]];let y=foot,row=0
  while(y<h-.05){
   const base=row===0&&plinth,c=min(base?.6:q.range(...course),h-y);let u=row%2?-q.range(.3,.8):0
   while(u<L-.03){let w=q.range(...long);if(L-u-w<long[0]*.5)w=L-u;const s=max(0,u),e=min(L,u+w),m=(s+e)/2
    if(e-s>.08&&!hole(m,y+c/2))q.slab([a[0]+U[0]*m+N[0]*(base?.1:q.range(-.03,.05)),y+c/2,a[1]+U[2]*m+N[2]*(base?.1:0)],U,Y,N,e-s,c,base?trim:this.pick(tones),{bevel,rough,sink:.12})
    u+=w}
   y+=c;row++
  }
  return {at:(u,y,n=0)=>[a[0]+U[0]*u+N[0]*n,y,a[1]+U[2]*u+N[2]*n],U,N,L,turn:Math.atan2(N[0],N[2])}
 }
 // A round wall of straight facets.
 round(R,h,o,skip=()=>false){const n=o.facets??28,at=k=>{const a=k*TAU/n;return [sin(a)*R,cos(a)*R]};for(let k=0;k<n;k++){const a=(k+.5)*TAU/n;if(!skip(a))this.wall(at(k+1),at(k),h,{...o,hole:o.hole?(u,y)=>o.hole(u,y,k,a):undefined})}}
 paving({rects=[],R=0},{tones,trim,ring,ringKind,inlay=[]}){const joint='#'+new T.Color(tones[0]).multiplyScalar(.42).getHexString();for(const [a,b,c,d] of rects)this.q.slab([(a+b)/2,-.075,(c+d)/2],[1,0,0],[0,0,-1],Y,b-a,d-c,joint,{bevel:.01,sink:0});if(R)this.q.turn(0,-.075,0,[[0,R+.4,joint],[.001,0]],{sides:32});layFloor(this.q,{rects,hall:{x:0,z:0,r:R||-1}},{floor:tones,trim,ring:ring||trim,ringKind,inlay,medal:!R})}
 // An arch of cut stones between two points at the same height.
 arch(a,b,y,rise,{tone,key,n=11,w=.7,d=.8,kind=ROCK}){
  const L=hypot(b[0]-a[0],b[1]-a[1]),U=[(b[0]-a[0])/L,0,(b[1]-a[1])/L],N=[-U[2],0,U[0]],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2
  for(let i=0;i<n;i++){const t=(i+.5)/n*PI-PI/2,s=sin(t),c=cos(t),e=Math.atan2(s*rise,c*L/2),A=[U[0]*cos(e),-sin(e),U[2]*cos(e)],B=[U[0]*sin(e),cos(e),U[2]*sin(e)]
   this.q.block([mx+U[0]*s*L/2,y+c*rise,mz+U[2]*s*L/2],A,B,N,PI*(L/2+rise)/2/n+.05,i===n>>1?w*1.35:w,i===n>>1?d*1.15:d,i===n>>1?key||tone:i%2?tone:this.look.alt||tone,'fbu',{bevel:.06,sink:.06,kind})}
 }
 // Cloth with a border, a device and a forked end. face is the way it looks.
 banner(x,y,z,face,h,w,hue,trim,mark){
  const c=cos(face),s=sin(face),at=(u,v,n)=>[x+u*c+n*s,y+v,z-u*s+n*c],q=this.q,o={...cloth,rough:.01}
  const rows=6;for(let k=0;k<rows;k++){const n=.12*sin(k*1.1);q.block(at(0,-h*(k+.5)/rows,n),[c,0,-s],Y,[s,0,c],w,h/rows+.01,.05,hue,'fb',o);for(const e of [-1,1])q.block(at(e*(w/2-.07),-h*(k+.5)/rows,n+.03),[c,0,-s],Y,[s,0,c],.12,h/rows+.01,.05,trim,'fb',o)}
  for(const e of [-1,1])q.gem(...at(e*w*.25,-h+.05,.12*sin(5.5)),w*.27,h*.17,hue,{kind:LEAF,rx:PI,ry:face,sides:4,root:.8,neck:.1})
  q.block(at(0,.06,0),[c,0,-s],Y,[s,0,c],w+.5,.14,.14,trim,'fbltr',metal)
  if(mark){q.gem(...at(0,-h*.62,.16),w*.2,h*.27,mark,{kind:GLOW,glow:1.15,ry:face,sides:4,root:.8});q.gem(...at(0,-h*.34,.16),w*.13,h*.12,mark,{kind:GLOW,glow:1.15,ry:face,sides:4,root:.8})}
 }
 limb(points,a,b,tone,kind=METAL,o={}){const g=horn(points,a,b,{rings:o.rings??max(6,points.length*3),sides:o.sides??7,bands:o.bands??0});g.userData.far=horn(points,a,b,{rings:max(3,points.length+1),sides:4});this.q.add(g,[0,0,0],tone,{kind,glow:o.glow??1});g.dispose();g.userData.far.dispose()}
 async finish({dust='#ffe2b0',sky}={}){
  await this.pour()
  if(!this.plain){this.air=air(this.group,{...this.out,dust});await breath()}
  if(sky)this.sky=heaven(this.group,sky)
  return this
 }
 tick(t,p,camera,level=1){
  if(this.field)this.field.now.value=t
  if(this.aside&&camera){const u=camera.position.x-p.x,v=camera.position.z-p.z,d=hypot(u,v)||1;this.aside.value.set(p.x,p.z,u/d,v/d)}
  this.air?.tick(t,p.x,p.z);this.sky?.(t,camera)
  if(camera&&!this.plain)settle(this.stone,camera,level)
  for(const {0:o,1:v,2:axis='y'} of this.turning)o.rotation[axis]=t*v
  for(const f of this.ticks)f(t)
 }
 clear(){this.group.removeFromParent();this.group.traverse(o=>{o.geometry?.dispose();if(o.material&&o.material!==this.stone)o.material.dispose();if(o.isInstancedMesh)o.dispose()});this.stone.dispose()}
}
