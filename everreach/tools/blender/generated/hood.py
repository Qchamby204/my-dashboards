# python hood.py NAME : one sculpted hood, seated, slimmed, repainted, with lit eyes, on the head and torso joints
import sys;sys.path.insert(0,'/tmp/hf')
from fith import *
from hats import paintmany
from tone import tone,px,put
from mathutils.bvhtree import BVHTree
n=sys.argv[1];f=FIT[n];clear();h=rawhood(n)
c=co(h).astype(float);b=f.get('back',1);m=c[:,1]>.02;c[m,1]=.02+(c[m,1]-.02)*b;setco(h,c)
low=slim(h,f['tris'],'low')
def eyes(o):
    t=BVHTree.FromObject(h,bpy.context.evaluated_depsgraph_get());ray=lambda x,z:(t.ray_cast(Vector((x,-1,z)),Vector((0,1,0)))[0] or Vector((0,-1,0))).y
    e=f['eyes'];zs=np.arange(e['z']-.05,e['z']+.05,.003);parts=[]
    for s in(-1,1):
        z=zs[np.argmax([ray(s*e['x'],z) for z in zs])] if e.get('seek') else e['z'];y=ray(s*e['x'],z);print('eye',s,round(float(z),3),round(y,3))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=5,location=(s*e['x'],y-e.get('out',.0),z));b=bpy.context.object;b.scale=(e['w'],.006,e['h']);b.rotation_euler=(0,s*e['slant'],s*.35);bpy.ops.object.transform_apply(location=False);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);parts.append(b)
    mt=bpy.data.materials.new('eye');mt.use_nodes=True;mt.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(1,0,1,1)
    for b in parts:b.data.materials.append(mt)
    return parts
if 'eyes' in f:
    ps=eyes(h);cp=[]
    for b in ps:
        only(b);bpy.ops.object.duplicate();cp.append(bpy.context.object)
    while cp[0].data.uv_layers and False:pass
    only(h,*ps);bpy.ops.object.join();only(low,*cp);bpy.ops.object.join();low=bpy.context.object
unwrap(low);mt=paintmany(h,low,'hood-'+n,1024,.006);bpy.data.objects.remove(h)
def glow(a):
    q=a[:,:3];r,g,b=q.T;mx=q.max(1);mn=q.min(1);d=np.maximum(mx-mn,1e-6)
    if 'eyes' in f:return ((r>.5)&(b>.5)&(g<.35)).astype(float)
    return np.clip((b-r*1.12)*6,0,1)*np.clip((mx-.38)*3,0,1)
tone(mt,gamma=.85,gain=f.get('gain',1.15),rough=(.45,1),metal=f['metal'],glow=glow,strength=1.5)
s=mt.node_tree.nodes['Principled BSDF'];im=s.inputs['Base Color'].links[0].from_node.image;em=s.inputs['Emission Color'].links[0].from_node.image;E=px(em);A=px(im)
hot=E[:,:3].max(1)>.05
if 'eyes' in f:A[hot,:3]=.9;E[hot,:3]=.9;put(im,A)
else:E[:,:3]=E[:,:3].max(1)[:,None]
put(em,E)
old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath='/tmp/hf/pl/recruit-mage.glb');new=[x for x in bpy.data.objects if x not in old];rg=[x for x in new if x.type=='ARMATURE'][0]
for x in new:
    if x is not rg:bpy.data.objects.remove(x)
print({b.name:tuple(round(v,3) for v in rg.matrix_world@b.head_local) for b in rg.data.bones if b.name.lower() in('head','torso')})
low.name=low.data.name='hood_'+n;low.vertex_groups.clear();c=co(low);k=np.clip((c[:,2]-f['neck'])/.07,0,1)
H=low.vertex_groups.new(name=[b.name for b in rg.data.bones if b.name.lower()=='head'][0]);To=low.vertex_groups.new(name=[b.name for b in rg.data.bones if b.name.lower()=='torso'][0])
for i,v in enumerate(k):
    if v>0:H.add([i],float(v),'REPLACE')
    if v<1:To.add([i],float(1-v),'REPLACE')
low.parent=rg;low.modifiers.new('Rig','ARMATURE').object=rg
view(f'/tmp/hf/out/hood-{n}.png',low,((0,3),(40,10),(90,3),(180,5)),360,samples=4)
bpy.ops.outliner.orphans_purge(do_recursive=True);export(f'/tmp/hf/out/g-hood-{n}.glb',rg,low);print(n,len(low.data.polygons))
