// Run with node tests/release.mjs. The page preloads exactly what the game
// imports, and every version stamp matches its file. Merges tend to break both.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root=new URL('../',import.meta.url),read=f=>readFileSync(new URL(f,root),'utf8')
const stamp=f=>createHash('sha256').update(readFileSync(new URL(f,root))).digest('hex').slice(0,12)
const page=read('index.html'),wanted=new Map(),queue=['main.js']
while(queue.length)for(const [,file,query=''] of read(queue.pop()).matchAll(/(?:from|import)\s*['"]\.\/([\w.]+\.js)(\?[^'"]*)?['"]/g)){
  if(wanted.has(file)){assert.equal(wanted.get(file),query,file+' is imported under two addresses');continue}
  wanted.set(file,query);queue.push(file)
}
const preloads=[...page.matchAll(/modulepreload" href="([^"]+)"/g)].map(m=>m[1])
assert.deepEqual([...preloads].sort(),[...wanted].map(([f,q])=>f+q).sort(),'preload list matches the imports')
const stamped=[...page.matchAll(/([\w.]+)\?v=([0-9a-f]+)/g),...[...wanted].filter(([,q])=>q).map(([f,q])=>[0,f,q.slice(3)])]
for(const [,file,version] of stamped)assert.equal(version,stamp(file),file+' version stamp')
// Models are fetched by code, so their stamps live in the scripts that name them.
for(const f of readdirSync(root).filter(f=>f.endsWith('.js')&&!['three.js','gltf.js'].includes(f)))for(const [,file,version] of read(f).matchAll(/['"`](models\/[\w-]+\.glb)(?:\?v=([0-9a-f]+))?['"`]/g))assert.equal(version,stamp(file),f+' names '+file+' with its current version')
console.log('Release passed:',preloads.length,'preloads and',stamped.length,'version stamps')
