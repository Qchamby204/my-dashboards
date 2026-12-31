# The weapons of Cinder, Astral and Firstlight. One function per set and kind, named arms_SET_KIND:
# blade (sword and shield), hammer, bow, knives, staff, axe. The right hand holds x=-1, the left x=+1, up is up,
# the front is -y and the grip is at height 0. Build with make.py, pack like a body with --tris 7000.
from arms import *
from cinder import *
from heavens import *
A=V(-1,0,0);L=V(1,-.12,.06);S={'handR':1};D={'handL':1};F_=V(0,-1,0)
WH=hexc('#f4eee2');GO=hexc('#ecb44a');SKY=hexc('#6fb7ff',1.2);SUN=hexc('#ffe690',1.5);COP=hexc('#a8593a');PINK=hexc('#c76ad8',1.2);IND=hexc('#4a3f96')
def edgecurve(*ps):
    """A smooth line through (x, z) points, for the outline of an axe or a wing."""
    ps=np.array(ps,float);n=len(ps);t=np.linspace(0,n-1,26);out=[]
    for u in t:
        i=min(n-2,int(u));f=u-i;p0,p1,p2,p3=ps[max(0,i-1)],ps[i],ps[i+1],ps[min(n-1,i+2)]
        out.append(.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f**3))
    return np.array(out)
def wedge(b,name,mat,inner,outer,thick,cols,at,w,glow=None):
    """A broad blade: thick along the inner line, sharp along the outer. cols run from back to edge."""
    rs=np.array([0,.30,.62,.80,1.]);th=np.array([.75,1,.62,.50,.02])*thick;P=[];C=[];G=[]
    for s in(-1,1):
        for r,h in zip(rs,th):
            for a,z in zip(inner,outer):q=a*(1-r)+z*r;P.append(at+V(q[0],s*h,q[1]));C.append(sum(c*x for c,x in zip(cols,(max(0,1-2*r),1-abs(2*r-1),max(0,2*r-1)))));G.append((glow or 0)*sm(.7,1,r))
    n=len(inner);m=len(rs)*n;F=[]
    for k,o in((0,0),(1,m)):
        for i in range(len(rs)-1):
            for j in range(n-1):f=(o+i*n+j,o+i*n+j+1,o+(i+1)*n+j+1,o+(i+1)*n+j);F.append(f if k else f[::-1])
    F+=[(j,j+1,m+j+1,m+j) for j in range(n-1)]+[(m-n+j+1,m-n+j,2*m-n+j,2*m-n+j+1) for j in range(n-1)]
    for j in(0,n-1):F+=[tuple((i*n+j,(i+1)*n+j,m+(i+1)*n+j,m+i*n+j))[::1 if j else -1] for i in range(len(rs)-1)]
    pc=Piece(name,mat,P,F,np.array(C),None);pc.w=weigh(b,pc.p,w);pc.glow=np.array(G)
    if volume(pc)<0:pc.f=[f[::-1] for f in pc.f]
    return pc
def grip(b,lo,hi,col,wrap,r=.029,at=A,w=S,step=.05,mat='gold'):
    tube(b,'grip','leather',[at+V(0,0,z) for z in np.linspace(lo,hi,10)],r,col,w,n=9)
    for k in range(int((hi-lo)/step)):tube(b,'wrap',mat,[at+V(math.cos(a)*(r+.002),math.sin(a)*(r+.002),lo+step*(k+.5)+.010*math.sin(a)) for a in np.linspace(0,2*pi,10,endpoint=False)],.0055,wrap,w,True,n=5)
def ringed(b,z,r,t,col,at=A,w=S,mat='gold'):tube(b,'collar',mat,[at+V(math.cos(a)*r,math.sin(a)*r,z) for a in np.linspace(0,2*pi,18,endpoint=False)],t,col,w,True,n=8)
def curl(b,name,mat,P,r,col,w=S,n=7,flat=1,up=F_,tip=1.25,glow=0):
    u=np.linspace(0,1,len(P));cs=np.array([np.asarray(col)*(.7+.6*x) for x in u]) if np.ndim(col)==1 else np.asarray(col);q=tube(b,name,mat,P,r,cs,w,n=n,taper=lambda t:(1-t**tip)+.03,flat=flat,up=up);q.glow=glow;return q
def bend(a,m,z,n=11):return [(1-t)**2*np.asarray(a)+2*t*(1-t)*np.asarray(m)+t*t*np.asarray(z) for t in np.linspace(0,1,n)]
def starry(b,c,r,w,long=2.0,col=STARW,n=8):
    orb(b,c,r*.62,col,w,1,seg=10)
    for k in range(n):t=2*pi*k/n;d=V(math.sin(t),0,math.cos(t));spike(b,'flare',c+d*.2*r,c+d*r*(long if k%2==0 else long*.55),r*.34,col,w,4,glow=1)
def hoop(b,c,R,n,wd,w,world=None,at=0,gap=0,mat='gold',col=OG,m=30,pr=.03):
    n=nrm(n);a_=nrm(np.cross(n,V(0,1,.05)));e_=np.cross(n,a_);C=lambda t:c+(a_*math.cos(t)+e_*math.sin(t))*R
    tube(b,'orbit',mat,[C(at+gap+t) for t in np.linspace(0,2*pi-2*gap,m,endpoint=gap>0)],wd,col,w,gap==0,n=6)
    if world:orb(b,C(at),pr,hexc(world,1.15),w,.35)
