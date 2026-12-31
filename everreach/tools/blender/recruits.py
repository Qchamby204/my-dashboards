# What each trade wears on its first day. Plain cloth, iron and hide, but nobody could mistake one for another.
# python make.py recruit_warrior 21000 v ... SHE=1 for a woman.
from cuts import *
import gear,leather as lea,base as bs
from gear import _skirt,LEA,LEAD,LIN,TROU,IRON,RED,GOLD
BRZ=hexc('#c98a3e');IRN=hexc('#8f9aad');T1={'torso':1};HP={'hips':1};B_={'hips':.6,'torso':.4}
def frame_(b):
    s=torso(b);hip=b.j['legL'][2];sh=b.j['armL'][2];return s,hip,sh,lambda z,a,o=.05:s.c(z)+s.dir(a)*(blurr(s,z,a)+o)
def dye(parts,col,mat=None,ref=None):
    """Repaint named pieces and keep their shading."""
    for q in PIECES:
        if q.name.rstrip('~') in parts:
            q.col=(q.mirror.col if q.mirror else np.clip(q.col/((ref if ref is not None else q.col.max(0))+1e-6),0,1.3)*col)
            if mat:q.mat=mat
def drop(*names):PIECES[:]=[q for q in PIECES if q.name.rstrip('~') not in names]
def common(b,shirt,hem,hide_,dark_,trouser,boot,metal=BRZ,mm='gold'):
    """The laced shirt, jerkin and boots, in this trade's own colours."""
    gear.starter(b)
    for q in PIECES:
        n=q.name.rstrip('~')
        if q.mirror:continue
        if n in('shirt','yoke','sleeve','sleeveroll','sleeveroll2','lace'):
            h=np.abs(q.col-RED).sum(1)<.05 if n=='shirt' else np.zeros(len(q.p),bool);q.col=q.col/(LIN+1e-6)*shirt;q.col[h]=hem
        if n=='shirt_rim':q.col=np.tile(hem*.8,(len(q.p),1))
        if n in('jerkin','jstrap','bracer','pouch','baldrick','flap'):q.col=q.col/(LEA+1e-6)*hide_
        if n in('jerkin_rim','belt','tail','bracer_rim','bstrap'):q.col=q.col/(LEAD+1e-6)*dark_
        if n in('buckle','pin','stud','eyelet'):q.mat=mm;q.col=np.tile(metal,(len(q.p),1))
        if n in('thigh','calf'):q.col=q.col/(TROU+1e-6)*trouser
        if n in('foot','boot','cuff'):q.col=q.col*boot
    for q in PIECES:
        if q.mirror:q.col=q.mirror.col;q.mat=q.mirror.mat
    return frame_(b)
def cap_(b,sd,sizes,col,rim,mat='metal',rimm='gold',lift=0.,flare=.0,part='pauldron',trim_=False,out=0.):
    """Stacked shoulder plates on one side: L or R."""
    A=b.j['arm'+sd];x=1 if sd=='L' else -1;mw={'arm'+sd:.6,'torso':.4};n=len(sizes);D=[]
    for k in reversed(range(n)):
        g=sizes[k];D.append(dome(b,part,mat,A+V(x*(.016+out+.034*k),0,.030+lift-.058*k),nrm(V(x*(.76+.06*k),-.05,.66-.18*k)),V(0,-1,0),(.165*g,.155*g,.122*g),col*(1.18-.12*k),mw if k<2 else {'arm'+sd:.85,'torso':.15},1.36,34,10,(lambda q,t:1+flare*max(0,-x*math.sin(t))**3*sm(.7,1.3,q)) if flare else None,rim,.010))
        if trim_ and k:
            # the lower plates stop short of the neck, so only the top one shows an edge there
            for q in(D[-1],PIECES[-1]):
                near_=x*(q.p[:,0]-A[0])<.015;keep=[i_ for i_,f_ in enumerate(q.f) if not any(near_[v_] for v_ in f_)];n_=len(q.luv)
                q.luv=[q.luv[i_] for i_ in keep if i_<n_];q.dens=[q.dens[i_] for i_ in keep];q.f=[q.f[i_] for i_ in keep]
    return A,mw,D
