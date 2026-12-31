# python facefit.py BLEND RACE  (SHE=1 for a woman) -> out/head-NAME.glb
# Fits a generated head to the game's skeleton: hair, long ears and horns go to Crown so a closed helm can
# hide them, a plain scalp closes the skull beneath, and the neck follows the body.
from bake import *
from heads import *
import heads,json,os
src,i=sys.argv[1],int(sys.argv[2]);n='head-'+RACES[i]['name']+('-w' if SHE else '')
opt=dict(line=1.862,nape=1.70,ear=.150,foot=1.67,flare=.16,tidy=False,hair=None,scales=False)
cfg=os.path.join(os.path.dirname(os.path.abspath(__file__)),'faces.json')
if os.path.exists(cfg):opt.update(json.load(open(cfg)).get(n,{}))
bpy.ops.wm.read_factory_settings(use_empty=True);PIECES.clear();b=head(i);PIECES.clear()
with bpy.data.libraries.load(src,link=False) as(a,c):c.objects=[x for x in a.objects if x.startswith('Body')][:1];c.images=a.images
o=c.objects[0];bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.name='Body';me=o.data;me.name='Body'
im={x.name[-2:]:x for x in c.images if x}
px=np.empty(im['_c'].size[0]*im['_c'].size[1]*4,'f4');im['_c'].pixels.foreach_get(px);px=px.reshape(im['_c'].size[1],im['_c'].size[0],4)[...,:3]
P=np.array([v.co for v in me.vertices]);uv=me.uv_layers[0].data
# the neck widens at its foot, so it sits outside the body's own
w_=1-sm(1.60,1.70,P[:,2])+2.6*(1-sm(1.545,1.625,P[:,2]))*(1-sm(-.03,.03,P[:,1]));yc=(P[P[:,2]<1.66][:,1].min()+P[P[:,2]<1.66][:,1].max())/2;P[:,0]*=1+opt['flare']*w_;P[:,1]=yc+(P[:,1]-yc)*(1+opt['flare']*w_);me.vertices.foreach_set('co',P.astype('f4').ravel());me.update()
# the flat underside of the bust would show above a collar
bm=bmesh.new();bm.from_mesh(me);bm.normal_update();bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.normal.z<-.45 and f.calc_center_median().z<opt['foot'] and (f.calc_center_median().y>-.10 or f.normal.z<-.8)],context='FACES');
seen=set()
for f in bm.faces[:]:
    if f in seen:continue
    group=[f];seen.add(f)
    for q in group:
        for e in q.edges:
            for h in e.link_faces:
                if h not in seen:seen.add(h);group.append(h)
    mid=np.mean([q.calc_center_median() for q in group],0)
    if len(group)<400:print('loose',len(group),mid.round(2))
    if opt['tidy'] and len(group)<400 and mid[1]>0 and mid[2]<1.72:bmesh.ops.delete(bm,geom=group,context='FACES');break
bm.to_mesh(me);bm.free()
P=np.array([v.co for v in me.vertices]);uv=me.uv_layers[0].data
C=np.array([p.center for p in me.polygons]);U=np.array([np.mean([uv[l].uv for l in p.loop_indices],0) for p in me.polygons])
S_=px.shape[0];tone=px[np.clip((U[:,1]*S_).astype(int),0,S_-1),np.clip((U[:,0]*S_).astype(int),0,S_-1)]
if opt['tidy']:   # bare white patch under the braid, where the painter saw nothing
    bad=(tone.min(1)>.6)&(C[:,2]<1.68)&(C[:,1]>-.06);print('white patch',int(bad.sum()));bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.faces[k] for k in np.nonzero(bad)[0]],context='FACES');bm.to_mesh(me);bm.free()
    P=np.array([v.co for v in me.vertices]);uv=me.uv_layers[0].data;C,U,tone=C[~bad],U[~bad],tone[~bad]
