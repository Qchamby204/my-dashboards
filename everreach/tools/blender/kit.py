# Sculpting kit: body with reduced skeleton, fitted shells, trims, hair, painted materials.
import sys;sys.path.insert(0,'/tmp/work')
import bpy,bmesh,numpy as np,math,mh
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
V=lambda *a:np.array(a,float)
def B(v):return np.stack([v[...,0],-v[...,2],v[...,1]],-1)/10   # MakeHuman to Blender
def nrm(a):return a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9)
def sm(a,b,x):t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
def hexc(h,f=1):
    h=h.lstrip('#');c=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]);return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)*f
BONES=['hips','torso','head','armL','elbowL','handL','armR','elbowR','handR','legL','shinL','ankleL','legR','shinR','ankleR','cape']
def reduce_name(n):
    s='L' if n.endswith('.L') else 'R';b=n.split('.')[0]
    if b.startswith(('upperarm',)):return 'arm'+s
    if b.startswith('lowerarm'):return 'elbow'+s
    if b.startswith(('wrist','finger','metacarpal')):return 'hand'+s
    if b.startswith('upperleg'):return 'leg'+s
    if b.startswith('lowerleg'):return 'shin'+s
    if b.startswith(('foot','toe')):return 'ankle'+s
    if b.startswith(('root','pelvis','spine05')):return 'hips'
    if b.startswith(('spine','clavicle','shoulder','breast')):return 'torso'
    if b=='neck01':return 'torso'
    return 'head'
class Body:
    def __init__(s,W,curl=1.0,edit=None):
        v=mh.shape(W);m,a=mh.base();s.meta=m;s.arr=a
        if edit is not None:v=edit(v)
        s.mhv=v;names=[b['name'] for b in m['bones']];s.names=names
        off=a['wOff'];n=len(v);F=np.zeros((n,len(names)))
        rows=np.repeat(np.arange(n),np.diff(off));np.add.at(F,(rows,a['wBone']),a['wVal']);F/=F.sum(1,keepdims=True)+1e-9
        v=s.fist(v,F,curl) if curl else v
        s.lo=v[:13380,1].min();v[:,1]-=s.lo;s.v=v;s.p=B(v)
        R=np.zeros((n,len(BONES)))
        for i,b in enumerate(names):R[:,BONES.index(reduce_name(b))]+=F[:,i]
        s.w=R;s.full=F
        fv,fu,uv=mh.faces(a);keep=(fv<13380).all(1);s.f=fv[keep];s.fu=fu[keep];s.uv=uv
        J=lambda q:B(mh.joint(v,q))
        j={}
        for S in 'LR':
            j['arm'+S]=J(f'upperarm01.{S}____head');j['elbow'+S]=J(f'lowerarm01.{S}____head');j['hand'+S]=J(f'wrist.{S}____head');j['tip'+S]=J(f'finger3-1.{S}____head')
            j['leg'+S]=J(f'upperleg01.{S}____head');j['shin'+S]=J(f'lowerleg01.{S}____head');j['ankle'+S]=J(f'foot.{S}____head')
        j['cape']=V(0,.12,j['armL'][2]+.0);j['hips']=V(0,0,j['legL'][2]);j['torso']=V(0,j['hips'][1],j['hips'][2]);j['head']=J('neck03____head');j['head'][0]=0
        s.j=j;s.dom=R.argmax(1)
        s.kd=KDTree(13380)
        for i in range(13380):s.kd.insert(s.p[i],i)
        s.kd.balance()
    def fist(s,v,F,k):
        # Curl fingers round a grip, forward kinematics over the full source skeleton.
        names=s.names;par={b['name']:b['parent'] for b in s.meta['bones']};J=lambda q:mh.joint(v,q)
        out=v.copy();acc=np.zeros_like(v);tot=np.zeros(len(v))
        for S in 'L':
            wr=J(f'wrist.{S}____head');k1=J(f'finger2-1.{S}____head');k4=J(f'finger5-1.{S}____head')
            axis=nrm(k4-k1)*(1 if S=='L' else -1);M={}
            # palm normal decides curl direction
            fd=nrm(J(f'finger3-1.{S}____head')-wr);pn=nrm(np.cross(axis,fd));pn_in=pn*(1 if S=='L' else -1)*s.curlsign
            for f in range(1,6):
                P=np.eye(4)
                for seg in (1,2,3):
                    nm=f'finger{f}-{seg}.{S}';h=J(nm+'____head')
                    if f==1:
                        th=nrm(J(f'finger1-3.{S}____tail')-J(f'finger1-1.{S}____head'))
                        # the thumb folds over the knuckles
                        goal=J(f'finger3-1.{S}____tail')+pn_in*.35;ax=nrm(np.cross(th,nrm(goal-J(f'finger1-1.{S}____head'))))*(1 if S=='L' else -1)*s.curlsign;ang=[.45,.5,.6][seg-1]*k
                    else:ax=axis;ang=[1.25,1.45,.95][seg-1]*k
                    R=np.array(Matrix.Rotation(ang*(1 if S=='L' else -1)*s.curlsign,4,Vector(ax)))
                    T=np.eye(4);T[:3,3]=h;Ti=np.eye(4);Ti[:3,3]=-h;P=P@T@R@Ti;M[nm]=P.copy()
            for nm,P in M.items():
                w=F[:,names.index(nm)];i=np.where(w>0)[0];q=(P[:3,:3]@v[i].T).T+P[:3,3];acc[i]+=q*w[i,None];tot[i]+=w[i]
        out=acc+v*(1-tot[:,None])
        t=KDTree(len(v))
        for i,q in enumerate(v):t.insert(q,i)
        t.balance()
        for i in np.where(v[:,0]<-2.5)[0]:
            c,q,d=t.find(v[i]*V(-1,1,1))
            if d<.02:out[i]=out[q]*V(-1,1,1)
        return out
    curlsign=1
    def weights(s,p,k=6):
        w=np.zeros((len(p),len(BONES)))
        for i,q in enumerate(p):
            for co,idx,d in s.kd.find_n(q,k):w[i]+=s.w[idx]/(d+.004)
        return w/w.sum(1,keepdims=True)
    def bvh(s,bones,extra=None):
        ids=[BONES.index(b) for b in bones];ok=s.w[:,ids].sum(1)>.45
        f=s.f[ok[s.f].all(1)];return BVHTree.FromPolygons(s.p.tolist(),[list(dict.fromkeys(q)) for q in f.tolist()])