def ruff(b,rows,n,l,col,seed=3,front=.93,tone=.22,wd=.034):
    sh=b.j['armL'][2];rng=np.random.default_rng(seed)
    for r in range(rows):
        for k in range(n-3*r):
            a=2*pi*(k+.5*(r%2))/(n-3*r)+rng.uniform(-.05,.05);d=V(math.sin(a),-math.cos(a),0)
            if math.cos(a)>front:continue
            o=.225-.040*r;p=V(0,.03,sh+.045+.042*r)+d*V(o*1.02,o*.72,0);L_=l*rng.uniform(.8,1.2);blade(b,'strand','fur',[p+d*(.055*math.sin(u*2.2))+V(0,0,.02*math.sin(u*3)-L_*u**1.3) for u in np.linspace(0,1,6)],wd,col*(.70+tone*r)*rng.uniform(.8,1.15),T1,d+V(0,0,.4),.5,1.5)
def panel(b,f,hip,wd,ln,col,trim,trimm='cloth',back=True,mark=None):
    """A long cloth panel in front, another behind."""
    lg=lambda q:_skirt(b,q)
    for sg in((-1,1) if back else (-1,)):
        y0=f(hip+.03,0 if sg<0 else pi,.070)[1];P=np.array([[V(u*(wd+.025*v),(min(y0,-(.225+.12*v**1.1)) if sg<0 else max(y0,.20+.12*v**1.1))+sg*(.012*math.cos(u*1.5)+.012*math.sin(v*5+u*2)),hip+.04-ln*v-(.045*(1-abs(u)) if v==1 else 0)) for u in np.linspace(-1,1,9)] for v in np.linspace(0,1,13)])
        C=np.array([[col*(1.12-.35*v)]*9 for v in np.linspace(0,1,13)]);lea.sheet('tab','cloth',P,C,lg,b,V(0,sg,0));tube(b,'tabrim',trimm,np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]),.009,trim,lg,n=6)
        if sg<0:F=P
    return F,lg
def sunmark(b,c,R,w,col=BRZ,n=8,fw=V(0,-1,0)):
    x=nrm(np.cross(V(0,0,1),fw));z=V(0,0,1)
    for k in range(n):
        a=k*2*pi/n;d=x*math.sin(a)+z*math.cos(a);l=R*(1 if k%2==0 else .68);tube(b,'ray','gold',[c+d*R*.30,c+d*l],R*.17,col,w,n=6,taper=lambda u:1-.92*u,flat=.6,up=fw)
    blob(b,'sunc','gold',c,(R*.30,R*.16,R*.30),col*1.15,w,14,7)
def clasp(b,p,col,w,r=.030,glow=1):facet(b,p,V(0,-1,.05),V(0,0,1),r,col,w);PIECES[-2].glow=glow
# --- those who wear iron ---
def arted(pc,art,u=(0,1),v=(0,1)):
    """Lay a painting over a patch: left to right round the body, bottom to top."""
    h,n=pc.grid.shape[:2];uv=np.array([(u[0]+(u[1]-u[0])*k/(n if pc.closed else n-1),v[0]+(v[1]-v[0])*i/(h-1)) for i in range(h) for k in range(n)]);pc.mat+=':'+art;pc.art=np.concatenate([uv,uv]);return pc
