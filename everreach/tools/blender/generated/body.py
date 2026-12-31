# python body.py RAW NAME TURN HEIGHT TRIS [size] : slim, repaint, and draw measuring views
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *
raw,name=sys.argv[1:3];turn,tall,tris=map(float,sys.argv[3:6]);size=int(sys.argv[6]) if len(sys.argv)>6 else 1024
clear();h=load(raw);c=co(h);a=math.radians(turn);c=c@np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]).T
k=tall/(c[:,2].max()-c[:,2].min());c*=k;c[:,2]-=c[:,2].min();c[:,:2]-=(c[:,:2].min(0)+c[:,:2].max(0))/2;setco(h,c)
o=slim(h,int(tris));unwrap(o);paint(h,o,name,size,.006*tall)
bpy.data.objects.remove(h);bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=f'out/{name}.blend')
span=float(max(c.max(0)-c.min(0)))*1.08;look=(0,0,(c[:,2].max())/2);view(f'out/{name}.png',o,((0,0),(90,0),(180,8),(35,15)),700,look,span)
from PIL import Image,ImageDraw
im=Image.open(f'out/{name}.png');d=ImageDraw.Draw(im);s=700/span
step=.1 if span<2.6 else .2
for n in range(-40,41):
    v=n*step
    for ox in(0,700):
        x=ox+350+v*s
        if ox<=x<ox+700:d.line((x,0,x,700),fill=(255,0,0) if n==0 else (255,255,0) if n%5==0 else (90,110,140));d.text((x+1,2),f'{v:.1f}',fill=(200,0,0))
        z=350-(v-look[2])*s
        if 0<=z<700:d.line((ox,z,ox+700,z),fill=(255,255,0) if n%5==0 else (90,110,140));d.text((ox+2,z-10),f'{v:.1f}',fill=(200,0,0))
im.crop((0,0,1400,700)).save(f'out/{name}-grid.png');im.close();print('ok',name,len(o.data.polygons),c.min(0),c.max(0))
