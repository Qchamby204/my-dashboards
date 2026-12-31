from winter import *
bpy.ops.wm.read_factory_settings(use_empty=True)
k=sys.argv[1];b=Body(W,1.0,heroic);F=base(b,hideplate);q=PIECES[0];h=q.w[:,[BONES.index('handL'),BONES.index('handR')]].sum(1)>.5;q.col[h]=hexc('#3a2f33')
globals()[k](b);print(sum(len(q.f) for q in PIECES)*2,'tris');show(PIECES)
for n,t,d,y,p in [('a',(0,0,1.05),4.9,28,5),('b',(0,0,1.05),4.9,205,5),('c',(0,-.05,1.62),2.1,20,3)]:look.studio(f'/tmp/work/{k}_{n}.png',t,d,y,p,(900,1100),samples=10)
