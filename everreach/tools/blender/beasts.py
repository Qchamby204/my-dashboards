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
def goldmane(h=.0065):
    F=((.20,.788,.38),(.22,.50,.31),(.22,.20,.39),(.22,.05,.48));Hd=((.19,.788,-.42),(.21,.53,-.30),(.21,.27,-.58),(.21,.05,-.46))
    J,Pa,caps=legcaps(F,Hd,(.12,.095,.075),(.15,.10,.055));J=dict(body=(0,.80,0),head=(0,1.04,.56),jaw=(0,1.10,.93),tail=(0,.94,-.62),tail2=(0,.70,-1.0),**J);Pa=dict(body=None,head='body',jaw='head',tail='body',tail2='tail',**Pa)
    caps.update(body=[((0,.82,.32),(0,.84,-.45),.27,.20),((0,1.0,.30),(0,1.0,-.1),.15,.1)],head=[((0,1.10,.70),(0,1.18,.9),.24,.18),((0,1.14,.95),(0,1.13,1.25),.12,.09)],jaw=[((0,1.04,1.0),(0,1.0,1.22),.05,.05)],tail=[((0,.90,-.68),(0,.74,-.94),.05,.05)],tail2=[((0,.66,-1.04),(0,.66,-1.45),.05,.08)])
    b=Beast('goldmane',J,Pa,caps);rng=np.random.default_rng(5)
    hide,lite,dark,gold,pale,nail,gum=H('#b8783a'),H('#d9a45c'),H('#7a2f18'),H('#ffb52e'),H('#f6e2b8'),H('#2a1a18'),H('#7a2a30')
    c=Clay((0,-.02,-1.75),(.75,1.75,1.4),h)
    c.ell((0,.82,.28),(.245,.31,.38),hide).ell((0,.99,.22),(.15,.15,.30),hide,.12).ell((0,.78,-.12),(.185,.20,.38),hide,.12).ell((0,.84,-.42),(.19,.22,.27),hide,.10).ell((0,.62,-.05),(.12,.09,.40),pale,.08)
    c.rope([(0,.94,.42,.26),(0,1.07,.66,.23),(0,1.17,.84,.18)],hide,.10)
    # a broad, blunt face with a heavy nose bridge
    c.ell((0,1.20,.90),(.180,.150,.19),lite,.05).ell((.115,1.13,.94),(.085,.085,.12),lite,.05).rope([(0,1.20,1.02,.085),(0,1.165,1.24,.062)],lite,.05).ell((.052,1.112,1.185),(.066,.054,.095),lite*.6+pale*.4,.05).ell((0,1.165,1.285),(.058,.036,.032),nail,.015).rope([(0,1.15,1.31,.010),(0,1.10,1.30,.008)],nail,.006)
    c.ell((.10,1.222,1.052),(.046,.022,.040),H('#120a08'),.018,cut=True).rope([(.02,1.250,1.09,.026),(.085,1.278,1.06,.034),(.150,1.290,.97,.024)],lite*1.15,.02)
    c.ell((0,1.050,1.10),(.075,.032,.20),gum,.02,cut=True).rope([(.03,1.062,1.285,.014),(.105,1.056,1.18,.018),(.125,1.055,1.03,.016)],nail,.012)
    for i in range(3):c.ell((.075+.012*i,1.118-.012*i,1.262-.022*i),(.006,.006,.006),nail,.003)
    c.ell((.165,1.335,.90),(.058,.062,.026),hide,.02).ell((.167,1.335,.925),(.038,.042,.02),dark*.6,.012)
    c.ell((.185,.77,.37),(.125,.25,.19),hide,.06).rope([(.20,.70,.37,.120),(.22,.50,.31,.090),(.22,.36,.345,.072),(.22,.21,.39,.068),(.22,.09,.40,.066)],hide,.05,tip=lite);paw(c,.22,.38,0,1.35,lite,nail)
    c.ell((.165,.76,-.42),(.125,.24,.21),hide,.06).rope([(.19,.68,-.40,.13),(.21,.53,-.31,.10),(.21,.40,-.44,.068),(.21,.275,-.575,.054),(.21,.15,-.545,.052),(.21,.07,-.51,.055)],hide,.05,tip=lite);paw(c,.21,-.55,0,1.2,lite,nail)
    c.rope([(0,.94,-.58,.055),(0,.88,-.78,.045),(0,.70,-1.0,.040),(0,.62,-1.24,.036),(0,.70,-1.45,.03)],hide,.05)
    for i in range(3):z=.02-.16*i;c.rope([(.05,1.0,z,.004),(.19,.90,z-.03,.012),(.225,.76,z-.02,.003)],dark*1.1,.012)
    c.shell(lambda c:.018*sm(.62,.75,c.ax[1])[None,:,None]*sm(.18,.35,c.ax[2])[None,None,:]*sm(1.02,.9,c.ax[2])[None,None,:])
    def zone(p):
        if .28<p[2]<.93 and p[1]>.58:return .070
        if p[2]<-1.22:return .06
        return 0
    def fur(p,n):
        x,y,z=p
        if z<-1.2:return dict(d=(x*3,.35,-1),L=.26,w=.052,col=dark,tip=gold*.8,lift=.25,order=-z,keep=.7)
        if z>.84 and (abs(x)<.12 and y>1.0) or x<.10 and y>1.25 and z>.78:return None
        r=np.array([x,y-1.02,0]);r=r/(np.linalg.norm(r)+1e-6);f=sm(.35,.85,z);front=sm(.62,.80,z)
        return dict(d=r*(.75+.4*f)+np.array([0,-.35,-.95+.2*f]),L=.25+.06*f+.07*(r[1]<0),w=.058+.010*f,col=(H('#a8601c') if front>.5 else dark*1.1),tip=(H('#f2ac34') if front>.5 else H('#c4541a')),lift=.75*f+.35,order=z,sag=.12,keep=.62)
    print('clumps',c.scatter(rng,zone,fur));b.clay(c)
    j=Clay((0,.88,.85),(.2,1.2,1.4),h*.8);j.rope([(0,1.045,.93,.070),(0,1.000,1.10,.066),(0,.985,1.22,.054)],lite,.03).rope([(.085,1.06,.95,.04),(.082,1.03,1.08,.032),(.045,1.012,1.25,.022)],nail,.02).ell((0,1.045,1.08),(.052,.034,.19),gum,.015,cut=True).ell((0,1.01,1.10),(.036,.016,.13),H('#c0606a'),.01)
    for i in range(4):z=1.21-.05*i;j.lock([(.022*(i%2+.4),.955,z,.036),(.02,.89,z-.02,.034),(.012,.80,z-.07,.003)],gold*.7,.012,((0,.3,1),.6),H('#ffe08a'))
    b.clay(j,w={'jaw':1},tris=240,dens=1.3);hd,jw={'head':1},{'jaw':1}
    tooth(b,(.058,1.07,1.265),(0,-1,.03),.105,.018,hd,bend=(0,0,-.12));tooth(b,(.042,1.02,1.225),(0,1,.05),.08,.016,jw)
    for x,z in((.02,1.29),(.085,1.17),(.092,1.11)):tooth(b,(x,1.062,z),(0,-1,0),.035,.011,hd)
    orb(b,(.104,1.224,1.040),.025,H('#ffc12a',1.7),hd,glow=1,sz=(1.25,.46,1),tris=36)
    return b,(0,.82,0),4.6

