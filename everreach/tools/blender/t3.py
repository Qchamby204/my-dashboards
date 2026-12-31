from cinder import *
from sets import *
from heavens import *
from cuts import *
bpy.ops.wm.read_factory_settings(use_empty=True)
k=sys.argv[1];b=Body(W,1.0,heroic);hz=b.j['head'][2];st=k in('starter','robe_starter');skin(b,lambda p,d:d=='head' or p[2]>hz-.055 or (hide if st else lambda p,d:d[:4]!='hand')(p,d))
globals()[k](b);print(sum(len(q.f) for q in PIECES)*2,'tris');show(PIECES)
for n,t,d,y,p in [('a',(0,0,1.05),4.9,28,5),('b',(0,0,1.05),4.9,205,5),('c',(0,-.05,1.62),2.1,20,3)]:look.studio(f'/tmp/work/{k}_{n}.png',t,d,y,p,(900,1100),samples=10)
