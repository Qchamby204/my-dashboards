// Story objects. Each is merged into one mesh of solid colours, with a second mesh only where light must change.
import * as T from './three.js'
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});paint.userData.shared=true
const shapes={box:()=>new T.BoxGeometry(),stone:()=>new T.IcosahedronGeometry(1,0),gem:()=>new T.OctahedronGeometry(1,0),rod:()=>new T.CylinderGeometry(1,1,1,8),cone:()=>new T.ConeGeometry(1,1,7),hoop:()=>new T.TorusGeometry(1,.1,5,16)}
const cut={}
const shape=n=>cut[n]??=(()=>{const g=shapes[n](),flat=g.index?g.toNonIndexed():g;return flat.attributes.position})()
export function build(list){
 const at=[],col=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),c=new T.Color()
 for(const {0:n,1:hue,2:x,3:y,4:z,5:w,6:h=w,7:d=w,8:rx=0,9:ry=0,10:rz=0} of list){
  const s=shape(n);c.set(hue);m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),new T.Vector3(w,h,d))
  for(let i=0;i<s.count;i++){v.fromBufferAttribute(s,i).applyMatrix4(m);at.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere()
 const mesh=new T.Mesh(g,paint);mesh.receiveShadow=true;return mesh
}
const glow=(hue,opacity=1)=>new T.MeshBasicMaterial({color:hue,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
const around=(n,f)=>Array.from({length:n},(_,i)=>f(i*Math.PI*2/n,i))
const dark='#3b3f52',rock='#68708a',pale='#a9b4c6',wood='#7a4128',plank='#a9683c',gold='#ffc65c',copper='#d9773c'
const fire=(y,s)=>[['cone','#ff8a2a',0,y+.42*s,0,.3*s,.9*s],['cone','#ffd35a',0,y+.34*s,.05*s,.19*s,.62*s],['cone','#fff3b8',0,y+.24*s,.09*s,.1*s,.38*s]]
const models={
 seam:r=>[...around(5,(a,i)=>['stone',i%2?rock:dark,Math.sin(a)*.75,.18,Math.cos(a)*.62,.36,.3,.34,a,i]),['gem',copper,-.2,.62,0,.26,.85,.24,.2,0,.35],['gem','#ffa45e',.24,.46,.12,.2,.62,.18,-.2,.4,-.4],['gem','#ffd0a0',.02,.32,.38,.12,.36,.1,.6]],
 vent:r=>[['rod',dark,0,.22,0,.95,.44],['rod',rock,0,.55,0,.74,.34],['rod','#ff8340',0,.735,0,.5,.03],['hoop',copper,0,.74,0,.62,.62,.8,Math.PI/2],...around(4,a=>['box',pale,Math.sin(a)*.86,.3,Math.cos(a)*.86,.3,.6,.3,0,a])],
 stone:r=>[['box',dark,0,.16,0,1.7,.32,1.7],['box',rock,0,1.2,0,.82,2.1,.6,0,.1,.04],['gem',copper,0,1.35,.34,.2,.42,.09],['box',gold,0,.4,0,1.2,.09,1.2],['stone',pale,.75,.3,.6,.34],['stone',pale,-.7,.28,.62,.3]],
 crack:r=>[...around(6,(a,i)=>['gem',i%2?'#d9f6ff':'#8fd3ee',Math.sin(a)*.85,.24,Math.cos(a)*.7,.22,.55+.2*(i%3),.18,Math.cos(a)*.5,0,-Math.sin(a)*.5]),['rod','#143a5e',0,.03,0,.72,.05],['box','#7cf3ff',.1,.07,0,1.1,.03,.09,0,.5],['box','#7cf3ff',-.15,.07,.1,.7,.03,.07,0,-.7]],
 flare:r=>[['rod',wood,0,.72,0,.07,1.44],['rod','#c9362e',0,1.5,0,.13,.46],['rod',gold,0,1.3,0,.15,.07],['stone',pale,.22,.12,.1,.27],['stone',rock,-.2,.1,.12,.24],['cone','#ffd9a0',0,1.84,0,.1,.24]],
 shard:r=>[['gem','#bfe9ff',0,.95,0,.36,.68,.1,0,.3,.35],['gem','#ffffff',.05,1,.05,.16,.4,.06,0,.3,.35],...around(4,a=>['gem','#8f7ad6',Math.sin(a)*.5,.15,Math.cos(a)*.5,.14,.32])],
 mirror:r=>[['rod',dark,0,.14,0,.72,.28],['rod',gold,0,.3,0,.5,.06],['rod',rock,0,.8,0,.14,1],['hoop',gold,0,1.75,0,.72,.72,.9],['rod','#dff4ff',0,1.75,0,.66,.06,.66,Math.PI/2],['cone',gold,0,1.75,.46,.1,.4,.1,Math.PI/2]],
 prism:r=>[['box',dark,0,.2,0,1.3,.4,1.3],['box',rock,0,.6,0,.8,.5,.8],['gem','#cfeaff',0,1.75,0,.5,.95]],
 page:r=>[['rod',wood,-.32,.5,0,.05,1,.05,0,0,.2],['rod',wood,.32,.5,0,.05,1,.05,0,0,-.2],['box',plank,0,1,0,.95,.07,.62,.5],['box','#fff0cc',0,1.06,.02,.7,.03,.48,.5],['box','#8a6a4a',0,1.09,.01,.5,.02,.03,.5],['box','#8a6a4a',0,1.05,.09,.42,.02,.03,.5]],
 lens:r=>[['box',dark,0,.2,0,2.4,.4,1.8],['box',rock,-1.1,1.4,0,.3,2.4,.5],['box',rock,1.1,1.4,0,.3,2.4,.5],['hoop',gold,0,2,0,1.05,1.05,1.2],['rod','#bfe4ff',0,2,0,.96,.1,.96,Math.PI/2],['gem','#ffffff',.3,2.35,.1,.12,.3,.05,0,0,.7]],
 print:r=>[...around(3,(a,i)=>['box','#6d3123',-.3+i*.34,.05,i%2?.3:-.12,.2,.03,.44,0,.4]),['box','#d9a441',.52,.1,.42,.2,.09,.26,0,.8],['stone',rock,-.65,.12,.4,.2]],
 wagon:r=>[['box',plank,0,.95,0,1.5,.16,2.5],['box',wood,-.72,1.25,0,.09,.5,2.5],['box',wood,.72,1.25,0,.09,.5,2.5],['box',wood,0,1.25,-1.22,1.5,.5,.09],['box','#c78a3c',.2,1.3,-.3,.7,.5,.8],['box',gold,.2,1.57,-.3,.74,.07,.84],...[-.86,.86].flatMap(x=>[-.8,.8].flatMap(z=>[['hoop',dark,x,.55,z,.5,.5,.8,0,Math.PI/2],['box',plank,x,.55,z,.07,.95,.09],['box',plank,x,.55,z,.07,.09,.95]])),['rod',wood,-.3,.75,1.75,.05,1.2,.05,Math.PI/2],['rod',wood,.3,.75,1.75,.05,1.2,.05,Math.PI/2]],
 root:r=>[...around(5,(a,i)=>['rod','#5d3a2c',Math.sin(a)*.62,.55,Math.cos(a)*.62,.15,1.5,.15,Math.cos(a)*.75,0,-Math.sin(a)*.75]),['stone','#4c7a46',0,.4,0,.62,.5,.62],['gem','#7dffb0',0,1.05,0,.26,.5]],
 cradle:r=>[...around(8,(a,i)=>['rod',i%2?'#5d3a2c':'#75503a',Math.sin(a)*1.05,.75,Math.cos(a)*.75,.1,1.6,.1,-Math.cos(a)*.45,0,Math.sin(a)*.45]),['stone','#4c7a46',0,.25,0,1,.34,.75],['box','#e9d7b0',0,.6,0,1.1,.22,.45],['stone','#d9a27c',.68,.72,0,.2],['gem','#ffb347',0,.95,0,.14,.26]],
 brazier:r=>[...around(3,a=>['rod',dark,Math.sin(a)*.42,.5,Math.cos(a)*.42,.06,1.1,.06,-Math.cos(a)*.3,0,Math.sin(a)*.3]),['rod',copper,0,1.05,0,.52,.2],['hoop',gold,0,1.16,0,.52,.52,.7,Math.PI/2],...fire(1.1,1)],
 bellows:r=>[['box',dark,0,.15,0,1,.3,1.3],['box',plank,0,.42,-.05,.8,.09,1.05],['box','#8a3a34',0,.62,-.05,.66,.34,.85,.16],['box',plank,0,.86,-.05,.8,.09,1.05,.3],['rod',gold,0,.5,.72,.09,.5,.09,Math.PI/2],['rod',wood,0,1.12,-.72,.05,.7,.05,1.1]],
 forge:r=>[['box',dark,0,.4,0,2.3,.8,1.7],['box',rock,0,1.2,-.55,2.1,1.1,.5],['box',rock,0,2.2,-.55,1.1,1.6,.5],['box','#2a1720',0,.92,.1,1.5,.16,1],['box',gold,0,.8,.86,2.34,.08,.06],...fire(.9,1.25)],
 beacon:r=>[['box',dark,0,.18,0,1.6,.36,1.6],['rod',pale,0,1.2,0,.34,1.8],['rod',gold,0,2.12,0,.56,.12],...around(4,a=>['gem',gold,Math.sin(a)*.5,2.4,Math.cos(a)*.5,.08,.42]),['gem','#fff3b0',0,2.65,0,.34,.62]]
}
export const looks=Object.keys(models)
export function storyProp(e){
 const m=new T.Group();m.name='tale';m.add(build((models[e.look]||models.stone)(e.i||0)))
 if(e.look==='mirror'){
  // The beam reaches exactly to the next mirror. A faint stub shows the facing while unlit.
  const beam=new T.Mesh(new T.BoxGeometry(.13,.13,1),glow('#fff1a8',.8)),stub=new T.Mesh(new T.BoxGeometry(.09,.09,1),glow('#9fc4dd',.4))
  beam.position.set(0,1.75,e.len/2);beam.scale.z=e.len;beam.visible=false;stub.position.set(0,1.75,1.5);stub.scale.z=2.2
  m.add(beam,stub);m.userData.beam=beam;m.userData.stub=stub
 }
 if(e.look==='prism'){const lit=new T.Mesh(new T.OctahedronGeometry(1),glow('#fff3b0',.75));lit.scale.set(.62,1.1,.62);lit.position.y=1.75;lit.visible=false;m.add(lit);m.userData.beam=lit}
 return m
}
export function faceProp(m,angle,lit){
 if(!m)return
 const turn=angle-m.rotation.y;m.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*.3
 const {beam,stub}=m.userData;if(beam)beam.visible=lit;if(stub)stub.visible=!lit
}
export const propHeight=e=>({seam:1.6,crack:1.5,flare:2.4,shard:2,mirror:3,prism:3.2,page:1.7,lens:3.6,print:1.1,wagon:2.4,root:2,cradle:2,brazier:2.7,bellows:1.8,forge:3.6,beacon:3.7,stone:2.8,vent:1.5}[e.look]||2)
