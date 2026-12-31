import sys;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import *
n=sys.argv[1];bpy.ops.wm.open_mainfile(filepath=f'/tmp/hf/out/{n}.blend');o=bpy.data.objects['Body'];V=lambda *a:np.array(a,float)
tone(o.data.materials[0],gamma=.95,rough=(.45,1),metal=0)
r=skeleton([o],dict(head=None),fr=dict(head=(np.array([[1,0,0],[0,0,-1],[0,1,0]],float),V(0,-.03,1.693))));
r.data.bones[0].name='head';export(f'/tmp/hf/out/{n}.glb',o,r)
