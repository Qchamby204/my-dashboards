// Every town must leave its roads, doors, quest spots and caves open.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {buildWorld,centres,allowed,road} from '../world.js'
import {townPlaces} from '../towns.js'
import {spots as places,cave,throne,warden,side} from '../places.js'
buildWorld(new T.Scene())
const spots=[[-9,12],[10,8],[-22,-20],[-2,22],[3,16],[-6,16],[6,10],[-12,0],[-26,22],[24,-22]]
let failures=[]
centres.forEach(([X,Z],k)=>{
  // Flood the town on a half metre grid from the crossroads.
  const R=140,N=R*2+1,seen=new Uint8Array(N*N),q=[[R,R]];seen[R*N+R]=1
  while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=N||v>=N||seen[v*N+u]||!allowed(X+(u-R)/2,Z+(v-R)/2))continue;seen[v*N+u]=1;q.push([u,v])}}
  const reach=(u,v,r)=>{for(let j=-r;j<=r;j+=.5)for(let i=-r;i<=r;i+=.5){const a=Math.round((u+i)*2)+R,b=Math.round((v+j)*2)+R;if(a>=0&&b>=0&&a<N&&b<N&&seen[b*N+a]&&Math.hypot(i,j)<=r)return true}return false}
  for(const [u,v] of [...spots,...Object.values(places[k]),cave(k),throne(k),warden(k)])if(!reach(u,v,1.5))failures.push(`town ${k}: ${u},${v} is walled in`)
  if(k)for(const p of townPlaces(k,[X,Z]))if(!reach(p.x-X,p.z-Z,1.5))failures.push(`town ${k}: ${p.kind} ${(p.x-X).toFixed(1)},${(p.z-Z).toFixed(1)} is walled in`)
  // A keeper needs room to fight in front of its lair.
  let free=0,all=0;for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++)if(Math.hypot(i,j)<=8){all++;if(allowed(X+46*side(k)+i,Z-38+j))free++}
  if(free/all<.85)failures.push(`town ${k}: the keeper has ${Math.round(100*free/all)}% open ground`)
  // The four roads stay clear along their middle.
  for(let d=0;d<44;d+=1)for(const [a,b,name] of [[0,-1,'north'],[1,0,'east'],[0,1,'south'],[-1,0,'west']]){
    // Sunvale's fountain stands in the square, with room to walk around it.
    if(!k&&name==='north'&&d<12)continue
    let best=null;for(let o=-6;o<=6;o+=.5){const x=X+a*d+b*o,z=Z+b*d+a*o,c=road(x,z);if(!best||c<best.c)best={c,x,z}}
    if(!allowed(best.x,best.z))failures.push(`town ${k}: ${name} road blocked at ${d}`)
  }
})
assert.deepEqual(failures,[])
console.log('all eight towns stay open')
