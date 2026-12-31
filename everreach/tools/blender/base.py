# The everyday bodies: robes for casters, leathers for scouts. Tier sets replace them one by one.
from winter import *
from gear import _skirt
def mantle(b,s,hip,sh,col,trim,mat='cloth',drop=.10,off=.045,trimm='gold'):
    """A short shoulder cape: closes the neck and covers the tops of the arms."""
    nu,nv=48,9;nb=b.bvh(['torso','armL','armR']);c0=V(0,b.j['head'][1]+.03,0);P=np.zeros((nv+1,nu,3))
    for i in range(nv+1):
        v=i/nv
        for k in range(nu):
            a=2*pi*k/nu;d=V(math.sin(a),-math.cos(a),0);rx=.085+(.285*abs(d[0])**.8+.15*abs(d[1]))*v**.85;z=sh+.115-.075*v**1.3-(.07+.10*abs(d[0])+drop*max(0,-d[1])*.6)*v**2.4+.008*math.sin(a*9)*v
            P[i,k]=c0*(1-.6*v)+d*V(1,1,0)*(rx+.012*math.cos(a*9)*v)+V(0,0,z)
    for i in range(nv+1):
        for k in range(nu):
            q=P[i,k];h=nb.ray_cast(Vector((q[0],q[1],sh+.5)),Vector((0,0,-1)))
            if h[0] is not None and np.array(h[1])[2]>.1:P[i,k,2]=max(q[2],min(h[0][2]+.030,sh+.115-.03*i/nv))
    C=np.array([[col*(1.12-.28*i/nv+.08*math.cos(2*pi*k/nu*9)) for k in range(nu)] for i in range(nv+1)]);w=lambda p:.55*b.weights(p)+.45*weigh(b,p,{'torso':1})
    grid('mantlecape',mat,P,C,w,b,.010,closed=True,back=.4);tube(b,'mantlehem',trimm,P[-1],.011,trim,w,True,7);tube(b,'mantleneck',trimm,P[0]+V(0,0,.005),.013,trim,{'torso':1},True,7);return P
def dropped_hood(b,sh,col,inner):
    P=[]
    for i in range(9):
        v=i/8;P.append([V(math.sin(a)*(.13+.055*math.sin(v*pi)),.055+.10*max(0,-math.cos(a))*(1+.7*math.sin(v*pi))-.05*max(0,math.cos(a)),sh+.09+.07*math.sin(v*pi)*(0.3+max(0,-math.cos(a)))-.04*v*max(0,-math.cos(a))) for a in np.linspace(.75,2*pi-.75,20)])
    tube(b,'hoodroll','cloth',np.array(P)[4],.040,col,{'torso':.8,'head':.2},n=10,taper=lambda u:.35+.85*math.sin(u*pi),flat=.8)
def gloves(b,col):
    q=[x for x in PIECES if x.name=='skin'][0];q.mat='leather';q.col[:]=col
def rope(b,s,hip,col):
    f=lambda z,a,o=.05:s.c(z)+s.dir(a)*(blurr(s,z,a)+o);W2={'hips':.6,'torso':.4}
    for z in(.045,.072):tube(b,'rope','cloth',[f(hip+z+.006*math.sin(a*14),a,.042+.004*math.cos(a*14)) for a in np.linspace(-pi,pi,70,endpoint=False)],.015,col,W2,True,7)
    for q,l in((.22,.30),(.32,.24)):P=[f(hip+.05,q,.062)+V(.02*math.sin(u*4),-.10*u-.01,-l*u) for u in np.linspace(0,1,8)];tube(b,'cord','cloth',P,.011,col,lambda p:_skirt(b,p),n=6);blob(b,'tassel','cloth',P[-1],(.017,.017,.034),col*1.2,lambda p:_skirt(b,p),8,6)
    return f
