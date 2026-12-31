from bake import *
from sdf import *
from arms import *
from cinder import *
from sets import *
from heavens import *
from weapons import *
from arsenal import *
import os;os.makedirs('/tmp/work/out',exist_ok=True)
kind=sys.argv[1];bpy.ops.wm.read_factory_settings(use_empty=True)
arm=kind.startswith('arms');b=Body(W,1.0,heroic)
if not arm:
    # Bodies stop at the neck: faces are made by headmake.py, one for each ancestry.
    hz=b.j['head'][2]
    skin(b,lambda p,d:d=='head' or p[2]>hz-.055 or (hide if kind in('starter','robe_starter') else lambda p,d:d[:4]!='hand')(p,d))
    if kind not in('starter','robe_starter'):q=PIECES[0];q.col[:]=hexc('#3a2f33');q.mat='leather'
globals()[kind](b);import time;t=time.time()
o=bake(b,kind,**(dict(heft=0,rigging=ARMS) if arm else {}),tris=int(sys.argv[2]) if len(sys.argv)>2 else 17000);print('baked',time.time()-t);export(kind+('-w' if os.environ.get('SHE') else ''))
if len(sys.argv)>3:
    if arm:look.studio(f'/tmp/work/out/{kind}_low.png',(0,0,.55),5.2,20,8,(1100,800),samples=12);sys.exit()
    look.studio(f'/tmp/work/out/{kind}_low.png',(0,0,1.05),4.9,28,5,(800,1100),samples=12);look.studio(f'/tmp/work/out/{kind}_close.png',(0,-.05,1.62),2.1,22,4,(800,1100),samples=12)
