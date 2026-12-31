# python head.py RAW NAME [turn] : a generated bust becomes the game's head file.
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *
raw,name=sys.argv[1:3];turn=float(sys.argv[3]) if len(sys.argv)>3 else -90
from PIL import Image
clear();h=load(raw);c=co(h);a=math.radians(turn);R=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]);c=c@R.T
np.save('/tmp/hf/_c.npy',c)
# stand it where the old face stood: crown of the skull, chin and width decide the size
import json;P=json.load(open('/tmp/hf/heads.json')).get(name,{});tall=P.get('tall',.463);top=P.get('top',2.0);k=tall/(c[:,2].max()-c[:,2].min());c=c*k;c[:,2]+=top-c[:,2].max();mid=c[(c[:,2]>1.72)];c[:,0]-=(mid[:,0].min()+mid[:,0].max())/2
c[:,1]+=P.get('front',-.215)-c[(np.abs(c[:,0])<.03)&(c[:,2]>1.75)&(c[:,2]<1.9)][:,1].min()
setco(h,c);print('box',c.min(0),c.max(0))
o=slim(h,P.get('tris',5400));unwrap(o);paint(h,o,name,1024,.004);h.hide_render=True;view(f'/tmp/hf/out/{name}.png',o,res=560)
bpy.data.objects.remove(h);bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.file.pack_all()
g=o.vertex_groups.new(name='head');g.add(range(len(o.data.vertices)),1,'REPLACE')
bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/hf/out/{name}.blend')
