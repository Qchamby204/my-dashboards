# Clay: smooth blends of simple masses, turned into one skin.
from gear import *
from skimage.measure import marching_cubes
class Clay:
    def __init__(s,lo,hi,res=72):
        s.lo=np.asarray(lo,float);s.hi=np.asarray(hi,float);s.h=(s.hi-s.lo).max()/res;n=np.ceil((s.hi-s.lo)/s.h).astype(int)+1
        g=np.meshgrid(*[s.lo[i]+np.arange(n[i])*s.h for i in range(3)],indexing='ij');s.P=np.stack(g,-1);s.D=np.full(s.P.shape[:3],9.);s.C=np.zeros(s.P.shape);s.sym=True
    def _pts(s):return np.stack([np.abs(s.P[...,0]),s.P[...,1],s.P[...,2]],-1) if s.sym else s.P
    def _put(s,d,k,col,cut=False):
        if cut:
            h=np.clip(.5-.5*(s.D+d)/k,0,1);s.D=s.D*(1-h)-d*h+k*h*(1-h)
            if col is not None:q=sm(.06,-.02,d)[...,None];s.C=s.C*(1-q)+col*q
            return
        h=np.clip(.5+.5*(s.D-d)/k,0,1);s.D=s.D*(1-h)+d*h-k*h*(1-h);s.C=s.C*(1-h[...,None])+np.asarray(col)*h[...,None]
    def ell(s,c,r,col,k=.08,cut=False,rot=None):
        q=s._pts()-np.asarray(c,float)
        if rot is not None:q=q@np.asarray(rot)
        r=np.asarray(r,float);a=np.linalg.norm(q/r,axis=-1);b=np.linalg.norm(q/r**2,axis=-1)+1e-6;s._put(a*(a-1)/b,k,col,cut);return s
    def cap(s,a,b,r0,r1,col,k=.06,cut=False,flat=None):
        p=s._pts();a=np.asarray(a,float);b=np.asarray(b,float);ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);q=p-(a+t[...,None]*ab)
        if flat is not None:
            n,f=flat;n=nrm(np.asarray(n,float));q=q+n*((q@n)[...,None])*(1/f-1)
        d=np.linalg.norm(q,axis=-1)-(r0+(r1-r0)*t);s._put(d*(.6 if flat is not None else 1),k,col,cut);return s
    def rough(s,f):s.D=s.D+f(s.P);return s
    def mesh(s):
        v,f,_,_=marching_cubes(s.D,0.);from scipy.ndimage import map_coordinates
        c=np.stack([map_coordinates(s.C[...,i],v.T,order=1) for i in range(3)],-1);v=s.lo+v*s.h
        t=v[f];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);
        if (t.mean(1)*n).sum()<0:f=f[:,::-1]
        return v,f,np.clip(c,0,9)
def place(b,name,mat,clay,at,fwd,up,size,w,mirror_x=False,keep=1,sq=(1,1,1)):
    v,f,c=clay.mesh();fw=nrm(np.asarray(fwd,float));u=nrm(np.asarray(up,float)-fw*np.dot(up,fw));sd=np.cross(fw,u) # x right-handed with -Y forward
    M=np.stack([-sd if np.dot(np.cross(-sd,-fw),u)>0 else sd,-fw,u],1);v=v*np.asarray(sq);p=(v*size)@M.T+at
    pc=Piece(name,mat,p,f.tolist(),c,None);pc.w=weigh(b,p,w);pc.keep=keep;pc.M=M;pc.at=lambda q:(np.asarray(q,float)*np.asarray(sq)*size)@M.T+at;return pc
