// The painted alcove where a hero is shown in the menus. It borrows the game's own
// WebGL renderer, so armour, hair and skin look the same here as they do in the world.
import * as T from './three.js'
import {pose} from './motion.js'
import {attachShadow} from './shadows.js'
import {dayTint,nightGlow,illuminate} from './light.js'
import {castSun} from './sun.js'
let lender=null,sky=()=>null
// The world lends its renderer once it exists. Without WebGL2 the caller draws its own still.
export const lend=(renderer,mirror)=>{lender=renderer;sky=mirror}
export const canBorrow=()=>!!lender&&!lender.getContext().isContextLost()

const noise=`
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float blot(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float brush(vec2 p){return blot(p)*.55+blot(p*2.3+7.)*.3+blot(p*5.1+3.)*.15;}`
// A stone hall seen through haze: a tall arched window, two pillars and slow shafts of light.
const wall=new T.ShaderMaterial({depthWrite:false,uniforms:{light:{value:new T.Color()},time:{value:0},ratio:{value:1}},
 vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,.9999,1.);}',
 fragmentShader:`varying vec2 at;uniform vec3 light;uniform float time,ratio;${noise}
 float arch(vec2 p,float w,float h){float d=p.y<h?abs(p.x)-w:length(vec2(p.x,(p.y-h)*.82))-w;return d;}
 void main(){
  vec2 p=vec2((at.x-.5)*ratio,at.y);
  float wash=brush(p*vec2(5.,3.)+2.),fine=brush(p*vec2(22.,9.));
  vec3 deep=mix(vec3(.018,.034,.07),light*.10,.45),stone=mix(vec3(.075,.115,.18),light*.34,.38);
  float glow=exp(-dot(p-vec2(0.,.56),p-vec2(0.,.56))*5.2);
  vec3 c=mix(deep,stone,glow*.9+.12*wash);
  // Courses of stone, only where light falls.
  vec2 b=vec2(p.x*7.+.5*mod(floor(p.y*12.),2.),p.y*12.),e=abs(fract(b)-.5);
  float seam=smoothstep(.5,.44,e.x)*smoothstep(.5,.4,e.y);
  c*=mix(.80,1.,seam)*(.90+.22*hash(floor(b)))*(.84+.3*fine);
  // The window and the painted sky behind it.
  float d=arch(p-vec2(0.,.1),.25,.56);
  vec3 sky=mix(light*.55+vec3(.10,.12,.15),vec3(1.,.90,.70)*.62+light*.30,smoothstep(.95,.35,p.y+.1*wash));
  sky=mix(sky,sky*1.32,smoothstep(.45,.7,brush(vec2(p.x*4.+time*.012,p.y*8.))));
  float bars=min(abs(abs(p.x)-.085),abs(fract(p.y*4.2)-.5)*.24);
  sky*=.42+.58*smoothstep(.004,.011,bars);
  c=mix(c,sky*sky*.40+light*.03,smoothstep(.006,-.006,d));
  c=mix(c,mix(vec3(.30,.19,.09),vec3(.95,.72,.38),smoothstep(-.4,.7,p.x*1.5+fine)),smoothstep(.016,.010,abs(d-.012)));
  c*=1.-.42*smoothstep(.075,.02,d)*step(.024,d);
  // Pillars frame the figure.
  float s=abs(p.x)-.47,q=clamp(s/.055,-1.,1.);
  if(abs(s)<.055){vec3 col=mix(stone*1.5,deep*1.4,.5+.5*q*sign(p.x)*-1.);c=col*(.8+.3*fine)*(.72+.28*cos(q*9.))*(.55+glow);}
  // Shafts of light.
  float a=(p.x+(p.y-1.1)*.38)*7.;
  c+=mix(light,vec3(1.,.86,.6),.5)*(.16*smoothstep(.45,.9,brush(vec2(a,time*.05)))*smoothstep(-.05,.75,p.y)*exp(-p.x*p.x*5.));
  for(int i=0;i<9;i++){float n=float(i);vec2 m=vec2(sin(n*4.1+time*.07)*.36+.03*sin(time*.6+n),fract(hash(vec2(n,3.))+time*(.012+.006*hash(vec2(n,1.)))));
   c+=vec3(1.,.86,.58)*.0000105/(dot(p-m,p-m)+.000012)*(.5+.5*sin(time+n*2.));}
  c*=1.-.8*smoothstep(.12,.72,length((at-vec2(.5,.54))*vec2(1.05,1.)));
  c*=.62;
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);
 }`})