def recruit_warrior(b):
    CR=hexc('#b3262e');GD=hexc('#dc9f4a');ST=hexc('#5f656f');LE=hexc('#6e432a');LD=hexc('#38241c');DK=hexc('#33303f')
    # greaves, gauntlets and gorget come from the armourer; the rest is made here
    plate(b,STEEL=ST,RED=CR,CL=hexc('#6d1a22'),DARK=DK,shoulders=False,cape=False)
    PIECES[:]=[q for q in PIECES if q.name.rstrip('~') not in('chevron','chevron2','rivet','sun','sunc','tab','tabrim','tabard','tabard_hem','tail','tail_hem','cuirass','cuirass_rim','fauld','fauld_rim','gem','gemrim','tasset','tasset_rim','cuisse','cuisse_rim','lame','lame_rim','splint','splint_rim','facet','clasp','band','setting','coat','sleeve')]
    s,hip,sh,f=frame_(b);lg=lambda q:_skirt(b,q)
    # a red gambeson skirt, and a coat of mail over it, both falling in folds
    def folds(lo,a):return lambda U,Vv,T,Z:a+(1-sm(hip-.05,hip+.12,Z))*(lo+.020*np.sin(T*8+np.sin(T*2)*1.3)*sm(0,1,1-sm(hip-.26,hip+.05,Z)))+.003*np.sin(T*6+Z*18)
    patch(b,'shirt','cloth',s,lambda t:hip-.265+.03*math.cos(t*2),hip+.05,nu=72,nv=16,off=folds(.056,.018),col=lambda U,Vv,T,Z:np.where((Vv<.09)[...,None],GD,CR*(.72+.40*Vv)[...,None]),w=lg,hull=3,rim=GD,rimr=.007,rims='b')
    patch(b,'mail','mail',s,lambda t:hip-.165+.030*np.cos(t*6),sh-.02,nu=72,nv=30,off=folds(.062,.034),col=ST*.92,w=lg,hull=4,rim=LD,rimr=.008,rimm='leather',rims='b')
    i=len(PIECES);a,L=limb(b,'armL','elbowL',['armL','elbowL']);patch(b,'mailsleeve','mail',a,.02,L*.98,nu=28,nv=12,off=lambda U,Vv,T,Z:.030+.014*Vv+.004*np.sin(T*5),col=ST*.92,hull=2,cap=.115,rim=LD,rimr=.007,rimm='leather',rims='t')
    # thigh: quilted trousers under two straps and a hanging plate
    th,Lt=limb(b,'legL','shinL',['legL','shinL','hips'])
    for k in range(3):
        patch(b,'tasset','metal' if k%2==0 else 'leather',th,.03+.070*k,.120+.070*k,(-.75,1.65),20,5,off=lambda U,Vv,T,Z,k=k:.098-.008*k+.016*Vv+.012*bump(T,.45,.35),col=(ST*1.08 if k%2==0 else LE),w={'legL':.45+.12*k,'hips':.55-.12*k},rim=GD,rimr=.0075,rims='o',hull=3)
        for q in(-.55,1.45):d=th.dir(q);blob(b,'stud','gold',th.c(.078+.070*k)+d*(near(th,.078+.070*k,q)+.118-.008*k),(.012,)*3,GD*1.15,{'legL':.5,'hips':.5},8,5)
    strap(b,th,'bstrap','leather',Lt*.74,.034,off=.026,col=LD,nu=26,w={'legL':1})
    mirror(i)
    # breastplate: deep chest, hard keel, drawn-in waist, engraved all over
    def swell(U,Vv,T,Z):z=(Z-hip)/(sh-hip);return .056+.044*bump(np.abs(T),.44,.36)*bump(z,.72,.22)+.034*bump(T,0,.13)*sm(.12,.6,z)-.014*bump(z,.28,.14)+.012*sm(.92,1,z)
    top=lambda t:sh+.022-.040*bump(t,0,.5)-.085*(abs(math.sin(t))**6)
    pc=patch(b,'cuirass','metal',s,lambda t:hip+.135-.055*bump(t,0,.5),top,nu=80,nv=28,off=swell,col=ST*1.05,w=T1,rim=GD,rimr=.0145,hull=8,smooth=4);arted(pc,'warplate');pc.paint=1.5;pc.keep=1.3
    g=lambda z,t,o=.006:s.c(z)+s.dir(t)*(blurr(s,z,t)+o+float(swell(0,0,np.array(t),np.array(z)))+.004)
    # a second plate rides over the belly, and a wolf-tooth crest sits on the breast
    for k in range(2):patch(b,'fauld','metal',s,lambda t,k=k:hip+.075-.050*k-.045*bump(t,0,.45),lambda t,k=k:hip+.160-.050*k-.045*bump(t,0,.45),nu=60,nv=4,off=lambda U,Vv,T,Z,k=k:.070+.006*k+.016*(1-Vv)+.026*bump(T,0,.14),col=ST*(1.1-.1*k),w={'torso':.75-.3*k,'hips':.25+.3*k},rim=GD,rimr=.0085,rims='b',hull=6)
    c=g(hip+.395,0,.016);blob(b,'boss','gold',c,(.060,.026,.060),GD,T1,20,10);facet(b,c+V(0,-.024,0),V(0,-1,.1),V(0,0,1),.034,hexc('#ff5a3a',1.3),T1);PIECES[-2].glow=.7
    for q in(-1,1):
        for k in range(4):
            P=[g(hip+.395+(.075-.050*k)*u+.05*u*u*(1-k*.4),q*(.10+(.62-.10*k)*u),.014+.012*math.sin(u*pi)) for u in np.linspace(0,1,9)];blade(b,'wingfeather','gold',P,.030-.002*k,GD*(1.12-.08*k),T1,V(0,-1,.2),.34,1.7);PIECES[-1].keep=2.6;PIECES[-1].paint=1.5
    # belts: one straight, one slung, with a great clasp
    strap(b,s,'belt','leather',hip+.035,.070,off=.090,col=LE*.9,nu=56,hull=6,w=B_);strap(b,s,'belt','leather',hip+.005,.046,off=.104,col=LD*1.2,nu=56,hull=6,w=B_,tilt=lambda a_:.055*math.sin(a_))
    for t in np.linspace(-pi,pi,17)[1:-1]:
        if abs(t)>.35:blob(b,'stud','gold',f(hip+.035,t,.100),(.012,.012,.012),GD,B_,8,5)
    c=f(hip+.030,0,.112);tube(b,'clasp','gold',[c+V(math.sin(t)*.062,0,math.cos(t)*.062) for t in np.linspace(0,2*pi,24,endpoint=False)],.014,GD,B_,True,8);blob(b,'claspc','metal',c,(.054,.020,.054),ST*1.1,B_,20,8)
    for k in range(4):t=k*pi/2+pi/4;tube(b,'ray','gold',[c+V(0,-.016,0),c+V(math.sin(t)*.056,-.010,math.cos(t)*.056)],.013,GD*1.1,B_,n=6,taper=lambda u:1-.7*u)
    for t in(-1.25,2.1):
        p=f(hip-.02,t,.135);R=np.stack([np.cross(V(0,0,1),-s.dir(t)),-s.dir(t),V(0,0,1)],1);sq=lambda P:np.sign(P)*np.abs(P)**.62
        blob(b,'pouch','leather',p,(.062,.040,.066),LE*1.1,HP,16,10,R,sq);blob(b,'flap','leather',p+V(0,0,.028)+s.dir(t)*.008,(.067,.042,.046),LD*1.5,HP,16,10,R,sq);blob(b,'stud','gold',p+s.dir(t)*.050+V(0,0,-.004),(.014,)*3,GD,HP,8,6)
    # tabard with the mark of the guard, and a torn cloak behind
    y0=f(hip+.02,0,.118)[1];P=np.array([[V(u*(.105+.020*v),min(y0,-(.27+.13*v**1.1))-.014*math.cos(u*1.5)-.012*math.sin(v*5+u*2),hip-.005-.55*v-(.055*(1-abs(u)) if v==1 else 0)) for u in np.linspace(-1,1,11)] for v in np.linspace(0,1,15)])
    from heavens import sheet as hs;hs(b,'tab',P,CR,lg,'wartab',face=V(0,-1,0));tube(b,'tabrim','gold',np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]),.0095,GD,lg,n=6)
    n0=len(PIECES);capes(b,CR,hexc('#3a141c'),clasps=False,art='warcape');z0=sh+.055
    for q in PIECES[n0:]:q.p[:,2]=z0-(z0-q.p[:,2])*.90
    # fur over the shoulders, thick at the back
    n1=len(PIECES);ruff(b,3,34,.19,hexc('#7d6250'),4,.70,.17,.036)
    for q in PIECES[n1:]:q.p[:,2]-=.045
    # a lower gorget leaves the neck in sight
    G_=[q for q in PIECES if q.name.rstrip('~') in('gorget','gorget_rim')];tz=max(q.p[:,2].max() for q in G_)
    PIECES[:]=[q for q in PIECES if not(q in G_ and q.p[:,2].max()>tz-.012)]
    for q in G_:q.p[:,2]-=.022
    # one great shoulder of three plates with a raised wing, one plain
    A,mw,D=cap_(b,'L',(1.17,1.08,.97,.84),ST,GD,flare=.12,lift=-.030,trim_=True,out=.022)
    for j in range(5):t=(j-2)*.50;d=nrm(V(.70,math.sin(t)*.9,.62));blob(b,'stud','gold',A+V(.038,0,.004)+d*.176*V(1.0,.98,.86),(.013,)*3,GD*1.15,mw,8,5)
    for y,l in((-.10,.17),(-.035,.24),(.035,.24),(.10,.17)):P=[A+V(.105,y,.085),A+V(.15,y*1.3,.085+l*.5),A+V(.155,y*1.5,.085+l)];tube(b,'horn','metal',P,.030,np.array([ST*.6,ST*1.05,ST*1.5]),mw,n=8,taper=lambda u:1.1-1.02*u)
    A,mw,D=cap_(b,'R',(1.04,.95,.84),ST*.95,GD,flare=.12,lift=-.030,trim_=True,out=.018);blob(b,'boss','gold',A+V(-.115,-.045,.070),(.030,.030,.030),GD,mw,12,8);settle()