def boar(name,h,coal):
    F=((.24,.668,.34),(.25,.40,.30),(.25,.17,.34),(.25,.04,.38));Hd=((.22,.668,-.42),(.235,.44,-.34),(.235,.20,-.50),(.235,.04,-.46))
    J,Pa,caps=legcaps(F,Hd,(.14,.085,.055),(.15,.09,.05));J=dict(body=(0,.68,0),head=(0,.80,.50),jaw=(0,.63,.86),tail=(0,.86,-.66),**J);Pa=dict(body=None,head='body',jaw='head',tail='body',**Pa)
    caps.update(body=[((0,.82,.25),(0,.78,-.45),.36,.27),((0,1.1,.25),(0,1.05,0),.25,.2)],head=[((0,.80,.72),(0,.74,1.0),.23,.14),((0,.70,1.05),(0,.66,1.3),.11,.10)],jaw=[((0,.56,.92),(0,.55,1.2),.07,.05)],tail=[((0,.82,-.74),(0,.66,-.86),.03,.03)])
    b=Beast(name,J,Pa,caps);rng=np.random.default_rng(11 if coal else 6)
    if coal:hide,dark,tip_,skin,nail,crest=H('#3b3236'),H('#1d171c'),H('#6b5a58'),H('#4a3a3c'),H('#17120f'),lava('#ff6a14',1.3,1.2)
    else:hide,dark,tip_,skin,nail,crest=H('#7a3a22'),H('#3a1c1a'),H('#c9742e'),H('#a05c4c'),H('#241a1c'),H('#e8923a')
    c=Clay((0,-.02,-1.15),(.72,1.75,1.55),h)
    c.ell((0,.84,.22),(.33,.36,.40),hide).ell((0,1.08,.18),(.19,.22,.32),dark,.14).ell((0,.76,-.18),(.29,.29,.36),hide,.14).ell((0,.76,-.46),(.26,.27,.26),hide,.12).ell((0,.56,-.05),(.2,.10,.42),skin*.9,.1)
    c.rope([(0,.88,.46,.31),(0,.84,.70,.245),(0,.80,.86,.19)],hide,.12)
    c.rope([(0,.80,.90,.165),(0,.74,1.08,.115),(0,.70,1.26,.092)],hide*1.1,.07).ell((.12,.76,.90),(.10,.13,.14),hide,.06).ell((0,.70,1.345),(.098,.082,.034),skin,.025).ell((.040,.705,1.378),(.022,.030,.02),H('#1a0c0c'),.008,cut=True)
    for i in range(4):c.rope([(.0,.835-.022*i,1.06+.05*i,.012),(.075,.80-.022*i,1.07+.05*i,.010)],hide*.75,.012)
    c.ell((.128,.862,1.015),(.040,.024,.036),H('#0c0606'),.018,cut=True).rope([(.05,.895,1.06,.024),(.115,.915,1.03,.034),(.185,.920,.93,.022)],dark,.02)
    c.ell((0,.605,1.08),(.085,.030,.22),H('#5a1a1c'),.02,cut=True).ell((.10,.64,1.20),(.05,.045,.07),skin,.03)
    c.ell((.22,.70,.33),(.125,.25,.18),hide,.07).rope([(.24,.62,.33,.125),(.25,.40,.30,.085),(.25,.18,.34,.056),(.25,.08,.35,.058)],hide,.05,tip=dark)
    c.ell((.19,.70,-.43),(.13,.25,.21),hide,.07).rope([(.22,.58,-.40,.13),(.235,.44,-.35,.095),(.235,.30,-.44,.058),(.235,.19,-.50,.046),(.235,.08,-.48,.052)],hide,.05,tip=dark)
    for x,z in((.25,.38),(.235,-.45)):
        for q in(-1,1):c.rope([(x+q*.028,.075,z-.03,.040),(x+q*.034,.022,z+.035,.034),(x+q*.030,.014,z+.075,.014)],nail,.006)
    c.rope([(0,.90,-.62,.045),(0,.84,-.74,.026),(.0,.72,-.82,.018),(0,.62,-.84,.012)],hide,.03)
    c.shell(lambda c:.022*sm(.40,.6,c.ax[1])[None,:,None]*sm(.98,.86,c.ax[2])[None,None,:])
    def zone(p):
        if p[1]<.42 or p[2]>.98:return 0
        return .080 if p[2]>.55 else .092
    def fur(p,n):
        x,y,z=p;top=sm(.85,1.15,y);low=sm(.72,.5,y)
        if n[1]<-.7:return None
        if coal and top>.4 and z<.6:return None
        if z>.70:return dict(d=(.7,-.35,-1),L=.19,w=.045,col=hide*.8,tip=tip_*1.1,lift=.6,order=-z,keep=.55)
        return dict(d=(.12,-.55+.4*top,-1),L=.20+.07*sm(.0,.4,z),w=.050,col=(dark*top+hide*(1-top))*.95,tip=(tip_*(.75+.4*top)),lift=.42,order=-z,keep=.34)
    print('clumps',c.scatter(rng,zone,fur))
    # the razor crest from brow to rump
    for i in range(10):
        z=.80-.13*i;y=[1.0,1.12,1.22,1.27,1.27,1.22,1.14,1.06,1.00,.95][i];L=[.22,.30,.36,.38,.36,.32,.28,.24,.20,.16][i];x=.022*(i%2)
        c.lock([(x,y-.12,z+.05,.055),(x,y+.02,z-.02,.055),(x*1.6,y+L*.5,z-L*.42,.034),(x*2,y+L*.72,z-L*.9,.004)],dark*(.9 if not coal else .8),.014,((1,0,0),.6),crest)
    c.lock([(0,.66,-.83,.03),(0,.56,-.85,.04),(0,.42,-.88,.004)],dark,.01,((1,0,0),.8),tip_)
    c.rope([(.115,.965,.86,.050),(.175,1.07,.83,.052),(.225,1.17,.76,.030),(.25,1.23,.70,.004)],hide,.02,((.5,0,1),.4)).rope([(.125,.99,.885,.028),(.182,1.075,.86,.032),(.222,1.15,.79,.016)],skin*.7,.01,((.5,0,1),.4))
    b.clay(c);hd,jw,bd={'head':1},{'jaw':1},{'body':1}
    j=Clay((0,.42,.8),(.2,.75,1.4),h*.8);j.rope([(0,.585,.90,.085),(0,.555,1.08,.066),(0,.550,1.22,.048)],hide,.03).ell((0,.605,1.08),(.058,.030,.18),H('#5a1a1c'),.012,cut=True)
    for i in range(4):z=1.18-.07*i;j.lock([(.03,.52,z,.036),(.03,.46,z-.03,.034),(.02,.37,z-.09,.003)],hide*.8,.012,((0,1,.3),.6),tip_)
    b.clay(j,w={'jaw':1},tris=200,dens=1.2)
    iv=H('#f2e2bd')
    def tusk(P,r,w,t=70):
        b.part(lambda B:tube(B,'tooth','skin',G(np.array(P,float)),r,np.array([iv*(.42+.75*u) for u in np.linspace(0,1,len(P))]) if not coal else np.array([H('#2a2022')*(1-u)+H('#ff7a1e',1.2)*u for u in np.linspace(0,1,len(P))]),{BONES[0]:1},n=7,taper=lambda u:1.12-u**1.6),'skin',w,tris=t,dens=1.2,name='tusk')
    tusk([(.085,.60,1.17),(.17,.58,1.24),(.25,.64,1.30),(.285,.76,1.31),(.26,.88,1.27),(.215,.95,1.20)],.040,hd,90)
    tusk([(.105,.66,1.06),(.18,.66,1.10),(.235,.73,1.12),(.235,.82,1.09)],.026,hd,50)
    for z in(1.12,1.05):tooth(b,(.06,.575,z),(.1,1,0),.05,.012,jw)
    orb(b,(.133,.862,1.005),.022,H('#ffb020',1.8) if not coal else H('#ffdf5a',1.8),hd,glow=1.1,sz=(1.2,.46,1),tris=36)
    if coal:
        # a hide of cooled stone, still molten in the seams
        k=Clay((0,.4,-1.0),(.75,1.6,.85),h*1.15);cr,cr2=H('#4a4046'),H('#2c252b')
        k.ell((0,.80,.2),(.325,.35,.40),lava('#ff5a10',1.2,1.3),.05).ell((0,1.06,.16),(.20,.215,.32),lava('#ff5a10',1.2,1.3),.1).ell((0,.76,-.40),(.265,.27,.30),lava('#ff5a10',1.2,1.3),.08)
        for i in range(5):
            for m in range(4):
                a=.22+.40*m;z=.50-.245*i+(.1 if m%2 else 0);R=.40 if i<3 else .33;cy=.84 if i<3 else .78;up=1.12 if i<3 else 1.05;o=np.array([math.sin(a),math.cos(a)*up,0]);p=np.array([0,cy,z])+o*R*.90;t=nrm(np.array([math.cos(a),-math.sin(a),0]))
                k.slab(p-np.array([0,0,.100])-t*0,p+np.array([0,0,.100]),.074,.055,(cr if (i+m)%2 else cr2)*(.9+.3*rng.random()),rng,face=o,taper=.86,k=.003,chips=7)
        b.clay(k,'rock',w=None if 0 else bd,tris=760,name='rock')
        for z,L in((.34,.34),(.10,.40),(-.14,.34),(-.38,.26)):
            k=Clay((0,.9,z-.45),(.3,1.8,z+.3),h);k.slab((.11,1.08 if z>-.3 else .95,z),(.17,1.08+L if z>-.3 else .95+L,z-.16),.055,.06,cr,rng,taper=.35);b.clay(k,'rock',w=bd,tris=40,name='rock')
    else:
        cop,ver=H('#c9713a'),H('#4f9a86')
        # copper brambles have rooted in its back
        th=lambda n,L,s=0:[(.12+.8*i/(n-1),s+i*2.3,L*(1-.45*i/(n-1))) for i in range(n)]
        for P,r in(([(.08,1.12,.30),(.22,1.30,.24),(.32,1.52,.10),(.28,1.70,-.10)],.036),([(.12,1.06,.0),(.26,1.22,-.08),(.36,1.42,-.24)],.032),([(.10,.94,-.30),(.22,1.10,-.40),(.28,1.28,-.56)],.028),([(.05,1.08,.12),(.33,.98,.14),(.40,.74,.12),(.31,.50,.10)],.026)):vine(b,P,r,ver*.9,bd,th(6,.10,r*30),tris=66,tip=H('#ffb878'))
    return b,(0,.75,.05),4.2