def lion(open_=True,gold=hexc('#ec9424'),dark=hexc('#7a3a1e'),mouth=hexc('#5a1512'),res=84,helm=False):
    c=Clay((-.75,-1.05,-.85),(.75,.75,.75),res);G=gold
    c.ell((0,.12,.08),(.44,.52,.36),G).cap((0,-.05,.36),(0,-.78,.10),.12,.125,G*1.12,.07)
    c.ell((0,-.50,-.02),(.24,.42,.15),G,.07).ell((.135,-.76,-.06),(.165,.17,.125),G*1.15,.035)
    c.ell((.33,-.16,-.04),(.17,.24,.25),G,.10).cap((.05,-.60,.20),(.43,-.12,.40),.060,.12,G*1.25,.03,flat=((.45,-.35,.8),.55))
    c.cap((.30,-.46,.02),(.50,-.02,-.10),.075,.05,G*1.1,.05)
    c.cap((.40,.02,.36),(.60,.22,.56),.115,.02,G,.04,flat=((0,-1,.2),.6)).ell((.47,.02,.45),(.045,.05,.10),dark,.02,cut=True)
    c.ell((.235,-.49,.115),(.125,.12,.050),dark,.025,cut=True,rot=[[.90,0,.43],[0,1,0],[-.43,0,.90]])
    c.ell((0,-.905,.085),(.120,.060,.07),dark,.03).cap((0,-.86,.02),(0,-.86,-.10),.012,.012,dark,.02,cut=True)
    for i in range(3):c.cap((.10+.05*i,-.60+.02*i,-.03-.035*i),(.24+.05*i,-.62+.12*i,-.01-.04*i),.010,.008,dark,.015,cut=True)
    for i in range(2):c.cap((.02,-.40+.13*i,.42-.06*i),(.12,-.33+.13*i,.45-.05*i),.014,.012,dark,.02,cut=True)
    def fur(P):
        a=np.arctan2(P[...,0],P[...,2]-.05);r=np.sqrt(P[...,0]**2+(P[...,2]-.05)**2);g=np.abs(np.sin(a*15+np.sin(P[...,1]*9)*.7));return .017*(1-g)**2*sm(.28,.42,r)*sm(-.62,-.35,P[...,1])
    c.rough(fur)
    if not helm:
        c.cap((0,.05,-.42),(0,-.52,-.50),.19,.115,G*.95,.10).ell((0,-.60,-.50),(.12,.11,.10),G*1.1,.05).ell((.27,-.0,-.28),(.13,.22,.26),G,.10)
        for i in range(3):c.cap((.05+.05*i,-.62+.06*i,.10+.02*i),(.20+.05*i,-.50+.07*i,.0+.03*i),.016,.010,dark,.02,cut=True)
        c.ell((0,-.52,-.285),(.175,.46,.125),mouth,.04,cut=True)
    else:c.ell((0,-.15,-.62),(.40,.75,.52),dark,.05,cut=True)
    return c
def fang(b,pc,a,d,r,w,col=hexc('#f3e6cc')):
    P=[pc.at(np.asarray(a)+np.asarray(d)*u+np.array([0,.05,0])*u*u) for u in np.linspace(0,1,5)];tube(b,'fang','gem',P,r*np.linalg.norm(pc.at((1,0,0))-pc.at((0,0,0))),col,w,taper=lambda u:1.05-u**1.5,n=6)
def blade(b,name,mat,P,wd,col,w,up,flat=.28,tip=2.2):
    n=len(P);u=np.linspace(0,1,n);col=np.asarray(col);cs=np.array([(col if col.ndim==1 else col[i])*(.62+.75*x) for i,x in enumerate(u)])
    return tube(b,name,mat,P,wd,cs,w,n=6,taper=lambda x:(.65+.75*math.sin(math.pi*min(1,x*.8+.12)))*(1-x**tip)+.02,flat=flat,up=up)
def mane(b,pc,w,col,rings,lift=.05,skip=lambda a:False,mat='gold',wd=.10):
    s=np.linalg.norm(pc.at((1,0,0))-pc.at((0,0,0)))
    for r0,n,L,back,y0,z in rings:
        for i in range(n):
            a=2*pi*(i+.5*(z%2))/n
            if skip(a):continue
            o=np.array([math.sin(a),0,math.cos(a)]);k=L*1.22*(1+.22*math.sin(i*2.7))
            P=[pc.at(o*(r0+k*u*(1-.25*u))+np.array([0,y0+back*u**1.5-lift*math.sin(u*pi)*.3,.02])) for u in np.linspace(0,1,7)];U=[pc.M@np.array([o[0]*.5,-1,o[2]*.5]) for _ in P]
            blade(b,'mane',mat,P,wd*s*(1+.2*math.cos(i*1.9)),col*(1+.18*math.sin(i*5.1)),w,np.array(U),.34,1.15)