def recruit_paladin(b):
    BL=hexc('#2f58b8');WH=hexc('#e9e4d6');s,hip,sh,f=common(b,WH,BL,BL,hexc('#7a4c2a'),hexc('#77808f'),1.0,BRZ);drop('baldrick','lace','eyelet','jstrap','sleeveroll','sleeveroll2')
    dye(('jerkin',),BL,'cloth');dye(('bracer',),IRN*1.1,'metal');dye(('jerkin_rim','bracer_rim'),BRZ,'gold')
    F,lg=panel(b,f,hip,.105,.62,BL,BRZ,'gold');c=F[6,4]+V(0,-.012,0);sunmark(b,c,.062,lg)
    sunmark(b,f(hip+.33,0,.050),.092,T1,BRZ*1.05,12)
    for q in(-1,1):A,mw,D=cap_(b,'L' if q>0 else 'R',(1.04,.90),IRN*1.15,BRZ,flare=.18);clasp(b,A+V(q*.10,-.055,.105),hexc('#ffd86a',1.3),mw,.026,.8)
    nb=b.bvh(['head','torso']);nc=b.j['head'];nk=Sec(nb,lambda z:V(0,nc[1]+.012-.10*(z-nc[2]),z),V(0,-1,0),V(1,0,0))
    for k in range(2):z=nc[2]-.105+.036*k;patch(b,'gorget','metal',nk,lambda t,z=z:z-.030-.018*math.cos(t),lambda t,z=z:z+.028-.018*math.cos(t),nu=36,nv=4,off=lambda U,Vv,T,Z,k=k:.050-.014*k+.012*(1-Vv),col=IRN*(1.1+.08*k),w={'torso':.9,'head':.1},rim=BRZ,rimr=.006,rims='t',hull=5,smooth=6,cap=.16)
    i=len(PIECES);kn=b.j['shinL'];a2,L2=limb(b,'shinL','ankleL',['shinL','legL','ankleL']);patch(b,'greave','metal',a2,L2*.12,L2*.88,(-1.7,1.7),24,14,off=lambda U,Vv,T,Z:.046+.018*bump(T,0,.3),col=IRN*1.1,w={'shinL':1},rim=BRZ,rimr=.007,rims='o',hull=3)
    dome(b,'knee','metal',kn+V(0,-.036,.01),V(.12,-1,.12),V(0,0,1),(.092,.080,.080),IRN*1.2,{'shinL':.55,'legL':.45},1.6,20,8,None,BRZ,.008);mirror(i);settle()
