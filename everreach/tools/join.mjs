// Joins chosen parts of a downloaded art kit into one library file with shared, trimmed textures.
//   PACK=/tmp/pack node tools/join.mjs tools/kits/town.json /tmp/town.glb   then tools/pack.mjs --lods 0 --tris 9999999
// The kits in tools/kits name the folders the art was unpacked to and the parts taken from them.
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import fs from 'node:fs'
const need=createRequire(pathToFileURL((process.env.PACK||'.')+'/package.json')),bring=n=>import(pathToFileURL(need.resolve(n)))
const {NodeIO,Document}=await bring('@gltf-transform/core'),{ALL_EXTENSIONS}=await bring('@gltf-transform/extensions'),F=await bring('@gltf-transform/functions'),{MeshoptSimplifier,MeshoptEncoder}=await bring('meshoptimizer'),sharp=(await bring('sharp')).default
await MeshoptSimplifier.ready
const cfg=JSON.parse(fs.readFileSync(process.argv[2])),io=new NodeIO().registerExtensions(ALL_EXTENSIONS)
const out=new Document(),scene=out.createScene('kit');out.createBuffer()
const mats=new Map(),tris=p=>(p.getIndices()?.getCount()??p.getAttribute('POSITION').getCount())/3
const size=cfg.size||{},textures=new Map()
async function texture(name,img,mime,fix){
  const id=name+(fix?.id||'');if(textures.has(id))return textures.get(id)
  let s=sharp(Buffer.from(img));const px=size[name]??cfg.px??1024;s=s.resize(px,px,{fit:'inside',withoutEnlargement:true})
  if(fix?.hue!==undefined||fix?.sat||fix?.bright)s=s.modulate({hue:fix.hue||0,saturation:fix.sat||1,brightness:fix.bright||1})
  const t=out.createTexture(id).setImage(new Uint8Array(await s.webp({quality:cfg.quality||82,alphaQuality:80}).toBuffer())).setMimeType('image/webp')
  textures.set(id,t);return t
}
out.createExtension((await bring('@gltf-transform/extensions')).EXTTextureWebP).setRequired(true)
async function material(m,fix){
  const name=m.getName().replace(/^MI_/,'')+(fix?.id||'');if(mats.has(name))return mats.get(name)
  const n=out.createMaterial(name).setRoughnessFactor(.92).setMetallicFactor(0).setBaseColorFactor(m.getBaseColorFactor()).setDoubleSided(m.getDoubleSided())
  mats.set(name,n)
  const over=cfg.material?.[name]||{}
  const b=m.getBaseColorTexture();if(over.image)n.setBaseColorTexture(await texture(over.image.split('/').pop().replace(/\..*/,''),fs.readFileSync(over.image),'image/png',over.fix));else if(b&&!over.flat)n.setBaseColorTexture(await texture(b.getName()||b.getURI().split('/').pop().replace(/\..*/,''),b.getImage(),b.getMimeType(),fix))
  const r=m.getNormalTexture();if(r&&cfg.normals?.includes(name))n.setNormalTexture(await texture(r.getName()||r.getURI(),r.getImage(),r.getMimeType()))
  if(m.getAlphaMode()!=='OPAQUE')n.setAlphaMode('MASK').setAlphaCutoff(.45)
  if(over.color)n.setBaseColorFactor(over.color);if(over.glow)n.setEmissiveFactor(over.glow);if(over.sides)n.setDoubleSided(true)
  return n
}
// Bark: weld across hard edges, thin it out, then work out smooth normals again.
function bark(q,want,error){
  q.setAttribute('NORMAL',null);F.weldPrimitive(q);F.simplifyPrimitive(q,{simplifier:MeshoptSimplifier,ratio:Math.min(1,want/tris(q)),error})
  F.compactPrimitive?.(q)
  const P=q.getAttribute('POSITION').getArray(),I=q.getIndices().getArray(),sum=new Map(),key=i=>[0,1,2].map(j=>Math.round(P[i*3+j]*400)).join()
  for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i],I[i+1],I[i+2]].map(k=>[P[k*3],P[k*3+1],P[k*3+2]]),u=b.map((v,j)=>v-a[j]),w=c.map((v,j)=>v-a[j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(let j=0;j<3;j++){const k=key(I[i+j]);if(!sum.has(k))sum.set(k,[0,0,0]);const t=sum.get(k);for(let m=0;m<3;m++)t[m]+=n[m]}}
  const N=new Float32Array(P.length);for(let i=0;i<P.length/3;i++){const n=sum.get(key(i))||[0,1,0],l=Math.hypot(...n)||1;for(let j=0;j<3;j++)N[i*3+j]=n[j]/l}
  q.setAttribute('NORMAL',out.createAccessor().setType('VEC3').setArray(N).setBuffer(out.getRoot().listBuffers()[0]))
}
let sum=0
for(const [dir,names] of cfg.from)for(const entry of names){
  const [name,limit]=Array.isArray(entry)?entry:[entry],d=await io.read(`${dir}/${name}.gltf`)
  await d.transform(F.weld())
  const before=d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+tris(p),0)
  if(limit&&before>limit)await d.transform(F.simplify({simplifier:MeshoptSimplifier,ratio:limit/before,error:cfg.error||.02}))
  for(const n of d.getRoot().listNodes()){const m=n.getMesh();if(m)F.transformMesh(m,n.getWorldMatrix())}
  const mesh=out.createMesh(name);let now=0;const seen=new Set()
  for(const m of d.getRoot().listNodes().map(n=>n.getMesh()).filter(Boolean)){if(seen.has(m))continue;seen.add(m);for(const p of m.listPrimitives()){
    const q=out.createPrimitive(),copy=a=>out.createAccessor().setType(a.getType()).setArray(a.getArray().slice()).setNormalized(a.getNormalized()).setBuffer(out.getRoot().listBuffers()[0])
    for(const s of ['POSITION','NORMAL','TEXCOORD_0',...(cfg.colours===false?[]:['COLOR_0'])]){const a=p.getAttribute(s);if(a)q.setAttribute(s,copy(a))}
    q.setIndices(copy(p.getIndices()));q.setMaterial(await material(p.getMaterial()));if(cfg.trunk&&/Bark/.test(q.getMaterial().getName())&&tris(q)>cfg.trunk)bark(q,cfg.trunk,.05);mesh.addPrimitive(q);now+=tris(q)
  }}
  // A lighter copy for the distance: fewer, larger leaf cards and a simpler trunk.
  const far=cfg.far?.[name];if(far){
    const twin=out.createMesh(name+'_far');let left=0
    for(const p of mesh.listPrimitives()){
      const q=out.createPrimitive().setMaterial(p.getMaterial()),pos=p.getAttribute('POSITION').getArray(),idx=p.getIndices().getArray(),mask=p.getMaterial().getAlphaMode()==='MASK'&&/Lea[fv]|Flower/.test(p.getMaterial().getName())
      const box=x=>out.createAccessor().setType(x.getType()).setArray(x.getArray().slice()).setNormalized(x.getNormalized()).setBuffer(out.getRoot().listBuffers()[0])
      for(const s of p.listSemantics())q.setAttribute(s,box(p.getAttribute(s)));q.setIndices(box(p.getIndices()))
      if(mask){
        const up=new Map(),root=k=>{while(up.has(k))k=up.get(k);return k},key=i=>[0,1,2].map(j=>Math.round(pos[i*3+j]*500)).join()
        for(let i=0;i<idx.length;i+=3){const a=root(key(idx[i]));for(const j of [1,2]){const b=root(key(idx[i+j]));if(a!==b)up.set(b,a)}}
        const cards=new Map();for(let i=0;i<idx.length;i+=3){const k=root(key(idx[i]));if(!cards.has(k))cards.set(k,[]);cards.get(k).push(idx[i],idx[i+1],idx[i+2])}
        const arr=q.getAttribute('POSITION').getArray(),keep=[],grow=/Flower/.test(p.getMaterial().getName())?1.25:Math.min(1.9,Math.sqrt(1/far)*.92);let n=0
        for(const c of cards.values()){if((n+=far)<1)continue;n-=1;const v=[...new Set(c)],m=[0,0,0];for(const i of v)for(let j=0;j<3;j++)m[j]+=pos[i*3+j]/v.length
          for(const i of v)for(let j=0;j<3;j++)arr[i*3+j]=m[j]+(pos[i*3+j]-m[j])*grow
          keep.push(...c)}
        q.getAttribute('POSITION').setArray(arr);q.getIndices().setArray(pos.length/3>65535?new Uint32Array(keep):new Uint16Array(keep))
        if(process.env.V)console.log(name,cards.size,'cards')
      }else if(/Bark/.test(p.getMaterial().getName()))bark(q,cfg.trunkFar||160,.3)
      twin.addPrimitive(q);left+=tris(q)
    }
    scene.addChild(out.createNode(name+'_far').setMesh(twin));if(process.env.V)console.log(name,Math.round(now),'far',Math.round(left))
  }
  sum+=now;scene.addChild(out.createNode(name).setMesh(mesh))
  if(process.env.V&&before!==now)console.log(name,Math.round(before),'->',Math.round(now))
}
// Recoloured copies of a texture, carried by one hidden triangle.
if(cfg.variants){
  const mesh=out.createMesh('palette'),io2=out.getRoot().listBuffers()[0]
  for(const [base,fix] of cfg.variants){
    const src=cfg.source[base],img=fs.readFileSync(src),m={getName:()=>base,getBaseColorFactor:()=>[1,1,1,1],getDoubleSided:()=>false,getAlphaMode:()=>'OPAQUE',getNormalTexture:()=>null,getBaseColorTexture:()=>({getName:()=>'V_'+base,getImage:()=>img,getMimeType:()=>'image/png'})}
    const a=(t,v)=>out.createAccessor().setType(t).setArray(new Float32Array(v)).setBuffer(io2)
    mesh.addPrimitive(out.createPrimitive().setAttribute('POSITION',a('VEC3',[0,0,0,.01,0,0,0,.01,0])).setAttribute('NORMAL',a('VEC3',[0,0,1,0,0,1,0,0,1])).setAttribute('TEXCOORD_0',a('VEC2',[0,0,1,0,0,1])).setIndices(out.createAccessor().setType('SCALAR').setArray(new Uint16Array([0,1,2])).setBuffer(io2)).setMaterial(await material(m,fix)))
  }
  scene.addChild(out.createNode('palette').setMesh(mesh))
}
await io.write(process.argv[3],out);console.log(process.argv[3],(fs.statSync(process.argv[3]).size/1024|0)+' KB',Math.round(sum)+' tris',[...textures].map(([k,t])=>k+' '+(t.getImage().length/1024|0)+'K').join(', '),'| materials',[...mats.keys()].join(' '))
