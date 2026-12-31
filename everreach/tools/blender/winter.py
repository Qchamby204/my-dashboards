# Robes, and Winterglass: a frozen cathedral, worn.
from sdf import *
from gear import _skirt
SIL=hexc('#d3e0f2');ICE=hexc('#a9e4ff');NAVY=hexc('#35549c');DEEP=hexc('#1b2a55');FROST=hexc('#eef7ff')
def grid(name,mat,P,col,w,b,thick=None,art=None,flip=False,closed=False,back=.55):
    """A sheet from rows of points, with a back face, and a picture if named."""
    h,n=P.shape[:2];p=P.reshape(-1,3);m=len(p);K=n if closed else n-1
    F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(h-1) for k in range(K)]
    if flip:F=[f[::-1] for f in F]
    N=np.zeros((m,3))
    for f in F:N[list(f)]+=np.cross(p[f[1]]-p[f[0]],p[f[2]]-p[f[0]])
    N=nrm(N);t=thick or .008;Q=p-N*t;c=np.broadcast_to(np.asarray(col,float).reshape(-1,3),(m,3))
    pc=Piece(name,mat+(':'+art if art else ''),np.concatenate([p,Q]),F+[tuple(m+x for x in f[::-1]) for f in F],np.concatenate([c,c*back]),None);pc.w=weigh(b,pc.p,w)
    if art:uv=np.array([(k/(n-1),1-i/(h-1)) for i in range(h) for k in range(n)]);pc.art=np.concatenate([uv,uv])
    pc.dens=[1]*len(F)+[.35 if not art else 1]*len(F);return pc
def robew(b,p):
    hip=b.j['legL'][2];z=p[:,2];k=1-sm(hip-.34,hip+.02,z);s=sm(-.13,.13,p[:,0]);kn=1-sm(.12,.42,z);w=b.weights(p);o=np.zeros_like(w);I=BONES.index
    o[:,0]=1-.80*k;o[:,I('legL')]=.80*k*s*(1-.55*kn);o[:,I('legR')]=.80*k*(1-s)*(1-.55*kn);o[:,I('shinL')]=.80*k*s*.55*kn;o[:,I('shinR')]=.80*k*(1-s)*.55*kn
    q=(1-sm(hip-.02,hip+.12,z))[:,None];return w*(1-q)+o*q
def robe(b,col,inner,trim,sleeve=None,slit=.32,hem=.05,bell=.19,trimm='metal',art=None,edge=None):
    s=torso(b);hip=b.j['legL'][2];sh=b.j['armL'][2];T1={'torso':1}
    i=legs(b,inner*.8,inner,inner*.7,False);mirror(i);PIECES[:]=[q for q in PIECES if q.name.rstrip('~') not in('buckle','pin','bootstrap')]
    patch(b,'bodice','cloth',s,hip-.02,sh-.02,nu=48,nv=20,off=lambda U,Vv,T,Z:.022+.004*np.sin(T*7+Z*16),col=col,hull=4,w=None);yoke(b,col,off=.022,lo=.14)
    # skirt: heavy folds, open at the front over boots
    nu,nv=72,22;P=np.zeros((nv+1,nu+1,3));C=np.zeros((nv+1,nu+1,3))
    for i_ in range(nv+1):
        v=i_/nv;z=hip+.10-(hip+.10-hem)*v;sl=slit*sm(.12,.9,v)+.02
        for k in range(nu+1):
            a=sl+(2*pi-2*sl)*k/nu;zt=max(z,hip-.10);r=near(s,min(max(zt,hip-.02),hip+.1),a)+.028;f=.026*v**.8*math.sin(a*11+.8*math.sin(a*3))
            R=r*(1-sm(0,.25,v))+(.215+bell*v**1.15)*sm(0,.25,v)+f;P[i_,k]=V(0,s.c(max(hip,z))[1]*(1-v)+.02*v,z)+s.dir(a)*R*(1 if abs(math.cos(a))<.5 else 1-.10*abs(math.cos(a)));C[i_,k]=col*(1.1-.45*v+.10*math.sin(a*11+.8*math.sin(a*3)))
    pc=grid('robe','cloth',P,C,lambda q:robew(b,q),b,.010,back=.5,art=art);pc.dens=[1]*(len(pc.f)//2)+[.2]*(len(pc.f)//2)
    E=np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]);tube(b,'robehem',trimm,E,.012,trim,lambda q:robew(b,q),n=6)
    tube(b,'robeband',trimm,P[-4]+nrm(P[-4]-V(0,0,1)*P[-4][:,2:3])*.006,.006,trim,lambda q:robew(b,q),n=5)
    # sleeves: close at the arm, a wide bell at the wrist
    i=len(PIECES);a,L=limb(b,'armL','elbowL',['armL','elbowL']);patch(b,'sleeve','cloth',a,-.045,L*1.12,nu=24,nv=14,off=lambda U,Vv,T,Z:.018+.006*np.sin(Z*60+T),col=sleeve if sleeve is not None else col,cap=.10,hull=2)
    e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL']);dn=V(0,0,-1);dn=nrm(dn-nrm(e.c(1)-e.c(0))*np.dot(dn,nrm(e.c(1)-e.c(0))))
    n=26;P=np.array([[e.c(Le*(-.02+1.0*v))+e.dir(t)*(near(e,Le*max(.02,min(.9,v)),t)+.018+.075*v**1.8+(.12*v**2.2)*max(0,np.dot(e.dir(t),dn))**1.5+.010*v*math.sin(t*7)) for t in np.linspace(0,2*pi,n,endpoint=False)] for v in np.linspace(0,1,13)])
    cc=np.array([[col*(1.08-.25*v)*(1-sm(.45,1,v))+(edge if edge is not None else col)*sm(.45,1,v)]*n for v in np.linspace(0,1,13)]);pc=grid('bell','cloth',P,cc,{'elbowL':1},b,.009,closed=True,back=.35)
    if volume(pc)<0:pc.f=[f[::-1] for f in pc.f]
    tube(b,'cuffhem',trimm,P[-1],.011,trim,{'elbowL':1},True,8);tube(b,'cuffband',trimm,P[8]+nrm(P[8]-P[8].mean(0))*.005,.006,trim,{'elbowL':1},True,6)
    mirror(i);return s,hip,sh
