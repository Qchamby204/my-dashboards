// Focused cache regression for the new shell assets at both launch paths.
// The previous pack manifest stays intact; this does not download all art.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto'),base=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(base,p));
const sha=require('node:crypto').createHash;
async function check(branded){
 const shared='https://example.org/my-dashboards/wildsong/',root=branded?new URL('../wildfront/',shared).href:shared;
 const disk=new Map(),events={};let online=true;
 const storage={match:async k=>disk.get(k)?.clone(),put:async(k,v)=>disk.set(k,v),keys:async()=>[...disk.keys()].map(url=>({url})),delete:async k=>disk.delete(k)};
 const local=url=>path.join('..',new URL(url,root).pathname.slice('/my-dashboards/'.length));
 const env=vm.createContext({self:{registration:{scope:root},addEventListener:(n,f)=>events[n]=f,clients:{claim:async()=>{}}},fetch:async url=>{if(!online)throw Error('offline');return new Response(read(local(url)))},crypto:webcrypto,Response,URL,Blob,console,caches:{open:async()=>storage,keys:async()=>[],delete:async()=>{}},importScripts:f=>vm.runInContext(read(local(f)).toString(),env)});
 vm.runInContext(read(local('sw.js')).toString(),env);
 function cache(file){let resp;events.fetch({request:{url:new URL(file,root).href,method:'GET'},respondWith:p=>resp=p});assert(resp,file);return resp}
 const html=read(local('index.html')).toString(),paths=[...html.matchAll(/(?:src|href)="([^"]*(?:(?:frontier-life|trail-circuit|route-ready|route-rematch|route-board|trail-run|field-acting)\.(?:js|css)|mobile-shell\.css)\?v=[\w]+)"/g)].map(m=>m[1]);
 assert.equal(paths.length,branded?8:12);const data=vm.runInContext('GAME',env);
 if(branded){assert(paths.some(p=>p.includes('mobile-shell.css')));for(const css of ['frontier-life.css','trail-circuit.css','route-ready.css','route-board.css','trail-run.css'])assert(read('mobile-shell.css').toString().includes('/* '+css+' */\n'+read(css).toString().trimEnd()+'\n'))}
 const cels=Object.keys(data.art).filter(p=>p.startsWith('trail-cels/'));
 assert.equal(Object.keys(data.art).length-cels.length,2726,'retain original art');
 assert.equal(cels.length,68,'new hero and companion poses');
 const packs=new Map();
 async function checkCels(){
  for(const p of cels){
   const [pack,start,n]=data.art[p];
   if(!packs.has(pack))packs.set(pack,read(pack));
   const original=packs.get(pack).subarray(start,start+n);
   assert.equal(original.subarray(8,12).toString(),'WEBP');
   assert.deepEqual(Buffer.from(await (await cache(p)).arrayBuffer()),original);
  }
  assert.equal(packs.size,4)
 }
 await checkCels();
 for(const p of paths){const name=p.replace('../wildsong/','');assert((branded?data.wildfrontFiles:data.files).includes(name));const buf=read(local(p));assert.equal(sha('sha256').update(buf).digest('hex').slice(0,12),p.split('=')[1]);assert.deepEqual(Buffer.from(await (await cache(p)).arrayBuffer()),buf)}
 const art=data.files.filter(p=>/^(?:wayhouses|captains)\/\d\.webp\?v=/.test(p));
 assert.equal(art.length,16,'all captain portraits and rooms in offline catalog');
 for(const p of art){
  const original=read('../wildsong/'+p.split('?')[0]);
  assert.equal(sha('sha256').update(original).digest('hex').slice(0,12),p.split('=')[1]);
  assert.equal(original.subarray(8,12).toString(),'WEBP');
  assert.deepEqual(Buffer.from(await (await cache(p)).arrayBuffer()),original);
 }

 online=false;
 await checkCels();
 for(const p of art)assert.deepEqual(Buffer.from(await (await cache(p)).arrayBuffer()),read('../wildsong/'+p.split('?')[0]));
 for(const p of paths)assert.deepEqual(Buffer.from(await (await cache(p)).arrayBuffer()),read(local(p)));
 console.log(branded?'Wildfront':'Legacy game','new shell, 68 movement poses, rooms and captain illustrations load and remain available offline');
}
(async()=>{await check(false);await check(true)})().catch(e=>{console.error(e);process.exitCode=1});
