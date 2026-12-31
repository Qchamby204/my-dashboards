# python prop.py RAW NAME TURN SIZE AXIS TRIS [size]: a still prop, base at the origin, facing the viewer, metres
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import *
raw,name=sys.argv[1:3];turn,size=map(float,sys.argv[3:5]);ax='xyz'.index(sys.argv[5]);tris=int(sys.argv[6]);px_=int(sys.argv[7]) if len(sys.argv)>7 else 1024
clear();h=load(raw);c=co(h).astype(float);a=math.radians(turn);c=c@np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]).T
c*=size/(c[:,ax].max()-c[:,ax].min());c[:,2]-=c[:,2].min();c[:,:2]-=(c[:,:2].min(0)+c[:,:2].max(0))/2;setco(h,c)
o=slim(h,tris);unwrap(o);mt=paint(h,o,name,px_,.01*size);bpy.data.objects.remove(h);LIT={'prop-smithy':[(22,16,.75,.75,1)],'prop-lamp':[(42,16,.35,.85,1)],'landmark-copperwood':[(34,12,.7,.92,1)],'landmark-frostmere':[(198,14,.6,.75,1)],'landmark-starfall':[(44,14,.12,.95,1)],'landmark-goldsteppe':[(38,12,.8,.96,.8)],'landmark-thornwild':[(120,24,.6,.75,1)],'landmark-ashenrift':[(22,18,.8,.7,1)],'landmark-dawnspire':[]}.get(name)
tone(mt,gamma=float(sys.argv[8]) if len(sys.argv)>8 else .85,gain=1.0,rough=(.5,1),metal=.3,glow=hues(LIT) if LIT else None,strength=1.4)
o.name=o.data.name=name;bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/hf/out/{name}.blend');export(f'/tmp/hf/out/{name}.glb',o)
view(f'/tmp/hf/out/{name}.png',o,((0,8),(90,8),(180,8),(35,20)),520,samples=6);print('ok',name,len(o.data.polygons),(c.max(0)-c.min(0)).round(2))
