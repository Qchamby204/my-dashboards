# Clay for creatures: one half is modelled in the game's own axes (x side, y up, z forward),
# skinned, baked from the fine shape to a light one, then mirrored.
from kit import *
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
pi_=math.pi
A_=lambda v:np.asarray(v,np.float32)
C4=lambda c:A_(c) if np.shape(c)[-1]==4 else np.concatenate([A_(c),np.zeros((*np.shape(c)[:-1],1),np.float32)],-1)
lava=lambda h,f=1.3,g=1.0:np.append(hexc(h,f),g) # a colour that burns
class Clay:
    def __init__(s,lo,hi,h,full=False):
        lo=A_(lo).copy();hi=A_(hi);lo[0]=lo[0] if full else 0;s.lo,s.h=lo,h;s.n=np.ceil((hi-lo)/h).astype(int)+1
        s.ax=[lo[i]+np.arange(s.n[i],dtype=np.float32)*h for i in range(3)];s.D=np.full(s.n,.5,np.float32);s.C=np.zeros((*s.n,4),np.float32);s.E=None;s.fine=False;s.blades=[]
    def shell(s,thick=.018):
        """From here on the light shape is this one, a little stuffed; clumps go on the fine shape alone."""
        s.E=s.D-(thick(s) if callable(thick) else thick);return s
    def _box(s,lo,hi):
        a=np.clip(np.floor((A_(lo)-s.lo)/s.h).astype(int),0,s.n);b=np.clip(np.ceil((A_(hi)-s.lo)/s.h).astype(int)+1,0,s.n)
        if (b<=a).any():return None,None
        k=tuple(slice(i,j) for i,j in zip(a,b));return k,np.stack(np.meshgrid(*[s.ax[i][k[i]] for i in range(3)],indexing='ij'),-1)
    def _put(s,k,d,kk,col,cut):
        D=s.D[k];col=np.broadcast_to(C4(col),(*d.shape,4)) if np.ndim(col)<4 else C4(col)
        if s.E is not None and not s.fine:
            e=s.E[k];h=np.clip(.5-.5*(e+d)/kk,0,1) if cut else np.clip(.5+.5*(e-d)/kk,0,1);s.E[k]=e*(1-h)-d*h+kk*h*(1-h) if cut else e*(1-h)+d*h-kk*h*(1-h)
        if cut:
            h=np.clip(.5-.5*(D+d)/kk,0,1);s.D[k]=D*(1-h)-d*h+kk*h*(1-h);q=np.clip((.02-d)/.03,0,1)[...,None];s.C[k]=s.C[k]*(1-q)+col*q;return
        h=np.clip(.5+.5*(D-d)/kk,0,1);g=np.clip(.5+.5*(D-d)/min(kk,.03),0,1)[...,None];s.D[k]=D*(1-h)+d*h-kk*h*(1-h);s.C[k]=s.C[k]*(1-g)+col*g
    def ell(s,c,r,col,k=.06,cut=False,rot=(0,0,0)):
        c,r=A_(c),A_(r);m=r.max()+k+.04;b,P=s._box(c-m,c+m)
        if b is None:return s
        q=P-c
        if any(rot):q=q@A_(np.array(__import__('mathutils').Euler(rot).to_matrix()))
        a=np.linalg.norm(q/r,axis=-1);g=np.linalg.norm(q/r**2,axis=-1)+1e-6;s._put(b,a*(a-1)/g,k,col,cut);return s
    def rope(s,pts,col,k=.04,flat=None,cut=False,tip=None,comb=0):
        """A tapering chain of (x,y,z,r). flat=(normal,f) presses it into a blade; tip is the colour at its end."""
        P_=A_(pts);r=P_[:,3];m=r.max()+k+.03;b,P=s._box(P_[:,:3].min(0)-m,P_[:,:3].max(0)+m)
        if b is None:return s
        best=np.full(P.shape[:3],9,np.float32);X=np.zeros_like(best);T=np.zeros_like(best);N=len(P_)-1
        for i in range(N):
            a,e=P_[i,:3],P_[i+1,:3];ab=e-a;t=np.clip(((P-a)@ab)/(ab@ab+1e-9),0,1);q=P-(a+t[...,None]*ab);kf=1;x=0
            if comb:sd=np.cross(ab,A_(flat[0]));x=q@A_(sd/(np.linalg.norm(sd)+1e-9))
            if flat is not None:n=A_(flat[0]);n=n/np.linalg.norm(n);q=q+n*((q@n)[...,None])*(1/flat[1]-1);kf=.62
            d=(np.linalg.norm(q,axis=-1)-(r[i]+(r[i+1]-r[i])*t))*kf;u=d<best;best[u]=d[u];T[u]=((i+t)/N)[u]
            if comb:X[u]=x[u]
        c=C4(col) if tip is None else C4(col)+(C4(tip)-C4(col))*(T**1.4)[...,None]
        if comb:w_=np.cos(X*2*np.pi/comb+T*2.5);best=best+(1-w_)*comb*.10;c=c*(1+.20*w_[...,None]*[1,1,1,0])
        s._put(b,best,k,c,cut);return s
    def slab(s,a,e,w,d,col,rng,k=.012,taper=.8,face=(0,0,1),chips=5,foot=None,cut=False,bev=.0):
        """A hewn stone standing from a to e, w wide and d deep, with broken corners. foot is the colour at its base."""
        a,e=np.asarray(a,float),np.asarray(e,float);L=np.linalg.norm(e-a);y=(e-a)/L;z=np.asarray(face,float);z=nrm(z-y*np.dot(z,y));x=np.cross(y,z);c=(a+e)/2;m=max(w,d,L/2)*1.5+k+.03;b,P=s._box(c-m,c+m)
        if b is None:return s
        q=(P-A_(c))@A_(np.stack([x,y,z],1));t=np.clip(q[...,1]/L+.5,0,1);f=1-(1-taper)*t;X,Y,Z=q[...,0]/f,q[...,1],q[...,2]/f;D=np.maximum(np.maximum(np.abs(X)-w,np.abs(Z)-d),np.abs(Y)-L/2);tone=np.ones_like(D)
        for _ in range(chips):
            n=nrm(rng.normal(size=3)*[1,1.1,.9]);h=abs(n[0])*w+abs(n[1])*L/2+abs(n[2])*d;o=h*(.70+.18*rng.random());p=X*n[0]+Y*n[1]+Z*n[2]-o;tone=np.where(p>D,.85+.4*rng.random(),tone);D=np.maximum(D,p)
        D=D+.12*min(w,d)*(np.sin(X*17/w*.4+Y*9)*np.sin(Y*23+Z*13)*.18+.1*np.sin(Y*60+X*40))
        cc=C4(col)*np.stack([tone]*3+[np.ones_like(tone)],-1)*(1+.25*(t[...,None]-.5)*[1,1,1,0])
        if foot is not None:g=np.clip(1.25-3.2*t+.5*np.sin(X*40+Z*31),0,1)[...,None];cc=cc*(1-g)+C4(foot)*g
        s._put(b,D.astype(np.float32),k,cc.astype(np.float32),cut);return s
    def crystal(s,a,e,r,col,tip,rng,k=.006,n=6,point=.38,glow=0.,flat=1.):
        """A faceted spar that grows from a and comes to a point at e."""
        a,e=np.asarray(a,float),np.asarray(e,float);L=np.linalg.norm(e-a);y=(e-a)/L;z=nrm(rng.normal(size=3));z=nrm(z-y*np.dot(z,y));x=np.cross(y,z);m=max(L/2,r)*1.12+k+.03;c=(a+e)/2;b,P=s._box(c-m,c+m)
        if b is None:return s
        q=(P-A_(c))@A_(np.stack([x,y,z],1));t=np.clip(q[...,1]/L+.5,0,1);R=r*np.minimum(np.minimum(.72+.6*t,1),np.maximum(1-t,0)/point);X,Z=q[...,0],q[...,2]/flat;D=np.full(X.shape,-9.,np.float32);tone=np.ones_like(D)
        for i in range(n):
            th=2*pi_*(i+.35*rng.random())/n;p=X*math.cos(th)+Z*math.sin(th)-R*(.86+.2*rng.random());tone=np.where(p>D,.72+.6*rng.random(),tone);D=np.maximum(D,p)
        D=np.maximum(D*.92,np.abs(q[...,1])-L/2);cc=C4(col)*(1-t[...,None]**1.3)+C4(tip)*t[...,None]**1.3;cc=cc*np.stack([tone]*3+[np.ones_like(tone)],-1);cc[...,3]=np.maximum(cc[...,3],glow*(.25+.75*t)*(tone>1.0));s._put(b,D.astype(np.float32),k,cc.astype(np.float32),False);return s
    def rough(s,f):
        P=np.stack(np.meshgrid(*s.ax,indexing='ij'),-1);s.D+=f(P).astype(np.float32);return s
    def lock(s,pts,col,k,flat,tip,comb=.03,big=1.12,sides=3):
        """A clump that keeps its own few triangles in the light shape."""
        was=s.fine;s.fine=True;s.rope(pts,col,k,flat,tip=tip,comb=comb);s.fine=was;s.blades.append((np.asarray(pts,float),np.asarray(flat[0],float),flat[1]*1.15,big,sides));return s
    def light(s):
        v,f=s.mesh(s.E if s.E is not None else s.D)[:2];return v,f
    def fronds(s):
        V_=[];F=[];n=0
        for P,m,fl,big,sd in s.blades:
            t=nrm(np.gradient(P[:,:3],axis=0));idx=[0,2] if len(P)>3 else [0,1]
            for i in idx:
                e=nrm(np.cross(m,t[i]));u=nrm(np.cross(t[i],e));r=P[i,3]*big*(1.15 if i else 1.0)
                for a in np.arange(sd)*2*pi_/sd+(pi_/2 if sd==3 else pi_/4):V_.append(P[i,:3]+e*math.cos(a)*r+u*math.sin(a)*r*fl*(1.2 if sd==3 else 1.3))
            V_.append(P[-1,:3]+t[-1]*P[-1,3])
            for a in range(sd):b=(a+1)%sd;F+=[(n+a,n+b,n+sd+b),(n+a,n+sd+b,n+sd+a),(n+sd+a,n+sd+b,n+2*sd)]
            n+=2*sd+1
        V_=np.array(V_);F=np.array(F);
        # turn each frond the right way out
        k=0
        for P,m,fl,big,sd in s.blades:
            q=F[k:k+3*sd];c=V_[q].reshape(-1,3).mean(0);t=V_[q];vol=np.einsum('ij,ij->i',t[:,0]-c,np.cross(t[:,1]-c,t[:,2]-c)).sum()
            if vol<0:F[k:k+3*sd]=q[:,::-1]
            k+=3*sd
        return V_,F
    def mesh(s,field=None):
        v,f,n,_=marching_cubes(s.D if field is None else field,0.);c=np.stack([map_coordinates(s.C[...,i],v.T,order=1) for i in range(4)],-1);v=s.lo+v*s.h
        t=v[f];g=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
        if (t.mean(1)-[0,t[...,1].mean(),0]).ravel()@g.ravel()<0:f=f[:,::-1]
        a=np.linalg.norm(g,axis=1);return v,f,np.clip(c,0,9),a
    def scatter(s,rng,gap,fn):
        """Lay clumps over the skin like shingles. fn(p,n) gives None or dict(d,L,w,col,tip,lift,flat)."""
        v,f,c,a=s.mesh();t=v[f];cn=t.mean(1);n=nrm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]));o=rng.permutation(len(f));taken={};out=[]
        for i in rng.choice(len(f),min(len(f),60000),p=a/a.sum()):
            p=cn[i];g=gap(p) if callable(gap) else gap
            if not g:continue
            key=tuple(np.floor(p/.1).astype(int));ok=True
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    for dz in(-1,0,1):
                        for q in taken.get((key[0]+dx,key[1]+dy,key[2]+dz),()):
                            if np.linalg.norm(q-p)<g:ok=False;break
            if not ok:continue
            taken.setdefault(key,[]).append(p);r=fn(p,n[i])
            if r:out.append((p,n[i],r))
        out.sort(key=lambda e:e[2].get('order',0))
        for p,m,r in out:
            d=np.asarray(r['d'],float);d=nrm(d-m*np.dot(d,m)*.85);L,w=r['L']*(.8+.45*rng.random()),r['w']*(.85+.3*rng.random());lf=r.get('lift',.3);sg=nrm(np.cross(m,d))*(rng.random()-.5)*.35
            P=[(*(p-m*w*.35-d*L*.12),w*.65),(*(p+m*w*.15+d*L*.22),w),(*(p+m*(w*.2+L*lf*.35)+d*L*.6+sg*L*.4),w*.72),(*(p+m*L*lf*.45+(d+sg)*L+np.array([0,-r.get('sag',.12)*L,0])),w*.06)]
            j=.86+.3*rng.random();arg=(P,A_(r['col'])*j,r.get('k',.012),(m,r.get('flat',.42)));kw=dict(tip=A_(r['tip'])*j,comb=r.get('comb',w*.62))
            if rng.random()<r.get('keep',0):s.lock(*arg,**kw)
            else:s.fine=True;s.rope(*arg,**kw);s.fine=False
        return len(out)
