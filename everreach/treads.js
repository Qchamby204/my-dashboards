// Footsteps of a hero in a complete set: frost under Winterglass, fire under Cinder, flowers under
// Wildroot. Every step writes one mark on the ground and a few bits above it, all in one draw.
import * as T from './three.js'
import {feel} from './feel.js'
import {dayTint} from './light.js'
const STEPS=18,BITS=6,EACH=BITS+1,COUNT=STEPS*EACH
// Sets without a tier go by name, and take the next numbers after Firstlight.
const named={hollowchoir:9,gravetoll:10,drownedking:11,stormshard:12,duskwing:13,lasthour:14,warhorn:15,ashenmaw:16,gravebloom:17,galetyrant:18,eclipse:19}
// Which mark a complete set leaves, eight pieces as its last bonus asks, or 0.
export const complete=gear=>{
 const c=gear?.chest,of=i=>named[i?.suit]||i?.tier||0,k=of(c);return k&&Object.values(gear).filter(i=>of(i)===k).length>=8?k:0
}
// How long each set's marks last, in seconds.
const last=[0,2.2,2.6,3,2.8,2.6,3.6,2.6,2.6,3,2.8,3,2.2,2.6,3,2.4,2.6,3.2,2.4,3]
export class Treads{
 // hero() is the model whose steps count, tier() the set it wears, slope(x,z) the lie of the land.
 constructor({hero,tier,slope}){
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));g.setIndex([0,2,1,2,3,1])
  const attr=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(COUNT*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a}
  this.place=attr('place',4);this.life=attr('life',4);this.lean=attr('lean',2);for(let i=0;i<COUNT;i++)this.life.setXYZW(i,-99,0,0,0)
  this.u={clock:{value:0},day:{value:dayTint},bits:{value:1}}
  this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:`
   attribute vec4 place,life;attribute vec2 lean;uniform float clock,bits;varying vec2 at;varying float age,seed,own;flat varying int kind;
   void main(){
    float span=life.w;age=(clock-life.x)/max(span,.01);kind=int(life.y+.5);own=floor(life.z);seed=fract(life.z);at=position.xz;
    if(age<0.||age>1.||own>.5&&bits<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
    float c=cos(place.w),s=sin(place.w);
    if(own<.5){
     float size=(kind==3||kind==6?.52:kind==7?.38:.44)*(.55+.45*smoothstep(0.,.09,age));
     vec2 q=position.xz*size;q=vec2(q.x*c+q.y*s,q.y*c-q.x*s);
     gl_Position=projectionMatrix*viewMatrix*vec4(place.x+q.x,place.y+.06+dot(q,lean),place.z+q.y,1.);return;
    }
    // Bits leave the step in a small ring. Embers climb, petals are kicked up and settle, frost hangs.
    float t=age*span,turn=own*1.047+seed*6.,far=.14+.26*seed,rise,wide;
    if(kind==7||kind==16){rise=(.6+.9*seed)*t;wide=far+.07*sin(t*5.+own);}
    else if(kind==6||kind==2){rise=max(.02,(1.7+.6*seed)*t-1.35*t*t);wide=far+.2*min(t,1.2);turn+=t*.9;}
    else if(kind==3){rise=.1+.6*seed*(1.-exp(-t*3.))-.03*t;wide=far+.1*t;}
    else {rise=.05+(.35+.6*seed)*t*(1.-.18*t);wide=far+.05*t;}
    vec4 v=viewMatrix*vec4(place.x+cos(turn)*wide,place.y+.03+rise,place.z+sin(turn)*wide,1.);
    float size=kind==6?.075:kind==2?.065:kind==7?.04:.06,a=(kind==6||kind==2)?t*3.+own:0.;
    vec2 q=vec2(position.x,-position.z);if(kind==6||kind==2)q.x*=.45+.55*abs(cos(t*4.+own));
    v.xy+=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))*size*(.7+.6*seed);
    gl_Position=projectionMatrix*v;
   }`,fragmentShader:`
   uniform vec3 day;varying vec2 at;varying float age,seed,own;flat varying int kind;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float blot(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
   float line(float d,float w){return 1.-smoothstep(w*.5,w,abs(d));}
   // Folds the plane into n equal slices and measures along and across one of them.
   vec2 slice(vec2 p,float n){float a=atan(p.y,p.x),k=6.28318/n;a=mod(a+k*.5,k)-k*.5;return length(p)*vec2(cos(a),sin(a));}
   float star(vec2 p,float n,float thin){vec2 q=slice(p,n);return 1.-smoothstep(0.,.14,abs(q.y)-thin*(1.-q.x));}
   float sole(vec2 p){p.x/=1.+.28*p.y;float ball=length((p-vec2(0.,.3))/vec2(.4,.5)),heel=length((p-vec2(0.,-.52))/vec2(.3,.3));return min(ball,heel);}
   const vec3 glows[10]=vec3[10](vec3(1.,.58,.25),vec3(.27,.86,.75),vec3(.36,.77,1.),vec3(.71,.55,1.),vec3(.35,.71,1.),vec3(1.,.31,.22),vec3(1.,.54,.17),vec3(.42,1.,.29),vec3(.69,.42,1.),vec3(1.,.78,.38));
   float seg(vec2 p,vec2 a,vec2 b,float w){vec2 q=p-a,d=b-a;return line(length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)),w);}
   // The sets that are not tiers. x is the bright drawing, y the darker ground under it. Forward is +y.
   vec2 emblem(int k,vec2 p,float r,float age,float seed){
    vec2 m=vec2(abs(p.x),p.y);float w=atan(p.y,p.x),s=0.,b=0.;
    if(k==10){ // a bell, and its clapper off to one side
     float half_=mix(.56,.2,smoothstep(-.55,.55,p.y))+.14*smoothstep(-.35,-.55,p.y),in_=step(-.56,p.y)*step(p.y,.56)*step(m.x,half_);
     s=max(line(m.x-half_,.07)*step(-.56,p.y)*step(p.y,.55),seg(m,vec2(0.,-.56),vec2(.68,-.56),.09));s=max(s,seg(m,vec2(0.,.57),vec2(.2,.55),.08));s=max(s,1.-smoothstep(.1,.14,length(p-vec2(.2*sin(age*14.+seed*6.),-.74))));b=in_*.75;
    }else if(k==11){ // wet stone, with small waves crossing it
     float n=blot(p*4.+seed*30.),pool=1.-smoothstep(.62,.8,r+(n-.5)*.5),wave=line(fract(p.y*2.6+.09*sin(p.x*9.+seed*6.)-age*1.4)-.5,.16);b=pool*.7;s=max(wave*pool*.75,line(r+(n-.5)*.5-.68,.06));
    }else if(k==12){ // a bolt struck into the ground, and the cracks it left
     s=max(seg(p,vec2(.2,.85),vec2(-.16,.12),.11),max(seg(p,vec2(-.16,.12),vec2(.16,.04),.11),seg(p,vec2(.16,.04),vec2(-.14,-.85),.09)));
     vec2 q=slice(p*mat2(.9,-.43,.43,.9),5.);s=max(s,line(q.y+.06*sin(q.x*16.+seed*9.),.05)*step(.3,q.x)*(1.-smoothstep(.7,.9,q.x))*.7);b=exp(-r*r*5.)*.4;
    }else if(k==13){ // two open wings
     for(int i=0;i<4;i++){float f=float(i),a=1.05-f*.5,l=.92-f*.13;vec2 d=vec2(cos(a),sin(a)),q=m-vec2(.07,-.12-f*.05);float x=dot(q,d)/l,y=dot(q,vec2(-d.y,d.x));s=max(s,(1.-smoothstep(0.,.05,abs(y)-.13*sqrt(max(0.,x*(1.-x)))*1.6))*step(0.,x)*step(x,1.));}
     s=max(s,1.-smoothstep(.06,.1,length(p*vec2(1.,.45)+vec2(0.,.06))));b=s*.5;
    }else if(k==14){ // a clock face, stopped at a different hour each step
     vec2 q=slice(p,12.);float h=floor(seed*12.)*.5236;s=max(line(r-.8,.06),line(q.y,.05)*step(.6,q.x)*step(q.x,.74));
     s=max(s,max(seg(p,vec2(0.),vec2(sin(h),cos(h))*.36,.1),seg(p,vec2(0.),vec2(sin(h*12.+age*2.),cos(h*12.+age*2.))*.58,.06)));b=(1.-smoothstep(.76,.84,r))*.5;
    }else if(k==15){ // three marks of a charge, pointing the way
     for(int i=0;i<3;i++){float y=.62-float(i)*.48;s=max(s,seg(m,vec2(0.,y),vec2(.56-.08*float(i),y-.38),.17)*(1.-.22*float(i)));}b=s*.6;
    }else if(k==16){ // a bite: teeth closing from above and below
     float x=fract(p.x*2.7+.5)-.5,arch=.72-.42*p.x*p.x,close=.16*(1.-smoothstep(0.,.1,age)),d=arch-abs(p.y)+close;
     float tooth=step(m.x,.86)*step(0.,d)*step(d,.43)*(1.-smoothstep(-.02,.04,abs(x)*1.15-max(0.,.44-d)));s=max(tooth,line(d,.07)*step(m.x,.86));b=(1.-smoothstep(.3,.78,r))*.6;
    }else if(k==17){ // a pale flower that grows where something was buried
     float l=r/max(.05,smoothstep(0.,.25,age)),a=w*3.+seed*6.;float leaf=1.-smoothstep(-.06,.04,l-(.3+.56*abs(cos(a))));s=max(leaf*(.55+.45*smoothstep(.1,.8,l)),1.-smoothstep(.1,.15,r));s*=1.-.75*line(sin(a),.16)*step(.2,l);
     vec2 q=slice(p*mat2(.5,-.87,.87,.5),6.);s=max(s,line(q.y-.12*sin(q.x*5.),.04)*step(.3,q.x)*(1.-smoothstep(.8,.95,l))*.8);b=(1.-smoothstep(.5,.9,r))*.35;
    }else if(k==18){ // wind turning round the step
     float a=fract((w+log(max(r,.02))*2.6+age*7.+seed*6.)/2.0944);s=line(a-.5,.2)*smoothstep(.12,.3,r)*(1.-smoothstep(.7,.95,r));s=max(s,exp(-r*r*70.));b=(1.-smoothstep(.4,.9,r))*.3;
    }else{ // the sun behind the moon
     float fl=.1*blot(vec2(w*3.,age*3.+seed*20.))+.05*sin(w*8.);s=smoothstep(.43,.47,r)*exp(-max(0.,r-.47)*(9.-30.*fl));s=max(s,(1.-smoothstep(.05,.1,length(p-vec2(.33,.33))))*1.);b=1.-smoothstep(.42,.5,r);
    }
    return vec2(min(1.,s),b);
   }
   void main(){
    vec2 p=at;float r=length(p),out_=1.-smoothstep(.55,1.,age),a=0.,glow=0.;vec3 c=vec3(0.);
    if(own>.5){
     float fade=smoothstep(0.,.06,age)*(1.-smoothstep(.45,.95,age));
     if(kind==6||kind==2){ // a petal, or a copper leaf
      float body=1.-smoothstep(.0,.12,abs(p.x)-.62*sqrt(max(0.,1.-p.y*p.y))*(.62+.38*p.y));
      c=kind==6?mix(vec3(.98,.42,.66),vec3(1.,.86,.93),p.y*.5+.5):mix(vec3(.55,.24,.1),vec3(.95,.6,.28),p.y*.5+.5);c*=day;a=body*fade;
     }else{
      float core=exp(-r*r*7.),ray=kind==7?0.:max(0.,1.-abs(p.x*p.y)*26.)*(1.-smoothstep(.1,.95,r));
      c=kind==3?vec3(.66,.9,1.):kind==4?vec3(.78,.56,1.):kind==7?mix(vec3(1.,.78,.3),vec3(1.,.26,.05),age*1.3):kind==8?vec3(1.,.95,.78):kind==9?vec3(.37,.94,.86):kind>9?glows[kind-10]:kind==5?vec3(1.,.76,.26):vec3(.98,.84,.52);
      glow=(core+ray*.8)*fade;c=mix(c,vec3(1.),core*.55);
     }
    }else if(kind>9){
     vec2 e=emblem(kind,p,r,age,seed);vec3 h=glows[kind-10];float halo=exp(-r*r*4.)*(1.-smoothstep(.7,1.,r));
     a=max(e.x*.85,e.y*.7)*out_;c=mix(kind==19?vec3(.05,.03,.1):h*.22,mix(h,vec3(1.),.25*e.x),e.x);glow=0.;
     float shine=(e.x*.3+halo*(kind==19?0.:.16))*out_;gl_FragColor=vec4(c*a+h*shine,a);return;
    }else if(kind==3){ // a frost flower spreads out from the heel
     float grown=smoothstep(0.,.22,age)*1.02;vec2 q=slice(p,6.);
     float arm=line(q.y,.07*(1.15-q.x))*step(q.x,.95),twig=0.;
     for(int i=0;i<3;i++){float x=.3+.2*float(i);twig=max(twig,line(abs(q.y)-(q.x-x)*.75,.045)*step(x,q.x)*step(q.x,x+.19));}
     float n=blot(p*7.+seed*40.),rime=(1.-smoothstep(.3,.9,r+(n-.5)*.5))*.5,ice=max(arm,twig);
     float shown=1.-smoothstep(grown-.12,grown,r);
     a=max(ice*.95,rime)*shown*out_;c=mix(vec3(.55,.78,.96),vec3(.95,1.,1.),ice);glow=ice*shown*out_*.22;
    }else if(kind==7){ // the sole burns in, then cools from the edge
     float d=sole(p),n=blot(p*5.+seed*50.),f=blot(p*11.+seed*9.),burn=1.-smoothstep(.85,1.12,d+(n-.5)*.3);
     float crack=1.-smoothstep(.02,.16,abs(n-.5)*1.1),heat=clamp(1.5-age*1.6-d*.3,0.,1.);
     float fire=burn*max(crack,heat*heat*.9)*(.6+.4*f)*clamp(1.45-age*1.35,0.,1.);
     a=burn*.72*out_;c=vec3(.07,.03,.035);glow=0.;
     c=mix(c,mix(vec3(.85,.1,.02),vec3(1.,.72,.22),heat),clamp(fire*1.3,0.,1.));
     glow=fire*.55+exp(-d*d*.8)*(1.-smoothstep(.6,1.,r))*heat*.6;
     gl_FragColor=vec4(c*a+vec3(1.,.42,.1)*glow,a);return;
    }else if(kind==6){ // moss, then two small flowers
     float grown=smoothstep(.0,.2,age),n=blot(p*6.+seed*30.);
     float moss=(1.-smoothstep(.35,.72,r+(n-.5)*.55))*.72;c=mix(vec3(.16,.4,.13),vec3(.42,.68,.24),n);a=moss;
     for(int i=0;i<3;i++){
      float k=float(i),t=seed*6.28+k*2.2;vec2 o=p-vec2(cos(t),sin(t))*(.34+.1*k);float size=(.34-.06*k)*smoothstep(.05+.08*k,.2+.08*k,age);
      if(size<.01)continue;o/=size;float w=atan(o.y,o.x)*2.5+k,l=length(o),leaf=1.-smoothstep(-.1,.06,l-(.55+.42*abs(cos(w))));
      vec3 b=i==1?vec3(1.,.95,.86):vec3(.99,.5,.72);b=mix(b*.72,b,smoothstep(.1,.8,l));b=mix(vec3(1.,.8,.25),b,smoothstep(.18,.27,l));
      c=mix(c,b,leaf);a=max(a,leaf);
     }
     c*=day;a*=grown*out_;
    }else if(kind==5){ // a lion's paw
     vec2 q=p/vec2(.92,1.);float pad=length((q-vec2(0.,-.22-.12*q.x*q.x))/vec2(.5,.36)),d=pad;
     for(int i=0;i<4;i++){float k=float(i)-1.5;d=min(d,length((q-vec2(k*.33,.5-abs(k)*abs(k)*.13))/vec2(.155,.23)));}
     float body=1.-smoothstep(.86,1.04,d);c=mix(vec3(.96,.6,.12),vec3(1.,.9,.5),1.-d);a=body*.8*out_;glow=(body*.3+exp(-d*d*.9)*(1.-smoothstep(.7,1.,r))*.22)*out_;
    }else if(kind==4){ // a star and the line to the next one
     float s=max(star(p,4.,.1),star(p*mat2(.707,-.707,.707,.707)*1.7,4.,.07)),ring=line(r-.72,.05)*step(.35,fract(atan(p.y,p.x)*1.91+seed));
     c=mix(vec3(.55,.34,.95),vec3(.96,.9,1.),s);a=max(s,ring*.8)*.75*out_;glow=(s*.5+exp(-r*r*5.)*.35)*out_;
    }else if(kind==8){ // the first light: a small sun
     float disk=1.-smoothstep(.24,.3,r),ring=line(r-.42,.06),q=slice(p,12.).y,ray=line(q,.07*(1.1-r))*smoothstep(.48,.52,r)*(1.-smoothstep(.72,.95,r));
     float s=max(max(disk,ring),ray);c=mix(vec3(1.,.8,.36),vec3(1.,.98,.88),s);a=s*.75*out_;glow=(s*.4+exp(-r*r*3.5)*.3)*out_;
    }else if(kind==9){ // a note dying away in an empty hall: rings that widen, and one pipe's mouth
     float s=0.;for(int i=0;i<3;i++){float w=age*1.5-.16*float(i);if(w>0.)s=max(s,line(r-min(.92,.16+w*.8),.045)*(1.-smoothstep(.5,1.1,w)));}
     float mouth=line(length(p*vec2(1.7,1.))-.2,.06);s=max(s,mouth*.9);
     c=mix(vec3(.2,.7,.64),vec3(.45,.98,.9),s);a=s*.7*out_;glow=(s*.22+exp(-r*r*5.)*.28)*out_;
    }else if(kind==2){ // a ring of copper thorns
     float w=atan(p.y,p.x),vine=line(r-.55-.05*sin(w*5.+seed*6.),.09),th=slice(p,9.).y,thorn=line(th,.11*max(0.,.95-r)*2.)*step(.52,r)*(1.-smoothstep(.8,.92,r));
     float s=max(vine,thorn);c=mix(vec3(.42,.17,.08),vec3(.94,.56,.25),.5+.5*sin(w*3.+1.))*day;a=s*.9*smoothstep(0.,.15,age)*out_;
    }else{ // a waymark
     float s=max(star(p,4.,.13),line(r-.6,.05));c=mix(vec3(.72,.5,.22),vec3(1.,.9,.62),s)*mix(vec3(1.),day,.6);a=s*.7*out_;glow=s*.12*out_;
    }
    if(a+glow<.004)discard;
    gl_FragColor=vec4(c*(a+glow),a);
   }`}))
  g.userData.shared=this.mesh.material.userData.shared=true;this.mesh.frustumCulled=false;this.mesh.visible=false;this.mesh.renderOrder=1;this.at=0;this.now=0;this.end=-1;this.on=false
  feel.on('step',e=>{if(this.on&&e.model===hero())this.step(e,tier(),slope?.(e.x,e.z)||[0,0])})
 }
 step(e,tier,[a,b]){
  const span=last[tier];if(!span)return
  const yaw=e.model.rotation.y,side=e.foot?.13:-.13,x=e.x+Math.cos(yaw)*side,z=e.z-Math.sin(yaw)*side,y=e.y+Math.cos(yaw)*side*a-Math.sin(yaw)*side*b
  for(let i=0;i<EACH;i++){
   const n=this.at*EACH+i;this.place.setXYZW(n,x,y,z,yaw);this.life.setXYZW(n,this.now,tier,i+Math.random()*.98,i?Math.min(span,1.1+Math.random()*.6):span);this.lean.setXY(n,a,b)
  }
  this.at=(this.at+1)%STEPS;this.end=this.now+span
  for(const q of [this.place,this.life,this.lean])q.needsUpdate=true
 }
 // `on` is false where nobody walks, such as the title. `still` leaves the marks and drops the bits.
 update(scene,t,on,still){
  this.on=on;this.now=t%4096;if(this.end-this.now>9)this.end=-1
  const show=on&&this.now<this.end;if(show&&this.mesh.parent!==scene)scene.add(this.mesh)
  this.mesh.visible=show;this.u.clock.value=this.now;this.u.bits.value=still?0:1
 }
}
