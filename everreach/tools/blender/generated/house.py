# python house.py RAW NAME TURN TRIS [glow hue,tol,sat,val,amount;...] : a still building at 2 units tall, door toward the viewer, no shine picture
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import *
raw,name,turn,tris=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]);g=sys.argv[5] if len(sys.argv)>5 else '42,14,.45,.72,.9'
clear();h=load(raw);c=co(h).astype(float);a=math.radians(turn);c=c@np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]).T
c*=2/np.ptp(c[:,2]);c[:,2]-=c[:,2].min();low=c[c[:,2]<.35];c[:,:2]-=(low[:,:2].min(0)+low[:,:2].max(0))/2;setco(h,c)
o=slim(h,tris);unwrap(o);mt=paint(h,o,name,1024,.02);bpy.data.objects.remove(h)
tone(mt,gamma=.85,gain=1.0,rough=(.7,1),metal=0,glow=hues([tuple(map(float,x.split(','))) for x in g.split(';')]) if g!='-' else None,strength=1.4)
o.name=o.data.name='Body';w=c[(c[:,2]>.15)&(c[:,2]<.7)];print('fit',name,'all',np.ptp(c,0).round(2),'walls',np.percentile(np.abs(w[:,:2]),99,axis=0).round(2),'reach',np.percentile(np.linalg.norm(w[:,:2],axis=1),[50,90,99]).round(2),len(o.data.polygons))
bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/hf/out/{name}.blend');export(f'/tmp/hf/out/{name}.glb',o)
view(f'/tmp/hf/out/{name}.png',o,((0,8),(90,8),(180,8),(35,20)),440,samples=4)
