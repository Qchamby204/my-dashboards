// One mobile-friendly light shared by all lit surfaces. Select the strongest
// nearby cast and shade vertices, without another shadow or screen pass.
import {Vector4,Vector3,Color} from './three.js'
// Daylight multiplies every lit surface. Lamps and spells add to it afterwards.
export const dayTint=new Vector3(1,1,1),nightGlow={value:0}
export const lampSpots=Array.from({length:5},()=>new Vector4())
export const skyMood={tint:new Vector3(1,1,1),stars:0,cover:0,aurora:0,meteors:0,flash:0,fog:0}
const energy=new Vector4(),source=new Vector3(),colour=new Color()
export function illuminate(x,y,z,hue,power){
 if(power<=0){energy.w=0;return}
 source.set(x,y,z);colour.set(hue)
 energy.set(colour.r,colour.g,colour.b,power)
}
// selfLit is a GLSL value from 0 to 1 that keeps windows bright after dark.
export function lightShader(shader,selfLit='0.'){
 shader.uniforms.dayTint={value:dayTint};shader.uniforms.nightGlow=nightGlow;shader.uniforms.lampSpots={value:lampSpots}
 shader.uniforms.castEnergy={value:energy}
 shader.uniforms.castSource={value:source}
 const varying='varying lowp vec3 vSpellBounce;\n'
 shader.vertexShader=varying+'uniform vec4 castEnergy;uniform vec3 castSource;uniform float nightGlow;uniform vec4 lampSpots[5];\n'+shader.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 vSpellBounce=vec3(0.);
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
 shader.fragmentShader=varying+'uniform vec3 dayTint;uniform float nightGlow;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 outgoingLight*=mix(dayTint,vec3(1.18),clamp(${selfLit},0.,1.)*nightGlow);
 outgoingLight+=(vec3(.105)*(1.-nightGlow*.7)+diffuseColor.rgb*.79)*vSpellBounce;
 #include <opaque_fragment>`)
}