def thornboar(h=.0065):return boar('thornboar',h,False)
def coalhide(h=.0065):return boar('coalhide',h,True)

def raptor(name,h,ice):
    F=((.16,.978,.28),(.24,.78,.24),(.26,.62,.42),(.26,.52,.50));Hd=((.16,.978,-.10),(.20,.62,.10),(.20,.30,-.16),(.20,.05,.02))
    J,Pa,caps=legcaps(F,Hd,(.07,.05,.045),(.17,.095,.055));Pa['foreP']=None
    J=dict(body=(0,.99,0),head=(0,1.36,.42),jaw=(0,1.50,.66),tail=(0,1.0,-.40),tail2=(0,.98,-.84),tail3=(0,1.02,-1.26),**J);Pa=dict(body=None,head='body',jaw='head',tail='body',tail2='tail',tail3='tail2',**Pa)
    caps.update(body=[((0,.98,.20),(0,.98,-.22),.21,.17),((0,1.12,.30),(0,1.25,.38),.15,.12)],head=[((0,1.46,.50),(0,1.58,.66),.11,.11),((0,1.56,.80),(0,1.52,1.10),.08,.05)],jaw=[((0,1.45,.74),(0,1.40,1.04),.04,.03)],tail=[((0,1.0,-.46),(0,.98,-.78),.13,.08)],tail2=[((0,.98,-.88),(0,1.0,-1.2),.07,.05)],tail3=[((0,1.02,-1.3),(0,1.10,-1.7),.045,.02)])
    b=Beast(name,J,Pa,caps);rng=np.random.default_rng(21 if ice else 14)
    if ice:top_,side_,bel_,tp,gum,nail,eye_=H('#2f6f9f'),H('#7fb8d6'),H('#eef8ff'),H('#ffffff'),H('#46508a'),H('#c8f0ff'),H('#8df4ff',1.6)
    else:top_,side_,bel_,tp,gum,nail,eye_=H('#1f5a3a'),H('#4c9a3e'),H('#e2d98a'),H('#a8d84a'),H('#8a2f48'),H('#2a2418'),H('#ffc21e',1.7)
    c=Clay((0,-.02,-1.85),(.55,1.95,1.35),h)
    c.ell((0,1.0,.16),(.185,.22,.27),side_).ell((0,1.0,-.16),(.165,.20,.27),side_,.12).rope([(0,1.10,.24,.17),(0,1.26,.38,.125),(0,1.42,.47,.105),(0,1.54,.58,.10)],side_,.08)
    c.rope([(0,1.02,-.32,.165),(0,.99,-.60,.115),(0,.97,-.90,.080),(0,1.0,-1.25,.050),(0,1.10,-1.72,.016)],side_,.08)
    c.ell((0,1.61,.68),(.115,.105,.155),side_,.05).rope([(0,1.60,.78,.088),(0,1.575,.96,.066),(0,1.555,1.13,.046)],side_,.04).ell((.082,1.60,.70),(.055,.07,.10),side_,.04)
    c.ell((.088,1.645,.785),(.034,.026,.034),H('#070a08'),.012,cut=True).rope([(.035,1.685,.87,.016),(.082,1.695,.80,.028),(.115,1.70,.70,.026),(.13,1.73,.60,.004)],top_*1.2,.012).ell((.020,1.592,1.155),(.010,.008,.014),H('#070a08'),.006,cut=True)
    c.ell((0,1.500,.94),(.058,.026,.25),gum,.015,cut=True)
    # powerful thighs, long shanks, one killing claw
    c.ell((.16,.93,-.06),(.115,.25,.19),side_,.06).rope([(.17,.84,-.02,.125),(.20,.62,.10,.085),(.20,.46,-.03,.055),(.20,.30,-.155,.040),(.20,.14,-.09,.040),(.20,.06,-.04,.045)],side_,.04)
    for q,L in((-.062,.15),(0,.18),(.062,.15)):
        x=.20+q;c.rope([(.20+q*.3,.055,-.02,.036),(x,.045,.07,.032),(x*1.02,.04,L,.026)],side_*.9,.012).rope([(x*1.02,.05,L,.022),(x*1.03,.05,L+.05,.017),(x*1.03,.008,L+.10,.002)],nail,.004)
    c.rope([(.155,.08,.02,.024),(.145,.16,.07,.030),(.142,.17,.13,.024),(.142,.08,.165,.003)],nail,.006)
    c.rope([(.15,.98,.28,.075),(.235,.80,.24,.046),(.25,.70,.34,.036),(.26,.62,.42,.030),(.26,.57,.46,.032)],side_,.03)
    for q in(-.03,0,.03):c.rope([(.26+q*.5,.57,.46,.018),(.26+q,.53,.53,.014),(.26+q*1.2,.45,.57,.002)],nail,.005)
    def pal(p,n):
        y=n[1];u=np.clip(-y*1.6-.1,0,1);t=np.clip(y*1.4-.2,0,1);band=(.5+.5*math.sin(p[2]*22))**4*(1-u);k=side_*(1-t)*(1-u)+top_*t+bel_*u;return k*(1-band*.65)+top_*.6*band*.65
    c.shell(lambda c:.012)
    if ice:
        def zone(p):return .058 if p[1]>.62 and p[2]<.72 else 0
        def fur(p,n):
            q=pal(p,n);z=p[2]
            if p[2]>.60 and p[1]>1.5:return dict(d=(.4,.5,-1),L=.15,w=.030,col=top_,tip=tp,lift=.6,order=-z,keep=.7)
            arm=p[0]>.19 and p[1]<.98 and z>.15
            if arm:return dict(d=(.7,-.4,-1),L=.24,w=.034,col=top_*1.1,tip=tp,lift=.4,order=-z,keep=.8)
            tail=z<-1.1;return dict(d=(.15*np.sign(p[0]),-.25,-1),L=.13+.09*tail+.06*(p[1]>1.1),w=.036,col=q*.85,tip=q*.5+tp*.5,lift=.35+.4*tail,order=-z,keep=.26+.5*tail)
    else:
        def zone(p):return .034 if p[1]>.40 and not(p[2]>.60 and p[1]>1.48) else 0
        def fur(p,n):
            q=pal(p,n);u=n[1]<-.45;return dict(d=(.05,-.25,-1),L=.060 if not u else .05,w=.026 if not u else .036,col=q*.55,tip=q*1.6,lift=.05,flat=.30,comb=0,order=-p[2],k=.004,sag=0)
    print('clumps',c.scatter(rng,zone,fur));b.clay(c);hd,jw,bd={'head':1},{'jaw':1},{'body':1}
    j=Clay((0,1.3,.55),(.18,1.6,1.25),h*.7);j.rope([(0,1.475,.66,.060),(0,1.435,.84,.050),(0,1.405,1.05,.036),(0,1.405,1.10,.028)],bel_*.9,.03).rope([(.07,1.50,.68,.03),(.056,1.46,.86,.022),(.030,1.43,1.08,.014)],side_,.02).ell((0,1.475,.88),(.036,.028,.20),gum,.012,cut=True).rope([(0,1.45,.80,.020),(0,1.445,.95,.018),(0,1.46,1.03,.006)],H('#c85a70'),.008)
    b.clay(j,w=jw,tris=220,dens=1.3)
    for i in range(7):
        z=1.125-.055*i;x=.022+.0075*i if i<5 else .058;tooth(b,(x,1.512,z),(.05,-1,.1),.055 if i in(1,3) else .036,.0095,hd);
        if i<6:tooth(b,(x*.86,1.425+.006*i,z-.025),(.05,1,.1),.036,.0085,jw)
    orb(b,(.092,1.645,.778),.022,eye_,hd,glow=1.1,sz=(1.0,.56,1.25),tris=36)
    if ice:
        k=Clay((0,.9,-1.4),(.45,2.1,.8),h*1.1);dp,lt=H('#3f86c4'),np.append(H('#dff8ff',1.1),.5)
        for a,e,r in(((.05,1.14,.14),(.13,1.50,-.06),.052),((.04,1.13,-.06),(.10,1.56,-.30),.056),((.05,1.10,-.26),(.12,1.42,-.50),.046),((.03,1.04,-.50),(.08,1.30,-.72),.036),((.02,1.02,-.74),(.05,1.20,-.92),.027),((.09,1.10,.05),(.30,1.34,-.08),.038),((.09,1.08,-.18),(.28,1.28,-.34),.034)):k.crystal(a,e,r,dp,lt,rng,glow=.35)
        b.clay(k,'gem',w=bd,tris=300,name='ice')
        k=Clay((0,1.5,.2),(.3,2.0,.9),h*.9)
        for a,e,r in(((.055,1.69,.64),(.13,1.94,.40),.034),((.03,1.70,.72),(.06,1.90,.56),.026)):k.crystal(a,e,r,dp,lt,rng,glow=.35)
        b.clay(k,'gem',w=hd,tris=70,name='ice')
    else:
        g1,g2,pk=H('#3f8a2e'),H('#9ccf3a'),H('#e0569a')
        # a frill of leaves that opens behind the jaw, and a vine that has claimed the back
        for i in range(6):
            a=-.5+.42*i;o=np.array([math.cos(a),math.sin(a),0]);p=np.array([0,1.55,.56])+o*[.085,.095,0];d=o+np.array([0,.1,-.55]);leaf(b,p,d,(o[1]*-.2,.3,1),.24-.02*abs(i-3),g1 if i%2 else g2,hd)
        vine(b,[(.03,1.42,.36),(.13,1.24,.22),(.12,1.16,.0),(.17,1.05,-.22),(.10,1.12,-.42)],.022,H('#4a5a24'),bd,[(.15+.17*i,i*2.1,.075) for i in range(5)],tris=60,tip=pk)
        for i,(p,d) in enumerate((((.10,1.24,.20),(.8,.6,-.3)),((.12,1.18,.02),(.7,.8,-.4)),((.14,1.12,-.16),(.9,.5,-.4)),((.08,1.16,-.34),(.5,.9,-.5)),((.05,1.20,.10),(.2,1,-.6)),((.04,1.17,-.24),(.1,1,-.7)))):leaf(b,p,d,(.2,.8,.5),.17,g2 if i%2 else g1,bd)
        for i,z in enumerate((-.52,-.72,-.92,-1.12)):leaf(b,(.02,1.08-.02*i,z),(.35,.6,-.8),(.3,.7,.4),.15-.02*i,g1 if i%2 else g2,{'tail':1} if i<2 else {'tail2':1})
        orb(b,(.17,1.17,-.05),.036,pk,bd,sz=(1,.8,1),tris=30,mat='cloth')
    return b,(0,1.0,-.15),5.0
