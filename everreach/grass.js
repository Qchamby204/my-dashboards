// Thick grass and flowers around the hero. One small clump is drawn thousands of
// times, and every blade works out its own place, so nothing is stored or moved
// by the processor. Blades keep their spot in the world as the patch follows.
import * as T from './three.js'
import {lightShader} from './light.js'

// Metres a side, and clumps along it, for picture quality 0, 1 and 2.
const patch=[[20,42],[32,76],[42,104]]
// Region by region: how thick, how tall, tip tint, and two flower colours.
const kinds=[
 [1,.54,'#d9e86a','#ffd84a','#ffffff'],[.9,.58,'#ffc45c','#ff8a3c','#ffe9a8'],[.34,.30,'#e9f7ff','#a9dcff','#ffffff'],[.9,.50,'#d99cff','#f6b8ff','#8fd0ff'],
 [.85,.60,'#ffe08a','#ff7a50','#fff0b0'],[1,.54,'#a8f08a','#ff8fb0','#fff2a0'],[.22,.30,'#ff8a4a','#ff6a2a','#ffb050'],[1,.46,'#c6fff0','#ffffff','#ffe27a']]
const clearings=[]
// Keep grass off paving, floors and anything else laid on open ground. Call it while the world is being built.
export function keepClear(x,z,r){clearings.push([x,z,r])}

