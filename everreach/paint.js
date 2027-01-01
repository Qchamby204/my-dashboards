import {paintTile} from './water.js'
import {lightShader,dayTint,skyMood} from './light.js'
import {reflectSky} from './sun.js'
// Material pass for the outdoor world and the interiors. Colour comes from the
// biome, fine surface detail comes from painted textures.
import * as T from './three.js'
let palette=null,software=false
const climate=[0,3,1,2,3,0,4,0]
const horizons=[0xa6d1ea,0xf2c698,0x8bd4ed,0x8a71be,0xefbd81,0x7bc3bd,0x9a5551,0xffe4ad].map(c=>new T.Color(c))
const sunlight=[0xffeaba,0xffc078,0xc8ecff,0xc5b3ff,0xffd192,0xffe699,0xff8459,0xffefbc].map(c=>new T.Color(c))
const meadows=[0x6fa04a,0xb98540,0xdfeaf2,0x7a5a9c,0xd9ab62,0x4f8a52,0x6b3a3a,0x8cc7a6].map(c=>new T.Color(c))
export function enableSoftwareArt(){
 software=true
 palette?.forEach((tex,i)=>{if(tex.image)readArt(tex.image,i)})
}
const cache={sky:null,maps:null,revision:0,weather:null}
export function artSamples(){return cache}
function capture(img,w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h)
 return ctx.getImageData(0,0,w,h).data
}
function readArt(img,i){
   if(i===4)cache.sky=new Uint32Array(capture(img,1536,512).buffer)
   else if(i===9)cache.weather=new Uint32Array(capture(img,1024,1024).buffer)
   else {
    const rgba=capture(img,256,256),lut=new Float32Array(65536)
    let average=0
    for(let j=0;j<lut.length;j++){const v=(rgba[j*4]*.28+rgba[j*4+1]*.54+rgba[j*4+2]*.18)/255;lut[j]=v;average+=v}
    average/=lut.length
    for(let j=0;j<lut.length;j++)lut[j]=Math.min(1.48,Math.max(.52,1+(lut[j]-average)*[1.38,1.63,1.48,1.52,1,1.52,1.73,1.01,1.74][i]))
    cache.maps??=[];cache.maps[i]=lut
   }
}
export function preloadWorld(){
 if(palette||typeof Image==='undefined')return palette
 const assets=['meadow','road','stone','wood','sky','leaves','slates','snow','lava','aether']
 palette=assets.map((name,i)=>{
  const tex=new T.Texture()
  tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping
  tex.anisotropy=i===4||i===9?1:2
  const img=new Image()
  img.onload=()=>{
   tex.image=img;tex.needsUpdate=true
   if(software)readArt(img,i)
   cache.revision++
  }
  img.src=name+'.webp'
  return tex
 })
 return palette
}
const groundCode=`
 vec2 coords=paintPos.xz;
 float hazeFade=1.-smoothstep(14.,105.,length(paintPos-cameraPosition));
 vec3 meadow=texture2D(turf,coords*.246).rgb;
 vec3 sandy=texture2D(trail,coords*.205).rgb;
 float m=dot(meadow,vec3(.28,.56,.16));
 float frost=smoothstep(0.,12.,min(-coords.x-176.,5.-coords.y));
 float cinder=smoothstep(0.,10.,min(coords.y+4.,min(coords.x,184.-coords.x)));
 float heat=0.;
 if(frost>.0)m=mix(m,texture2D(snowpack,coords*.138).g-.326,frost);
 if(cinder>.0){
   vec3 cooled=texture2D(obsidian,coords*.153).rgb;
   m=mix(m,cooled.g+.249,cinder);
   heat=max(0.,cooled.r-cooled.g-.13)*cinder;
 }
 float s=dot(sandy,vec3(.28,.56,.16));
 float edge=smoothstep(.10,.92,paintType+(s-m-.205)*.56);
 vec3 textureLight=mix(vec3(1.+(m-.465)*2.60),vec3(1.+(s-.653)*2.55),edge);
 // Painted colour comes through as well as light and dark, so blades, soil and moss each keep a hue.
 vec3 turfHue=meadow/max(.12,m)*vec3(1.02,.735,2.6),soilHue=sandy/max(.12,s)*vec3(.80,.985,1.75);
 textureLight*=mix(mix(vec3(1.),clamp(turfHue,.55,1.6),.42*(1.-frost)*(1.-cinder)),mix(vec3(1.),clamp(soilHue,.6,1.5),.5),edge);
 float grain=texture2D(turf,coords*.032).g;
 float shaft=.86+.18*smoothstep(.28,.64,grain);
 if(worldDetail>.5)shaft*=.93+.115*smoothstep(.13,.64,texture2D(turf,coords*.046+vec2(airTime*.0047,airTime*.0039)).g);
 textureLight=clamp(textureLight,.33,1.97)*shaft;
 diffuseColor.rgb*=mix(vec3(1.),textureLight,hazeFade);
 diffuseColor.rgb+=vec3(.018,.025,.016)*hazeFade*max(0.,1.-m);
 diffuseColor.rgb+=vec3(.94,.14,.013)*heat*(1.-edge)*(.85+.15*sin(airTime*2.+paintPos.z))*hazeFade;
`
const stoneCode=`
 vec3 posArt=paintPos;
 vec3 face=abs(cross(dFdx(posArt),dFdy(posArt)));
 vec2 plane=(face.y>max(face.x,face.z))?posArt.xz:vec2(face.x>face.z?posArt.z:posArt.x,posArt.y);
 float hazeFade=1.-smoothstep(18.,105.,length(posArt-cameraPosition));
 vec3 rock=texture2D(masonry,plane*.246).rgb;
 vec3 grain=texture2D(boards,plane*vec2(.44,.25)).rgb;
 vec3 detail=texture2D(canopy,(plane+posArt.xz*.19)*.311).rgb;
 vec3 shingle=texture2D(shingles,plane*vec2(.29,.39)).rgb;
 float rockL=dot(rock,vec3(.28,.56,.16))-.518;
 float woodL=dot(grain,vec3(.28,.56,.16))-.46;
 float leafL=dot(detail,vec3(.28,.56,.16))-.327;
 float roofL=dot(shingle,vec3(.28,.56,.16))-.323;
 float light=paintType<.125?rockL*1.84:paintType<.375?woodL*2.3:paintType<.625?roofL*2.55:paintType<.875?leafL*2.09:woodL*.48;
 diffuseColor.rgb*=mix(1.,clamp(1.+light,.38,1.65),hazeFade);
 // Bare rock is brushed: broad wet strokes, warm in the light and cool in the shade, cracks, and worn bright tops.
 if(paintType<.125){
  vec3 way=normalize(cross(dFdx(posArt),dFdy(posArt))+vec3(0.,1e-6,0.));float turnOf=fract(dot(floor(way*5.+.5),vec3(.37,.61,.83)));
  float a=texture2D(strokes,plane*.11+turnOf).g,b=texture2D(strokes,plane*vec2(.55,.34)+a*.25).g,rift=texture2D(strokes,plane*.15+b*.07+turnOf).r;
  float tone=.70+.56*smoothstep(.28,.72,a)+.34*(smoothstep(.34,.66,b)-.5)+.26*max(0.,way.y);
  vec3 wet=diffuseColor.rgb*tone*mix(vec3(.98,.98,1.06),vec3(1.34,1.12,.80),smoothstep(.55,1.05,tone));
  wet*=1.-.55*(1.-smoothstep(.0,.06,rift))*smoothstep(.47,.58,a);
  diffuseColor.rgb=mix(diffuseColor.rgb,wet,hazeFade);
 }
`
function woven(source,kind,ready,clock,detail){
 const m=source.clone(), hook=source.onBeforeCompile
 const field=kind==='terrain',tag=field?'road':'surfaceType'
 m.customProgramCacheKey=()=>kind+':painted-v6:'+source.id
 m.onBeforeCompile=function(shader,renderer){
  hook.call(this,shader,renderer)
  // Windows, lanterns and coals share a hot yellow no other surface uses.
  lightShader(shader,kind==='scenery'?'step(.9,paintType)*smoothstep(.72,.95,vColor.r)*smoothstep(.2,.42,vColor.g)*(1.-smoothstep(.12,.34,vColor.b))':'0.')
  const v='varying vec3 paintPos; varying float paintType;\n'
  shader.vertexShader=v+(kind==='arena'?'':'attribute float '+tag+';\n')+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 wPaint=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    wPaint=instanceMatrix*wPaint;
   #endif
   paintPos=(modelMatrix*wPaint).xyz;
   paintType=${kind==='arena'?'0.0':tag};
   #include <project_vertex>`)
  shader.fragmentShader=v+'uniform sampler2D turf,trail,masonry,boards,canopy,shingles,snowpack,obsidian,strokes;uniform float paintReady,airTime,worldDetail;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(paintReady>.5){'+(field?groundCode:stoneCode)+'}\n')
  ;['turf','trail','masonry','boards'].forEach((name,i)=>shader.uniforms[name]={value:palette[i]})
  ;['canopy','shingles','snowpack','obsidian'].forEach((name,i)=>shader.uniforms[name]={value:palette[i+5]})
  shader.uniforms.strokes={value:paintTile()};shader.uniforms.paintReady=ready;shader.uniforms.airTime=clock;shader.uniforms.worldDetail=detail
 }
 return m
}
export function dressScene(scene,field=true){
 if(!preloadWorld())return
 const ready={value:0},skyReady={value:0},clock={value:0},groups=new Map()
 const user=scene.userData,detail={value:1},skyA={value:0},skyB={value:0},mixSky={value:0}
 const sun=scene.children.find(o=>o.isDirectionalLight)
 const mood={skyTint:{value:skyMood.tint.clone()},stars:{value:0},cover:{value:0},aurora:{value:0},meteors:{value:0},fog:{value:0}},haze=new T.Color(),gloom=new T.Color()
 let zone=-1,began=0,hazeTime=-9

 user.paintTick=(time,i=0,quality=1)=>{
  if(!ready.value)ready.value=palette.every(a=>a.image)?1:0
  skyReady.value=palette[4].image&&palette[9].image?1:0;clock.value=time;detail.value=quality
  if(!field)return
  if(zone!==i){
   skyA.value=zone===-1?climate[i]:skyB.value;skyB.value=climate[i];began=time;zone=i
   user.skyBand=skyB.value
  }
  mixSky.value=Math.min(1,(time-began)*.68)
  if(sun)sun.color.lerp(sunlight[i],.057)
  // Mist takes the colour of the sky it hides.
  haze.copy(horizons[i]);const grey=haze.r*.3+haze.g*.5+haze.b*.2
  haze.lerp(gloom.setRGB(grey,grey*1.02,grey*1.06),skyMood.cover*.7);haze.r*=skyMood.tint.x;haze.g*=skyMood.tint.y;haze.b*=skyMood.tint.z
  scene.fog.color.lerp(haze,time-hazeTime>1?1:.054);hazeTime=time
  scene.fog.density=.0074*(1+skyMood.fog*2.1)
  mood.skyTint.value.copy(skyMood.tint);for(const k of ['stars','cover','aurora','meteors','fog'])mood[k].value=skyMood[k]
 }
 user.mirror=(renderer,i)=>reflectSky(renderer,scene,i,horizons[i],sunlight[i],meadows[i])
 user.field=field
 scene.traverse(o=>{
  if(!o.isMesh)return
  if(o.name==='sky'){
   const m=o.material
   m.uniforms.cloudscape={value:palette[4]}
   m.uniforms.seasons={value:palette[9]};m.uniforms.skyA=skyA;m.uniforms.skyB=skyB;m.uniforms.mixSky=mixSky
   for(const k in mood)if(k!=='fog')m.uniforms[k]=mood[k];m.uniforms.skyReady=skyReady;m.uniforms.strokes={value:paintTile()};m.uniforms.mist={value:scene.fog.color};m.uniforms.thick=mood.fog;m.uniforms.paintTime=clock
   m.fragmentShader=`uniform sampler2D cloudscape,seasons,strokes;
   uniform float skyReady,paintTime,skyA,skyB,mixSky,stars,cover,aurora,meteors,thick;uniform vec3 skyTint,mist;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   // Stars sit in the cells of a cube map, so none stretch overhead.
   vec3 heavens(vec3 d,float l){
    vec3 a=abs(d),o=vec3(0.);
    vec2 q=(a.y>a.x&&a.y>a.z?d.xz/a.y:a.x>a.z?d.zy/a.x:d.xy/a.z)*24.,cell=floor(q);
    float pick=hash(cell);
    if(pick>.62){
     vec2 s=q-cell-.2-.6*vec2(hash(cell+7.),hash(cell+13.));
     float glint=.55+.3*sin(paintTime*(1.+pick*3.)+pick*80.);
     o+=mix(vec3(.7,.82,1.),vec3(1.,.86,.7),hash(cell+3.))*glint*exp(-dot(s,s)*(260.-190.*pow(hash(cell+5.),6.)))*(.35+pick);
    }
    // A river of small stars crosses overhead, clotted and dark in places.
    vec3 pole=normalize(vec3(.62,.34,.70));float band=dot(d,pole),along=atan(dot(d,vec3(.75,0.,-.66)),d.y);
    float dust=texture2D(strokes,vec2(along*.33,band*.7)).g,fine=texture2D(strokes,vec2(along*1.3,band*2.6)+dust*.2).g;
    float river=exp(-band*band*26.)*smoothstep(.42,.74,dust*.62+fine*.5)*(1.-.75*exp(-pow((band+(dust-.5)*.5)*16.,2.)));
    o+=river*mix(vec3(.16,.22,.42),vec3(.62,.50,.58),smoothstep(.5,.72,fine))*.36;
    // The moon: a painted disc with seas, a soft limb and a wide ring of light.
    vec3 m=normalize(vec3(-.60,.345,-1.)),east=normalize(cross(vec3(0.,1.,0.),m)),north=cross(m,east);
    vec2 q2=vec2(dot(d,east),dot(d,north))/.075;float r=length(q2);
    if(l>.9&&r<1.06){
     float seas=texture2D(strokes,q2*.11+.3).g*.7+texture2D(strokes,q2*.25+.6).g*.3;
     vec3 face=mix(vec3(.46,.55,.78),vec3(1.05,1.02,.92),smoothstep(.38,.56,seas));
     face*=.72+.34*sqrt(max(0.,1.-r*r))+.12*dot(q2,vec2(-.6,.5));
     o=mix(o,face*.72,1.-smoothstep(.95,1.03,r));
    }
    o+=vec3(.50,.62,.95)*(pow(l,60.)*.10+pow(l,420.)*.18)*smoothstep(.9,1.4,r+.4);
    if(aurora>.01){
     float b=atan(d.x,-d.z),w=b*3.+.6*sin(b*5.+paintTime*.13)+.4*sin(b*11.-paintTime*.21);
     float curtain=smoothstep(.12,.3,d.y)*exp(-max(0.,d.y-.3)*4.2)*pow(.5+.5*sin(w*2.),2.)*(.75+.25*sin(b*46.+paintTime*.7));
     o+=aurora*curtain*mix(vec3(.08,.85,.5),vec3(.42,.2,.85),smoothstep(.25,.65,d.y))*.75;
    }
    if(meteors>.01){
     float n=floor(paintTime/2.7),f=fract(paintTime/2.7)*3.2;
     if(hash(vec2(n,4.))<meteors*.75){
      vec2 p=vec2(atan(d.x,-d.z),d.y)-vec2(hash(vec2(n,1.))*4.-2.,.42+.3*hash(vec2(n,2.)));
      vec2 way=normalize(vec2(hash(vec2(n,3.))-.5,-.42));float along=dot(p,way)-f*.62,side=dot(p,vec2(-way.y,way.x));
      o+=vec3(.8,.9,1.)*exp(-side*side*90000.)*smoothstep(-.24,0.,along)*step(along,0.)*max(0.,1.-f)*1.6;
     }
    }
    return o;
   }
   vec3 landscape(float n,float u,float v){
    if(n<.5)return texture2D(cloudscape,vec2(u,v)).rgb;
    return texture2D(seasons,vec2(u,(4.-n+.019+.962*v)*.25)).rgb;
   }
   `+m.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
    float bearing=atan(d.x,-d.z)*.31830989;
    float elev=clamp(d.y*1.34+.14,0.,1.);
    float U=bearing+.53+paintTime*.00018;
    vec3 air=landscape(skyB,U,elev);
    if(mixSky<1.)air=mix(landscape(skyA,U,elev),air,smoothstep(.0,1.,mixSky));
    float flare=pow(max(0.,dot(d,normalize(vec3(-.71,.27,-1.)))),22.);
    if(skyB<.5)air+=vec3(.27,.144,.059)*flare;
    c=mix(c,pow(air,vec3(2.12)),skyReady*.94*smoothstep(-.11,.055,d.y)*(1.-smoothstep(.54,.68,d.y)));
    c+=(vec3(.68,.45,.21)*pow(l,47.)+vec3(.85,.68,.56)*pow(l,280.))*(1.-.7*stars);
    if(cover>.01&&d.y>-.02){
     // Bad weather brings a painted deck of cloud over the whole sky.
     vec2 q=d.xz/(d.y+.22)*.115+vec2(paintTime*.0021,paintTime*.0013);
     float big=texture2D(strokes,q).g,mid=texture2D(strokes,q*2.6+big*.2+paintTime*.001).g,low=texture2D(strokes,(q+vec2(.02,.013))*1.0).g;
     float body=big*.68+mid*.38,lit=smoothstep(-.10,.13,big-low+(mid-.5)*.35);
     vec3 grey=vec3(dot(c,vec3(.3,.5,.2)));
     vec3 deck=mix(vec3(.20,.24,.33),vec3(.66,.72,.80),lit*.75+.25*smoothstep(.62,.40,body))*(.55+grey*.6);
     float hold=smoothstep(.72-cover*.62,.86-cover*.55,body);
     c=mix(mix(c,grey*vec3(.92,.97,1.05),cover*.8),deck,hold*min(1.,cover*1.3)*smoothstep(-.01,.12,d.y));
    }
    c*=skyTint;
    if(stars>.01){c*=1.-stars*smoothstep(.9966,.9974,l);c+=heavens(d,l)*stars*smoothstep(-.02,.16,d.y);}
    // Haze lies along the horizon, and mist climbs well above it.
    c=mix(c,mist,max(.30*(1.-smoothstep(.0,.15,d.y)),thick*.95*(1.-smoothstep(.04,.62,d.y))));
    gl_FragColor=vec4(c,1.);`)
   m.needsUpdate=true
  }
  // Dungeon stone already carries its own paint and lamplight.
  if(o.material.userData?.finished)return
  let kind=o.userData.surface
  if(!field&&!kind&&(o.isInstancedMesh&&o.material.isMeshLambertMaterial||o.material.vertexColors&&o.material.isMeshBasicMaterial))kind=o.userData.surface='arena'
  if(!kind||o.material.isShaderMaterial)return
  const id=o.material.id+'-'+kind
  if(!groups.has(id))groups.set(id,woven(o.material,kind,ready,clock,detail))
  o.material=groups.get(id)
  o.userData.staticPaint=!!(field&&o.position.lengthSq()===0||!field&&(kind==='arena'||o.userData.fixed))
 })
 if(field){
  const rim=new T.DirectionalLight(0xffcf8b,.72);rim.position.set(3,6,-9);scene.add(rim)
  const fill=new T.DirectionalLight(0x9ee8ff,.48);fill.position.set(2,4,5);scene.add(fill)
 }
}
