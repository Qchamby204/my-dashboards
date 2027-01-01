# python bindh.py NAME-gen OUT : take the painted man's head off, joint him, mark skin, export and bend him
import sys,json;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import *
name,out=sys.argv[1:3];C=json.load(open('/tmp/hf/bodies.json'));cf={**C['*'],**C.get(name[:-4],{})}
bpy.ops.wm.open_mainfile(filepath=f'/tmp/hf/out/{name}.blend');o=bpy.data.objects['Body'];V=lambda *a:np.array(a,float);k_=cf['k'];setco(o,co(o)*k_+[0,cf.get('dy',0),0])
im=[n for n in o.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE' and n.image.name.endswith('_c')][0].image;A=px(im);W,H=im.size
bm=bmesh.new();bm.from_mesh(o.data);uv=bm.loops.layers.uv[0]
hx,hy,hz,hr=cf['skull'];nz,nr=cf['neck'];cz=cf['collar']
def tint(f):
    u=np.mean([l[uv].uv for l in f.loops],0);return A[int(np.clip(u[1]*H,0,H-1))*W+int(np.clip(u[0]*W,0,W-1))][:3]
def skinny(q):return q[0]>.25 and q[0]>q[2]*1.5 and q[1]<q[0]*.86 and q[1]>q[2]*.9 and q[1]>q[0]*.38
dead=[];cut=cf.get('cut')
for f in bm.faces:
    c=f.calc_center_median();r=((c.x-hx)**2+(c.y-hy)**2)**.5
    if ((c.x-hx)**2+(c.y-hy)**2+(c.z-hz)**2)**.5<hr and c.z>cz or (nz<c.z<=hz and r<nr) or (nz<c.z<hz+.1 and r<hr*1.05 and skinny(tint(f))) or (cut and abs(c.x)<cut[0] and cut[1]<c.y<cut[2] and cut[3]<c.z<cut[4]):dead.append(f)
kept=cf.get('keep')
if kept:dead=[]
bmesh.ops.delete(bm,geom=dead,context='FACES')
# crumbs of hair and chin
seen=set();gone=[]
for v in bm.verts:
    if v in seen:continue
    isle=[v];seen.add(v)
    for x in isle:
        for e in x.link_edges:
            y=e.other_vert(x)
            if y not in seen:seen.add(y);isle.append(y)
    m=sum((x.co for x in isle),Vector())/len(isle)
    if len(isle)<cf['crumb'] and m.z>nz and abs(m.x)<.13:gone+=isle
if kept:gone=[]
bmesh.ops.delete(bm,geom=gone,context='VERTS');bm.to_mesh(o.data);bm.free();print('head off',len(dead),len(o.data.polygons))
J=cf['j'];j=dict(hips=V(0,.02,1.0),torso=V(0,.02,1.0),head=V(0,-.03,1.70),cape=V(0,.14,1.52))
for s,k in(('L',1),('R',-1)):
    for n in('arm','elbow','hand','leg','shin','ankle'):j[n+s]=V(J[n][0]*k,*J[n][1:])
robe,hem=cf.get('robe'),cf.get('hem',.2)
S=dict(hips=((0,.02,1.12),(0,.02,.92),1.0),torso=((0,.02,1.22),(0,.02,1.58),1.25))
for s,k in(('L',1),('R',-1)):
    S.update({'arm'+s:(j['arm'+s],j['elbow'+s]*.94+j['arm'+s]*.06,.75),'elbow'+s:(j['elbow'+s]*.94+j['hand'+s]*.06,j['hand'+s],.7),'hand'+s:(j['hand'+s]+V(.012*k,0,-.02),j['hand'+s]+V(.05*k,-.03,-.16),.75),'leg'+s:(j['leg'+s],j['shin'+s]*.93+j['leg'+s]*.07,.8),'shin'+s:(j['shin'+s]*.93+j['ankle'+s]*.07,j['ankle'+s]*.8+j['shin'+s]*.2,.8),'ankle'+s:(j['ankle'+s]-V(0,0,.02),j['ankle'+s]+V(.03*k,-.2,-.06),.8)})
line=cf['line']
def armish(c):x=np.abs(c[:,0]);a=x>line[0]+np.maximum(0,line[1]-c[:,2])*line[2];return a&~((c[:,2]<1.34)&(c[:,1]>cf['armback']-np.maximum(0,1.2-c[:,2])*.3)) if cf.get('armback') else a   # a wide cloak passes behind the arms, never in front
def allow(n,c):
    k=1 if n[-1]=='L' else -1 if n[-1]=='R' else 0;x=c[:,0]*k;m=np.ones(len(c));arm=armish(c)&(c[:,2]>cf.get('armz',.78))
    if k:m*=x>-.02
    if n[:3] in('leg','shi','ank'):
        m*=c[:,2]<1.02;m*=~arm
        if n[:3]=='leg':sk=(c[:,2]>cf['plates'])&((np.abs(c[:,1])>.125)|(np.abs(c[:,0])>.235));m*=np.where(sk,.35,1)
    if n[:3] in('arm','elb','han'):m*=np.where(x<.20,.02,np.where(x<.27,.25,1));m*=np.where((c[:,2]<1.0)&~arm,0,1);m*=np.where((c[:,2]<1.3)&~arm,.02,1)
    if n[:3] in('elb','han'):m*=x>.33
    if n in('hips','torso'):m*=np.where(arm&(c[:,2]<1.3),.001,1)
    if n=='hips':m*=(np.abs(c[:,0])<.36)&(c[:,2]<1.25)
    if n=='torso':m*=c[:,2]>1.0
    return m
names,W_=weights(o,S,allow,power=5,rounds=10)
c=co(o)
# hanging cloth: hips at the belt, then each side drifts with its own leg
if robe or cf.get('tails'):
    x,y,z=c.T;arm=armish(c)&(z>cf.get('armz',.78))
    if robe:cloth=(z<1.0)&~arm&(z>hem+.0)&~((z<hem+.12)&((np.abs(np.abs(x)-J['ankle'][0])<.115)&(np.abs(y-J['ankle'][1]+.06)<.17))&(z<hem+.02))
    if robe and cf.get('drape'):d=cf['drape'];cloth|=(z<1.0)&~arm&((y>d[0])|(np.abs(x)>d[1]))   # a cloak may hang lower than the hem in front
    else:
        b=cf['tails'];cloth=(z<.98)&~arm&(z>b[2])&((y>b[0]+(b[1])*(.98-z))|(len(b)>3)&(np.abs(x)>b[-1]))
    t=np.clip((1.0-z)/(1.0-hem),0,1);side=np.clip(.5+x/.30,0,1);side=side*side*(3-2*side);go=cf.get('sway',.8)*t**.8
    N={n:i for i,n in enumerate(names)};w=np.zeros_like(W_);low=np.clip((.55-z)/.4,0,1)*cf.get('trail',.35)
    w[:,N['hips']]=1-go
    for s,q in(('L',side),('R',1-side)):w[:,N['leg'+s]]=go*q*(1-low);w[:,N['shin'+s]]=go*q*low
    # merge where cloth meets body so nothing splits
    part=cloth.astype(float)[:,None]
    if cf.get('legs'):
        # legs seen between the skirts bend at the knee, they do not hang like cloth
        d=np.full(len(c),9.)
        for s in 'LR':
            for p_,q_ in((j['leg'+s],j['shin'+s]),(j['shin'+s],j['ankle'+s]-V(0,0,.1))):
                u=np.clip(((c-p_)@(q_-p_))/((q_-p_)@(q_-p_)),0,1);d=np.minimum(d,np.linalg.norm(c-p_-u[:,None]*(q_-p_),axis=1))
            f_=j['ankle'+s];foot=(np.abs(x-f_[0])<.175)&(y<f_[1]+cf.get('heel',.12))&(y>f_[1]-.34)&(z<f_[2]+.06);d=np.where(foot,0,d)
        near=1-np.clip((d-cf['legs'])/.045,0,1);near*=np.clip((.95-z)/.2,0,1);part*=(1-near)[:,None]
    W_=part*w+(1-part)*W_;order=np.argsort(-W_,1)[:,:4];keep=np.zeros_like(W_);np.put_along_axis(keep,order,np.take_along_axis(W_,order,1),1);W_=keep/keep.sum(1,keepdims=True)
    o.vertex_groups.clear()
    for i,nm in enumerate(names):
        g=o.vertex_groups.new(name=nm)
        for v in np.nonzero(W_[:,i]>.004)[0]:g.add([int(v)],float(W_[v,i]),'REPLACE')
# a mantle hanging down the back is the shoulders' business, not the arms'
if cf.get('mantle'):
    gs={g.index:g for g in o.vertex_groups};tg=o.vertex_groups['torso']
    for v in np.nonzero(c[:,1]>cf['mantle'])[0]:
        v=int(v);f_=min(1,(c[v,1]-cf['mantle'])/.04);t_=0;own=0
        for g in list(o.data.vertices[v].groups):
            nm=gs[g.group].name
            if nm[:3] in('arm','elb','han'):t_+=g.weight*f_;gs[g.group].add([v],g.weight*(1-f_),'REPLACE')
            elif nm=='torso':own=g.weight
        if t_:tg.add([v],own+t_,'REPLACE')
# the two faces of a cloak lie a finger apart and must move as one, or the lining shows through
if cf.get('mantle'):
    from mathutils.kdtree import KDTree
    nv=len(c);M_=np.zeros((nv,len(o.vertex_groups)))
    for v in o.data.vertices:
        for g in v.groups:M_[v.index,g.group]=g.weight
    pick=np.nonzero((c[:,1]>cf['mantle']-.025-np.maximum(0,1.1-c[:,2])*.04)&(c[:,2]<1.5)&(c[:,2]>.3))[0]
    kd=KDTree(len(pick))
    for k_,v in enumerate(pick):kd.insert(c[v],k_)
    kd.balance();near=[[(n_,d_) for _,n_,d_ in kd.find_range(c[v],.075)] for v in pick];P_=M_[pick]
    for _ in range(3):P_=np.array([sum(P_[n_]*(1-d_/.08) for n_,d_ in q)/sum(1-d_/.08 for n_,d_ in q) for q in near])
    for v,w_ in zip(pick,P_):
        top_=np.argsort(-w_)[:4];t_=w_[top_].sum()
        for g in list(o.vertex_groups):g.remove([int(v)])
        for g in top_:
            if w_[g]/t_>.004:o.vertex_groups[int(g)].add([int(v)],float(w_[g]/t_),'REPLACE')
# stiff things must not bend with the cloth around them: [x from, z at that x, slope outward, y to, share for the arm], and everything further back than `stiff`
def hold(pick,shares):
    for g in list(o.vertex_groups):g.remove([int(v) for v in pick])
    for n,q in shares.items():
        if q:(o.vertex_groups.get(n) or o.vertex_groups.new(name=n)).add([int(v) for v in pick],q,'REPLACE')
if cf.get('plate'):
    a,z0,sl,yb,q=cf['plate'];x,y,z=c.T
    gs={g.index:g.name for g in o.vertex_groups}
    for s,k in(('L',1),('R',-1)):
        over=z-z0-(x*k-a)*sl;m=(x*k>a)&(y<yb);hold(np.nonzero(m&(over>0))[0],{'arm'+s:q,'torso':1-q})
        # easing in below the plate keeps the sleeve from tearing off it
        for v in np.nonzero(m&(over<=0)&(over>-.11)&(z>1.25))[0]:
            v=int(v);f_=1+over[v]/.11;f_*=f_*(3-2*f_)
            for g in list(o.data.vertices[v].groups):o.vertex_groups[g.group].add([v],g.weight*(1-f_),'REPLACE')
            for n_,q_ in(('arm'+s,q),('torso',1-q)):o.vertex_groups[n_].add([v],q_*f_,'ADD')
if cf.get('stiff'):
    b=cf['stiff'];hold(np.nonzero(((c[:,1]>b[0]+np.maximum(0,b[2]-c[:,2])*b[3])|(len(b)>4)&(np.abs(c[:,0])>b[-1])&(c[:,1]>.12))&(c[:,2]>b[1]))[0],{'torso':1.})
# a helm or mask that belongs to the set turns with the head
if kept:
    x,y,z=c.T;w=np.clip((z-kept[0])/.06,0,1)*np.where(z>kept[2],np.abs(x)<cf.get('crown',.62),(np.abs(x)<kept[1])&(y<(kept[3] if len(kept)>3 else .13)));w=w*w*(3-2*w)*((z<kept[4]) if len(kept)>4 else 1)
    gs={g.index:g for g in o.vertex_groups};hd=o.vertex_groups.new(name='head')
    for v in np.nonzero(w>.004)[0]:
        for g in list(o.data.vertices[int(v)].groups):gs[g.group].add([int(v)],g.weight*(1-float(w[v])),'REPLACE')
        hd.add([int(v)],float(w[v]),'REPLACE')
# generated hands are spread flat: roll the fingers in, so they close round a shaft
HOLD={}
def fist(c,k,n,amount):
    h=j['hand'+n];f=j['hand'+n]-j['elbow'+n];f/=np.linalg.norm(f);d=c-h
    m=(c[:,0]*k>abs(h[0])-.06)&(d@f>-.005)&(np.linalg.norm(d,axis=1)<.30);q=d[m]
    if m.sum()<40:return c
    s=q@f;a=q[s>np.percentile(s,72)].mean(0);a/=np.linalg.norm(a)
    q0=q[q@a>.03];w,E=np.linalg.eigh(np.cov((q0-np.outer(q0@a,a)).T));e=[E[:,i] for i in np.argsort(w)];nrm=e[1] if abs(e[0]@a)>.8 else e[0];nrm=nrm-a*(nrm@a);nrm/=np.linalg.norm(nrm);nrm*=np.sign(nrm@np.array([-.7*np.sign(h[0]),-.7,0])) or 1
    b=np.cross(a,nrm);s,t,u=q@a,q@nrm,q@b;mid=np.median(t[(s>.02)&(s<.09)]);uc=np.median(u[(s>.05)]);t=t-mid
    # thumb folds across
    side=u-uc;over=np.sign(side)*np.maximum(np.abs(side)-.042,0);thumb=(s<.115)&(np.abs(side)>.042);side=side-over*.62*amount;t=t+np.where(thumb,np.abs(over)*.75*amount,0)
    s0,r=cf.get('palm',.078),.031;L=max(s.max()-s0,.01);turn=min(L/r,3.9)*amount;R=L/max(turn,.05);past=np.clip(s-s0,0,None);th=past/R
    s2=np.where(past>0,s0+(R-t)*np.sin(th),s);t2=np.where(past>0,R-(R-t)*np.cos(th),t)
    HOLD[n]=h+a*(s0+.004)+nrm*(mid+R*.98 if amount>.6 else mid+.035)+b*uc
    out=c.copy();out[m]=h+np.outer(s2,a)+np.outer(t2+mid,nrm)+np.outer(side+uc,b);print('fist',n,int(m.sum()),'normal',nrm.round(2),'reach',round(float(s.max()),3));return out
cr=cf.get('curl',[1,1]);c1=fist(co(o),-1,'R',cr[0]);c1=fist(c1,1,'L',cr[1]);setco(o,c1)
# where is bare skin? hands past the wrist, and any listed boxes
me=o.data;mask=np.zeros((H,W),bool);U=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].data.foreach_get('uv',U);U=U.reshape(-1,2)*[W,H];boxes=cf.get('skin',[])
for p in me.polygons:
    q=np.mean(c[list(p.vertices)],0);x=abs(q[0]);hit=any(b[0]<=x<=b[1] and b[2]<=q[2]<=b[3] for b in boxes)
    if not hit:continue
    t=U[list(p.loop_indices)];lo=np.maximum(np.floor(t.min(0)).astype(int)-3,0);hi=np.minimum(np.ceil(t.max(0)).astype(int)+4,[W,H]);mask[lo[1]:hi[1],lo[0]:hi[0]]=True
