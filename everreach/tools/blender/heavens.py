# Astral, the night sky held in armour, and Firstlight, the first sunrise.
from sets import *
from gear import _skirt
INK=hexc('#2a2260');NIGHT=hexc('#171040');MOONS=hexc('#dcd6ff');OG=hexc('#f0d490');STARW=hexc('#fff2c4',1.4)
def sheet(b,name,P,col,w,art,lining=None,mat='cloth',face=None,th=.008,back=.5):
    pc=grid(name,mat,P,col,w,b,th,art,back=back);k=P.shape[0]//2;j=P.shape[1]//2
    if np.dot(np.cross(P[k,j]-P[k,j-1],P[k+1,j-1]-P[k,j-1]),face)<0:pc.f=[g[::-1] for g in pc.f]
    return pc
def round_(b,name,c,R,w,art,n,up=V(0,0,1),col=FROST,squash=1.0,bow=0):
    n=nrm(n);up=nrm(up-n*np.dot(up,n));sd=np.cross(up,n);rs=np.linspace(.02,1,5);as_=np.linspace(0,2*pi,33)
    P=np.array([[c+(sd*math.sin(a)*squash+up*math.cos(a))*R*r+n*bow*(1-r*r) for a in as_] for r in rs]);pc=grid(name,'gem',P,col,w,b,.004,art);uv=np.array([(.5+.5*math.sin(a)*r,.5+.5*math.cos(a)*r) for r in rs for a in as_]);pc.art=np.concatenate([uv,uv])
    if volume_sign2(pc,n):pc.f=[g[::-1] for g in pc.f]
    return pc
def tabard(b,s,hip,f,col,art,trim,trimm='metal',w0=.085):
    y0=f(hip+.03,0,.070)[1];P=np.array([[V(u*(w0+.03*v),min(y0,-(.225+.195*v**1.1))-.012*math.cos(u*1.5)-.010*math.sin(v*5+u),hip+.04-.70*v-(.045*(1-abs(u)) if v==1 else 0)) for u in np.linspace(-1,1,9)] for v in np.linspace(0,1,15)]);sheet(b,'tab',P,col,lambda q:_skirt(b,q),art,face=V(0,-1,0))
    tube(b,'tabrim',trimm,np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]),.009,trim,lambda q:_skirt(b,q),n=6)