def sunface(b,c,R,w,rays=16,L_=.6,both=True):
    for s in((-1,1) if both else (-1,)):q=round_(b,'disc',c+V(0,s*.012,0),R,w,None,V(0,s,0),col=SUN,bow=.03);q.glow=.8
    tube(b,'discrim','gold',[c+V(math.sin(a)*R,0,math.cos(a)*R) for a in np.linspace(0,2*pi,28,endpoint=False)],R*.13+.004,GO,w,True,8)
    for k in range(rays):
        a=2*pi*k/rays;d=V(math.sin(a),0,math.cos(a));l=R*L_*(1.5 if k%4==0 else 1.0 if k%2==0 else .65);blade(b,'beam','gold',[c+d*(R*1.0+l*t) for t in np.linspace(0,1,5)],R*.17,GO*1.05,w,F_,.35)
def wing(b,c,d0,d1,L0,L1,n,wd,w,bone=True,face=F_,reach=0):
    """Feathers fanned from direction d0 to d1 (radians from straight up, positive outwards to +x)."""
    for k in range(n):
        t=k/(n-1);a=d0*(1-t)+d1*t;d=V(math.sin(a),0,math.cos(a));l=L0*(1-t)+L1*t;feather(b,c+V(math.sin(d1),0,math.cos(d1))*reach*(t)+V(0,.004*k,0),d,l,wd,face,w)
        if k%2==0:feather(b,c+V(math.sin(d1),0,math.cos(d1))*reach*t+V(0,-.016,0),d,l*.52,wd*.8,face,w,cols=('#f4d38a','#fbf6ea','#fff6dc'))
def ember(b,c,r,w,n=7,tall=1.6):
    q=blob(b,'ember','gem',c,(r,r,r),HOTT,w,14,9);q.glow=1
    for k in range(n):
        a=2*pi*k/n;o=c+V(math.cos(a),math.sin(a),0)*r*.62;curl(b,'flame','gem',bend(o,o+V(math.cos(a),math.sin(a),.4)*r*1.0,c+V(math.cos(a+.6)*r*.55,math.sin(a+.6)*r*.55,r*tall*(1+.35*(k%2))),8),r*.34,np.array([HOTT*(1-t)+hexc('#ff4a12',1.2)*t for t in np.linspace(0,1,8)]),w,6,glow=1)
def grow(k):
    """Weapons are held a little larger than life, so they read from behind on a phone."""
    for q in PIECES:q.p=A+(q.p-A)*k
def both(start):
    """Give the left hand the same weapon."""
    grow(1.2);mirror(start)
# ---- Cinder: black glass, dragon horn and a fire that never went out
def arms_cinder_blade(b):
    def edge(t):
        z=.19+1.24*t;tooth=.026*(1-((t*7)%1))*(1 if .08<t<.86 else 0);base=.074+.040*sm(.15,.75,t);base*=np.clip((1-t)/.24,0,1)**.75;return z,max(.001,base+tooth),max(.001,base*.92+.026*(1-((t*7+.5)%1))*(1 if .08<t<.80 else 0))
    steel(b,'blade','metal',edge,.028,BLK*1.25,S,A,84,EMB)
    grip(b,-.20,.16,hexc('#2a1c22'),COP,mat='metal')
    for q in(-1,1):
        curl(b,'horn','metal',bend(A+V(q*.03,0,.17),A+V(q*.30,-.01,.10),A+V(q*.27,0,.42)),.042,np.array([BLK*(1-t)+BONE*t for t in np.linspace(0,1,11)]))
        curl(b,'horn','metal',bend(A+V(q*.03,0,.15),A+V(q*.20,-.01,.02),A+V(q*.25,0,.14)),.028,np.array([BLK*(1-t)+BONE*t for t in np.linspace(0,1,11)]))
        z=blob(b,'eye','gem',A+V(0,q*.040,.20),(.034,.020,.046),HOTT,S,10,7);z.glow=1;tube(b,'lid','metal',[A+V(.045*math.cos(a),q*.040,.20+.058*math.sin(a)) for a in np.linspace(0,2*pi,16,endpoint=False)],.012,COP,S,True)
    blob(b,'boss','metal',A+V(0,0,.19),(.060,.042,.060),BLK,S,12,8);curl(b,'pommel','metal',bend(A+V(0,0,-.19),A+V(0,0,-.27),A+V(.07,0,-.33)),.040,np.array([BLK*(1-t)+BONE*t for t in np.linspace(0,1,11)]));ringed(b,-.20,.034,.010,COP,mat='metal')
    cinder_shield(b)
