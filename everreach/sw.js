// Offline play for this folder only. Code always comes from the network when
// there is one, checked against the server. Code and models are kept under the
// stamp of their contents, so a dropped connection can never bring back a file
// of an older release among new ones: it fails, and the page tries again. Artwork comes from the cache first and refreshes behind the scenes.
const cacheName='everreach:shelf-1',home=new URL('./',self.registration.scope).href
const model=url=>/\.glb$/.test(new URL(url).pathname)
const stamped=url=>{const u=new URL(url);return model(url)||/\.(js|css|webp)$/.test(u.pathname)&&u.searchParams.has('v')}
const plain=url=>{const u=new URL(url);if(!stamped(url))u.search='';u.hash='';return u.href.replace(/index\.html$/,'')}
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith('everreach:')&&n!==cacheName)await caches.delete(n)
 // Scripts stored before they carried a stamp are of no more use.
 const c=await caches.open(cacheName);for(const k of await c.keys())if(/\.(js|css)$/.test(new URL(k.url).pathname)&&!stamped(k.url)&&!/synth/.test(k.url))await c.delete(k)
 await self.clients.claim()
})()))
async function fresh(url){
 const res=await fetch(url,{cache:'no-cache',credentials:'same-origin'})
 if(res.ok&&res.status===200){const c=await caches.open(cacheName);
  await c.put(plain(url),res.clone()).catch(()=>{})
  if(stamped(url))for(const k of await c.keys())if(k.url!==plain(url)&&new URL(k.url).pathname===new URL(url).pathname)await c.delete(k)
 }
 return res
}
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||r.headers.has('range')||!r.url.startsWith(home))return
 const art=/\.(webp|png|svg|woff2|jpe?g|mp3|ogg|m4a|wav|glb)$/.test(new URL(r.url).pathname)
 e.respondWith((async()=>{
  const c=await caches.open(cacheName),kept=()=>c.match(plain(r.url))
  if(art){
   const old=await kept()
   if(old){if(!stamped(r.url))e.waitUntil(fresh(r.url).catch(()=>{}));return old}
   return fresh(r.url)
  }
  try{return await fresh(r.url)}catch(err){const old=await kept();if(old)return old;throw err}
 })())
})
// The first visit loads before this worker exists. The page names what it used.
self.addEventListener('message',e=>{
 if(!Array.isArray(e.data?.shelve))return
 e.waitUntil((async()=>{
  const c=await caches.open(cacheName)
  for(const url of e.data.shelve)if(typeof url==='string'&&url.startsWith(home)&&!await c.match(plain(url)))await fresh(url).catch(()=>{})
 })())
})
