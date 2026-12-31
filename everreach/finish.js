// Surface finish for every figure: how steel, cloth, hide and gemstones take
// the light, contact shade in the creases, and the white pulse of a hit.
import * as T from './three.js'
import {lightShader} from './light.js'

// A dye may carry a finish: x is polished metal, y inner light, z soft nap.
// shade() hands it on, so every tint of a steel plate still reads as steel.
export const METAL=[1,0,0],SATIN=[.42,0,0],GLOW=[.2,1,0],CLOTH=[0,0,.55],HIDE=[.12,0,.3],FUR=[0,0,1];
export function dye(c,finish){const v=new T.Color(c);v.finish=finish;return v}
export const ink='#182032', belt=dye('#513344',HIDE), bone=dye('#ffedc4',[.18,0,0]), bronze=dye('#bc7447',METAL), gold=dye('#ffca65',METAL);
export function shade(c,f=1){const v=new T.Color(c).multiplyScalar(f);v.finish=c.finish;return v}

const clock={value:0}
export function finishClock(t){clock.value=t%628.3185}

export function figureMaterial(){
  const m=new T.MeshPhongMaterial({vertexColors:true,specular:0x1c1b24,shininess:19})
  // Shared by every figure that is lit this instant. See struck().
  const jolt={value:new T.Vector4(1,.86,.68,0)}
  m.userData.jolt=jolt
  m.onBeforeCompile=shader=>{
    lightShader(shader)
    shader.uniforms.figureClock=clock
    shader.uniforms.jolt=jolt
    const varying='varying vec3 vFigure;\nvarying vec4 vFinish;\n'
    shader.vertexShader='attribute vec4 finish;\n'+varying+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vFigure=position;vFinish=finish;
    `)
    shader.fragmentShader=varying+`
    uniform float figureClock;
    uniform vec4 jolt;
    // One hue for each of the eight orders. A weapon says which it carries.
    const vec3 charm[9]=vec3[9](vec3(0.),vec3(.2,.85,1.),vec3(1.,.62,.12),vec3(.25,.9,1.),vec3(.95,.35,1.),vec3(1.,.7,.15),vec3(.4,1.,.35),vec3(1.,.33,.05),vec3(.45,.9,1.));
    float grit(vec3 p){
      vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec4 h=vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.));
      vec4 a=fract(sin(h)*43758.5453),b=fract(sin(h+1.)*43758.5453);
      vec4 m=mix(a,b,f.x);
      return mix(mix(m.x,m.y,f.y),mix(m.z,m.w,f.y),f.z);
    }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eyeDir=normalize(vViewPosition);
    float facing=clamp(dot(eyeDir,normal),0.,1.);
    float metal=vFinish.x,inner=vFinish.y,nap=vFinish.z;
    // Fade fine grain below a pixel so small moving figures never shimmer.
    vec3 span=fwidth(vFigure);
    float resolved=1.-smoothstep(.011,.034,max(span.x,max(span.y,span.z)));
    float broad=grit(vFigure*7.3)-.5;
    float fine=resolved>.01?grit(vFigure*vec3(47.,21.,47.))-.5:0.;
    vec3 up=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 look=normalize((vec4(-eyeDir,0.)*viewMatrix).xyz);
    vec3 bent=normalize(up+vec3(broad,fine*.6,-broad)*.17*metal);
    vec3 r=reflect(look,bent);
    // A sky, a dark treeline and warm ground, seen in the plate.
    float sky=smoothstep(-.06,.34,r.y),line=1.-smoothstep(.0,.2,abs(r.y+.05));
    vec3 seen=mix(vec3(.31,.25,.19),vec3(.86,1.03,1.2)*(.72+.5*sky),sky)-.19*line;
    float sun=max(0.,dot(r,normalize(vec3(-.5,.74,.45))));
    seen+=vec3(1.5,1.24,.86)*(pow(sun,46.)*1.15+pow(sun,7.)*.2);
    vec3 plate=diffuseColor.rgb*seen*(1.02+.34*broad+.3*fine)+vec3(.075,.085,.1)*pow(1.-facing,3.);
    float wear=1.+(.17*broad+.23*fine*(1.+nap))*(1.-inner);
    outgoingLight=mix(outgoingLight*wear,outgoingLight*.36+plate*.8,metal*.86);
    // Light catches the raised pile at the edge of wool and fur.
    outgoingLight+=diffuseColor.rgb*nap*pow(1.-facing,2.4)*(.34+.46*max(0.,up.y));
    outgoingLight+=vec3(.11,.17,.24)*pow(1.-facing,3.6)*smoothstep(-.6,.7,up.y)*(1.-inner);
    // Banked fire inside a stone: slow, uneven, brightest where you look in.
    float tide=.5+.5*sin(figureClock*2.6-vFigure.y*9.+broad*6.);
    outgoingLight+=diffuseColor.rgb*inner*(.26+.34*tide+.5*facing*facing);
    // Enchanted steel: threads of light climb the weapon, then one bright pass.
    int magic=int((1.-vFinish.w)*12.75+.5);
    if(magic>0){
      float n=grit(vec3(vFigure.x*13.,vFigure.y*6.-figureClock*1.5,vFigure.z*13.));
      float thread=(1.-smoothstep(0.,.09,abs(n-.5)))*(.35+.65*grit(vFigure*4.+figureClock*.35));
      float pass=fract(vFigure.y*.42-figureClock*.31)-.5;
      outgoingLight+=charm[min(magic,8)]*(thread*.62+exp(-pass*pass*170.)*.55)*(1.-inner*.7);
    }
    outgoingLight=mix(outgoingLight,jolt.rgb*(.62+.7*pow(1.-facing,1.5)),jolt.w);
    #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>'everreach-figure'
  return m
}

