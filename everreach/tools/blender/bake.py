# Low version, unwrap, painted bake, skeleton and export.
from gear import *
import look
ZONE=dict(a=.35,b=.65)      # the red of the shine picture: 0 skin, .35 first dye, .65 second dye, 1 fixed
def bake(b,name,size=1024,tris=17000,scale_head=1.7,samples=5,keep=('skin','eyes'),bones=None,groups=None,heft=None,rigging=None):
    if heft!=0:bulk(b,HEFT if heft is None else heft)
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=samples;S.cycles.use_denoising=False;S.cycles.device='CPU'
    S.world=S.world or bpy.data.worlds.new('w')
    src=[q for q in PIECES if not q.mirror];dup=[q for q in PIECES if q.mirror]
    objs=dict(zip([id(q) for q in src],show(src)))
    total=sum(len(o.data.loop_triangles) if o.data.calc_loop_triangles() is None else 0 for o in objs.values())
    total2=total+sum(len(objs[id(q.mirror)].data.loop_triangles) for q in dup);base=tris/total2
    for q in src:
        o=objs[id(q)];o.modifiers.clear();n=len(o.data.loop_triangles)
        k=dict(skin=3.0,eyes=30,brow=1.6,scalp=.8,lock=1.1,foot=1.4,cape=1.0).get(q.name,1.0)
        r=min(1,base*k*getattr(q,'keep',1)*{'fauld':1.7,'gorget':1.5,'lame':1.5,'mane':.7,'strand':.6,'cape':1.5}.get(q.name,1))
        if n*r<60:r=min(1,60/n)
        if r<1:
            m=o.modifiers.new('d','DECIMATE');m.ratio=r;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
    # one mesh from here on; each face remembers its piece for paint density and mirroring
    mir={id(q.mirror) for q in dup}
    for q in src:
        o=objs[id(q)];me=o.data;n=len(me.polygons)
        f={'skin':scale_head,'eyes':1.9,'brow':1.5,'scalp':.5,'lock':.8,'shirt':.85,'cape':.7,'mane':.5,'strand':.55,'ray':.6,'rayin':.5,'helm':1.25,'lion':1.1,'robe':1.3,'halo':.8,'bell':.7,'tab':1.1,'pane':.9,'icicle':.6,'hood':.7,'bodice':.7,'sleeve':.7,'thigh':.35,'calf':.35,'coat':.4,'coat2':1}.get(q.name,1.0)*getattr(q,'paint',1)
        x=me.attributes['dens'];y=np.empty(n,'f4');x.data.foreach_get('value',y);x.data.foreach_set('value',y*f);x=me.attributes.new('crown','INT','FACE');x.data.foreach_set('value',[int(q.crown)]*n);x=me.attributes.new('twin','INT','FACE');x.data.foreach_set('value',[int(id(q) in mir)]*n)
    order=list(objs.values());bpy.ops.object.select_all(action='DESELECT')
    for o in order:o.select_set(True)
    bpy.context.view_layer.objects.active=order[0];bpy.ops.object.join();o=bpy.context.object;order=[o];me=o.data
    if not me.uv_layers:me.uv_layers.new(name='UVMap')
    def edit(fn):
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');fn();bpy.ops.object.mode_set(mode='OBJECT')
    def uvs():a=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].uv.foreach_get('vector',a);return a.reshape(-1,2)
    own=uvs();edit(lambda:bpy.ops.uv.smart_project(angle_limit=math.radians(64),island_margin=.001))
    def put(a):me.uv_layers[0].uv.foreach_set('vector',a.astype('f4').ravel());me.update()
    dens=np.empty(len(me.polygons),'f4');me.attributes['dens'].data.foreach_get('value',dens);tot=np.empty(len(me.polygons),int);me.polygons.foreach_get('loop_total',tot);ld=np.repeat(dens,tot)
    # true surface scale: smart project keeps world proportions, so only the wanted density is applied
    a_=uvs();ts=np.empty(len(me.polygons),int);me.polygons.foreach_get('loop_start',ts);ar=np.empty(len(me.polygons),'f4');me.polygons.foreach_get('area',ar)
    def parea(a):return np.array([abs(sum(a[s0+i][0]*a[s0+(i+1)%t0][1]-a[s0+(i+1)%t0][0]*a[s0+i][1] for i in range(t0)))/2 for s0,t0 in zip(ts,tot)])
    k_=math.sqrt(ar.sum()/parea(a_).sum());a_=a_*k_;mine=np.repeat([own[s0:s0+t0].min()>-5 for s0,t0 in zip(ts,tot)],tot);a_[mine]=own[mine];print('own',mine.mean());put(a_*ld[:,None])
    def pk():bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,margin=.003,shape_method='AABB')
    edit(pk);a_=uvs();print('packed',a_.min(0),a_.max(0))
    copies=[]
    if dup:
        c=o.copy();c.data=o.data.copy();bpy.context.collection.objects.link(c);m2=c.data
        v_=np.empty(len(m2.vertices)*3);m2.vertices.foreach_get('co',v_);v_=v_.reshape(-1,3)*V(-1,1,1);m2.vertices.foreach_set('co',v_.ravel())
        names=[g.name for g in c.vertex_groups]
        for g in c.vertex_groups:g.name='t'+g.name
        for g,n in zip(c.vertex_groups,names):g.name=BONES[SWAP[BONES.index(n)]] if bones is None else n
        bm=bmesh.new();bm.from_mesh(m2);l=bm.faces.layers.int['twin'];bmesh.ops.delete(bm,geom=[f for f in bm.faces if not f[l]],context='FACES');bmesh.ops.reverse_faces(bm,faces=bm.faces[:]);bm.to_mesh(m2);bm.free();copies=[c]
    imgs={}
    def run(tag,mats,kind='EMIT',space='sRGB'):
        im=bpy.data.images.new(name+tag,size,size,float_buffer=False);im.colorspace_settings.name=space;imgs[tag]=im
        for m in mats:
            n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
        bpy.ops.object.select_all(action='DESELECT')
        for o in order:o.select_set(True)
        bpy.context.view_layer.objects.active=order[0]
        bpy.ops.object.bake(type=kind,margin=6,use_clear=True);im.filepath_raw=f'/tmp/work/out/{name}{tag}.png';im.file_format='PNG';im.save()
        for m in mats:
            nt=m.node_tree;nt.nodes.remove(nt.nodes.active)
    # hair is held clear of the face while painting, so a helm never uncovers its shadow
    def lift(z):
        me=order[0].data;n=len(me.polygons);x=np.empty(n,'i4');me.attributes['crown'].data.foreach_get('value',x);vi=np.unique([v for p,c in zip(me.polygons,x) if c for v in p.vertices]).astype(int)
        if len(vi):co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);co[vi,2]+=z;me.vertices.foreach_set('co',co.ravel());me.update()
    lift(5)
    used={m for o in order for m in o.data.materials}
    run('_c',used)
    for m in used:
        nt=m.node_tree;out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0];m['old']=out.inputs[0].links[0].from_node.name;nt.links.new(nt.nodes['relief'].outputs[0],out.inputs[0])
    S.cycles.samples=2;run('_n',used,'NORMAL','Non-Color')
    RM=dict(metal=(.42,.35),gold=(.40,.3),leather=(.68,0),cloth=(.92,0),skin=(.62,0),hair=(.6,0),eye=(.18,0),gem=(.2,0),wood=(.8,0),fur=(.9,0))
    for m in used:
        nt=m.node_tree;out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0];r,k=RM[m.name[6:].split(':')[0].split('@')[0]];e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(0 if m.name[6:]=='skin' else ZONE.get(m.name[6:].partition(':')[0].partition('@')[2],1),r,k,1);nt.links.new(e.outputs[0],out.inputs[0])
    S.cycles.samples=1;run('_r',used,'EMIT','Non-Color')
    for m in used:
        nt=m.node_tree;out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0];nt.links.new(nt.nodes['glow'].outputs[0],out.inputs[0])
    run('_e',used);lit=any(np.any(q.glow) for q in PIECES) or any(q.art is not None for q in PIECES)
    lift(-5)
    # one mesh, one material
    bpy.ops.object.select_all(action='DESELECT')
    for o in order+copies:o.select_set(True)
    bpy.context.view_layer.objects.active=order[0];bpy.ops.object.join();o=bpy.context.object;o.name='Body';o.data.name='Body'
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;p=nt.nodes['Principled BSDF'];
    def tex(t,sp):n=nt.nodes.new('ShaderNodeTexImage');n.image=imgs[t];return n
    nt.links.new(tex('_c',0).outputs[0],p.inputs['Base Color']);sp=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(tex('_r',0).outputs[0],sp.inputs[0]);nt.links.new(sp.outputs[1],p.inputs['Roughness']);nt.links.new(sp.outputs[2],p.inputs['Metallic'])
    nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tex('_n',0).outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],p.inputs['Normal'])
    if lit:nt.links.new(tex('_e',0).outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=1
    while len(o.data.uv_layers)>1:o.data.uv_layers.remove(o.data.uv_layers[1])
    o.data.materials.clear();o.data.materials.append(m);o.data.polygons.foreach_set('material_index',[0]*len(o.data.polygons))
    while o.data.color_attributes:o.data.color_attributes.remove(o.data.color_attributes[0])
    rig(b,o,*(rigging or ()))
    if any(q.crown for q in PIECES):
        n=len(o.data.polygons);x=np.empty(n,'i4');o.data.attributes['crown'].data.foreach_get('value',x)
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.mesh.select_mode(type='FACE');bpy.ops.object.mode_set(mode='OBJECT')
        o.data.polygons.foreach_set('select',x.astype(bool));bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='SELECTED');bpy.ops.object.mode_set(mode='OBJECT')
        for z in bpy.context.selected_objects:
            if z!=o and z.type=='MESH':z.name='Crown';z.data.name='Crown'
    return o