class Sec:
    """A limb or the torso seen as a stack of cross sections; t is metres along the axis."""
    def __init__(s,bvh,c,f,side):s.b,s.c,s.f,s.s=bvh,c,f,side
    def dir(s,th):return s.f*math.cos(th)+s.s*math.sin(th)
    def r(s,t,th,far=.7):
        c=s.c(t);d=s.dir(th);h=s.b.ray_cast(Vector(c+d*far),Vector(-d),far)
        return float(np.dot(np.array(h[0])-c,d)) if h[0] is not None else np.nan
PIECES=[]
def near(sec,t,th):
    for d in(0,.1,-.1,.2,-.2,.35,-.35,.5,-.5):
        for e in(0,.02,-.02,.05,-.05,.09,-.09):
            r=sec.r(t+e,th+d)
            if r==r:return r
    return .09
class Piece:
    def __init__(s,name,mat,p,f,col,w,uv=None):
        assert np.isfinite(np.asarray(p,float)).all(),'bad points in '+name
        s.name,s.mat=name,mat;s.p=np.asarray(p,float);s.f=[list(q) for q in f];s.w=w;s.uv=uv
        c=np.asarray(col,float);s.col=np.broadcast_to(c,(len(s.p),3)).copy();s.mirror=False;s.luv=None;s.dens=None;s.glow=0;s.art=None;s.crown=False;PIECES.append(s)