G=lambda p:np.stack([np.asarray(p)[...,0],-np.asarray(p)[...,2],np.asarray(p)[...,1]],-1)
class Beast:
    """caps: bone -> [(a,b,ra,rb)], in game axes, for the half with x>=0. Names ending in P have a twin in N."""
    def __init__(s,name,joints,parent,caps):
        s.name,s.j,s.parent,s.caps=name,{},{},caps
        for n in list(joints):
            s.j[n]=np.asarray(joints[n],float);s.parent[n]=parent[n]
            if n.endswith('P'):s.j[n[:-1]+'N']=s.j[n]*[-1,1,1];q=parent[n];s.parent[n[:-1]+'N']=q[:-1]+'N' if q and q.endswith('P') else q
        BONES[:]=list(s.j);SWAP[:]=[BONES.index(b[:-1]+'N') if b.endswith('P') else BONES.index(b[:-1]+'P') if b.endswith('N') else i for i,b in enumerate(BONES)]
        s.high=[]
    def weigh(s,p,only=None,soft=.028):
        w=np.zeros((len(p),len(BONES)))
        for n,cs in s.caps.items():
            if only and n not in only:continue
            d=np.full(len(p),9.)
            for a,e,ra,rb in cs:
                a,e=np.asarray(a,float),np.asarray(e,float);ab=e-a;t=np.clip(((p-a)@ab)/(ab@ab+1e-9),0,1);d=np.minimum(d,np.linalg.norm(p-(a+t[:,None]*ab),axis=1)-(ra+(rb-ra)*t))
            w[:,BONES.index(n)]=np.exp(-np.maximum(d,-.06)/soft)
        w[w<w.max(1,keepdims=True)*.02]=0;return w/w.sum(1,keepdims=True)
    def add(s,v,f,c,mat,w=None,half=True,tris=None,glow=0,dens=1,name='skin'):
        s.high.append(dict(v=np.asarray(v,float),f=f,c=np.broadcast_to(C4(np.asarray(c,float)),(len(v),4)).copy(),mat=mat,w=w,half=half,tris=tris,glow=glow,dens=dens,name=name));return s.high[-1]
    def clay(s,c,mat='fur',**k):
        v,f,col,_=c.mesh();q=s.add(v,f,col,mat,**k)
        if c.E is not None:q['low']=c.light()
        if c.blades:q['fronds']=c.fronds()
        return q
    # simple solid parts, made with the kit's own tubes and blobs, given in game axes
    def part(s,fn,mat,w,half=True,**k):
        n=len(PIECES);B0=type('b',(),{})();fn(B0);
        for q in PIECES[n:]:
            p=np.stack([q.p[:,0],q.p[:,2],-q.p[:,1]],-1);f=[t for g in q.f for t in[(g[0],g[i],g[i+1]) for i in range(1,len(g)-1)]];s.add(p,np.array(f),q.col,mat,w=w,half=half,**k)
        del PIECES[n:]
