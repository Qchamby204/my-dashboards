// Small lights and drifting specks close to the ground, and a rainbow when rain clears by day.
import * as T from './three.js'
import {dayTint} from './light.js'
const {sin,cos,max,min,PI,random}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v))
// Per region: by night, then by day. [colour, how many, size, blink, rise, shape]
// Shapes: 0 a glow, 1 a tumbling leaf, 2 a petal, 3 a seed on its tuft.
export const specks=[
 [['#ffe08a',46,.085,1,0,0],['#fffdf0',9,.075,0,-.05,3]],
 [['#ffb45e',34,.08,1,0,0],['#e8742c',20,.085,0,-.42,1]],
 [['#cfeeff',30,.05,.6,-.1,0],['#ffffff',26,.022,.9,-.12,0]],
 [['#c9a6ff',58,.075,.7,.22,0],['#d9a4ff',14,.07,0,-.2,2]],
 [['#ffd98a',18,.05,.8,0,0],['#d9a63a',9,.07,0,-.3,1]],
 [['#a8ff8a',64,.09,1,.04,0],['#ff9fc0',18,.065,0,-.26,2]],
 [['#ff8a3c',54,.07,.4,.75,0],['#ff9c55',30,.032,.4,.7,0]],
 [['#ffe7a8',44,.07,.7,.18,0],['#ffd866',15,.07,0,-.24,2]]]