def satchel(b,f,hip,a,col,mat='leather'):
    c=f(hip-.05,a,.085);d=nrm(c*V(1,1,0));u=V(-d[1],d[0],0);M=np.stack([u,d,V(0,0,1)],1);W2=lambda p:_skirt(b,p)
    blob(b,'bag',mat,c,(.068,.036,.070),col,W2,16,10,M,shape=lambda P:np.sign(P)*np.abs(P)**.6);blob(b,'flap',mat,c+V(0,0,.020)+d*.004,(.072,.038,.048),col*1.25,W2,16,10,M,shape=lambda P:np.sign(P)*np.abs(P)**.65);blob(b,'stud','gold',c+d*.040+V(0,0,-.012),(.011,.011,.011),GOLD,W2,8,6)
def book(b,f,hip,a,col):
    c=f(hip-.07,a,.085);d=nrm(c*V(1,1,0));u=V(-d[1],d[0],0);M=np.stack([u,d,V(0,0,1)],1);W2=lambda p:_skirt(b,p)
    cube=lambda P:np.sign(P)*np.abs(P)**.28
    blob(b,'pages','cloth',c,(.060,.024,.082),hexc('#e6d6a8'),W2,20,12,M,shape=cube)
    for s in(-1,1):blob(b,'cover','leather',c+d*.026*s,(.068,.008,.090),col,W2,20,10,M,shape=cube)
    blob(b,'spine','leather',c-u*.064,(.010,.030,.090),col*.8,W2,14,10,M,shape=cube);facet(b,c+d*.036,d,V(0,0,1),.018,hexc('#7fe0ff',1.3),W2);PIECES[-2].glow=1
    for sx in(-1,1):
        for sz in(-1,1):blob(b,'corner','gold',c+d*.034+u*.054*sx+V(0,0,.074*sz),(.013,.006,.013),GOLD,W2,8,5)
def robe_starter(b):
    C=hexc('#5d6f9c');s,hip,sh=robe(b,C,hexc('#4a4038'),hexc('#b09a6c'),bell=.10,trimm='cloth',edge=hexc('#7f90b8'));mantle(b,s,hip,sh,C*.75,hexc('#b09a6c'),trimm='cloth');dropped_hood(b,sh,C*.8,C);f=rope(b,s,hip,hexc('#d0b67c'));satchel(b,f,hip,-1.0,LEA);book(b,f,hip,1.05,hexc('#7d2f3a'));settle()
