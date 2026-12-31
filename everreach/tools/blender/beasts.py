# The creatures. python beasts.py NAME [TRIS] [look]
from clay import *
bpy.ops.wm.read_factory_settings(use_empty=True)
H=hexc;pi=math.pi
def paw(c,x,z,y,s,col,nail,toes=4,claw=1):
    c.ell((x,y+.05*s,z+.05*s),(.088*s,.062*s,.12*s),col,.03)
    for i in range(toes):
        o=(i-(toes-1)/2);xx=x+o*.048*s;zz=z+(.155-.022*abs(o)**1.5)*s
        c.ell((xx,y+.040*s,zz),(.030*s,.040*s,.052*s),col*1.15,.012)
        c.rope([(xx,y+.052*s,zz+.030*s,.017*s),(xx+o*.004,y+.044*s,zz+.075*s*claw,.012*s),(xx+o*.006,y+.012*s,zz+.105*s*claw,.002)],nail,.004,tip=nail*1.6)
def vine(b,P,r,col,w,thorns=(),half=True,tip=H('#ffb648'),tris=None,n=8):
    P=np.asarray(P,float);t=np.linspace(0,len(P)-1,(len(P)-1)*5+1);from scipy.interpolate import CubicSpline as CS;c=CS(np.arange(len(P)),P)(t);q=G(c);N_=len(q)
    b.part(lambda B:tube(B,'vine','wood',q,r,col,{BONES[0]:1},n=n,taper=lambda u:1.15-1.02*u**1.3),'wood',w,half,tris=tris,dens=.8,name='vine')
    rng=np.random.default_rng(int(abs(P).sum()*100))
    for u,a,L in thorns:
        i=int(u*(N_-2));o=c[i];d=nrm(c[i+1]-c[i]);s=nrm(np.cross(d,[.3,1,.2]));e=np.cross(s,d);v=s*math.cos(a)+e*math.sin(a);rr=r*(1.15-1.02*u**1.3)
        T=[o+v*rr*.4,o+v*(rr+L*.5)-d*L*.10,o+v*(rr+L)-d*L*.42];b.part(lambda B:tube(B,'thorn','wood',G(np.array(T)),rr*.62+.004,np.array([col*.9,col*1.6,tip]),{BONES[0]:1},n=5,taper=lambda x:1.1-x),'wood',w,half,tris=8,dens=.8,name='thorn')
def leaf(b,p,d,n,s,col,w,half=True):
    d,n=nrm(np.asarray(d,float)),nrm(np.asarray(n,float));e=np.cross(d,n);p=np.asarray(p,float);o=[p,p+d*s*.45+e*s*.33+n*s*.06,p+d*s*.9+e*s*.12,p+d*s*1.15-n*s*.12,p+d*s*.9-e*s*.12,p+d*s*.45-e*s*.33+n*s*.06,p+d*s*.55+n*s*.0];v=np.array(o+[q-n*.006 for q in o])
    f=[(6,i,(i+1)%6) for i in range(6)];f+=[(a+7,c+7,b_+7) for a,b_,c in f];C=np.array([col*.6,col,col*1.1,col*1.5,col*1.1,col,col*.7]*2);b.add(v,np.array(f),C,'cloth',w=w,half=half,tris=12,dens=.8,name='leaf')
def orb(b,c,r,col,w,glow=0,mat='gem',tris=40,half=True,sz=(1,1,1),dens=1.5):
    b.part(lambda B:blob(B,'orb',mat,G(np.asarray(c,float)),(r*sz[0],r*sz[2],r*sz[1]),col,{BONES[0]:1},12,8),mat,w,half,tris=tris,glow=glow,dens=dens,name='orb')
def tooth(b,p,d,L,r,w,col=H('#f1e4c6'),half=True,bend=(0,0,0)):
    p,d=np.asarray(p,float),np.asarray(d,float);P=[p-d*L*.15,p+d*L*.45+np.asarray(bend)*L*.3,p+d*L+np.asarray(bend)*L];b.part(lambda B:tube(B,'tooth','skin',G(np.array(P)),r,np.array([col*.55,col,col*1.1]),{BONES[0]:1},n=6,taper=lambda u:1.08-u),'skin',w,half,tris=12,dens=1.2,name='tooth')