def fill(a,closed):
    # patch misses by diffusing neighbours
    a=a.copy();bad=np.isnan(a)
    a[bad]=np.nanmean(a) if (~bad).any() else .1
    for _ in range(60):
        q=np.pad(a,((1,1),(0,0)),'edge');l=np.roll(a,1,1);r=np.roll(a,-1,1)
        if not closed:l[:,0]=a[:,0];r[:,-1]=a[:,-1]
        a[bad]=((q[:-2]+q[2:]+l+r)/4)[bad]
    return a
def blur(a,n,closed):
    for _ in range(n):
        q=np.pad(a,((1,1),(0,0)),'edge');l=np.roll(a,1,1);r=np.roll(a,-1,1)
        if not closed:l[:,0]=a[:,0];r[:,-1]=a[:,-1]
        a=.4*a+.15*(q[:-2]+q[2:]+l+r)
    return a
def patch(body,name,mat,sec,bot,top,th=(-math.pi,math.pi),nu=32,nv=14,off=.01,smooth=2,thick=.007,col=(.5,.5,.5),w=None,rim=None,rimr=.006,rimc=None,rimm='gold',rims='bt',lift=None,vs=None,hull=0,cap=None):
    closed=abs(th[1]-th[0]-2*math.pi)<1e-3
    us=np.linspace(0,1,nu+(0 if closed else 1),endpoint=not closed);vs=np.linspace(0,1,nv+1) if vs is None else np.asarray(vs);nv=len(vs)-1
    ths=th[0]+(th[1]-th[0])*us;f=lambda g,x:g(x) if callable(g) else g
    TT=np.array([[f(bot,a)+(f(top,a)-f(bot,a))*v for a in ths] for v in vs])
    R=np.array([[sec.r(TT[i,k],ths[k]) for k in range(len(ths))] for i in range(nv+1)]);R=fill(R,closed);R=np.minimum(R,cap) if cap else R
    if hull:  # cloth and plate bridge hollows instead of following every muscle
        for _ in range(hull):R=np.maximum(R,blur(R,3,closed))
    R=blur(R,smooth,closed)
    U,W_=np.meshgrid(us,vs);TH,_=np.meshgrid(ths,vs)
    O=off(U,W_,TH,TT) if callable(off) else off
    R=R+O
    P=np.array([[sec.c(TT[i,k])+sec.dir(ths[k])*R[i,k] for k in range(len(ths))] for i in range(nv+1)])
    if lift is not None:P=P+lift(U,W_,TH,TT)
    n=len(ths);idx=lambda i,k:i*n+k%n
    F=[(idx(i,k),idx(i,k+1),idx(i+1,k+1),idx(i+1,k)) for i in range(nv) for k in range(n if closed else n-1)]
    flip=np.dot(np.cross(sec.f,sec.s),sec.c(1.)-sec.c(0.))<0
    # inner side
    D=np.array([sec.dir(a) for a in ths]);inner=P-D[None]*thick
    m=P.size//3;pts=np.concatenate([P.reshape(-1,3),inner.reshape(-1,3)]);F2=[tuple(m+q for q in reversed(g)) for g in F]
    E=[(idx(0,k+1),idx(0,k),m+idx(0,k),m+idx(0,k+1)) for k in range(n if closed else n-1)]+[(idx(nv,k),idx(nv,k+1),m+idx(nv,k+1),m+idx(nv,k)) for k in range(n if closed else n-1)]
    if not closed:E+=[(idx(i,0),idx(i+1,0),m+idx(i+1,0),m+idx(i,0)) for i in range(nv)]+[(idx(i+1,n-1),idx(i,n-1),m+idx(i,n-1),m+idx(i+1,n-1)) for i in range(nv)]
    keep=[q for q in F2 if any(x-m<2*n or x-m>=m-2*n for x in q)] if closed and nv>4 else F2
    c=col(U,W_,TH,TT).reshape(-1,3) if callable(col) else np.broadcast_to(np.asarray(col,float),(m,3))
    pc=Piece(name,mat,pts,F+keep+E,np.concatenate([c,c*.35]),None)
    pc.w=weigh(body,pts,w)
    pc.grid=P;pc.closed=closed
    al=np.linalg.norm(np.roll(P,-1,1)-P,axis=2).mean(0);su=np.concatenate([[0],np.cumsum(al)]);av=np.linalg.norm(np.diff(P,axis=0),axis=2).mean(1);sv=np.concatenate([[0],np.cumsum(av)])
    pc.luv=[];pc.dens=[]
    for i in range(nv):
        for k in range(n if closed else n-1):pc.luv.append([(su[k],sv[i]),(su[k+1],sv[i]),(su[k+1],sv[i+1]),(su[k],sv[i+1])])
    if flip:pc.f=[list(reversed(q)) for q in pc.f];pc.luv=[q[::-1] for q in pc.luv]
    pc.dens=[1]*len(F)+[.1]*len(keep)+[.35]*len(E)
    if rim is not None:
        edges=[]
        if 'b' in rims:edges.append((P[0],closed))
        if 't' in rims:edges.append((P[-1],closed))
        if not closed and 's' in rims:edges+=[(P[:,0],False),(P[:,-1],False)]
        if 'o' in rims:edges=[(np.concatenate([P[0],P[1:,-1],P[-1][::-1][1:],P[::-1][1:-1,0]]),True)]
        for e,cl in edges:tube(body,name+'_rim',rimm,e,rimr,rim,w,cl)
    return pc
