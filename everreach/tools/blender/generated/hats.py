# python hats.py look|make : ten hats cut from three sheets, each sat on the same brow
import sys,json;sys.path.insert(0,'/tmp/hf')
from gen import *
BROW=np.array([0,-.059,1.842])
SHEETS=dict(h1=['straw','kettle','cap','lamp'],h2=['fur','star','wrap'],h3=['leaf','ash','veil'])
# tilt forward in degrees, height of the brow line (share of the hat's height), width there in metres, then a nudge back and up
FIT=json.load(open('/tmp/hf/hats.json'))
def rot(d):a=math.radians(d);return np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]])
def cut(sheet,names):
    h=load(f'/tmp/hf/rawf/{sheet}.glb');c=co(h).astype(float);c=np.stack([c[:,1],-c[:,0],c[:,2]],1);setco(h,c)
    if len(names)==4:
        z=np.median(c[:,2]);zs=np.sort(c[:,2]);m=(zs>zs[0]+.3*np.ptp(zs))&(zs<zs[0]+.7*np.ptp(zs));k=np.nonzero(m)[0];g=k[np.argmax(np.diff(zs[k]))];zc=(zs[g]+zs[g+1])/2
        rows=[c[:,2]>zc,c[:,2]<=zc]
    else:rows=[np.ones(len(c),bool)]
    per=len(names)//len(rows);lab=np.full(len(c),-1)
    for r,mask in enumerate(rows):
        xs=np.sort(c[mask,0]);d=np.diff(xs);cs=np.sort([(xs[i]+xs[i+1])/2 for i in np.argsort(d)[-(per-1):]]);lab[mask]=r*per+np.searchsorted(cs,c[mask,0]);print(sheet,'gaps',np.sort(d)[-(per-1):].round(3))
    out=[]
    for i,n in enumerate(names):
        only(h);bpy.ops.object.duplicate();o=bpy.context.object;o.name=o.data.name=n;bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[v for v in bm.verts if lab[v.index]!=i],context='VERTS');bm.to_mesh(o.data);bm.free()
        t,f,w,dy,dz=FIT[n][:5];p=co(o).astype(float)@rot(t).T;r=math.radians(FIT[n][7]) if len(FIT[n])>7 else 0;p=p@np.array([[math.cos(r),0,math.sin(r)],[0,1,0],[-math.sin(r),0,math.cos(r)]]).T;lo,hi=p.min(0),p.max(0);z=lo[2]+f*(hi[2]-lo[2]);s=p[np.abs(p[:,2]-z)<.05*(hi[2]-lo[2])]
        ax=FIT[n][5] if len(FIT[n])>5 else None
        if ax:s=s[(s[:,0]>lo[0]+ax[0]*(hi[0]-lo[0]))&(s[:,0]<lo[0]+ax[1]*(hi[0]-lo[0]))]
        a,b=s.min(0),s.max(0);k=w/(b[0]-a[0]);mid=np.array([(a[0]+b[0])/2,(a[1]+b[1])/2,z])
        p=(p-mid)*k*np.array([1,FIT[n][6] if len(FIT[n])>6 else 1,1])+BROW+np.array([0,dy,dz]);setco(o,p);print(n,'slice depth',round((b[1]-a[1])*k,3),p.min(0).round(3),p.max(0).round(3));out.append(o)
    bpy.data.objects.remove(h);return out
TRIS=dict(straw=2000,kettle=1500,cap=1500,lamp=1700,fur=1900,star=1500,wrap=1900,leaf=2600,ash=1500,veil=1700)
def make():
    from tone import tone,px,put
    hats=[o for s,n in SHEETS.items() for o in cut(s,n)];names=[o.name for o in hats];low=[]
    for i,o in enumerate(hats):
        l=slim(o,TRIS[o.name],'low_'+o.name);low.append(l)
        for x in(o,l):setco(x,co(x)+np.array([i*2.0,0,0],'f4'))
    only(*hats);bpy.ops.object.join();h=bpy.context.object
    # one shape has three pictures here, so each part paints itself and the bake just reads through
    only(*low);bpy.ops.object.join();o=bpy.context.object;unwrap(o)
    mt=paintmany(h,o,'folk-hats',1024,.006);bpy.data.objects.remove(h)
    s=mt.node_tree.nodes['Principled BSDF'];im=s.inputs['Base Color'].links[0].from_node.image;W,H=im.size;A=px(im).copy();c=co(o);me=o.data;U=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].data.foreach_get('uv',U);U=U.reshape(-1,2)*[W,H];who=np.full((H,W),-1)
    for p in me.polygons:
        t=U[list(p.loop_indices)];lo=np.maximum(np.floor(t.min(0)).astype(int)-2,0);hi=np.minimum(np.ceil(t.max(0)).astype(int)+3,[W,H]);who[lo[1]:hi[1],lo[0]:hi[0]]=int(round(c[p.vertices[0]][0]/2))
    who=who.ravel();on=lambda *n:np.isin(who,[names.index(x) for x in n])
    q=A[:,:3];r,g,b=q.T;mx=q.max(1);mn=q.min(1);d=np.maximum(mx-mn,1e-6);sat=d/np.maximum(mx,.01);hue=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    lit=(on('lamp')&(hue>20)&(hue<50)&(sat>.6)&(mx>.72))|(on('star')&(hue>185)&(hue<225)&(sat>.4)&(mx>.5))|(on('veil')&(hue>190)&(hue<230)&(sat>.5)&(mx>.45))
    tone(mt,gamma=.85,gain=1.0,rough=(.5,1),metal=.3,glow=lambda a:lit.astype(float),strength=1.4)
    ri=s.inputs['Roughness'].links[0].from_node.inputs[0].links[0].from_node.image;R=px(ri);Q=px(im);R[:,0]=1
    trim=on('straw','wrap')&(hue>140)&(hue<215)&(sat>.26)&(mx>.1);coat=on('cap','wrap','veil')&~trim&(sat<.36)&(mx>.30)&(r>=b*.95)
    for nm,z,v in(('coat',coat,.35),('trim',trim,.65)):
        for hat in names:
            y=z&on(hat)
            if y.sum()<30:continue
            l=q[y]@[.3,.55,.15];R[y,0]=v;R[y,1]=np.maximum(R[y,1],.8);R[y,2]=0;Q[y,:3]=np.clip(.77*(l/np.percentile(l,60))**.9,0,1)[:,None];print('dyed',hat,nm,int(y.sum()))
    put(ri,R);put(im,Q)
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath='/tmp/hf/pl/folk-hats.glb');rg=[x for x in bpy.data.objects if x not in old and x.type=='ARMATURE'][0]
    for x in list(bpy.data.objects):
        if x not in(o,rg):bpy.data.objects.remove(x)
    bpy.ops.outliner.orphans_purge(do_recursive=True)
    out=[]
    for i,n in enumerate(names):
        only(o);bpy.ops.object.duplicate();x=bpy.context.object;x.name=x.data.name='hat_'+n;bm=bmesh.new();bm.from_mesh(x.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if round(v.co.x/2)!=i],context='VERTS');bm.to_mesh(x.data);bm.free();setco(x,co(x)-np.array([i*2.0,0,0],'f4'))
        x.vertex_groups.clear();g=x.vertex_groups.new(name='head');g.add(list(range(len(x.data.vertices))),1,'REPLACE');x.parent=rg;x.modifiers.new('Rig','ARMATURE').object=rg;out.append(x);print(n,len(x.data.polygons))
    bpy.data.objects.remove(o);bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath='/tmp/hf/out/folk-hats.blend');export('/tmp/hf/out/folk-hats.glb',rg,*out)
