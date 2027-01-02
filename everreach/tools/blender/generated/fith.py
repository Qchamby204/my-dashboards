import sys;sys.path.insert(0,'/tmp/hf')
from gen import *
import json
# name: width across the widest part of the hood (m), share of height where the eyes are, tilt, depth scale, forward shift, up shift
FIT=json.load(open('/tmp/hf/hoodfit.json'))
EYE=np.array([0,-.075,1.80])
def rawhood(n):
    h=load(f'/tmp/hf/rawh/{n}.glb');c=co(h).astype(float);c=np.stack([c[:,1],-c[:,0],c[:,2]],1);f=FIT[n]
    t=math.radians(f['tilt']);R=np.array([[1,0,0],[0,math.cos(t),-math.sin(t)],[0,math.sin(t),math.cos(t)]]);c=c@R.T
    z=c[:,2].min()+f['eye']*np.ptp(c[:,2]);s=c[np.abs(c[:,2]-z)<.03];s=s[np.abs(s[:,0])<f.get('max',1)];w=np.ptp(s[:,0]);k=f['w']/w;mid=np.array([0,(s[:,1].min()+s[:,1].max())/2,z])
    c=(c-mid)*k*np.array([1,f.get('deep',1),f.get('tall',1)])+np.array([0,.0,1.80])+np.array([0,f['y'],f['z']]);setco(h,c);h.name='hood';print(n,c.min(0).round(3),c.max(0).round(3));return h
def skull(race):
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'/tmp/hf/pl/{race}.glb');return [o for o in bpy.data.objects if o not in old]
if __name__=='__main__':
    n,race,body=sys.argv[1:4];clear();h=rawhood(n);l=slim(h,16000,'low');bpy.data.objects.remove(h)
    from gen import *
    raw=load(f'/tmp/hf/rawh/{n}.glb');bpy.data.objects.remove(raw)
    keep=[]
    for f in (race,body):
        for o in skull(f):
            if o.type!='MESH' or '_lod' in o.name or o.name.startswith('Icos'):o.hide_render=True;continue
            print(f,o.name,co(o).min(0).round(3),co(o).max(0).round(3));
            if f==race and o.name.lower().startswith('crown') or (f==race and len(sys.argv)>4):o.hide_render=True
            else:keep.append(o)
    only(l)
    m=bpy.data.materials.new('g');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.18,.16,.22,1);l.data.materials.clear();l.data.materials.append(m)
    view(f'/tmp/hf/out/fit-{n}-{race}.png',l,((0,3),(40,10),(90,3),(180,5)),320,look=(0,0,1.74),span=.85,samples=2)