def cinder_shield(b):
    # a folded dragon wing with an eye of fire
    Bd=[(0,.44),(.20,.36),(.36,.42),(.33,.10),(.25,-.18),(.12,-.34),(0,-.52)];o=edgecurve(*Bd);P=[]
    for r in np.linspace(.02,1,7):P.append([L+V(x*r,-.12*(1-r*r)-.02*abs(math.sin(5*z)),z*r) for x,z in np.concatenate([o,(o*[-1,1])[::-1]])])
    P=np.array(P);q=grid('board','metal',P,BLK*.95,D,b,.022)
    if volume_sign2(q,F_):q.f=[g[::-1] for g in q.f]
    tube(b,'rim','metal',list(P[-1]),.020,COP,D,n=7)
    for s in(-1,1):
        for (x,z),(mx,mz) in(((.34,.40),(.10,.30)),((.31,.08),(.14,.10)),((.17,-.28),(.08,-.08))):
            r=bend(L+V(0,-.150,.02),L+V(s*mx,-.150,mz),L+V(s*x*1.0,-.045,z));tube(b,'rib','metal',r,.017,BLK*1.4,D,n=6,taper=lambda t:1.2-.6*t);lava(b,[p+V(s*.022,-.006,-.030) for p in r[2:-1]],.009,D,F_)
        curl(b,'horn','metal',bend(L+V(s*.33,-.02,.38),L+V(s*.50,-.05,.46),L+V(s*.44,-.05,.68)),.042,np.array([BLK*(1-t)+BONE*t for t in np.linspace(0,1,11)]),D)
        curl(b,'horn','metal',bend(L+V(s*.31,-.02,.06),L+V(s*.46,-.05,.04),L+V(s*.47,-.05,.24)),.032,np.array([BLK*(1-t)+BONE*t for t in np.linspace(0,1,11)]),D)
    curl(b,'horn','metal',[L+V(0,-.02,-.46-.16*t) for t in np.linspace(0,1,8)],.036,BONE,D)
    z=blob(b,'eye','gem',L+V(0,-.145,.03),(.060,.036,.085),HOTT,D,14,9);z.glow=1;z=blob(b,'slit','metal',L+V(0,-.180,.03),(.011,.012,.066),hexc('#20080a'),D,8,6)
    for s in(-1,1):curl(b,'lid','metal',bend(L+V(-s*.10,-.140,.03),L+V(0,-.165,.03+s*.17),L+V(s*.12,-.130,.03+s*.02)),.028,COP,D,tip=3)
    tube(b,'strap','leather',[L+V(x,.05-.15*abs(x),0) for x in np.linspace(-.18,.18,8)],.022,hexc('#3a2a22'),D,n=7,flat=.4)
def shaft(b,lo,hi,col,mat,trim,trimmat,r=.026,rings=()):
    tube(b,'shaft',mat,[A+V(.006*math.sin(z*5),.006*math.cos(z*4),z) for z in np.linspace(lo,hi,18)],r,col,S,n=9)
    for z in rings:ringed(b,z,r+.004,.011,trim,mat=trimmat)
def arms_cinder_hammer(b):
    shaft(b,-.42,.50,hexc('#3a2a30'),'leather',COP,'metal',.029,(-.38,-.14,.16,.36))
    for s in(-1,1):
        # an anvil of cooled rock, split and glowing
        for k,(x0,x1,h,c) in enumerate(((.0,.17,.125,1.15),(.165,.27,.155,.95))):
            P=[A+V(s*x,0,.60) for x in np.linspace(x0,x1,5)];q=tube(b,'head','metal',P,h,BLK*c,S,n=8,flat=.85,up=F_)
        z=tube(b,'crack','gem',[A+V(s*.166,math.cos(a)*.118,.60+math.sin(a)*.135) for a in np.linspace(0,2*pi,18,endpoint=False)],.013,EMB,S,True,n=6);z.glow=1
        for a in np.arange(8)*pi/4+.39:spike(b,'tooth',A+V(s*.25,math.cos(a)*.085,.60+math.sin(a)*.10),A+V(s*.36,math.cos(a)*.10,.60+math.sin(a)*.12),.036,BONE,S,5,'metal')
        z=blob(b,'eye','gem',A+V(s*.275,0,.60),(.03,.075,.085),HOTT,S,10,8);z.glow=1
        curl(b,'horn','metal',bend(A+V(s*.05,0,.70),A+V(s*.20,0,.80),A+V(s*.12,0,1.0)),.040,np.array([BLK*(1-t)+BONE*t for t in np.linspace(0,1,11)]))
        for y in(-1,1):lava(b,[A+V(s*(.02+.13*t),y*(.112-.006*t),.60+.05*math.sin(t*7+y)) for t in np.linspace(0,1,9)],.012,S,V(0,y,0))
    curl(b,'spike','metal',[A+V(0,0,.68+.30*t) for t in np.linspace(0,1,8)],.045,np.array([BLK*(1-t)+BONE*t for t in np.linspace(0,1,8)]));curl(b,'pommel','metal',[A+V(0,0,-.40-.14*t) for t in np.linspace(0,1,7)],.040,BONE)
    grow(1.14);cinder_shield(b)
def arms_cinder_axe(b):
    shaft(b,-.42,.84,hexc('#3a2a30'),'leather',COP,'metal',.028,(-.38,-.12,.20,.40,.78))
    for s,k in((-1,1.),(1,.72)):
        i=edgecurve((s*.02,.78),(s*.07,.62),(s*.02,.44));o=edgecurve((s*.20*k,1.02),(s*.40*k,.84),(s*.44*k,.60),(s*.36*k,.38),(s*.20*k,.24));wedge(b,'blade','metal',i,o,.036,(BLK*.8,BLK*1.2,EMB),A,S,.9)
        for y in(-1,1):
            for z0,z1 in((.68,.86),(.60,.60),(.53,.38)):lava(b,bend(A+V(s*.06,y*.034,z0),A+V(s*.17*k,y*.036,(z0+z1)/2),A+V(s*.31*k,y*.022,z1),8),.009,S,V(0,y,0))
        for z in(.98,.80,.42):curl(b,'horn','metal',bend(A+V(s*(.05 if z>.9 else .02),0,z*.55+.27),A+V(s*.10,0,z+.02),A+V(s*.05*k,0,z+.22 if z>.7 else z-.20)),.026,BONE)
    for y in(-1,1):z=blob(b,'eye','gem',A+V(0,y*.044,.61),(.042,.026,.062),HOTT,S,12,8);z.glow=1
    blob(b,'boss','metal',A+V(0,0,.61),(.072,.046,.095),BLK*1.2,S,12,8);curl(b,'pommel','metal',[A+V(.04*t*t,0,-.40-.15*t) for t in np.linspace(0,1,7)],.040,BONE)
    grow(1.14);cinder_shield(b)
