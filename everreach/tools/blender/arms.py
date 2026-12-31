# Weapons: the sword stands at x=-1, the shield at x=+1; each has its own joint, up is up.
from sdf import *
def steel(b,name,mat,outline,thick,col,w,at,m=60,glowcore=None):
    """A blade from (height, half width) with a flat diamond section and a sunk core."""
    zs=np.linspace(0,1,m);P=[];C=[];prof=((-1,0,1.55),(-.62,.62,1.0),(-.26,1,1.15),(-.17,.55,.55),(.17,.55,.55),(.26,1,1.15),(.62,.62,1.0),(1,0,1.55),(.62,-.62,1.0),(.26,-1,1.15),(.17,-.55,.55),(-.17,-.55,.55),(-.26,-1,1.15),(-.62,-.62,1.0));n=len(prof)
    for t in zs:
        z,wl,wr=outline(t);tk=thick*(1-.75*t**3)
        for x,y,c in prof:P.append((at[0]+(wr if x>0 else wl)*x,at[1]-y*tk,at[2]+z));C.append(np.asarray(col)*c)
    F=[(i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k,i*n+k) for i in range(m-1) for k in range(n)]+[tuple(range(n)),tuple(reversed([(m-1)*n+k for k in range(n)]))]
    pc=Piece(name,mat,P,F,np.array(C),None);pc.w=weigh(b,pc.p,w)
    if volume(pc)<0:pc.f=[f[::-1] for f in pc.f]
    if glowcore is not None:
        for sg in(-1,1):
            q=tube(b,'core','gem',[V(at[0],at[1]+sg*thick*.62,at[2]+outline(t)[0]) for t in np.linspace(.06,.86,16)],.019,glowcore,w,n=6,flat=.45,up=V(0,1,0),taper=lambda u:1.1-.8*u*u);q.glow=1
    return pc
