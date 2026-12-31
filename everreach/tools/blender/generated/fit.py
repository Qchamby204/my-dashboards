# python fit.py : gives each building its size in metres. s fits the walls into the town's solid circle, then it may stretch up to a sixth taller
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *
T=dict(l.split(':') for l in sys.argv[1].split(';'))
for n,v in T.items():
    solid,H,reach=map(float,v.split(','));bpy.ops.wm.open_mainfile(filepath=f'/tmp/hf/out/h-{n}.blend');o=bpy.data.objects['Body'];s=solid*1.12/reach;t=min(1.18,max(1,H/(2*s)));c=co(o)*np.array([s,s,s*t],'f4');setco(o,c);export(f'/tmp/hf/out/m-{n}.glb',o);print('size',n,np.ptp(c,0).round(1),'tall x',round(t,2))
