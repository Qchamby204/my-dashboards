// The sun as a real light: one soft shadow map that follows the hero, haze that
// glows towards the sun, a sky for polished surfaces to reflect, and the final
// colour grade. Every lit surface reads these through lightShader() in light.js.
import * as T from './three.js'
import {sunlight,skyMood,dayTint} from './light.js'

export const CASTER=3
// Anything opaque that should throw a shadow. Layers are not inherited, so mark each mesh.
export function casts(root){root.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.userData.shadow)o.layers.enable(CASTER)});return root}

const toSun=new T.Vector3(-.53,.88,-.52).normalize(),glow=new T.Vector3(-.60,.30,-1).normalize()
const overhead=new T.Vector3(-.3,1,-.22).normalize()
const REACH=25,eye=new T.OrthographicCamera(-REACH,REACH,REACH,-REACH,1,150)
eye.layers.set(CASTER);eye.up.set(0,0,-1)
const depth=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:2.2,polygonOffsetUnits:3})
const at=new T.Vector3(),ahead=new T.Vector3(),flip=new T.Matrix4()
let map=null,turn=0,drawn=null
function surface(size){
 if(map?.width===size)return map
 map?.depthTexture.dispose();map?.dispose()
 const d=new T.DepthTexture(size,size,T.UnsignedIntType)
 d.compareFunction=T.LessEqualCompare;d.magFilter=d.minFilter=T.LinearFilter
 map=new T.WebGLRenderTarget(size,size,{depthTexture:d,generateMipmaps:false})
 sunlight.map.value=d;sunlight.texel.value=1/size
 return map
}
// level is the picture quality. At 0 the phone is struggling, so the drawn silhouettes take over.
export function castSun(renderer,scene,camera,hero,{level=1,night=0,cover=0,on=true,indoors=false}={}){
 const want=on&&level>0&&renderer.isWebGLRenderer?(indoors?.8:(1-cover*.72)*(1-night*.6)):0
 sunlight.on.value=want
 camera.updateMatrixWorld()
 sunlight.glow.value.copy(glow).transformDirection(camera.matrixWorldInverse)
 sunlight.haze.value=on&&!indoors?(1-night)*(1-cover*.8):0
 // Lit shaders read the map even when it is switched off, and draw nothing at all without one.
 if(!map&&renderer.isWebGLRenderer)renderer.initRenderTarget(surface(4))
 if(!want)return false
 // Indoors the light falls from high windows, so walls do not black out half a room.
 const from=indoors?overhead:toSun,size=level>1?2048:1536
 if(indoors&&!scene.userData.casting){scene.userData.casting=true;casts(scene)}
 // At normal quality the map is redrawn every other frame. The camera still moves freely over it.
 if(turn++%2&&level<2&&map?.width===size&&drawn===scene){sunlight.view.value.multiplyMatrices(eye.matrixWorldInverse,camera.matrixWorld);return true}
 const target=surface(size);drawn=scene
 // Look a little ahead of the hero, in whole texels, so edges never crawl.
 ahead.set(0,0,-1).transformDirection(camera.matrixWorld);ahead.y=0;ahead.normalize()
 at.set(hero.x+ahead.x*11,hero.y,hero.z+ahead.z*11)
 eye.position.copy(at).addScaledVector(from,70);eye.lookAt(at);eye.updateMatrixWorld()
 const cell=REACH*2/target.width;flip.copy(eye.matrixWorld).invert()
 at.set(0,0,0).applyMatrix4(flip)
 const dx=at.x-Math.round(at.x/cell)*cell,dy=at.y-Math.round(at.y/cell)*cell
 eye.translateX(dx);eye.translateY(dy);eye.updateMatrixWorld()
 sunlight.view.value.multiplyMatrices(eye.matrixWorldInverse,camera.matrixWorld)
 const back=scene.background,air=scene.fog,world=scene.environment,auto=renderer.shadowMap.autoUpdate
 scene.background=null;scene.fog=null;scene.environment=null;scene.overrideMaterial=depth
 renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,eye);renderer.setRenderTarget(null)
 scene.overrideMaterial=null;scene.background=back;scene.fog=air;scene.environment=world;renderer.shadowMap.autoUpdate=auto
 return true
}

// A small painted sky, blurred by three.js, for metal, glass and wet stone to mirror.
let skies=null,mirrored=-1,sheet=null
export function reflectSky(renderer,scene,key,horizon,sun,ground){
 if(!renderer.isWebGLRenderer||mirrored===key&&scene.environment)return
 mirrored=key
 const W=64,H=32,px=new Float32Array(W*H*4),d=new T.Vector3()
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const v=(j+.5)/H*Math.PI,u=(i+.5)/W*Math.PI*2-Math.PI;d.set(Math.cos(u)*Math.sin(v),-Math.cos(v),Math.sin(u)*Math.sin(v))
  const up=Math.max(0,d.y),low=T.MathUtils.smoothstep(-d.y,-.04,.16),spot=Math.max(0,d.dot(toSun)),k=(j*W+i)*4
  const high=[.16,.38,.78],hot=Math.pow(spot,60)*9+Math.pow(spot,7)*.55
  for(let c=0;c<3;c++){const h=[horizon.r,horizon.g,horizon.b][c],s=[sun.r,sun.g,sun.b][c],g=[ground.r,ground.g,ground.b][c];px[k+c]=(h*(1-Math.pow(up,.55))+high[c]*Math.pow(up,.55))*(1-low)+g*.42*low+s*hot}
  px[k+3]=1
 }
 const tex=new T.DataTexture(px,W,H,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 skies??=new T.PMREMGenerator(renderer)
 const next=skies.fromEquirectangular(tex);tex.dispose();sheet?.dispose();sheet=next
 scene.environment=next.texture;scene.environmentIntensity=.85
}

// One curve for everything on screen: firmer shadows, a soft roll into white,
// warm lights, cool darks, and greens and purples that no longer shout.
export function gradeColour(renderer){
 if(!renderer.isWebGLRenderer)return
 const chunk=T.ShaderChunk,from='vec3 CustomToneMapping( vec3 color ) { return color; }'
 if(chunk.tonemapping_pars_fragment.includes(from))chunk.tonemapping_pars_fragment=chunk.tonemapping_pars_fragment.replace(from,`
 vec3 CustomToneMapping(vec3 color){
  vec3 g=pow(max(color*toneMappingExposure,0.),vec3(.4545));
  g=g/(1.+max(vec3(0.),g-.72)*.62);
  g=mix(g,g*g*(3.-2.*g),.58);
  float l=dot(g,vec3(.3,.58,.12)),s=max(g.r,max(g.g,g.b))-min(g.r,min(g.g,g.b));
  // Leaf green and straw yellow are the loudest things in the land. Calm them, and leave reds and blues alone.
  float loud=smoothstep(.0,.35,g.g-g.b)*smoothstep(-.04,.14,g.g-g.r);g=mix(g,vec3(l)*vec3(.86,1.,.80),loud*.16);g*=1.-loud*.07;
  g=mix(vec3(l),g,1.04-.30*s);
  g+=mix(vec3(-.016,.000,.036),vec3(.030,.010,-.022),smoothstep(.12,.8,l));
  return pow(max(g,0.),vec3(2.2));
 }`)
 renderer.toneMapping=T.CustomToneMapping;renderer.toneMappingExposure=1.06
}