L=np.where(A[:,:3]<=.04045,A[:,:3]/12.92,((np.maximum(A[:,:3],.04045)+.055)/1.055)**2.4) if im.colorspace_settings.name!='sRGB' else A[:,:3]
r,g,b=A[:,0],A[:,1],A[:,2];sk=mask.ravel()&(r>cf['pale'])&(r>b*1.28)&(g<r*.9)&(g>r*.4)&(g>b*.85);print('skin texels',int(sk.sum()))
gl=cf.get('glow');glow=None
if gl:
    def glow(a):
        q=a[:,:3];mx=q.max(1);mn=q.min(1);sat=(mx-mn)/np.maximum(mx,.01);ch=q[:,gl[0]]==mx;return np.where(ch&(sat>gl[1])&(mx>gl[2]),1.,0.)*(q[:,gl[0]]>gl[3]*np.maximum(q[:,(gl[0]+1)%3],q[:,(gl[0]+2)%3]))
mt=o.data.materials[0];tone(mt,gamma=cf['gamma'],gain=cf['gain'],rough=tuple(cf['rough']),metal=cf['metal'],glow=glow,strength=1.4)
s=mt.node_tree.nodes['Principled BSDF'].inputs['Roughness'].links[0].from_node;ri=s.inputs[0].links[0].from_node.image;R=px(ri)
if cf.get('steel'):
    mx=A[:,:3].max(1);mn=A[:,:3].min(1);sat=(mx-mn)/np.maximum(mx,.01);grey=(sat<.24)&(mx>.18)&(mx<.62);gold=(r>.35)&(b<r*.5)&(g>r*.55)&(g<r*.85);z=(grey|gold)&~sk;R[z,2]=cf['steel'];R[z,1]=np.where(grey[z],.40,.36)
