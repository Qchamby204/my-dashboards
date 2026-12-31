// A chaser must reach its prey around any house in any town.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const at=pathToFileURL(resolve('.')).href+'/'
const {buildWorld,centres,allowed}=await import(at+'world.js'),T=await import(at+'three.js')
buildWorld(new T.Scene())
const main=readFileSync('./main.js','utf8'),cut=n=>{const i=main.indexOf('function '+n+'(');return main.slice(i,main.indexOf('\n}',i)+2)}
const make=new Function('free','clock','const run=null,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),detours=new WeakMap();let t=0;'+cut('move')+cut('chase').replaceAll('(e,o,speed','(e,o,speed')+';return (e,o,k)=>{t=k;return chase(e,o,4,.05,2.8)}')
let seed=5;const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
let stuck=0,count=0
for(let k=0;k<8;k++)for(let n=0;n<150;n++){
 const spot=()=>{for(;;){const x=centres[k][0]+(rnd()-.5)*84,z=centres[k][1]+(rnd()-.5)*84;if(allowed(x,z))return {x,z}}}
 const e=spot(),o=spot();if(Math.hypot(e.x-o.x,e.z-o.z)>26)continue
 const go=make(allowed);let time=0;count++
 while(time<30&&go(e,o,time))time+=.05
 if(time>=30){stuck++;if(process.argv[2])console.log(k,(e.x-centres[k][0]).toFixed(1),(e.z-centres[k][1]).toFixed(1),'to',(o.x-centres[k][0]).toFixed(1),(o.z-centres[k][1]).toFixed(1))}
}
console.log(count-stuck,'of',count,'chases arrived')
assert(stuck<=count*.02,stuck+' chasers got stuck')