def briarwolf(h=.0085):
    J=dict(body=(0,.80,0),head=(0,1.04,.56),jaw=(0,1.115,.93),tail=(0,.94,-.62),tail2=(0,.80,-1.0),foreP=(.20,.788,.38),foreshinP=(.215,.50,.31),forefootP=(.215,.20,.40),hindP=(.19,.788,-.42),hindshinP=(.205,.53,-.30),hindfootP=(.205,.27,-.58))
    Pa=dict(body=None,head='body',jaw='head',tail='body',tail2='tail',foreP=None,foreshinP='foreP',forefootP='foreshinP',hindP=None,hindshinP='hindP',hindfootP='hindshinP')
    caps=dict(body=[((0,.82,.32),(0,.84,-.45),.27,.20),((0,1.0,.30),(0,1.0,-.1),.15,.1)],head=[((0,1.12,.66),(0,1.18,.9),.19,.16),((0,1.16,.95),(0,1.13,1.35),.12,.07)],jaw=[((0,1.05,.98),(0,1.0,1.3),.05,.04)],
      tail=[((0,.92,-.68),(0,.86,-.92),.07,.10)],tail2=[((0,.76,-1.06),(0,.56,-1.42),.10,.04)],foreP=[((.20,.76,.38),(.215,.54,.33),.12,.09)],foreshinP=[((.215,.46,.32),(.215,.26,.38),.08,.055)],forefootP=[((.215,.15,.41),(.215,.05,.5),.06,.07)],
      hindP=[((.19,.74,-.42),(.205,.58,-.34),.15,.10)],hindshinP=[((.205,.48,-.36),(.205,.32,-.53),.075,.05)],hindfootP=[((.205,.20,-.56),(.205,.05,-.44),.05,.06)])
    b=Beast('briarwolf',J,Pa,caps);rng=np.random.default_rng(3)
    back,side,pale,warm,nail,gum=H('#211f2e'),H('#625a68'),H('#f3dfb6'),H('#b0602f'),H('#1d1a22'),H('#6d2631')
    c=Clay((0,-.02,-1.6),(.62,1.62,1.5),h)
    c.ell((0,.80,.30),(.255,.33,.36),side).ell((0,1.0,.24),(.155,.18,.30),back,.12).ell((0,.80,-.10),(.18,.20,.36),side,.12).ell((0,.86,-.40),(.19,.21,.27),side,.10)
    c.rope([(0,.94,.44,.25),(0,1.07,.66,.20),(0,1.16,.84,.155)],side,.10)
    # skull: broad brow, sharp stop, long heavy muzzle
    c.ell((0,1.215,.90),(.165,.135,.19),back,.05).ell((.10,1.15,.90),(.085,.095,.14),side,.05).rope([(0,1.185,1.0,.105),(0,1.150,1.18,.078),(0,1.135,1.33,.060)],side*1.1,.05)
    c.ell((.052,1.130,1.26),(.040,.046,.11),pale,.03).ell((0,1.225,1.10),(.036,.03,.16),back,.03)
    
    c.ell((.093,1.216,1.060),(.044,.022,.040),H('#0f0c12'),.02,cut=True,rot=(0,0,.35))
    c.ell((0,1.155,1.385),(.046,.036,.034),nail,.015).ell((.026,1.145,1.415),(.013,.010,.014),nail*.3,.008,cut=True)
    c.ell((0,1.055,1.15),(.062,.030,.24),gum,.02,cut=True)
    c.rope([(.045,1.112,1.36,.010),(.085,1.105,1.22,.013),(.098,1.098,1.06,.014),(.10,1.11,.97,.006)],nail,.010)
    for i in range(3):c.rope([(.028+.012*i,1.205-.012*i,1.27-.035*i,.007),(.066+.01*i,1.175-.010*i,1.29-.04*i,.006)],back*.6,.006)
    # legs
    c.ell((.185,.77,.37),(.125,.25,.19),side,.06).rope([(.20,.70,.37,.115),(.215,.50,.31,.080),(.215,.36,.345,.060),(.215,.21,.40,.056),(.215,.09,.41,.058)],side,.05,tip=pale*.9);paw(c,.215,.40,.0,1.12,pale*.9,nail)
    c.ell((.165,.76,-.42),(.125,.24,.21),side,.06).rope([(.19,.68,-.40,.13),(.205,.53,-.31,.095),(.205,.40,-.44,.060),(.205,.275,-.575,.048),(.205,.15,-.545,.046),(.205,.07,-.51,.050)],side,.05,tip=pale*.9);paw(c,.205,-.54,.0,1.0,pale*.9,nail)
    c.rope([(0,.94,-.58,.07),(0,.90,-.80,.085),(0,.80,-1.02,.105),(0,.66,-1.24,.095),(0,.54,-1.42,.03)],side,.05,tip=back)
    def zone(p):
        x,y,z=p
        if z>1.0 or y<.16:return 0
        if y<.45:return .075
        if z>.80:return .058
        if z<-.62:return .075
        return .070 if z>.15 else .082
    def fur(p,n):
        x,y,z=p;top=sm(.80,1.05,y);bel=sm(.80,.58,y)
        if z>.80 and y>1.27 or abs(n[0])<.2 and n[1]<-.8 and z<.2:return None
        if y<.45:
            if (n[2]>.2 ) or y<.2:return None
            return dict(d=(0,-1,-.45),L=.11,w=.026,col=side*.8,tip=pale*.8,lift=.35,order=-y,keep=.4)
        if z<-.62:return dict(d=(0,-.45,-1),L=.24,w=.046,col=side*.85 if y>.7 else back,tip=pale if n[1]<-.1 or z<-1.2 else side*1.3,lift=.45,order=z,keep=.42)
        if z>.80:return dict(d=(.55,-.45,-1),L=.15,w=.034,col=side,tip=pale if y<1.2 else side*1.3,lift=.5,order=-z,keep=.6)
        if z>.12:
            k=sm(.12,.4,z);L=.20+.11*k*(.4+sm(1.0,.75,y))*(1-.45*sm(.62,.5,y));col=back*(top)+side*(1-top);tip=(back*1.7)*top+(warm*1.25 if y>.72 else pale)*(1-top)
            return dict(d=(.25*np.sign(x),-.75+.35*top,-1.0),L=L,w=.050+.012*k,col=col*.85,tip=tip,lift=.55 if top>.5 else .42,order=-z,sag=.2,keep=.45)
        if x<.05 and y>.95:return dict(d=(0,.1,-1),L=.24,w=.05,col=back*.8,tip=back*1.9,lift=.9,order=-z,sag=-.1,keep=0)
        return dict(d=(.05,-.5,-1),L=.13-.04*bel,w=.040,col=(back*top+side*(1-top)*(1-bel)+pale*.8*bel)*.9,tip=(back*1.6*top+side*1.35*(1-top)*(1-bel)+pale*bel),lift=.28,order=-z,keep=.22)
    c.ell((0,.52,-.14),(.3,.13,.26),pale,.05,cut=True);c.shell(lambda c:.020*sm(.40,.55,c.ax[1])[None,:,None]*sm(1.02,.86,c.ax[2])[None,None,:]);print('clumps',c.scatter(rng,zone,fur))
    # ears, laid back a little, and the scowl
    c.rope([(.105,1.27,.86,.055),(.150,1.38,.835,.056),(.185,1.47,.79,.038),(.205,1.55,.74,.004)],back*1.1,.02,((.3,.0,1),.42),comb=.03).rope([(.112,1.31,.892,.030),(.152,1.39,.866,.034),(.184,1.47,.812,.018),(.198,1.51,.780,.003)],H('#6d4a4c'),.010,((.3,0,1),.42))
    c.rope([(.016,1.236,1.085,.026),(.070,1.272,1.052,.036),(.135,1.318,.965,.036),(.180,1.355,.85,.022),(.21,1.37,.74,.003)],back*.7,.014,((0,1,.5),.7),tip=back*1.6)
    # hackles along the spine and a beard under the throat
    for i in range(9):
        z=.52-.115*i;y=1.13-.02*i if i<4 else 1.05-.022*(i-4);L=.26-.012*i
        c.lock([(0,y-.10,z+.05,.05),(0,y,z-.02,.052),(0,y+L*.40,z-L*.55,.034),(0,y+L*.52,z-L*1.05,.003)],back*.75,.014,((1,0,0),.55),back*2.0)
    for i in range(5):
        z=.72-.085*i;y=.95-.095*i;c.lock([(.03,y+.05,z,.045),(.03,y-.05,z+.03,.05),(.02,y-.17,z-.02,.03),(.01,y-.27,z-.09,.003)],pale*.75,.014,((0,.4,1),.6),pale*1.15)
    b.clay(c)
    j=Clay((0,.90,.85),(.2,1.2,1.5),h*.6);JW=(0,0,0)
    j.rope([(0,1.075,.93,.060),(0,1.030,1.10,.054),(0,1.000,1.26,.044),(0,1.000,1.33,.034)],side*.9,.03).rope([(.070,1.10,.93,.04),(.066,1.052,1.06,.032),(.045,1.022,1.24,.024),(.02,1.02,1.33,.018)],nail,.02)
    j.ell((0,1.075,1.13),(.040,.034,.21),gum,.015,cut=True).ell((0,1.030,1.16),(.030,.014,.15),H('#b4505c'),.01)
    for i in range(4):z=1.24-.09*i;j.rope([(.02,.995+.012*i,z,.026),(.02,.955+.014*i,z-.05,.024),(.012,.915+.02*i,z-.13,.002)],pale*.7,.01,((0,1,.3),.6),tip=pale)
    b.clay(j,w={'jaw':1},tris=260,dens=1.3)
    head={'head':1};jaw={'jaw':1}
    tooth(b,(.052,1.118,1.335),(0,-1,.06),.115,.017,head,bend=(0,0,-.12))
    for i,(x,z,L) in enumerate(((.022,1.372,.04),(.066,1.27,.045),(.074,1.21,.055),(.080,1.15,.045),(.084,1.09,.04))):tooth(b,(x,1.108,z),(0,-1,0),L,.012,head)
    tooth(b,(.036,1.02,1.325),(.0,1,.05),.095,.015,jaw,bend=(0,0,-.1))
    for x,z,L in((.052,1.24,.04),(.058,1.17,.045),(.064,1.10,.04)):tooth(b,(x,1.035,z),(0,1,0),L,.011,jaw)
    orb(b,(.099,1.216,1.046),.024,H('#ffb32a',1.7),head,glow=1,sz=(1.35,.62,1),tris=36)
    # brambles: two great thorned antlers break from the shoulders, runners bind the chest
    bark=H('#5b3f2c');bd={'body':1};th=lambda n,L,s=0:[(.12+.8*i/(n-1),s+i*2.3,L*(1-.45*i/(n-1))) for i in range(n)]
    vine(b,[(.06,.90,.30),(.15,1.13,.22),(.27,1.34,.05),(.33,1.50,-.20),(.26,1.60,-.42)],.046,bark,bd,th(9,.12),tris=110)
    vine(b,[(.22,1.27,.13),(.36,1.36,.10),(.47,1.49,.0),(.49,1.62,-.13)],.030,bark,bd,th(6,.085,1),tris=60)
    vine(b,[(.10,.98,-.02),(.17,1.13,-.14),(.23,1.24,-.32),(.20,1.30,-.50)],.032,bark,bd,th(6,.085,2),tris=60)
    vine(b,[(.03,1.13,.10),(.20,1.06,.12),(.315,.90,.16),(.325,.70,.13),(.24,.52,.10),(.05,.46,.14)],.028,bark,bd,th(8,.07),tris=90)
    vine(b,[(.05,1.08,-.16),(.19,1.0,-.12),(.25,.84,-.06),(.23,.66,-.08),(.12,.56,-.10)],.022,bark,bd,th(6,.055,1),tris=60)
    for i in range(13):
        u=rng.random();A=[((.27,1.34,.05),(.33,1.50,-.20)),((.36,1.36,.10),(.49,1.62,-.13)),((.17,1.13,-.14),(.23,1.24,-.32)),((.20,1.06,.12),(.325,.80,.15))][i%4];p=np.array(A[0])*(1-u)+np.array(A[1])*u
        leaf(b,p,(rng.random()-.2,rng.random()-.4,-.6*rng.random()-.2),(rng.random()-.5,1,rng.random()-.5),.10+.05*rng.random(),[H('#a8542a'),H('#c98a2c'),H('#6f7f34')][i%3],bd)
    return b,(0,.80,0),4.6