R[:,0]=np.where(sk,0,1);R[sk,1]=.62;R[sk,2]=0;put(ri,R)
if sk.any():
    # one plain skin colour for all, so the tint of each ancestry lands right
    ci=mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links[0].from_node.image;Q=px(ci);m=np.median(Q[sk,:3],0);want=np.array([0xe2,0xa0,0x77])/255.;print('skin was',m);Q[sk,:3]=np.clip(want*np.clip(Q[sk,:3]/m,.05,9)**.55,0,np.minimum(1,want*1.13));put(ci,Q)
# townsfolk: ivory cloth takes the coat colour, turquoise the trimming. Both are stored as plain light and shade.
if cf.get('dye'):
    ci=mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links[0].from_node.image;Q=px(ci);q=A[:,:3];mx=q.max(1);mn=q.min(1);d=np.maximum(mx-mn,1e-6);sat=d/np.maximum(mx,.01)
    hue=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    trim=(hue>140)&(hue<215)&(sat>.26)&(mx>.10)&~sk;coat=~trim&~sk&(sat<cf.get('ivory',.30))&(mx>cf.get('white',.42))&(r>=b*.98)
    # no dye on bare hands or on boots
    low=np.zeros((H,W),bool)
    for p in me.polygons:
        if np.mean(c[list(p.vertices)],0)[2]<cf.get('dyefrom',.38):
            t=U[list(p.loop_indices)];lo=np.maximum(np.floor(t.min(0)).astype(int)-2,0);hi=np.minimum(np.ceil(t.max(0)).astype(int)+3,[W,H]);low[lo[1]:hi[1],lo[0]:hi[0]]=True
    trim&=~low.ravel()&~mask.ravel();coat&=~low.ravel()&~mask.ravel()
    R=px(ri)
    for z,v in((coat,.35),(trim,.65)):
        if z.sum()<50:continue
        l=(q[z]@[.3,.55,.15]);R[z,0]=v;R[z,1]=np.maximum(R[z,1],.8);R[z,2]=0;Q[z,:3]=np.clip(.77*(l/np.percentile(l,60))**.9,0,1)[:,None];print('dyed',v,int(z.sum()))
    put(ri,R);put(ci,Q)
