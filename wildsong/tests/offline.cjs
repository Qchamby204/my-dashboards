// Exercise the real service worker with a disposable cache, then disconnect it.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const {webcrypto} = require('node:crypto');
const base = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(base, f));
const branded = process.argv.includes('--wildfront');
const shared = 'https://example.org/my-dashboards/wildsong/';
const root = branded ? new URL('../wildfront/',shared).href : shared;
function local(url){
  const u = new URL(url,root);
  assert.ok(u.href.startsWith(root) || u.href.startsWith(shared),u.href);
  return path.join('..',u.pathname.slice('/my-dashboards/'.length));
}
let online = true;
const saved = new Map(), events = {};
const storage = {
  match: async k => saved.get(k)?.clone(),
  keys: async () => [...saved.keys()].map(url => ({url})),
  put: async (k,v) => saved.set(k,v),
  delete: async k => saved.delete(k)
};
async function fetch(url) {
  if (!online) throw Error('Disconnected');
  return new Response(read(local(url)));
}
function restart() {
  const self = {
    registration: { scope:root },
    addEventListener: (event,cb) => events[event]=cb,
    clients: {claim: async()=>{},matchAll: async()=>[]}
  };
  const env=vm.createContext({
    self, fetch, crypto:webcrypto, Response, URL, Blob, console,
    caches:{open:async()=>storage,keys:async()=>['another-app'],delete:()=>assert.fail('Unrelated cache')},
    importScripts:f=>vm.runInContext(read(local(f)).toString(),env)
  });
  vm.runInContext(read(local('sw.js')).toString(),env);
  return vm.runInContext('({...GAME,files})',env);
}
async function message(type) {
  if(branded) type=type.replace('wildsong-', 'wildfront-');
  let response,done;
  events.message({source:{url:root},ports:[{postMessage:x=>response=x}],data:{type},waitUntil:p=>done=p});
  await done;
  return response;
}
function load(file) {
  let response;
  events.fetch({request:{url:new URL(file,root).href,method:'GET'},respondWith:r=>response=r});
  return response;
}
(async()=>{
  const data=restart();
  events.activate({waitUntil:()=>{}});
  assert.equal(load('unrelated.html'),undefined);
  assert.equal(load('../index.html'),undefined);
  assert.equal(await message('wildsong-check'),'online');
  const images = await Promise.all(['first/4.webp','first/6.webp','first/5.webp'].map(load));
  assert.equal(saved.size,1);
  for (const im of images) assert.equal(im.headers.get('Content-Type'),'image/webp');
  online=false;
  assert.equal(await message('wildsong-install'),'retry');
  online=true;
  assert.equal(await message('wildsong-install'),'ready');
  online=false;
  restart();
  assert.equal(await message('wildsong-check'),'ready');
  const html=await (await load('')).text();
  assert.equal(html,read(local('index.html')).toString());
  if(branded){
    for(const [,link] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
      const reply=await load(link);
      assert.ok(reply,link);
      assert.deepEqual(Buffer.from(await reply.arrayBuffer()),read(local(link)),link);
    }
  }
  for (const name of data.files) {
    const bytes=await (await load(name)).arrayBuffer();
    const dir=/^(?:[^/]+\.html|app\.webmanifest)(?:\?|$)/.test(name)?root:shared;
    assert.deepEqual(Buffer.from(bytes),read(local(dir+name)));
  }
  for (const [name, [, , size]] of Object.entries(data.art)) {
    const bytes=Buffer.from(await (await load(name)).arrayBuffer());
    assert.equal(bytes.length,size);
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
  }
  console.log(root,'offline restart, shell and all',Object.keys(data.art).length,'packaged images passed.');
  if(!branded)require('node:child_process').execFileSync(process.execPath,[__filename,'--wildfront'],{stdio:'inherit'});
})().catch(e=>{console.error(e);process.exitCode=1});
