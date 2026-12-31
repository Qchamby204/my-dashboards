from hero import *
pi=math.pi
LEA=hexc('#6b4128');LEAD=hexc('#46291b');LIN=hexc('#d8c7a0');TROU=hexc('#4a4038');IRON=hexc('#8a8f98');GOLD=hexc('#e5a04f');RED=hexc('#a93435');STEEL=hexc('#7a8798')
def bump(x,c,w):return np.exp(-((x-c)/w)**2)
def buckle(b,c,n,up,s,w,mat='gold',col=GOLD):
    side=np.cross(up,n);pts=[c+n*.006+side*x*s+up*y*s*.85 for x,y in((-1,-1),(-1,1),(1,1),(1,-1))]
    P=[];
    for i in range(4):
        for u in(0,.33,.66):P.append(pts[i]*(1-u)+pts[(i+1)%4]*u)
    tube(b,'buckle',mat,P,s*.24,col,w,True,6);tube(b,'pin',mat,[c+n*.009-side*s*.9,c+n*.012,c+n*.009+side*s*.95],s*.13,col,w)
def strap(b,sec,name,mat,z,h,th=(-pi,pi),off=.012,col=LEA,w=None,nu=40,tilt=None,bulge=.004,hull=2,thick=.006,smooth=3):
    t=tilt or (lambda a:0)
    return patch(b,name,mat,sec,lambda a:z-h/2+t(a),lambda a:z+h/2+t(a),th,nu,4,lambda U,Vv,T,Z:off+bulge*np.sin(pi*Vv),smooth,thick,col,w,hull=hull)
def legs(b,trouser=TROU,boot=LEA,cuff=LEAD,plated=False):
    i0=len(PIECES)
    s,L=limb(b,'legL','shinL',['legL','shinL','hipsL'] if 0 else ['legL','shinL','hips'])
    rng=np.random.default_rng(1)
    def folds(U,Vv,T,Z):return .012+.007*np.sin(Z*46+2.2*np.sin(T*1.0+1)+T*.8)*(.35+.65*sm(.55,1,1-np.abs(Vv*2-1)*0+0*Vv))*np.cos(T*.5+.4)**2+.004*np.sin(T*5+Z*20)
    patch(b,'thigh','cloth',s,-.09,L+.02,nu=26,nv=22,off=folds,col=trouser,hull=1)
    s2,L2=limb(b,'shinL','ankleL',['shinL','legL','ankleL'])
    patch(b,'calf','cloth',s2,-.03,L2*.42,nu=24,nv=14,off=lambda U,Vv,T,Z:.013+.006*np.sin(Z*60+T*1.3)*(1-Vv*.3)+.012*sm(.5,.8,Vv)*(1-sm(.9,1,Vv)),col=trouser,hull=1)
    if not plated:
        # tall boot: shaft with a turned cuff, straps, sole
        patch(b,'boot','leather',s2,L2*.30,L2+.02,nu=26,nv=14,off=lambda U,Vv,T,Z:.028+.006*bump(Vv,.78,.1)*np.sin(T*2+1)**2+.005*np.sin(Z*75+T)*sm(.55,.8,Vv),col=boot,hull=2)
        patch(b,'cuff','leather',s2,L2*.27,L2*.42,nu=26,nv=5,off=lambda U,Vv,T,Z:.045-.019*Vv+.004*np.cos(T*3),col=cuff,rim=boot*.8,rimr=.005,rimm='leather',hull=2,lift=lambda U,Vv,T,Z:np.stack([0*U,0*U,.02*np.cos(T)*(1-Vv)],-1))
        for f in(.60,.80):
            strap(b,s2,'bootstrap','leather',L2*f,.028,off=.041,col=cuff,nu=26);c=s2.c(L2*f)+s2.dir(.9)*(near(s2,L2*f,.9)+.048);buckle(b,c,s2.dir(.9),V(0,0,1),.017,{'shinL':1},'metal',IRON)
    foot(b,boot,cuff,plated)
    return i0