# bare white patches left where hair was: paint them like the cloth or steel around them
for x1,y0,y1,z0,z1,lo_,col in cf.get('paint',[]):
    mk=np.zeros((H,W),bool)
    for p in me.polygons:
        q=np.mean(c[list(p.vertices)],0)
        if abs(q[0])<x1 and y0<q[1]<y1 and z0<q[2]<z1:
            t=U[list(p.loop_indices)];lo=np.maximum(np.floor(t.min(0)).astype(int)-2,0);hi=np.minimum(np.ceil(t.max(0)).astype(int)+3,[W,H]);mk[lo[1]:hi[1],lo[0]:hi[0]]=True
    ci=mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links[0].from_node.image;Q=px(ci);k=mk.ravel()&(Q[:,:3].min(1)>lo_);Q[k,:3]=np.array(col)*np.clip(Q[k,:3].mean(1)/.8,.8,1.1)[:,None];put(ci,Q);print('painted',int(k.sum()),'of',int(mk.sum()))
FR=frames(j);PA=dict(HERO)
for n,q in HOLD.items():FR['grip'+n]=(FR['hand'+n][0],q);PA['grip'+n]='hand'+n
rg=skeleton([o],PA,FR);export(f'/tmp/hf/out/{out}.glb',o,rg)
bpy.context.view_layer.update();view(f'/tmp/hf/out/{out}-rest.png',o,((0,5),(180,8)),500,(0,0,1),2.15)
for n,ax,d in(('armL','X',-70),('elbowL','X',-50),('legL','X',-40),('shinL','X',45),('legR','X',25),('shinR','X',20)):
    b=rg.pose.bones[n];b.rotation_mode='XYZ';setattr(b.rotation_euler,ax.lower(),math.radians(d))