// Bake soft contact shade from the assembled figure at rest. Surfaces are
// scattered into a coarse grid, then each vertex looks out along its normal.
const cell=.058,reaches=[.07,.128,.2,.29],weights=[.4,.29,.19,.12]
// A wrapped 7.4 metre block of cells, reused for every figure.
const filled=new Uint8Array(1<<21)
const at=new T.Vector3(),facing=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),turned=new T.Matrix3()
export function settle(root,strength=.62){
  root.updateMatrixWorld(true)
  const inverse=new T.Matrix4().copy(root.matrixWorld).invert(),local=new T.Matrix4()
  const parts=[];filled.fill(0)
  const key=(x,y,z)=>(Math.floor(x/cell)&127)<<14|(Math.floor(y/cell)&127)<<7|Math.floor(z/cell)&127
  root.traverse(o=>{
    if(!o.isMesh||!o.geometry.attributes.finish)return
    local.multiplyMatrices(inverse,o.matrixWorld)
    parts.push([o,local.clone()])
    if(o.parent.name==='weapon')return
    const p=o.geometry.attributes.position,ix=o.geometry.index.array
    for(let i=0;i<ix.length;i+=3){
      A.fromBufferAttribute(p,ix[i]).applyMatrix4(local)
      B.fromBufferAttribute(p,ix[i+1]).applyMatrix4(local).sub(A)
      C.fromBufferAttribute(p,ix[i+2]).applyMatrix4(local).sub(A)
      const n=Math.min(9,Math.ceil(Math.max(B.length(),C.length())/cell))
      for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){
        const a=u/n,b=v/n
        filled[key(A.x+B.x*a+C.x*b,A.y+B.y*a+C.y*b,A.z+B.z*a+C.z*b)]=1
      }
    }
  })
  for(const [o,m] of parts){
    const g=o.geometry.attributes,colour=g.color.array
    turned.getNormalMatrix(m)
    for(let i=0;i<g.position.count;i++){
      if(g.finish.array[i*4+1]>90)continue
      at.fromBufferAttribute(g.position,i).applyMatrix4(m)
      facing.fromBufferAttribute(g.normal,i).applyMatrix3(turned).normalize()
      // Three leaning rays around the normal, so shade fades between corners.
      let shade=0
      const lx=facing.y*.6-facing.z*.4,ly=facing.z*.6-facing.x*.4,lz=facing.x*.6-facing.y*.4
      for(let k=-1;k<=1;k++){
        const X=facing.x+lx*k,Y=facing.y+ly*k,Z=facing.z+lz*k
        for(let j=0;j<4;j++){
          const d=reaches[j]
          if(filled[key(at.x+X*d,at.y+Y*d,at.z+Z*d)])shade+=weights[j]*.333
        }
      }
      if(!shade)continue
      const f=1-strength*shade
      colour[i*3]*=f*(1-.05*shade);colour[i*3+1]*=f*(1-.09*shade);colour[i*3+2]*=f
    }
  }
}

// A struck figure borrows a second, hotter copy of its material for a few
// frames. Both copies use one program, and nothing is allocated per hit.
const heated=new Map()
function hot(material){
  let h=heated.get(material)
  if(!h){
    h=figureMaterial();h.side=material.side;h.userData.shared=true
    heated.set(material,h);heated.set(h,h)
  }
  return h
}
export function struck(root){
  const parts=[]
  root.traverse(o=>{if(o.isMesh&&o.material.userData?.jolt)parts.push([o,o.material])})
  let lit=false
  root.userData.flash=level=>{
    if(level>.004){
      for(const [mesh,cool] of parts){const h=hot(cool);h.userData.jolt.value.w=level;mesh.material=h}
      lit=true
    }else if(lit){for(const [mesh,cool] of parts)mesh.material=cool;lit=false}
  }
}