def arms_sunlion(b):
    S={'handR':1};D={'handL':1};A=V(-1,0,0);G=SUNGOLD;HOT=hexc('#ffb23a',1.3);ST=hexc('#f0dcb4',1.25)
    def edge(t):
        z=.20+1.22*t;f=(1-t)**.55 if t>.72 else 1;base=.098+.034*sm(.35,.78,t);base*=np.clip((1-t)/.26,0,1)**.8 if t>.74 else 1
        wv=.020*math.sin(t*19)*(1-t);return z,max(.001,base+wv),max(.001,base-wv)
    steel(b,'blade','metal',edge,.027,ST,S,A,72,HOT)
    # grip, guard of mane blades around a lion's head on each face, sun pommel
    tube(b,'grip','leather',[A+V(0,0,z) for z in np.linspace(-.20,.17,10)],.031,hexc('#5a1c22'),S,n=10)
    for k in range(6):tube(b,'wrap','gold',[A+V(math.cos(a)*.034,math.sin(a)*.034,-.16+.055*k+.012*math.sin(a)) for a in np.linspace(0,2*pi,12,endpoint=False)],.0055,G,S,True)
    for q in(-1,1):
        for j,(L_,up,wd) in enumerate(((.30,.13,.045),(.24,-.03,.038),(.18,.22,.032))):
            P=[A+V(q*(.03+L_*u),0,.205+up*u**1.6-.05*math.sin(u*pi)) for u in np.linspace(0,1,8)];blade(b,'guard','gold',P,wd,G*(1.1-.1*j),S,V(0,0,1) if 0 else V(0,-1,0),.5,2.4)
        c=place(b,'lion','gold',lion(helm=True,res=64),A+V(0,q*.030,.225),V(0,q,-.12),V(0,0,1),.165,S,keep=1.4)
        for s in(-1,1):
            z=blob(b,'glow','gem',c.at((s*.235,-.49,.115)),(.013,)*3,HOT,S,6,5);z.glow=1
            fang(b,c,(s*.15,-.70,-.10),(0,.02,-.30),.036,S)
    blob(b,'pommel','gold',A+V(0,0,-.235),(.050,.040,.050),G,S,14,8)
    for k in range(8):a=2*pi*k/8;blade(b,'pray','gold',[A+V(math.cos(a)*r,0,-.235+math.sin(a)*r) for r in(.04,.065,.09)],.014,G*1.1,S,V(0,-1,0),.6)
    for q in(-1,1):z=blob(b,'glow','gem',A+V(0,q*.034,-.235),(.024,.016,.024),HOT,S,8,6);z.glow=1
    # shield: a domed sun with a roaring lion breaking out of it
    B=V(1,-.12,.06);R=.40;P=[];F=[];n=48;rs=np.linspace(0,1,11)
    def dish(r,a):y=.115*(1-r*r)-.03*bump(r,.80,.07);return B+V(math.cos(a)*R*r,-y,math.sin(a)*R*1.08*r)
    for r in rs:
        for k in range(n):P.append(dish(max(r,.02),2*pi*k/n))
    F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(10) for k in range(n)]+[tuple(reversed(range(n)))];m=len(P);Q=[p+V(0,.022,0) for p in P]
    F+=[tuple(m+x for x in reversed(f)) for f in F]+[(10*n+k,10*n+(k+1)%n,m+10*n+(k+1)%n,m+10*n+k) for k in range(n)]
    rr=np.repeat(rs,n);an=np.tile(np.arange(n)*2*pi/n,11);c=np.where(((np.sin(an*8)>0)&(rr<.8))[:,None],hexc('#b5313a'),hexc('#7a1c28'));pc=Piece('board','metal',P+Q,F,np.concatenate([c,np.tile(hexc('#5b3a24'),(m,1))]),None);pc.w=weigh(b,pc.p,D);pc.keep=1.2
    if volume(pc)<0:pc.f=[f[::-1] for f in pc.f]
    for r,t in((1.0,.026),(.70,.013)):tube(b,'rim','gold',[dish(r,a)+V(0,-.004,0) for a in np.linspace(0,2*pi,44,endpoint=False)],t,G,D,True,n=8)
    for k in range(16):
        a=2*pi*(k+.5)/16;L_=.20 if k%2 else .13;P=[dish(.96,a)+V(math.cos(a),0,math.sin(a))*L_*u+V(-math.sin(a),0,math.cos(a))*.03*math.sin(u*3)+V(0,-.012+.03*u,0) for u in np.linspace(0,1,7)];blade(b,'ray','gold',P,.050 if k%2 else .036,G*(1.05 if k%2 else .85),D,V(0,-1,0),.4,2.2)
        if k%2:z=facet(b,dish(.85,a)+V(0,-.012,0),V(0,-1,0),V(0,0,1),.017,HOT,D)
    L=place(b,'lion','gold',lion(res=84),B+V(0,-.165,.03),V(0,-1,-.10),V(0,-.1,1),.36,D,keep=2.6)
    for q in(-1,1):
        fang(b,L,(q*.13,-.76,-.12),(0,-.03,-.22),.036,D);fang(b,L,(q*.095,-.62,-.44),(0,-.02,.17),.028,D)
        z=blob(b,'glow','gem',L.at((q*.235,-.475,.115)),(.026,.018,.013),HOT,D,8,6);z.glow=1
    z=blob(b,'throat','gem',L.at((0,-.28,-.28)),(.034,.02,.026),hexc('#ff6a1c',1.4),D,8,6);z.glow=1
    mane(b,L,D,SUNGOLD,[(.42,13,.42,.10,.0,0),(.40,13,.62,.22,.16,1)],wd=.18)
    tube(b,'strap','leather',[B+V(x,.05-.03*abs(x)/.2,0) for x in np.linspace(-.22,.22,8)],.022,hexc('#5a3a26'),D,n=8,flat=.4)
UP=np.stack([V(1,0,0),V(0,0,1),V(0,-1,0)],1)
ARMS=({'handR':(UP,V(-1,0,0)),'handL':(UP,V(1,0,0))},{'handR':None,'handL':None})