def volume_sign(P):
    a=P[2,5]-P[3,5];c=P[3,6]-P[3,5];n=np.cross(P[3,6]-P[3,5],P[4,5]-P[3,5]);o=P[3,5]*V(1,1,0);return np.dot(n,o)
def spike(b,name,base,tip,r,col,w,n=6,mat='gem',glow=0,twist=0,bulge=.12):
    base,tip=np.asarray(base,float),np.asarray(tip,float);u=np.linspace(0,1,6);P=[base+(tip-base)*x for x in u];cs=np.array([np.asarray(col)*(.42+.85*x) for x in u]);q=tube(b,name,mat,P,r,cs,w,n=n,taper=lambda x:(1+bulge*math.sin(min(1,x*3)*pi))*(1-x**1.6)+.015);q.glow=glow;return q
def window(b,c,n,up,w_,h,art,w,trim=SIL,thick=.016,both=False,rim=.10):
    """A pointed leaded window standing at c (foot), leaning along up, facing n."""
    n=nrm(np.asarray(n,float));up=nrm(np.asarray(up,float)-n*np.dot(up,n));sd=np.cross(up,n);H=h;ow=lambda v:w_/2*(1 if v<.62 else math.cos((v-.62)/.38*pi/2)**.75)
    vs=np.linspace(0,1,13);P=np.array([[c+up*H*v+sd*max(.0005,ow(v))*u for u in np.linspace(-1,1,5)] for v in vs[::-1]])
    for s in((1,-1) if both else (1,)):
        Q=P+n*thick*.30*s;pc=grid('pane','gem',Q,FROST,w,b,.003,art);pc.art=np.tile(np.array([(.5+(ow(v)/w_)*u*.96,.01+.98*v) for v in vs[::-1] for u in np.linspace(-1,1,5)]),(2,1))
        if np.dot(np.cross(Q[3,1]-Q[3,0],Q[4,0]-Q[3,0]),n*s)<0:pc.f=[f[::-1] for f in pc.f];
    L=[c+up*H*v-sd*ow(v) for v in np.linspace(0,1,14)];R=[c+up*H*v+sd*ow(v) for v in np.linspace(0,1,14)][::-1]
    tube(b,'arch','metal',L+R[1:],w_*rim,trim,w,n=6,up=n);tube(b,'sill','metal',[L[0]-sd*w_*.10,R[-1]+sd*w_*.10],w_*rim*1.4,trim,w,n=6)
    return c+up*H,up,sd
