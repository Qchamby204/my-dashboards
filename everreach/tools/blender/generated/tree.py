# python tree.py RAW NAME TRIS [gain] [glow hue,tol,sat,val,amount;...] : a tree 2 units tall on its own roots, no bump or shine picture
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import *
raw,name,tris=sys.argv[1],sys.argv[2],int(sys.argv[3]);gain=float(sys.argv[4]) if len(sys.argv)>4 else 1.;g=sys.argv[5] if len(sys.argv)>5 else '-'
clear();h=load(raw);c=co(h).astype(float);c*=2/np.ptp(c[:,2]);c[:,2]-=c[:,2].min();low=c[(c[:,2]>.12)&(c[:,2]<.3)];m=np.median(low[:,:2],0);low=low[np.linalg.norm(low[:,:2]-m,axis=1)<.35];c[:,:2]-=(low[:,:2].min(0)+low[:,:2].max(0))/2;setco(h,c)
o=slim(h,tris);unwrap(o);mt=paint(h,o,name,1024,.03);bpy.data.objects.remove(h)
tone(mt,gamma=.9,gain=gain,rough=(.8,1),metal=0,glow=hues([tuple(map(float,x.split(','))) for x in g.split(';')]) if g!='-' else None,strength=1.2)
nt=mt.node_tree;n=nt.nodes['Principled BSDF'].inputs['Normal']
for l in list(n.links):nt.links.remove(l)
# paint seen through the gaps between leaves is dark: fold the light by height and reach, as real crowns do
o.name=o.data.name='Tree';w=c[(c[:,2]>.15)&(c[:,2]<.6)];print('tree',name,'all',np.ptp(c,0).round(2),'trunk',np.percentile(np.linalg.norm(w[:,:2],axis=1),[50,90]).round(2),len(o.data.polygons))
bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/hf/out/{name}.blend');export(f'/tmp/hf/out/{name}.glb',o)
view(f'/tmp/hf/out/{name}.png',o,((0,8),(90,8),(180,8),(35,-10)),440,samples=4)