def recruit_shaman(b):
    TQ=hexc('#2f8f9c');HD=hexc('#8a5a34');BO=hexc('#e6d8b8');s,hip,sh,f=common(b,TQ,hexc('#d8743a'),HD,hexc('#40291d'),hexc('#4a3c44'),1.0,BO,'leather');drop('baldrick','lace','eyelet','jstrap')
    ruff(b,3,28,.20,hexc('#a9a3a4'),7,.86,.20,.040)
    # one shoulder is a beast's fur with its fangs, the other carved bone
    A,mw,D=cap_(b,'L',(1.16,1.04),HD,BO,'leather','leather');rng=np.random.default_rng(2)
    for r in range(3):
        for k in range(11):
            a=(k-5)*.34;d=nrm(V(.75-.10*r,math.sin(a)*.95,.62-.35*r));p=A+V(.02+.02*r,0,.035-.03*r)+d*.135;blade(b,'strand','fur',[p+d*.03*math.sin(u*2)+V(.05*u,.03*u*math.sin(a),-.13*u**1.4) for u in np.linspace(0,1,6)],.036,hexc('#b9b2b0')*(.95-.17*r)*rng.uniform(.8,1.15),mw,d,.5,1.5)
    for y in(-.10,-.035,.035,.10):spike(b,'tusk',A+V(.10,y,.10),A+V(.21,y*1.6,.21-abs(y)*.5),.024,BO,mw,7,'leather')
    AR,mr,D=cap_(b,'R',(.96,.84),hexc('#5a3826'),BO,'leather','leather')
    # beads and fangs across the chest, a carved stone in the middle
    for z0,dp in((sh-.10,.10),(sh-.16,.13)):
        P=[f(z0-dp*math.cos(t*1.35)**2,t,.062) for t in np.linspace(-1.05,1.05,17)];tube(b,'cord','leather',P,.006,hexc('#40291d'),T1,n=5)
        for k,p in enumerate(P[1:-1]):
            if k%2:spike(b,'fang',p,p+V(0,-.020,-.075),.013,BO,T1,6,'leather')
            else:blob(b,'bead','gem',p,(.015,)*3,(TQ*1.5,hexc('#e0703a'))[k//2%2],T1,8,6)
    clasp(b,f(sh-.31,0,.072),hexc('#6ff0ff',1.35),T1,.038)
    F,lg=panel(b,f,hip,.10,.50,hexc('#d8743a'),BO,'leather')
    for k in range(3):
        z=F[4+3*k,4]+V(0,-.012,0);tube(b,'rune','cloth',[z+V(-.05,0,.03),z,z+V(.05,0,.03)],.009,TQ*1.5,lg,n=5)
    i=len(PIECES);a2,L2=limb(b,'shinL','ankleL',['shinL','legL','ankleL'])
    for k in range(14):
        d=a2.dir(2*pi*k/14);p=a2.c(L2*.06)+d*(near(a2,L2*.1,2*pi*k/14)+.055);blade(b,'strand','fur',[p+d*.04*u+V(0,0,-.13*u) for u in np.linspace(0,1,5)],.036,hexc('#a9a3a4')*(.75+.3*(k%2)),{'shinL':1},d,.5,1.5)
    mirror(i);settle()
# --- those who wear hide ---
def recruit_hunter(b):
    scout(b,True,dict(HIDE=hexc('#8a5a32'),HIDED=hexc('#43301f'),WRAP=hexc('#5c9a3e'),WRAPD=hexc('#35683a'),GILT=hexc('#c08a48'),PALE=hexc('#c9b391')),shoulders=False,cloak=False,scales=False);drop('sashrim','tailseam')
    cap_(b,'L',(1.02,.90,.80),hexc('#8a5a32'),hexc('#d9a04a'),'leather');A=b.j['armR']
def recruit_rogue(b):
    scout(b,False,dict(HIDE=hexc('#5a5064'),HIDED=hexc('#2c2634'),WRAP=hexc('#8d2340'),WRAPD=hexc('#4a1830'),GILT=hexc('#b9bccb'),PALE=hexc('#aeb0ba')),shoulders=False,cloak=False,scales=False);drop('tailseam')
def recruit_druid(b):
    MO=hexc('#5f8f3a');BK=hexc('#7a5636');LF=hexc('#6fae3c');s,hip,sh,f=common(b,hexc('#cdbb8a'),MO,BK,hexc('#3f2c1e'),hexc('#5a4a34'),1.0,hexc('#c98a3e'));drop('baldrick','jstrap','sleeveroll','sleeveroll2')
    rng=np.random.default_rng(5)
    # a mantle of living leaves, three deep
    for r,(z,o,l,n) in enumerate(((sh+.045,.215,.20,15),(sh+.095,.170,.17,13),(sh+.135,.130,.13,11))):
        for k in range(n):
            a=2*pi*(k+.5*(r%2))/n
            if math.cos(a)>.93:continue
            d=V(math.sin(a),-math.cos(a),0);p=V(0,.035,z)+d*V(o*1.05,o*.78,0);leaf(b,p,nrm(d*.62+V(0,0,-.8)),nrm(d+V(0,0,.5)),l*rng.uniform(.9,1.15),.060,LF*(.72+.22*r)*rng.uniform(.85,1.15),T1,hexc('#c9dc7a'))
    i=len(PIECES);A,mw,D=cap_(b,'L',(1.0,.86),BK,hexc('#4a3322'),'leather','leather')
    antler(b,[A+V(.03,.02,.12),A+V(.10,.03,.22),A+V(.20,.02,.31),A+V(.25,-.03,.42)],.024,mw,((.35,V(.16,-.05,.05),.13),(.65,V(-.02,-.03,.14),.12))) if False else None
    for (P,r) in(([A+V(.03,0,.11),A+V(.09,.01,.19),A+V(.18,0,.25),A+V(.24,-.02,.35)],.022),([A+V(.10,.01,.20),A+V(.09,-.01,.27),A+V(.11,-.03,.34)],.015),([A+V(.17,0,.245),A+V(.25,-.01,.255),A+V(.31,-.03,.30)],.014)):tube(b,'antler','wood',P,r,hexc('#cfb184'),mw,n=8,taper=lambda u:1.15-.95*u)
    for k in range(4):a=(k-1.5)*.55;d=nrm(V(.8,math.sin(a),.5));leaf(b,A+V(.03,0,.03)+d*.13,nrm(d+V(0,0,-.9)),d,.15,.055,LF*(.8+.12*k),mw,hexc('#c9dc7a'))
    mirror(i)
    clasp(b,f(sh-.12,0,.066),hexc('#9dff6a',1.35),T1,.040)
    F,lg=panel(b,f,hip,.095,.58,MO,hexc('#c9a860'))
    for k in range(5):
        for q in(-1,1):c=F[3+2*k,4]+V(0,-.010,0);leaf(b,c,nrm(V(q*.8,-.05,-.45)),V(0,-1,0),.062,.020,hexc('#d6e08a'),lg,None)
    # a ring of leaves hangs from the belt
    for k in range(18):
        a=2*pi*(k+.5)/18
        if abs(math.cos(a))>.95:continue
        p=f(hip+.03,a,.075);d=s.dir(a);leaf(b,p,nrm(d*.30+V(0,0,-1)),d,.21*rng.uniform(.85,1.1),.056,LF*(.62 if k%2 else .85),lambda q:_skirt(b,q),hexc('#a9c860'))
    settle()
# --- those who wear robes ---
def recruit_robe(b,C,inner,T_,edge,mat='gold',bell=.15,low=.12,mc=.72):
    s,hip,sh=robe(b,C,inner,T_,trimm=mat,edge=edge,bell=bell);f=lambda z,a,o=.05:s.c(z)+s.dir(a)*(blurr(s,z,a)+o);bs.mantle(b,s,hip,sh,C*mc,T_,trimm=mat,drop=low);drop('robeband');return s,hip,sh,f
def sash(b,s,hip,f,col,T_,mat='gold'):
    strap(b,s,'sash','cloth',hip+.060,.085,off=.046,col=col,nu=48,hull=5,w=B_)
    for z in(.018,.102):tube(b,'sashrim',mat,[f(hip+z,a,.053) for a in np.linspace(-pi,pi,40,endpoint=False)],.007,T_,B_,True)
def recruit_mage(b):
    C=hexc('#2f56c4');T_=hexc('#e2b04c');s,hip,sh,f=recruit_robe(b,C,hexc('#22284e'),T_,hexc('#7fa8ff'),low=.17);bs.dropped_hood(b,sh,C*.85,hexc('#7fa8ff'));sash(b,s,hip,f,hexc('#7a2f8a'),T_)
    F,lg=panel(b,f,hip,.090,.66,C*1.15,T_,'gold',False)
    for k,(r,x) in enumerate(((.040,0),(.026,.03),(.030,-.025),(.020,.035))):sunmark(b,F[3+2*k+(k>1),4]+V(x,-.012,0),r,lg,hexc('#fff0b8'),4 if k else 8)
    clasp(b,f(hip+.36,0,.066),hexc('#7fe0ff',1.4),T1,.042);sunmark(b,f(hip+.36,0,.056),.085,T1,T_,8)
    bs.book(b,f,hip,1.05,hexc('#8d2f3a'));bs.satchel(b,f,hip,-1.0,hexc('#7a4a2c'))
    for q in(-1,1):
        A,mw,D=cap_(b,'L' if q>0 else 'R',(.98,),C*.9,T_,'cloth');sunmark(b,A+V(q*.112,-.050,.105),.055,mw,T_,8,nrm(V(q*.6,-.45,.55)))
        spike(b,'shard',A+V(q*.05,0,.12),A+V(q*.10,0,.27),.026,hexc('#8fe6ff'),mw,6,'gem',.7)
    settle()
def recruit_warlock(b):
    C=hexc('#4a2a66');G=hexc('#86ff4a',1.35);T_=hexc('#8d86a0');s,hip,sh,f=recruit_robe(b,C,hexc('#1d1428'),T_,hexc('#6fae3c'),'metal',low=.15);sash(b,s,hip,f,hexc('#2a1a38'),T_,'metal')
    F,lg=panel(b,f,hip,.090,.66,hexc('#241830'),T_,'metal',False)
    for k in range(4):
        c=F[3+2*k,4]+V(0,-.012,0);r=.030-.003*k;tube(b,'rune','gem',[c+V(0,0,r*1.3),c+V(r,0,0),c+V(0,0,-r*1.3),c+V(-r,0,0)],.0065,G,lg,True,5);PIECES[-1].glow=1
    nc=b.j['head'];n=17;P=np.array([[V(math.sin(a)*(.120+.065*v),nc[1]+.03-math.cos(a)*(.120+.065*v),sh+.095+v*(.05+.15*max(0,-math.cos(a))**.7+.05*abs(math.sin(a)))) for a in np.linspace(.85,2*pi-.85,n)] for v in np.linspace(0,1,6)]);grid('collar','cloth',P,C*1.1,T1,b,.012);tube(b,'collarhem','metal',np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]),.009,T_,T1,n=6)
    for q in(-1,1):
        A,mw,D=cap_(b,'L' if q>0 else 'R',(1.02,.86),hexc('#3a3046'),T_,'metal','metal')
        for y,l in((-.075,.15),(0,.24),(.075,.15)):
            p=A+V(q*.060,y,.105);tube(b,'horn','leather',[p,p+V(q*.05,y*.3,l*.45),p+V(q*.055,y*.5,l*.8),p+V(q*.02,y*.6,l*1.1)],.024,np.array([hexc('#2a2230'),hexc('#4a3c50'),hexc('#8a7a80'),hexc('#d8c8b0')]),mw,n=8,taper=lambda u:1.1-1.0*u)
        clasp(b,A+V(q*.080,-.105,.075),G,mw,.026)
    # a small skull and a vial of green fire at the belt
    p=f(hip+.0,.95,.095);w_=HP;blob(b,'skull','leather',p,(.050,.050,.050),hexc('#e6dcc0'),w_,16,10);blob(b,'jaw','leather',p+V(.012,-.018,-.045),(.032,.034,.028),hexc('#d2c4a2'),w_,12,7)
    d=s.dir(.95);x=np.cross(V(0,0,1),d)
    for q in(-1,1):e=blob(b,'socket','gem',p+d*.042+x*q*.020+V(0,0,.004),(.013,.013,.013),G,w_,8,6);e.glow=1
    p=f(hip-.01,-.95,.085);e=tube(b,'vial','gem',[p+V(0,0,.03),p,p-V(0,0,.05),p-V(0,0,.07)],.028,G,w_,n=10,taper=lambda u:(.55,1,1,.6)[int(u*3+.01)]);e.glow=.8;tube(b,'cork','wood',[p+V(0,0,.03),p+V(0,0,.055)],.016,hexc('#b08a58'),w_,n=8)
    clasp(b,f(hip+.34,0,.066),G,T1,.036);settle()