def robe_fine(b):
    C=hexc('#3a3f8f');T_=GOLD;s,hip,sh=robe(b,C,hexc('#2a2440'),T_,trimm='gold',edge=hexc('#6b5fc0'),bell=.20);f=lambda z,a,o=.05:s.c(z)+s.dir(a)*(blurr(s,z,a)+o);gloves(b,hexc('#2f2a4a'))
    mantle(b,s,hip,sh,C*.8,T_,drop=.2);nc=b.j['head']
    # winged collar
    n=17;P=np.array([[V(math.sin(a)*(.115+.05*v),nc[1]+.03-math.cos(a)*(.115+.05*v),sh+.105+v*(.06+.13*max(0,-math.cos(a))**.7+.05*abs(math.sin(a)))) for a in np.linspace(.85,2*pi-.85,n)] for v in np.linspace(0,1,6)]);grid('collar','cloth',P,C*1.15,{'torso':1},b,.012);tube(b,'collarhem','gold',np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]),.009,T_,{'torso':1},n=6)
    # sash, clasp, embroidered tabard
    W2={'hips':.6,'torso':.4};strap(b,s,'sash','cloth',hip+.060,.085,off=.046,col=hexc('#8d2f52'),nu=48,hull=5,w=W2)
    for z in(.018,.102):tube(b,'sashrim','gold',[f(hip+z,a,.053) for a in np.linspace(-pi,pi,40,endpoint=False)],.007,T_,W2,True)
    facet(b,f(hip+.06,0,.072),V(0,-1,0),V(0,0,1),.040,hexc('#7fe0ff',1.3),W2);PIECES[-2].glow=1
    for q in(-1,1):tube(b,'clasp','gold',[f(hip+.06,q*t,.066) for t in(.13,.28,.45)],.017,T_,W2,n=8,taper=lambda u:1.2-.8*u,flat=.8)
    y0=f(hip+.03,0,.070)[1];P=np.array([[V(u*(.085+.03*v),min(y0,-(.225+.195*v**1.1))-.012*math.cos(u*1.5)-.010*math.sin(v*5+u),hip+.03-.70*v-(.045*(1-abs(u)) if v==1 else 0)) for u in np.linspace(-1,1,9)] for v in np.linspace(0,1,15)]);grid('tab','cloth',P,C,lambda q:_skirt(b,q),b,.008,'magetab')
    tube(b,'tabrim','gold',np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]),.009,T_,lambda q:_skirt(b,q),n=6)
    facet(b,f(hip+.33,0,.055),V(0,-1,.1),V(0,0,1),.034,hexc('#7fe0ff',1.3),{'torso':1});PIECES[-2].glow=1
    for q in(-1,1):tube(b,'chain','gold',[f(hip+.33+.10*u**1.3+.02,q*(.12+.75*u),.050) for u in np.linspace(0,1,9)],.008,T_,{'torso':1},n=6)
    # shoulders: three stacked petals of gilt plate round a stone
    i=len(PIECES);A=b.j['armL'];mw={'armL':.5,'torso':.5}
    for k in range(3):
        for j in range(3-(k==2)*2):
            a=(j-1+(k==2))*.75;d=nrm(V(.95-.15*k,-math.sin(a)*.9,.45+.28*k));u=nrm(V(-.5,0,1));P=[A+V(-.03,0,.035+.028*k)+d*(.04+.25*t)+V(0,0,.055*math.sin(t*2.5)-.05*t) for t in np.linspace(0,1,7)];blade(b,'petal','metal',P,.075-.008*k,hexc('#5a58b0')*(1+.12*k),mw,u,.22,2.4);blade(b,'petalrim','gold',[p-V(0,0,.010) for p in P],.088-.008*k,T_,mw,u,.14,2.4)
    facet(b,A+V(.045,0,.150),V(.6,0,1),V(0,-1,0),.036,hexc('#7fe0ff',1.4),mw);PIECES[-2].glow=1;mirror(i)
    book(b,f,hip,1.05,hexc('#7d2f3a'));capes(b,C,hexc('#5a2a55'),clasps=False,art='magecape');settle()
