from bake import *
from sdf import *
from arms import *
from winter import *
import os;os.makedirs('/tmp/work/out',exist_ok=True)
kind=sys.argv[1];bpy.ops.wm.read_factory_settings(use_empty=True)
arm=kind.startswith('arms');b=Body(W,1.0,heroic)
if not arm:
    F=base(b,hide if kind=='starter' else hideplate)
    if kind!='starter':
        q=PIECES[0];h=q.w[:,[BONES.index('handL'),BONES.index('handR')]].sum(1)>.5;q.col[h]=hexc('#3a2f33')
globals()[kind](b);import time;t=time.time()
o=bake(b,kind,**(dict(heft=0,rigging=ARMS) if arm else {}),tris=int(sys.argv[2]) if len(sys.argv)>2 else 17000);print('baked',time.time()-t);export(kind)
if len(sys.argv)>3:
    if arm:look.studio(f'/tmp/work/out/{kind}_low.png',(0,0,.55),5.2,20,8,(1100,800),samples=12);sys.exit()
    look.studio(f'/tmp/work/out/{kind}_low.png',(0,0,1.05),4.9,28,5,(800,1100),samples=12);look.studio(f'/tmp/work/out/{kind}_close.png',(0,-.05,1.62),2.1,22,4,(800,1100),samples=12)
