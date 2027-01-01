# python icon.py NAMES... : a bag picture of each forged weapon, tilted, on a clear ground (out/icon-NAME.png)
import sys;sys.path.insert(0,'/tmp/hf')
from forge import *
for n in sys.argv[1:]:
    f,lit,gilt,w,s,kind=FORGE[n];clear();o=build(w,(f,lit,gilt));c=co(o).astype(float);a=math.radians(-90);c=c@np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]).T
    for m in o.data.materials:
        p=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0];p.inputs['Roughness'].default_value=.5
    # the head of a long weapon matters more than its shaft
    if kind in('staff','hammer','axe'):c[:,2]=np.where(c[:,2]<0,c[:,2]*.62,c[:,2])
    a=math.radians(38);R=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]);t=math.radians(18);T=np.array([[math.cos(t),-math.sin(t),0],[math.sin(t),math.cos(t),0],[0,0,1]])
    c=c@T.T@R.T;c-=(c.min(0)+c.max(0))/2;c/=max(np.ptp(c[:,0]),np.ptp(c[:,2]));setco(o,c)
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=20;S.cycles.device='CPU';S.cycles.use_denoising=False;S.view_settings.view_transform='Standard';S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
    w_=bpy.data.worlds.new('w');S.world=w_;w_.use_nodes=True;w_.node_tree.nodes['Background'].inputs[0].default_value=(.8,.86,1,1);w_.node_tree.nodes['Background'].inputs[1].default_value=1.5
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);cam.data.type='ORTHO';cam.data.ortho_scale=1.1;S.camera=cam;cam.location=(0,-5,0);cam.rotation_euler=(math.pi/2,0,0);S.render.resolution_x=S.render.resolution_y=256
    sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));S.collection.objects.link(sun);sun.data.energy=4.5;sun.rotation_euler=(math.radians(50),math.radians(-35),0)
    S.render.filepath=f'/tmp/hf/out/icon-{n}.png';bpy.ops.render.render(write_still=True);print('icon',n)
