# Shared preview: python look.py out.png in.blend|glb  [views]
import bpy,math,sys
from mathutils import Vector
def studio(out,target=(0,0,1.0),dist=5,yaw=25,pitch=8,res=(700,1000),lens=60,samples=24,film='Standard'):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True
    s.render.resolution_x,s.render.resolution_y=res;s.view_settings.view_transform=film
    for o in list(s.objects):
        if o.name.startswith('_st'):bpy.data.objects.remove(o)
    w=s.world or bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
    b=w.node_tree.nodes.get('Background');b.inputs[0].default_value=(.42,.5,.62,1);b.inputs[1].default_value=.65
    def sun(n,rot,e,c):
        l=bpy.data.lights.new('_st'+n,'SUN');l.energy=e;l.color=c;l.angle=.15;o=bpy.data.objects.new('_st'+n,l);o.rotation_euler=[math.radians(r) for r in rot];s.collection.objects.link(o)
    sun('k',(50,0,35),3.2,(1,.93,.8));sun('r',(-60,0,-20),1.6,(.75,.85,1))
    c=bpy.data.cameras.new('_stc');c.lens=lens;o=bpy.data.objects.new('_stc',c);s.collection.objects.link(o);s.camera=o
    y,p=math.radians(yaw),math.radians(pitch);t=Vector(target)
    o.location=t+Vector((math.sin(y)*math.cos(p),-math.cos(y)*math.cos(p),math.sin(p)))*dist
    o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=out;bpy.ops.render.render(write_still=True)
