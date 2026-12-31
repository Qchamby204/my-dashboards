// node trim.mjs IN OUT TRIS : loosen the full shape before lods.py paints its lighter copies
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url'
const need=createRequire(pathToFileURL((process.env.PACK||'/tmp/pack25')+'/package.json')),b=async n=>import(pathToFileURL(need.resolve(n)))
const {NodeIO}=await b('@gltf-transform/core'),{ALL_EXTENSIONS}=await b('@gltf-transform/extensions'),F=await b('@gltf-transform/functions'),{MeshoptSimplifier:S}=await b('meshoptimizer')
await S.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d=await io.read(process.argv[2]),n=()=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((a,p)=>a+p.getIndices().getCount()/3,0),lim=+process.argv[4]
await d.transform(F.weld());for(const error of [.004,.012,.03,.08]){if(n()<=lim*1.03)break;await d.transform(F.simplify({simplifier:S,ratio:lim/n(),error,lockBorder:false}))}
await io.write(process.argv[3],d);console.log(process.argv[3],n())