def arms_cinder_bow(b):
    grip(b,-.12,.12,hexc('#2a1c22'),COP,.030,mat='metal')
    for s in(-1,1):
        P=bend(A+V(0,0,s*.10),A+V(0,-.26,s*.46),A+V(0,.27,s*.81),16);curl(b,'limb','metal',P,.050,np.array([BLK*1.1*(1-t)+BONE*t for t in np.linspace(0,1,16)]),flat=.72,up=V(1,0,0),tip=2.6)
        for x in(-1,1):lava(b,[p+V(x*.034*(1-k/12*.7),0,0) for k,p in enumerate(P[1:12])],.010,S,V(x,0,0))
        for k,l in((3,.17),(6,.22),(9,.17),(12,.10)):curl(b,'thorn','metal',bend(P[k],P[k]+V(0,-l*.8,s*.02),P[k]+V(0,-l*.85,s*l*.95),8),.026,BONE)
    for x in(-1,1):z=blob(b,'eye','gem',A+V(x*.030,-.030,0),(.018,.030,.045),HOTT,S,10,7);z.glow=1
def fang_knife(b,cols,mat,glow,at=A,rad=.055):
    P=bend(at+V(0,0,.13),at+V(-.10,0,.50),at+V(.10,0,.86),14);return P
def arms_cinder_knives(b):
    i0=len(PIECES);grip(b,-.13,.11,hexc('#2a1c22'),COP,.026,mat='metal')
    i=edgecurve((.035,.12),(.02,.36),(.05,.60),(.13,.82));o=edgecurve((-.055,.12),(-.115,.36),(-.075,.62),(.13,.83));wedge(b,'blade','metal',i,o,.022,(BLK*.8,BLK*1.25,EMB),A,S,.9)
    for y in(-1,1):lava(b,[A+V(-.02-.05*math.sin(t*2.6)+.10*t*t,y*.021*(1-.5*t),.17+.50*t) for t in np.linspace(0,1,10)],.010,S,V(0,y,0));z=blob(b,'eye','gem',A+V(0,y*.032,.125),(.024,.014,.030),HOTT,S,9,6);z.glow=1
    for s,z in((-1,.30),(1,.04)):curl(b,'horn','metal',bend(A+V(s*.02,0,.12),A+V(s*.16,0,.10),A+V(s*.16,0,z)),.028,BONE)
    for k in range(3):spike(b,'tooth',A+V(.03+.005*k,0,.22+.12*k),A+V(.095+.005*k,0,.29+.12*k),.020,BLK*1.3,S,4,'metal')
    blob(b,'boss','metal',A+V(0,0,.12),(.048,.034,.036),BLK*1.1,S,10,7);curl(b,'pommel','metal',[A+V(.03*t,0,-.12-.12*t) for t in np.linspace(0,1,6)],.034,BONE);both(i0)
def arms_cinder_staff(b):
    shaft(b,-.95,.90,BLK*.9,'metal',COP,'metal',.027,(-.86,-.30,.24,.60,.86));grip(b,-.14,.14,hexc('#2a1c22'),COP,.031,mat='metal')
    c=A+V(0,0,1.14);ember(b,c,.105,S,8,1.9)
    for k in range(4):
        a=pi/4+k*pi/2;d=V(math.cos(a),math.sin(a)*.8,0);curl(b,'claw','metal',bend(A+V(0,0,.86)+d*.02,A+V(0,0,.98)+d*.36,A+V(0,0,1.40)+d*.07,13),.042,np.array([BLK*1.2*(1-t)+BONE*t for t in np.linspace(0,1,13)]),tip=1.6);blob(b,'knuckle','metal',A+V(0,0,1.02)+d*.17,(.038,)*3,COP,S,9,6)
    for s in(-1,1):
        B0=wingbone(b,'wb',A+V(s*.03,.01,.80),A+V(s*.26,.02,.92),A+V(s*.40,.03,1.22),.022,BLK*1.2,S);B1=0
        U=[bend(A+V(s*.03,.01,.80),A+V(s*.26,.02,.92),A+V(s*.40,.03,1.22),10),bend(A+V(s*.03,.01,.78),A+V(s*.26,.02,.78),A+V(s*.44,.03,.90),10),bend(A+V(s*.03,.01,.74),A+V(s*.16,.02,.66),A+V(s*.30,.03,.62),10)]
        for q in U[1:]:tube(b,'wb','metal',q,.018,BLK*1.2,S,n=6,taper=lambda t:1.15-1.0*t**1.3)
        for m,z in zip(U,U[1:]):membrane(b,m,z,S,hexc('#8c2a22'),n=7)
    for z in(-.6,.0,.4):lava(b,[A+V(.028*math.cos(t*6),.028*math.sin(t*6),z+.18*t) for t in np.linspace(0,1,10)],.008,S)
    curl(b,'foot','metal',[A+V(0,0,-.92-.16*t) for t in np.linspace(0,1,7)],.040,BONE)
