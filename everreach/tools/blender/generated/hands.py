# Sculpts the hands every hero shares and writes them to ../../../handshapes.js.
#   python hands.py            needs numpy, scikit-image, bpy
# Space: the right hand's wrist joint. Fingers run down -Y, the thumb is towards +Z and the palm
# faces +X. A closed hand leaves a round hole along Z for a haft, centred on HOLE. Left hands are mirrored.
import numpy as np,base64,json,os,bpy
from skimage import measure
V=np.array;HOLES={'fist':(.034,-.092,.0175),'broad':(.0435,-.0985,.0275)}   # where the haft runs, and how thick it may be
def smin(a,b,k):
    if k<=0:return np.minimum(a,b)
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def cap(p,a,b,r,s=None):
    a,b=V(a,float),V(b,float);d=b-a;h=np.clip(((p-a)@d)/(d@d),0,1);r1,r2=r if isinstance(r,tuple) else (r,r)
    return np.linalg.norm(p-a-h[...,None]*d,axis=-1)-(r1+(r2-r1)*h)
def box(p,c,h,r,ry=0,rz=0):
    q=p-V(c);cz,sz=np.cos(rz),np.sin(rz);q=np.stack([q[...,0]*cz+q[...,1]*sz,-q[...,0]*sz+q[...,1]*cz,q[...,2]],-1)
    q=np.abs(q)-V(h)+r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
FZ=[.0415,.0140,-.0130,-.0385];FR=[.0143,.0150,.0144,.0126]
def fingers(kind):
    out=[]
    for i,(z,r) in enumerate(zip(FZ,FR)):
        if kind!='open':
            d=(i==3)*.004
            P=[(-.004,-.104+d,z*.94),(.022,-.1345+d,z),(.0600,-.1245+d,z),(.0705,-.0900+d,z*.98),(.0590,-.0720+d,z*.96)]
            if kind=='broad':P=[(-.004,-.104+d,z*.94),(.022,-.1460+d,z),(.0690,-.1400+d,z),(.0885,-.1000+d,z*.98),(.0760,-.0700+d,z*.96)]
        else:
            L=[.92,1,.95,.76][i];w=1+.22*L;c=[.0,.004,.010,.020][i]
            P=[(-.003,-.100,z*.96),(.004+c*.4,-.100-.048*L,z*w),(.016+c,-.100-.080*L,z*w*1.03),(.031+c*1.4,-.100-.103*L,z*w*1.02)]
        out.append((P,r))
    return out
def thumb(kind):
    return ([(.006,-.024,.034),(.036,-.056,.060),(.068,-.082,.055),(.0885,-.1005,.034)] if kind=='fist' else [(.006,-.024,.034),(.034,-.050,.062),(.076,-.070,.060),(.1015,-.0950,.038)] if kind=='broad' else [(.006,-.024,.034),(.026,-.062,.062),(.036,-.094,.074),(.043,-.120,.076)]),.0166