def mesh_(name,v,f,c,mat,glow=0):
    me=bpy.data.meshes.new(name);me.vertices.add(len(v));me.vertices.foreach_set('co',np.asarray(v,'f4').ravel());f=np.asarray(f);n=len(f);me.loops.add(n*3);me.loops.foreach_set('vertex_index',f.ravel().astype('i4'));me.polygons.add(n);me.polygons.foreach_set('loop_start',np.arange(0,n*3,3,dtype='i4'));me.polygons.foreach_set('loop_total',np.full(n,3,'i4'));me.update(calc_edges=True);me.validate()
    a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([np.asarray(c)[:,:3],np.full((len(v),1),float(glow)) if not np.asarray(c)[:,3:].any() else np.asarray(c)[:,3:]],1).ravel().astype('f4'));me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(material(mat))
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
RM=dict(metal=(.42,.35),gold=(.40,.3),leather=(.68,0),cloth=(.92,0),skin=(.62,0),hair=(.6,0),eye=(.18,0),gem=(.25,0),wood=(.8,0),fur=(.88,0),bone=(.5,0),rock=(.9,0),scale=(.5,0))
T0=time.time()
def say(*a):print('%.0fs'%(time.time()-T0),*a,flush=True)
def cook(b,tris,size=1024,samples=6,extrude=.045,fast=False):
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=samples;S.cycles.use_denoising=False;S.world=S.world or bpy.data.worlds.new('w')
    hi=[];lo=[];
    fixed=sum((q['tris'] or 0)+len(q.get('fronds',((),()))[1]) for q in b.high)
    for q in b.high:
        if q['name'] not in('orb','tooth'):hi.append(mesh_('hi',G(q['v']),q['f'],q['c'],q['mat'],q['glow']))
        if q['half'] and q['name'] not in('orb','tooth'):
            m=mesh_('hi',G(q['v']*[-1,1,1]),np.asarray(q['f'])[:,::-1],q['c'],q['mat'],q['glow']);hi.append(m)
        lv,lf=q.get('low',(q['v'],q['f']));l=mesh_('lo',G(lv),lf,np.zeros((len(lv),4)),q['mat'],q['glow']);n=len(l.data.polygons);want=q['tris'] or (tris-fixed);assert want>7,'no triangles left for the skin'
        if not q['tris']:say('skin gets',want)
        if want<n:
            m=l.modifiers.new('d','DECIMATE');m.ratio=want/n;bpy.context.view_layer.objects.active=l;bpy.ops.object.modifier_apply(modifier='d')
        me=l.data;v=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',v);v=v.reshape(-1,3)
        if q['half'] and q['name']=='skin':
            bm=bmesh.new();bm.from_mesh(me)
            for e in bm.edges:
                if e.is_boundary:
                    for x in e.verts:
                        if abs(x.co.x)<.03:x.co.x=0
            bm.to_mesh(me);bm.free();me.vertices.foreach_get('co',v.ravel()) if 0 else None;v=np.array([x.co for x in me.vertices])
        if 'fronds' in q:
            fv,ff=q['fronds'];t=np.array([p.vertices[:] for p in me.polygons]);v=np.concatenate([v,G(fv)]);t=np.concatenate([t,ff+len(v)-len(fv)]);bpy.data.objects.remove(l);l=mesh_('lo',v,t,np.zeros((len(v),4)),q['mat'],q['glow']);me=l.data;assert len(me.vertices)==len(v)
        g=np.stack([v[:,0],v[:,2],-v[:,1]],-1);w=q['w'];w=b.weigh(g,w if isinstance(w,(tuple,list)) else None) if w is None or isinstance(w,(tuple,list)) else np.broadcast_to([w.get(x,0) for x in BONES],(len(g),len(BONES)))
        for i,n in enumerate(BONES):
            k=l.vertex_groups.new(name=n)
            for j in np.where(w[:,i]>.01)[0]:k.add([int(j)],float(w[j,i]),'REPLACE')
        x=me.attributes.new('dens','FLOAT','FACE');x.data.foreach_set('value',np.full(len(me.polygons),q['dens'],'f4'));x=me.attributes.new('twin','INT','FACE');x.data.foreach_set('value',np.full(len(me.polygons),int(q['half']),'i4'));x=me.attributes.new('part','INT','FACE');pt=np.full(len(me.polygons),len(lo),'i4')
        if 'fronds' in q:pt[-len(q['fronds'][1]):]+=1000
        x.data.foreach_set('value',pt);me.uv_layers.new(name='UVMap');lo.append(l)
    say('low',[len(o.data.polygons) for o in lo],'high',sum(len(o.data.polygons) for o in hi))
    bpy.ops.object.select_all(action='DESELECT')
    for o in lo:o.select_set(True)
    bpy.context.view_layer.objects.active=lo[0];bpy.ops.object.join();o=bpy.context.object;me=o.data
    def edit(fn):bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');fn();bpy.ops.object.mode_set(mode='OBJECT')
    say('unwrap');edit(lambda:bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.001))
    uv=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].uv.foreach_get('vector',uv);d=np.empty(len(me.polygons),'f4');me.attributes['dens'].data.foreach_get('value',d);me.uv_layers[0].uv.foreach_set('vector',(uv.reshape(-1,2)*np.repeat(d,3)[:,None]).astype('f4').ravel())
    edit(lambda:(bpy.ops.uv.select_all(action='SELECT'),bpy.ops.uv.pack_islands(rotate=True,margin=.004,shape_method='AABB')))
    say('packed');lowmat=bpy.data.materials.new('low');lowmat.use_nodes=True;me.materials.clear();me.materials.append(lowmat);me.polygons.foreach_set('material_index',np.zeros(len(me.polygons),'i4'))
    bpy.ops.object.select_all(action='DESELECT')
    for h in hi:h.select_set(True)
    bpy.context.view_layer.objects.active=hi[0];bpy.ops.object.join();hi=[bpy.context.object]
    imgs={};used={m for h in hi for m in h.data.materials}
    def run(tag,kind='EMIT',space='sRGB'):
        im=bpy.data.images.new(b.name+tag,size,size);im.colorspace_settings.name=space;imgs[tag]=im;nd=lowmat.node_tree.nodes.new('ShaderNodeTexImage');nd.image=im;lowmat.node_tree.nodes.active=nd
        bpy.ops.object.select_all(action='DESELECT')
        for h in hi:h.select_set(True)
        o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type=kind,margin=8,use_clear=True,use_selected_to_active=True,cage_extrusion=extrude,max_ray_distance=extrude*2.6);im.filepath_raw=f'/tmp/work/out/{b.name}{tag}.png';im.file_format='PNG';im.save();say(tag)
    def out(m):return [n for n in m.node_tree.nodes if n.type=='OUTPUT_MATERIAL'][0]
    for m in used: # a ray that starts inside a neighbouring clump sees its back: mark it as a hole
        nt=m.node_tree;ou=out(m);g=nt.nodes.new('ShaderNodeNewGeometry');x=nt.nodes.new('ShaderNodeMixShader');k=nt.nodes.new('ShaderNodeEmission');k.inputs[1].default_value=0;nt.links.new(g.outputs['Backfacing'],x.inputs[0]);nt.links.new(ou.inputs[0].links[0].from_socket,x.inputs[1]);nt.links.new(k.outputs[0],x.inputs[2]);nt.links.new(x.outputs[0],ou.inputs[0])
    run('_c')
    for m in used:m.node_tree.links.new(m.node_tree.nodes['relief'].outputs[0],out(m).inputs[0])
    S.cycles.samples=3;run('_n','NORMAL','Non-Color')
    for m in used:
        nt=m.node_tree;r,k=RM[m.name[6:].split(':')[0]];e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(1,r,k,1);nt.links.new(e.outputs[0],out(m).inputs[0])
    S.cycles.samples=1;run('_r','EMIT','Non-Color')
    lit=any(q['glow'] or q['c'][:,3].any() for q in b.high)
    if lit:
        for m in used:m.node_tree.links.new(m.node_tree.nodes['glow'].outputs[0],out(m).inputs[0])
        run('_e')
    for h in hi:h.hide_render=True
    # Where a ray found nothing, borrow the nearest paint. Eyes and stones get clean colour, brightest in the middle.
    from scipy.ndimage import distance_transform_edt as edt;from PIL import Image,ImageDraw
    path=lambda t:f'/tmp/work/out/{b.name}{t}.png';raw={t:np.asarray(Image.open(path(t)).convert('RGB')).copy() for t in imgs};from scipy.ndimage import binary_dilation;hole=binary_dilation(raw['_c'].max(2)<3,iterations=2)
    pid=np.empty(len(me.polygons),'i4');me.attributes['part'].data.foreach_get('value',pid);uv=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].uv.foreach_get('vector',uv);uv=uv.reshape(-1,3,2);S8=lambda c:tuple(int(255*min(1,max(0,x))**(1/2.2)) for x in c)
    # First from the clay itself at that spot, so no underside takes a neighbour's colour.
    from scipy.spatial import cKDTree;und={t:np.zeros_like(raw[t]) for t in raw};pen={t:Image.fromarray(und[t]) for t in raw};ink={t:ImageDraw.Draw(pen[t]) for t in raw};mask=Image.new('L',(size,size));mk=ImageDraw.Draw(mask);cen=np.array([p.center for p in me.polygons])
    for i,q in enumerate(b.high):
        fs=np.where(pid%1000==i)[0]
        if not len(fs):continue
        cs=q['c'][cKDTree(G(q['v'])).query(cen[fs])[1]];r_=int(255*RM[q['mat']][0]);mt=int(255*RM[q['mat']][1])
        for f,c in zip(fs,cs):
            p=[(x*size,(1-y)*size) for x,y in uv[f]];mk.polygon(p,fill=255,outline=255)
            for t in raw:ink[t].polygon(p,fill=S8(c[:3]) if t=='_c' else S8(c[:3]*max(c[3],q['glow'])) if t=='_e' else (128,128,255) if t=='_n' else (255,r_,mt))
    inn=np.asarray(mask)>0
    for t in raw:raw[t]=np.where((hole&inn)[...,None],np.asarray(pen[t]),raw[t])
    ix=edt(~inn,return_distances=False,return_indices=True)
    for t in raw:raw[t]=raw[t][ix[0],ix[1]]
    # a normal that leans past the surface came from the far side of a clump, and would shade black
    lean=raw['_n'][...,2]<178;raw['_n'][lean]=(128,128,255)
    for i,q in enumerate(b.high):
        if q['name'] not in('orb','tooth'):continue
        fs=np.where(pid==i)[0];cen=np.array([me.polygons[int(f)].center for f in fs]);near_=((cen[:,None]-G(q['v'])[None])**2).sum(-1).argmin(1);cs=q['c'][near_][:,:3];r_=int(255*RM[q['mat']][0])
        for t in raw:
            im=Image.fromarray(raw[t]);d=ImageDraw.Draw(im)
            for f,c in zip(fs,cs):
                k=S8(c) if t=='_c' else S8(c*q['glow']) if t=='_e' else (128,128,255) if t=='_n' else (255,r_,0);p=[(x*size,(1-y)*size) for x,y in uv[f]];d.polygon(p,fill=k,outline=k)
            raw[t]=np.asarray(im).copy()
    raw['_c']=(255*(raw['_c']/255.)**.84).astype(np.uint8)
    for t in raw:
        im=imgs[t];Image.fromarray(raw[t]).save(path(t));im.filepath=path(t);im.source='FILE';im.reload()
    # the other half
    c=o.copy();c.data=o.data.copy();bpy.context.collection.objects.link(c);bm=bmesh.new();bm.from_mesh(c.data);l=bm.faces.layers.int['twin'];bmesh.ops.delete(bm,geom=[f for f in bm.faces if not f[l]],context='FACES')
    for x in bm.verts:x.co.x*=-1
    bmesh.ops.reverse_faces(bm,faces=bm.faces[:]);bm.to_mesh(c.data);bm.free()
    names=[g.name for g in c.vertex_groups]
    for g in c.vertex_groups:g.name='t'+g.name
    for g,n in zip(c.vertex_groups,names):g.name=BONES[SWAP[BONES.index(n)]]
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);c.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join();o=bpy.context.object;o.name=o.data.name='Body';me=o.data
    # one skin across the middle
    bm=bmesh.new();bm.from_mesh(me);mid=[x for x in bm.verts if abs(x.co.x)<1e-4];bmesh.ops.remove_doubles(bm,verts=mid,dist=1e-3);bm.to_mesh(me);bm.free()
    m=bpy.data.materials.new(b.name);m.use_nodes=True;nt=m.node_tree;p=nt.nodes['Principled BSDF']
    def tex(t):n=nt.nodes.new('ShaderNodeTexImage');n.image=imgs[t];return n
    L=nt.links.new;L(tex('_c').outputs[0],p.inputs['Base Color']);sp=nt.nodes.new('ShaderNodeSeparateColor');L(tex('_r').outputs[0],sp.inputs[0]);L(sp.outputs[1],p.inputs['Roughness']);L(sp.outputs[2],p.inputs['Metallic']);nm=nt.nodes.new('ShaderNodeNormalMap');L(tex('_n').outputs[0],nm.inputs['Color']);L(nm.outputs[0],p.inputs['Normal'])
    if lit:L(tex('_e').outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=1
    me.materials.clear();me.materials.append(m)
    while me.color_attributes:me.color_attributes.remove(me.color_attributes[0])
    for n in('dens','twin'):me.attributes.remove(me.attributes[n])
    ar=bpy.data.armatures.new('Rig');r=bpy.data.objects.new('Rig',ar);bpy.context.collection.objects.link(r);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=r;r.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    for n,h in b.j.items():e=ar.edit_bones.new(n);e.head=Vector(G(h));e.tail=e.head+Vector((0,0,.1))
    for n,q in b.parent.items():
        if q:ar.edit_bones[n].parent=ar.edit_bones[q]
    bpy.ops.object.mode_set(mode='OBJECT');all_=[o]
    small={i for i,q in enumerate(b.high) if q['name'] in('thorn','leaf','tooth')}
    for k,(ratio,fr) in enumerate(((.62,2),(.26,0)),1):
        c=o.copy();c.data=o.data.copy();bpy.context.collection.objects.link(c);c.name=c.data.name=f'Body_lod{k}';bm=bmesh.new();bm.from_mesh(c.data);l=bm.faces.layers.int['part'];rm=[]
        for n,f in enumerate(bm.faces):
            p=f[l]
            if p in small or p>=1000 and (fr==0 or (n//9)%fr):rm.append(f)
        bmesh.ops.delete(bm,geom=rm,context='FACES');bm.to_mesh(c.data);bm.free();m=c.modifiers.new('d','DECIMATE');m.ratio=ratio;bpy.ops.object.select_all(action='DESELECT');c.select_set(True);bpy.context.view_layer.objects.active=c;bpy.ops.object.modifier_apply(modifier='d');all_.append(c)
    print('triangles',[len(x.data.polygons) for x in all_])
    for x in all_:x.data.attributes.remove(x.data.attributes['part']);x.parent=r;x.modifiers.new('Rig','ARMATURE').object=r
    bpy.ops.object.select_all(action='DESELECT');[x.select_set(True) for x in all_];r.select_set(True);bpy.ops.export_scene.gltf(filepath=f'/tmp/work/out/{b.name}.glb',export_format='GLB',use_selection=True,export_animations=False,export_yup=True,export_tangents=False,export_influence_nb=4,export_def_bones=False);
    for x in all_[1:]:x.hide_render=True
    return o
def preview(b,o,target,dist,views=((35,8),(200,20)),high=False,res=(1000,760)):
    import look
    if high:
        for q in b.high:
            mesh_('hv',G(q['v']),q['f'],q['c'],q['mat'],q['glow'])
            if q['half']:mesh_('hv',G(q['v']*[-1,1,1]),np.asarray(q['f'])[:,::-1],q['c'],q['mat'],q['glow'])
        for m in bpy.data.materials:
            nt=m.node_tree;outn=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0];p=nt.nodes.new('ShaderNodeBsdfDiffuse');nt.links.new(outn.inputs[0].links[0].from_node.inputs[0].links[0].from_socket,p.inputs[0]);nt.links.new(p.outputs[0],outn.inputs[0])
    for i,(y,p) in enumerate(views):look.studio(f'/tmp/work/out/{b.name}_{"h" if high else "l"}{i}.png',G(target),dist,y,p,res,samples=10)