def paintmany(high,low,name,size,reach):
    """Like paint, but the heavy shape carries several materials."""
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=4;B=S.render.bake;B.use_selected_to_active=True;B.cage_extrusion=reach;B.max_ray_distance=reach*2.5;B.margin=8
    m=bpy.data.materials.new(name);m.use_nodes=True;low.data.materials.clear();low.data.materials.append(m);nt=m.node_tree;p=nt.nodes['Principled BSDF'];imgs={}
    def go(tag,kind,space):
        im=bpy.data.images.new(name+tag,size,size);im.colorspace_settings.name=space;n=nt.nodes.new('ShaderNodeTexImage');n.image=im;nt.nodes.active=n;only(low);high.select_set(True);bpy.context.view_layer.objects.active=low
        bpy.ops.object.bake(type=kind,use_clear=True);im.filepath_raw=f'/tmp/hf/out/{name}{tag}.png';im.file_format='PNG';im.save();imgs[tag]=n
    go('_n','NORMAL','Non-Color');parts=[]
    for mm in {s.material for s in high.material_slots}:
        n=mm.node_tree;hp=[x for x in n.nodes if x.type=='BSDF_PRINCIPLED'][0];out=[x for x in n.nodes if x.type=='OUTPUT_MATERIAL'][0];e=n.nodes.new('ShaderNodeEmission');n.links.new(e.outputs[0],out.inputs[0]);parts.append((n,hp,e))
    def feed(n,hp,k,to):
        if hp.inputs[k].links:n.links.new(hp.inputs[k].links[0].from_socket,to)
        else:to.default_value=hp.inputs[k].default_value
    for n,hp,e in parts:feed(n,hp,'Base Color',e.inputs[0])
    go('_c','EMIT','sRGB')
    for n,hp,e in parts:
        c=n.nodes.new('ShaderNodeCombineColor');c.inputs[0].default_value=1;feed(n,hp,'Roughness',c.inputs[1]);feed(n,hp,'Metallic',c.inputs[2]);n.links.new(c.outputs[0],e.inputs[0])
    go('_r','EMIT','Non-Color')
    nt.links.new(imgs['_c'].outputs[0],p.inputs['Base Color']);s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(imgs['_r'].outputs[0],s.inputs[0]);nt.links.new(s.outputs[1],p.inputs['Roughness']);nt.links.new(s.outputs[2],p.inputs['Metallic'])
    q=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(imgs['_n'].outputs[0],q.inputs['Color']);nt.links.new(q.outputs[0],p.inputs['Normal']);return m
if __name__=='__main__':
    want=sys.argv[2:];clear()
    if sys.argv[1]=='make':make();sys.exit()
    hats=[o for s,n in SHEETS.items() if not want or set(n)&set(want) for o in cut(s,n)]
    bpy.ops.import_scene.gltf(filepath='/tmp/hf/pl/head-human.glb')
    hd=[o for o in bpy.data.objects if o.type=='MESH' and o.name in('Body',)]
    for o in bpy.data.objects:
        if o.type=='MESH' and o not in hats and o not in hd:o.hide_render=True
    for o in hats:
        if want and o.name not in want:continue
        for q in hats:q.hide_render=q is not o
        only(o);bpy.ops.object.duplicate();j=bpy.context.object
        hh=hd[0].copy();hh.data=hd[0].data.copy();bpy.context.collection.objects.link(hh);hh.parent=None;hh.modifiers.clear();hh.matrix_world=hd[0].matrix_world
        only(j,hh);bpy.context.view_layer.objects.active=j;bpy.ops.object.join();hd[0].hide_render=True;o.hide_render=True
        view(f'/tmp/hf/out/hat-{o.name}.png',j,((0,5),(90,5),(180,8),(35,15)),300,samples=2);bpy.data.objects.remove(j)
