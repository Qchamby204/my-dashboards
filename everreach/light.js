// One mobile-friendly light shared by all lit surfaces. Select the strongest
// nearby cast and shade vertices, without another shadow or screen pass.
import {Vector4,Vector3,Color} from './three.js'
const energy=new Vector4(),source=new Vector3(),colour=new Color()
export function illuminate(x,y,z,hue,power){
 if(power<=0){energy.w=0;return}
 source.set(x,y,z);colour.set(hue)
 energy.set(colour.r,colour.g,colour.b,power)
}
export function lightShader(shader){
 shader.uniforms.castEnergy={value:energy}
 shader.uniforms.castSource={value:source}
 const varying='varying lowp vec3 vSpellBounce;\n'
 shader.vertexShader=varying+'uniform vec4 castEnergy;uniform vec3 castSource;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 vSpellBounce=vec3(0.);
 if(castEnergy.w>.001){
   vec3 delta=(viewMatrix*vec4(castSource,1.)).xyz-mvPosition.xyz;
   float falloff=max(0.,1.-dot(delta,delta)*.054);
   vSpellBounce=castEnergy.rgb*(castEnergy.w*falloff*falloff);
 }`)
 shader.fragmentShader=varying+shader.fragmentShader.replace('#include <opaque_fragment>',`
 outgoingLight+=(vec3(.105)+diffuseColor.rgb*.79)*vSpellBounce;
 #include <opaque_fragment>`)
}
