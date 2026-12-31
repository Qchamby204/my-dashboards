# Shared steps for generated models: load, view, slim, bake.
import bpy,bmesh,numpy as np,math
from mathutils import Vector,Matrix
def clear():bpy.ops.wm.read_factory_settings(use_empty=True)
def only(*o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in o:x.select_set(True)
    bpy.context.view_layer.objects.active=o[0]
def load(f):
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);new=[o for o in bpy.data.objects if o not in old];ms=[o for o in new if o.type=='MESH' and o.name!='Icosphere']
    for o in ms:
        m=o.matrix_world.copy();o.parent=None;o.matrix_world=m
    only(*ms)
    if len(ms)>1:bpy.ops.object.join()
    o=bpy.context.object;o.modifiers.clear();bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);return o
def co(o):a=np.empty(len(o.data.vertices)*3,'f4');o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def setco(o,a):o.data.vertices.foreach_set('co',np.asarray(a,'f4').ravel());o.data.update()
import os
V_='/tmp/hf/_v%d.png'%os.getpid()
def view(path,o,angles=((0,8),(90,8),(180,8),(35,15)),res=520,look=None,span=None,samples=8):
    """One strip of pictures; angle 0 is the front."""
    from PIL import Image
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=samples;S.cycles.device='CPU';S.cycles.use_denoising=False;S.view_settings.view_transform='Standard'
    w=S.world or bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,.9,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
    c=co(o);lo,hi=c.min(0),c.max(0);look=Vector(look if look is not None else (lo+hi)/2);span=span or float(max(hi-lo))*1.08
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);cam.data.type='ORTHO';cam.data.ortho_scale=span;S.camera=cam;S.render.resolution_x=S.render.resolution_y=res
    sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));S.collection.objects.link(sun);sun.data.energy=2.2;sun.data.angle=.2
    ims=[]
    for a,e in angles:
        a,e=math.radians(a),math.radians(e);d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)));cam.location=look+d*span*4;cam.data.clip_end=span*20;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
        sun.rotation_euler=(-(d+Vector((-.5,0,.8)))).to_track_quat('-Z','Y').to_euler();S.render.filepath=V_;bpy.ops.render.render(write_still=True);ims.append(Image.open(V_).convert('RGB').copy())
    s=Image.new('RGB',(res*len(ims),res))
    for i,m in enumerate(ims):s.paste(m,(i*res,0))
    s.save(path);bpy.data.objects.remove(cam);bpy.data.objects.remove(sun)
def slim(high,tris,name='Body'):
    only(high);bpy.ops.object.duplicate();o=bpy.context.object;o.name=o.data.name=name
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=float(max(high.dimensions))*2e-5);bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    for _ in range(3):
        n=len(o.data.polygons)
        if n<=tris*1.02:break
        m=o.modifiers.new('d','DECIMATE');m.ratio=tris/n;bpy.ops.object.modifier_apply(modifier='d')
    # specks that survived as loose crumbs
    bm=bmesh.new();bm.from_mesh(o.data);seen=set();dead=[]
    for v in bm.verts:
        if v in seen:continue
        isle=[v];seen.add(v)
        for x in isle:
            for e in x.link_edges:
                y=e.other_vert(x)
                if y not in seen:seen.add(y);isle.append(y)
        if len(isle)<12:dead+=isle
    bmesh.ops.delete(bm,geom=dead,context='VERTS');bm.to_mesh(o.data);bm.free();print('slim',len(o.data.polygons),'crumbs',len(dead))
    while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='UVMap');bpy.ops.object.shade_smooth()
    return o
def unwrap(o,margin=.004):
    only(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=margin/2,area_weight=.3);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin=margin,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT')
def paint(high,low,name,size=1024,reach=.02):
    """Carry colour, bumps and shine from the heavy shape to the light one."""
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=4;S.render.bake.use_selected_to_active=True;S.render.bake.cage_extrusion=reach;S.render.bake.max_ray_distance=reach*2.5;S.render.bake.margin=8
    m=bpy.data.materials.new(name);m.use_nodes=True;low.data.materials.clear();low.data.materials.append(m);nt=m.node_tree;p=nt.nodes['Principled BSDF'];imgs={}
    hp=[x for x in high.data.materials[0].node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0];hn=high.data.materials[0].node_tree;out=[n for n in hn.nodes if n.type=='OUTPUT_MATERIAL'][0];surf=hp.outputs[0]
    def feed(k):return hp.inputs[k].links[0].from_socket if hp.inputs[k].links else None
    def go(tag,kind,space):
        im=bpy.data.images.new(name+tag,size,size);im.colorspace_settings.name=space;n=nt.nodes.new('ShaderNodeTexImage');n.image=im;nt.nodes.active=n;only(low);high.select_set(True);bpy.context.view_layer.objects.active=low
        bpy.ops.object.bake(type=kind,use_clear=True);im.filepath_raw=f'/tmp/hf/out/{name}{tag}.png';im.file_format='PNG';im.save();imgs[tag]=n
    go('_n','NORMAL','Non-Color')
    e=hn.nodes.new('ShaderNodeEmission');hn.links.new(e.outputs[0],out.inputs[0]);S.cycles.samples=4;f=feed('Base Color');hn.links.new(f,e.inputs[0]);go('_c','EMIT','sRGB')
    c=hn.nodes.new('ShaderNodeCombineColor');c.inputs[0].default_value=1
    for i,k in((1,'Roughness'),(2,'Metallic')):
        f=feed(k)
        if f:hn.links.new(f,c.inputs[i])
        else:c.inputs[i].default_value=hp.inputs[k].default_value
    hn.links.new(c.outputs[0],e.inputs[0]);go('_r','EMIT','Non-Color');hn.links.new(surf,out.inputs[0])
    nt.links.new(imgs['_c'].outputs[0],p.inputs['Base Color']);s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(imgs['_r'].outputs[0],s.inputs[0]);nt.links.new(s.outputs[1],p.inputs['Roughness']);nt.links.new(s.outputs[2],p.inputs['Metallic'])
    q=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(imgs['_n'].outputs[0],q.inputs['Color']);nt.links.new(q.outputs[0],p.inputs['Normal']);return m