# ---- Astral: night glass, gold rings, small worlds and a moon
def arms_astral_blade(b):
    def edge(t):z=.24+1.20*t;w_=.052+.040*math.sin(t*pi)**1.5;w_*=np.clip((1-t)/.30,0,1)**.8;return z,max(.001,w_),max(.001,w_)
    steel(b,'blade','gem',edge,.026,IND*1.35,S,A,60,hexc('#9fd8ff',1.3));PIECES[-3].glow=.12
    grip(b,-.20,.15,hexc('#241a52'),OG)
    for q in(-1,1):
        for z,r in((.46,.017),(.68,.013),(.88,.017),(1.08,.012)):starry(b,A+V(0,q*.024,z),r,S,2.0,n=4)
    crescent(b,A+V(0,0,.30),.215,S,V(0,0,1),F_,MOONS,.45,.70,.26);crescent(b,A+V(0,0,.296),.252,S,V(0,0,1),F_,OG,0,.62,.06,'moonrim')
    c=A+V(0,0,.22);orb(b,c,.050,STARW,S,1);hoop(b,c,.125,V(.35,.5,1),.0085,S,'#ff8fdc',.6,.25,pr=.026);hoop(b,c,.165,V(-.5,.3,1),.0085,S,'#62d2ff',3.4,.22,pr=.030)
    starry(b,A+V(0,0,-.25),.040,S,2.1);ringed(b,-.20,.033,.010,OG)
    astral_shield(b)
def astral_shield(b):
    # an orrery around a galaxy
    c=L;R=.40;q=round_(b,'galaxy',c+V(0,-.02,0),R*.98,D,'galaxy',F_,bow=.10);q=round_(b,'back',c+V(0,.012,0),R,D,None,V(0,1,0),col=IND*.8)
    for r,t in((R,.028),(R*.72,.010)):tube(b,'rim','gold',[c+V(math.sin(a)*r,-.02-.10*(1-(r/R)**2)-.006,math.cos(a)*r) for a in np.linspace(0,2*pi,44,endpoint=False)],t,OG,D,True,n=8)
    starry(b,c+V(0,-.155,0),.070,D,2.0)
    for r,a,pr,k in((.72,.7,.042,'#ff8fdc'),(.72,3.6,.032,'#ffb45e'),(1.0,2.4,.050,'#62d2ff'),(1.0,5.3,.040,'#b48cff')):orb(b,c+V(math.sin(a)*R*r,-.04-.10*(1-r*r),math.cos(a)*R*r),pr,hexc(k,1.15),D,.35,V(.4,-.5,1) if r==1 else None)
    crescent(b,c+V(0,.0,.02),R*1.17,D,V(0,0,1),F_,MOONS,.35,.60,.17)
    for k in range(8):
        a=pi*k/4;d=V(math.sin(a),0,math.cos(a))
        if abs(a)<.1 or abs(a-pi)<.1 or k%2==0:blade(b,'point','gold',[c+d*(R+.02+(.20 if k==0 else .13)*t) for t in np.linspace(0,1,5)],.034,OG,D,F_,.4)
    tube(b,'strap','leather',[c+V(x,.06-.1*abs(x),0) for x in np.linspace(-.2,.2,8)],.022,hexc('#241a52'),D,n=7,flat=.4)
def arms_astral_hammer(b):
    shaft(b,-.42,.44,IND,'metal',OG,'gold',.027,(-.38,-.14,.14,.40));grip(b,-.12,.12,hexc('#241a52'),OG,.031)
    c=A+V(0,0,.66);q=orb(b,c,.205,hexc('#7a68e0'),S,.05,seg=22);PIECES[-1].keep=1.4;P=PIECES[-1];z=(P.p-c)/.205;st=np.sin(z[:,2]*13+1.6*np.sin(z[:,0]*3+z[:,1]*2));P.col=P.col*(1+.28*st)[:,None]+PINK*.25*np.clip(st,0,1)[:,None]
    n=V(.28,-.38,1)
    for R,wd in((.27,.018),(.315,.012),(.355,.018)):hoop(b,c,R,n,wd,S,m=44,col=OG if R!=.315 else PINK)
    hoop(b,c,.40,n,.006,S,'#62d2ff',.8,.12,m=40,pr=.036);orb(b,c+V(.20,-.22,.20),.030,hexc('#ffb45e',1.2),S,.35)
    crescent(b,A+V(0,0,.56),.165,S,V(0,0,1),F_,OG,0,.55,.18);starry(b,c+V(0,0,.255),.045,S,2.2);starry(b,A+V(0,0,-.46),.034,S,2.0)
    grow(1.14);astral_shield(b)
