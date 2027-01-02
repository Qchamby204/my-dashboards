// Makes a packed model about half as heavy to download. Run once per file, after pack.mjs (and slim.cjs).
//   npm i --prefix /tmp/pack meshoptimizer sharp
//   PACK=/tmp/pack node tools/shrink.mjs models/name.glb ...
// Pictures: a second, closer WebP pass (colour 76: at 70 grey metal picks up tints), and weapons are painted at 768 instead of 1024.
// What a hero wears keeps its colours exactly as painted: that is what people look at up close.
// Shapes: places are kept in 12 bits (half a millimetre on a hero), which sculpt.js widens again as it loads (see
// prepare() there), and the pull of each bone in 5, which the parser evens out by itself.
// A file that has been through it says so in asset.extras.shrunk and is left alone, so no picture is pressed twice.
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const need=createRequire(pathToFileURL((process.env.PACK||'/tmp/pack')+'/package.json')),{MeshoptDecoder:D,MeshoptEncoder:E}=await import(pathToFileURL(need.resolve('meshoptimizer'))),sharp=need('sharp')
await D.ready;await E.ready
const wide={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},many={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},kind={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}
const drop=4
export async function shrink(file,{name=''}={}){
 const n=file.readUInt32LE(12),j=JSON.parse(file.subarray(20,20+n)),bin=file.subarray(28+n);if(j.asset.extras?.shrunk)return null
 const raw=v=>bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),open=j.bufferViews.map(v=>{const x=v.extensions?.EXT_meshopt_compression;if(!x)return null;const o=new Uint8Array(x.count*x.byteStride);D.decodeGltfBuffer(o,x.count,x.byteStride,raw(x),x.mode,x.filter||'NONE');return {o,step:x.byteStride}})
 // Every number a shape is made of, one flat list for each accessor.
 const lists=new Map(),read=i=>{if(lists.has(i))return lists.get(i);const A=j.accessors[i],V=open[A.bufferView];if(!V)return null;const w=wide[A.componentType],c=many[A.type],out=new kind[A.componentType](A.count*c),view=new kind[A.componentType](V.o.buffer);for(let k=0;k<A.count;k++)for(let q=0;q<c;q++)out[k*c+q]=view[((A.byteOffset||0)+k*V.step)/w+q];lists.set(i,out);return out}
 const extras={shrunk:1}
 // Places in 12 bits. What a file says about its own size stays as it was.
 const places=new Set(j.meshes.flatMap(m=>m.primitives.map(p=>p.attributes.POSITION)))
 if([...places].every(i=>j.accessors[i].componentType===5122&&read(i))){for(const i of places){const l=read(i);for(let k=0;k<l.length;k++)l[k]=Math.round(l[k]/(1<<drop))}extras.drop=drop}
 for(const i of new Set(j.meshes.flatMap(m=>m.primitives.map(p=>p.attributes.WEIGHTS_0)))){const A=j.accessors[i],l=i!==undefined&&A.componentType===5121&&A.normalized&&read(i);if(l)for(let k=0;k<l.length;k+=4){const top=Math.max(l[k],l[k+1],l[k+2],l[k+3]);for(let q=0;q<4;q++)l[k+q]=l[k+q]===top?Math.max(1,l[k+q]>>3):Math.round(l[k+q]/8)}}
 // Repeating pictures on kit parts are placed with long fractions. A quarter of a dot is close enough, and packs far better.
 for(const i of new Set(j.meshes.flatMap(m=>m.primitives.map(p=>p.attributes.TEXCOORD_0))))if(i!==undefined&&j.accessors[i].componentType===5126){const l=read(i);if(l)for(let k=0;k<l.length;k++)l[k]=Math.round(l[k]*4096)/4096}
 // What is still in use is written again, each list in its own place.
 const used=new Set();for(const m of j.meshes)for(const p of m.primitives){for(const i of Object.values(p.attributes))used.add(i);if(p.indices!==undefined)used.add(p.indices);for(const t of p.targets||[])for(const i of Object.values(t))used.add(i)}
 const skins=new Set();for(const o of j.nodes)if(o.skin!==undefined)skins.add(o.skin);const skinTo=new Map([...skins].map((s,k)=>[s,k]));if(j.skins){j.skins=[...skins].map(s=>j.skins[s]);for(const o of j.nodes)if(o.skin!==undefined)o.skin=skinTo.get(o.skin);for(const s of j.skins)if(s.inverseBindMatrices!==undefined)used.add(s.inverseBindMatrices)}
 for(const a of j.animations||[])for(const s of a.samplers){used.add(s.input);used.add(s.output)}
 const keep=j.accessors.map((_,i)=>i).filter(i=>used.has(i)),moved=new Map(keep.map((o,k)=>[o,k])),shapes=new Set(j.meshes.flatMap(m=>m.primitives.flatMap(p=>[...Object.values(p.attributes),p.indices])))
 const views=[],parts=[];let at=0,loose=0;const put=b=>{const o=at;parts.push(Buffer.from(b));at+=b.length;const pad=(4-at%4)%4;if(pad){parts.push(Buffer.alloc(pad));at+=pad}return o},copied=new Map()
 const copy=v=>{if(copied.has(v))return copied.get(v);const V=j.bufferViews[v],x=V.extensions?.EXT_meshopt_compression,o=put(raw(x||V)),w=x?{...V,extensions:{EXT_meshopt_compression:{...x,byteOffset:o}}}:{...V,byteOffset:o};if(x){w.byteOffset=loose;loose+=w.byteLength+(4-w.byteLength%4)%4}views.push(w);copied.set(v,views.length-1);return views.length-1}
 const accessors=keep.map(i=>{const A={...j.accessors[i]};if(A.bufferView===undefined)return A;const l=shapes.has(i)&&lists.get(i)||shapes.has(i)&&read(i);if(!l){A.bufferView=copy(A.bufferView);return A}
  const c=many[A.type],w=l.BYTES_PER_ELEMENT,index=A.type==='SCALAR',step=index?w:Math.ceil(c*w/4)*4,o=new l.constructor(A.count*step/w);for(let k=0;k<A.count;k++)for(let q=0;q<c;q++)o[k*step/w+q]=l[k*c+q]
  const mode=index?(A.count%3?'INDICES':'TRIANGLES'):'ATTRIBUTES',b=E.encodeGltfBuffer(new Uint8Array(o.buffer),A.count,step,mode,0)
  views.push({buffer:1,byteOffset:loose,byteLength:A.count*step,target:index?34963:34962,...(index?{}:{byteStride:step}),extensions:{EXT_meshopt_compression:{buffer:0,byteOffset:put(b),byteLength:b.length,mode,...{byteStride:step,count:A.count}}}});loose+=A.count*step+(4-A.count*step%4)%4
  A.bufferView=views.length-1;delete A.byteOffset;return A})
 j.accessors=accessors;for(const m of j.meshes)for(const p of m.primitives){for(const k in p.attributes)p.attributes[k]=moved.get(p.attributes[k]);if(p.indices!==undefined)p.indices=moved.get(p.indices);for(const t of p.targets||[])for(const k in t)t[k]=moved.get(t[k])}
 for(const s of j.skins||[])if(s.inverseBindMatrices!==undefined)s.inverseBindMatrices=moved.get(s.inverseBindMatrices)
 for(const a of j.animations||[])for(const s of a.samplers){s.input=moved.get(s.input);s.output=moved.get(s.output)}
 const coat=new Set(j.materials?.map(m=>m.pbrMetallicRoughness?.baseColorTexture?.index).filter(i=>i!==undefined).map(i=>j.textures[i].extensions?.EXT_texture_webp?.source??j.textures[i].source)),arm=/^arms-/.test(name),worn=/^(set|recruit|head|leather|hood|robe|warrior|mage|m|folk-hats)\b/.test(name)
 for(const [i,o] of (j.images||[]).entries()){const d=raw(j.bufferViews[o.bufferView]);if(worn&&coat.has(i)){views.push({buffer:0,byteOffset:put(d),byteLength:d.length});o.bufferView=views.length-1;continue}
  const meta=await sharp(d).metadata();let p=sharp(d),q=coat.has(i)?76:70
  if(arm&&coat.has(i)&&meta.width>768){p=p.resize(768,Math.round(768*meta.height/meta.width),{kernel:'lanczos3'});q=78}
  const e=await p.webp({quality:q,alphaQuality:90,effort:6,smartSubsample:coat.has(i)}).toBuffer(),b=e.length<d.length*.92?e:d
  views.push({buffer:0,byteOffset:put(b),byteLength:b.length});o.bufferView=views.length-1}
 j.bufferViews=views;j.buffers=[{byteLength:at},{byteLength:loose,extensions:{EXT_meshopt_compression:{fallback:true}}}];j.asset.extras={...j.asset.extras,...extras}
 let t=Buffer.from(JSON.stringify(j));t=Buffer.concat([t,Buffer.alloc((4-t.length%4)%4,32)]);const H=Buffer.alloc(20),K=Buffer.alloc(8);H.write('glTF');H.writeUInt32LE(2,4);H.writeUInt32LE(28+t.length+at,8);H.writeUInt32LE(t.length,12);H.write('JSON',16);K.writeUInt32LE(at,0);K.write('BIN\0',4)
 return {file:Buffer.concat([H,t,K,...parts])}
}
for(const f of process.argv.slice(2)){const b=fs.readFileSync(f),r=await shrink(b,{name:f.split('/').pop()});if(!r){console.log(f,'already done');continue}fs.writeFileSync(f,r.file);console.log(f,b.length>>10,'to',r.file.length>>10,'KB')}