def weigh(body,p,w):
    if w is None:return body.weights(p)
    if callable(w):return w(p)
    o=np.zeros((len(p),len(BONES)))
    for k,x in w.items():o[:,BONES.index(k)]=x
    return o/o.sum(1,keepdims=True)
def tube(body,name,mat,path,r,col,w=None,closed=False,n=6,taper=None,flat=1.0,up=None,cap=True):
    path=np.asarray(path,float);N=len(path)
    if closed:tan=nrm(np.roll(path,-1,0)-np.roll(path,1,0))
    else:tan=nrm(np.gradient(path,axis=0))
    ref=V(0,0,1) if up is None else np.asarray(up,float);prev=None;P=[]
    for i in range(N):
        t=tan[i];a=(ref if ref.ndim==1 else ref[i]) if prev is None or up is not None else prev
        a=a-t*np.dot(a,t)
        if np.linalg.norm(a)<1e-4:a=V(1,0,0)-t*t[0]
        a=nrm(a);b=np.cross(t,a);prev=a
        rr=(r[i] if np.ndim(r) else r)*(taper(i/(N-1)) if taper else 1)
        for k in range(n):q=2*math.pi*(k+.5)/n;P.append(path[i]+a*math.cos(q)*rr*flat+b*math.sin(q)*rr)
    F=[(i*n+(k+1)%n,(i+1)%N*n+(k+1)%n,(i+1)%N*n+k,i*n+k) for i in range(N if closed else N-1) for k in range(n)]
    if not closed and cap:F+=[tuple(reversed(range(n))),tuple((N-1)*n+k for k in range(n))]
    P=np.array(P);c=np.asarray(col,float)
    if c.ndim==2:c=np.repeat(c,n,0)
    pc=Piece(name,mat,P,F,c,None);pc.w=weigh(body,P,w)
    L=np.linalg.norm(np.diff(np.concatenate([path,path[:1]]) if closed else path,axis=0),axis=1);sl=np.concatenate([[0],np.cumsum(L)]);rm=float(np.mean(r))*(.75 if flat<.6 else 1);pc.luv=[]
    for i in range(N if closed else N-1):
        for k in range(n):g=2*math.pi*rm/n;pc.luv.append([(sl[i],(k+1)*g),(sl[i+1],(k+1)*g),(sl[i+1],k*g),(sl[i],k*g)])
    pc.dens=[1]*len(pc.luv)+[.4]*(len(F)-len(pc.luv));return pc