// The dais: worn slabs, inlaid brass and the tint of the order, darkest under the feet.
const slab=new T.ShaderMaterial({uniforms:{light:{value:new T.Color()},time:{value:0},side:{value:0}},
 vertexShader:'varying vec3 at,nor;void main(){at=position;nor=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 at,nor;uniform vec3 light;uniform float time;${noise}
 float band(float r,float a,float w){return smoothstep(w+.008,w,abs(r-a));}
 void main(){
  float r=length(at.xz),a=atan(at.z,at.x),n=brush(at.xz*5.),f=brush(at.xz*17.);
  vec3 c;
  if(nor.y>.5){
   float ring=floor(r*2.6),slabs=abs(fract(a/6.2832*(6.+ring*5.)+ring*.37)-.5)*r;
   float gap=min(abs(fract(r*2.6)-.5)*-1.+.5,.5);
   c=mix(vec3(.115,.15,.21),vec3(.30,.33,.37),.25+.75*n)*(.76+.4*f);
   c*=.5+.5*smoothstep(.012,.045,(.5-abs(fract(r*2.6)-.5))/2.6*2.);
   c*=.55+.45*smoothstep(0.,.03,(.5*r-slabs));
   vec3 brass=mix(vec3(.34,.19,.07),vec3(1.,.80,.42),smoothstep(-.9,1.,at.x*.8-at.z*.4+f));
   float star=smoothstep(.02,.0,abs(abs(fract(a/6.2832*16.+.5)-.5)*2.-(1.18-r)*4.)-.10)*step(.93,r)*step(r,1.17);
   float inlay=max(max(band(r,1.20,.017),band(r,.90,.010)),star);
   c=mix(c,brass,inlay);
   c+=light*(.55*band(r,1.05,.0)+.10*smoothstep(1.3,.6,r))*(.8+.2*sin(time*1.3));
   // Contact and the long soft shadow away from the key light.
   vec2 q=at.xz-vec2(.30,-.22);float turn=dot(q,normalize(vec2(.8,-.6))),wide=dot(q,normalize(vec2(.6,.8)));
   c*=1.-.62*exp(-(turn*turn*2.6+wide*wide*9.))-.45*exp(-r*r*9.)*0.8;
   c*=1.05-.35*smoothstep(.4,1.35,length(at.xz-vec2(-.35,.45)));
   c*=.62;
  }else{
   float k=smoothstep(-1.,1.,dot(normalize(nor),normalize(vec3(-.55,0.,.8))));
   c=mix(vec3(.05,.07,.11),vec3(.36,.36,.38),k)*(.7+.5*f);
   c*=.4;if(at.y>-.05)c=.5*mix(vec3(.25,.13,.05),vec3(1.,.78,.40),k*k);
  }
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);
 }`})
// Also stands under a new hero outdoors, on the character screen.
export function plinth(){
 const dais=new T.Group()
 for(const [r,y,h] of [[1.30,-.07,.14],[1.47,-.21,.14]]){const m=new T.Mesh(new T.CylinderGeometry(r,r+.03,h,72),slab);m.geometry.translate(0,y,0);dais.add(m)}
 return dais
}
slab.userData.shared=true;slab.uniforms.light.value.set('#66caeb')
let hall=null
function build(){
 const scene=new T.Scene(),back=new T.Mesh(new T.PlaneGeometry(2,2),wall)
 back.frustumCulled=false;back.renderOrder=-100
 const dais=plinth()
 scene.add(back,dais,new T.HemisphereLight(0xbfd8ff,0x3a2a3a,.62))
 // A warm key from the upper left, a cool fill, and two rims that lift the outline off the wall.
 const lamp=(colour,power,...at)=>{const l=new T.DirectionalLight(colour,power);l.position.set(...at);scene.add(l);return l}
 lamp(0xffe2b4,2.9,-3,4.2,4.4);lamp(0x86b6ff,.55,4,1.4,3)
 const rims=[lamp(0xffffff,3.1,3.6,3.2,-3.8),lamp(0xffd9a0,1.9,-3.8,2.2,-3.2)]
 return {scene,rims,camera:new T.PerspectiveCamera(23,1,.1,65)}
}
// Draws `figure` into a 2D canvas and keeps it breathing for as long as the canvas is on the page.
export function exhibit(canvas,figure,state,{tint='#66caeb',still=false}={}){
 hall??=build()
 const {scene,camera,rims}=hall,ctx=canvas.getContext('2d'),clock=performance.now()/1000,colour=new T.Color(tint)
 // `state.guard` has the hero hold the weapon up, ready to fight. A hero at work (`state.bare`) has it put away.
 const ready=f=>{f.userData.idles=!(f.userData.ready=!!state.guard)&&!state.bare;f.userData.inHand=!state.bare;attachShadow(f,.74,()=>0)};ready(figure)
 let ratio=0,last=0,reach=6,gone=false,height=2,width=2,shape
 // Sculpted bodies and their arms can arrive a moment after the hero does.
 const measure=()=>{
  const now=figure.userData.figure,held=figure.userData.arms;if(shape&&shape[0]===now&&shape[1]===held)return
  shape=[now,held];ratio=0;const box=new T.Box3(),part=new T.Box3();figure.updateMatrixWorld(true)
  figure.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)box.union(part.setFromObject(o,!o.isSkinnedMesh))})
  height=box.max.y-Math.max(-.1,box.min.y);width=Math.min(3.4,box.max.x-box.min.x)
 }
 const draw=now=>{
  if(gone||!canvas.isConnected||!canBorrow())return finish()
  if(!still)requestAnimationFrame(draw)
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h||now-last<(state.bare?14:30)&&!still)return
  // A new piece of armour goes on: the hero is exchanged for the same hero wearing it.
  if(state.change){discard(figure);figure=state.change;state.change=null;ready(figure)}
  last=now;measure()
  const view=lender.domElement,k=Math.min(2,window.devicePixelRatio||1)
  if(lender.getPixelRatio()<k){lender.setPixelRatio(k);lender.setSize(innerWidth,innerHeight,false)}
  const dpr=lender.getPixelRatio(),W=Math.min(w,innerWidth),H=Math.min(h,innerHeight)
  if(ratio!==W/H||canvas.width!==Math.round(W*dpr)){
   ratio=W/H;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
   // Room for the whole figure and the dais, whichever way the screen is turned.
   const tall=Math.max(height*1.24,(Math.max(width,2.2)*1.02)/ratio),far=tall/2/Math.tan(23*Math.PI/360)
   camera.aspect=ratio;camera.position.set(0,height*.5+.62,far);camera.lookAt(0,height*.5-.12,0);camera.updateProjectionMatrix();reach=far
  }
  state.view?.(camera,ratio,height)
  if(state.close!=null){
   // Leans in towards one part of the hero, then steps back to show the whole.
   const k=state.close,y=height*.5+(state.at*height-height*.5)*k
   camera.position.set(0,y+.62-.35*k,reach*(1-.5*k));camera.lookAt(0,y-.12*(1-k),0)
  }
  const t=now/1000-clock+20;if(state.tint)colour.set(state.tint)
  state.before?.(t);figure.rotation.y=state.yaw;pose(figure,still&&!state.bare?20:t,false);state.after?.();figure.userData.castShadowAt?.(t)
  for(const m of [wall,slab]){m.uniforms.light.value.copy(colour);m.uniforms.time.value=t}
  wall.uniforms.ratio.value=ratio;rims[0].color.copy(colour).lerp(white,.45);rims[0].intensity=3.1+(state.flare||0)*14;rims[1].intensity=1.9+(state.flare||0)*8
  // Indoors it is always the same hour. The world sets these again on its next frame.
  const tone=dayTint.clone(),glow=nightGlow.value;dayTint.set(1,1,1);nightGlow.value=0;illuminate(0,0,0,0,0)
  scene.add(figure);scene.environment=sky()||null
  // The hall has its own lamps, so the world's sun and its shadow map stand aside.
  castSun(lender,scene,camera,figure.position,{on:false})
  lender.setViewport(0,0,W,H);lender.setScissor(0,0,W,H);lender.setScissorTest(true)
  lender.render(scene,camera)
  lender.setScissorTest(false);lender.setViewport(0,0,innerWidth,innerHeight)
  scene.remove(figure);dayTint.copy(tone);nightGlow.value=glow
  ctx.drawImage(view,0,view.height-canvas.height,canvas.width,canvas.height,0,0,canvas.width,canvas.height)
 }
 const finish=()=>{if(gone)return;gone=true;state.over?.();discard(figure);if(state.change)discard(state.change)}
 const discard=f=>{f.traverse(o=>{if(o.geometry&&!o.isSprite&&!o.isSkinnedMesh&&!o.geometry.userData.shared)o.geometry.dispose()})}
 draw(performance.now())
 return {draw:()=>{if(still)requestAnimationFrame(draw)}}
}
// A likeness of the hero for the corner of the screen, taken in the same hall. The figure is
// borrowed from the world for one picture and put back exactly where it stood.
// `near` scales the distance and `rise` lifts the aim, for heads that are not a person's.
export function likeness(figure,size=160,tint='#66caeb',near=1,rise=.13){
 const head=figure?.userData.rig?.head;if(!head||!canBorrow())return ''
 hall??=build()
 const {scene,rims}=hall,parent=figure.parent,at=figure.position.clone(),yaw=figure.rotation.y,lens=new T.PerspectiveCamera(23,1,.1,65),eye=new T.Vector3()
 const k=lender.getPixelRatio(),side=Math.min(Math.ceil(size/k),innerWidth,innerHeight),colour=new T.Color(tint)
 figure.position.set(0,0,0);figure.rotation.y=0;scene.add(figure);figure.updateMatrixWorld(true);head.getWorldPosition(eye);eye.y+=rise
 lens.position.set(eye.x+.52*near,eye.y+.08*near,eye.z+1.6*near);lens.lookAt(eye)
 for(const m of [wall,slab])m.uniforms.light.value.copy(colour)
 wall.uniforms.ratio.value=1;rims[0].color.copy(colour).lerp(white,.45)
 const tone=dayTint.clone(),glow=nightGlow.value;dayTint.set(1,1,1);nightGlow.value=0;illuminate(0,0,0,0,0);scene.environment=sky()||null
 castSun(lender,scene,lens,figure.position,{on:false})
 lender.setViewport(0,0,side,side);lender.setScissor(0,0,side,side);lender.setScissorTest(true)
 lender.render(scene,lens)
 lender.setScissorTest(false);lender.setViewport(0,0,innerWidth,innerHeight)
 dayTint.copy(tone);nightGlow.value=glow
 figure.position.copy(at);figure.rotation.y=yaw;if(parent)parent.add(figure);else scene.remove(figure);figure.updateMatrixWorld(true)
 const c=document.createElement('canvas'),view=lender.domElement;c.width=c.height=size
 c.getContext('2d').drawImage(view,0,view.height-side*k,side*k,side*k,0,0,size,size)
 return c.toDataURL('image/webp',.9)
}
const white=new T.Color(1,1,1)
