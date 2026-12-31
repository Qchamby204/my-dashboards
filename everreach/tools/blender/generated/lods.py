# python lods.py IN.glb OUT.glb [share=.16] [mid=.4] [far=.14]: gives every shape two lighter copies with a painted corner of their own.
# Trimming a shape across the seams of its picture smears or flattens it. These are cut freely, then repainted from the full shape.
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import px,put
src,dst=sys.argv[1:3];share,mid,far=[float(x) for x in(sys.argv[3:]+['.16','.4','.14'][len(sys.argv)-3:])]
clear();bpy.ops.import_scene.gltf(filepath=src);rig=next((o for o in bpy.data.objects if o.type=='ARMATURE'),None)
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere') or '_lod' in o.name:bpy.data.objects.remove(o)
bpy.ops.outliner.orphans_purge(do_recursive=True)
full=[o for o in bpy.data.objects if o.type=='MESH'];mt=full[0].data.materials[0];nt=mt.node_tree;p=nt.nodes['Principled BSDF']
if len({m for o in full for m in o.data.materials})>1:print("several materials: left alone");sys.exit(3)
def img(k):
    todo=[p.inputs[k]]
    while todo:
        s=todo.pop()
        for l in s.links:
            if l.from_node.type=='TEX_IMAGE':return l.from_node
            todo+=list(l.from_node.inputs)