const COUNT=110,BOX=[24,4.4,24]
export class Motes{
 constructor(scene){
  const g=new T.BufferGeometry(),seed=new Float32Array(COUNT*12),corner=new Float32Array(COUNT*8),index=new Uint16Array(COUNT*6)
  for(let i=0;i<COUNT;i++){
   const p=[random(),random(),random()]
   for(let k=0;k<4;k++){seed.set(p,(i*4+k)*3);corner.set([k&1?1:-1,k&2?1:-1],(i*4+k)*2)}
   index.set([0,1,2,2,1,3].map(n=>n+i*4),i*6)
  }
  g.setAttribute('position',new T.BufferAttribute(seed,3));g.setAttribute('corner',new T.BufferAttribute(corner,2));g.setIndex(new T.BufferAttribute(index,1))
  this.u={eye:{value:new T.Vector3()},hue:{value:new T.Color()},clock:{value:0},size:{value:.05},blink:{value:0},lift:{value:0},shape:{value:0},day:{value:dayTint},alpha:{value:0},box:{value:new T.Vector3(...BOX)}}
  this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:`
   attribute vec2 corner;uniform vec3 eye,box;uniform float clock,size,blink,lift,shape;varying vec2 at;varying float glow,tone;
   void main(){
    float n=position.x*97.+position.y*41.;
    // Positions wrap around the hero, so walking never leaves the swarm behind.
    vec3 p=position*box;p.y+=lift;p.xz+=vec2(sin(clock*.31+n),cos(clock*.27+n*1.7))*1.5;p.y+=.35*sin(clock*.7+n*2.);
    vec3 q=fract((p-eye)/box+.5)*box-box*.5;
    q.y=fract(p.y/box.y)*box.y;
    float edge=1.-smoothstep(9.,12.,length(q.xz)),tall=smoothstep(0.,.35,q.y)*(1.-smoothstep(box.y-.7,box.y,q.y));
    glow=edge*tall*mix(1.,pow(.5+.5*sin(clock*(1.1+position.z)+n*3.),1.7),blink);
    vec4 v=viewMatrix*vec4(q.x+eye.x,q.y+eye.y,q.z+eye.z,1.);
    // Nothing drifts right past the lens, where a speck would fill the view.
    glow*=smoothstep(2.2,4.5,-v.z);tone=fract(n*3.7);vec2 c=corner;
    if(shape>.5){
     // Leaves and petals turn over as they come down. Seeds only sway.
     float roll=shape>2.5?.35*sin(clock*.8+n):clock*(.7+tone)+n,flip=shape>2.5?1.:.28+.72*abs(cos(clock*(1.3+tone)+n*2.));
     c=vec2(c.x*flip,c.y);c=vec2(c.x*cos(roll)-c.y*sin(roll),c.x*sin(roll)+c.y*cos(roll));
    }
    v.xy+=c*size*smoothstep(1.2,4.5,-v.z)*(shape>.5?1.:2.5+.8*position.z);at=corner;gl_Position=projectionMatrix*v;
   }`,fragmentShader:`
   uniform vec3 hue,day;uniform float alpha,shape;varying vec2 at;varying float glow,tone;
   void main(){
    float k=glow*alpha;vec4 o;
    if(shape<.5){float d=dot(at,at),a=max(0.,exp(-d*14.)+.32*exp(-d*3.4)*(1.-d))*k;o=vec4(hue*a,0.);}
    else if(shape<2.5){
     // A pointed leaf with a midrib and one lit half, or a rounder petal.
     float y=at.y*.5+.5,wide=shape<1.5?sin(3.1416*pow(y,.8))*.52:sin(3.1416*pow(y,1.5))*.62,e=abs(at.x)/max(.01,wide),a=1.-smoothstep(.86,1.,e);
     vec3 c=hue*mix(.72,1.12,tone);c=mix(c*vec3(.70,.62,.68),c,step(0.,at.x));
     if(shape<1.5)c*=1.-.35*(1.-smoothstep(.02,.07,abs(at.x)));else c=mix(c,vec3(1.,.96,.9),.4*y);
     o=vec4(c*day,1.)*a*min(1.,k*1.7);
    }else{
     // A seed: a fan of hairs over a dark grain.
     vec2 q=at-vec2(0.,-.1);float d=length(q),w=atan(q.x,q.y),hair=(1.-smoothstep(.05,.3,abs(fract(w*1.9099+.5)-.5)*d*2.2))*step(abs(w),1.75)*(1.-smoothstep(.62,.85,d));
     float stem=(1.-smoothstep(.02,.06,abs(at.x)))*step(at.y,-.1)*step(-.8,at.y),grain=1.-smoothstep(.06,.12,length((at+vec2(0.,.8))*vec2(1.,.6)));
     o=vec4(mix(hue,vec3(.32,.22,.13),max(stem*.6,grain))*day,1.)*max(max(hair*.8,stem*.7),grain)*min(1.,k*1.6);
    }
    gl_FragColor=o;
    #include <colorspace_fragment>
   }`}))
  this.mesh.frustumCulled=false;this.mesh.visible=false;this.mesh.renderOrder=7;scene.add(this.mesh)
  this.bow=new T.Mesh(new T.RingGeometry(118,136,72,1,0,PI),new T.ShaderMaterial({uniforms:{alpha:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`
   varying float r,low;void main(){r=(length(position.xy)-118.)/18.;low=position.y/118.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
   uniform float alpha;varying float r,low;
   void main(){
    vec3 c=clamp(vec3(1.5-abs(r-.86)*4.4,1.35-abs(r-.55)*4.,1.4-abs(r-.24)*4.2),0.,1.);
    gl_FragColor=vec4(c,smoothstep(0.,.2,r)*(1.-smoothstep(.84,1.,r))*smoothstep(.02,.34,low)*alpha);
   }`}))
  this.bow.frustumCulled=false;this.bow.visible=false;this.bow.renderOrder=-1;scene.add(this.bow)
  this.wet=0;this.arc=0;this.zone=-1
 }
 hide(){this.mesh.visible=this.bow.visible=false}
 update(dt,t,climate,camera,hero,zone,level){
  const {rain,snow,ash,dust,wind}=climate.now,night=climate.night>.55,air=1-clamp(max(rain,snow,dust)*3.5)
  // Change region or time of day only while nothing is showing.
  const key=zone*2+(night?0:1),u=this.u
  if(key!==this.key&&u.alpha.value<.02){this.key=key;const [hue,n,size,blink,rise,shape]=specks[zone][night?0:1];u.hue.value.set(hue);u.size.value=size;u.blink.value=blink;this.rise=rise;this.n=n;u.shape.value=shape}
  const goal=key===this.key?air*(1-clamp((wind-.6)*2))*(night?1:.62):0
  u.alpha.value+=(goal-u.alpha.value)*min(1,dt*1.6);this.mesh.visible=u.alpha.value>.02&&!!this.n
  if(this.mesh.visible){u.eye.value.set(hero.x,hero.y,hero.z);u.clock.value=t;u.lift.value=(u.lift.value+dt*(this.rise+ash*.2)+BOX[1]*40)%(BOX[1]*40);this.mesh.geometry.setDrawRange(0,6*Math.round(min(COUNT,this.n*(night?1.5:1.35))*[.5,.8,1][level]))}
  // Rain that stops in daylight leaves an arc standing over the north.
  if(zone!==this.zone){this.zone=zone;this.wet=0}
  if(rain>.3)this.wet=70;else if(rain<.12)this.wet=max(0,this.wet-dt)
  const show=this.wet>0&&rain<.2&&climate.light>.55?min(1,this.wet/14)*(1-climate.now.cover*.7):0
  this.arc+=(show-this.arc)*min(1,dt*.35);this.bow.visible=this.arc>.01
  if(this.bow.visible){this.bow.position.set(camera.position.x+34,camera.position.y-30,camera.position.z-205);this.bow.rotation.y=-.16;this.bow.scale.setScalar(.62);this.bow.material.uniforms.alpha.value=this.arc*.34*dayTint.y}
 }
}
