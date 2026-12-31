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
// Armour from another file, with bones named by another tool, follows the wearer and hides what it covers.
const mh=new T.Bone(),mk=new T.Bone();mh.name='mixamorigHips';mk.name='mixamorigHead';mh.position.y=0;mk.position.y=1;mh.add(mk)
const kit=new T.Group();kit.add(mh);kit.updateMatrixWorld(true)
for(const name of ['Plate','Plate_lod1']){const m=new T.SkinnedMesh(geo,new T.MeshStandardMaterial());m.name=name;m.bind(new T.Skeleton([mh,mk],[new T.Matrix4(),new T.Matrix4().makeTranslation(0,-1,0)]),new T.Matrix4());kit.add(m)}
const nod=new T.AnimationClip('Nod',1,[new T.QuaternionKeyframeTrack('mixamorigHead.quaternion',[0,1],[0,0,0,1,0,0,.7071,.7071]),new T.VectorKeyframeTrack('mixamorigHead.position',[0,1],[0,9,0,0,9,0])])
const plate=prepare({scene:kit,animations:[nod]})
A.far(2,2);assert.equal(A.wear('chest',plate,{hide:['Body']}),true);assert.equal(seen(A),'chest Plate')
assert.equal(A.meshes.find(m=>m.name==='chest Plate').skeleton.bones[1],A.joint('Head'),'armour moves on the wearer’s own bones')
A.far(90,2);assert.equal(seen(A),'chest Plate_lod1','the lightest copy it has');A.wear('chest',null);A.far(2,2);assert.equal(seen(A),'Body');assert.equal(A.meshes.length,3)
const sword=prepare({scene:new T.Group().add(Object.assign(new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()),{name:'Sword'})),animations:[]})
A.wear('weapon',sword,{joint:'mixamorig:Head'});assert.equal(seen(A),'Body,weapon Sword');assert.equal(A.wear('weapon',sword,{joint:'Tail'}),false)
// One set of animations serves another body: turns are copied, the lender's proportions are not.
const lent=spawn(a,{moves:plate}).userData.sculpt;lent.play('nod',{once:true});lent.step(3);assert.ok(lent.joint('head').rotation.z>1.5);assert.equal(lent.joint('head').position.y,1)
assert.equal(ready('nothing.glb'),null)
console.log('Sculpted models passed')