def leather_fine(b):
    G=hexc('#3f5e3c');L1=hexc('#6a4429');L2_=hexc('#3b2a22');starter(b);PIECES[:]=[q for q in PIECES if q.name.rstrip('~') not in('jstrap','lace','eyelet','sleeveroll','sleeveroll2')];gloves(b,L2_)
    for q in PIECES:
        n=q.name.rstrip('~')
        if n in('shirt','yoke','sleeve') and not q.mirror:q.col=q.col/(LIN+1e-6)*G
        if n=='jerkin':q.col=q.col*hexc('#5c4030')/LEA*1.1
    for q in PIECES:
        if q.mirror:q.col=q.mirror.col
    s=torso(b);hip=b.j['legL'][2];sh=b.j['armL'][2];f=lambda z,a,o=.05:s.c(z)+s.dir(a)*(blurr(s,z,a)+o);T1={'torso':1}
    # overlapping hide plates on the chest, crossed belts of vials and knives
    for r in range(4):
        for k in range(-3,4):
            a=(k+.5*(r%2))*.36;z=hip+.15+.075*r;d=s.dir(a);P=[f(z+.055-.085*t,a,.040+.014*t) for t in np.linspace(0,1,6)];blade(b,'scale','leather',P,.047,L1*(.95+.10*r+.06*(k%2)),T1,d,.3,3.2)
    for sg in(-1,1):
        P=[f(hip+.08+(sh-.02-hip-.08)*u,sg*(1.0-1.85*u),.068) for u in np.linspace(0,1,17)];U=np.array([s.dir(sg*(1.0-1.85*u)) for u in np.linspace(0,1,17)]);tube(b,'crossbelt','leather',P,.024,L2_,T1,n=6,flat=.25,up=U)
        for m in(4,6,10,12) if sg>0 else(4,6,10):
            d=U[m];c=P[m]+d*.014;t_=nrm(P[m+1]-P[m-1]);x=np.cross(d,t_)
            if sg>0:q=tube(b,'vial','gem',[c-x*.030,c+x*.022],.013,hexc(('#7dff8a','#ff8a4a','#6fd8ff','#c890ff')[m//4%4],1.2),T1,n=8);q.glow=.6;blob(b,'cork','wood',c+x*.030,(.009,)*3,hexc('#b08a58'),T1,8,5)
            else:
                blade(b,'knife','metal',[c+x*(.045-.12*u)+d*.004 for u in np.linspace(0,1,6)],.013,hexc('#aab4c4'),T1,d,.35,1.6);tube(b,'haft','leather',[c+x*.045,c+x*.090],.009,L2_*1.4,T1,n=6)
    facet(b,f(hip+.26,0,.085),V(0,-1,0),V(0,0,1),.030,hexc('#8dff6a',1.3),T1);PIECES[-2].glow=1
    # fur mantle and hood thrown back
    dropped_hood(b,sh,G*.8,G);rng=np.random.default_rng(6)
    for r in range(3):
        for k in range(20):
            a=2*pi*(k+.5*(r%2))/20;d=V(math.sin(a),-math.cos(a),0);o=V(d[0]*(.15+.045*r),.03+d[1]*(.105+.02*r),sh+.095-.026*r);l=.10+.05*rng.random();P=[o+d*l*t*V(1,.8,0)+V(0,0,-l*.75*t*t+.012*math.sin(t*3)) for t in np.linspace(0,1,6)];blade(b,'strand','fur',P,.027,hexc('#8a6a4c')*(.7+.5*rng.random()+.1*r),T1,V(d[0]*.5,d[1]*.5,1),.5,1.5)
    # one great shoulder, one small
    i=len(PIECES);A=b.j['armL'];mw={'armL':.6,'torso':.4}
    for k in range(3):
        d=dome(b,'pauldron','leather',A+V(.04+.030*k,0,.030-.045*k),V(.80,-.05,.55),V(0,-1,0),(.150-.010*k,.140-.010*k,.115),L1*(1.15-.16*k),mw,1.45,26,8,None,L2_,.010)
        for j in range(3):
            a=(j-1)*.65;q_=1.0;p=d.at(q_,pi/2+a+pi if 0 else (j*2*pi/3),1.0)
    for j in range(5):
        a=(j-2)*.42;d_=nrm(V(.75,-math.sin(a)*.75,.75));spike(b,'thorn',A+V(.03,0,.02)+d_*.12,A+V(.05,0,.05)+d_*(.27 if j==2 else .22),.020,hexc('#e6d6b4'),mw,7,'leather')
    mirror(i)
    for q in PIECES[i:]:
        if q.name.endswith('~') and q.name.startswith('thorn'):q.drop=True
    PIECES[:]=[q for q in PIECES if not getattr(q,'drop',False)]
    # knee guards and a ragged cloak
    i=len(PIECES);kn=b.j['shinL'];dome(b,'knee','leather',kn+V(0,-.028,0),V(.12,-1,.12),V(0,0,1),(.092,.078,.070),L1,{'shinL':.55,'legL':.45},1.6,20,8,None,L2_,.009);mirror(i)
    capes(b,G*.8,L2_,clasps=False,art='scoutcape');settle()
