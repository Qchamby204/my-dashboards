'use strict';
// Two launch locations, one versioned asset collection. Each installation
// owns only its own pages and cache. Older home-screen icons still work.
const root = self.registration.scope;
const base = self.wildfrontAssets || root;
const branded = base !== root;
importScripts(branded ? '../wildsong/catalog.js' : './catalog.js');
const prefix = (branded ? 'wildfront:' : 'wildsong:') + new URL(root).pathname + ':';
const cacheName = prefix + GAME.version;
const absolute = path => new URL(path, /^(?:[^/]+\.html|app\.webmanifest)(?:\?|$)/.test(path) ? root : base).href;
const files = branded ? (GAME.wildfrontFiles || GAME.files).filter(p => !p.endsWith('.html') || p==='index.html' || p==='play.html' || p==='captains.html' || p==='trailrun.html') : GAME.files;
// Old open tabs can still request individual styles after activation.
const shell = new Map([...files,...(branded?GAME.files.filter(p=>/\.css\?/.test(p)):[])].map(path => [absolute(path).split('?')[0], absolute(path)]));
const index = absolute('index.html');
const pending = new Map(), recent = new Map();
let recentBytes=0;
const recentLimit=4*1024*1024;
const disk = () => caches.open(cacheName).catch(() => null);
// A release replaces the shared files in place. A worker left waiting behind an
// open tab would later pair its own old page with the new scripts, so a new
// one takes over at once; pages already running keep the code they loaded.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  // Keep immutable packs and versioned resources already downloaded, even
  // when a player has another session open. A changed or unversioned shell
  // (including index.html) is always fetched for the new version.
  try {
    const old = (await caches.keys()).filter(s => s.startsWith(prefix) && s !== cacheName);
    const allowed = new Set([...Object.keys(GAME.packs),...files.filter(p=>p.includes('?v='))].map(absolute));
    if (old.length) {
      const dest=await disk();
      for(const name of old) {
        const src=await caches.open(name);
        const keys=(await src.keys()).filter(k=>allowed.has(k.url));
        for(let n=0;n<keys.length;n+=4)await Promise.all(keys.slice(n,n+4).map(async req=>{
          const entry=await src.match(req);
          if(entry)await dest.put(req,entry)
        }))
      }
    }
  } catch {}
  await self.clients.claim();
  try {
    const old = (await caches.keys()).filter(s => s.startsWith(prefix) && s !== cacheName);
    await Promise.all(old.map(s => caches.delete(s)));
  } catch {}
})()));
async function sha256(bytes) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
    n => n.toString(16).padStart(2, '0')).join('');
}
async function retry(task) {
  for (let n = 0; ; n++) {
    try { return await task() }
    catch (error) {
      if (n >= 3 || !self.navigator?.onLine) throw error;
      await new Promise(resolve => setTimeout(resolve, 350 * 2 ** n));
    }
  }
}
async function readPack(name, store) {
  const url = absolute(name);
  const [size, hash] = GAME.packs[name];
  const hit = await store?.match(url);
  if (hit) {
    const bytes = await hit.blob();
    if (bytes.size === size) return bytes;
    await store.delete(url);
  }
  const result = await fetch(url, { cache: 'no-store' });
  if (!result.ok) throw Error(name);
  const bytes = await result.arrayBuffer();
  if (bytes.byteLength !== size || await sha256(bytes) !== hash) throw Error(name);
  const blob = new Blob([bytes], {type:'application/zip'});
  try { await store?.put(url, new Response(blob)) } catch {}
  return blob;
}
function book(name, store, verifyDisk = false) {
  if (!verifyDisk && recent.has(name)) {
    const blob=recent.get(name);recent.delete(name);recent.set(name,blob);
    return Promise.resolve(blob)
  }
  if (pending.has(name)) return pending.get(name);
  const job = retry(() => readPack(name, store)).then(blob => {
    // Byte budget is for RAM only. The complete verified pack stays in Cache
    // Storage, including for an offline restart.
    if(recent.has(name)){recentBytes-=recent.get(name).size;recent.delete(name)}
    if(blob.size<=recentLimit){
      recent.set(name,blob);recentBytes+=blob.size;
      while(recent.size>4||recentBytes>recentLimit){
        const first=recent.keys().next().value;
        recentBytes-=recent.get(first).size;recent.delete(first)
      }
    }
    return blob;
  }).finally(() => pending.delete(name));
  pending.set(name, job);
  return job;
}
async function picture([name, start, size]) {
  const archive = await book(name, await disk());
  return new Response(archive.slice(start, start + size, 'image/webp'), {
    headers: {'Content-Type':'image/webp', 'Content-Length': String(size)}
  });
}
// The query on a script or stylesheet is the start of its SHA-256. Never hand
// out, or keep, a file from a different release under this one's address.
async function original(url) {
  const want = /\.(?:js|css)\?v=([0-9a-f]{12})$/.exec(url)?.[1];
  for (let n = 0; ; n++) {
    const result = await fetch(n ? url + '&again=' + Date.now() : url, {cache: n ? 'reload' : 'no-cache'});
    if (!want || !result.ok || !self.crypto?.subtle || (await sha256(await result.clone().arrayBuffer())).startsWith(want)) return result;
    if (n) throw Error('Another release: ' + url);
  }
}
async function asset(url, store) {
  const cached = await store?.match(url);
  if (cached) return cached;
  // Both HTML launch paths are packaged with this worker's script list.
  // A CDN can briefly serve the previous HTML after an update.
  const result = url===index ? new Response(GAME.entry[Number(branded)], {
    headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}
  }) : await original(url);
  if (!result.ok || result.redirected) throw Error(url);
  try { await store?.put(url, result.clone()) } catch {}
  return result;
}
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const dir = request.url.startsWith(root) ? root : request.url.startsWith(base) ? base : null;
  if (!dir) return;
  // A navigation may retain the fragment of a deep link in request.url.
  // It selects a view in the game, never a different resource.
  const path = request.url.slice(dir.length).split(/[?#]/,1)[0];
  if (Object.hasOwn(GAME.art, path)) {
    event.respondWith(picture(GAME.art[path]));
    return;
  }
  // Script and CSS links use the shared physical directory. URLs created
  // by game code resolve under the public game instead. Both are keyed by
  // the same catalog path, keeping recordings and sprites available offline.
  if (dir!==root && (!path || path.endsWith('.html'))) return;
  const url = path === '' ? index : shell.get(absolute(path));
  // A page from another release must not run a mixture of the two. Its first
  // script becomes a request to load the page again, now from this one.
  if (url && url !== request.url && request.destination === 'script' && /\?v=/.test(request.url) && request.referrer.startsWith(root) &&
      ['', 'index.html'].includes(request.referrer.slice(root.length).split(/[?#]/,1)[0])) {
    event.respondWith(new Response("if(!self.wfAgain){self.wfAgain=1;var u=new URL(location.href);u.searchParams.set('wf-fresh',Date.now());location.replace(u.href)}",
      {headers:{'Content-Type':'text/javascript','Cache-Control':'no-store'}}));
    return;
  }
  if (url) event.respondWith(disk().then(store => asset(url, store)));
});
// Offline artwork is opt-in. Existing local files survive retries and no save
// records are stored in or removed from the resource cache.
let downloading = null;
async function missing(store) {
  const keys = new Set((await store.keys()).map(k => k.url));
  return [...files, ...Object.keys(GAME.packs)].filter(p => !keys.has(absolute(p)));
}
async function download(store, remaining) {
  let done = 0;
  const total = remaining.length;
  async function next() {
    while (remaining.length) {
      const name = remaining.shift();
      if (Object.hasOwn(GAME.packs, name)) await book(name, store, true);
      else await retry(() => asset(absolute(name), store));
      const percent = Math.min(99, Math.floor(100 * ++done / total));
      try {
        const tabs = await self.clients.matchAll();
        for (const page of tabs) if (page.url.startsWith(root)) {
          page.postMessage({type:'wildfront-progress', percent});
          if (!branded) page.postMessage({type:'wildsong-progress', percent});
        }
      } catch {}
    }
  }
  const tasks = await Promise.allSettled([next(), next()]);
  const failed = tasks.find(r => r.status === 'rejected');
  if (failed) throw failed.reason;
  if ((await missing(store)).length) throw Error('storage');
}
self.addEventListener('message', event => {
  if (event.data?.type === 'wildfront-version') { event.ports[0]?.postMessage(GAME.version); return }
  const type = event.data?.type;
  const action = !branded && typeof type==='string' ? type.replace(/^wildsong-/, 'wildfront-') : type;
  if (action==='wildfront-launch' && [absolute('play.html'),absolute('captains.html'),absolute('trailrun.html'),absolute('legends.html'),absolute('arena.html'),absolute('cup.html'),absolute('playtime.html'),absolute('showdown.html'),absolute('spar.html'),absolute('cinema.html'),absolute('harbour.html'),absolute('camp.html'),absolute('squall.html')].includes(event.source?.url?.split(/[?#]/)[0])) {
    event.waitUntil(self.skipWaiting());return
  }
  if (!event.source?.url.startsWith(root) || !event.ports[0] ||
      !['wildfront-check','wildfront-install'].includes(action)) return;
  event.waitUntil((async () => {
    try {
      const store = await disk();
      if (!store) throw Error('storage');
      const todo = await missing(store);
      if (action === 'wildfront-install') {
        downloading ??= download(store, todo).finally(() => { downloading = null });
        await downloading;
      }
      event.ports[0].postMessage((action === 'wildfront-install' || !todo.length) ? 'ready' : 'online');
    } catch (e) { event.ports[0].postMessage(e.message === 'storage' ? 'storage' : 'retry') }
  })());
});