def seg(c,a,b):
    a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((c-a)@d)/max(d@d,1e-9),0,1);return np.linalg.norm(c-a-t[:,None]*d,axis=1)
def weights(o,segs,allow=None,power=5,rounds=12,most=4):
    """Nearest bone wins, softened along the skin. segs: name -> (from,to,radius). allow(name,co) -> multiplier."""
    c=co(o).astype(float);names=list(segs);D=np.stack([np.maximum(seg(c,*segs[n][:2])/segs[n][2],1e-3) for n in names],1);W=D**-power
    if allow:
        for i,n in enumerate(names):W[:,i]*=allow(n,c)
    W/=W.sum(1,keepdims=True)+1e-12
    e=np.empty(len(o.data.edges)*2,'i4');o.data.edges.foreach_get('vertices',e);e=e.reshape(-1,2);n=len(c)
    # seams split points in two; they must move as one
    _,same=np.unique(np.round(c,5),axis=0,return_inverse=True);same=same.ravel();e=same[e];k=same.max()+1;w=np.zeros((k,len(names)));w[same]=W;deg=np.bincount(e.ravel(),minlength=k)[:,None]
    for _ in range(rounds):
        s=np.zeros_like(w);np.add.at(s,e[:,0],w[e[:,1]]);np.add.at(s,e[:,1],w[e[:,0]]);w=np.where(deg>0,.5*w+.5*s/np.maximum(deg,1),w)
    W=w[same];cut=np.sort(W,1)[:,-most][:,None];W=np.where(W>=np.maximum(cut,.02),W,0);W/=W.sum(1,keepdims=True)
    o.vertex_groups.clear()
    for i,nm in enumerate(names):
        g=o.vertex_groups.new(name=nm)
        for v in np.nonzero(W[:,i])[0]:g.add([int(v)],float(W[v,i]),'REPLACE')
    return names,W
def frames(j):
    """Joint frames as the game draws a hero: +Y back up the limb, +Z forward."""
    N=lambda v:v/np.linalg.norm(v);V=lambda *a:np.array(a,float);out={};dn,fw=V(0,0,-1),V(0,-1,0)
    def fr(h,down,f):
        y=-N(down);z=N(f-y*np.dot(f,y));return np.stack([np.cross(y,z),y,z],1),h
    for n in('hips','torso','head','cape'):out[n]=fr(j[n],dn,fw)
    for s in'LR':
        a,b=j['elbow'+s]-j['arm'+s],j['hand'+s]-j['elbow'+s];h=b-N(a)*np.dot(b,N(a));h=N(h) if np.linalg.norm(h)>.03 else fw
        out['arm'+s]=fr(j['arm'+s],a,h);out['elbow'+s]=fr(j['elbow'+s],b,h);out['hand'+s]=fr(j['hand'+s],b,h)
        out['leg'+s]=fr(j['leg'+s],j['shin'+s]-j['leg'+s],fw);out['shin'+s]=fr(j['shin'+s],j['ankle'+s]-j['shin'+s],fw);out['ankle'+s]=fr(j['ankle'+s],dn,fw)
    return out
HERO=dict(hips=None,torso='hips',head='torso',cape='torso',**{k+s:p+s if p not in('torso','hips') else p for s in'LR' for k,p in(('arm','torso'),('elbow','arm'),('hand','elbow'),('leg','hips'),('shin','leg'),('ankle','shin'))})
def skeleton(objs,parent,fr=None,at=None):
    a=bpy.data.armatures.new('Rig');r=bpy.data.objects.new('Rig',a);bpy.context.collection.objects.link(r);only(r);bpy.ops.object.mode_set(mode='EDIT')
    for n in parent:
        M,h=fr[n] if fr else (np.eye(3),at[n]);e=a.edit_bones.new(n);e.head=Vector(h);e.tail=Vector(np.array(h)+M[:,1]*.1);e.align_roll(Vector(M[:,2]))
        if parent[n]:e.parent=a.edit_bones[parent[n]]
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:o.parent=r;m=o.modifiers.new('Rig','ARMATURE');m.object=r
    return r
def export(f,*o):
    only(*o);bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',use_selection=True,export_animations=False,export_yup=True,export_tangents=False,export_influence_nb=4,export_def_bones=False)
