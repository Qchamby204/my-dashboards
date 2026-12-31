// Painted marks on the ground: target rings, danger circles and the zones keepers warn with.
// The plain shapes stay in use where shaders are missing, and in the tests.
import * as T from './three.js'
let painted=false
export const paintGround=on=>{painted=on}
const noise=`float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float blot(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float brush(vec2 p){return blot(p)*.55+blot(p*2.3+7.)*.3+blot(p*5.1+3.)*.15;}`
const sheet=new T.PlaneGeometry(2.3,2.3);sheet.userData.shared=true
// `opacity` is read from the material each frame, so callers fade it like any other.
class Mark extends T.ShaderMaterial{
 constructor(color,opacity,uniforms,fragmentShader,vertexShader=`varying vec2 at;varying vec3 spot;void main(){at=uv;vec4 w=modelMatrix*vec4(position,1.);spot=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`){
  super({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tint:{value:new T.Color(color).convertLinearToSRGB()},alpha:{value:opacity},...uniforms},vertexShader,fragmentShader:`varying vec2 at;varying vec3 spot;uniform vec3 tint;uniform float alpha;${noise}\n`+fragmentShader})
  this.opacity=opacity;this.forceSinglePass=true
 }
}
const sync=m=>{m.onBeforeRender=()=>{m.material.uniforms.alpha.value=m.material.opacity;m.material.uniformsNeedUpdate=true};return m}
export function ringMark(color,opacity,solid){
 if(!painted)return null
 return sync(new T.Mesh(sheet,new Mark(color,opacity,{},solid?`
 void main(){
  vec2 p=(at-.5)*2.3;float r=length(p),n=brush(spot.xz*2.1),f=brush(spot.xz*6.);
  float body=smoothstep(1.03,.985,r+(n-.5)*.05),rim=smoothstep(.82,.96,r)*body;
  float a=body*(.45+.42*n)*(.55+.45*r)+rim*.8;
  vec3 c=mix(tint*tint*.55,tint,.35+.65*n);c=mix(c,mix(tint,vec3(1.,.96,.82),.55),rim*smoothstep(.35,.75,f));
  gl_FragColor=vec4(c,clamp(a*alpha*1.35,0.,1.));
 }`:`
 void main(){
  vec2 p=(at-.5)*2.3;float r=length(p),a=atan(p.y,p.x),n=brush(vec2(a*3.2,r*9.));
  float w=.040+.022*n,d=abs(r-.965),line=smoothstep(w+.02,w*.55,d);
  // Four worked points and fine ticks, like a brass instrument laid on the grass.
  float q=abs(fract(a/1.5708+.5)-.5)*1.5708,point=smoothstep(.014,.0,q*r-(.105-abs(r-.985)*1.05)*.72)*step(abs(r-.985),.115);
  float ink=smoothstep(w+.05,w,d);
  float core=max(line,point);
  vec3 c=mix(tint*tint*.32,tint,core);c=mix(c,vec3(1.,.97,.86),.6*smoothstep(.012,.0,abs(r-.965-.008))*(.5+n)+.45*point*smoothstep(.05,.0,q*r));
  gl_FragColor=vec4(c,clamp(max(core,ink*.55)*(.72+.4*n)*alpha*1.25,0.,1.));
 }`)))
}
// The body of a warned area. x runs outward from the foe, y runs across.
export function zoneSkin(color,fill,span){
 return painted?new Mark(color,1,{fill,span:{value:span}},`
 uniform float fill,span;
 void main(){
  // Long strokes follow the way the blow travels.
  float n=brush(vec2(at.y*span*1.6,at.x*2.2)),f=brush(vec2(at.y*span*5.,at.x*7.)),x=at.x+(n-.5)*.10;
  float done=smoothstep(fill+.012,fill-.012,x),lead=exp(-abs(x-fill)*20.)*step(.001,fill);
  float dark=smoothstep(.62,.30,n),bright=smoothstep(.50,.78,n+(f-.5)*.35);
  vec3 deep=tint*tint*vec3(.62,.38,.5),c=mix(tint,deep,.12+.5*dark);
  c=mix(c,mix(tint,vec3(1.,.93,.76),.30+.25*at.x),bright*(.35+.6*done));
  c=mix(c,vec3(1.,.96,.84),lead*.85);
  float a=mix(.50+.10*dark+.06*bright,.72+.12*bright,done)+lead*.4;
  a*=.72+.28*smoothstep(.0,.35,at.x);
  gl_FragColor=vec4(c,clamp(a*(1.+.3*fill*done),0.,.94));
 }`):null
}
export function edgeSkin(color){
 return painted?new Mark(color,1,{},`
 void main(){float n=brush(spot.xz*4.),f=brush(spot.xz*11.);
  // A dark lip holds the shape against bright grass, with a light line inside it.
  float lip=smoothstep(.30,.0,at.x+(n-.5)*.35),core=smoothstep(.25,.6,at.x)*(.55+.6*f);
  vec3 c=mix(tint,vec3(1.,.96,.84),clamp(core,0.,.75));gl_FragColor=vec4(mix(c,tint*tint*.4,lip),.92);}`):null
}
