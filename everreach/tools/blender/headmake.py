# python headmake.py all|N  -> out/head-NAME.glb and one line-up picture
from bake import *
from heads import *
import os
os.makedirs('/tmp/work/out',exist_ok=True)
todo=range(9) if sys.argv[1]=='all' else [int(sys.argv[1])]
for i in todo:
    bpy.ops.wm.read_factory_settings(use_empty=True);PIECES.clear();b=head(i);n='head-'+RACES[i]['name']+('-w' if SHE else '');z=b.j['head'][2]
    if len(sys.argv)>2:print(sum(len(q.f) for q in PIECES)*2,'tris');show(PIECES)
    else:bake(b,n,1024,7500,scale_head=2.2);export(n)
    look.studio(f'/tmp/work/out/{n}_v.png',(0,.03,z+.09),1.55,28,4,(520,620),samples=10)
    if len(sys.argv)>2:look.studio(f'/tmp/work/out/{n}_z.png',(0,-.05,z+.12),.95,14,2,(620,620),samples=10)
