// Keeps the graphics memory of a long journey small. A phone closes a page that asks for too much.
//
//  lend(urls)          files for people, weapons and creatures, which come and go
//  remember(map)       a store of coloured copies, cleared of what has gone
//  tidy(roots,now)     every few seconds: rest pictures nobody can see, let go of lent files nobody wears
//
// A picture at rest leaves the graphics chip only. It goes back by itself when it is next drawn,
// so nothing can turn up blank.
const kinds=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap']
export const pictures=m=>kinds.map(k=>m[k]).filter(Boolean)
const lent=new Set(),stores=new Set(),seen=new Map()
export const rest=25,parting=70           // seconds unseen, seconds unused
export const lend=urls=>{for(const u of urls)lent.add(u)}
export const remember=map=>{stores.add(map);return map}
let last=-1e9
export function tidy(roots,now,here,drop){
 if(now<last)last=-1e9
 if(now-last<8)return 0
 last=now
 const used=new Set(),shown=new Set()
 const walk=(o,visible)=>{
  visible&&=o.visible
  if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])for(const t of pictures(m)){used.add(t);if(visible)shown.add(t)}
  for(const c of o.children)walk(c,visible)
 }
 for(const r of new Set(roots))if(r)walk(r,true)
 let freed=0
 for(const [url,asset] of here){
  asset.pictures??=[...new Set((()=>{const all=[];asset.scene.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])all.push(...pictures(m))});return all})())]
  const s=seen.get(url)||{shown:now,used:now};seen.set(url,s)
  if(s.used>now)s.used=s.shown=now
  if(asset.pictures.some(t=>shown.has(t))){s.shown=s.used=now;s.resting=false;continue}
  if(asset.pictures.some(t=>used.has(t)))s.used=now
  if(!s.resting&&now-s.shown>rest){s.resting=true;for(const t of asset.pictures)t.dispose();freed++}
  if(lent.has(url)&&now-s.used>parting){
   const gone=new Set([asset,...asset.pictures]);asset.scene.traverse(o=>{if(o.geometry){o.geometry.dispose();gone.add(o.geometry)}if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])gone.add(m)})
   for(const store of stores)for(const [k,v] of store)if(gone.has(k)||gone.has(v)||v?.isMaterial&&pictures(v).some(t=>gone.has(t)))store.delete(k)
   seen.delete(url);drop(url)
  }
 }
 return freed
}