def spire(b,c,up,r,h,w,col=SIL,ice=True):
    up=nrm(np.asarray(up,float));c=np.asarray(c,float);tube(b,'pier','metal',[c,c+up*h*.45],r,col*.85,w,n=4);tube(b,'capst','metal',[c+up*h*.43,c+up*h*.48],r*1.45,col,w,n=4);spike(b,'spirelet',c+up*h*.47,c+up*h,r*1.12,ICE if ice else col,w,5,'gem' if ice else 'metal',.35 if ice else 0)
def hood(b,col,trim,open_=.95,size=(.150,.168,.180),lift=.0,mat='cloth',trimm='metal',peak=.05,low=2.25):
    H={'head':.8,'torso':.2};sk=b.p[:13380][b.w[:13380,2]>.9];top=sk[:,2].max();c=V(0,(sk[:,1].min()+sk[:,1].max())/2+.015,top-.135+lift);nv,nu=14,28;P=np.zeros((nv+1,nu+1,3))
    for i in range(nv+1):
        q=.05+low*i/nv;a0=open_*sm(.62,1.15,q)+.01
        for k in range(nu+1):
            a=a0+(2*pi-2*a0)*k/nu;fl=1+.32*sm(1.5,low,q);d=V(math.sin(q)*math.sin(a)*fl,-math.sin(q)*math.cos(a)*fl,math.cos(q));P[i,k]=c+d*np.asarray(size)*(1+.03*math.sin(a*6)*sm(1,2,q))+V(0,-peak*(1-sm(.5,1.2,q))*max(0,math.cos(a)),0)-V(0,.035,0)*sm(.7,1.2,q)*max(0,math.cos(a))*0
    pc=grid('hood',mat,P,col,H,b,.012,back=.3)
    if volume_sign(P-V(c[0],c[1],0))<0:pc.f=[f[::-1] for f in pc.f]
    i0=5;E=np.concatenate([P[i0:,0][::-1],P[i0,1:-1][:0],P[i0:,-1]]);tube(b,'hoodrim',trimm,E,.011,trim,H,n=6);return c,top
