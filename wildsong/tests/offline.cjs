// Exercise the real service worker with a disposable cache, then disconnect it.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const {webcrypto} = require('node:crypto');
const base = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(base, f));
const root = 'https://example.org/my-dashboards/wildsong/';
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
  assert.ok(url.startsWith(root));
  return new Response(read(url.slice(root.length).split('?')[0]));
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
    importScripts:f=>vm.runInContext(read(f).toString(),env)
  });
  vm.runInContext(read('sw.js').toString(),env);
  return vm.runInContext('GAME',env);
}
async function message(type) {
  let response,done;
  events.message({source:{url:root},ports:[{postMessage:x=>response=x}],data:{type},waitUntil:p=>done=p});
  await done;
  return response;
}
function load(file) {
  let response;
  events.fetch({request:{url:root+file,method:'GET'},respondWith:r=>response=r});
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
  assert.equal(await (await load('')).text(),read('index.html').toString());
  for (const name of data.files) {
    const bytes=await (await load(name)).arrayBuffer();
    assert.deepEqual(Buffer.from(bytes),read(name.split('?')[0]));
  }
  for (const [name, [, , size]] of Object.entries(data.art)) {
    const bytes=Buffer.from(await (await load(name)).arrayBuffer());
    assert.equal(bytes.length,size);
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
  }
  console.log('Offline restart, shell and all',Object.keys(data.art).length,'packaged images passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
