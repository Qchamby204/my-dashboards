// Copies of a sculpted model share shapes and move on their own; distance picks the lighter version.
import * as T from '../three.js'
import {prepare,spawn,ready} from '../sculpt.js'
import assert from 'node:assert/strict'
const geo=new T.CylinderGeometry(.3,.3,2,12,8);geo.translate(0,1,0)
const n=geo.attributes.position.count,idx=new Uint16Array(n*4),wt=new Float32Array(n*4)
for(let i=0;i<n;i++){const top=geo.attributes.position.getY(i)>1?1:0;idx[i*4]=top;wt[i*4]=1}
geo.setAttribute('skinIndex',new T.BufferAttribute(idx,4));geo.setAttribute('skinWeight',new T.BufferAttribute(wt,4))
const hips=new T.Bone(),head=new T.Bone();hips.name='Hips';head.name='Head';head.position.y=1;hips.add(head)
const scene=new T.Group(),mat=new T.MeshStandardMaterial(),skeleton=()=>new T.Skeleton([hips,head],[new T.Matrix4(),new T.Matrix4().makeTranslation(0,-1,0)])
scene.add(hips);scene.updateMatrixWorld(true)
for(const name of ['Body','Body_lod1','Body_lod2']){const m=new T.SkinnedMesh(geo,mat);m.name=name;m.bind(skeleton(),new T.Matrix4());scene.add(m)}
const bend=new T.AnimationClip('Bend',1,[new T.QuaternionKeyframeTrack('Head.quaternion',[0,1],[0,0,0,1,0,0,.7071,.7071])])
const a=prepare({scene,animations:[bend,new T.AnimationClip('Idle',1,[new T.QuaternionKeyframeTrack('Head.quaternion',[0,1],[0,0,0,1,0,0,0,1])])]})
assert.ok(Math.abs(a.height-2)<.01);assert.deepEqual(a.steps,[0,1,2])
const one=spawn(a),two=spawn(a,{height:4}),A=one.userData.sculpt,B=two.userData.sculpt
assert.equal(A.meshes[0].geometry,B.meshes[0].geometry,'shapes are shared');assert.notEqual(A.joint('head'),B.joint('Head'))
assert.ok(Math.abs(B.body.scale.x-2)<.01);assert.notEqual(A.meshes[0].skeleton,B.meshes[0].skeleton)
A.play('BEND',{once:true});A.step(5);assert.ok(A.joint('head').rotation.z>1.5,'the clip plays and holds');assert.ok(B.joint('head').rotation.z===0)
A.play('idle',{fade:.1});A.step(.05);A.step(.2);assert.ok(Math.abs(A.joint('head').rotation.z)<.01);assert.equal(A.play('missing'),null)
const seen=s=>s.meshes.filter(m=>m.visible).map(m=>m.name).join()
A.far(2,2);assert.equal(seen(A),'Body');A.far(25,2);assert.equal(seen(A),'Body_lod1');A.far(90,2);assert.equal(seen(A),'Body_lod2');A.far(2,0);assert.equal(seen(A),'Body_lod1')
const cool=A.meshes[0].material;one.userData.flash(.5);assert.notEqual(A.meshes[0].material,cool);assert.equal(B.meshes[0].material,cool,'only the struck one flashes');one.userData.flash(0);assert.equal(A.meshes[0].material,cool)
assert.equal(ready('nothing.glb'),null)
console.log('Sculpted models passed')