def arms_astral_axe(b):
    shaft(b,-.42,.92,IND,'metal',OG,'gold',.026,(-.38,-.14,.14,.40,.86));grip(b,-.12,.12,hexc('#241a52'),OG,.030)
    i=edgecurve((-.03,.98),(.02,.84),(.03,.62),(.02,.40),(-.03,.28));o=edgecurve((.02,1.16),(-.26,1.02),(-.40,.64),(-.26,.26),(.02,.12));i=edgecurve((.02,1.15),(-.12,.94),(-.17,.64),(-.12,.34),(.02,.13));wedge(b,'moon','gem',i,o,.034,(IND*1.3,MOONS*.8,MOONS*1.15),A,S,.55)
    tube(b,'moonrim','gold',[A+V(x,0,z) for x,z in i],.017,OG,S,n=7)
    for z in(.86,.42):tube(b,'arm','gold',bend(A+V(0,0,z),A+V(-.08,0,z),A+V(-.145,0,.64+(z-.64)*.8),6),.016,OG,S,n=6)
    c=A+V(0,0,.64);orb(b,c,.066,STARW,S,1);hoop(b,c,.125,V(.1,1,.25),.010,S,'#ff8fdc',.3,.22,pr=.026)
    for q in(-1,1):hoop(b,c,.0,F_,.001,S,m=4) if 0 else None
    for a,l in((.8,.26),(1.57,.34),(2.34,.26)):spike(b,'ray',c+V(math.sin(a),0,math.cos(a))*.08,c+V(math.sin(a),0,math.cos(a))*l,.036,hexc('#8f7cf0'),S,5,glow=.25)
    starry(b,A+V(0,0,1.02),.045,S,2.4);starry(b,A+V(0,0,-.46),.034,S,2.0)
    grow(1.14);astral_shield(b)
def arms_astral_bow(b):
    grip(b,-.12,.12,hexc('#241a52'),OG,.030)
    # the bow is a young moon, with worlds along its back
    P=lambda t:A+V(0,-.04+.31*abs(t)**1.9,.80*math.sin(t*1.35)/math.sin(1.35))
    u=np.linspace(-1,1,31);Q=[P(t) for t in u];q=tube(b,'moon','gem',Q,.066,MOONS,S,n=10,taper=lambda t:max(.04,math.sin(pi*t)**.6),flat=.40,up=V(1,0,0));q.glow=.35;d=-(q.p[:,1]-np.interp(q.p[:,2],[p[2] for p in Q],[p[1] for p in Q]));q.col=q.col*(.75+5*np.clip(d,-.05,.06))[:,None]
    tube(b,'moonrim','gold',[p+V(0,.055*max(.1,math.cos(t*1.45)),0) for p,t in zip(Q,u)],.013,OG,S,n=6)
    for s in(-1,1):
        for t,r,k in((.32,.030,'#ff8fdc'),(.56,.038,'#62d2ff'),(.78,.026,'#ffb45e')):p=P(s*t)+V(0,-.115+.03*t,0);orb(b,p,r,hexc(k,1.15),S,.35,V(.3,.4,1) if t==.56 else None);tube(b,'stem','gold',[P(s*t),p],.007,OG,S,n=5)
        starry(b,P(s*1.0)+V(0,0,s*.03),.030,S,2.2)
    starry(b,A+V(0,-.10,0),.036,S,2.0)
def arms_astral_knives(b):
    i0=len(PIECES);grip(b,-.13,.10,hexc('#241a52'),OG,.025)
    def edge(t):z=.16+.68*t;w_=.030+.048*math.sin(min(1,t*1.5)*pi/2)**2*(1-t);w_*=np.clip((1-t)/.35,0,1)**.7;return z,max(.001,w_),max(.001,w_)
    steel(b,'blade','gem',edge,.020,IND*1.5,S,A,36,hexc('#9fd8ff',1.3))
    crescent(b,A+V(0,0,.215),.115,S,V(0,0,1),F_,MOONS,.45,.62,.28);starry(b,A+V(0,-.028,.13),.028,S,2.0,n=8);starry(b,A+V(0,.028,.13),.028,S,2.0,n=4);starry(b,A+V(0,0,-.17),.026,S,2.0)
    hoop(b,A+V(0,0,.36),.085,V(.3,.3,1),.006,S,'#62d2ff',.7,.25,pr=.018);both(i0)
def arms_astral_staff(b):
    shaft(b,-.95,.84,IND,'metal',OG,'gold',.025,(-.86,-.30,.24,.56,.80));grip(b,-.14,.14,hexc('#241a52'),OG,.030)
    c=A+V(0,0,1.16);crescent(b,c+V(0,0,.0),.30,S,V(0,0,1),F_,MOONS,.55,.72,.24);crescent(b,c+V(0,0,-.006),.345,S,V(0,0,1),F_,OG,0,.66,.055,'moonrim')
    orb(b,c,.075,STARW,S,1)
    for k in range(8):a=pi*k/4;d=V(math.sin(a),0,math.cos(a));spike(b,'flare',c+d*.05,c+d*(.175 if k%2==0 else .12),.024,STARW,S,4,glow=1)
    hoop(b,c,.185,V(.35,.45,1),.009,S,'#ff8fdc',.6,.2,pr=.034);hoop(b,c,.245,V(-.45,.35,1),.009,S,'#62d2ff',3.0,.2,m=34,pr=.042)
    starry(b,c+V(0,0,.32),.040,S,2.2)
    for s in(-1,1):starry(b,c+V(s*.15,0,.33),.022,S,2.0,n=4);curl(b,'leaf','gold',bend(A+V(0,0,.70),A+V(s*.14,0,.72),A+V(s*.13,0,.90)),.022,OG)
    for z in(-.62,-.44,.38,.48):starry(b,A+V(0,-.026,z),.014,S,2.0,n=4)
    spike(b,'foot',A+V(0,0,-.90),A+V(0,0,-1.10),.040,OG,S,6,'gold')
