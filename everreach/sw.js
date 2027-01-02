// Offline play for this folder only. Every script, style sheet, model and sheet of art carries the stamp of its
// contents in its address (tools/stamp.mjs). A file is kept only when its contents match that stamp, so what is kept
// is right for ever: it opens at once, with no question to the server, and a file of an older release can never
// stand in for a new one. The page itself always comes from the network when there is one.
const cacheName='everreach:shelf-1',codeName='everreach:code-1',home=new URL('./',self.registration.scope).href
const code=url=>/\.(js|css)$/.test(new URL(url).pathname),mark=url=>new URL(url).searchParams.get('v')
const stamped=url=>/\.(js|css|webp|glb)$/.test(new URL(url).pathname)&&!!mark(url)
const plain=url=>{const u=new URL(url);if(!stamped(url))u.search='';u.hash='';return u.href.replace(/index\.html$/,'')}
// Scripts have a cache of their own, filled only with what has been checked.
const shelf=url=>caches.open(stamped(url)&&code(url)?codeName:cacheName)
const checks=async(url,res)=>{const d=await crypto.subtle.digest('SHA-256',await res.arrayBuffer());return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('').startsWith(mark(url))}
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith('everreach:')&&n!==cacheName&&n!==codeName)await caches.delete(n)
 // Scripts kept by the worker before this one move over once they have been checked.
 const c=await caches.open(cacheName),to=await caches.open(codeName)
 for(const k of await c.keys())if(code(k.url)){const r=stamped(k.url)&&await c.match(k.url);if(r&&await checks(k.url,r.clone()).catch(()=>false))await to.put(k.url,r).catch(()=>{});await c.delete(k.url)}
 await self.clients.claim()
})()))
async function fresh(url){
 const ask=cache=>fetch(url,{cache,credentials:'same-origin'}),good=r=>r.ok&&r.status===200
 let res=await ask('no-cache')
 if(!good(res))return res
 if(stamped(url)&&!await checks(url,res.clone())){
  // The server is between two releases, or a cache on the way is behind. Ask once more, and never keep the wrong one.
  const again=await ask('reload').catch(()=>null);if(!again||!good(again)||!await checks(url,again.clone()))return again&&good(again)?again:res
  res=again
 }
 const c=await shelf(url);await c.put(plain(url),res.clone()).catch(()=>{})
 return res
}
// Once a page is running, older copies of what it uses can go. One look at the list does for all of them.
async function tidy(used){
 const now=new Map(used.filter(stamped).map(u=>[new URL(u).pathname,plain(u)]))
 for(const n of [cacheName,codeName]){const c=await caches.open(n);for(const k of await c.keys()){const own=now.get(new URL(k.url).pathname);if(own&&own!==k.url)await c.delete(k.url)}}
}
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||r.headers.has('range')||!r.url.startsWith(home))return
 const art=/\.(webp|png|svg|woff2|jpe?g|mp3|ogg|m4a|wav|glb)$/.test(new URL(r.url).pathname)
 e.respondWith((async()=>{
  const c=await shelf(r.url),kept=()=>c.match(plain(r.url))
  if(art||stamped(r.url)){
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
 const list=e.data.shelve.filter(u=>typeof u==='string'&&u.startsWith(home))
 e.waitUntil((async()=>{
  for(const url of list)if(!await (await shelf(url)).match(plain(url)))await fresh(url).catch(()=>{})
  await tidy(list)
 })())
})
