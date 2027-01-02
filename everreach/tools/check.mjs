// Runs every test in tests/, several at a time, and prints only what failed.
// node tools/check.mjs            all of them
// node tools/check.mjs quests spire   only those
import {readdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {availableParallelism} from 'node:os'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('..',import.meta.url)),only=process.argv.slice(2)
// The long ones first, so no single test is left running at the end.
const slow=['quests','encores','delve','undermere','strife','raid','story','spire','adventure']
const rank=f=>{const k=slow.indexOf(f.replace('.mjs',''));return k<0?slow.length:k}
const files=readdirSync(root+'tests').filter(f=>f.endsWith('.mjs')&&(!only.length||only.includes(f.replace('.mjs','')))).sort((a,b)=>rank(a)-rank(b))
if(!files.length||only.length>files.length){console.error('No such test: '+only.join(', '));process.exit(1)}
const failed=[],total=files.length,limit=10*60e3
const one=f=>new Promise(done=>{
 const began=Date.now(),child=spawn(process.execPath,['tests/'+f],{cwd:root,stdio:['ignore','pipe','pipe']});let out='',late=false
 const clock=setTimeout(()=>{late=true;child.kill('SIGKILL')},limit)
 const keep=d=>{out=(out+d).slice(-20000)};child.stdout.on('data',keep);child.stderr.on('data',keep)
 child.on('error',e=>keep(e.message))
 child.on('close',code=>{clearTimeout(clock);const ok=code===0;console.log((ok?'passed ':'FAILED ')+f+' '+Math.round((Date.now()-began)/1000)+' s'+(late?', stopped after ten minutes':''));if(!ok)failed.push([f,out]);done()})
})
await Promise.all(Array.from({length:Math.min(availableParallelism(),total)},async()=>{while(files.length)await one(files.shift())}))
for(const [f,out] of failed)console.log('\n--- '+f+' ---\n'+out.split('\n').filter(l=>!l.startsWith('Model unavailable')).slice(-25).join('\n'))
console.log('\n'+(total-failed.length)+' of '+total+' tests passed');process.exitCode=failed.length?1:0
