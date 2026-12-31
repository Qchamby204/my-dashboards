// Each region's landmark can be reached on foot from its town, entered, and
// examined once, with its reward and light. Run from the everreach directory.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./tests/adventure.mjs','utf8'),base=pathToFileURL(resolve('.')).href+'/'
const tests=src.split('const tests=`')[1].split('`')[0],setup=src.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const code=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0].replaceAll("from './","from '"+base)
const start=code.indexOf('const $=')
const run=setup+`
player(0,45);p.trial=false;p.far=[];p.zones=[0,1,2,3,4,5,6,7];populate()
for(let i=0;i<8;i++){
 const [X,Z]=centres[i],s=wonderSpot(i,centres[i]),w=wonders[i]
 assert(allowed(s.x,s.z),w.name+' cannot be stood in')
 const N=361,seen=new Uint8Array(N*N),R=180,q=[[R,R+14]];seen[(R+14)*N+R]=1
 while(q.length){const [a,b]=q.pop();for(const [c,d] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=a+c,v=b+d;if(u<0||v<0||u>=N||v>=N||seen[v*N+u]||!allowed(X+(u-R)/2,Z+(v-R)/2))continue;seen[v*N+u]=1;q.push([u,v])}}
 assert(seen[Math.round((s.z-Z)*2+R)*N+Math.round((s.x-X)*2+R)],w.name+' cannot be reached on foot')
 // The inside is roomy enough to turn round in.
 let open=0;const c=wonderAt(i,centres[i]);for(let a=-w.r;a<=w.r;a+=.5)for(let b=-w.r;b<=w.r;b+=.5)if(Math.hypot(a,b)<w.r&&allowed(c.x+a,c.z+b))open++;assert(open/4>28,w.name+' is cramped: '+open/4+' square metres')
 p.x=s.x;p.z=s.z;updateNear();const e=near.find(e=>e.poi==='wonder');assert(e&&e.i===i,w.name+' has nothing to examine')
 const gold=p.gold,bag=p.inventory.length;e.use();assert(p.gold>gold&&p.inventory.length>bag&&p.far.includes(i));findWonder(i);assert.equal(p.far.length,i+1)
 for(const k of ['name','verb','seen','inside','read','end'])assert(w[k]&&!/[\\u2014]/.test(w[k]))
}
assert(p.inventory.some(e=>e.name==='Eightfold Boots'))
populate();assert(!entities.some(e=>e.poi==='wonder'));assert.equal(worldScene.getObjectByName('far lights').children.filter(m=>m.visible).length,8)
console.log('all eight landmarks can be reached, entered and found once')
`
const text=code.slice(0,start)+tests+code.slice(start)+run
try{await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'))}catch(err){console.error(err.name,err.message,err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-700));process.exitCode=1}