top=C[:,2].max();med=lambda m:np.median(tone[m],0)
hair=np.array(opt['hair']) if opt['hair'] else med(C[:,2]>top-.05)
face_=med((np.abs(C[:,0])<.05)&(C[:,1]<-.12)&(C[:,2]>1.84)&(C[:,2]<1.87));neck=med((C[:,2]<1.66)&(C[:,2]>1.58)&(C[:,1]>-.12))
near_=lambda q:np.linalg.norm(tone-q,axis=1);isn=near_(hair)<np.minimum(near_(face_),near_(neck))
# hairline climbs from the nape to the brow
back=sm(-.13,.02,C[:,1]);line=opt['line']*(1-back)+(opt['nape']+.02)*back
if opt['scales']:isn=C[:,1]>-.07   # scales and horns behind the face count as hair
cr=(isn&(C[:,2]>line))|(C[:,2]>1.93)|(np.abs(C[:,0])>opt['ear'])
print(n,'hair',hair.round(2),'skin',face_.round(2),'neck',neck.round(2),'flesh','#'+''.join('%02x'%int(255*min(1,x)) for x in np.percentile(tone[(np.abs(C[:,0])<.085)&(np.abs(C[:,0])>.02)&(C[:,1]<-.11)&(C[:,2]>1.86)&(C[:,2]<1.90)&~isn|((np.abs(C[:,0])<.09)&(C[:,1]<-.12)&(C[:,2]>1.77)&(C[:,2]<1.81)&~isn)],60,0)),'crown',cr.sum(),'of',len(cr))
for v in o.vertex_groups[:]:o.vertex_groups.remove(v)
g=o.vertex_groups.new(name='head');t=o.vertex_groups.new(name='torso')
for k,z in enumerate(P[:,2]):
    w=float(sm(1.555,1.67,z));g.add([k],max(w,.001),'REPLACE');t.add([k],max(1-w,.001),'REPLACE')
# material as the other faces have it
m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;p=nt.nodes['Principled BSDF']
def tex(t,sp):
    x=nt.nodes.new('ShaderNodeTexImage');x.image=im[t];im[t].colorspace_settings.name=sp;return x
nt.links.new(tex('_c','sRGB').outputs[0],p.inputs['Base Color']);sp=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(tex('_r','Non-Color').outputs[0],sp.inputs[0]);nt.links.new(sp.outputs[1],p.inputs['Roughness']);nt.links.new(sp.outputs[2],p.inputs['Metallic'])
nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tex('_n','Non-Color').outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],p.inputs['Normal'])
me.materials.clear();me.materials.append(m);me.polygons.foreach_set('material_index',[0]*len(me.polygons))
me.polygons.foreach_set('select',cr);bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_mode(type='FACE');bpy.ops.object.mode_set(mode='OBJECT');me.polygons.foreach_set('select',cr)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='SELECTED');bpy.ops.object.mode_set(mode='OBJECT')
crown=[z for z in bpy.context.selected_objects if z!=o][0];crown.name='Crown';crown.data.name='Crown'
# scalp: a low dome just inside the hair, painted with one hair-coloured point of the picture
q=int(np.argmin(near_(hair)*1+9*~cr));su=U[q];K=C[cr&(np.abs(C[:,0])<.14)&(C[:,2]<2.0)];c0=np.array([0,(np.percentile(K[:,1],3)+np.percentile(K[:,1],97))/2,1.80]);R=np.array([.108,(np.percentile(K[:,1],97)-np.percentile(K[:,1],3))/2*.86,.145])
if opt['scales']:c0=np.array([0,-.055,1.77]);R=np.array([.080,.085,.110])
V_=[];F_=[];a_,r_=14,5
for r in range(r_+1):
    for k in range(a_):th=math.pi*.56*r/r_;ph=2*pi*k/a_;V_.append(c0+R*np.array([math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),math.cos(th)]))
F_=[(r*a_+k,(r+1)*a_+k,(r+1)*a_+(k+1)%a_,r*a_+(k+1)%a_) for r in range(r_) for k in range(a_)]
sm_=bpy.data.meshes.new('scalp');sm_.from_pydata([tuple(x) for x in V_],[],F_);l=sm_.uv_layers.new(name=me.uv_layers[0].name)
for x in l.data:x.uv=su
s=bpy.data.objects.new('scalp',sm_);bpy.context.collection.objects.link(s);s.vertex_groups.new(name='head').add(range(len(V_)),1,'REPLACE');sm_.materials.append(m)
bpy.ops.object.select_all(action='DESELECT');s.select_set(True);o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join()
rig(b,o);r=o.parent;crown.parent=r;crown.modifiers.clear();x=crown.modifiers.new('Rig','ARMATURE');x.object=r
os.makedirs('/tmp/work/out',exist_ok=True);export(n)