def orb(b,c,r,col,w,glow=0,ring=None,seg=14):
    q=blob(b,'planet','gem',c,(r,r,r),col,w,seg,seg//2+1);q.glow=glow;d=q.p-np.asarray(c);q.col=q.col*(.72+.45*np.clip((d[:,2]-d[:,1])/r/1.4,-1,1))[:,None]
    if ring is not None:n=nrm(ring);a=nrm(np.cross(n,V(0,1,.1)));e=np.cross(n,a);tube(b,'pring','metal',[c+(a*math.cos(t)+e*math.sin(t))*r*1.75 for t in np.linspace(0,2*pi,20,endpoint=False)],r*.24,OG,w,True,6,flat=.35,up=n)
def crescent(b,c,R,w,up,face,col,glow,open_=.86,fat=.34,name='moon'):
    """Horns up: a thick, faceted moon tapering to two points."""
    up=nrm(up);sd=nrm(np.cross(up,face));u=np.linspace(-1,1,27);P=[c+(sd*math.sin(x*pi*open_)-up*math.cos(x*pi*open_))*R*(1-.10*(1-abs(x))) for x in u]
    q=tube(b,name,'gem',P,R*fat,col,w,n=10,taper=lambda t:max(.02,math.sin(pi*min(1,max(0,t)))**.75),flat=.34,up=face);r=np.linalg.norm(q.p-c,axis=1)/R;q.col=q.col*(.62+.55*sm(.55,1.25,r))[:,None];q.glow=glow;return q
def astral(b):
    T1={'torso':1};H={'head':1}
    s,hip,sh=robe(b,INK,NIGHT,OG,art='astralrobe',edge=hexc('#c76ad8'),trimm='gold');f=lambda z,a,o=.03:s.c(z)+s.dir(a)*(blurr(s,z,a)+o);DK=hexc('#4a3f96')
    q=PIECES[0];h=q.w[:,[BONES.index('handL'),BONES.index('handR')]].sum(1)>.4;q.col[h]=NIGHT*1.5
    top=lambda t:sh+.030-.030*bump(t,0,.5)-.075*(abs(math.sin(t))**6)
    patch(b,'mantle','metal',s,lambda a:hip+.27-.12*bump(a,0,.55)-.12*bump(np.abs(a),pi,.6),top,nu=56,nv=16,off=.040,col=DK,w=T1,rim=OG,rimr=.010,rimm='gold',hull=7,smooth=4)
    # a hole in the breastplate that opens on a galaxy
    c=f(hip+.335,0,.064);round_(b,'galaxy',c,.105,T1,'galaxy',V(0,-1,0));tube(b,'galrim','gold',[c+V(math.sin(a)*.110,.003,math.cos(a)*.110) for a in np.linspace(0,2*pi,30,endpoint=False)],.014,OG,T1,True,8)
    for k in range(8):a=pi*k/4;d=V(math.sin(a),0,math.cos(a));L_=.075 if k%2==0 else .045;blade(b,'ray','gold',[c+d*(.108+L_*t)+V(0,-.004-.010*t,0) for t in np.linspace(0,1,5)],.024,OG,T1,V(0,-1,0),.35,1.4)
    B_={'hips':.6,'torso':.4};strap(b,s,'belt','metal',hip+.055,.060,off=.050,col=DK,nu=48,hull=5,w=B_)
    for z in(.026,.086):tube(b,'beltrim','gold',[f(hip+z,a,.058) for a in np.linspace(-pi,pi,40,endpoint=False)],.007,OG,B_,True)
    p=f(hip+.055,0,.078);crescent(b,p,.060,B_,V(0,0,1),V(0,-1,0),MOONS,.8);orb(b,p+V(0,-.004,.012),.026,STARW,B_,1)
    tabard(b,s,hip,f,INK,'astraltab',OG,'gold')
    nc=b.j['head'];nb=b.bvh(['head','torso']);nk=Sec(nb,lambda z:V(0,nc[1]+.012-.10*(z-nc[2]),z),V(0,-1,0),V(1,0,0));patch(b,'collar','metal',nk,lambda t:nc[2]-.135-.03*math.cos(t),lambda t:nc[2]-.005-.035*math.cos(t),nu=36,nv=6,off=lambda U,Vv,T,Z:.030+.030*(1-Vv)+.020*sm(.5,1,Vv),col=DK,w={'torso':.8,'head':.2},rim=OG,rimr=.009,rimm='gold',rims='t',hull=5,smooth=6,cap=.16)
    # shoulders: a star with worlds swinging round it in open rings
    i=len(PIECES);A=b.j['armL'];mw={'armL':.42,'torso':.58}
    for k in range(2):dome(b,'pauldron','metal',A+V(.03+.035*k,0,.02-.055*k),V(.76,-.05,.66-.12*k),V(0,-1,0),(.180-.012*k,.172-.010*k,.140),DK*(1.1-.2*k),mw,1.5,30,10,None,OG,.010)
    o=A+V(.175,.03,.33);tube(b,'stem','gold',[A+V(.05,0,.14),A+V(.12,.01,.21),o-V(0,0,.05)],.020,OG,mw,n=7,taper=lambda t:1.3-.6*t)
    orb(b,o,.066,STARW,mw,1,seg=16)
    for k in range(8):a=pi*k/4+.39;d=V(math.sin(a)*.8,-.25,math.cos(a));spike(b,'flare',o+d*.05,o+d*(.135 if k%2 else .105),.020,STARW,mw,4,glow=1)
    for R,t1,t2,wd,ang,pr,pc_ in((.150,.45,.2,.0115,.6,.036,'#ff8fdc'),(.205,-.75,.35,.0125,2.5,.050,'#62d2ff'),(.262,.55,-.5,.0135,5.6,.046,'#ffb45e')):
        n=nrm(V(math.sin(t1)*.75,math.sin(t2)*.9,1));a_=nrm(np.cross(n,V(0,1,0)));e_=np.cross(n,a_);C=lambda t:o+(a_*math.cos(t)+e_*math.sin(t))*R
        tube(b,'orbit','gold',[C(ang+.35+t) for t in np.linspace(0,2*pi-.7,30)],wd,OG,mw,n=6,taper=lambda u:.45+.75*math.sin(pi*u)**.4);orb(b,C(ang),pr,hexc(pc_,1.15),mw,.35,n if R>.25 else V(.4,-.3,1) if R<.16 else None)
    for t in(-.75,0,.75):p=A+V(.03,0,.02)+nrm(V(.95,-math.sin(t)*.9,.22))*V(.186,.178,.186);facet(b,p,nrm(V(1,-math.sin(t),.1)),V(0,0,1),.022,hexc('#7fd8ff',1.4),mw);PIECES[-2].glow=1
    mirror(i)
    # no face: a hood of stars with two bright eyes, and the moon standing behind it
    hc,ht=hood(b,INK*1.1,OG,trimm='gold',size=(.156,.174,.190));PIECES[-2].mat='cloth'
    sk=b.p[:13380][b.w[:13380,2]>.9];yf=sk[:,1].min();P=np.array([[hc+V(.122*math.sin(u*1.25)*(1-.8*max(0,v-.5)**1.3),0,.118-.285*v*(1-.2*u*u*v))+V(0,yf-hc[1]-.010-.030*math.cos(u*1.25)+.050*abs(u)**2+.02*v,0) for u in np.linspace(-1,1,11)] for v in np.linspace(0,1,12)]);sheet(b,'void',P,FROST,H,'void',mat='gem',face=V(0,-1,0),th=.004)
    band=[hc+V(math.sin(a)*.158,-math.cos(a)*.178-.010,.074+.016*math.cos(a)) for a in np.linspace(0,2*pi,28,endpoint=False)];tube(b,'circlet','gold',band,.017,OG,H,True,8)
    for a,l in((0,.20),(.55,.13),(-.55,.13),(1.1,.10),(-1.1,.10)):d=V(math.sin(a),-math.cos(a),0);p=hc+V(d[0]*.160,d[1]*.182-.010,.090);blade(b,'point','gold',[p+V(0,0,l*t)+d*.035*t for t in np.linspace(0,1,5)],.026,OG,H,d,.4,1.3)
    p=hc+V(0,-.202,.092);orb(b,p,.026,STARW,H,1,seg=10)
    c=V(0,.235,sh+.42);crescent(b,c,.40,T1,V(0,0,1),V(0,1,0),MOONS,.62,fat=.30)
    crescent(b,c+V(0,0,-.012),.475,T1,V(0,0,1),V(0,1,0),OG,0,open_=.74,fat=.055,name='moonrim')
    for q in(-1,1):tube(b,'bracket','gold',[V(q*.09,.14,sh-.02),V(q*.12,.20,sh+.02),c+V(q*.12,0,-.34)],.018,OG,T1,n=6)
    for a,l,r in((-.62,.10,.030),(-.30,.19,.036),(0,.12,.052),(.30,.19,.036),(.62,.10,.030)):
        p0=c+V(math.sin(a)*.36,.0,.37*math.cos(a)*0+.16-.10*abs(a));
        for k in range(8):t=pi*k/4;d=V(math.sin(t),0,math.cos(t));spike(b,'hung',p0+d*.2*r,p0+d*r*(2.1 if k%4==0 else 1.5 if k%2==0 else .8),r*.42,STARW,T1,4,glow=1)
    capes(b,INK,hexc('#6a2f86'),clasps=False,art='astral')
    for q in PIECES:
        if q.mat=='gold' and q.name in('capehem',):q.col=q.col*0+OG
    settle()
def feather(b,p,d,l,wd,n,w,k0=0,cols=('#fbf6ea','#fff0c0','#f0ae3c')):
    a,m,z=[hexc(c) for c in cols];u=np.linspace(0,1,8);side=nrm(np.cross(d,n));P=[p+d*l*t+n*l*.10*math.sin(t*2.6)-V(0,0,1)*l*.10*t*t for t in u];cs=np.array([a*(1-sm(.35,.8,t))+m*sm(.35,.8,t)*(1-sm(.75,1,t))+z*sm(.75,1,t) for t in u])
    q=blade(b,'feather','cloth',P,wd,cs,w,n,.20,2.4);r=np.linalg.norm(q.p-p,axis=1)/l;q.glow=np.clip(r-.45,0,1)**1.4*.8;return q
def firstlight(b):
    T1={'torso':1};H={'head':1};WH=hexc('#f4eee2');GO=hexc('#ecb44a');SKY=hexc('#6fb7ff',1.2);SUN=hexc('#ffe690',1.5)
    plate(b,STEEL=WH,RED=hexc('#f2ead8'),CL=hexc('#cfa24a'),DARK=hexc('#6d5638'),shoulders=False,cape=False);s=torso(b);hip=b.j['legL'][2];sh=b.j['armL'][2];f=lambda z,a,o=.05:s.c(z)+s.dir(a)*(blurr(s,z,a)+o)
    PIECES[:]=[q for q in PIECES if q.name.rstrip('~') not in('chevron','chevron2','rivet','sun','sunc','filigree','tabard','tabrim','tab')]
    q=PIECES[0];h=q.w[:,[BONES.index('handL'),BONES.index('handR')]].sum(1)>.4;q.col[h]=hexc('#8a6a34')
    for q in PIECES:
        if q.name=='gem':q.glow=1;q.col=q.col*0+SKY
    # a small sun held between two golden hands
    c=f(hip+.345,0,.050);q=blob(b,'heart','gem',c,(.082,.060,.082),SUN,T1,18,12);q.glow=1
    for k in range(16):
        a=pi*k/8;d=V(math.sin(a),0,math.cos(a));L_=.175 if k%4==0 else .14 if k%2==0 else .115;blade(b,'sunray','gold',[c+d*(.070+(L_-.07)*t)+V(0,.012-.012*t,0) for t in np.linspace(0,1,5)],.022,GO,T1,V(0,-1,0),.35,1.3)
    i=len(PIECES);tube(b,'palm','gold',[c+V(.19,.05,-.16),c+V(.13,.0,-.125),c+V(.075,-.035,-.085)],.038,GO,T1,n=9,taper=lambda t:.75+.5*math.sin(t*pi*.8),flat=.6,up=V(0,-1,.4))
    for k,(a,l) in enumerate(((.35,.115),(.72,.13),(1.08,.13),(1.45,.115))):
        o=c+V(.072+.028*k,-.035+.010*k,-.075+.020*k);d=V(math.cos(a+.9),0,math.sin(a+.9));tube(b,'finger','gold',[o+d*l*t*.9+V(0,-.030*math.sin(t*2.6),0) for t in np.linspace(0,1,6)],.0155,GO*1.05,T1,n=7,taper=lambda t:1.12-.45*t)
    tube(b,'thumb','gold',[c+V(.06,-.045,-.095)+V(-.055*t,-.026*math.sin(t*2.5),.050*t) for t in np.linspace(0,1,6)],.017,GO*1.05,T1,n=7,taper=lambda t:1.1-.4*t);mirror(i)
    tabard(b,s,hip,f,WH,'suntab',GO,'gold',.090)
    # three stacked wings a side
    i=len(PIECES);A=b.j['armL'];mw={'armL':.36,'torso':.64}
    for k in range(3):dome(b,'pauldron','metal',A+V(.030+.034*k,0,.030-.052*k),V(.80,-.04,.62-.12*k),V(0,-1,0),(.182-.014*k,.172-.012*k,.140),WH*(1.08-.06*k),mw,1.45,30,9,lambda q,t:1+.09*max(0,math.cos(t*4))**4*sm(.7,1.4,q),GO,.011)
    facet(b,A+V(.03,0,.03)+nrm(V(.62,-.60,.50))*V(.186,.178,.186),nrm(V(.6,-.6,.5)),V(0,0,1),.034,SKY,mw);PIECES[-2].glow=1
    for r,(el,L,wd,n_,y) in enumerate(((1.12,.88,.062,8,.10),(.50,.74,.058,7,.13),(-.10,.56,.052,6,.15))):
        root=A+V(.0,y,.10-.075*r);ax=nrm(V(math.cos(el),.34,math.sin(el)));B=[root+ax*L*.50*t+V(.05*math.sin(t*pi),0,.06*math.sin(t*pi)) for t in np.linspace(0,1,9)]
        tube(b,'wingarm','gold',B,.034-.004*r,GO,mw,n=8,taper=lambda t:1.25-.85*t)
        for k in range(n_):
            t=k/(n_-1);p=B[0]*(1-t)+B[-1]*t+V(.05*math.sin(t*pi),0,.06*math.sin(t*pi));a=el-1.15*(1-t)**1.0+.12;d=nrm(V(math.cos(a),.30,math.sin(a)));feather(b,p,d,L*(.40+.32*t),wd*(.85+.25*t),V(-.25,-1,.0),mw)
            if k<n_-1:feather(b,p+V(0,-.022,.01),nrm(V(math.cos(a+.1),.28,math.sin(a+.1))),L*(.19+.14*t),wd*.8,V(-.25,-1,0),mw,cols=('#f4d38a','#fbf6ea','#fff6dc'))
    e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL']);out=nrm(V(1,.45,.35))
    for k in range(3):feather(b,e.c(Le*(.28+.22*k))+out*.040,nrm(out*.55-nrm(e.c(1)-e.c(0))*.9),.24-.03*k,.034,V(0,-1,.2),{'elbowL':1})
    s2,L2=limb(b,'shinL','ankleL',['shinL','legL','ankleL'])
    for k in range(3):o=s2.c(L2*(.72-.14*k))+V(.062,.02,0);feather(b,o,nrm(V(.55,.45,.75)),.20-.02*k,.030,V(.6,-.8,0),{'shinL':1})
    mirror(i)
    # a smooth white mask with the sunrise standing behind it
    hc,ht=hood(b,hexc('#fff6e2'),GO,.80,(.150,.168,.182),mat='cloth',trimm='gold');sk=b.p[:13380][b.w[:13380,2]>.9];yf=sk[:,1].min()
    P=np.array([[hc+V(.112*math.sin(u*1.3)*(1-1.05*max(0,v-.42)**1.35),yf-hc[1]-.018-.045*math.cos(u*1.3)*(1-.4*abs(v-.5))-.020*math.exp(-(u/.16)**2)*sm(.25,.62,v)*(1-sm(.62,.70,v)),.130-.295*v*(1-.20*u*u*v)) for u in np.linspace(-1,1,25)] for v in np.linspace(0,1,21)]);sheet(b,'mask',P,hexc('#fffaf0')*1.12,H,None,mat='cloth',face=V(0,-1,0),th=.006)
    F=lambda x,z:V(x,min(P[:,:,1][np.unravel_index(np.argmin((P[:,:,0]-x)**2+(P[:,:,2]-hc[2]-z)**2),P.shape[:2])],0)-.007,hc[2]+z)
    for q_ in(-1,1):
        z=tube(b,'gaze','gem',[F(q_*(.022+.055*t),.018+.020*t+.004*math.sin(t*pi)) for t in np.linspace(0,1,8)],.0095,SUN,H,n=6,taper=lambda t:.35+math.sin(pi*min(1,.12+t*.82)));z.glow=1
        tube(b,'maskline','gold',[F(q_*(.030+.050*math.sin(t*1.4)),.075-.035*t+.03*t*t) for t in np.linspace(0,1,6)],.0055,GO,H,n=5);z=tube(b,'tear','gem',[F(q_*(.050+.004*t),-.012-.085*t) for t in np.linspace(0,1,5)],.0060,SUN,H,n=5,taper=lambda t:1.2-1.0*t);z.glow=.8
    p=F(0,.092);facet(b,p,V(0,-1,.1),V(0,0,1),.024,SKY,H);PIECES[-2].glow=1
    for a,l in((0,.17),(.5,.13),(-.5,.13),(1.0,.11),(-1.0,.11)):d=V(math.sin(a),-math.cos(a),0);o=hc+V(d[0]*.150,d[1]*.176-.004,.108);blade(b,'point','gold',[o+V(0,0,l*t)+d*(.02*t-.05*t*t) for t in np.linspace(0,1,5)],.030,GO,H,d,.4,1.3)
    c=V(0,.215,sh+.36);R=.235
    q=round_(b,'disc',c,R,T1,None,V(0,1,0),col=SUN,bow=.02);q.glow=.85;q=round_(b,'disc',c+V(0,-.010,0),R,T1,None,V(0,-1,0),col=SUN,bow=.02);q.glow=.85
    tube(b,'discrim','gold',[c+V(math.sin(a)*R*1.04,0,math.cos(a)*R*1.04) for a in np.linspace(0,2*pi,36,endpoint=False)],.022,GO,T1,True,8);tube(b,'discin','gold',[c+V(math.sin(a)*R*.62,.022,math.cos(a)*R*.62) for a in np.linspace(0,2*pi,30,endpoint=False)],.011,GO,T1,True,6)
    for k in range(20):
        a=2*pi*k/20
        if abs(a-pi)<.75:continue
        d=V(math.sin(a),0,math.cos(a));L_=.40 if k%5==0 else .30 if k%2==0 else .20;q=blade(b,'beam','gold',[c+d*(R*1.03+L_*t) for t in np.linspace(0,1,6)],.044 if k%2==0 else .030,np.array([GO*(1-t)+hexc('#fff0b8')*t for t in np.linspace(0,1,6)]),T1,V(0,1,0),.35,1.3);q.glow=np.clip(np.linalg.norm(q.p-c,axis=1)/(R+L_)-.55,0,1)*1.4
    for q in(-1,1):tube(b,'bracket','gold',[V(q*.08,.14,sh-.02),V(q*.10,.19,sh+.04),c+V(q*.10,0,-R*.9)],.018,GO,T1,n=6)
    # six ribbons of light for a cloak
    capew=lambda v0:(lambda q:(lambda vv:np.concatenate([np.eye(len(BONES))[1][None]*(1-x)+np.eye(len(BONES))[15][None]*x for x in vv]))(sm(0,.24,(sh+.05-q[:,2])/1.12)))
    for k in range(6):
        u0=(k-2.5)/2.5;L=1.13-.12*abs(u0)-(.10 if k%2 else 0);n=21;P=[]
        for v in np.linspace(0,1,n):
            x0=u0*(.150+.300*v**.9)+.030*math.sin(v*5.5+k*1.7)*v;hw=(.040+.030*math.sin(min(1,v*1.5)*pi/2))*(1-sm(.86,1.02,v)*.96);y=.165+.045*sm(0,.12,v)+.20*v**1.3+.045*math.sin(v*5+k*2.1)*v-.10*u0*u0*(1-.5*v)+(.018 if k%2 else 0)
            P.append([V(x0+hw*q,y+.012*(1-q*q)+.020*q*math.sin(v*4+k),sh+.045-L*v) for q in np.linspace(-1,1,6)])
        P=np.array(P);sheet(b,'ribbon',P,WH,capew(0),'dawn',face=V(0,1,0),th=.007,back=.9);tube(b,'ribrim','gold',np.concatenate([P[:,0],P[::-1][:,-1]]),.0065,GO,capew(0),n=5)
    for q in PIECES:
        if q.mat=='gold' and q.name.rstrip('~') in('rim','plate','band'):q.col=q.col*1.05
    settle()
