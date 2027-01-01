// Run with node tests/release.mjs. The page preloads exactly what the game
// imports, and every version stamp matches its file. Merges tend to break both.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root=new URL('../',import.meta.url),read=f=>readFileSync(new URL(f,root),'utf8')
const stamp=f=>createHash('sha256').update(readFileSync(new URL(f,root))).digest('hex').slice(0,12)
const page=read('index.html'),first=new Set(),later=new Set(),queue=['main.js']
while(queue.length){
  const from=queue.pop(),code=read(from)
  for(const [,file,query=''] of code.matchAll(/(?:from|import)\s*['"]\.\/([\w.-]+\.js)(\?[^'"]*)?['"]/g)){
    assert.equal(query,'',from+' stamps '+file+' itself: the import map does that')
    if(!first.has(file)){first.add(file);queue.push(file)}
  }
  for(const [,file] of code.matchAll(/import\(\s*['"]\.\/([\w.-]+\.js)['"]\s*\)/g))later.add(file)
}
const preloads=[...page.matchAll(/modulepreload" href="([^"]+)"/g)].map(m=>m[1]),whole=f=>f+'?v='+stamp(f)
assert.deepEqual([...preloads].sort(),[...first].map(whole).sort(),'preload list matches the imports. Run node tools/stamp.mjs')
// Every script is asked for by its contents, so a phone never mixes two releases.
const {imports}=JSON.parse(page.match(/<script type="importmap">(.+?)<\/script>/)[1])
assert.deepEqual(imports,Object.fromEntries([...new Set([...first,...later])].map(f=>['./'+f,'./'+whole(f)])),'import map matches the files. Run node tools/stamp.mjs')
assert.ok(page.indexOf('type="importmap"')<page.indexOf('modulepreload'),'the import map comes before any script')
const stamped=[...page.replace(/<script type="importmap">.*/,'').matchAll(/([\w.-]+)\?v=([0-9a-f]+)/g)]
for(const [,file,version] of stamped)assert.equal(version,stamp(file),file+' version stamp')
// Models are fetched by code, so their stamps live in the scripts that name them.
for(const f of readdirSync(root).filter(f=>f.endsWith('.js')&&!['three.js','gltf.js'].includes(f)))for(const [,file,version] of read(f).matchAll(/['"`](models\/[\w-]+\.glb)(?:\?v=([0-9a-f]+))?['"`]/g))assert.equal(version,stamp(file),f+' names '+file+' with its current version')
console.log('Release passed:',preloads.length,'preloads and',stamped.length,'version stamps')
