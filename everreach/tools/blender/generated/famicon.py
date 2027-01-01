# python famicon.py FAMILY... : the six bag pictures of a weapon family, packed four across as arms-FAMILY.webp
import sys;sys.path.insert(0,'/tmp/hf')
from famsplit import *
from PIL import Image,ImageFilter
yy,xx=np.mgrid[0:168,0:168]/167*2-1;g=np.clip(1-np.hypot(xx,yy)/1.25,0,1)[...,None]**1.2
BACK=Image.fromarray((np.array([21,22,28])*(1-g)+np.array([88,46,128])*g).astype('u1')).convert('RGBA')
for fam in sys.argv[1:]:
    sheet=Image.new('RGBA',(672,336),(13,24,32,255))
    for j,kind in enumerate(KINDS):
        clear();o=piece(fam,kind);c=co(o).astype(float);c=np.stack([c[:,1],-c[:,0],c[:,2]],1)
        for m in o.data.materials:
            p=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]
            for l in list(p.inputs['Roughness'].links):m.node_tree.links.remove(l)
            p.inputs['Roughness'].default_value=.5
            # the light in the weapon shines in the picture too
            t=p.inputs['Base Color'].links[0].from_socket;m.node_tree.links.new(t,p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=.35
        if kind in('staff','hammer','axe'):c[:,2]=np.where(c[:,2]<0,c[:,2]*.6,c[:,2])
        if kind=='staff':c[:,2]=np.where(c[:,2]<.12,(c[:,2]-.12)*.6+.12,c[:,2])
        a=math.radians(34 if kind=='bow' else 38);R=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]);t=math.radians(14);T=np.array([[math.cos(t),-math.sin(t),0],[math.sin(t),math.cos(t),0],[0,0,1]])
        c=c@T.T@R.T;c-=(c.min(0)+c.max(0))/2;c/=max(np.ptp(c[:,0]),np.ptp(c[:,2]));setco(o,c)
        S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=16;S.cycles.device='CPU';S.cycles.use_denoising=False;S.view_settings.view_transform='Standard';S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
        w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.86,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.2
        cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);cam.data.type='ORTHO';cam.data.ortho_scale=1.1;S.camera=cam;cam.location=(0,-5,0);cam.rotation_euler=(math.pi/2,0,0);S.render.resolution_x=S.render.resolution_y=256
        sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));S.collection.objects.link(sun);sun.data.energy=3.8;sun.rotation_euler=(math.radians(50),math.radians(-35),0)
        f=f'/tmp/hf/out/ic-{fam}-{kind}.png';S.render.filepath=f;bpy.ops.render.render(write_still=True);im=Image.open(f).convert('RGBA').resize((156,156),Image.LANCZOS);tile=BACK.copy()
        for q in((im.transpose(Image.FLIP_LEFT_RIGHT),im) if kind=='knives' else (im,)):
            sh=Image.new('RGBA',(168,168));sh.paste((0,0,0,190),(9,10),q.getchannel('A'));tile=Image.alpha_composite(tile,sh.filter(ImageFilter.GaussianBlur(2.5)));top=Image.new('RGBA',(168,168));top.paste(q,(6,6));tile=Image.alpha_composite(tile,top)
        sheet.paste(tile,(j%4*168,j//4*168))
    sheet.convert('RGB').save(f'/tmp/hf/out/arms-{fam}.webp',quality=90);print('ICONS',fam)