export class Grass{
 // land: {colours, worn, heights, S, rows, step, open(x,z)} from buildWorld, one entry per terrain corner.
 constructor(scene,land,zoneAt){
  const {colours,worn,heights,S,rows,step,open}=land,n=S*rows,paint=new Uint8Array(n*4),tall=new Float32Array(n)
  for(let j=0;j<rows;j++)for(let i=0;i<S;i++){
   const k=i+j*S,x=i*step-360,z=j*step-180,h=heights[k]
   const lean=Math.max(Math.abs(heights[Math.min(n-1,k+1)]-h),Math.abs(heights[Math.min(n-1,k+S)]-h))
   let thick=1-Math.min(1,worn[k]/255*2.3)
   if(h<2.05||h>7.5||lean>1.5||!open(x,z))thick=0
   if(land.paved&&land.paved(x,z)>.3)thick=0
   for(const [a,b,r] of clearings)thick=Math.min(thick,Math.max(0,Math.min(1,Math.hypot(x-a,z-b)-r)))
   for(let c=0;c<3;c++)paint[k*4+c]=Math.min(255,Math.sqrt(Math.max(0,colours[k*3+c]))*255)
   paint[k*4+3]=thick*kinds[zoneAt(x,z)][0]*255;tall[k]=h
  }
  const sheet=(data,format,type,filter)=>{const t=new T.DataTexture(data,S,rows,format,type);t.magFilter=t.minFilter=filter;t.needsUpdate=true;return t}
  const soil=sheet(paint,T.RGBAFormat,T.UnsignedByteType,T.LinearFilter);soil.wrapS=soil.wrapT=T.RepeatWrapping
  this.u={
   meadow:{value:soil},relief:{value:sheet(tall,T.RedFormat,T.FloatType,T.NearestFilter)},
   middle:{value:new T.Vector2()},grid:{value:new T.Vector2(76,.42)},breeze:{value:new T.Vector2(0,1)},feet:{value:Array.from({length:6},()=>new T.Vector4(0,0,0,0))},
   blade:{value:.46},tip:{value:new T.Color()},bloomA:{value:new T.Color()},bloomB:{value:new T.Color()}}
  // Three curved blades and one flower. x is the side, y the height, z which part it is.
  const at=[],index=[]
  for(let b=0;b<3;b++){const k=at.length/3;at.push(-1,0,b,1,0,b,-.72,.5,b,.72,.5,b,0,1,b);index.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)}
  // Petals: a heart, then ten points round it that alternate long and short.
  {const k=at.length/3;at.push(0,0,3);for(let i=0;i<10;i++){const a=i*Math.PI/5,f=i%2?.42:1;at.push(Math.sin(a)*f,Math.cos(a)*f,3);index.push(k,k+1+i,k+1+(i+1)%10)}}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index)
  this.clumps=new T.InstancedBufferAttribute(new Int16Array(Math.max(...patch.map(q=>q[1]))**2*2),2);this.clumps.setUsage(T.DynamicDrawUsage);g.setAttribute('clump',this.clumps)
  this.ground={paint,tall,S,rows,step};this.seen=new T.Matrix4();this.spot=[NaN,NaN]
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});m.userData.shared=true
  m.customProgramCacheKey=()=>'grass-2'
  m.onBeforeCompile=shader=>{
   lightShader(shader,'0.',true);Object.assign(shader.uniforms,this.u)
   shader.vertexShader=`attribute vec2 clump;uniform sampler2D meadow;uniform highp sampler2D relief;uniform vec2 middle,grid,breeze;uniform vec4 feet[6];uniform float blade;uniform vec3 tip,bloomA,bloomB;
   vec4 dice(vec2 p){vec4 q=fract(p.xyxy*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
   float lie(vec2 w){
    vec2 g=(w+vec2(360.,180.))/${step.toFixed(2)},f=fract(g);ivec2 i=ivec2(g);
    float b=texelFetch(relief,i+ivec2(1,0),0).r,c=texelFetch(relief,i+ivec2(0,1),0).r;
    return f.x+f.y<1.?texelFetch(relief,i,0).r*(1.-f.x-f.y)+b*f.x+c*f.y:texelFetch(relief,i+ivec2(1),0).r*(f.x+f.y-1.)+c*(1.-f.x)+b*(1.-f.y);
   }
   `+shader.vertexShader.replace('#include <begin_vertex>',`
   vec2 cell=clump;
   vec4 r=dice(cell),s=dice(cell+71.7);
   vec2 spot=(cell+.1+.8*r.xy)*grid.y;
   vec4 soil=texture2D(meadow,((spot+vec2(360.,180.))/${step.toFixed(2)}+.5)/vec2(${S}.,${rows}.));
   vec3 earth=soil.rgb*soil.rgb;
   // The patch thins out towards its edge, so it never ends in a line.
   float rim=length(spot-middle)/(grid.x*grid.y*.5),there=soil.a*(1.-smoothstep(.62,1.,rim));
   float grown=smoothstep(r.z*.82,r.z*.82+.2,there);
   // Meadows roll between short and tall.
   float tallness=blade*(.55+.75*r.w)*(.7+.6*texture2D(meadow,spot*.013).g)*grown;
   int part=int(position.z+.5);float up=position.y,turn=(r.x+float(part)*.31)*6.2832;
   vec2 way=vec2(sin(turn),cos(turn)),flat2=vec2(way.y,-way.x);
   vec3 transformed=vec3(spot.x,0.,spot.y);
   float gust=sin(dot(spot,vec2(.21,.13))-breeze.x*1.35)*.5+.5;gust=gust*gust*.75+.2*sin(breeze.x*3.1+r.y*6.3)+.22;
   vec2 lean=vec2(.8,.45)*gust*breeze.y;
   for(int i=0;i<6;i++){vec2 d=spot-feet[i].xz;float near=feet[i].w*(1.-smoothstep(.2,.95,length(d)));lean+=normalize(d+.001)*near*1.5;tallness*=1.-near*.45;}
   float flower=0.;
   if(part<3){
    float len=tallness*(.7+.45*fract(s.x+float(part)*.37)),bend=.22+.4*fract(s.y+float(part)*.61);
    transformed.xz+=way*(.05+.09*s.z)+flat2*position.x*(.026+.016*s.w)*(1.+grid.y)+(way*bend+lean)*up*up*len*.62;
    transformed.y=up*len*(1.-.12*bend);
    vColor=mix(earth*.62,earth*1.22+tip*.10*(.4+s.w),smoothstep(0.,.95,up));
   }else{
    // Flowers come in drifts, and tip their faces to the sky.
    float drift=texture2D(meadow,spot*.021+.3).r;flower=step(.965-.09*step(.55,fract(drift*7.)),s.w)*step(.5,grown);
    float size=.055+.04*r.y,h=tallness*.98+.05;float near=length(position.xy);
    transformed.xz+=(vec2(position.x,position.y*.8)*size+lean*h*.55)*flower;transformed.y=(h+position.y*size*-.62+near*size*.25)*flower;
    vColor=near<.1?vec3(1.,.62,.08):mix(bloomA,bloomB,step(.5,r.x))*(.62+.38*near);
   }
   if(grown<.02||part>=3&&flower<.5)transformed=vec3(spot.x,-9.,spot.y);
   transformed.y+=lie(spot)-.02;`)
  }
  this.mesh=new T.Mesh(g,m);this.mesh.frustumCulled=false;this.mesh.name='grass';this.mesh.userData.surface='';scene.add(this.mesh)
  this.zone=-1;this.level=-1
 }
 // walkers: whoever is close enough to push blades aside, hero first.
 update(t,camera,hero,zone,level,wind,walkers,calm){
  this.mesh.visible=true
  const u=this.u,[span,count]=patch[level]
  if(level!==this.level){this.level=level;u.grid.value.set(count,span/count);this.spot[0]=NaN}
  // Most of the patch lies ahead, where the camera looks.
  const e=camera.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1,ahead=span*.27
  u.middle.value.set(hero.x-e[8]/l*ahead,hero.z-e[10]/l*ahead)
  u.breeze.value.set(t,calm?.15:.3+Math.min(1,wind)*.8)
  this.pick(camera)
  const k=kinds[zone]
  if(zone!==this.zone){this.zone=zone;u.blade.value=k[1];u.tip.value.set(k[2]);u.bloomA.value.set(k[3]);u.bloomB.value.set(k[4])}
  for(let i=0;i<6;i++){const w=walkers[i];if(w)u.feet.value[i].set(w.x,0,w.z,1);else u.feet.value[i].w=0}
 }
 // Lists the clumps that stand on grassy ground inside the picture. The rest are never sent.
 pick(camera){
  const {x:count,y:gap}=this.u.grid.value,{x,y}=this.u.middle.value,a=Math.floor(x/gap),b=Math.floor(y/gap),v=camera.matrixWorldInverse.elements,was=this.seen.elements,{paint,tall,S,rows,step}=this.ground
  let turned=0;for(let i=0;i<12;i++)turned=Math.max(turned,Math.abs(v[i]-was[i]))
  const P=camera.projectionMatrix.elements,lens=P[0]+P[5]*9
  if(a===this.spot[0]&&b===this.spot[1]&&turned<.02&&lens===this.lens&&Math.abs(v[13]-was[13])<.25&&Math.abs(v[12]-was[12])<.25)return
  this.spot=[a,b];this.lens=lens;this.seen.copy(camera.matrixWorldInverse)
  const out=this.clumps.array,half=Math.floor(count/2),reach=(count*gap*.5)**2;let n=0
  for(let j=0;j<count;j++)for(let i=0;i<count;i++){
   const cx=a+i-half,cz=b+j-half,wx=(cx+.5)*gap,wz=(cz+.5)*gap
   if((wx-x)**2+(wz-y)**2>reach)continue
   const gx=(wx+360)/step|0,gz=(wz+180)/step|0
   if(gx<0||gz<0||gx>S-2||gz>rows-2)continue
   const k=gx+gz*S;if(!(paint[k*4+3]+paint[k*4+7]+paint[(k+S)*4+3]+paint[(k+S)*4+7]))continue
   const h=tall[k]+.3,d=1.6-(v[2]*wx+v[6]*h+v[10]*wz+v[14])
   if(d<0||Math.abs(v[0]*wx+v[4]*h+v[8]*wz+v[12])*P[0]>d||Math.abs(v[1]*wx+v[5]*h+v[9]*wz+v[13])*P[5]>d+1.5)continue
   out[n*2]=cx;out[n*2+1]=cz;n++
  }
  this.clumps.clearUpdateRanges();this.clumps.addUpdateRange(0,n*2);this.clumps.needsUpdate=true;this.mesh.geometry.instanceCount=n
 }
 hide(){this.mesh.visible=false}
}