def eyesglow(b,pc,w,col=hexc('#ffb52e',1.5),r=.062,at=(.235,-.475,.115)):
    s=np.linalg.norm(pc.at((1,0,0))-pc.at((0,0,0)))
    for q in(-1,1):blob(b,'glow','gem',pc.at((q*at[0],at[1],at[2])),(r*s*1.25,r*s,r*s*.62),col,w,8,6)
SUNRED=hexc('#b2303a');SUNGOLD=hexc('#f09a26')
def beard(b,col=hexc('#7a3f1c')):
    # short carved locks along the jaw, a moustache and a chin tuft
    hd=b.bvh(['head']);J=b.p[:13380];hz=b.j['head'][2];rng=np.random.default_rng(2);q=J[(J[:,2]>hz-.02)&(np.abs(J[:,0])<.02)];chin=q[(q[:,2]<hz+.10)];chin=chin[chin[:,1].argmin()]-V(0,0,.082)
    for r_,k in [(r_,k) for r_ in(0,1) for k in range(-11,12) if not(r_ and abs(k)<4)]:
        a=(k+.5*r_)*.135;d=V(math.sin(a),-math.cos(a),0);o=V(0,hz*0-.02,chin[2]+.026+.013*r_+.055*abs(k/11)**1.6)
        h=hd.ray_cast(Vector(o+d*.4),Vector(-d));
        if h[0] is None:continue
        p=np.array(h[0]);L_=(.092-.040*abs(k)/11)*(1-.12*r_)*(.85+.3*rng.random())
        blade(b,'beard','hair',[p+d*(.004+.012*math.sin(u*3))+V(-d[0]*.012*u,0,-L_*u) for u in np.linspace(0,1,6)],.0125,col*(.8+.4*rng.random()),{'head':1},d,.5,2.2)
    for q in(-1,1):
        P=[]
        for u in np.linspace(0,1,6):
            x=q*(.004+.036*u);z=chin[2]+.058-.028*u*u;h=hd.ray_cast(Vector((x,-.6,z)),Vector((0,1,0)))
            if h[0] is not None:P.append(np.array(h[0])+V(0,-.004,0))
        if len(P)==6:blade(b,'beard','hair',P,.011,col,{'head':1},V(0,-1,0),.5,2.2)
