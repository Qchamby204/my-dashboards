# The scout's body: fitted leather, split coat tails, belts and tools, one big shoulder and one small.
# Colours are chosen for regalia.js: greys become a set's main colour, reds its cloth, golds its trim.
from winter import *
from gear import _skirt
HIDE=hexc('#7b7682');HIDED=hexc('#4b4753');WRAP=hexc('#b3303b');WRAPD=hexc('#6d1c2c');GILT=hexc('#eda53c');PALE=hexc('#aeb0ba')
def sheet(name,mat,P,col,w,b,n,thick=.007,back=.55,at=None):
    """A grid whose painted side looks along n; the lining lies behind it."""
    i,k=at or (P.shape[0]//2,P.shape[1]//2-1);return grid(name,mat,P,col,w,b,thick,flip=np.dot(np.cross(P[i,k+1]-P[i,k],P[i+1,k]-P[i,k]),n)<0,back=back)
def knife(b,at,down,face,l,w,hilt=True,col=PALE):
    """A sheathed or bare throwing knife lying against the body."""
    down=nrm(np.asarray(down,float));face=nrm(np.asarray(face,float));at=np.asarray(at,float)
    tube(b,'sheath','leather',[at+down*l*u for u in(0,.3,.6,.85,1)],l*.115,HIDED,w,n=6,flat=.45,up=face,taper=lambda u:1.05-.55*u**2)
    tube(b,'locket','gold',[at+down*l*.02,at+down*l*.12],l*.13,GILT,w,n=6,flat=.55,up=face);tube(b,'chape','gold',[at+down*l*.86,at+down*l*1.04],l*.075,GILT,w,n=6,flat=.6,up=face,taper=lambda u:1.1-.8*u)
    if hilt:
        tube(b,'grip','leather',[at-down*l*.02,at-down*l*.30],l*.055,HIDED*1.3,w,n=6);sd=np.cross(down,face);tube(b,'guard','gold',[at-sd*l*.17,at,at+sd*l*.17],l*.042,GILT,w,n=6,taper=lambda u:.7+.8*math.sin(u*pi));blob(b,'pommel','gold',at-down*l*.34,(l*.075,)*3,GILT*1.1,w,8,6)
def scout(b,hunter=False,pal=None,shoulders=True,cloak=True,scales=True,knives=True,art=None,head=True,tails=None):
    if pal:globals().update(pal)
    T1={'torso':1};HP={'hips':1};B_={'hips':.6,'torso':.4};s=torso(b);hip=b.j['legL'][2];sh=b.j['armL'][2];f=lambda z,a,o=.03:s.c(z)+s.dir(a)*(blurr(s,z,a)+o)
    # legs: fitted trousers, thigh straps, tall boots with a folded top and a shin guard
    i=legs(b,HIDED*.8,HIDE,WRAPD);a,L=limb(b,'legL','shinL',['legL','shinL','hips']);LG={'legL':1}
    for t in(.40,.56):strap(b,a,'bstrap','leather',L*t,.026,off=.026,col=HIDE,nu=26,w=LG);buckle(b,a.c(L*t)+a.dir(.5)*(near(a,L*t,.5)+.034),a.dir(.5),V(0,0,1),.017,LG)
    a2,L2=limb(b,'shinL','ankleL',['shinL','legL','ankleL']);SH={'shinL':1};kn=b.j['shinL']
    patch(b,'greave','leather',a2,lambda t:L2*(.17-.07*math.cos(t*1.2)),lambda t:L2*(.60+.24*max(0,math.cos(t*1.2))**1.5),(-1.25,1.25),18,14,off=lambda U,Vv,T,Z:.052+.018*bump(T,0,.3),col=HIDE*1.15,w=SH,rim=GILT,rimr=.007,rims='o',hull=3)
    dome(b,'knee','leather',kn+V(0,-.030,0),V(.10,-1,.15),V(0,0,1),(.092,.080,.080),HIDE*1.2,{'shinL':.5,'legL':.5},1.6,22,9,lambda q,t:1+.32*bump(math.cos(t),1,.16)*sm(.7,1.6,q),GILT,.008)
    mirror(i)
    for q in PIECES:
        if q.name.rstrip('~') in('buckle','pin','bootstrap') and q.mat=='metal':q.mat='gold';q.col[:]=GILT
        if q.name.rstrip('~') in('foot','boot') and not q.mirror:q.col[:]=np.where((q.p[:,2]<.03)[:,None],HIDED*.55,HIDED*1.35)
    # a trimmed toe cap and an instep strap, so boots read as boots
    i=len(PIECES);g=[q for q in PIECES if q.name=='foot'][-1].p[:17*18].reshape(17,18,3);AN={'ankleL':1}
    for r,rr in((11,.010),(7,.007)):tube(b,'toeband','gold',[g[r,k%18]+nrm(g[r,k%18]-V(g[r].mean(0)[0],g[r,0,1],0))*.005 for k in range(-5,6)],rr,GILT,AN,n=6)
    mirror(i)
    # shirt and fitted coat
    patch(b,'bodice','cloth',s,hip-.04,sh-.02,nu=44,nv=18,off=.016,col=WRAPD,hull=3);yoke(b,WRAPD,off=.017,lo=.14)
    top=lambda t:sh-.005-.115*math.exp(-(t/.34)**2)-.05*abs(math.sin(t))**6
    seams=lambda U,Vv,T,Z:np.where(((np.abs(np.abs(T)-.95)<.045)|(np.abs(np.abs(T)-2.2)<.045))[...,None],HIDED,HIDE)
    patch(b,'jerkin','leather',s,hip+.03,top,nu=64,nv=24,off=lambda U,Vv,T,Z:.030+.007*np.sin(Vv*pi)+.004*np.sin(Z*70+T*2)*(1-sm(.2,.5,Vv))+.007*bump(np.abs(T),.95,.10),col=seams,hull=6,smooth=3,rim=GILT,rimr=.009)
    # overlapping breast plates of hardened leather, like feathers
    for r in range(4) if scales else ():
        z=hip+.40-.072*r;n=4-(r%2)
        for k in range(n):
            t=(k-(n-1)/2)*.36;p=f(z,t,.046+.004*(3-r));d=s.dir(t);u=nrm(V(0,0,-1)+d*.10);sd=np.cross(u,d)
            P=np.array([[p+u*.105*v+sd*.054*x*(1-v**3)*(.7+.3*sm(0,.25,v))+d*(.012*(1-x*x)+.004) for x in np.linspace(-1,1,5)] for v in np.linspace(0,1,7)]);sheet('scale','leather',P,HIDE*(1.28-.10*r+.05*(k%2)),T1,b,d);tube(b,'scalerim','gold',np.concatenate([P[2:,0],P[2:,-1][::-1]]),.0042,GILT,T1,n=5)
    # coat tails: two long panels behind, two shorter ones in front, open for running
    lg=lambda q:robew(b,q)
    for a0,a1,z1,sw in((.42,1.42,.50,.10),(1.50,3.02,.24,.17)):
        for q in(-1,1):
            nu,nv=14,16;P=np.zeros((nv+1,nu+1,3));C=np.zeros((nv+1,nu+1,3))
            for i_ in range(nv+1):
                v=i_/nv;pt=.10*sm(.6,1,v)
                for k in range(nu+1):
                    x=k/nu;t=q*(a0+(a1-a0)*(x+(.5-x)*pt*2*.5));z=hip+.07-(hip+.07-z1)*v+(.13*abs(x-.62)*sm(.75,1,v));r=blurr(s,max(z,hip-.01),t)+.040+sw*v**1.2+.016*v*math.sin(x*11);P[i_,k]=V(0,s.c(max(hip,z))[1]*(1-v)+.02*v,z)+s.dir(t)*r;C[i_,k]=HIDE*(1.12-.42*v)
            pc=sheet('tailcoat','leather',P,C,lg,b,s.dir(q*(a0+a1)/2),.012,.4);m=len(pc.p)//2;pc.col[m:]=WRAPD
            tube(b,'tailrim','gold',np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]),.0095,GILT,lg,n=6)
            tube(b,'tailseam','leather',P[1:-1,nu//2]+s.dir(q*(a0+a1)/2)*.006,.008,HIDED,lg,n=5)
    # sash and its two loose ends, then belts at different angles with real things on them
    strap(b,s,'sash','cloth',hip+.095,.105,off=.050,col=WRAP,nu=52,hull=5,bulge=.012,w=B_)
    for j,(t0,l) in enumerate(((.26,.40),(.40,.30))):
        P=np.array([[f(hip+.06,t0,.075)+V(x*.028*(1+.5*v)+.05*math.sin(v*2.2+j),-.10*v-.012*math.cos(x*2),-l*v-(.03*x if v==1 else 0)) for x in np.linspace(-1,1,6)] for v in np.linspace(0,1,12)]);sheet('sashend','cloth',P,WRAP*(1-.15*j),lambda q:_skirt(b,q),b,V(0,-1,0));tube(b,'sashrim','gold',P[-1],.007,GILT,lambda q:_skirt(b,q),n=5)
    for z,tl,col in((.050,.10,HIDED),(.110,-.07,HIDED*1.35)):
        strap(b,s,'belt','leather',hip+z,.044,off=.066,col=col,nu=52,hull=5,tilt=lambda a_,tl=tl:tl*.6*math.sin(a_),w=B_);
        for t in np.linspace(-pi,pi,15)[1:-1]:
            if abs(t)>.35:blob(b,'stud','gold',f(hip+z+tl*.6*math.sin(t),t,.076),(.009,)*3,GILT,B_,7,5)
    c=f(hip+.050,0,.082);buckle(b,c,V(0,-1,0),V(0,0,1),.046,B_);facet(b,c+V(0,-.004,0),V(0,-1,0),V(0,0,1),.024,hexc('#7fdcff',1.3),B_,False);PIECES[-1].glow=.8
    for t in(-1.05,1.75,-2.0):
        p=f(hip+.02,t,.098);R=np.stack([np.cross(V(0,0,1),-s.dir(t)),-s.dir(t),V(0,0,1)],1);sq=lambda P:np.sign(P)*np.abs(P)**.62
        blob(b,'pouch','leather',p,(.052,.034,.058),HIDE*.95,HP,16,10,R,sq);blob(b,'flap','leather',p+V(0,0,.024)+s.dir(t)*.007,(.057,.036,.040),HIDED*1.25,HP,16,10,R,sq);blob(b,'stud','gold',p+s.dir(t)*.044+V(0,0,-.004),(.011,.011,.011),GILT,HP,8,6)
    # baldrick with throwing knives
    U=np.linspace(0,1,17);an=lambda u:-.95+1.75*u;P=[f(hip+.13+(sh+.03-hip-.13)*u,an(u),.088-.03*sm(.75,1,u)) for u in U];up=np.array([s.dir(an(u)) for u in U]);tube(b,'baldrick','leather',P,.030,HIDED,T1,n=6,flat=.25,up=up)
    if knives and not hunter:
        for m in(4,7,10):knife(b,P[m]+up[m]*.018+V(0,0,.03),V(.30,0,-1),up[m],.125,T1)
    for t in(2.55,-2.55):knife(b,f(hip+.14,t,.10),V(.75*np.sign(t),0,-.65),s.dir(t),.30,B_)
    # collar and arms
    nb=b.bvh(['head','torso']);nc=b.j['head'];nk=Sec(nb,lambda z:V(0,nc[1]+.012-.10*(z-nc[2]),z),V(0,-1,0),V(1,0,0))
    patch(b,'collar','leather',nk,lambda t:nc[2]-.150-.035*math.cos(t),lambda t:nc[2]-.020-.050*math.cos(t),nu=36,nv=6,off=lambda U,Vv,T,Z:.034+.03*(1-Vv)+.022*sm(.5,1,Vv),col=HIDE*.9,w={'torso':.8,'head':.2},rim=GILT,rimr=.007,rims='t',hull=5,smooth=6,cap=.16)
    i=len(PIECES);A=b.j['armL'];a,L=limb(b,'armL','elbowL',['armL','elbowL']);patch(b,'sleeve','cloth',a,-.045,L*1.12,nu=24,nv=14,off=lambda U,Vv,T,Z:.018+.008*np.sin(Z*64+T*1.4)+.012*np.sin(pi*Vv)**2,col=WRAPD*1.2,cap=.10,hull=2)
    for t in(.62,.80):strap(b,a,'bstrap','leather',L*t,.022,off=.034,col=HIDED,nu=24)
    e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL']);EL={'elbowL':1};th0=max(np.linspace(-pi,pi,24),key=lambda t:np.dot(e.dir(t),V(.8,-.5,.3)))
    patch(b,'bracer','leather',e,Le*.16,Le*.95,nu=26,nv=12,off=lambda U,Vv,T,Z:.022+.016*(np.abs(Vv*2-1)**3),col=HIDE,rim=GILT,rimr=.007,hull=2,w=EL)
    for k in range(3):
        p=e.c(Le*(.24+.20*k));d=e.dir(th0);ax=nrm(e.c(1)-e.c(0));sd=np.cross(ax,d);r=near(e,Le*(.24+.2*k),th0)+.034;P=np.array([[p+d*(r+.020*(1-v)*0+.030*(1-v)-.034*x*x)+ax*(-.075*(1-v)+.065*v)+sd*.050*x*(.25+.75*sm(0,.6,v)) for x in np.linspace(-1,1,5)] for v in np.linspace(0,1,6)]);sheet('fin','leather',P,HIDE*(1.3-.08*k),EL,b,d);tube(b,'finrim','gold',np.concatenate([P[:,0][::-1],P[0,1:-1],P[:,-1]]),.0048,GILT,EL,n=5)
    mirror(i)
    if shoulders:bigsmall(b)
    if cloak:
        n0=len(PIECES);capes(b,WRAP,WRAPD,clasps=False,art=art)
        for q in PIECES[n0:]:z0=sh+.055;q.p[:,2]=z0-(z0-q.p[:,2])*cloak
    if head:(hunt if hunter else rogue)(b,s,f,hip,sh,nc)
    q=[x for x in PIECES if x.name=='skin'][0];q.mat='leather';q.col[:]=HIDED*.8
    settle();return s,f,hip,sh,nc
def bigsmall(b):
    A=b.j['armL']
    # one great shoulder of layered hide on the left, one small cap on the right
    mw={'armL':.55,'torso':.45};ax=nrm(V(.74,-.05,.68))
    for k in reversed(range(4)):
        g=1.02-.075*k;dome(b,'lame','leather',A+V(.012+.034*k,0,.050-.062*k),nrm(ax-V(0,0,.20*k)),V(0,-1,0),V(.190,.172,.135)*g,HIDE*(1.26-.12*k),mw if k<2 else {'armL':.85,'torso':.15},1.12+.10*k,36,10,lambda q,t:1+.20*max(0,math.cos(t*2.5))**6*sm(.55,1.1,q),GILT,.010)
    for j,(y,l) in enumerate(((-.085,.15),(0,.20),(.085,.15))):spike(b,'spur',A+V(.070,y,.135),A+V(.070,y*1.5,.135)+nrm(V(.55,y*3,1))*l,.028,PALE,mw,6,'metal')
    mr={'armR':.55,'torso':.45};dome(b,'cap','leather',b.j['armR']+V(-.022,0,.012),nrm(V(-.80,-.05,.60)),V(0,-1,0),(.150,.140,.115),HIDE*1.1,mr,1.45,28,9,None,GILT,.009)
    dome(b,'cap','leather',b.j['armR']+V(-.052,0,-.045),nrm(V(-.90,-.05,.42)),V(0,-1,0),(.128,.126,.10),HIDE*.95,{'armR':.85,'torso':.15},1.45,28,8,None,GILT,.007)
def rogue(b,s,f,hip,sh,nc,mask=True):
    hood(b,WRAP*.95,GILT,trimm='gold',peak=.055,size=(.158,.180,.188),open_=.88)
    # the crown is drawn back into a point, with soft pleats and a seam, and the front dips to a beak
    hs=[q for q in PIECES if q.name in('hood','hoodrim')];top=hs[0].p[:,2].max();c=V(0,.02,top-.19)
    for q in hs:
        r=q.p-c;u=sm(.02,.19,r[:,2]);bk=sm(-.10,.17,r[:,1]);q.p=q.p+np.stack([-.30*r[:,0]*u*bk,.105*u*bk**1.5,.055*u*sm(-.05,.12,r[:,1])-.030*sm(-.10,-.19,r[:,1])*np.exp(-(r[:,0]/.05)**2)*sm(.03,.12,r[:,2])],1)
        a_=np.arctan2(r[:,0],r[:,1]);q.p+=nrm(r*V(1,1,0))*(.009*np.sin(a_*9+r[:,2]*14)*sm(.16,-.05,r[:,2])*sm(-.12,0,r[:,1]))[:,None]
    H=hs[0].p[:15*29].reshape(15,29,3);tube(b,'hoodseam','gold',[H[i,14]+V(0,.003,.003) for i in range(3,15)],.006,GILT,{'head':.8,'torso':.2},n=6)
    e=(H[5,0]+H[5,28])/2;facet(b,e+V(0,-.022,.012),V(0,-1,.25),V(0,0,1),.020,hexc('#7fdcff',1.3),{'head':1});PIECES[-2].glow=.8
    # a mantle lies over the shoulders, cut in leaves
    for r,(z,o,l) in enumerate(((sh+.075,.175,.17),(sh+.125,.130,.13))):
        for k in range(13):
            a=2*pi*(k+.5*r)/13
            if math.cos(a)>.86:continue
            d=V(math.sin(a),-math.cos(a),0);sd=V(math.cos(a),math.sin(a),0);p=V(0,.035,z)+d*V(o*1.05,o*.80,0);P=np.array([[p+d*(.10*v**.8+.012*(1-x*x))+V(0,0,-l*v**1.5)+sd*x*(.060+.012*r)*(1-v**4)*(.8+.5*v) for x in np.linspace(-1,1,5)] for v in np.linspace(0,1,7)]);sheet('leaf','cloth',P,WRAP*(.85+.25*r+.10*(k%2)),{'torso':1},b,d+V(0,0,.4),.007);tube(b,'leafrim','gold',np.concatenate([P[1:,0],P[1:,-1][::-1]]),.0052,GILT,{'torso':1},n=5)
    if not mask:return
    # half mask over nose and jaw
    hd=b.bvh(['head']);z0=nc[2]
    P=[]
    for v in np.linspace(0,1,8):
        row=[]
        for x in np.linspace(-1,1,17):
            a=x*1.30;z=z0-.035+.105*v+.018*(1-abs(x))*v;d=V(math.sin(a),-math.cos(a),0);h=hd.ray_cast(Vector(V(0,-.01,z)+d*.4),Vector(-d));row.append((np.array(h[0]) if h[0] is not None else V(0,-.01,z)+d*.085)+d*(.010+.012*bump(x,0,.18)*bump(v,.75,.3)))
        P.append(row)
    P=np.array(P);P[:,1:-1]=(P[:,:-2]+2*P[:,1:-1]+P[:,2:])/4;sheet('mask','leather',P[::-1],HIDED*1.1,{'head':1},b,V(0,-1,0),.006);tube(b,'maskrim','gold',P[-1],.0045,GILT,{'head':1},n=5)
def hunt(b,s,f,hip,sh,nc):
    # wolf-grey ruff, hood thrown back, quiver of feathered arrows
    rng=np.random.default_rng(3);T1={'torso':1}
    for r,(o,l,n) in enumerate(((.225,.20,26),(.185,.18,22),(.145,.15,18))):
        for k in range(n):
            a=2*pi*(k+.5*(r%2))/n+rng.uniform(-.05,.05);d=V(math.sin(a),-math.cos(a),0)
            if math.cos(a)>.90:continue
            p=V(0,.03,sh+.045+.045*r)+d*V(o*1.02,o*.72,0);L_=l*rng.uniform(.8,1.2);blade(b,'strand','fur',[p+d*(.055*math.sin(u*2.2))+V(0,0,.02*math.sin(u*3)-L_*u**1.3) for u in np.linspace(0,1,6)],.034,PALE*(.62+.22*r)*rng.uniform(.8,1.15),T1,d+V(0,0,.4),.5,1.5)
    q0=V(-.20,.235,sh+.10);ax=nrm(V(.42,0,-1));tube(b,'quiver','leather',[q0+ax*l for l in(0,.12,.30,.46,.52)],.060,HIDE,T1,n=12,taper=lambda u:1.15-.35*u)
    for l in(.0,.16,.47):tube(b,'quiverband','gold',[q0+ax*l,q0+ax*(l+.028)],.075-.030*l,GILT,T1,n=12)
    for k in range(7):
        a=k*2.4;o=V(math.cos(a),math.sin(a),0)*.030*(k>0);h=.17+.05*((k*3)%4)/3;p=q0+o;tube(b,'shaft','wood',[p,p-ax*h],.006,hexc('#7b7480'),T1,n=5)
        for j in range(3):
            t=a+j*2*pi/3;d=nrm(V(math.cos(t),math.sin(t),0));P=np.array([[p-ax*(h-.10+.10*v)+d*(.004+x*.026*math.sin(min(1,v*1.3+.15)*pi*.75)) for x in(0,1)] for v in np.linspace(0,1,5)]);grid('fletch','cloth',P,WRAP*(1 if k%2 else 1.5) if k%3 else GILT,T1,b,.004)
