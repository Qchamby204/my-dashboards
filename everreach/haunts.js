// The sculpted way into each dungeon and the sculpted ground each keeper holds.
// gates.js says where they stand and keeps their colliders. If a model cannot be
// fetched, lairs.js and hamlet.js build the carved ones instead.
import * as T from './three.js'
import {request} from './sculpt.js'
import {stand,rest,paint} from './wares.js'
import {centres} from './world.js'
import {delves,dens,gateAt,lairAt} from './gates.js'
const sheets=['./models/delve-0.glb?v=5677c89e4877','./models/delve-1.glb?v=d8612f0858ab','./models/delve-2.glb?v=9333fba11b92','./models/delve-3.glb?v=9b3ebe7e1d5e','./models/delve-4.glb?v=8313566d9052','./models/delve-5.glb?v=260d9b505128','./models/delve-6.glb?v=a92cd3c93eae','./models/delve-7.glb?v=00d287fe0be9','./models/lair-0.glb?v=d94b3ad8ea9d','./models/lair-1.glb?v=2d618531f4f1','./models/lair-2.glb?v=af66d0828aeb','./models/lair-3.glb?v=514b4e7dfb7b','./models/lair-4.glb?v=fbe84c62a8e8','./models/lair-5.glb?v=30b1a0eccc6f','./models/lair-6.glb?v=e6796f09540b','./models/lair-7.glb?v=5682f10d299c']
// Brightness and richness of the paint, entrance then lair.
const tone=[[[1.25,1.1],[1.2,1.05]],[[1.3,1.2],[1.35,1.15]],[[1.1,1.1],[1.05,1.1]],[[1.5,1.2],[1.6,1.15]],[[1.25,1.1],[1.15,1.1]],[[1.7,1.15],[1.7,1.15]],[[1.5,1.15],[1.45,1.15]],[[1.05,1.1],[1.05,1.1]]]
const chest='./models/prop-chest.glb?v=0fa9015a3d4c'
// Swaps the boxes of a treasure chest for the sculpted one.
export async function coffer(m){
 const plain=[...m.children],asset=await request(chest);if(!asset)return
 const c=stand(asset,o=>paint(o,'chest',[1.35,1.15]),[0,14,30]);c.scale.setScalar(.72);m.remove(...plain);m.add(c)
}
// Raises both for one region. Returns false, with nothing added, when either is missing.
export async function haunt(group,h,k){
 const pair=await Promise.all([sheets[k],sheets[8+k]].map(request));if(!pair.every(Boolean))return false
 const [CX,CZ]=centres[k]
 pair.forEach((asset,i)=>{
  const [u,v,turn]=(i?lairAt:gateAt)(k),[size,n]=(i?dens:delves)[k],a=i||k?turn:0,x=CX+u+n*Math.sin(a),z=CZ+v+n*Math.cos(a)
  const m=rest(stand(asset,o=>paint(o,(i?'lair-':'delve-')+k,tone[k][i]),[0,30,64]),h,x,z,.8*size,.1*size,a,size)
  m.name=i?'Lair':'Delve';group.add(m)
  // The broken door of Dawnspire opens on morning light.
  if(!i&&k===7){const g=new T.Mesh(new T.PlaneGeometry(.62,1).translate(0,.68,-.06),new T.MeshBasicMaterial({color:'#ffe2a0',side:T.DoubleSide}));g.name='Morning';m.levels.forEach(l=>l.object.add(g.clone()));}
 })
 return true
}
