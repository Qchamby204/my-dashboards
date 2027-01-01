// Armour sets that answer to a fight. The lion's mane lifts on a big blow, the wings of Firstlight
// open when danger is near, Cinder's furnace burns brighter the more its wearer is hurt.
// Each corner of a suit knows how far it can move, and one mood for each set says how much it does.
import * as T from './three.js'
import {label,parts} from './pieces.js'
import {remember} from './tidy.js'
const H=parts.indexOf('head'),S=parts.indexOf('shoulders'),B=parts.indexOf('back')
// x moves the corners, y brightens what already glows, z lights up the parts that move.
const moods=Array.from({length:12},()=>({value:new T.Vector3()}))
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Sets 7 and 8 are sculpted open, so theirs is the way to fold up again. The others say how to swell.
const ways={
 // The Hollow Choir's pipes stand still. What is kept is when each one lights, from the middle outward.
 9(v,s,o){if(s===B&&v.y>1.5)o.set(Math.min(1,Math.abs(v.x)/.5),1,0)},
 2(v,s,o){if(s!==S)return;const x=v.x-Math.sign(v.x)*.3,y=v.y-1.5,d=Math.hypot(x,y,v.z);o.set(x,y,v.z).multiplyScalar(.42*smooth(.15,.27,d))},
 4(v,s,o){if(s!==S)return;const x=v.x-Math.sign(v.x)*.36,y=v.y-1.6,d=Math.hypot(x,y,v.z);o.set(x,y,v.z).multiplyScalar(.2*smooth(.13,.2,d))},
 5(v,s,o){
  if(s===B){o.set(v.x*.45,.05,-.16).multiplyScalar(smooth(-.16,-.32,v.z));return}
  if(s!==H||v.z>.1&&Math.abs(v.x)<.13&&v.y<1.95)return
  const y=v.y-1.76,d=Math.hypot(v.x,y,v.z);o.set(v.x,y+.03,v.z-.03).multiplyScalar(.36*smooth(.12,.23,d));o.y*=.55
 },
 7(v,s,o){
  const k=Math.sign(v.x),x=Math.abs(v.x)
  if(s===B&&v.y>1.1){const w=smooth(.12,.42,x);o.set(-k*(x-.12)*.5*w,-.13*w,-.09*w)}
  else if(s===S&&v.y>1.6){const w=smooth(1.6,1.88,v.y);o.set(-k*.05*w,-.05*w,-.03*w)}
 },
 8(v,s,o){
  if(s!==S)return
  const k=Math.sign(v.x),x=Math.abs(v.x)-.2,y=v.y-1.56,w=smooth(.14,.3,Math.hypot(x,y*.8))*(v.y>1.44?1:.5),a=1.2
  // Each wing turns back about its root, and its tip sinks a little.
  o.set(k*(x*Math.cos(a)-x),-.16*x,-Math.abs(x)*Math.sin(a)-.04).multiplyScalar(w)
 }
}
// Firstlight's sunburst was sculpted as a solid plate behind the head, and from behind it hid the
// head. Its middle is left undrawn, so that it frames the head as a ring of light.
const plate=name=>name.endsWith('-w')?-.165:-.115,middle=1.825,hole=.142
const learnt=new WeakSet(),quick=remember(new Map())
function teach(mesh,name,tier,geometry){
 if(learnt.has(geometry))return
 learnt.add(geometry)
 const P=mesh.geometry.attributes.position,n=P.count,out=new Float32Array(n*3),ring=tier===8?new Float32Array(n*3):null,way=ways[tier]
 if(way){
  const {slot,size,flat}=label(mesh,name),v=new T.Vector3(),o=new T.Vector3()
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(flat);o.set(0,0,0);way(v,slot[i],o);o.multiplyScalar(tier===9?1:1/size).toArray(out,i*3);if(ring){
   const y=v.y-middle,far=Math.hypot(v.x,y),on=v.z<plate(name)&&(name.endsWith('-w')||v.y>1.7),k=on?1:Math.max(1,.2/Math.max(far,.001))
   ring[i*3]=v.x*k;ring[i*3+1]=y*k;ring[i*3+2]=!on&&!name.endsWith('-w')&&slot[i]===H&&v.z<.03&&far<.2?Math.abs(v.x):1
  }}
 }
 geometry.setAttribute('stir',new T.BufferAttribute(out,3));if(ring)geometry.setAttribute('ring',new T.BufferAttribute(ring,3))
}
function coat(m,tier){
 const key=m.uuid+tier;if(quick.has(key))return quick.get(key)
 const c=m.clone(),base=m.onBeforeCompile,name=m.customProgramCacheKey();c.userData={...m.userData}
 c.onBeforeCompile=(s,r)=>{
  base(s,r);s.uniforms.mood=moods[tier]
  s.vertexShader='attribute vec3 stir;uniform vec3 mood;varying float vStir;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(tier===9?'vStir=stir.x+stir.y;':'transformed+=stir*mood.x;vStir=min(1.,length(stir)*'+(tier===8?'5.':'9.')+');'))
  if(tier===8){
   s.vertexShader='attribute vec3 ring;varying vec3 vRing;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRing=ring;')
   s.fragmentShader='varying vec3 vRing;\n'+s.fragmentShader.replace('#include <map_fragment>','float sun=length(vRing.xy);if(sun<HOLE)discard;\n#include <map_fragment>\nif(sun<HOLE+.018)diffuseColor.rgb=vec3(.42,.2,.035);\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.26,.05),1.-smoothstep(.016,.022,vRing.z));'.replaceAll('HOLE',hole))
  }
  if(tier===9)s.fragmentShader='uniform vec3 mood;varying float vStir;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vStir>.98?.35+mood.z*smoothstep(-.12,.12,mood.x-(vStir-1.)):1.+mood.y;')
  else s.fragmentShader='uniform vec3 mood;varying float vStir;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=totalEmissiveRadiance*(1.+mood.y)+diffuseColor.rgb*'+(tier===7?'smoothstep(.12,.4,diffuseColor.r-diffuseColor.b)':'vStir')+'*mood.z;')
 }
 c.customProgramCacheKey=()=>name+'-stir'+(tier>6?tier:'');quick.set(key,c);return c
}
// Called once for each part of the hero's body that shows a set.
// Hollow Choir has a song of its own. Ashen Maw and Warhorn burn hotter as their wearer is hurt.
export const moodOf=item=>item?.suit?item.suit==='hollowchoir'?9:/^(ashenmaw|warhorn)$/.test(item.suit)?11:10:item?.tier||0
export function quicken(shown,source,name,tier){if(tier>0){teach(source,name,tier,shown.geometry);shown.material=coat(shown.material,tier)}}
const now={fight:0,burst:0,blow:0,heal:0,hp:1,seen:null,song:0,sung:0}
// `move` is the attack under way, `health` runs from 0 to 1, `night` from 0 to 1.
export function stir({fight,health,move,night=0,still=false},dt){
 const k=1-Math.exp(-dt*(fight?5:2.2));now.fight+=((fight?1:0)-now.fight)*k
 if(move!==now.seen){now.seen=move;if(move){now.blow=1;if(move.action>0)now.song=now.song>.95?.34:now.song+.34;if(move.action>0)now.burst=Math.max(now.burst,move.action>2?1:.7)}}
 if(health>now.hp+.02)now.heal=1
 now.hp=health;now.burst*=Math.exp(-dt*1.7);now.blow*=Math.exp(-dt*3.2);now.heal*=Math.exp(-dt*1.4)
 const f=now.fight,b=now.burst,swell=still?0:b,hurt=1-health
 moods[1].value.set(0,.5*f+.8*night,0)
 moods[2].value.set(swell,1.6*b,0)
 moods[3].value.set(0,.25*f+1.5*now.blow,0)
 moods[4].value.set(swell,.35*f+1.2*b,0)
 moods[5].value.set(swell,.3*f+1.6*b,.55*b)
 moods[6].value.set(0,.35*f+1.6*now.heal,0)
 moods[7].value.set(1-f,.25*f+2.6*hurt*hurt+.8*hurt,1.1*hurt*hurt)
 moods[8].value.set(1-f,.45*f+.6*b,.12*f)
 moods[10].value.set(0,.5*f+.25*night+.8*now.blow+1.3*b,0)
 moods[11].value.set(0,.35*f+.2*night+1.1*b+2.2*hurt*hurt+.7*hurt,0)
 // One more ring of pipes lights with each skill, and the third sets the whole organ singing.
 if(!fight&&f<.1)now.song=0
 now.sung+=(Math.max(now.song,.12+.25*night)-now.sung)*(1-Math.exp(-dt*7))
 moods[9].value.set(now.sung*1.2,.4*f+.8*now.blow,1.5+.8*f+(now.song>.95?2.2*b:0))
}