def winterglass(b):
    PIECES[:]=[q for q in PIECES if q.name not in('lock','scalp')];T1={'torso':1};H={'head':1}
    s,hip,sh=robe(b,NAVY,DEEP,SIL,art='winterrobe',edge=hexc('#6ea6e0'));f=lambda z,a,o=.03:s.c(z)+s.dir(a)*(blurr(s,z,a)+o)
    # mantle of dark plate under the chest window
    top=lambda t:sh+.030-.030*bump(t,0,.5)-.075*(abs(math.sin(t))**6)
    patch(b,'mantle','metal',s,lambda a:hip+.27-.14*bump(a,0,.55)-.07*bump(np.abs(a),pi,.6),top,nu=56,nv=16,off=.040,col=hexc('#5871a8'),w=T1,rim=SIL,rimr=.010,rimm='metal',hull=7,smooth=4)
    c=f(hip+.335,0,.062)
    P=np.array([[c+V(math.sin(a),0,math.cos(a))*.088*r+V(0,-.012*(1-r),0) for a in np.linspace(0,2*pi,25)] for r in np.linspace(.02,1,5)]);pc=grid('chestrose','gem',P,FROST,T1,b,.004,'rose');uv=np.array([(.5+.5*math.sin(a)*r,.5+.5*math.cos(a)*r) for r in np.linspace(.02,1,5) for a in np.linspace(0,2*pi,25)]);pc.art=np.concatenate([uv,uv])
    if volume_sign2(pc,V(0,-1,0)):pc.f=[g[::-1] for g in pc.f]
    tube(b,'roserim','metal',[c+V(math.sin(a)*.092,.004,math.cos(a)*.092) for a in np.linspace(0,2*pi,28,endpoint=False)],.014,SIL,T1,True,8)
    for k in range(12):a=2*pi*(k+.5)/12;d=V(math.sin(a),0,math.cos(a));spike(b,'shard',c+d*.092,c+d*(.150 if k%2 else .125)+V(0,-.008,0),.012,ICE,T1,5,glow=.3)
    # high collar, pale hair spilling from the hood, dark gloves
    nb=b.bvh(['head','torso']);nc=b.j['head'];nk=Sec(nb,lambda z:V(0,nc[1]+.012-.10*(z-nc[2]),z),V(0,-1,0),V(1,0,0))
    patch(b,'collar','metal',nk,lambda t:nc[2]-.135-.03*math.cos(t),lambda t:nc[2]-.005-.035*math.cos(t),nu=36,nv=6,off=lambda U,Vv,T,Z:.030+.030*(1-Vv)+.020*sm(.5,1,Vv),col=hexc('#5871a8'),w={'torso':.8,'head':.2},rim=SIL,rimr=.009,rimm='metal',rims='t',hull=5,smooth=6,cap=.16)
    q=PIECES[0];h=q.w[:,[BONES.index('handL'),BONES.index('handR')]].sum(1)>.4;q.col[h]=DEEP*1.3
    rng=np.random.default_rng(8);hz=nc[2]
    for q in(-1,1):
        for k in range(6):
            x=.080+.012*k;y=-.118+.018*k;l=.36-.03*k+.05*rng.random();P=[V(q*(x+.030*math.sin(t*2.6+k*.4)),y-.100*math.sin(min(1,t*1.6)*pi/2)+.02*t,hz+.14-l*t) for t in np.linspace(0,1,9)];blade(b,'strand','hair',P,.017,hexc('#c9d8ec')*(.8+.3*rng.random()),{'head':.6,'torso':.4},V(0,-1,.1),.5,1.6)
    # belt and glass tabard
    B_={'hips':.6,'torso':.4};strap(b,s,'belt','metal',hip+.055,.060,off=.050,col=hexc('#6d86bd'),nu=48,hull=5,w=B_)
    for z in(.030,.082):tube(b,'beltrim','metal',[f(hip+z,a,.058) for a in np.linspace(-pi,pi,40,endpoint=False)],.007,SIL,B_,True)
    facet(b,f(hip+.055,0,.075),V(0,-1,0),V(0,0,1),.036,hexc('#7fe0ff',1.4),B_);PIECES[-2].glow=1
    y0=f(hip+.03,0,.070)[1];P=np.array([[V(u*(.085+.03*v),min(y0,-(.225+.195*v**1.1))-.012*math.cos(u*1.5)-.010*math.sin(v*5+u),hip+.04-.70*v-(.045*(1-abs(u)) if v==1 else 0)) for u in np.linspace(-1,1,9)] for v in np.linspace(0,1,15)]);pc=grid('tab','cloth',P,NAVY,lambda q:_skirt(b,q),b,.008,'wintertab')
    if np.dot(np.cross(P[3,1]-P[3,0],P[4,0]-P[3,0]),V(0,-1,0))<0:pc.f=[g[::-1] for g in pc.f]
    tube(b,'tabrim','metal',np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]),.009,SIL,lambda q:_skirt(b,q),n=6)
    # shoulders: a cathedral front on each, with buttresses and hanging ice
    i=len(PIECES);A=b.j['armL'];mw={'armL':.45,'torso':.55};dome(b,'pauldron','metal',A+V(.03,0,.0),V(.72,-.05,.70),V(0,-1,0),(.175,.165,.145),hexc('#536da8'),mw,1.65,32,11,None,None)
    PIECES[-1].name='pauldron';base=A+V(.055,.0,.085);out=nrm(V(.42,0,1))
    for t,wd,h,ox in((0,.150,.36,.0),(-1,.105,.25,-.055),(1,.105,.25,-.055)):
        c0=base+V(ox*.2,t*.115,-.02*abs(t));window(b,c0,nrm(V(1,.55*t,-.30)),out,wd,h,'lancet',mw,both=True)
    for t in(-1,1):
        spire(b,base+V(.0,t*.062,.0),out+V(0,.10*t,0),.019,.46,mw);spire(b,base+V(.02,t*.172,-.06),out+V(0,.30*t,0),.016,.33,mw)
        P=[base+V(.02,t*.19,-.02)+V(.03*math.sin(u*pi),-t*.12*u,.20*math.sin(u*pi/2)) for u in np.linspace(0,1,8)];tube(b,'buttress','metal',P,.011,SIL,mw,n=5)
    spike(b,'peak',base+out*.35,base+out*.56,.030,ICE,mw,6,glow=.4)
    for k in range(11):
        a=pi*(k/10)*1.15-.08*pi;d=V(math.sin(a),-math.cos(a),0);p=A+V(.05,0,.0)+d*V(.150,.158,0)+V(0,0,-.03-.05*math.sin(a));l=.10+.09*((k*5)%4)/3;spike(b,'icicle',p+V(0,0,.03),p+V(d[0]*.02,d[1]*.02,-l),.017,ICE,mw,5,glow=.25)
        if k%2==0:blob(b,'snow','cloth',p+V(0,0,.03),(.034,.034,.020),FROST,mw,8,6)
    e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL'])
    mirror(i)
    # hood and mitre: ice arches round a tall window
    hc,ht=hood(b,DEEP*1.1,SIL)
    band=[hc+V(math.sin(a)*.150,-math.cos(a)*.172-.012,.062+.012*math.cos(a)) for a in np.linspace(0,2*pi,28,endpoint=False)];tube(b,'circlet','metal',band,.020,SIL,H,True,8)
    for a,wd,h in((0,.150,.33),(.75,.095,.22),(-.75,.095,.22),(1.6,.095,.20),(-1.6,.095,.20),(2.5,.11,.24),(-2.5,.11,.24)):
        d=V(math.sin(a),-math.cos(a),0);window(b,hc+V(d[0]*.146,d[1]*.168-.012,.070),d+V(0,0,-.12),V(0,0,1)+d*.10,wd,h,'lancet',H)
    for a in(.38,-.38,1.18,-1.18,2.05,-2.05,pi):
        d=V(math.sin(a),-math.cos(a),0);spire(b,hc+V(d[0]*.150,d[1]*.172-.012,.060),V(0,0,1)+d*.14,.014,.36 if abs(a)<.5 else .28,H)
    spike(b,'mitretip',hc+V(0,-.02,.10),hc+V(0,-.01,.46),.085,ICE*.8,H,6,glow=.25,bulge=.0)
    facet(b,hc+V(0,-.200,.066),V(0,-1,.1),V(0,0,1),.026,hexc('#7fe0ff',1.4),H);PIECES[-2].glow=1
    # the great rose window stands behind the shoulders
    c=V(0,.265,sh+.27);R=.36;W2=T1
    for sg in(-1,1):
        P=np.array([[c+V(math.sin(a)*R*r,sg*.012,math.cos(a)*R*r) for a in np.linspace(0,2*pi,41)] for r in np.linspace(.02,1,5)]);pc=grid('halo','gem',P,FROST,W2,b,.004,'rose');uv=np.array([(.5+.5*math.sin(a)*r,.5+.5*math.cos(a)*r) for r in np.linspace(.02,1,5) for a in np.linspace(0,2*pi,41)]);pc.art=np.concatenate([uv,uv])
        if volume_sign2(pc,V(0,sg,0)):pc.f=[g[::-1] for g in pc.f]
    for r,t in((1.0,.026),(.60,.010),(.25,.009)):tube(b,'tracery','metal',[c+V(math.sin(a)*R*r,0,math.cos(a)*R*r) for a in np.linspace(0,2*pi,44,endpoint=False)],t,SIL,W2,True,8)
    for k in range(16):
        a=2*pi*k/16
        if abs(a-pi)<.7:continue
        d=V(math.sin(a),0,math.cos(a));L_=.24 if k%2==0 else .14;spike(b,'ray',c+d*R*1.02,c+d*(R+L_),.034 if k%2==0 else .024,ICE,W2,6,glow=.4)
        if k%2==0:blob(b,'boss','metal',c+d*R*1.0,(.034,.034,.034),SIL,W2,8,6)
    for q in(-1,1):tube(b,'bracket','metal',[V(q*.10,.14,sh-.02),V(q*.15,.21,sh+.02),c+V(q*.20,0,-.29)],.017,SIL,W2,n=6)
    capes(b,NAVY,DEEP,clasps=False,art='winter')
    for q in PIECES:
        if q.mat=='gold':q.mat='metal';q.col=q.col/GOLD*SIL
    settle()
def settle():
    for q in PIECES:
        if not q.luv and not q.mirror and volume(q)<0:q.f=[f[::-1] for f in q.f]
    for q in PIECES:
        if q.mirror:q.f=[tuple(reversed(f)) for f in q.mirror.f]
def volume_sign2(pc,n):
    f=pc.f[30];a,b_,c=pc.p[f[0]],pc.p[f[1]],pc.p[f[2]];return np.dot(np.cross(b_-a,c-a),n)<0
