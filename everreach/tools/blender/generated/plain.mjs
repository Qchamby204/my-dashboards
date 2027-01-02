import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url'
const need=createRequire(pathToFileURL('/tmp/pack25/package.json')),b=async n=>import(pathToFileURL(need.resolve(n)))
const {NodeIO}=await b('@gltf-transform/core'),{ALL_EXTENSIONS}=await b('@gltf-transform/extensions'),F=await b('@gltf-transform/functions'),{MeshoptDecoder:D}=await b('meshoptimizer'),sharp=(await b('sharp')).default
await D.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':D}),d=await io.read(process.argv[2])
await d.transform(F.dequantize(),F.textureCompress({encoder:sharp,targetFormat:'png'}))
for(const e of d.getRoot().listExtensionsUsed())if(/meshopt|quantiz|webp/i.test(e.extensionName))e.dispose()
await io.write(process.argv[3],d)