def legcaps(F,Hd,rf=(.12,.09,.07),rh=(.15,.09,.06)):
    """Joint positions and reach for a four-legged frame. F and Hd are (hip, knee, ankle, toe)."""
    c=lambda a,b_,r0,r1:[(a,b_,r0,r1)]
    J=dict(foreP=F[0],foreshinP=F[1],forefootP=F[2],hindP=Hd[0],hindshinP=Hd[1],hindfootP=Hd[2]);P=dict(foreP=None,foreshinP='foreP',forefootP='foreshinP',hindP=None,hindshinP='hindP',hindfootP='hindshinP');mix=lambda a,b_,t:tuple(np.array(a)*(1-t)+np.array(b_)*t)
    C={}
    for n,L,r in(('fore',F,rf),('hind',Hd,rh)):
        C[n+'P']=c(L[0],mix(L[0],L[1],.8),r[0],r[1]);C[n+'shinP']=c(mix(L[1],L[2],.18),mix(L[1],L[2],.8),r[1],r[2]);C[n+'footP']=c(mix(L[2],L[3],.3),L[3],r[2],r[2]*1.2)
    return J,P,C
def cairnmaw(h=.0105):
    F=((.42,.848,.38),(.46,.50,.33),(.47,.22,.42),(.47,.05,.54));Hd=((.29,.848,-.48),(.32,.42,-.38),(.31,.20,-.58),(.31,.05,-.46))
    J,Pa,caps=legcaps(F,Hd,(.21,.16,.15),(.2,.13,.10))
    J=dict(body=(0,.86,0),head=(0,1.0,.62),jaw=(0,.96,.98),tail=(0,.90,-.74),shard=(0,.72,.74),**J);Pa=dict(body=None,head='body',jaw='head',tail='body',shard='body',**Pa)
    caps.update(body=[((0,1.05,.30),(0,.84,-.5),.46,.30),((0,1.35,.15),(0,1.3,.0),.3,.25)],head=[((0,1.08,.86),(0,1.05,1.4),.30,.16)],jaw=[((0,.80,1.05),(0,.76,1.4),.16,.14)],tail=[((0,.84,-.86),(0,.62,-1.3),.12,.08)],shard=[((0,-5,0),(0,-6,0),.01,.01)])
    b=Beast('cairnmaw',J,Pa,caps);rng=np.random.default_rng(8)
    dark,mid,ember,nail,gum=H('#3d3340'),H('#57454e'),H('#8a4a2a'),H('#b9b2a2'),H('#4a1414');gran,slate,pale,moss=H('#858490'),H('#565664'),H('#b9b3a0'),H('#6f8a35');hot=lava('#ff8a1c',1.4,1.5)
    c=Clay((0,-.02,-1.5),(.95,1.95,1.8),h)
    c.ell((0,1.05,.30),(.47,.45,.45),mid).ell((0,1.34,.12),(.32,.24,.38),dark,.15).ell((0,.86,-.15),(.34,.34,.45),mid,.15).ell((0,.84,-.50),(.31,.33,.32),mid,.12).rope([(0,1.12,.50,.36),(0,1.08,.86,.29)],mid,.12)
    # more mouth than head
    c.ell((0,1.12,1.02),(.30,.20,.27),mid*1.25,.08).ell((0,1.06,1.34),(.225,.125,.27),mid*1.25,.08).ell((.20,1.06,1.02),(.12,.15,.2),mid,.06).ell((0,1.10,1.56),(.09,.055,.06),H('#15121a'),.03).ell((.045,1.09,1.61),(.024,.018,.03),H('#050406'),.01,cut=True)
    c.ell((0,.935,1.22),(.20,.075,.42),gum,.03,cut=True).ell((0,.94,1.0),(.17,.10,.20),hot,.02,cut=True)
    c.rope([(.05,.99,1.57,.022),(.15,.97,1.48,.030),(.205,.955,1.30,.032),(.235,.95,1.10,.03),(.24,.99,.94,.012)],H('#17131a'),.02)
    c.ell((.165,1.155,1.215),(.062,.034,.05),H('#0a070a'),.02,cut=True,rot=(0,0,.3))
    for i in range(4):c.rope([(.06+.02*i,1.17-.012*i,1.42-.05*i,.012),(.15+.015*i,1.11-.012*i,1.45-.06*i,.010)],dark*.6,.012)
    # arms like tree trunks, boulder fists
    c.ell((.43,.98,.36),(.22,.36,.27),mid,.10).rope([(.43,.80,.37,.20),(.46,.50,.33,.155),(.47,.34,.38,.135),(.47,.20,.44,.14),(.47,.10,.46,.14)],mid,.08,tip=dark);paw(c,.47,.42,0,1.95,dark,nail,4,1.25)
    c.ell((.27,.80,-.50),(.19,.32,.28),mid,.10).rope([(.29,.66,-.48,.18),(.32,.42,-.39,.135),(.315,.30,-.50,.10),(.31,.19,-.585,.085),(.31,.09,-.55,.09)],mid,.07,tip=dark);paw(c,.31,-.58,0,1.6,dark,nail,4,1.2)
    c.rope([(0,.90,-.72,.14),(0,.84,-.92,.13),(0,.70,-1.14,.11),(0,.60,-1.3,.05)],mid,.08)
    c.shell(lambda c:.026*sm(.30,.5,c.ax[1])[None,:,None]*sm(1.10,.9,c.ax[2])[None,None,:])
    def zone(p):
        if p[2]>1.12 or p[1]<.26:return 0
        return .085 if p[2]>.80 else .108
    def fur(p,n):
        x,y,z=p;top=sm(1.0,1.4,y);low=sm(.75,.5,y)
        if p[2]>.95 and (y>1.20 or n[1]<-.5 or y<1.0):return None
        if y<.5 and abs(x)>.2:
            if n[2]>.3:return None
            return dict(d=(.1,-1,-.4),L=.17,w=.045,col=mid*.7,tip=ember*.8,lift=.35,order=-y,keep=.3)
        if z>.80:return dict(d=(.7,-.5,-1),L=.24,w=.055,col=mid*.8,tip=ember*1.1,lift=.5,order=-z,keep=.6)
        if z>.1:return dict(d=(.3,-.85+.3*top,-.9),L=.34,w=.072,col=dark*top+mid*.8*(1-top),tip=mid*1.5*top+ember*1.15*(1-top),lift=.5,order=-z,sag=.2,keep=.42)
        return dict(d=(.05,-.6,-1),L=.24,w=.062,col=(dark*top+mid*.8*(1-top)),tip=mid*1.6*(1-low)+ember*low,lift=.35,order=-z,keep=.25)
    print('clumps',c.scatter(rng,zone,fur))
    for i in range(6):z=.86-.07*i;y=.80-.075*i;c.lock([(.06,y+.1,z,.07),(.06,y-.04,z+.03,.07),(.05,y-.18,z-.03,.045),(.03,y-.30,z-.12,.004)],mid*.7,.02,((0,.4,1),.6),ember*1.3)
    b.clay(c)
    j=Clay((0,.45,.8),(.4,1.1,1.75),h*.75)
    j.ell((0,.80,1.10),(.235,.115,.26),mid*1.2,.05).ell((0,.755,1.36),(.195,.095,.21),mid*1.2,.06).rope([(.22,.90,.99,.07),(.225,.845,1.14,.055),(.19,.80,1.36,.05),(.09,.79,1.52,.045),(.0,.79,1.555,.045)],H('#17131a'),.03)
    j.ell((0,.875,1.24),(.155,.075,.27),gum,.025,cut=True).ell((0,.90,1.02),(.15,.09,.14),hot,.02,cut=True).ell((0,.815,1.24),(.075,.030,.20),H('#a03a34'),.02)
    for i in range(5):z=1.50-.09*i;j.lock([(.045,.70,z,.05),(.05,.63,z-.03,.048),(.04,.54,z-.10,.03),(.03,.46,z-.2,.003)],mid*.7,.02,((0,1,.3),.6),ember*1.3)
    b.clay(j,w={'jaw':1},tris=420,dens=1.2)
    hd,jw,bd={'head':1},{'jaw':1},{'body':1}
    for x,z,L,r in((.045,1.555,.10,.024),(.115,1.525,.21,.040),(.172,1.44,.11,.028),(.195,1.35,.13,.030),(.210,1.26,.11,.028),(.222,1.17,.12,.028)):tooth(b,(x,.955,z),(.02,-1,.05),L,r,hd,bend=(0,0,-.12))
    for x,z,L,r in((.05,1.525,.10,.024),(.125,1.49,.27,.044),(.165,1.40,.11,.028),(.185,1.30,.12,.028),(.20,1.20,.10,.026)):tooth(b,(x,.80,z),(.10,1,.12),L,r,jw,bend=(.1,0,-.15))
    orb(b,(.176,1.150,1.245),.036,H('#ffb32a',1.7),hd,glow=1.4,sz=(1.25,.6,1),tris=36)
    # standing stones: the tallest over the withers, a crown of plates on the skull
    def rocks(w,lo,hi,fn,tris,full=False,hh=1.0,name='rock'):
        k=Clay(lo,hi,h*hh,full);fn(k);b.clay(k,'rock',w=w,half=not full,tris=tris,name=name,dens=1.0)
    def spine(k):
        for x,y,z,X,Y,Z,w,d,co in((0,1.36,.36,.02,2.05,.24,.150,.105,gran),(-.10,1.40,.12,-.22,2.28,-.10,.165,.115,pale),(.13,1.32,-.08,.28,1.98,-.28,.135,.10,gran),(-.09,1.16,-.30,-.20,1.70,-.52,.12,.09,slate),(.06,1.06,-.50,.13,1.46,-.74,.10,.08,pale),(-.02,.98,-.68,-.05,1.26,-.92,.08,.07,gran)):
            a,e=np.array([x,y-.12,z]),np.array([X,Y,Z]);k.slab(a,e,w,d,co,rng,foot=moss,taper=.72)
            u=nrm(e-a);fz=nrm(np.array([0,0,1])-u*u[2]);sx=np.cross(u,fz)
            for q,t in enumerate((.42,.54,.66)):
                p=a+(e-a)*t+fz*d*(1-.28*t)*.98;o=sx*w*.38*(1-.25*t);k.rope([(*(p-o*(1 if q!=1 else .2)),.011),(*(p+u*.05*(1 if q%2 else -1)),.013),(*(p+o*(1 if q!=1 else .6)),.011)],hot,.006)
    rocks(bd,(-.6,.8,-1.2),(.6,2.5,.7),spine,900,True,1.1)
    def flank(k):
        for a,e,w,d,co in(((.30,1.25,.22),(.60,1.84,.06),.12,.09,gran),((.36,1.10,-.02),(.70,1.54,-.20),.10,.08,slate),((.26,.96,-.34),(.50,1.32,-.54),.085,.07,pale)):k.slab(a,e,w,d,co,rng,foot=moss,taper=.7)
        k.slab((.40,1.19,.40),(.56,1.31,.42),.19,.22,slate,rng,taper=.9).slab((.46,1.27,.38),(.60,1.38,.40),.15,.17,gran,rng,taper=.9).slab((.52,1.35,.37),(.62,1.44,.38),.10,.12,pale,rng,taper=.85,foot=moss)
    rocks(bd,(0,.8,-.8),(1.0,2.0,.8),flank,400)
    def crown(k):
        k.slab((.0,1.22,1.00),(.0,1.40,.90),.19,.14,gran,rng,taper=.75,foot=moss).slab((.0,1.16,1.30),(.0,1.28,1.24),.10,.13,pale,rng,taper=.8)
        k.slab((.06,1.215,1.30),(.29,1.28,1.05),.055,.06,slate,rng,face=(0,1,.4),taper=.9).slab((.20,1.20,.98),(.42,1.52,.86),.085,.07,gran,rng,taper=.4)
        k.rope([(.26,1.12,.98,.085),(.43,1.16,1.02,.085),(.52,1.10,1.20,.065),(.50,1.04,1.40,.042),(.42,1.02,1.56,.004)],slate,.01,tip=pale*1.2)
    rocks(hd,(0,.9,.7),(.7,1.7,1.7),crown,400,hh=.9)
    def gaunt(k):
        for q in range(4):
            a=-.6+q*.95;o=np.array([math.sin(a),0,math.cos(a)]);p=np.array([.465,0,.37]);k.slab(p+o*.135+[0,.24,.03],p+o*.185+[0,.50,-.03],.085,.045,(gran,slate,pale,gran)[q],rng,face=o,taper=.95,foot=moss if q==1 else None)
        k.slab((.56,.46,.32),(.74,.74,.24),.065,.055,pale,rng,taper=.5)
        k.rope([(.36,.40,.51,.012),(.46,.34,.565,.018),(.57,.42,.50,.012)],hot,.006)
    rocks({'foreshinP':1},(0,.1,0),(.9,.9,.8),gaunt,300,hh=.9)
    def tailr(k):
        for i in range(4):t=i/3;y=.90-.28*t**1.2;z=-.84-.44*t;k.slab((0,y,z),(0,y+.17-.03*i,z-.09),.12-.018*i,.06,(slate,gran,pale,gran)[i],rng,taper=.7)
        k.slab((0,.62,-1.22),(0,.74,-1.52),.11,.09,pale,rng,taper=.6)
    rocks({'tail':1},(0,.4,-1.8),(.3,1.3,-.6),tailr,150)
    # the first shard, alight in its chest
    def gem(k):
        k.slab((0,.50,.76),(0,.98,.84),.10,.075,lava('#ffb02a',1.5,1.6),rng,taper=.7,chips=8).slab((.10,.56,.76),(.17,.80,.80),.045,.04,lava('#ff8a1c',1.4,1.4),rng,taper=.6)
    k=Clay((0,.4,.5),(.4,1.2,1.1),h*.8);gem(k);b.clay(k,'gem',w={'shard':1},tris=120,name='gemrock',dens=.8)
    k=Clay((0,.4,.4),(.5,1.2,1.1),h*.9)
    for i in range(3):k.rope([(.36,1.02-.15*i,.66,.05),(.27,.98-.15*i,.82-.02*i,.05),(.16,.94-.15*i,.87-.03*i,.03),(.12,.93-.15*i,.86-.03*i,.006)],(slate,gran,slate)[i],.01,tip=pale)
    b.clay(k,'rock',w=bd,tris=200,name='rock')
    return b,(0,.95,.05),6.2
if __name__=='__main__':
    n=sys.argv[1];t=int(sys.argv[2]) if len(sys.argv)>2 else 5600
    b,at,dist=globals()[n](*([.014] if 'draft' in sys.argv else ([.0065] if n=='briarwolf' else [])))
    if 'draft' in sys.argv:preview(b,None,at,dist,high=True)
    else:o=cook(b,t//2);preview(b,o,at,dist)