def blob(body,name,mat,c,size,col,w,seg=14,rings=8,rot=None,shape=None):
    P=[];F=[]
    for i in range(rings+1):
        a=math.pi*i/rings
        for k in range(seg):b=2*math.pi*k/seg;P.append((math.sin(a)*math.cos(b),math.sin(a)*math.sin(b),math.cos(a)))
    P=np.array(P)
    if shape:P=shape(P)
    P=P*np.asarray(size)
    if rot is not None:P=P@np.asarray(rot).T
    P=P+c
    F=[(i*seg+k,(i+1)*seg+k,(i+1)*seg+(k+1)%seg,i*seg+(k+1)%seg) for i in range(rings) for k in range(seg)]
    pc=Piece(name,mat,P,F,col,None);pc.w=weigh(body,P,w);return pc
SWAP=[BONES.index(b[:-1]+('R' if b[-1]=='L' else 'L')) if b[-1] in 'LR' and b not in('torso','head','hips','cape') else i for i,b in enumerate(BONES)]
def mirror(since):
    """Copy everything made on the left since this index to the right; the copies share texture space."""
    for q in PIECES[since:]:
        r=Piece(q.name+'~',q.mat,q.p*V(-1,1,1),[tuple(reversed(f)) for f in q.f],q.col,q.w[:,SWAP]);r.mirror=q
def limb(body,a,b,bones,fwd=None):
    A,Bn=body.j[a],body.j[b];ax=nrm(Bn-A);f=V(0,-1,0) if fwd is None else fwd;f=nrm(f-ax*np.dot(f,ax));side=np.cross(ax,f)
    if side[0]<0 and a[-1]=='L':side=-side
    return Sec(body.bvh(bones),lambda t:A+ax*t,f,side),float(np.linalg.norm(Bn-A))
def torso(body,bones=('torso','hips','legL','legR','head')):
    ids=[BONES.index(b) for b in ('torso','hips')];ok=(body.w[:13380][:,ids].sum(1)>.6);q=body.p[:13380][ok];zs=np.linspace(q[:,2].min(),q[:,2].max(),24)
    cy=[]
    for z in zs:
        r=q[np.abs(q[:,2]-z)<.04];cy.append((r[:,1].min()+r[:,1].max())/2 if len(r) else 0)
    cy=np.convolve(np.pad(cy,2,'edge'),np.ones(5)/5,'valid')
    return Sec(body.bvh(bones),lambda z:V(0,np.interp(z,zs,cy),z),V(0,-1,0),V(1,0,0))
# ---- painted materials -------------------------------------------------
def N(nt,t,**k):
    n=nt.nodes.new(t)
    for a,b in k.items():
        if a.startswith('i_'):n.inputs[int(a[2:])].default_value=b
        else:setattr(n,a,b)
    return n
