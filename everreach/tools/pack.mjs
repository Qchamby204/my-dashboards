// Turns a sculpted model into the small file the game loads.
//   npm i --prefix /tmp/pack @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer@0.22 sharp
//   NODE_PATH is ignored by modules, so: PACK=/tmp/pack node tools/pack.mjs in.glb models/name.glb [--tris 14000] [--size 1024] [--lods .45,.16] [--loose .06]
// Armour: rig it to the hero's skeleton with the same bone names and pack each slot as its own file. Clips can live in one shared file.
// It welds and trims the shape, adds lighter copies (Body_lod1, Body_lod2) that
// share one skeleton and one texture, turns pictures into WebP and compresses the rest.
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {statSync} from 'node:fs'
const need=createRequire(pathToFileURL((process.env.PACK||'.')+'/package.json')),bring=async n=>import(pathToFileURL(need.resolve(n)))
const {NodeIO}=await bring('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression,EXTTextureWebP}=await bring('@gltf-transform/extensions')
const F=await bring('@gltf-transform/functions'),{MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier}=await bring('meshoptimizer'),sharp=(await bring('sharp')).default
const [input,output]=process.argv.slice(2),opt=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]}
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready])
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder})
const doc=await io.read(input),root=doc.getRoot()
const count=p=>(p.getIndices()?.getCount()??p.getAttribute('POSITION').getCount())/3,total=()=>root.listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+count(p),0)
const before=total(),limit=+opt('tris',14000)
await doc.transform(F.dedup(),F.weld(),F.resample())
// Generated models arrive with hundreds of thousands of triangles. Loosen a step at a time until it fits.
for(const error of [.004,.012,.03,.08,.2]){const now=total();if(now<=limit*1.05)break;await doc.transform(F.simplify({simplifier:MeshoptSimplifier,ratio:limit/now,error,lockBorder:false}))}
if(total()>limit*1.4)console.warn('Still '+Math.round(total())+' triangles. The shape has too many loose shells or texture seams to trim further: remesh it first.')
// With --loose the farthest copy may also trim across the edges of the painted picture.
// It needs meshoptimizer 0.25 or newer, and suits people in a crowd.
const torn={...MeshoptSimplifier,simplify:(i,p,s,n,e,f=[])=>MeshoptSimplifier.simplify(i,p,s,n,e,[...f,'Permissive'])}
// A triangle that now spans two islands of the picture would smear it. It takes one colour instead.
function mend(from,to){
 const key=(P,U,i)=>[...P.getElement(i,[]),...U.getElement(i,[])].join(),P=from.getAttribute('POSITION'),U=from.getAttribute('TEXCOORD_0'),ix=from.getIndices().getArray(),up=Array.from({length:P.getCount()},(_,i)=>i)
 const root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i}
 for(let i=0;i<ix.length;i+=3){up[root(ix[i])]=root(ix[i+1]);up[root(ix[i+1])]=root(ix[i+2])}
 const island=new Map();for(let i=0;i<up.length;i++)island.set(key(P,U,i),root(i))
 const p=to.getAttribute('POSITION'),u=to.getAttribute('TEXCOORD_0'),n=p.getCount(),own=Array.from({length:n},(_,i)=>island.get(key(p,u,i))),tri=[...to.getIndices().getArray()],extra=[]
 for(let i=0;i<tri.length;i+=3){
  const [a,b,c]=tri.slice(i,i+3);if(own[a]===own[b]&&own[b]===own[c])continue
  const colour=own[b]===own[c]?b:a
  for(let j=0;j<3;j++){extra.push([tri[i+j],colour]);tri[i+j]=n+extra.length-1}
 }
 for(const name of to.listSemantics()){
  const A=to.getAttribute(name),w=A.getElementSize(),old=A.getArray(),out=new old.constructor((n+extra.length)*w);out.set(old.subarray(0,n*w))
  extra.forEach(([v,c],i)=>{const s=(name==='TEXCOORD_0'?c:v)*w;for(let j=0;j<w;j++)out[(n+i)*w+j]=old[s+j]})
  to.setAttribute(name,A.clone().setArray(out))
 }
 to.setIndices(to.getIndices().clone().setArray(new Uint32Array(tri)));console.log('mended',extra.length/3,'of',tri.length/3)
}
// The camera never sees the lighter copies up close, so they may lose more.
for(const node of root.listNodes()){
 const mesh=node.getMesh();if(!mesh||/_lod\d$/.test(node.getName()))continue
 const name=node.getName()||mesh.getName()||'Body';node.setName(name)
 let k=0
 for(const ratio of opt('lods','.45,.16').split(',').map(Number).filter(Boolean)){
  k++
  const twin=doc.createMesh(name+'_lod'+k),n=doc.createNode(name+'_lod'+k).setMesh(twin).setSkin(node.getSkin()).setMatrix(node.getMatrix())
  for(const p of mesh.listPrimitives()){const q=p.clone();twin.addPrimitive(q);F.simplifyPrimitive(q,{simplifier:(k>1||opt('tear',0))&&opt('loose',0)?torn:MeshoptSimplifier,ratio,error:k===1?.02:+opt('loose',.06),lockBorder:false});if((k>1||opt('tear',0))&&opt('loose',0))mend(p,q)}
  ;(node.getParentNode()||root.listScenes()[0]).addChild(n)
 }
}
// Colour keeps the full size. Bumps and shine read as well at half of it. --shine full suits dyed cloth, whose colours are marked there.
const full=+opt('size',1024),half=full/2
await doc.transform(F.textureCompress({encoder:sharp,targetFormat:'webp',slots:opt('shine','half')==='full'?/^(baseColor|emissive|diffuse|metallicRoughness)/:/^(baseColor|emissive|diffuse)/,resize:[full,full],quality:+opt('paint',84)}),F.textureCompress({encoder:sharp,targetFormat:'webp',slots:opt('shine','half')==='full'?/^(?!baseColor|emissive|diffuse|metallicRoughness)/:/^(?!baseColor|emissive|diffuse)/,resize:[half,half],quality:+opt('bump',88)}),F.prune({keepLeaves:true,keepAttributes:false}),F.reorder({encoder:MeshoptEncoder}),F.quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12,quantizeWeight:8}))
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE})
await io.write(output,doc)
console.log(output,(statSync(output).size/1024).toFixed(0)+' KB',Math.round(before)+' triangles in, '+root.listMeshes().map(m=>m.getName()+' '+Math.round(m.listPrimitives().reduce((n,p)=>n+count(p),0))).join(', '),'clips: '+(root.listAnimations().map(a=>a.getName()).join(', ')||'none'))