# ---- Firstlight: white gold, wings and the first morning
def arms_firstlight_blade(b):
    def edge(t):z=.24+1.22*t;w_=.070-.012*math.sin(t*pi)+.030*sm(.5,.8,t);w_*=np.clip((1-t)/.26,0,1)**.8;return z,max(.001,w_),max(.001,w_)
    steel(b,'blade','gem',edge,.026,WH*.95,S,A,60,SUN);grip(b,-.20,.15,hexc('#8a6a34'),GO)
    for s in(-1,1):
        for k in range(5):a=s*(.55+.36*k);feather(b,A+V(s*.03,.004*k,.19-.006*k),V(math.sin(a),0,math.cos(a)),.36-.035*k,.034,F_,S)
        for k in range(3):a=s*(.85+.42*k);feather(b,A+V(s*.03,-.022,.19),V(math.sin(a),0,math.cos(a)),.19-.02*k,.028,F_,S,cols=('#f4d38a','#fbf6ea','#fff6dc'))
    sunface(b,A+V(0,-.0,.205),.062,S,12,.7);sunface(b,A+V(0,0,-.255),.040,S,8,.6);ringed(b,-.20,.033,.010,GO)
    firstlight_shield(b)
def firstlight_shield(b):
    c=L;R=.33;P=np.array([[c+V(math.sin(a)*R*r,-.10*(1-r*r),math.cos(a)*R*r*1.12) for a in np.linspace(0,2*pi,41)] for r in np.linspace(.02,1,6)]);q=grid('board','metal',P,WH,D,b,.02)
    if volume_sign2(q,F_):q.f=[g[::-1] for g in q.f]
    tube(b,'rim','gold',list(P[-1][:-1]),.026,GO,D,True,n=8);tube(b,'rim','gold',[p+V(0,-.004,0) for p in P[3][:-1]],.010,GO,D,True,n=6)
    sunface(b,c+V(0,-.115,0),.115,D,16,.85,False)
    for s in(-1,1):
        for k in range(6):t=k/5;a=s*(.25+1.75*t);feather(b,c+V(math.sin(a)*R*.86,-.02+.006*k,math.cos(a)*R*.95),V(math.sin(a*.80),0,math.cos(a*.80)),.40-.16*t,.056,F_,D)
        for k in range(4):t=k/3;a=s*(.45+1.5*t);feather(b,c+V(math.sin(a)*R*.80,-.055,math.cos(a)*R*.9),V(math.sin(a*.8),0,math.cos(a*.8)),.22-.05*t,.046,F_,D,cols=('#f4d38a','#fbf6ea','#fff6dc'))
    facet(b,c+V(0,-.035,-.335),F_,V(0,0,1),.034,SKY,D);PIECES[-2].glow=1;blade(b,'point','gold',[c+V(0,0,-R*1.1-.18*t) for t in np.linspace(0,1,5)],.050,GO,D,F_,.4)
    tube(b,'strap','leather',[c+V(x,.05-.1*abs(x),0) for x in np.linspace(-.18,.18,8)],.022,hexc('#8a6a34'),D,n=7,flat=.4)
def arms_firstlight_hammer(b):
    shaft(b,-.42,.50,WH*.9,'metal',GO,'gold',.028,(-.38,-.14,.14,.42));grip(b,-.12,.12,hexc('#8a6a34'),GO,.032)
    z0=.64
    for s in(-1,1):
        for x0,x1,h,c,m in((0,.20,.115,WH,'metal'),(.19,.235,.150,GO,'gold'),(.23,.30,.135,WH*1.05,'metal')):tube(b,'head',m,[A+V(s*x,0,z0) for x in np.linspace(x0,x1,4)],h,c,S,n=8,flat=.9,up=F_)
        q=blob(b,'face','gem',A+V(s*.302,0,z0),(.02,.080,.085),SUN,S,12,8);q.glow=1
        for k in range(4):a=s*(.35+.36*k);feather(b,A+V(s*.05,.02,z0+.07),V(math.sin(a),0,math.cos(a)),.36-.03*k,.036,F_,S)
    for y in(-1,1):
        q=round_(b,'disc',A+V(0,y*.112,z0),.070,S,None,V(0,y,0),col=SUN,bow=.03);q.glow=.9;tube(b,'discrim','gold',[A+V(math.sin(a)*.074,y*.112,z0+math.cos(a)*.074) for a in np.linspace(0,2*pi,22,endpoint=False)],.012,GO,S,True,7)
        for k in range(12):a=pi*k/6;d=V(math.sin(a),0,math.cos(a));blade(b,'beam','gold',[A+V(0,y*.112,z0)+d*(.08+(.07 if k%3==0 else .04)*t)+V(0,-y*.012*t,0) for t in np.linspace(0,1,4)],.014,GO,S,F_,.4)
    blade(b,'point','gold',[A+V(0,0,z0+.10+.26*t) for t in np.linspace(0,1,6)],.045,GO,S,F_,.5);sunface(b,A+V(0,0,-.46),.042,S,8,.6)
    grow(1.14);firstlight_shield(b)
