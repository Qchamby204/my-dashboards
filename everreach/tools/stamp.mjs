// Run with node tools/stamp.mjs from everreach/ after every edit or merge.
// Gives every script, style sheet and model the address of its exact contents, so that
// two releases can never be mixed on somebody's phone. tests/release.mjs checks the result.
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root=new URL('../',import.meta.url),at=f=>new URL(f,root),read=f=>readFileSync(at(f),'utf8')
const stamp=f=>createHash('sha256').update(readFileSync(at(f))).digest('hex').slice(0,12)
// A picture named in full carries a stamp too: a sheet with a new layout must never meet old code.
const art=s=>s.replace(/(?<=['"`(])([\w-]+\.webp)(?:\?v=\w+)?(?=['"`)])/g,(whole,f)=>existsSync(at(f))?f+'?v='+stamp(f):whole)
const put=(f,was,now)=>{if(was!==now)writeFileSync(at(f),now)}
for(const f of readdirSync(root).filter(f=>f.endsWith('.js')&&!['three.js','gltf.js'].includes(f))){
 const was=read(f)
 put(f,was,art(was.replace(/((?:from|import)\s*\(?\s*['"]\.\/[\w.-]+\.js)\?v=\w+/g,'$1').replace(/(models\/[\w-]+\.glb)(?:\?v=\w+)?(?=['"`])/g,(_,m)=>m+'?v='+stamp(m))))
}
for(const f of readdirSync(root).filter(f=>f.endsWith('.css'))){const was=read(f);put(f,was,art(was))}
// What loads with the page, and what is only fetched when it is wanted.
export function imports(read){
 const first=new Set(),later=new Set(),queue=['main.js']
 while(queue.length){
  const s=read(queue.pop())
  for(const [,f] of s.matchAll(/(?:from|import)\s*['"]\.\/([\w.-]+\.js)['"]/g))if(!first.has(f)){first.add(f);queue.push(f)}
  for(const [,f] of s.matchAll(/import\(\s*['"]\.\/([\w.-]+\.js)['"]\s*\)/g))later.add(f)
 }
 for(const f of first)later.delete(f)
 return {first:[...first].sort((a,b)=>(b==='three.js')-(a==='three.js')||(a<b?-1:1)),later:[...later].sort()}
}
const {first,later}=imports(read),was=read('index.html')
const map='<script type="importmap">'+JSON.stringify({imports:Object.fromEntries([...first,...later].map(f=>['./'+f,'./'+f+'?v='+stamp(f)]))})+'</script>'
const rows=was.split('\n').filter(l=>!l.startsWith('<link rel="modulepreload"')&&!l.startsWith('<script type="importmap"'))
rows.splice(rows.findIndex(l=>l.includes('rel="manifest"'))+1,0,map,...first.map(f=>`<link rel="modulepreload" href="${f}?v=${stamp(f)}">`))
put('index.html',was,art(rows.join('\n')).replace(/(href|src)="([\w-]+\.css|main\.js)(?:\?v=\w+)?"/g,(_,k,f)=>`${k}="${f}?v=${stamp(f)}"`))