def material(kind,bake=True):
    name='paint_'+kind;kind,_,art=kind.partition(':')
    if name in bpy.data.materials:return bpy.data.materials[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();L=nt.links.new
    def math_(op,a,b=None,c=None,clamp=False):
        n=N(nt,'ShaderNodeMath',operation=op,use_clamp=clamp)
        for i,x in enumerate((a,b,c)):
            if x is None:continue
            if isinstance(x,(int,float)):n.inputs[i].default_value=x
            else:L(x,n.inputs[i])
        return n.outputs[0]
    def ramp(x,a,b,c=0,d=1,smooth=True):
        n=N(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR');L(x,n.inputs[0])
        for i,q in enumerate((a,b,c,d)):n.inputs[i+1].default_value=q
        return n.outputs[0]
    def mix(f,a,b,mode='MIX'):
        n=N(nt,'ShaderNodeMix',data_type='RGBA',blend_type=mode,clamp_result=False)
        for s,x in ((n.inputs[0],f),(n.inputs[6],a),(n.inputs[7],b)):
            if isinstance(x,(int,float)):s.default_value=x
            elif isinstance(x,(tuple,list,np.ndarray)):s.default_value=(*x[:3],1)
            else:L(x,s)
        return n.outputs[2]
    def scale(c,f):
        n=N(nt,'ShaderNodeVectorMath',operation='SCALE');L(c,n.inputs[0])
        if isinstance(f,(int,float)):n.inputs[3].default_value=f
        else:L(f,n.inputs[3])
        return n.outputs[0]
    geo=N(nt,'ShaderNodeNewGeometry');sep=N(nt,'ShaderNodeSeparateXYZ');L(geo.outputs['Normal'],sep.inputs[0]);pos=N(nt,'ShaderNodeSeparateXYZ');L(geo.outputs['Position'],pos.inputs[0])
    def noise(sc,det=3,dist=0,vec=None,stretch=None):
        n=N(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc;n.inputs['Detail'].default_value=det;n.inputs['Distortion'].default_value=dist
        mp=N(nt,'ShaderNodeMapping');L(vec or geo.outputs['Position'],mp.inputs[0])
        if stretch:mp.inputs[3].default_value=stretch
        L(mp.outputs[0],n.inputs[0]);return n.outputs[0]
    vc=N(nt,'ShaderNodeVertexColor',layer_name='Col');col,lit=vc.outputs[0],vc.outputs[1]
    if art:
        im=bpy.data.images.load(f'/tmp/work/art/{art}.png');im.alpha_mode='CHANNEL_PACKED';tx=N(nt,'ShaderNodeTexImage',image=im,extension='EXTEND');L(N(nt,'ShaderNodeUVMap',uv_map='Art').outputs[0],tx.inputs[0]);col,lit=tx.outputs[0],tx.outputs[1]
    gl=N(nt,'ShaderNodeEmission');gl.name='glow';L(col,gl.inputs[0]);L(lit,gl.inputs[1])
    ao=N(nt,'ShaderNodeAmbientOcclusion',samples=8);ao.inputs['Distance'].default_value=.14;ao1=ramp(ao.outputs['AO'],.25 if kind=='gold' else .12,1.0 if kind=='gold' else .92)
    fine=N(nt,'ShaderNodeAmbientOcclusion',samples=8);fine.inputs['Distance'].default_value=.028;ao2=ramp(fine.outputs['AO'],.3,.95)
    bev=N(nt,'ShaderNodeBevel',samples=6);bev.inputs[0].default_value=.009
    dp=N(nt,'ShaderNodeVectorMath',operation='DOT_PRODUCT');L(bev.outputs[0],dp.inputs[0]);L(geo.outputs['Normal'],dp.inputs[1]);edge=math_('MULTIPLY',ramp(dp.outputs['Value'],.985,.86),ao2)
    big=noise(5,2,.6);mid=noise(17,4,.8);small=noise(60,3,.4)
    height=ramp(pos.outputs[2],0,1.9,.72,1.12,False);top=ramp(sep.outputs[2],-1,1,.60,1.24)
    P=dict(skin=(.55,.5,.08,.1),cloth=(1.0,.95,.42,.22),leather=(1.0,1.0,.85,.34),metal=(.95,1.0,1.0,.2),gold=(1.0,1.0,1.0,.16),hair=(.85,.6,.3,.2),gem=(.2,.3,.5,.1),eye=(.6,.2,0,.0),wood=(.8,.8,.5,.35),fur=(.9,.7,.45,.34),mail=(.95,.6,.9,.2))[kind]
    # variation in value and warmth, as if laid in with a broad brush
    var=ramp(math_('ADD',math_('MULTIPLY',big,.5),math_('MULTIPLY',mid,.5)),.32,.68,1-P[3],1+P[3]);c=scale(col,var)
    warm=mix(ramp(big,.35,.65),(1.05,.98,.93),(.95,1.0,1.08));c=mix(1.0,c,warm,'MULTIPLY')
    if kind in('metal','gold'):
        # painted reflections: a dark horizon, a cool sky and a warm bounce
        r=N(nt,'ShaderNodeValToRGB');w=math_('ADD',math_('ADD',math_('MULTIPLY',sep.outputs[2],.5),.5),math_('MULTIPLY',math_('SUBTRACT',mid,.5),.22))
        w=math_('ADD',w,math_('MULTIPLY',sep.outputs[0],.07));L(w,r.inputs[0]);e=r.color_ramp.elements
        stops=[(0,(.42,.4,.42)),(.3,(.62,.56,.52)),(.47,(.36,.38,.46)),(.56,(.9,.92,1.0)),(.72,(1.12,1.14,1.2)),(1,(1.7,1.72,1.75))] if kind=='metal' else [(0,(.34,.24,.2)),(.3,(.75,.55,.4)),(.46,(.5,.36,.28)),(.56,(1,.95,.85)),(.75,(1.2,1.18,1.05)),(1,(1.9,1.9,1.7))]
        while len(e)<len(stops):e.new(.5)
        for q,(x,k) in zip(e,stops):q.position=x;q.color=(*[y/2 for y in k],1)
        c=mix(1.0,c,scale(r.outputs[0],2.0),'MULTIPLY')
        scr=ramp(noise(34,5,1.2,stretch=(1,1,.18)),.63,.7);c=mix(math_('MULTIPLY',scr,.25),c,scale(col,1.9))
        c=mix(math_('MULTIPLY',ramp(math_('MULTIPLY',mid,math_('SUBTRACT',1,ao1)),.22,.5),.35),c,(.05,.035,.03))
    if kind=='mail':
        # rows of small rings: a bright rim round a dark hole
        v=N(nt,'ShaderNodeTexVoronoi',feature='F1');v.inputs['Scale'].default_value=62;v.inputs['Randomness'].default_value=.12;L(geo.outputs['Position'],v.inputs[0]);d=v.outputs[0]
        c=scale(c,math_('ADD',ramp(d,.50,.36,.30,1.45),ramp(d,.10,.26,-.95,0)));c=mix(1.0,c,mix(ramp(sep.outputs[2],-.5,.7),(.62,.62,.74),(1.25,1.27,1.3)),'MULTIPLY')
    if kind=='leather':
        v=N(nt,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE');v.inputs['Scale'].default_value=70;L(geo.outputs['Position'],v.inputs[0]);c=scale(c,ramp(v.outputs[0],0,.12,.84,1.0))
        c=mix(math_('MULTIPLY',ramp(small,.56,.7),.22),c,scale(col,1.7))
    if kind=='cloth':
        c=scale(c,ramp(noise(22,3,.5,stretch=(1,1,.16)),.3,.7,.80,1.17))
    if kind in('hair','fur'):
        c=scale(scale(c,ramp(small,.3,.7,.92,1.08)),ramp(noise(60,3,.55,stretch=(1,1,.14)),.32,.68,.72,1.30))
    sh=mix(1.0,c,(.46,.20,.12) if kind=='gold' else (.36,.30,.42) if kind!='skin' else (.62,.33,.30),'MULTIPLY')
    c=mix(math_('MULTIPLY',math_('SUBTRACT',1,ao1),P[0]),c,sh)
    c=mix(math_('MULTIPLY',math_('SUBTRACT',1,ao2),P[1]),c,mix(1.0,c,(.26,.09,.06) if kind=='gold' else (.22,.17,.2) if kind!='skin' else (.5,.24,.2),'MULTIPLY'))
    c=mix(math_('MULTIPLY',edge,P[2]),c,mix(1.0,scale(col,1.9 if kind in('metal','gold') else 2.0),(.05,.045,.03),'ADD'))
    c=scale(c,math_('MULTIPLY',height,top) if kind not in('eye','gem') else 1.0)
    em=N(nt,'ShaderNodeEmission');L(c,em.inputs[0]);out=N(nt,'ShaderNodeOutputMaterial');L(em.outputs[0],out.inputs[0]);m['c']=1
    # relief for the normal picture
    bs=N(nt,'ShaderNodeBsdfDiffuse');bs.name='relief';bp=N(nt,'ShaderNodeBump');bp.inputs['Distance'].default_value=.01
    hgt={'cloth':noise(24,4,.6,stretch=(1,1,.3)),'leather':small,'metal':mid,'hair':small,'fur':small,'mail':small}.get(kind,mid);bp.inputs['Strength'].default_value={'cloth':.55,'leather':.45,'metal':.16,'gold':.1,'hair':.4,'fur':.5}.get(kind,.06)
    L(hgt,bp.inputs['Height']);L(bev.outputs[0],bp.inputs['Normal']);L(bp.outputs[0],bs.inputs['Normal']);return m
def volume(q):
    c=q.p.mean(0);return sum(np.dot(q.p[f[0]]-c,np.cross(q.p[f[k]]-c,q.p[f[k+1]]-c)) for f in q.f for k in range(1,len(f)-1))
def show(pieces,suffix=''):
    print('inside out:',sorted({q.name for q in pieces if volume(q)<0}))
    out=[]
    for q in pieces:
        me=bpy.data.meshes.new(q.name);me.from_pydata(q.p.tolist(),[],[list(dict.fromkeys(f)) for f in q.f]);me.update()
        uv=me.uv_layers.new(name='UVMap');nl=len(me.loops);co=np.full((nl,2),-9.,'f4')
        if q.luv:z=np.array([x for f in q.luv for x in f],'f4');co[:len(z)]=z
        uv.uv.foreach_set('vector',co.ravel());x=me.attributes.new('dens','FLOAT','FACE');x.data.foreach_set('value',np.asarray(q.dens if q.dens else [1]*len(me.polygons),'f4'))
        if q.art is not None:
            u2=me.uv_layers.new(name='Art');vi=np.empty(nl,int);me.loops.foreach_get('vertex_index',vi);u2.uv.foreach_set('vector',np.asarray(q.art,'f4')[vi].ravel());me.uv_layers.active_index=0;me.uv_layers[0].active_render=True
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([q.col,(np.asarray(q.glow,float).reshape(-1,1) if np.ndim(q.glow) else np.full((len(q.p),1),float(q.glow)))],1).ravel().astype('f4'))
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(material(q.mat))
        o=bpy.data.objects.new(q.name+suffix,me);bpy.context.collection.objects.link(o)
        for i,b in enumerate(BONES):
            g=o.vertex_groups.new(name=b);col=q.w[:,i]
            for k in np.where(col>.004)[0]:g.add([int(k)],float(col[k]),'REPLACE')
        if q.mat in('metal','gold','leather'):
            md=o.modifiers.new('e','EDGE_SPLIT');md.split_angle=math.radians(48)
        out.append(o)
    return out
def bulk(b,k):
    """Heroic mass: thicken what hangs on each bone across its own axis, keeping every joint in place."""
    j=b.j;nxt={'armL':'elbowL','elbowL':'handL','handL':'tipL','legL':'shinL','shinL':'ankleL','armR':'elbowR','elbowR':'handR','handR':'tipR','legR':'shinR','shinR':'ankleR'}
    for q in PIECES:
        o=np.zeros_like(q.p)
        for i,n in enumerate(BONES):
            w=q.w[:,i:i+1]
            if not (w>0).any():continue
            f=k.get(n.rstrip('LR') if n not in('hips',) else n,1);h=j[n];d=q.p-h
            if n in nxt:
                a=nrm(j[nxt[n]]-h);al=(d@a)[:,None]*a;grow=f if np.isscalar(f) else f[0];ln=1 if np.isscalar(f) else f[1];r=h+al*ln+(d-al)*grow
            elif n.startswith('ankle'):r=V(h[0],h[1],0)+(q.p-V(h[0],h[1],0))*np.asarray(f if not np.isscalar(f) else (f,f,f))
            else:r=h+d*np.asarray(f if not np.isscalar(f) else (f,f,f))
            o+=w*r
        q.p=o/np.maximum(q.w.sum(1,keepdims=True),1e-6)
HEFT=dict(arm=1.14,elbow=1.28,hand=(1.30,1.18),leg=1.18,shin=1.38,ankle=(1.30,1.18,1.22),head=(1.16,1.14,1.13),torso=(1.07,1.06,1.0),hips=(1.05,1.05,1))