def sculpt(kind,style):
    fat={'bare':0,'glove':.0022,'gauntlet':.0028}[style]
    lo,hi=V([-.075,-.235,-.085]),V([.140,.085,.110]);st=.0024
    ax=[np.arange(l,h,st) for l,h in zip(lo,hi)];p=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    palm=np.full(p.shape[:3],9.)                                                  # four long bones that fan out from the wrist
    for z,r in zip(FZ,FR):palm=smin(palm,cap(p,(.001,-.020,z*.62),(-.002,-.100,z*.95),(.0175,r*1.12)),.007)
    palm=smin(palm,box(p,(.004,-.062,0),(.0130,.040,.040),.0125),.008)
    palm=smin(palm,cap(p,(.012,-.036,.026),(.018,-.062,.036),(.023,.017)),.014)   # ball of the thumb
    palm=smin(palm,cap(p,(.010,-.034,-.030),(.012,-.078,-.034),(.019,.014)),.012)
    w=p*V([1.22,1,1]);palm=smin(palm,cap(w,(0,.050,0),(0,-.030,0),(.0335,.0350)),.016)
    d=palm-fat;plates=np.full(d.shape,9.);cuts=[]
    for P,r in fingers(kind):
        f=None
        for k in range(len(P)-1):
            a=r*(1-.05*k);s=cap(p,P[k],P[k+1],(a*1.03,a*.95));s=smin(s,np.linalg.norm(p-V(P[k]),axis=-1)-a*(1.24 if k==0 else 1.12),.004)
            f=s if f is None else smin(f,s,.0035)
            if style=='gauntlet':
                A,B=V(P[k]),V(P[k+1]);C=A+(B-A)*.10;D=A+(B-A)*.80;q=cap(p,C,D,a*1.30+.0022)
                n=(B-A)/np.linalg.norm(B-A);t=(p-A)@n;L=np.linalg.norm(B-A)
                q=np.maximum(q,np.maximum(.04*L-t,t-.90*L));mid=(A+B)/2;out=mid-V([HOLES[kind][0],HOLES[kind][1],mid[2]]) if kind!='open' else V([-1.,.0,0]);out=out/np.linalg.norm(out)
                q=np.maximum(q,-((p-mid)@out)-.002);plates=np.minimum(plates,q)
        d=smin(d,f-fat*.6,.0022)
    T,r=thumb(kind)
    f=None
    for k in range(3):
        a=r*(1.12-.10*k);s=cap(p,T[k],T[k+1],(a*1.05,a*.95));f=s if f is None else smin(f,s,.006)
        if style=='gauntlet' and k:
            A,B=V(T[k]),V(T[k+1]);n=(B-A)/np.linalg.norm(B-A);t=(p-A)@n;L=np.linalg.norm(B-A);q=np.maximum(cap(p,A+(B-A)*.1,A+(B-A)*.8,a*1.28+.002),np.maximum(.04*L-t,t-.92*L));plates=np.minimum(plates,q)
    d=smin(d,f-fat*.6,.0085)
    if style=='gauntlet':
        back=box(p,(-.0175,-.055,0),(.0095,.040,.0525),.006);ridge=box(p,(-.0245,-.055,.002),(.0095,.036,.015),.004,rz=.05)
        knuck=np.full(d.shape,9.)
        for z,rr in zip(FZ,FR):knuck=np.minimum(knuck,np.linalg.norm((p-V([-.0095,-.108,z*.96]))*V([1,.9,1.02]),axis=-1)-rr*1.36)
        r2=np.hypot(p[...,0]*1.12,p[...,2]);y=p[...,1];flare=.0405+.10*np.clip(y+.022,0,.09)
        cuff=np.maximum(np.maximum(r2-flare,-(r2-flare+.013)),np.maximum(-.024-y,y-.030))
        rim=np.hypot(r2-.0450,(y-.030))-.0050;rim2=np.hypot(r2-.0405,y+.022)-.0052
        for q in (back,ridge,knuck,cuff,rim,rim2):plates=np.minimum(plates,q)
        d=np.minimum(d,plates)
    if style=='glove':
        r2=np.hypot(p[...,0]*1.15,p[...,2]);y=p[...,1]
        for h,q in ((.012,.0062),(-.006,.0045)):d=smin(d,np.hypot(r2-.0355-.0015,y-h)-q,.003)
        for z in (.027,.001,-.025):d=np.minimum(d,cap(p,(-.0195,-.088,z),(-.0195,-.045,z*.8),.0036))   # stitched ribs
    if kind!='open':                                                                 # a clean hole for the haft
        h=HOLES[kind];d=np.maximum(d,-(np.hypot(p[...,0]-h[0],p[...,1]-h[1])-h[2]))
    v,f,n,_=measure.marching_cubes(d,0,spacing=(st,)*3);v+=lo
    from scipy.ndimage import map_coordinates as mc
    at=lambda F,q:mc(F,((q-lo)/st).T,order=1,mode='nearest')
    g=np.stack(np.gradient(d,st),-1);N=np.stack([at(g[...,i],v) for i in range(3)],-1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    return v,f,d,plates,at,N
def reduce(v,f,tris):
    bpy.ops.wm.read_factory_settings(use_empty=True);m=bpy.data.meshes.new('h');m.from_pydata(v.tolist(),[],f.tolist());o=bpy.data.objects.new('h',m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    q=o.modifiers.new('d','DECIMATE');q.ratio=min(1,tris/len(f));e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
    return V([x.co[:] for x in e.vertices]),V([t.vertices[:] for t in e.loop_triangles])
out={}
for style,tris in (('bare',(1000,300)),('glove',(1100,320)),('gauntlet',(1700,420))):
    for kind in ('fist','broad','open'):
        v,f,d,plates,at,N=sculpt(kind,style);lods=[]
        for t in tris:
            a,b=reduce(v,f,t)
            g=np.stack(np.gradient(d,.0024),-1);n=np.stack([at(g[...,i],a) for i in range(3)],-1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
            ao=np.mean([np.clip(at(d,a+n*h)/h,0,1) for h in (.004,.008,.016,.026)],0);cav=np.clip(at(d,a-n*.006)/-.006,0,1.4)
            shade=np.clip(.12+.92*ao**1.5,0,1);plate=(at(plates,a)<.0022)*1. if style=='gauntlet' else np.zeros(len(a))
            # Channel 0 is the shade, 1 marks steel plates.
            fa=a[b[:,0]];nn=np.cross(a[b[:,1]]-fa,a[b[:,2]]-fa);flip=(nn*n[b].mean(1)).sum(1)<0;b[flip]=b[flip][:,::-1]
            q=np.round(a*1e5).astype('<i2');c=np.round(np.stack([shade,plate],1)*255).astype('u1');nq=np.round(n*127).astype('i1')
            lods.append([base64.b64encode(x.tobytes()).decode() for x in (q,nq,c,b.astype('<u2'))]);print(style,kind,len(a),len(b))
        out[style+'-'+kind]=lods
here=os.path.dirname(os.path.abspath(__file__));dst=os.path.join(here,'../../../handshapes.js')
open(dst,'w').write('// Written by tools/blender/generated/hands.py. Points (1e-5), normals, shade and plate marks, triangles. Near and far.\nexport default '+json.dumps(out,separators=(',',':'))+'\n');print(os.path.getsize(dst))