def arms_firstlight_axe(b):
    shaft(b,-.42,.90,WH*.9,'metal',GO,'gold',.027,(-.38,-.14,.14,.36,.86));grip(b,-.12,.12,hexc('#8a6a34'),GO,.031)
    c=.62
    an=np.linspace(-.25,-2.9,26);i=np.array([(math.sin(a)*.14,c+math.cos(a)*.14) for a in an]);o=np.array([(math.sin(a)*(.40+.045*(abs((k/25*5)%1-.5)*2)**2),c+math.cos(a)*(.40+.045*(abs((k/25*5)%1-.5)*2)**2)) for k,a in enumerate(an)])
    wedge(b,'halfsun','gem',i,o,.034,(GO,WH,WH*1.15),A,S,.35)
    for y in(-1,1):
        for k in range(6):a=an[int(k*5)]-.0;d=V(math.sin(a),0,math.cos(a));blade(b,'beam','gold',[A+V(0,y*.030,c)+d*(.13+.19*t)+V(0,-y*.012*t,0) for t in np.linspace(0,1,5)],.020,GO,S,F_,.4)
    sunface(b,A+V(0,0,c),.110,S,1,.01)
    for k in range(5):a=.45+.42*k;feather(b,A+V(.07,.005*k,c),V(math.sin(a),0,math.cos(a)),.38-.03*abs(k-1),.042,F_,S)
    for k in range(3):a=.75+.5*k;feather(b,A+V(.07,-.026,c),V(math.sin(a),0,math.cos(a)),.21,.034,F_,S,cols=('#f4d38a','#fbf6ea','#fff6dc'))
    blade(b,'point','gold',[A+V(0,0,.86+.22*t) for t in np.linspace(0,1,6)],.042,GO,S,F_,.5);sunface(b,A+V(0,0,-.46),.040,S,8,.6)
    grow(1.14);firstlight_shield(b)
def arms_firstlight_bow(b):
    grip(b,-.12,.12,hexc('#8a6a34'),GO,.031);X=V(1,0,0)
    for s in(-1,1):
        P=bend(A+V(0,0,s*.10),A+V(0,-.28,s*.42),A+V(0,.27,s*.81),16);tube(b,'limb','gold',P,.036,GO,S,n=8,taper=lambda t:1.2-.95*t)
        for k in range(8):
            t=k/7;p=P[2+int(t*11)];d=nrm(V(0,-.95+.75*t,s*(.35+.9*t)));feather(b,p,d,.20+.12*math.sin(t*2.4),.036,X,S)
            if k%2==0:feather(b,p+V(-.018,0,0),d,.13,.028,X,S,cols=('#f4d38a','#fbf6ea','#fff6dc'));feather(b,p+V(.018,0,0),d,.13,.028,X,S,cols=('#f4d38a','#fbf6ea','#fff6dc'))
    for x in(-1,1):q=blob(b,'sun','gem',A+V(x*.030,-.045,0),(.022,.052,.052),SUN,S,12,8);q.glow=1
    tube(b,'discrim','gold',[A+V(0,-.045+math.cos(a)*.062,math.sin(a)*.062) for a in np.linspace(0,2*pi,20,endpoint=False)],.012,GO,S,True)
def arms_firstlight_knives(b):
    i0=len(PIECES);grip(b,-.13,.10,hexc('#8a6a34'),GO,.026)
    # each knife is one great feather of the dawn, with a bright quill
    i=edgecurve((.02,.13),(.035,.40),(.05,.64),(.02,.86));o=edgecurve((-.03,.13),(-.105,.34),(-.095,.62),(.02,.87));wedge(b,'feather','gem',i,o,.018,(WH,WH*1.05,hexc('#ffd98a',1.15)),A,S,.5);o2=edgecurve((.02,.13),(.080,.34),(.080,.62),(.02,.86));wedge(b,'feather','gem',edgecurve((0,.13),(.0,.40),(.0,.64),(.018,.85)),o2,.016,(WH,WH*.95,GO),A,S,.3)
    for y in(-1,1):z=tube(b,'quill','gem',[A+V(.02*math.sin(t*3),y*.018*(1-.6*t),.14+.64*t) for t in np.linspace(0,1,10)],.010,SUN,S,n=6,flat=.6,up=V(0,y,0),taper=lambda t:1.2-t);z.glow=1
    for s in(-1,1):
        for k in range(3):a=s*(.75+.42*k);feather(b,A+V(s*.02,.004*k,.12),V(math.sin(a),0,math.cos(a)),.20-.03*k,.024,F_,S)
    sunface(b,A+V(0,0,.12),.036,S,8,.6);sunface(b,A+V(0,0,-.165),.028,S,8,.6);both(i0)
def arms_firstlight_staff(b):
    shaft(b,-.95,.88,WH*.9,'metal',GO,'gold',.026,(-.86,-.30,.24,.56,.84));grip(b,-.14,.14,hexc('#8a6a34'),GO,.031)
    c=A+V(0,-.004,1.20);sunface(b,c,.145,S,20,.8);hoop(b,c,.205,F_,.008,S,m=36,col=GO)
    for s in(-1,1):
        for k in range(6):t=k/5;a=s*(.80+1.05*t);feather(b,A+V(s*.04,.014+.004*k,.88-.02*k),V(math.sin(a),0,math.cos(a)),.52-.26*t,.044,F_,S)
        for k in range(3):a=s*(1.1+.42*k);feather(b,A+V(s*.04,-.012,.87),V(math.sin(a),0,math.cos(a)),.24-.03*k,.034,F_,S,cols=('#f4d38a','#fbf6ea','#fff6dc'))
    facet(b,A+V(0,-.045,.88),F_,V(0,0,1),.036,SKY,S);PIECES[-2].glow=1
    P=np.array([[A+V(s_*.030+.035*math.sin(v*6)+.10*v,.04+.015*math.sin(v*8),.80-.46*v) for s_ in(-1,1)] for v in np.linspace(0,1,12)]);sheet(b,'ribbon',P,WH,S,None,face=F_,th=.006,back=.9)
    spike(b,'foot',A+V(0,0,-.90),A+V(0,0,-1.10),.040,GO,S,6,'gold')