bpy.context.view_layer.update();view(f'/tmp/hf/out/{out}-bend.png',o,((0,5),(60,5),(-60,5),(180,8)),500,(0,0,1),2.3)
# where the pose above tears: long edges that were short at rest
ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;q=np.empty(len(ev.vertices)*3,'f4');ev.vertices.foreach_get('co',q);q=q.reshape(-1,3);rest=co(o);ed=np.array([e.vertices[:] for e in o.data.edges]);a=np.linalg.norm(rest[ed[:,0]]-rest[ed[:,1]],axis=1);b=np.linalg.norm(q[ed[:,0]]-q[ed[:,1]],axis=1)
bad=np.nonzero(b-a>.09)[0];ids=sorted(bad,key=lambda i:a[i]-b[i]);print('TORN',out,len(bad))
gn=[g.name for g in o.vertex_groups];tops=lambda v:max(o.data.vertices[int(v)].groups,key=lambda g:g.weight);nm=lambda v:gn[tops(v).group]
from collections import Counter
C2=Counter();pos={}
for i in bad:
    k=tuple(sorted((nm(ed[i,0]),nm(ed[i,1]))));C2[k]+=1;pos.setdefault(k,[]).append(rest[ed[i]].mean(0))
for k,n in C2.most_common(5):p=np.array(pos[k]);print('  ',k,n,'from',p.min(0).round(2),'to',p.max(0).round(2))
