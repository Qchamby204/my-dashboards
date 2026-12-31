// Drops the shine picture and halves the glow picture of packed models.
// PACK=/tmp/pack node tools/slim.cjs models/name.glb   Run once, after pack.mjs, on scenery that needs no metal.
const fs=require('fs'),sharp=require((process.env.PACK||'/tmp/pack')+'/node_modules/sharp');(async()=>{
for(const f of process.argv.slice(2)){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.slice(20,20+n)),bin=b.subarray(28+n)
const gone=new Set(),swap=new Map()
for(const m of j.materials){const q=m.pbrMetallicRoughness?.metallicRoughnessTexture;if(q){gone.add(j.textures[q.index].source??j.textures[q.index].extensions.EXT_texture_webp.source);delete m.pbrMetallicRoughness.metallicRoughnessTexture;m.pbrMetallicRoughness.metallicFactor=0;m.pbrMetallicRoughness.roughnessFactor=.85}
 const e=m.emissiveTexture;if(e){const s=j.textures[e.index].source??j.textures[e.index].extensions.EXT_texture_webp.source,v=j.bufferViews[j.images[s].bufferView],d=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);swap.set(j.images[s].bufferView,await sharp(d).resize(f.includes('landmark')||f.includes('smithy')?512:256).webp({quality:84}).toBuffer())}}
const src=t=>t.source??t.extensions.EXT_texture_webp.source,used=j.textures.map((t,i)=>gone.has(src(t))?-1:i),keepT=used.filter(i=>i>=0),mapT=new Map(keepT.map((o,k)=>[o,k]));
const fix=o=>{if(o&&typeof o==='object')for(const k in o){if(/Texture$/.test(k)&&o[k].index!=null)o[k].index=mapT.get(o[k].index);else fix(o[k])}};fix(j.materials)
const keepI=j.images.map((_,i)=>i).filter(i=>!gone.has(i)),mapI=new Map(keepI.map((o,k)=>[o,k])),dead=new Set([...gone].map(i=>j.images[i].bufferView))
j.textures=keepT.map(i=>{const t=j.textures[i];if(t.source!=null)t.source=mapI.get(t.source);const w=t.extensions?.EXT_texture_webp;if(w)w.source=mapI.get(w.source);return t})
j.images=keepI.map(i=>j.images[i])
const parts=[];let at=0;const views=[],mapV=new Map();j.bufferViews.forEach((v,i)=>{if(dead.has(i))return;const x=v.extensions?.EXT_meshopt_compression,h=x||v,d=swap.get(i)||bin.subarray(h.byteOffset||0,(h.byteOffset||0)+h.byteLength);if(!x&&v.buffer!==0)throw 'buffer';h.byteOffset=at;h.byteLength=d.length;parts.push(d,Buffer.alloc((4-d.length%4)%4));at+=d.length+(4-d.length%4)%4;mapV.set(i,views.length);views.push(v)})
j.bufferViews=views;for(const a of j.accessors)if(a.bufferView!=null)a.bufferView=mapV.get(a.bufferView);for(const i of j.images)i.bufferView=mapV.get(i.bufferView);j.buffers[0].byteLength=at
let t=Buffer.from(JSON.stringify(j));t=Buffer.concat([t,Buffer.alloc((4-t.length%4)%4,32)]);const H=Buffer.alloc(20),K=Buffer.alloc(8);H.write('glTF');H.writeUInt32LE(2,4);H.writeUInt32LE(28+t.length+at,8);H.writeUInt32LE(t.length,12);H.write('JSON',16);K.writeUInt32LE(at);K.write('BIN\0',4)
fs.writeFileSync(f,Buffer.concat([H,t,K,...parts]));console.log(f,b.length>>10,(28+t.length+at)>>10)}})()
