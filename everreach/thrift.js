// The cheapest copy of a shape, for the lowest picture setting. Corners that lie close together
// become one, so small folds go and the outline stays. It borrows the corners of the first shape
// and only lists fewer triangles, so it costs little memory. Made once, when first needed.
import * as T from './three.js'
const {abs,round,min,max}=Math
const made=new WeakMap()
// keep: the share of triangles to aim for. cell: or join corners closer than this, in metres.
export function coarse(g,{keep=.45,cell=0}={}){
 if(made.has(g))return made.get(g)
 const total=(g.index||g.attributes.position).count,b=g.boundingBox||(g.computeBoundingBox(),g.boundingBox),span=max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)
 let list=null;for(const n of cell?[span/cell]:[30,24,19,15,12,10]){list=join(g,b,span/n);if(cell||list.length<total*keep)break}
 let q=g
 if(list.length&&list.length<total*.85){
  q=new T.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k])
  q.setIndex(new T.BufferAttribute(g.attributes.position.count>65535?new Uint32Array(list):new Uint16Array(list),1));q.boundingBox=b;q.boundingSphere=g.boundingSphere;q.userData=g.userData
 }
 made.set(g,q);return q
}
function join(g,b,size){
 const {position:p,normal:n,color:c}=g.attributes,I=g.index,first=new Map(),to=new Uint32Array(p.count),out=[],seen=new Set()
 for(let i=0;i<p.count;i++){
  // Two sides of a thin plate stay two sides, and paint does not run into the next colour.
  let way=0;if(n){const x=n.getX(i),y=n.getY(i),z=n.getZ(i),a=abs(x),e=abs(y),d=abs(z);way=a>e&&a>d?(x>0?0:1):e>d?(y>0?2:3):z>0?4:5}
  if(c)way+=6*(round(c.getX(i)*3)*16+round(c.getY(i)*3)*4+round(c.getZ(i)*3))
  const key=[p.getX(i)-b.min.x,p.getY(i)-b.min.y,p.getZ(i)-b.min.z].reduce((s,v)=>s*512+round(v/size),0)*2048+way
  const k=first.get(key);if(k===undefined)first.set(key,i);to[i]=k??i
 }
 const count=I?I.count:p.count,at=I?i=>to[I.getX(i)]:i=>to[i]
 for(let i=0;i<count;i+=3){
  const u=at(i),v=at(i+1),w=at(i+2);if(u===v||v===w||u===w)continue
  const m=min(u,v,w),key=m===u?u+'/'+v+'/'+w:m===v?v+'/'+w+'/'+u:w+'/'+u+'/'+v
  if(!seen.has(key)){seen.add(key);out.push(u,v,w)}
 }
 return out
}
// Lend a mesh its cheapest shape, or give its own back.
export function lighten(m,on,how){const own=m.userData.whole??=m.geometry,g=on?coarse(own,how):own;if(m.geometry!==g)m.geometry=g}