def sunlion(b):
    A=b.j['armL'];sh=A[2];T1={'torso':1}
    plate(b,STEEL=SUNRED*1.15,RED=hexc('#b5313a'),CL=hexc('#3a1a20'),DARK=hexc('#2a1c22'),shoulders=False,cape=False)
    for q in PIECES:
        if q.name in('lame','fauld','splint','gorget'):q.col=q.col/ (SUNRED*1.15+1e-6)*hexc('#6e5f68')
        if q.name in('greave','foot','vambrace') and q.mat=='metal':q.col=q.col/(SUNRED*1.15+1e-6)*hexc('#a03038')
    bare=('lock','scalp')
    PIECES[:]=[q for q in PIECES if q.name not in bare]
    # shoulders: a red shell, then a roaring lion with a mane of blades
    i=len(PIECES);mw={'armL':.5,'torso':.5}
    dome(b,'pauldron','metal',A+V(.03,0,.0),V(.75,-.05,.68),V(0,-1,0),(.17,.165,.14),SUNRED*1.15,mw,1.7,36,12,None,SUNGOLD,.013)
    fw=nrm(V(.90,-.52,.06));L=place(b,'lion','gold',lion(),A+V(.155,-.020,.150),fw,V(-.30,.0,1),.272,mw,keep=1.5,sq=(1.08,.84,1.08))
    for q in(-1,1):fang(b,L,(q*.13,-.76,-.12),(0,-.03,-.22),.036,mw);fang(b,L,(q*.095,-.62,-.44),(0,-.02,.17),.028,mw)
    for q in(-1,0,1):fang(b,L,(q*.05,-.80,-.13),(0,0,-.07),.018,mw)
    eyesglow(b,L,mw);blob(b,'throat','gem',L.at((0,-.25,-.28)),(.028,.028,.02),hexc('#ff6a1c',1.6),mw,8,6)
    mane(b,L,mw,SUNGOLD,[(.42,11,.42,.50,.04,0),(.36,9,.62,1.0,.30,1)],wd=.17)
    mirror(i)
    # helm: the upper jaw is the visor, the hero looks out from under the teeth
    H={'head':1};hd=b.j['head'];top=b.p[:13380,2].max();c=V(0,-.012,top-.006)
    h=place(b,'helm','gold',lion(helm=True,res=90),c,V(0,-1,-.05),V(0,-.05,1),.262,H,keep=2.2,sq=(1.0,.84,1.02))
    eyesglow(b,h,H)
    for q in(-1,1):
        fang(b,h,(q*.15,-.70,-.10),(q*.02,.02,-.30),.036,H);fang(b,h,(q*.07,-.80,-.12),(0,0,-.12),.022,H);fang(b,h,(q*.22,-.55,-.10),(q*.01,0,-.13),.022,H)
        P=[h.at((q*.43,-.10,.02)),h.at((q*.46,-.16,-.22)),h.at((q*.43,-.27,-.46)),h.at((q*.31,-.42,-.66))];cu=np.array([[np.interp(t,[0,1,2,3],[p[j] for p in P]) for j in range(3)] for t in np.linspace(0,3,9)])
        tube(b,'cheek','gold',cu,.030,SUNGOLD,H,n=8,flat=.35,up=V(q,-.35,0),taper=lambda u:1.35-.9*u*u)
    mane(b,h,H,SUNGOLD,[(.42,13,.40,.42,.06,0),(.36,11,.62,.85,.30,1),(.22,7,.70,1.2,.50,2)],wd=.16,skip=lambda a:math.cos(a)<-.62)
    facet(b,h.at((0,-.30,.47)),V(0,-1,.45),V(0,0,1),.034,hexc('#ff7a22',1.4),H);PIECES[-1].glow=1
    # collar of flame blades, seen from behind
    for k in range(9):
        a=(k-4)*.335;o=V(math.sin(a),0,math.cos(a));L_=.40+.11*((k+1)%2)+.08*math.cos(a);P=[V(0,.150,sh+.005)+V(o[0]*(.13+L_*u),.05*u+.05*u*u,o[2]*(.10+L_*u)) for u in np.linspace(0,1,8)]
        blade(b,'ray','gold',P,.066,SUNGOLD*(1.0 if k%2 else 1.15),T1,V(0,-1,.1),.3,2.6)
        if 1:blade(b,'rayin','metal',[p+V(0,-.020,0) for p in P[:6]],.030,hexc('#c93a34'),T1,V(0,-1,.1),.5);blade(b,'rayout','metal',[p+V(0,.022,0) for p in P[:6]],.030,hexc('#c93a34'),T1,V(0,-1,.1),.5)
    # breast: clawed paws hold the sun
    s=torso(b);hip=b.j['legL'][2];f=lambda z,a,o:s.c(z)+s.dir(a)*(blurr(s,z,a)+o)
    C=f(hip+.345,0,.095);facet(b,C,V(0,-1,.12),V(0,0,1),.058,hexc('#ff8a2a',1.3),T1)
    for k in range(12):
        a=2*pi*k/12;o=V(math.cos(a),0,math.sin(a));blade(b,'sunray','gold',[C+o*(.064+.055*u*(1+.35*(k%2)))+V(0,.012*u,0) for u in np.linspace(0,1,4)],.014,SUNGOLD*1.15,T1,V(0,-1,0),.5)
    for q in(-1,1):
        P=[f(hip+.345+z,q*a,.055+o) for z,a,o in((.15,.95,.0),(.12,.70,.012),(.075,.48,.022),(.03,.32,.03))];tube(b,'paw','gold',P,.036,SUNGOLD,T1,n=8,taper=lambda u:.8+.55*u,flat=.8)
        for j in range(4):
            p0=P[-1]+V(-q*.004*j,-.012,.036-.024*j);tube(b,'toe','gold',[p0,p0+V(-q*.020,-.014,-.003),p0+V(-q*.034,-.010,-.008)],.0145,SUNGOLD*1.15,T1,n=6);tube(b,'claw','gem',[p0+V(-q*.032,-.014,-.006),p0+V(-q*.050,-.012,-.014),p0+V(-q*.058,.002,-.022)],.008,hexc('#f3e6cc'),T1,n=5,taper=lambda u:1.1-u)
    capes(b,hexc('#b5313a'),clasps=False,art='sunlion')
    # a real mane pours from under the helm over the shoulders and the top of the cloak
    rng=np.random.default_rng(4);FUR=hexc('#c4661c')
    for row,(z0,y0,r0,L_,n) in enumerate(((sh+.02,.165,.20,.44,15),(sh+.09,.150,.18,.38,14),(sh+.15,.135,.155,.33,12),(sh+.20,.115,.12,.28,9))):
        for k in range(n):
            u=(k+.5)/n*2-1;a=u*1.35;x=math.sin(a)*r0;r=rng.random();l=L_*(1-.32*abs(u))*(.72+.55*r);dx=.13*u+.07*(rng.random()-.5);kn=.03*(rng.random()-.5)
            P=[V(x+dx*t+kn*math.sin(t*5),y0+.045*math.cos(a)+.085*math.sin(t*2.0)+.05*t+.012*row+.018*r,z0-l*t) for t in np.linspace(0,1,8)]
            c=FUR*(.70+.16*row+.35*rng.random());blade(b,'strand','fur',P,.031+.012*r,c,{'torso':1} if row<2 else {'torso':.6,'head':.4},V(math.sin(a)*.6,1,.1),.55,1.35)
    # boots are the lion's paws: great clawed toes, a gem at the instep and a ruff of gold below each knee
    i=len(PIECES);AN={'ankleL':1};SH={'shinL':1};f=[q for q in PIECES if q.name=='foot' and not q.mirror][-1].p;y0=f[:,1].min();cx=f[f[:,1]<y0+.05][:,0].mean()
    for t in range(4):
        o=(t-1.5)*.046;P=[V(cx+o*.8,y0+.115,.095),V(cx+o,y0+.055,.098),V(cx+o*1.08,y0+.005,.072),V(cx+o*1.1,y0-.022,.036)];tube(b,'pawtoe','gold',P,.027,SUNGOLD,AN,n=8,taper=lambda u:.75+.45*math.sin(u*3))
        tube(b,'claw','gem',[V(cx+o*1.1,y0-.018,.045),V(cx+o*1.12,y0-.052,.034),V(cx+o*1.12,y0-.074,.008)],.0125,hexc('#f3e6cc'),AN,n=6,taper=lambda u:1.1-u)
    s2,L2=limb(b,'shinL','ankleL',['shinL','legL','ankleL'])
    for ring_,(t0,n,l,wd) in enumerate(((.30,9,.17,.034),(.16,9,.15,.036))):
        for k in range(n):
            th=(k+.5*ring_)/n*2*pi;r=near(s2,L2*t0,th)+.034;d_=s2.dir(th);l_=l*(1.15 if math.cos(th)>.5 else .85)
            blade(b,'mane','gold',[s2.c(L2*t0+l_*u)+d_*(r+.030*math.sin(u*2.6)+.018*u) for u in np.linspace(0,1,6)],wd,SUNGOLD*(1.1 if ring_ else .9),SH,d_,.34,1.3)
    mirror(i)
    for q in PIECES:
        if q.name in('glow','throat'):q.glow=1
