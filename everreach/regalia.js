// Turns one sculpted suit of plate into any of the armour sets that has no sculpt of its own yet.
// The shader dyes the painted metal, gilding and cloth, and painted ornaments go on the
// shoulders and brow. A set with its own body never comes through here.
import * as T from './three.js'
import {trappings} from './arms.js'
import {finery} from './models.js'
import {remember} from './tidy.js'
export const suits=new Set(['warrior-plate','robe-fine','leather-fine']),coats=remember(new Map())
const dye=`
float nearHue(float h,float mid,float wide){float d=abs(mod(h-mid+540.,360.)-180.);return 1.-smoothstep(wide,wide+12.,d);}
vec3 rampTo(vec3 c,float l,float mid,float shine){
 float t=l/mid;vec3 deep=c*vec3(.20,.14,.24),top=c+(1.-c)*shine;
 return t<1.?mix(deep,c,t):mix(c,top,min(1.,(t-1.)*mid/(1.-mid)*1.25));
}
// White cloth takes the hero's colour, gilding takes the trim, steel is only tinted, and leather stays leather.
vec3 dyed(vec3 p){
 float hi=max(p.r,max(p.g,p.b)),lo=min(p.r,min(p.g,p.b)),s=hi-lo,l=(hi+lo)*.5,sat=s/(hi+.001),h=0.;
 if(s>.004)h=60.*(hi==p.r?mod((p.g-p.b)/s+6.,6.):hi==p.g?(p.b-p.r)/s+2.:(p.r-p.g)/s+4.);
 float plain=1.-smoothstep(.2,.36,sat),pale=plain*smoothstep(.5,.62,l),grey=plain-pale,gilt=nearHue(h,40.,9.)*smoothstep(.42,.58,sat)*smoothstep(.3,.5,hi);
 vec3 c=mix(p,rampTo(metal,l,.44,.8),grey*steely);
 c=mix(c,rampTo(trim,l,.45,.7),gilt*.8);
 return mix(c,rampTo(pow(cloth,vec3(1.6)),l,.86,.25),pale);
}
`
// Uncommon pieces are starting gear in new cloth, and a dye does the same to any sculpted set.
// Sets have more gold (`gilded`) and Firstlight's cloth is nearly white (`pale`). Only dyed cloth changes: steel, gold, leather and skin stay.
const tone=`
vec3 rampTo(vec3 c,float l,float mid,float shine){
 float t=l/mid;vec3 deep=c*vec3(.20,.14,.24),top=c+(1.-c)*shine;
 return t<1.?mix(deep,c,t):mix(c,top,min(1.,(t-1.)*mid/(1.-mid)*1.25));
}
vec3 dyed(vec3 p){
 float hi=max(p.r,max(p.g,p.b)),lo=min(p.r,min(p.g,p.b)),s=hi-lo,l=(hi+lo)*.5,sat=s/(hi+.001),h=0.;
 if(s>.004)h=60.*(hi==p.r?mod((p.g-p.b)/s+6.,6.):hi==p.g?(p.b-p.r)/s+2.:(p.r-p.g)/s+4.);
 float tan_=1.-smoothstep(17.,25.,h>34.?(h-34.)*gilded:34.-h);
 return mix(p,rampTo(cloth,l,pale,.55),smoothstep(faint,faint+.22,sat)*(1.-tan_)*.92);
}
`
export const redyed=item=>!!item&&(item.dye!=null||item.rarity===1&&!item.tier)
function coat(base,colours,plate,simple,tier=0){
 const key=base.uuid+colours+plate+simple+tier;if(coats.has(key))return coats.get(key)
 const m=base.clone(),before=base.onBeforeCompile,name=base.customProgramCacheKey();m.userData={...base.userData,shared:true}
 const [main,weave,trim]=colours.map(c=>({value:new T.Color(c).convertLinearToSRGB()})),metal=main,cloth=plate||simple?weave:main
 if(m.emissiveMap&&!tier)m.emissive=new T.Color(colours[3])
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(base,shader,renderer);Object.assign(shader.uniforms,{metal,cloth,trim})
  shader.fragmentShader='uniform vec3 metal,cloth,trim;\nconst float steely='+(plate?'.45':'0.')+';\n'+(simple?'const float gilded='+(tier?'.55':'1.')+',faint='+(tier===8?'.1':'.24')+',pale='+(tier===8?'.62':'.3')+';\n'+tone:dye)+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb=pow(dyed(pow(max(diffuseColor.rgb,0.),vec3(.4545))),vec3(2.2));`)
 }
 m.customProgramCacheKey=()=>name+'-regalia'+(plate?'-plate':'')+(simple?'-tone'+(tier===8?8:tier?1:''):'')
 coats.set(key,m);return m
}
// Hoods and helms keep their dark cloth, leather and steel, with a breath of the hero's colour. The edges take the trim.
// From an uncommon piece upward the eyes, or the lining of a peaked hood, are lit.
function shroud(base,colours,item,plate){
 const fine=(item.rarity||0)>0,dye=item.dye!=null,key=base.uuid+colours+fine+dye;if(coats.has(key))return coats.get(key)
 const m=base.clone(),before=base.onBeforeCompile,name=base.customProgramCacheKey();m.userData={...base.userData,shared:true}
 const {0:cloth,2:trim}=colours.map(c=>({value:new T.Color(c).convertLinearToSRGB()}))
 m.emissive=new T.Color(colours[3]);m.emissiveIntensity=fine?(plate||/leather/.test(base.name)?1.5:.5)+.25*Math.min(4,item.rarity):.12
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(base,shader,renderer);Object.assign(shader.uniforms,{cloth,trim,soak:{value:(plate?.3:.5)+(dye?.3:0)+(fine?0:-.18)}})
  shader.fragmentShader='uniform vec3 cloth,trim;uniform float soak;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {vec3 q=pow(max(diffuseColor.rgb,0.),vec3(.4545));float l=dot(q,vec3(.3,.59,.11)),t=l/${plate?'.44':'.27'};
   vec3 c=mix(cloth*vec3(.2,.16,.26),cloth*.64,min(t,1.))+max(0.,t-1.)*.16;
${/leather/.test(base.name)?'\n   // Oiled brown hide, darker in the folds, so the back of the hood never reads as grey cloth.\n   q=mix(q,vec3(.55,.34,.19)*(.35+1.5*min(t,1.15)),.62);':''}
   q=mix(q,c,soak${/leather/.test(base.name)?'*.6':''});q=mix(q,trim*min(1.1,l*1.7),smoothstep(${plate?'.62,.8':'.4,.56'},l)*${plate?'.45':'.7'});diffuseColor.rgb=pow(q,vec3(2.2));}`)
 }
 m.customProgramCacheKey=()=>name+'-shroud'+(plate?'-plate':/leather/.test(base.name)?'-hide':'');coats.set(key,m);return m
}
// Coats of paint for the suits that every trade shares.
export function regalia(model,suit,{cls=0,gear={}}={}){
 const chest=gear.chest,figure=model.userData.figure
 if(!figure)return
 // Each piece is dyed for the item it shows. Faces are separate meshes and keep their own colours.
 for(const m of figure.meshes){
  const item=m.userData.suit?m.userData.item:chest,name=m.userData.suit||suit
  if(m.userData.face||!item)continue
  if(/^hood-/.test(name))m.material=shroud(m.material,finery(cls,item),item,name==='hood-plate')
  else if(suits.has(name))m.material=coat(m.material,finery(cls,item),name==='warrior-plate')
  else if(redyed(item))m.material=coat(m.material,finery(cls,item),false,true,item.tier||0)
 }
 if(!suits.has(suit)||!chest)return
 const colours=finery(cls,chest),f=model.userData.rig
 const hang=(node,part,x,y,z)=>{const o=trappings(part,chest.tier,cls,chest,colours);if(!o)return;o.position.set(x,y,z);o.userData.sculpted=true;node.add(o)}
 if(chest.tier&&gear.shoulders?.tier)f.limbs.forEach((l,i)=>hang(f.body,i?'left':'right',l.arm.position.x,l.arm.position.y,l.arm.position.z))
 if(chest.tier&&gear.head?.tier)hang(f.head,'brow',0,0,0)
}