def foot(b,col,sole,plated=False):
    A=b.j['ankleL'];ids=[BONES.index('ankleL'),BONES.index('shinL')];q=b.p[:13380][(b.w[:13380,ids[0]]>.6)]
    y0,y1=q[:,1].min(),q[:,1].max();tm='metal' if plated else 'leather';n=18;rows=16
    toe=q[q[:,1]<y0+.03].mean(0);heel=q[q[:,1]>y1-.03].mean(0);P=[];ln=y1-y0
    for i in range(rows+1):
        u=i/rows;y=y1+.018-(ln+.05)*u;cx=heel[0]+(toe[0]-heel[0])*sm(.1,1,u)
        near=q[np.abs(q[:,1]-np.clip(y,y0+.012,y1-.012))<.03];hw=(near[:,0].max()-near[:,0].min())/2+.014;cx=.5*cx+.5*(near[:,0].max()+near[:,0].min())/2
        top=min(near[:,2].max()+.018,.19);end=math.sqrt(max(0,1-(2*u-1)**8));hw*=end*(1-.12*u*u);top=.03+(top-.03)*(.35+.65*end)
        if u>.6:top=max(top,.075*end+.02)
        for k in range(n):
            a=2*pi*k/n;x=math.sin(a);z=math.cos(a);x=math.copysign(abs(x)**.72,x)
            P.append((cx+x*hw,y,.012+ (top-.012)*(.5+.5*math.copysign(abs(z)**(.8 if z>0 else .45),z))))
    P=np.array(P);F=[((i+1)*n+k,(i+1)*n+(k+1)%n,i*n+(k+1)%n,i*n+k) for i in range(rows) for k in range(n)]+[tuple(range(n)),tuple(rows*n+k for k in reversed(range(n)))]
    c=np.tile(col,(len(P),1));c[P[:,2]<.03]=sole*.6
    pc=Piece('foot',tm,P,F,c,None);pc.w=weigh(b,P,{'ankleL':1})
    # sole welt
    R=[]
    for i in range(1,rows):R.append(P[i*n+n//4])
    for i in reversed(range(1,rows)):R.append(P[i*n+3*n//4])
    R=np.array(R);R[:,2]=.022;c0=R.mean(0);R=c0+(R-c0)*V(1.04,1.02,1);tube(b,'welt','leather',R,.014,sole*.55,{'ankleL':1},True,6,flat=.9)
    return P.reshape(rows+1,n,3)
def tunic(b,col=LIN,hem=RED,sleeve=.62):
    """Linen shirt with a laced throat, creased waist and a skirt that breaks into folds."""
    s=torso(b);sh=b.j['armL'][2];hip=b.j['legL'][2]
    blend=lambda p:_skirt(b,p)
    def folds(U,Vv,T,Z):
        k=1-sm(hip-.05,hip+.16,Z);w=bump(Z,hip+.19,.09)
        return .018+k*(.046+.018*np.sin(T*9+np.sin(T*2)*1.2)*sm(0,1,k))+w*.006*np.sin(Z*110+T*3)+.004*np.sin(T*6+Z*14)
    patch(b,'shirt','cloth',s,lambda a:hip-.235+.03*math.cos(a*2),lambda a:sh-.045,nu=64,nv=34,off=folds,col=lambda U,Vv,T,Z:np.where((Vv<.055)[...,None],hem,col),w=blend,hull=3,smooth=2,rim=hem*.8,rimr=.0045,rimm='cloth',rims='b')
    yoke(b,col,lo=.16)
    # laced opening
    f=lambda z,a:s.c(z)+s.dir(a)*(s.r(z,a)+.024)
    i0=len(PIECES)
    a,L=limb(b,'armL','elbowL',['armL','elbowL'])
    patch(b,'sleeve','cloth',a,-.045,L*1.12,nu=28,nv=16,off=lambda U,Vv,T,Z:.016+.014*np.sin(pi*Vv)**2+.007*np.sin(Z*70+T*1.5+np.sin(T)*2)*sm(.1,.5,Vv)+.003*np.sin(T*7),col=col,hull=2,cap=.098)
    tube(b,'sleeveroll','cloth',ring(a,L*1.1,.034),.017,col*.92,None,True,8);tube(b,'sleeveroll2','cloth',ring(a,L*1.04,.032),.015,col*.98,None,True,8)
    mirror(i0)
def ring(sec,t,off,n=28,wob=.003):return [sec.c(t)+sec.dir(a)*(near(sec,t,a)+off+wob*math.sin(a*5)) for a in np.linspace(-pi,pi,n,endpoint=False)]
def _skirt(b,p):
    w=b.weights(p);hip=b.j['legL'][2];k=1-sm(hip-.16,hip+.05,p[:,2]);side=sm(-.07,.07,p[:,0])
    o=np.zeros_like(w);o[:,0]=1-.62*k;o[:,BONES.index('legL')]=.62*k*side;o[:,BONES.index('legR')]=.62*k*(1-side)
    q=(1-sm(hip-.02,hip+.12,p[:,2]))[:,None];return w*(1-q)+o*q
def yoke(b,col,mat='cloth',off=.017,lo=.09,xm=9,nk=.055,fr=.05):
    """Closes shoulders and neckline: the body's own surface, pushed out."""
    sh=b.j['armL'][2];p=b.p[:13380];n=vnormals(b);ok=(b.w[:13380,BONES.index('torso')]>.12)&(p[:,2]>sh-lo)&(np.abs(p[:,0])<xm)
    neck=b.j['head'][2]-nk;front=sm(.02,-.12,p[:,1]);ok&=p[:,2]<neck-fr*front*(np.abs(p[:,0])<.12)
    f=b.f[ok[b.f].all(1)];ids=np.unique(f);mp={v:i for i,v in enumerate(ids)}
    Piece('yoke',mat,p[ids]+n[ids]*off,[[mp[i] for i in g] for g in f],col,b.w[ids])
def vnormals(b):
    if hasattr(b,'_n'):return b._n
    n=np.zeros((len(b.p),3));q=b.p[b.f];fn=np.cross(q[:,2]-q[:,0],q[:,3]-q[:,1])
    for k in range(4):np.add.at(n,b.f[:,k],fn)
    b._n=nrm(n)[:13380];return b._n
def starter(b):
    i=legs(b);mirror(i)
    tunic(b);s=torso(b);hip=b.j['legL'][2];sh=b.j['armL'][2]
    # leather jerkin, open at the throat
    top=lambda a:sh-.055-.075*math.exp(-(a/.30)**2)
    patch(b,'jerkin','leather',s,hip+.015,top,nu=56,nv=20,off=lambda U,Vv,T,Z:.030+.004*np.sin(Vv*pi)+.003*np.sin(Z*60+T*2)*(1-sm(.2,.5,Vv)),col=lambda U,Vv,T,Z:np.where(((np.abs(np.abs(T)-1.0)<.05)|(np.abs(T)<.05))[...,None],LEAD,LEA),w=None,hull=5,smooth=3,rim=LEAD,rimr=.007,rimm='leather')
    for q in(-1,1):
        P=[];U=[];bv=b.bvh(['torso','head','armL','armR'])
        for y in np.linspace(-.16,.17,15):
            h=bv.ray_cast(Vector((q*.135,y,2.2)),Vector((0,0,-1)),1.2)
            if h[0]:P.append(np.array(h[0])+np.array(h[1])*.034);U.append(np.array(h[1]))
        P=np.array(P)
        for _ in range(2):P[1:-1]=(P[:-2]+P[1:-1]*2+P[2:])/4
        tube(b,'jstrap','leather',P,.042,LEA,None,n=8,flat=.2,up=np.array(U))
    f=lambda z,a,o=.041:s.c(z)+s.dir(a)*(blurr(s,z,a)+o)
    for k in range(5):
        z=hip+.17+k*.052
        for q in(-1,1):tube(b,'lace','cloth',[f(z,q*.13),f(z+.012,0,.047),f(z+.034,-q*.13)],.0045,LIN*.8,{'torso':1})
        for q in(-1,1):blob(b,'eyelet','metal',f(z,q*.14,.040),(.008,.006,.008),IRON,{'torso':1},8,5)
    # belt with buckle, tail and pouch
    strap(b,s,'belt','leather',hip+.045,.058,off=.042,col=LEAD,nu=56,hull=5,w={'hips':.6,'torso':.4});c=f(hip+.045,0,.054);W_={'hips':.6,'torso':.4};buckle(b,c,V(0,-1,0),V(0,0,1),.034,W_,'metal',IRON*1.15)
    tube(b,'tail','leather',[f(hip+.045,.2,.056),f(hip-.01,.27,.062),f(hip-.09,.30,.066),f(hip-.15,.31,.066)],.019,LEAD,{'hips':1},n=6,flat=.25,up=V(0,-1,0))
    pc=f(hip-.02,-.95,.075);blob(b,'pouch','leather',pc,(.058,.036,.062),LEA*1.1,{'hips':1},16,10,shape=lambda P:np.sign(P)*np.abs(P)**.7);blob(b,'flap','leather',pc+V(-.006,-.010,.022),(.062,.038,.044),LEAD*1.15,{'hips':1},16,10,shape=lambda P:np.sign(P)*np.abs(P)**.75);blob(b,'stud','metal',pc+V(-.02,-.05,-.008),(.010,.008,.010),IRON,{'hips':1},8,6)
    # baldrick: one worn strap over the right shoulder
    P=[];
    for u in np.linspace(0,1,17):z=hip+.10+(sh+.035-hip-.10)*u;a=.95-1.75*u;P.append(f(z,a,.045 if u<.9 else .03))
    up=np.array([s.dir(.95-1.75*u) for u in np.linspace(0,1,17)]);tube(b,'baldrick','leather',P,.024,LEA*.7,{'torso':1},n=6,flat=.25,up=up);m=8;buckle(b,P[m]+up[m]*.005,up[m],nrm(P[m+1]-P[m-1]),.025,{'torso':1},'metal',IRON)
    i=len(PIECES);a,L=limb(b,'elbowL','handL',['elbowL','handL','armL'])
    patch(b,'bracer','leather',a,L*.36,L*.93,nu=24,nv=10,off=lambda U,Vv,T,Z:.012+.007*(np.abs(Vv*2-1)**3)+.006*(1-Vv),col=LEA*.9,rim=LEAD,rimr=.006,rimm='leather',hull=2)
    for q in(.5,.66,.82):strap(b,a,'bstrap','leather',L*q,.020,off=.021,col=LEAD,nu=24);d=a.dir(-.6);buckle(b,a.c(L*q)+d*(near(a,L*q,-.6)+.026),d,nrm(a.c(1)-a.c(0)),.012,{'elbowL':1},'metal',IRON)
    mirror(i)
def dome(b,name,mat,c,ax,fw,size,col,w,span=1.75,nu=28,nv=12,shape=None,rim=GOLD,rimr=.008,thick=.008):
    # shell of a flattened ball: ax is the outward pole, fw the front
    ax=nrm(ax);fw=nrm(fw-ax*np.dot(fw,ax));sd=np.cross(ax,fw);P=[];
    for i in range(nv+1):
        q=span*i/nv
        for k in range(nu):
            a=2*pi*k/nu;l=V(math.sin(q)*math.cos(a),math.sin(q)*math.sin(a),math.cos(q));r=shape(q,a) if shape else 1
            P.append(l*r)
    P=np.array(P);O=P*size;I=P*(np.asarray(size)-thick);M=np.stack([fw,sd,ax],1);W3=lambda Q:Q@M.T+c;m=len(P)
    F=[(i*nu+k,(i+1)*nu+k,(i+1)*nu+(k+1)%nu,i*nu+(k+1)%nu) for i in range(nv) for k in range(nu)];F2=[tuple(m+x for x in reversed(f)) for f in F[-3*nu:]]
    E=[(nv*nu+k,m+nv*nu+k,m+nv*nu+(k+1)%nu,nv*nu+(k+1)%nu) for k in range(nu)]
    if np.dot(np.cross(fw,sd),ax)<0:F=[tuple(reversed(f)) for f in F];F2=[tuple(reversed(f)) for f in F2];E=[tuple(reversed(f)) for f in E]
    c_=np.concatenate([np.tile(col,(m,1)),np.tile(col*.35,(m,1))]);pc=Piece(name,mat,np.concatenate([W3(O),W3(I)]),F+F2+E,c_,None);pc.w=weigh(b,pc.p,w)
    sc=np.asarray(size);pol=lambda i,k:(span*i/nv*math.cos(2*pi*k/nu)*sc[:2].mean(),span*i/nv*math.sin(2*pi*k/nu)*sc[:2].mean());pc.luv=[]
    rv=np.dot(np.cross(fw,sd),ax)<0
    for i in range(nv):
        for k in range(nu):z=[pol(i,k),pol(i+1,k),pol(i+1,k+1),pol(i,k+1)];pc.luv.append(z[::-1] if rv else z)
    pc.dens=[1]*(nv*nu)+[.15]*len(F2)+[.3]*len(E)
    if rim is not None:tube(b,name+'_rim','gold',W3(O)[nv*nu:],rimr,rim,w,True,8)
    pc.at=lambda q,a,k=1.0:M@(V(math.sin(q)*math.cos(a),math.sin(q)*math.sin(a),math.cos(q))*(shape(q,a) if shape else 1)*np.asarray(size)*k)+c
    return pc
def facet(b,c,n,up,s,col,w,ring_=True):
    n=nrm(n);up=nrm(up-n*np.dot(up,n));sd=np.cross(up,n);P=[c+n*s*.55];F=[]
    for r,h in((.62,.42),(1,0)):
        for k in range(8):a=2*pi*(k+.5)/8;P.append(c+(sd*math.cos(a)+up*math.sin(a)*1.25)*s*r+n*s*h)
    F=[(0,1+k,1+(k+1)%8) for k in range(8)]+[(1+k,9+k,9+(k+1)%8,1+(k+1)%8) for k in range(8)]
    # each facet keeps a flat face and its own tone
    Q=[];G=[];C=[]
    for i,f in enumerate(F):G.append([len(Q)+j for j in range(len(f))]);Q+=[P[j] for j in f];C+=[np.asarray(col)*(1.7-.13*((i*5)%8) if i<8 else 1.05-.09*((i*3)%8))]*len(f)
    pc=Piece('gem','gem',Q,G,np.array(C),None);pc.w=weigh(b,pc.p,w)
    if ring_:tube(b,'setting','gold',[c+(sd*math.cos(a)+up*math.sin(a)*1.25)*s*1.08+n*s*.08 for a in np.linspace(0,2*pi,16,endpoint=False)],s*.26,GOLD,w,True,6)
GLOW=hexc('#ff633d')
def plate(b,STEEL=STEEL,RED=RED,CL=hexc('#7d2127'),DARK=hexc('#2c2a35'),shoulders=True,cape=True,collar=True):
    s=torso(b);hip=b.j['legL'][2];sh=b.j['armL'][2];T1={'torso':1}
    f=lambda z,a,o=.05:s.c(z)+s.dir(a)*(blurr(s,z,a)+o)
    # arming coat underneath
    patch(b,'coat','cloth',s,hip-.06,sh+.02,nu=40,nv=16,off=.014,col=DARK,hull=3);yoke(b,CL,off=.016)
    i=legs(b,DARK,STEEL,STEEL,True)
    a,L=limb(b,'legL','shinL',['legL','shinL','hips']);sw=1
    HL={'legL':1};out=V(1,0,0)
    patch(b,'cuisse','metal',a,.10,L*.90,(-1.9,2.2),24,12,off=lambda U,Vv,T,Z:.026+.012*bump(T,.1,.35)+.006*np.sin(Vv*pi),col=STEEL,w=HL,rim=GOLD,rimr=.0065,rims='bts',hull=3)
    for k in range(2):patch(b,'lame','metal',a,L*(.80+.09*k),L*(.90+.09*k),(-1.7,1.9),20,3,off=lambda U,Vv,T,Z,k=k:.034-.004*k+.008*Vv+.013*bump(T,.1,.3),col=STEEL*(1.1-.12*k),w=HL,rim=GOLD*.9,rimr=.004,rims='b' if 0 else 't',hull=3)
    # tassets
    for k in range(3):patch(b,'tasset','metal',a,-.02+.075*k,.085+.075*k,(-1.15,2.0),20,4,off=lambda U,Vv,T,Z,k=k:.044+.004*k+.012*Vv+.010*bump(T,.3,.3),col=STEEL*(1.05-.05*k),w={'legL':.45+.1*k,'hips':.55-.1*k},rim=GOLD,rimr=.0055,rims='ts',hull=3)
    a2,L2=limb(b,'shinL','ankleL',['shinL','legL','ankleL']);SH={'shinL':1};kn=b.j['shinL']
    patch(b,'greave','metal',a2,L2*.10,L2*.93,nu=28,nv=16,off=lambda U,Vv,T,Z:.018+.020*bump(T,0,.28)*(1-.4*Vv)+.018*sm(.25,0,Vv)+.012*sm(.85,1,Vv),col=STEEL,w=SH,rim=GOLD,rimr=.007,hull=3)
    for q in(-1,1):tube(b,'filigree','gold',[a2.c(L2*t)+a2.dir(q*th)*(near(a2,L2*t,q*th)+o) for t,th,o in((.18,.05,.043),(.3,.42,.036),(.45,.62,.032),(.6,.45,.034),(.76,.1,.036))],.006,GOLD,SH,n=6)
    dome(b,'knee','metal',kn+V(0,-.028,.0),V(.12,-1,.12),V(0,0,1),(.098,.082,.088),STEEL*1.12,{'shinL':.55,'legL':.45},1.7,24,10,lambda q,t:1+.10*bump(math.sin(t),0,.22)*math.sin(q)+.22*bump(math.cos(t),1,.18)*sm(.7,1.6,q),GOLD,.0085);facet(b,kn+V(.012,-.122,.012),V(.1,-1,.1),V(0,0,1),.021,GLOW,{'shinL':.55,'legL':.45})
    # sabaton lames
    A=b.j['ankleL'];g=[q for q in PIECES if q.name=='foot'][-1].p[:17*18].reshape(17,18,3)
    for r in(6,8,10,12):
        P=[g[r,k%18]+nrm(g[r,k%18]-V(g[r].mean(0)[0],g[r,0,1],.0))*.006 for k in range(-5,6)];tube(b,'lameridge','gold' if r==12 else 'metal',P,.011,GOLD if r==12 else STEEL*1.1,{'ankleL':1},n=6)
    mirror(i)
    # cuirass: keel, breast swell, drawn-in waist
    def swell(U,Vv,T,Z):
        z=(Z-hip)/(sh-hip);fr=np.cos(T).clip(0);return .034+.030*bump(np.abs(T),.42,.36)*bump(z,.72,.2)+.022*bump(T,0,.16)*sm(.15,.6,z)-.010*bump(z,.30,.13)+.010*sm(.9,1,z)
    top=lambda t:sh+.030-.030*bump(t,0,.5)-.075*(abs(math.sin(t))**6)
    patch(b,'cuirass','metal',s,hip+.13,top,nu=72,nv=26,off=swell,col=lambda U,Vv,T,Z:np.where((bump(T,0,.9)*(Z<hip+.33+.14*np.abs(T))*(np.abs(T)<1.1)>.2)[...,None],STEEL*.62,STEEL),w=T1,rim=GOLD,rimr=.011,hull=8,smooth=4)
    g=lambda z,t,o=.006:s.c(z)+s.dir(t)*(blurr(s,z,t)+o+float(swell(0,0,np.array(t),np.array(z)))+.004)
    for q in(-1,1):
        tube(b,'chevron','gold',[g(hip+.30+.13*u**1.4+.02,q*u*1.12,.008) for u in np.linspace(0,1,12)],.0115,GOLD,T1,n=8,flat=.7)
        tube(b,'chevron2','gold',[g(hip+.41+.10*u**1.3,q*(.12+u*.85),.007) for u in np.linspace(0,1,10)],.006,GOLD*1.1,T1,n=6)
        for v in(.28,.5,.72):blob(b,'rivet','gold',g(hip+.33+.13*v**1.4-.035,q*v*1.12,.004),(.009,.009,.009),GOLD*1.2,T1,8,5)
    facet(b,g(hip+.345,0,.012),V(0,-1,.12),V(0,0,1),.036,GLOW,T1)
    for k in range(3):
        z=hip+.145-.042*k;patch(b,'fauld','metal',s,z-.030-.012*(k==2),z+.028,nu=56,nv=4,off=lambda U,Vv,T,Z,k=k:.036+.007*k+.012*(1-Vv)+.010*bump(T,0,.2),col=STEEL*(1.08-.06*k),w={'torso':.7-.3*k,'hips':.3+.3*k},rim=GOLD if k==2 else STEEL*.6,rimr=.005,rimm='gold' if k==2 else 'metal',rims='b',hull=6)
    # belt clasp, war skirt
    H={'hips':1};facet(b,f(hip+.075,0,.078),V(0,-1,0),V(0,0,1),.030,GLOW,H)
    for q in(-1,1):tube(b,'clasp','gold',[f(hip+.075,q*t,.070) for t in(.12,.28,.45,.6)],.016,GOLD,H,n=8,taper=lambda u:1.2-.8*u,flat=.8)
    def cloth(name,y0,sgn,wd,z0,z1,out_,w,bone,col=RED,nu=14,nv=16,wave=.012):
        P=[]
        for i in range(nv+1):
            v=i/nv
            for k in range(nu+1):
                u=k/nu*2-1;P.append((u*wd(v),y0+sgn*(out_*v**1.2+wave*math.sin(u*7+v*1.5)*(.3+v)),z0+(z1-z0)*v-(.05*(1-abs(u)) if v==1 else 0)))
        P=np.array(P);n=nu+1;F=[(i*n+k,i*n+k+1,(i+1)*n+k+1,(i+1)*n+k) for i in range(nv) for k in range(nu)];m=len(P)
        if sgn<0:F=[tuple(reversed(x)) for x in F]
        U=np.tile(np.linspace(-1,1,n),nv+1);Q=P-V(0,sgn*.008,0);c=np.tile(col,(m,1))*(1.08-.3*np.repeat(np.linspace(0,1,nv+1),n))[:,None]
        Piece(name,'cloth',np.concatenate([P,Q]),F+[tuple(m+x for x in reversed(q)) for q in F],np.concatenate([c,c*.55]),None).w=weigh(b,np.concatenate([P,Q]),w)
        E=[i*n for i in range(nv+1)]+[nv*n+k for k in range(1,n)]+[i*n+n-1 for i in reversed(range(nv))];tube(b,name+'_hem','gold',P[E],.008,GOLD,lambda q:weigh(b,q,w),False,6);return P
    lg=lambda p:_skirt(b,p)
    P=cloth('tabard',f(hip+.05,0,.066)[1],-1,lambda v:.088+.018*v,hip+.05,.50,.02,lg,None);cloth('tail',f(hip+.05,pi,.06)[1],1,lambda v:.12+.03*v,hip+.05,.52,.03,lg,None)
    c=P[8*15+7]+V(0,-.012,0)
    for q in range(8):an=q*pi/4;tube(b,'sun','gold',[c+V(math.cos(an)*.018,0,math.sin(an)*.018),c+V(math.cos(an)*(.052 if q%2==0 else .038),0,math.sin(an)*(.052 if q%2==0 else .038))],.008,GOLD,lg,n=6,taper=lambda u:1-.9*u)
    blob(b,'sunc','gold',c,(.018,.009,.018),GOLD*1.2,lg,12,6)
    # gorget: stacked rings under the jaw
    nb=b.bvh(['head','torso']);nc=b.j['head'];nk=Sec(nb,lambda z:V(0,nc[1]+.012-.10*(z-nc[2]),z),V(0,-1,0),V(1,0,0))
    for k in range(3):
        z=nc[2]-.105+.036*k;patch(b,'gorget','metal',nk,lambda t,z=z,k=k:z-.030-.018*math.cos(t)-(.030 if k==0 else 0),lambda t,z=z:z+.030-.018*math.cos(t),nu=36,nv=4,off=lambda U,Vv,T,Z,k=k:.052-.014*k+.016*sm(.6,1,Vv)*(k==2)+.012*(1-Vv),col=STEEL*(1+.08*k),w={'torso':1-.12*k,'head':.12*k},rim=GOLD,rimr=.007 if k==2 else .004,rims='t',hull=5,smooth=6,cap=.118+.045*(2-k))
    # arms
    i=len(PIECES);A=b.j['armL'];a,L=limb(b,'armL','elbowL',['armL','elbowL'])
    patch(b,'sleeve','cloth',a,-.045,L*1.1,nu=22,nv=12,off=lambda U,Vv,T,Z:.013+.005*np.sin(Z*90),col=CL,cap=.095,hull=2)
    mixw={'armL':.55,'torso':.45};axd=nrm(V(.72,-.06,.72))
    for k in reversed(range(3)):
        c=A+V(.030+.036*k,-.005,.020-.052*k);patch(b,'splint','metal',a,.05+.045*k,.115+.045*k,(-2.3,2.3),24,4,off=lambda U,Vv,T,Z,k=k:.048-.007*k+.014*Vv,col=STEEL*(1.0-.05*k),w={'armL':.8,'torso':.2},rim=GOLD if k==2 else STEEL*.65,rimm='gold' if k==2 else 'metal',rimr=.006,rims='t',cap=.09,hull=4)
    def wing(q,t):  # t=0 front, pi/2 or -pi/2 toward the neck
        up=-math.sin(t);return 1+.07*bump(math.sin(q*3.2),1,.35)+.30*sm(1.05,1.75,q)*sm(.45,1,up*SG)+.10*sm(1.2,1.75,q)
    global SG;SG=1
    if shoulders:
        d=dome(b,'pauldron','metal',A+V(.022,-.004,.002),axd,V(0,-1,0),(.158,.150,.135),STEEL*1.06,mixw,1.72,40,16,wing,GOLD,.0125)
        d2=dome(b,'pauldron2','metal',A+V(.030,-.004,.020),axd,V(0,-1,0),(.128,.116,.137),STEEL*1.2,mixw,1.18,32,9,None,GOLD,.008)
        facet(b,A+V(.030,-.004,.020)+axd*.139,axd,V(0,-1,0),.030,GLOW,mixw)
        for t in np.linspace(0,2*pi,6,endpoint=False):tube(b,'ray','gold',[d2.at(q,t,1.02) for q in(.36,.6,.85,1.05)],.0075,GOLD,mixw,n=6,taper=lambda u:1.15-.75*u,flat=.8)
        for t in np.linspace(0,2*pi,14,endpoint=False):blob(b,'stud','gold',d.at(1.5,t,1.01),(.0085,)*3,GOLD*1.2,mixw,8,5)
    e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL']);E={'elbowL':1};el=b.j['elbowL'];back=-e.f
    dome(b,'couter','metal',el+back*.010,back+nrm(V(1,0,0))*.35,nrm(e.c(1)-e.c(0)),(.076,.070,.066),STEEL*1.1,{'elbowL':.5,'armL':.5},1.75,22,9,lambda q,t:1+.25*bump(math.cos(t),-1,.25)*sm(.8,1.7,q),GOLD,.007)
    patch(b,'vambrace','metal',e,Le*.20,Le*1.0,nu=26,nv=14,off=lambda U,Vv,T,Z:.018+.014*sm(.3,0,Vv)+.032*sm(.62,1,Vv)**1.5+.008*bump(np.abs(T),pi,.5),col=STEEL,w=E,rim=GOLD,rimr=.0085,hull=3)
    for q in(.34,.60):tube(b,'band','gold',ring(e,Le*q,.022,24,0),.006,GOLD,E,True)
    hx=nrm(b.j['tipL']-b.j['handL']);hn=nrm(np.cross(hx,V(0,0,1)));hn=hn if hn[2]>0 or hn[0]>0 else -hn;hc=(b.j['handL']+b.j['tipL'])/2;H_={'handL':1}
    kn_=vnormals(b);hm=b.p[:13380][b.w[:13380,BONES.index('handL')]>.9];K=b.j['tipL'];bk=nrm(K-hm.mean(0)-hx*np.dot(K-hm.mean(0),hx));
    dome(b,'handplate','metal',hc+bk*.008,bk,hx,(.075,.062,.042),STEEL*1.1,H_,1.5,20,8,None,GOLD,.005)
    mirror(i)
    if cape:capes(b,RED)
def capes(b,RED,lining=hexc('#4a1a22'),clasps=True,emblem=None,art=None):
    sh=b.j['armL'][2]
    # cape
    def cp(v):return .20+.17*v
    P=[];nu,nv=26,22
    for i in range(nv+1):
        v=i/nv
        for k in range(nu+1):
            u=k/nu*2-1;x=u*cp(v);fold=(.018+.030*v)*math.cos(u*13+.6*math.sin(v*3));P.append((x,.150+.05*sm(0,.12,v)+.16*v**1.3-.10*u*u*(1-v*.6)+fold,sh+.055+.02*(1-u*u)*(1-v)-1.12*v-(.03*math.cos(u*9) if v==1 else 0)))
    P=np.array(P);n=nu+1;m=len(P);F=[(i*n+k,(i+1)*n+k,(i+1)*n+k+1,i*n+k+1) for i in range(nv) for k in range(nu)];Q=P-V(0,.010,0);vv=np.repeat(np.linspace(0,1,nv+1),n)
    c=np.tile(RED,(m,1))*(1.1-.35*vv)[:,None];w=np.zeros((m,len(BONES)));w[:,15]=sm(.0,.22,vv);w[:,1]=1-w[:,15];pc=Piece('cape','cloth',np.concatenate([P,Q]),[tuple(reversed(x)) for x in F]+[tuple(m+x for x in q) for q in F],np.concatenate([c,np.tile(lining,(m,1))]),np.concatenate([w,w]))
    if art:
        pc.mat='cloth:'+art;uv=np.array([(k/nu,1-i/nv) for i in range(nv+1) for k in range(n)]);pc.art=np.concatenate([uv,np.full_like(uv,.012)])
    E=[i*n for i in range(nv+1)]+[nv*n+k for k in range(1,n)]+[i*n+n-1 for i in reversed(range(nv))];w1=w[E];t=tube(b,'capehem','gold',P[E],.010,GOLD,{'torso':1},False,6);t.w=np.repeat(w1,6,0)
    if emblem:emblem(P.reshape(nv+1,n,3),pc.w)
    for q in(-1,1) if clasps else ():blob(b,'clasp','gold',V(q*.135,-.095,sh+.055),(.030,.018,.030),GOLD,{'torso':1},14,8);facet(b,V(q*.135,-.112,sh+.055),V(0,-1,.2),V(0,0,1),.014,GLOW,{'torso':1},False)
def hideplate(p,d):return d in('torso','hips','cape') and p[2]<1.55 or d[:3] in('leg','shi','ank','arm','elb')
def blurr(s,z,a):return max(near(s,z,a+d) for d in(-.35,-.18,0,.18,.35))
def hide(p,d):
    if d[:3] in('leg','shi','ank','hip'):return True
    if d=='torso':return p[2]<1.40
    if d[:3]=='arm':return True
    return False
def base(b,cover=hide):
    q,F=skin(b,cover);eyes(b,F);locks(b,F);brows(b,F);return F
