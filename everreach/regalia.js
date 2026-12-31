// Turns one sculpted suit of plate into any of the armour sets that has no sculpt of its own yet.
// The shader dyes the painted metal, gilding and cloth, and painted ornaments go on the
// shoulders and brow. A set with its own body never comes through here.
import * as T from './three.js'
import {trappings} from './arms.js'
import {finery} from './models.js'
const suits=new Set(['warrior-plate','robe-fine','leather-fine']),coats=new Map()
const dye=`
float nearHue(float h,float mid,float wide){float d=abs(mod(h-mid+540.,360.)-180.);return 1.-smoothstep(wide,wide+12.,d);}
vec3 rampTo(vec3 c,float l,float mid,float shine){
 float t=l/mid;vec3 deep=c*vec3(.20,.14,.24),top=c+(1.-c)*shine;
 return t<1.?mix(deep,c,t):mix(c,top,min(1.,(t-1.)*mid/(1.-mid)*1.25));
}
// The same split by hue that dyes.js makes for the item pictures.
vec3 dyed(vec3 p){
 float hi=max(p.r,max(p.g,p.b)),lo=min(p.r,min(p.g,p.b)),s=hi-lo,l=(hi+lo)*.5,sat=s/(hi+.001),h=0.;
 if(s>.004)h=60.*(hi==p.r?mod((p.g-p.b)/s+6.,6.):hi==p.g?(p.b-p.r)/s+2.:(p.r-p.g)/s+4.);
 float gilt=nearHue(h,38.,15.)*smoothstep(.34,.5,sat)*smoothstep(.12,.25,hi),red=max(nearHue(h,352.,20.),nearHue(h,8.,8.))*smoothstep(.4,.6,sat)*(1.-gilt),steel=max(.02,1.-gilt-red);
 return (rampTo(metal,l,.40,.86)*steel+rampTo(trim,l,.45,.82)*gilt+rampTo(cloth,l,.24,.5)*red)/(steel+gilt+red);
}
`
// Leather stays leather: only its green cloth takes the main colour.
const partly=`vec3 dyed2(vec3 p){
 float hi=max(p.r,max(p.g,p.b)),lo=min(p.r,min(p.g,p.b)),s=hi-lo,l=(hi+lo)*.5,sat=s/(hi+.001),h=0.;
 if(s>.004)h=60.*(hi==p.r?mod((p.g-p.b)/s+6.,6.):hi==p.g?(p.b-p.r)/s+2.:(p.r-p.g)/s+4.);
 return mix(p,rampTo(metal,l,.26,.6),nearHue(h,115.,38.)*smoothstep(.12,.26,sat));
}
`
function coat(base,colours,hide){
 const key=base.uuid+colours;if(coats.has(key))return coats.get(key)
 const m=base.clone(),before=base.onBeforeCompile,name=base.customProgramCacheKey();m.userData={...base.userData,shared:true}
 const [metal,cloth,trim]=colours.map(c=>({value:new T.Color(c).convertLinearToSRGB()}))
 if(m.emissiveMap&&!hide)m.emissive=new T.Color(colours[3])
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(base,shader,renderer);Object.assign(shader.uniforms,{metal,cloth,trim})
  shader.fragmentShader='uniform vec3 metal,cloth,trim;\n'+dye+partly+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb=pow(${hide?'dyed2':'dyed'}(pow(max(diffuseColor.rgb,0.),vec3(.4545))),vec3(2.2));`)
 }
 m.customProgramCacheKey=()=>name+'-regalia'+(hide?'-hide':'')
 coats.set(key,m);return m
}
export function regalia(model,suit,{cls=0,gear={}}={}){
 const chest=gear.chest,figure=model.userData.figure
 if(!figure||!suits.has(suit)||!chest)return
 const colours=finery(cls,chest),f=model.userData.rig
 // Faces are separate meshes and keep their own colours.
 for(const m of figure.meshes)if(!m.userData.face)m.material=coat(m.material,colours,suit==='leather-fine')
 const hang=(node,part,x,y,z)=>{const o=trappings(part,chest.tier,cls,chest,colours);if(!o)return;o.position.set(x,y,z);o.userData.sculpted=true;node.add(o)}
 if(chest.tier&&gear.shoulders?.tier)f.limbs.forEach((l,i)=>hang(f.body,i?'left':'right',l.arm.position.x,l.arm.position.y,l.arm.position.z))
 if(chest.tier&&gear.head?.tier)hang(f.head,'brow',0,0,0)
}