def recruit_priest(b):
    C=hexc('#f6f0e2',1.22);T_=hexc('#e8b648');R=hexc('#c2503a');s,hip,sh,f=recruit_robe(b,C,hexc('#b7a98c'),T_,hexc('#ffe9b0'),low=.19,mc=.95);bs.dropped_hood(b,sh,C*.92,hexc('#e8c878'));sash(b,s,hip,f,R,T_)
    # a long stole over both shoulders
    lg=lambda q:_skirt(b,q)
    for q in(-1,1):
        n=16;zs=np.linspace(sh+.03,hip-.52,n);P=np.array([[(lambda c:V(q*(.090+.02*(j/(n-1)))+x*.040,min(c[1]-.0,-(.20+.17*sm(hip+.05,hip-.5,z))) ,z-(.025*(1-abs(x)) if j==n-1 else 0)))(f(max(z,hip),q*.42,.080)) for x in np.linspace(-1,1,5)] for j,z in enumerate(zs)])
        lea.sheet('stole','cloth',P,R*1.05,lambda p:np.where((p[:,2]>hip+.05)[:,None],weigh(b,p,T1),lg(p)),b,V(0,-1,0));wf=PIECES[-1]
        tube(b,'stolerim','gold',np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]),.008,T_,lambda p:np.where((p[:,2]>hip+.05)[:,None],weigh(b,p,T1),lg(p)),n=6);sunmark(b,P[-3,2]+V(0,-.012,.01),.034,lg,T_,8);sunmark(b,P[3,2]+V(0,-.012,0),.034,T1,T_,8)
    # sunrise disc behind the neck
    c=V(0,b.j['head'][1]+.17,sh+.20)
    tube(b,'halo','gold',[c+V(math.sin(a)*.205,0,math.cos(a)*.205) for a in np.linspace(-2.1,2.1,25)],.014,T_,T1,n=8)
    for k in range(9):a=(k-4)*.42;d=V(math.sin(a),0,math.cos(a));tube(b,'ray','gold',[c+d*.205,c+d*(.31 if k%2==0 else .27)],.018,T_*1.1,T1,n=6,taper=lambda u:1-.92*u,flat=.6,up=V(0,-1,0))
    clasp(b,f(hip+.40,0,.066),hexc('#ffe27a',1.4),T1,.038)
    for q in(-1,1):A,mw,D=cap_(b,'L' if q>0 else 'R',(.98,),C*.95,T_,'cloth');clasp(b,A+V(q*.085,-.095,.085),hexc('#ffe27a',1.3),mw,.024,.8)
    settle()