pics={k:n for k in('Base Color','Roughness','Normal','Emission Color') if (n:=img(k))};S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=1
B=S.render.bake;B.use_selected_to_active=True;B.margin=3;B.use_clear=False
# the full picture moves down to make room for a strip along the top
low=[];cells=[]
for o in full:
    for k,r in((1,mid),(2,far)):
        only(o);bpy.ops.object.duplicate();q=bpy.context.object;q.name=q.data.name=f'{o.name}_lod{k}';bm=bmesh.new();bm.from_mesh(q.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);
        bm.to_mesh(q.data);bm.free()
        for m in list(q.modifiers):q.modifiers.remove(m)
        if not rig:
            # far off, a still thing is one closed solid: no chains, no gaps, every triangle spent on the outline
            m=q.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=(.012 if k==1 else .022)*max(o.dimensions);bpy.ops.object.modifier_apply(modifier='r')
            bm=bmesh.new();bm.from_mesh(q.data);bmesh.ops.triangulate(bm,faces=bm.faces);seen=set();dead=[]
            for v in bm.verts:
                if v in seen:continue
                isle=[v];seen.add(v)
                for x_ in isle:
                    for e_ in x_.link_edges:
                        y_=e_.other_vert(x_)
                        if y_ not in seen:seen.add(y_);isle.append(y_)
                if np.ptp(np.array([w_.co for w_ in isle]),0).max()<(.05 if k==1 else .2)*max(o.dimensions):dead+=isle
            bmesh.ops.delete(bm,geom=dead,context='VERTS');bm.to_mesh(q.data);bm.free()
        want=min(len(o.data.polygons)*r,len(q.data.polygons));m=q.modifiers.new('d','DECIMATE');m.ratio=want/len(q.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
        for near in(.01,.02,.035,.05):
            if len(q.data.polygons)<want*1.25 or rig:break
            bm=bmesh.new();bm.from_mesh(q.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=near*max(o.dimensions));bm.to_mesh(q.data);bm.free()
            if len(q.data.polygons)>want:m=q.modifiers.new('d','DECIMATE');m.ratio=want/len(q.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
        bpy.ops.object.shade_smooth()
        unwrap(q,.012 if len(full)==1 else .02);low.append(q);cells.append((o,q,want**.75))
total=sum(c[2] for c in cells);x=0
if len(full)==1:boxes=[];[boxes.append((x_,1-share,w,share)) for x_,w in((0,cells[0][2]/total),(cells[0][2]/total,cells[1][2]/total))]
else:
    n=len(full);cols=n//2;w=1/cols;h=share/2;boxes=[]
    for i in range(n):
        X=(i%cols)*w;Y=1-share+(i//cols)*h;boxes+=[(X,Y,w*.64,h),(X+w*.64,Y,w*.36,h)]
for o in full:
    u=np.empty(len(o.data.loops)*2,'f4');o.data.uv_layers[0].data.foreach_get('uv',u);u[1::2]*=1-share;o.data.uv_layers[0].data.foreach_set('uv',u)
for (o,q,_),(X,Y,w,h) in zip(cells,boxes):
    u=np.empty(len(q.data.loops)*2,'f4');q.data.uv_layers[0].data.foreach_get('uv',u);u=u.reshape(-1,2);u=np.clip(u,0,1)*[w-.008,h-.008]+[X+.004,Y+.004];q.data.uv_layers[0].data.foreach_set('uv',u.astype('f4').ravel())
from PIL import Image
new={}
for k,n in pics.items():
    im=n.image;W,H=im.size;a=px(im).reshape(H,W,4).copy();keep=int(round(H*(1-share)));t=np.stack([np.asarray(Image.fromarray(a[:,:,c]).resize((W,keep),Image.NEAREST if k=='Roughness' else Image.BILINEAR)) for c in range(4)],2)
    out=np.zeros_like(a);out[:,:,3]=1;out[:keep]=t
    if k=='Normal':out[keep:,:,:3]=(.5,.5,1)
    j=bpy.data.images.new(im.name+'_l',W,H);j.colorspace_settings.name=im.colorspace_settings.name;put(j,out.reshape(-1,4));new[k]=j
for k,n in pics.items():n.image=new[k]
# bake through copies of the pictures, so nothing reads what it is writing
hm=mt.copy();hn=hm.node_tree;hp=hn.nodes['Principled BSDF'];out=[n for n in hn.nodes if n.type=='OUTPUT_MATERIAL'][0];e=hn.nodes.new('ShaderNodeEmission')
for n in hn.nodes:
    if n.type=='TEX_IMAGE':
        n.image=n.image.copy()
        if n.name==pics['Roughness'].name:n.interpolation='Closest'
bm_=bpy.data.materials.new('target');bm_.use_nodes=True;tn=bm_.node_tree.nodes.new('ShaderNodeTexImage');bm_.node_tree.nodes.active=tn
def src_of(k):
    name=pics[k].name;return hn.nodes[name].outputs[0]
for o in full:o.data.materials[0]=hm
for q in low:q.data.materials.clear();q.data.materials.append(bm_)
for k in pics:
    if k=='Normal':hn.links.new(hp.outputs[0],out.inputs[0])
    else:hn.links.new(src_of(k),e.inputs[0]);hn.links.new(e.outputs[0],out.inputs[0])
    tn.image=new[k]
    for o,q,_ in cells:
        s=max(o.dimensions);B.cage_extrusion=.02*s;B.max_ray_distance=.05*s;
        if not rig:B.cage_extrusion=(.02 if q.name.endswith('1') else .05)*s;B.max_ray_distance=(.09 if q.name.endswith('1') else .2)*s
        only(q);o.hide_render=False;o.select_set(True);bpy.context.view_layer.objects.active=q
        bpy.ops.object.bake(type='NORMAL' if k=='Normal' else 'EMIT',use_clear=False)
for o in full+low:
    o.data.materials.clear();o.data.materials.append(mt)
    if o in low and rig:o.parent=rig;o.modifiers.new('Rig','ARMATURE').object=rig
# dyed cloth is marked by exact values in the red of the shine picture: no in-between ones
if 'Roughness' in new:
    r=px(new['Roughness']);z=np.array([0,.35,.65,1.]);r[:,0]=z[np.abs(r[:,:1]-z).argmin(1)];W,H=new['Roughness'].size
    # pale crumbs along the edge of dyed cloth belong to it
    big=px(new['Base Color']);w_,h_=new['Base Color'].size;q=big.reshape(h_,w_,4)[::max(1,h_//H),::max(1,w_//W),:3];R=r[:,0].reshape(H,W).copy();pale=(q.max(2)>.42)&((q.max(2)-q.min(2))<.36*q.max(2));dy=lambda a:(a>.2)&(a<.8);n0=int(dy(R).sum())
    if n0>200:
        for _ in range(4):
            N=R.copy()
            for ax,d in((0,1),(0,-1),(1,1),(1,-1)):
                m=np.roll(R,d,ax);t=pale&(N>.9)&dy(m);N[t]=m[t]
            R=N
        r[:,0]=R.ravel();print('crumbs',int(dy(R).sum())-n0)
    put(new['Roughness'],r)
for j in new.values():j.pack()
bpy.ops.object.select_all(action='DESELECT');export(dst,*([rig] if rig else []),*full,*low);print('lods',[(q.name,len(q.data.polygons)) for q in low])
