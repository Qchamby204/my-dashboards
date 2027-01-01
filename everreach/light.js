// One mobile-friendly light shared by all lit surfaces. Select the strongest
// nearby cast and shade vertices, without another shadow or screen pass.
import {Vector4,Vector3,Color,Matrix4} from './three.js'
import {remember} from './tidy.js'
// Daylight multiplies every lit surface. Lamps and spells add to it afterwards.
export const dayTint=new Vector3(1,1,1),nightGlow={value:0}
export const lampSpots=Array.from({length:5},()=>new Vector4())
export const skyMood={tint:new Vector3(1,1,1),stars:0,cover:0,aurora:0,meteors:0,flash:0,fog:0}
// Filled in by sun.js. view turns camera space into the sun's own space, in metres.
export const sunlight={map:{value:null},view:{value:new Matrix4()},texel:{value:1/1536},on:{value:0},glow:{value:new Vector3(0,0,-1)},haze:{value:0}}
const energy=new Vector4(),source=new Vector3(),colour=new Color()
export function illuminate(x,y,z,hue,power){
 if(power<=0){energy.w=0;return}
 source.set(x,y,z);colour.set(hue)
 energy.set(colour.r,colour.g,colour.b,power)
}
const sunCode=`uniform vec3 dayTint,sunGlow;uniform float nightGlow,sunTexel,sunOn,sunHaze;uniform highp sampler2DShadow sunMap;uniform highp mat4 sunView;
float sunTap(vec3 q,float x,float y){return texture(sunMap,vec3(q.xy+vec2(x,y)*sunTexel,q.z));}
// Colour of the light left on this surface once the sun is blocked.
vec3 sunShade(){
 if(sunOn<.01)return vec3(1.);
 highp vec3 at=(sunView*vec4(vEyeAt,1.)).xyz;
 // Faces turned from the sun are already dark, so a shadow adds nothing there.
 #ifdef SUN_LEVEL
 float face=1.;
 #else
 float face=smoothstep(.02,.36,normalize(cross(dFdx(at),dFdy(at))).z);
 #endif
 vec2 far=abs(at.xy)/25.;float inside=(1.-smoothstep(.82,.98,max(far.x,far.y)))*face;
 if(inside<.01)return mix(vec3(1.),vec3(1.,1.02,1.06),sunOn);
 vec3 q=vec3(at.xy/50.+.5,(-at.z-1.06)/149.);
 float lit=sunTap(q,0.,0.)*.24+(sunTap(q,1.4,.5)+sunTap(q,-.5,1.4)+sunTap(q,-1.4,-.5)+sunTap(q,.5,-1.4))*.12+(sunTap(q,2.6,-1.5)+sunTap(q,1.5,2.6)+sunTap(q,-2.6,1.5)+sunTap(q,-1.5,-2.6))*.07;
 return mix(vec3(1.),mix(vec3(.27,.32,.50),vec3(1.20,1.13,1.0),mix(1.,lit,inside)),sunOn);
}
`
// selfLit is a GLSL value from 0 to 1 that keeps windows bright after dark.
// How deep the painted stone and wood look, 0 to 1. Off at the lowest quality.
export const relief={value:1}
// A light edge for the hero alone. Red ground swallows red armour, so each region says what stands out on it.
export const heroEdge=new Vector3()
const edges=['#9fb4b8','#93aec4','#8c8f9c','#a8b2c8','#8fb0c8','#a9b79a','#a6e4ff','#93a4b4'],edgeWas=new Color()
export function edgeHero(region,inside,night=0){edgeWas.set(edges[inside?3:region]||edges[0]);heroEdge.set(edgeWas.r,edgeWas.g,edgeWas.b).multiplyScalar(!inside&&region===6?.9:.5+.25*night)}
// The same material with that edge. The hero wears it, and the Long Shadow in its own violet.
export const shadowEdge=new Vector3(.62,.34,1.25)
const outlined=remember(new Map())
export function outline(m,edge=heroEdge){
 if(m.userData.edged)return m
 const kept=outlined.get(m);if(kept)return kept
 const c=m.clone(),base=m.onBeforeCompile,name=m.customProgramCacheKey;c.userData=edge===heroEdge?m.userData:{...m.userData,edged:true}
 c.onBeforeCompile=(s,r)=>{base.call(m,s,r);s.uniforms.heroEdge={value:edge};s.fragmentShader='#define HERO\nuniform vec3 heroEdge;\n'+s.fragmentShader}
 c.customProgramCacheKey=()=>name.call(m)+'-hero';outlined.set(m,c);return c
}
// figure: a narrow warm edge from the sun behind, so heroes stand clear of what is behind them.
export function lightShader(shader,selfLit='0.',level=false,figure=false){
 shader.uniforms.dayTint={value:dayTint};shader.uniforms.nightGlow=nightGlow;shader.uniforms.lampSpots={value:lampSpots}
 Object.assign(shader.uniforms,{sunMap:sunlight.map,sunView:sunlight.view,sunTexel:sunlight.texel,sunOn:sunlight.on,sunGlow:sunlight.glow,sunHaze:sunlight.haze})
 shader.uniforms.castEnergy={value:energy}
 shader.uniforms.castSource={value:source}
 const varying='varying lowp vec3 vSpellBounce;varying highp vec3 vEyeAt;\n'
 shader.vertexShader=varying+'uniform vec4 castEnergy;uniform vec3 castSource;uniform float nightGlow;uniform vec4 lampSpots[5];\n'+shader.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 vSpellBounce=vec3(0.);vEyeAt=mvPosition.xyz;
 if(castEnergy.w>.001){
   vec3 delta=(viewMatrix*vec4(castSource,1.)).xyz-mvPosition.xyz;
   float falloff=max(0.,1.-dot(delta,delta)*.054);
   vSpellBounce=castEnergy.rgb*(castEnergy.w*falloff*falloff);
 }
 if(nightGlow>.02)for(int i=0;i<5;i++){
   vec3 reach=lampSpots[i].xyz-mvPosition.xyz;
   float pool=max(0.,1.-dot(reach,reach)*(i==0?.0085:.0125));
   vSpellBounce+=(i==0?vec3(.62,.74,1.):vec3(1.,.60,.25))*(lampSpots[i].w*pool*pool);
 }`)
 // level: thin blades take the sun as the ground beneath them does.
 shader.fragmentShader=(level?'#define SUN_LEVEL\n':'')+(figure?'#define FIGURE\n':'')+varying+sunCode+shader.fragmentShader.replace('#include <opaque_fragment>',`
 outgoingLight*=sunShade();
 #ifdef FIGURE
 {vec3 eyeward=normalize(vViewPosition);float brink=1.-clamp(dot(eyeward,normal),0.,1.),crown=clamp(dot(normal,(viewMatrix*vec4(-.42,.72,-.55,0.)).xyz)*.7+.45,0.,1.);
 outgoingLight+=vec3(1.,.80,.52)*(smoothstep(.5,.92,brink)*crown*1.15*(.35+.65*sunHaze)*(1.-smoothstep(11.,20.,vViewPosition.z)))*(.35+diffuseColor.rgb);}
 #endif
 outgoingLight*=mix(dayTint,vec3(1.18),clamp(${selfLit},0.,1.)*nightGlow);
 #ifdef FIGURE
 #ifdef HERO
 // The smooth normal keeps this a clean line, where the painted one would make it sparkle.
 {float turn=1.-clamp(abs(dot(normalize(vViewPosition),normalize(vNormal))),0.,1.);outgoingLight+=heroEdge*smoothstep(.52,.96,turn)*(.5+.5*clamp(dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz)+.6,0.,1.));}
 #endif
 // Lamplight and moonlight come from above and fall off round the body, so nobody turns flat after dark.
 float mould=mix(1.,.10+.86*pow(clamp(dot(normal,(viewMatrix*vec4(.30,.86,.41,0.)).xyz)*.5+.5,0.,1.),1.9),nightGlow);
 #else
 const float mould=1.;
 #endif
 outgoingLight+=(vec3(.105)*(1.-nightGlow*.7)+diffuseColor.rgb*.79)*vSpellBounce*mould;
 #include <opaque_fragment>`).replace('#include <fog_fragment>',`
 #ifdef USE_FOG
  float murk=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
  // Haze brightens towards the sun, and distance loses contrast before it loses shape.
  float toward=max(0.,dot(normalize(vEyeAt),sunGlow));
  vec3 air=fogColor+(vec3(.46,.27,.09)*pow(toward,5.)+vec3(.05,.03,0.)*toward)*sunHaze;
  gl_FragColor.rgb=mix(gl_FragColor.rgb,air,murk);
 #endif`)
}

// Lets a painted texture catch the sun: its light and dark are read as high and low.
// Take the slope with screen derivatives, and let it go before it can shimmer.
export function carveRelief(shader,sample,depth=1){
 shader.uniforms.reliefOn=relief
 shader.fragmentShader='uniform float reliefOn;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float fade=reliefOn*(1.-smoothstep(9.,17.,vViewPosition.z));
 if(fade>.01){
  vec3 weigh=vec3(.3,.55,.15);${sample}
  vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);
  vec3 slope=sign(det)*(d1*r1+d2*r2)*${(.085*depth).toFixed(4)}*fade;
  normal=normalize(abs(det)*normal-slope);
 }}`)
}
