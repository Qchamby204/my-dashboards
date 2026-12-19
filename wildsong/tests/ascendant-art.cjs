// Verify the redesigned final forms use their own real wind-up cels and
// four-plate transparent atlases. Reduced motion uses the neutral portrait.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p));
const {art,packs}=vm.runInNewContext(read('catalog.js')+'\nGAME');
const context=vm.createContext({console,performance,document:{getElementById:()=>({getContext:()=>({})}),createElement:()=>({getContext:()=>({})})}});
for(const [,src] of String(read('index.html')).matchAll(/<script src="([^"?]+)/g))vm.runInContext(String(read(src)),context,{filename:src});
const ids=vm.runInContext('Array.from(ascendantArt)',context),distinct=new Set(),loaded=new Map();
assert.equal(ids.length,36);
for(const id of ids){
 const paths=vm.runInContext('wildRush.paths('+id+')',context);
 assert.equal(paths[1],'roster/'+id+'-coil.webp');
 assert.equal(paths[3],'roster/'+id+'-attack.webp');
 assert.equal(vm.runInContext('ancestry('+id+').length===3 && ancestry('+id+').at(-1)==='+id,context),true);
 for(const asset of [...paths.filter(Boolean),'cards/'+id+'.webp','presence/'+id+'.webp']){
  assert(art[asset],asset);const [file,start,size]=art[asset];
  assert(file.includes('ascendant-'),asset+' should use new art');
  if(!loaded.has(file)){
   const b=read(file);assert.equal(b.length,packs[file][0]);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),packs[file][1]);loaded.set(file,b);
  }
  const bytes=loaded.get(file).subarray(start,start+size);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X');assert(bytes[20]&16);
  const hash=crypto.createHash('sha256').update(bytes).digest('hex');assert(!distinct.has(hash),asset);distinct.add(hash);
  if(asset.startsWith('presence/'))assert.equal(bytes.readUIntLE(24,3),bytes.readUIntLE(27,3));
 }
 assert.match(vm.runInContext('battlePresence.cels('+id+',false)',context),/--idle-sequence:ascRest/);
 assert.equal(vm.runInContext('motionLow=true; battlePresence.cels('+id+',false)',context),'');
 vm.runInContext('motionLow=false',context);
}
assert.equal(distinct.size,180);
console.log('36 final evolutions: 180 unique transparent assets, dedicated wind-ups and strike poses, real archive bytes and reduced-motion compatibility passed.');