def frames(b):
    """Joint frames as the game draws them: +Y runs back up the limb, +Z forward."""
    j=b.j;out={}
    def fr(h,down,fwd):
        y=-nrm(down);z=nrm(fwd-y*np.dot(fwd,y));x=np.cross(y,z);return np.stack([x,y,z],1),h   # columns
    dn=V(0,0,-1);fw=V(0,-1,0)
    for n in('hips','torso','head','cape'):out[n]=fr(j[n],dn,fw)
    for s in 'LR':
        ad=j['elbow'+s]-j['arm'+s];ed=j['hand'+s]-j['elbow'+s]
        # the elbow folds toward the way the forearm already leans
        hinge=nrm(ed-nrm(ad)*np.dot(ed,nrm(ad)))
        out['arm'+s]=fr(j['arm'+s],ad,hinge);out['elbow'+s]=fr(j['elbow'+s],ed,hinge-0);out['hand'+s]=fr(j['hand'+s],ed,hinge)
        out['leg'+s]=fr(j['leg'+s],j['shin'+s]-j['leg'+s],fw);out['shin'+s]=fr(j['shin'+s],j['ankle'+s]-j['shin'+s],fw);out['ankle'+s]=fr(j['ankle'+s],dn,fw)
    return out
PARENT=dict(hips=None,torso='hips',head='torso',cape='torso',**{k+s:p+s if p not in('torso','hips') else p for s in 'LR' for k,p in(('arm','torso'),('elbow','arm'),('hand','elbow'),('leg','hips'),('shin','leg'),('ankle','shin'))})
def rig(b,o,fr=None,parent=PARENT):
    fr=fr or frames(b);a=bpy.data.armatures.new('Rig');r=bpy.data.objects.new('Rig',a);bpy.context.collection.objects.link(r)
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=r;r.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    for n in parent:
        M,h=fr[n];e=a.edit_bones.new(n);e.head=Vector(h);e.tail=Vector(h+M[:,1]*.1);e.align_roll(Vector(M[:,2]))
        if parent[n]:e.parent=a.edit_bones[parent[n]]
    bpy.ops.object.mode_set(mode='OBJECT');o.parent=r;m=o.modifiers.new('Rig','ARMATURE');m.object=r
def export(name):
    import os
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.context.scene.objects:
        if o.name in('Body','Rig','Crown'):o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'/tmp/work/out/{name}.glb',export_format='GLB',use_selection=True,export_animations=False,export_yup=True,export_apply=False,export_tangents=False,export_influence_nb=4,export_def_bones=False)