def iceclaw(h=.0065):return raptor('iceclaw',h,True)
def vinefang(h=.0060):return raptor('vinefang',h,False)

def golem(name,h,sun):
    J=dict(body=(0,.80,0),head=(0,1.62,.16),legP=(.24,.75,0),armP=(.62,1.34,.02));Pa=dict(body=None,head='body',legP=None,armP='body');caps={k:[((0,0,0),(0,0,.1),.1,.1)] for k in('body','head','legP','armP')}
    b=Beast(name,J,Pa,caps);rng=np.random.default_rng(31 if sun else 27);W=lambda n:{n:1}
    if sun:
        br,dk,lt=H('#f0ae3c'),H('#8a4a1c'),H('#fff0b8');blue,core=H('#2f62b8'),lava('#7af4ff',1.4,1.5)
        def rock(n,lo,hi,fn,t,mat='gold',full=False):k=Clay(lo,hi,h,full);fn(k);b.clay(k,mat,w=W(n),half=not full,tris=t,name='plate' if full else 'plate')
        def torso_(k):
            k.ell((0,1.12,0),(.40,.36,.27),blue*.55,.05).ell((0,.80,0),(.26,.20,.20),blue*.5,.08)
            # overlapping scales run in rows round a barrel chest
            for r in range(5):
                y=1.42-.15*r;R=(.30,.42,.43,.38,.30)[r]
                for i in range(7):
                    a=.08+(i+.5*(r%2))*.46
                    if a>3.1 or a<.35 and 1<=r<=2:continue
                    o=np.array([math.sin(a),0,math.cos(a)*.72]);p=np.array([0,y,0])+o*R;k.rope([(*(p+o*.00+[0,.09,0]),.080),(*(p+o*.05+[0,-.01,0]),.088),(*(p+o*.075+[0,-.11,0]),.022)],br*(.8+.35*rng.random()) if (i+r)%4 else blue*1.3,.004,(o,.34),tip=lt*.9)
        rock('body',(0,.5,-.5),(.65,1.7,.5),torso_,900)
        def disc(k):
            for i in range(9):
                a=pi*i/8;o=np.array([math.sin(a),math.cos(a),0]);c0=np.array([0,1.24,.33]);L=.27 if i%2 else .20;k.rope([(*(c0+o*.11),.036),(*(c0+o*(.11+L*.5)+[0,0,-.01]),.028),(*(c0+o*(.11+L)+[0,0,-.04]),.003)],br,.004,((0,0,1),.5),tip=lt)
            k.rope([(math.sin(a)*.125,1.24+math.cos(a)*.125,.335,.026) for a in np.linspace(0,pi,13)],lt*.9,.004)
        rock('body',(0,.8,.1),(.5,1.7,.5),disc,300);orb(b,(0,1.24,.325),.105,core[:3],W('body'),glow=1.2,half=False,sz=(1,1,.45),tris=70,dens=1)
        # a halo of blades carried on the back
        def halo(k):
            for i in range(8):
                a=-.1+.33*i;o=np.array([math.sin(a),math.cos(a),0]);c0=np.array([0,1.42,-.30]);L=.62 if i%2==0 else .42;k.rope([(*(c0+o*.26),.052),(*(c0+o*(.26+L*.45)),.056),(*(c0+o*(.26+L)+[0,0,-.06]),.003)],br*.9 if i%2==0 else blue*1.4,.004,((0,0,1),.32),tip=lt)
            k.rope([(math.sin(a)*.27,1.42+math.cos(a)*.27,-.30,.040) for a in np.linspace(0,pi*.86,15)],dk*1.4,.004)
        rock('body',(0,.7,-.5),(1.1,2.5,-.1),halo,420)
        def head(k):
            k.ell((0,1.72,.16),(.135,.17,.14),blue*.6,.02).rope([(0,1.90,.20,.030),(0,1.78,.315,.040),(0,1.62,.31,.026)],br,.01,tip=lt).rope([(.02,1.83,.29,.03),(.10,1.80,.25,.034),(.155,1.74,.12,.02)],br,.008,((0,.3,1),.5)).rope([(.05,1.60,.29,.03),(.115,1.66,.22,.036),(.14,1.74,.08,.02)],br*.9,.008,((.4,0,1),.5))
            for i in range(4):
                a=.12+.36*i;o=np.array([math.sin(a),math.cos(a),0]);k.rope([(*(np.array([0,1.76,.12])+o*.12),.034),(*(np.array([0,1.76,.10])+o*.22),.028),(*(np.array([0,1.76,.05])+o*(.42-.05*i)),.003)],br,.004,((0,0,1),.45),tip=lt)
        rock('head',(0,1.4,-.1),(.5,2.4,.5),head,420);orb(b,(.062,1.735,.288),.026,core[:3],W('head'),glow=1.6,sz=(1.5,.5,.8),tris=24)
        def arm(k):
            k.ell((.62,1.36,.0),(.14,.15,.14),blue*.6,.02)
            for i in range(4):k.rope([(.46+.055*i,1.56-.03*i,.0,.10-.01*i),(.66+.05*i,1.54-.085*i,.0,.13-.012*i),(.86+.02*i,1.38-.14*i,.0,.02)],br*(.85+.12*i),.004,((.25,1,0),.42),tip=lt)
            k.rope([(.68,1.24,.0,.10),(.76,1.0,.03,.10),(.80,.86,.07,.10)],blue*.7,.03)
            for i in range(3):
                for q in range(6):a=q*pi/3+.5*(i%2);o=np.array([math.cos(a),0,math.sin(a)]);c0=np.array([.775+.015*i,1.02-.13*i,.03+.03*i]);k.rope([(*(c0+o*.10+[0,.07,0]),.060),(*(c0+o*.135+[0,-.02,0]),.062),(*(c0+o*.155+[0,-.10,0]),.012)],br*(.85+.3*rng.random()),.004,(o,.38),tip=lt)
            k.ell((.81,.60,.10),(.125,.12,.13),dk,.02)
            for q in range(4):k.rope([(.72+.06*q,.60,.20,.042),(.71+.065*q,.51,.235,.040),(.715+.063*q,.42,.19,.014)],br,.006,tip=lt)
        rock('armP',(.3,.3,-.3),(1.1,1.8,.45),arm,760)
        def leg(k):
            k.rope([(.24,.72,0,.12),(.26,.45,.03,.11),(.26,.18,0,.10)],blue*.65,.03)
            for i in range(3):
                for q in range(5):a=q*1.05-.55;o=np.array([math.sin(a),0,math.cos(a)]);c0=np.array([.255,.62-.17*i,.01]);k.rope([(*(c0+o*.10+[0,.08,0]),.062),(*(c0+o*.14+[0,-.02,0]),.064),(*(c0+o*.155+[0,-.12,0]),.014)],br*(.8+.3*rng.random()),.004,(o,.38),tip=lt)
            k.slab((.27,.0,.05),(.265,.17,.03),.15,.20,dk*1.2,rng,taper=.75,chips=3)
            for q in range(3):k.rope([(.18+.09*q,.07,.18,.05),(.175+.095*q,.05,.27,.04),(.175+.095*q,.02,.32,.01)],br,.006,tip=lt)
        rock('legP',(0,-.02,-.3),(.6,.95,.45),leg,520)
    else:
        dp,md,lt,rk,rk2=H('#4a2a90'),H('#8f4fe0'),np.append(H('#f7b0ff',1.1),.55),H('#4a4660'),H('#6d6888');hot=lava('#ff7af4',1.4,1.5)
        def rock(n,lo,hi,fn,t,mat='rock'):k=Clay(lo,hi,h);fn(k);b.clay(k,mat,w=W(n),tris=t,name='rock' if mat=='rock' else 'ice')
        def torso_(k):
            k.ell((0,1.16,0),(.36,.32,.24),hot,.02).ell((0,.84,0),(.20,.16,.15),hot,.05)
            for a,e,w,d,c_,f in(((.0,1.28,.17),(.32,1.40,.13),.17,.13,rk2,(0,0,1)),((.05,1.02,.18),(.26,1.12,.15),.13,.11,rk,(0,0,1)),((.02,.82,.12),(.20,.90,.10),.10,.12,rk2,(0,0,1)),((.30,1.02,.0),(.36,1.32,.0),.16,.13,rk,(1,0,0)),((.0,1.18,-.19),(.32,1.32,-.16),.22,.12,rk,(0,0,-1)),((.0,.88,-.14),(.22,.98,-.12),.14,.11,rk2,(0,0,-1)),((.05,1.46,-.02),(.32,1.52,-.02),.17,.10,rk2,(0,1,0))):k.slab(a,e,w,d,c_*(.9+.25*rng.random()),rng,face=f,taper=.9,k=.004,chips=8)
        rock('body',(0,.5,-.5),(.7,1.75,.5),torso_,900)
        def back(k):
            for a,e,r in(((.05,1.40,-.20),(.12,2.10,-.52),.105),((.18,1.36,-.18),(.46,1.94,-.44),.085),((.05,1.16,-.22),(.18,1.55,-.66),.075),((.28,1.30,-.10),(.68,1.72,-.28),.065),((.10,1.50,-.05),(.20,1.78,-.22),.050)):k.crystal(a,e,r,dp,lt,rng,glow=.4)
        rock('body',(0,.8,-.9),(.9,2.3,.2),back,300,'gem')
        k=Clay((0,.9,.0),(.4,1.6,.6),h*.8);k.crystal((.0,1.02,.27),(.0,1.46,.30),.085,md,lt,rng,glow=1.0,point=.5).crystal((.06,1.08,.26),(.15,1.32,.33),.04,md,lt,rng,glow=1);b.clay(k,'gem',w=W('body'),tris=70,name='ice')
        def head(k):
            k.ell((0,1.70,.15),(.13,.12,.12),hot,.02).slab((-.02,1.86,.17),(.16,1.83,.12),.13,.085,rk2,rng,face=(0,1,.35),taper=.8,k=.003,chips=8).slab((.0,1.60,.20),(.10,1.61,.18),.07,.09,rk,rng,face=(0,0,1),taper=.9,k=.003).slab((.13,1.62,.12),(.15,1.80,.09),.10,.055,rk,rng,face=(1,0,.1),taper=.8,k=.003).rope([(0,1.80,.24,.03),(0,1.70,.29,.036),(0,1.655,.275,.02)],rk2,.004)
        rock('head',(0,1.4,-.15),(.4,2.1,.5),head,330)
        k=Clay((0,1.6,-.5),(.5,2.4,.4),h*.9)
        for a,e,r in(((.05,1.86,.10),(.10,2.22,-.08),.05),((.12,1.82,.08),(.32,2.08,-.06),.042)):k.crystal(a,e,r,dp,lt,rng,glow=.4)
        b.clay(k,'gem',w=W('head'),tris=70,name='ice');orb(b,(.062,1.735,.272),.027,hot[:3],W('head'),glow=1.7,sz=(1.45,.55,.8),tris=24)
        def arm(k):
            k.ell((.64,1.30,.0),(.14,.16,.13),hot,.02).rope([(.70,1.16,.02,.075),(.77,.90,.06,.085),(.79,.66,.10,.09)],hot,.03)
            for a,e,w,d,c_,f in(((.52,1.44,.0),(.80,1.42,.0),.20,.13,rk2,(0,1,0)),((.60,1.30,.12),(.78,1.26,.12),.12,.07,rk,(0,0,1)),((.60,1.30,-.12),(.78,1.26,-.12),.12,.07,rk,(0,0,-1)),((.70,.98,.04),(.72,1.16,.02),.10,.12,rk2,(0,0,1)),((.78,.68,.09),(.77,.94,.06),.15,.155,rk,(0,0,1)),((.80,.42,.12),(.79,.66,.10),.165,.165,rk2,(0,0,1)),((.70,.36,.22),(.88,.36,.22),.08,.08,rk,(0,0,1))):k.slab(a,e,w,d,c_*(.9+.25*rng.random()),rng,face=f,taper=.93,k=.004,chips=7)
        rock('armP',(.3,.2,-.35),(1.15,1.75,.5),arm,760)
        def spk(k):
            for a,e,r in(((.72,1.46,.0),(.98,1.90,-.12),.075),((.60,1.48,-.02),(.66,1.86,-.20),.060),((.84,1.36,-.02),(1.14,1.60,-.10),.052),((.88,.84,.04),(1.10,1.06,-.06),.045),((.90,.70,.06),(1.12,.84,.0),.038)):k.crystal(a,e,r,dp,lt,rng,glow=.4)
        rock('armP',(.4,.6,-.5),(1.3,2.1,.4),spk,220,'gem')
        def leg(k):
            k.rope([(.24,.74,0,.10),(.25,.10,0,.09)],hot,.02).slab((.24,.50,.01),(.24,.80,.0),.13,.14,rk,rng,taper=1,k=.004,chips=7).slab((.255,.20,.02),(.25,.48,.01),.14,.15,rk2,rng,taper=.9,k=.004,chips=7).slab((.26,.0,.06),(.26,.19,.03),.17,.21,rk,rng,taper=.8,k=.004,chips=7)
        rock('legP',(0,-.02,-.35),(.6,1.0,.45),leg,360)
    return b,(0,1.12,0),5.6
def shardling(h=.0095):return golem('shardling',h,False)
def sunscale(h=.0085):return golem('sunscale',h,True)
if __name__=='__main__':
    n=sys.argv[1];t=int(sys.argv[2]) if len(sys.argv)>2 else 5600
    b,at,dist=globals()[n](*([.014] if 'draft' in sys.argv else ([.0065] if n=='briarwolf' else [])))
    if 'draft' in sys.argv:preview(b,None,at,dist,high=True)
    else:o=cook(b,t//2);preview(b,o,at,dist)
