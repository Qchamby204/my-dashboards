"""Pictures for the trades, fishing and request screens. python sheets.py fish|trades OUT.webp"""
from bosses import *
rng=np.random.default_rng(7);OBJ=[]
def put(k,cell,mat,cols,rows,rot=None,s=1.):
    v,f,c,_=k.mesh();v=np.asarray(v,float)*s;f=np.asarray(f)[:,::-1] if 0 else np.asarray(f)
    p=np.stack([v[:,0],-v[:,2],v[:,1]],-1);o=mesh_('m%d'%len(OBJ),p,f,c,mat);o.location=((cell%cols+.5)*2-cols,0,rows-(cell//cols+.5)*2);o.rotation_euler=rot or (0,0,0);OBJ.append(o)
def clay(h=.013,z=.5):return Clay((-.95,-.95,-z),(.95,.95,z),h,True)
def fish(i,rank):
    k=clay();B,D,L,F=[(H(a),H(b),H(c),H(d)) for a,b,c,d in PAL][i];
    if rank==1:B,D,L=B*.55,D*.5,lava('#9ff4ff',1.0,.0)[:3]
    if rank==2:B=B*.6+F*.5
    if rank==3:B,D=B*.5+H('#e8b040')*.6,D*.8
    n=(i*4+rank);tall=[.24,.34,.29,.32][rank]*(1+.12*math.sin(n*1.7));ln=[.62,.55,.62,.70][rank]
    # nose to the left, swimming up a little
    pts=[(-ln,-.02,0,.05),(-ln*.72,0,0,tall*.62),(-ln*.30,.02,0,tall),(ln*.12,.02,0,tall*.86),(ln*.52,.0,0,tall*.42),(ln*.80,.0,0,tall*.20)]
    k.rope(pts,B,.03,((0,0,1),.55)).rope([(x,y-.42*r,.04,r*.62) for x,y,_,r in pts[1:5]],L,.04,((0,0,1),.62)).rope([(x,y+.60*r,.0,r*.45) for x,y,_,r in pts[1:5]],D,.05,((0,0,1),.75))
    fin=lambda P,c,t=None,f=.16:k.rope(P,c,.012,((0,0,1),f),tip=F if t is None else t,comb=.05)
    # tail
    for s in(1,-1):fin([(ln*.76,0,0,.05),(ln*.92,.13*s,0,.075),(ln*1.10,.34*s,0,.05),(ln*1.2,.46*s,0,.004)],D)
    q=5+rank
    for j in range(q):
        t=j/(q-1);x=-ln*.42+ln*.80*t;fin([(x,tall*(.72-.5*t*t),0,.05),(x+.08,tall*(.95-.4*t*t)+.10,0,.045),(x+.20,tall*(1.0-.35*t*t)+(.24 if rank!=3 else .36)*(1-.5*t),0,.004)],D)
    for j in range(3):fin([(ln*(.08+.14*j),-tall*(.62-.12*j),0,.04),(ln*(.18+.14*j),-tall*(.8-.1*j)-.12,0,.035),(ln*(.32+.14*j),-tall*(.8-.1*j)-.24,0,.004)],D)
    fin([(-ln*.34,-tall*.18,tall*.50,.05),(-ln*.14,-tall*.42,tall*.62,.075),(ln*.08,-tall*.72,tall*.58,.004)],F*.8,None,.25)
    # gill, mouth and eye
    k.rope([(-ln*.56,tall*.44,tall*.33,.012),(-ln*.44,.0,tall*.50,.020),(-ln*.54,-tall*.44,tall*.33,.010)],D*.8,.008).rope([(-ln*1.03,-.05,.0,.022),(-ln*.86,-.075,.07,.012)],D*.5,.01,cut=True)
    k.ell((-ln*.74,tall*.20,tall*.32),(.066,.066,.05),H('#f7f0d2'),.006).ell((-ln*.75,tall*.20,tall*.32+.032),(.038,.040,.03),H('#0a0c14'),.004)
    k.ell((-ln*.765,tall*.24,tall*.32+.058),(.013,.013,.01),H('#ffffff'),.002)
    # markings
    if rank in(0,2):
        for j in range(4):x=-ln*.22+ln*.21*j;r=tall*(1-.17*j);k.rope([(x,r*.72,r*.28,.024),(x+.03,.1*r,r*.52,.034),(x+.01,-r*.36,r*.42,.006)],D if rank==0 else F,.006)
    if rank==1:
        for j in range(6):x=-ln*.34+ln*.2*j;k.ell((x,.02,tall*(.52-.05*j)),(.026,.026,.02),H('#a8f8ff',1.3),.004)
        k.rope([(-ln*.80,tall*.62,.05,.018),(-ln*.96,tall*1.15,.10,.014),(-ln*1.18,tall*1.05,.14,.012)],D,.006).ell((-ln*1.2,tall*.98,.15),(.055,.055,.055),H('#d8ffff',1.5),.004)
    if rank==3:
        g,lt=H('#e8a830'),H('#fff0a8')
        for j in range(4):
            for s in(0,1):x=-ln*.32+ln*.22*j;r=tall*(1-.15*j);k.rope([(x-.03,r*(.60-.52*s),r*.38+.03,.05),(x+.10,r*(.42-.52*s),r*.46+.03,.055),(x+.19,r*(.28-.50*s),r*.42,.006)],g*(1.1-.2*s),.004,((0,.3,1),.35),tip=lt)
        for j,(x,h) in enumerate(((-.86,.20),(-.74,.32),(-.60,.26))):k.rope([(ln*x,tall*(.50+.12*j),.02,.045),(ln*x-.02,tall*(.62+.12*j)+h*.5,.02,.035),(ln*x-.03,tall*(.62+.12*j)+h,.02,.003)],g,.004,tip=lt)
        k.ell((-ln*.70,tall*.66,.13),(.035,.04,.03),F*1.3,.003)
    return k
PAL=[('#7fb24a','#3c6a34','#f4ecc0','#f0b840'),('#d9662c','#7a2c1c','#f8d8a0','#4fae98'),('#a8d4ee','#3a6c9c','#ffffff','#7ff0ff'),('#a060e4','#42248a','#f0d0ff','#ff8ae0'),('#ecc048','#96661c','#fff4c8','#d8542c'),('#2f9c62','#144c3c','#e0f4a8','#ff6a9c'),('#c23a20','#3a1c24','#ffb860','#ff8a20'),('#5cc4d8','#2a6aa0','#fffbe4','#ffd45c')]
g,gl,ir,irl,wd,lea,cr,gn,gnl,red=H('#dca03a'),H('#fff0a8'),H('#4a5268'),H('#a9b4cc'),H('#7a4a28'),H('#8f5430'),H('#f0e2c0'),H('#2f7a3c'),H('#9ae060'),H('#b82c34')
def leafy(k,p,d,L,w,a=gn,t=gnl):p,d=P3(*p),nrm(P3(*d));k.rope([(*p,w*.3),(*(p+d*L*.45+[0,0,.05]),w),(*(p+d*L),.004)],a,.008,((0,0,1),.25),tip=t,comb=.05)
def flask(k,c,n=1.,lid=wd):
    k.ell((0,-.18,0),(.42*n,.40*n,.36),c*.75,.02).ell((-.02,-.24,.12),(.30*n,.26*n,.26),c*1.25,.05).rope([(0,.10,0,.13),(0,.42,0,.115)],irl*.9,.04).rope([(0,.44,0,.16),(0,.47,0,.16)],g,.01).rope([(0,.50,0,.11),(0,.66,0,.125)],lid,.01).rope([(-.27,.02,.24,.035),(-.32,-.18,.24,.045),(-.24,-.36,.22,.02)],H('#ffffff'),.01)
    for a in np.arange(6)*.9:k.ell((.22*math.cos(a*2.1)*n,-.20+.18*math.sin(a*3.3),.32),(.028,.028,.03),c*1.7+.15,.004)
def bowl(k,c,rim=wd):
    k.ell((0,-.18,0),(.60,.42,.50),rim,.02).ell((0,.22,0),(.75,.36,.65),H('#1a1210'),.01,cut=True).ell((0,-.13,0),(.53,.10,.44),c,.01)
    k.rope([(math.sin(a)*.585,-.12,math.cos(a)*.485,.045) for a in np.linspace(0,2*pi_,25)],rim*1.5,.008).rope([(0,-.58,0,.20),(0,-.62,0,.24)],rim*.8,.02)
def braid(k,cols,y0=-.6,y1=.6,r=.11,amp=.17,n=3):
    for j in range(n):t=np.linspace(0,1,24);k.rope([(math.sin(q*9.4+j*2.094)*amp,y0+(y1-y0)*q,math.cos(q*18.8+j*4.19)*.09,r) for q in t],cols[j%len(cols)],.008)
def trade(i):
    k=clay(.0135)
    if i==0:
        for a,L in((-.75,.75),(-.4,.9),(-.08,1.0),(.28,.95),(.62,.82),(.95,.62)):k.rope([(a*.12,-.68,0,.03),(a*.25,-.1,.02,.03)],gn,.01);leafy(k,(a*.22,-.22,.04*(1 if a>0 else -1)),(a,1,0),L,.13);k.ell((a*.22+math.sin(math.atan(a))*L*.93,-.22+math.cos(math.atan(a))*L*.93,.06),(.05,.065,.05),H('#c8fff0',1.2),.004)
        k.rope([(math.sin(a)*.16,-.32,math.cos(a)*.12,.05) for a in np.linspace(0,2*pi_,15)],red,.01).rope([(.05,-.34,.13,.04),(.20,-.52,.14,.045),(.17,-.66,.12,.004)],red,.01,((0,0,1),.3))
    elif i==1:
        for x,y,z,r in((0,-.12,0,.44),(-.38,-.34,.1,.26),(.38,-.34,.12,.28),(.12,-.45,.2,.24)):k.slab((x,y-r*.8,z),(x+.03,y+r*.8,z),r*.85,r*.8,H('#7a7488'),rng,taper=.75,chips=11)
        for a,e,r in(((-.05,.05,.25),(-.22,.62,.40),.12),((.12,.05,.25),(.34,.50,.42),.10),((-.3,-.15,.3),(-.62,.15,.45),.08),((.3,-.2,.35),(.66,.02,.5),.08),((.02,-.2,.36),(.0,.04,.62),.09)):k.crystal(a,e,r,H('#ff8a2c'),H('#ffe08a'),rng,point=.4)
    elif i==2:
        for j in range(3):y=-.42+.26*j;k.rope([(-.52+.04*j,y,0,.15),(0,y+.02,.02,.155),(.52-.05*j,y,0,.15)],lea*(1.25-.14*j),.01,((0,0,1),1.6)).rope([(-.50+.04*j,y+.0,.20,.05),(.50-.05*j,y,.20,.05)],cr*.85,.03)
        for x in(-.24,.24):k.rope([(x,-.60,.18,.05),(x,-.1,.30,.05),(x,.30,.20,.05)],wd,.008,((0,0,1),.5));k.ell((x,-.12,.33),(.075,.075,.03),g,.004)
        k.scatter(rng,lambda p:.10 if p[1]>.16 else 0,lambda p,n:dict(d=(p[0],.2,.7),L=.20,w=.05,col=wd*1.2,tip=cr,lift=.4,keep=0))
    elif i==3:
        k.ell((-.1,-.30,0),(.46,.36,.42),irl*.75,.02).ell((-.1,.02,0),(.42,.26,.40),H('#141018'),.01,cut=True).ell((-.1,-.12,0),(.38,.08,.36),gn*1.5,.01).rope([(math.sin(a)*.44-.1,-.09,math.cos(a)*.41,.045) for a in np.linspace(0,2*pi_,21)],irl,.008).rope([(-.1,-.66,0,.26),(-.1,-.70,0,.30)],irl*.7,.02).rope([(.0,-.12,.1,.10),(.28,.36,.12,.06),(.44,.62,.12,.09)],cr,.02);leafy(k,(-.28,-.02,.2),(-.5,1,0),.45,.10);leafy(k,(-.2,-.02,.15),(.1,1,0),.42,.09)
    elif i==4:
        k.slab((0,-.60,0),(0,-.42,0),.40,.28,ir,rng,taper=.75,chips=2).slab((0,-.45,0),(0,-.12,0),.20,.18,ir*.9,rng,taper=1.1,chips=1).slab((.04,-.16,0),(.04,.14,0),.46,.25,ir*1.4,rng,taper=1.02,chips=2).rope([(-.36,.03,0,.13),(-.62,.06,0,.09),(-.84,.12,0,.01)],ir*1.5,.02)
        k.rope([(.62,.78,.2,.05),(.10,.30,.26,.05)],wd*1.3,.01).slab((-.12,.44,.26),(.16,.16,.26),.13,.13,irl,rng,face=(0,0,1),taper=1,chips=2)
        for a in range(6):k.rope([(-.05,.18,.35,.02),(-.05+.34*math.cos(a*1.05),.20+.26*math.sin(a*1.05),.42,.003)],H('#ffd060',1.5),.002)
    elif i==5:
        bowl(k,H('#c8762c'),ir);k.rope([(-.60,-.05,0,.04),(-.45,.50,0,.035),(0,.72,0,.035),(.45,.50,0,.035),(.60,-.05,0,.04)],irl*.7,.01)
        for x,y,c in((-.2,.0,red),(.16,.03,H('#f0a840')),(.0,.02,gnl),(.3,-.03,cr)):k.ell((x,y-.07,.22),(.10,.07,.09),c,.01)
    elif i in(6,11,14):flask(k,{6:H('#58c88a'),11:H('#58b8f0'),14:H('#b02c58')}[i],1 if i!=11 else .9)
    if i==11:
        for a in(-.5,0,.5):k.crystal((a*.5,-.5,.25),(a*.9,-.05+.1*(a==0),.42),.07,H('#a8e8ff'),H('#ffffff'),rng)
    if i==14:leafy(k,(.08,.60,.05),(1,.6,0),.4,.10);leafy(k,(-.05,.60,.05),(-1,.7,0),.36,.09)
    if i==6:leafy(k,(.05,.62,.05),(.7,.7,0),.34,.10)
    if i==7:
        bowl(k,H('#d08a38'))
        for x,z,c in((-.24,.1,H('#e8602c')),(.02,.26,gnl),(.26,.08,H('#e8602c')),(.0,-.05,cr)):k.ell((x,-.06,z),(.12,.08,.10),c,.01)
        for x in(-.2,.05,.28):k.rope([(x,.10,0,.03),(x+.09,.30,0,.045),(x-.04,.50,0,.04),(x+.05,.72,0,.004)],H('#d8e4f0'),.01)
    elif i in(8,10,15):
        if i==8:
            k.rope([(math.sin(a)*.44,math.cos(a)*.44,.0,.15) for a in np.linspace(0,2*pi_,33)],lea*1.1,.01,((0,0,1),1.2))
            for a in np.arange(9)*.698:k.rope([(math.sin(a)*.30,math.cos(a)*.30,.16,.035),(math.sin(a+.25)*.60,math.cos(a+.25)*.60,.16,.035)],cr,.006)
        if i==10:braid(k,(H('#d8703a'),H('#f0a060'),H('#a84a24')));[k.rope([(-.24,y,0,.09),(.24,y,0,.09)],g,.01,((0,1,0),.7)) for y in(-.64,.64)]
        if i==15:
            for x,y,r in((-.32,.30,.24),(.30,.34,.22),(-.02,-.10,.27),(-.40,-.42,.20),(.38,-.38,.23)):k.ell((x,y,0),(r,r,.16),ir*1.2,.01).ell((x,y,.12),(r*.72,r*.72,.12),H('#e0541c'),.01).ell((x-.03,y+.03,.22),(r*.34,r*.34,.05),H('#ffc850',1.3),.008)
    elif i==9:
        for y,r in((-.42,.52),(-.16,.46),(.08,.38)):k.ell((0,y,0),(r,.15,r*.7),H('#c07a30'),.02).ell((0,y+.05,.02),(r*.96,.12,r*.68),H('#f0b040'),.02)
        for x,y in((-.36,-.30),(.1,-.36),(.32,-.08),(-.16,.0)):k.rope([(x,y+.10,.33,.05),(x,y-.06,.37,.055),(x,y-.16,.36,.03)],H('#ffd050',1.2),.01)
        k.ell((0,.24,.05),(.12,.12,.12),red*1.2,.01);leafy(k,(0,.30,.05),(.6,1,0),.3,.08)
    elif i==12:
        k.rope([(-.34,-.58,0,.10),(.34,-.58,0,.10)],wd,.01).rope([(-.34,.58,0,.10),(.34,.58,0,.10)],wd,.01).rope([(0,-.55,0,.20),(0,0,0,.28),(0,.55,0,.20)],H('#7fd8f0'),.02)
        for j in range(13):y=-.44+.073*j;R=.29-.08*abs(y)/.45;k.rope([(-R,y-.03,.05,.020),(0,y,R*.98,.024),(R,y+.03,.05,.020)],H('#e8ffff',1.05) if j%2 else H('#58b0e0'),.004)
        k.rope([(.28,.2,.15,.018),(.52,.0,.2,.018),(.46,-.35,.2,.018),(.66,-.66,.2,.012)],H('#d8fbff'),.004)
    elif i==13:
        for j,x in enumerate((-.42,-.14,.14,.42)):k.rope([(x,.55,0,.10),(x+.05,.15,.06,.125),(x-.05,-.25,.0,.12),(x+.03,-.62,.04,.06)],H('#8a3424')*(1.15 if j%2 else .9),.008,((0,0,1),.4),tip=H('#c0603a'));[k.ell((x+.04*math.sin(q*5),.42-.17*q,.075),(.018,.018,.015),cr*1.1,.002) for q in range(6)]
        k.rope([(-.70,.58,.0,.05),(.70,.58,0,.05)],wd*1.2,.01)
    elif i==16:
        k.rope([(0,-.44,0,.30),(0,-.10,0,.42),(0,.10,0,.42)],H('#2f7f8c'),.02).ell((0,.22,0),(.38,.22,.38),H('#2a1a10'),.01,cut=True).ell((0,.06,0),(.36,.06,.34),H('#e8a030',1.2),.008).rope([(.38,.05,0,.05),(.64,.0,0,.055),(.60,-.28,0,.05),(.34,-.32,0,.04)],H('#2f7f8c')*.95,.01).rope([(math.sin(a)*.41,-.12,math.cos(a)*.41,.035) for a in np.linspace(0,2*pi_,21)],g,.006)
        for x in(-.12,.12):k.rope([(x,.20,0,.03),(x+.08,.40,0,.045),(x-.04,.58,0,.035),(x+.03,.76,0,.004)],H('#e4ecf4'),.01)
        k.ell((0,-.12,.40),(.09,.09,.03),g,.004)
    elif i==17:
        k.rope([(-.66,-.66,0,.06),(.2,.2,0,.035),(.68,.72,0,.012)],wd*1.4,.004).rope([(-.72,-.72,0,.08),(-.44,-.44,0,.075)],lea*1.2,.008).ell((-.30,-.40,.06),(.13,.13,.10),g,.01)
        k.rope([(.68,.72,0,.012),(.62,.2,.05,.010),(.55,-.18,.06,.010)],H('#f4f8ff'),.002).ell((.54,-.36,.06),(.15,.17,.15),red*1.2,.004).ell((.54,-.45,.06),(.152,.10,.152),cr*1.1,.004).rope([(.54,-.18,.06,.03),(.54,-.12,.06,.03)],g,.004).rope([(.54,-.55,.06,.012),(.54,-.74,.06,.014),(.44,-.78,.06,.012),(.40,-.68,.06,.004)],irl,.003)
    elif i==18:
        k.slab((0,-.42,0),(0,.42,0),.66,.05,cr*1.0,rng,taper=1,chips=0).rope([(-.62,.40,.07,.022),(0,-.06,.10,.028),(.62,.40,.07,.022)],cr*.55,.004).rope([(-.62,-.38,.07,.014),(-.16,.02,.08,.014)],cr*.6,.004).rope([(.62,-.38,.07,.014),(.16,.02,.08,.014)],cr*.6,.004).ell((0,-.06,.11),(.19,.19,.07),red,.01).ell((0,-.06,.17),(.12,.12,.03),red*1.5,.008)
        k.rope([(-.05,-.16,.12,.05),(-.12,-.40,.10,.055),(-.14,-.58,.09,.004)],red*.9,.006,((0,0,1),.25)).rope([(.06,-.16,.12,.05),(.12,-.38,.10,.055),(.18,-.54,.09,.004)],red*.8,.006,((0,0,1),.25))
    elif i==19:
        for s,c,sl in((1,H('#e0a880'),H('#2f5aa8')),(-1,H('#a06a48'),red)):
            k.rope([(s*.86,-.34,0,.22),(s*.50,-.14,.0,.20)],sl,.01,((0,0,1),.8)).rope([(s*.54,-.16,0,.16),(s*.20,.02,.02*s,.16),(-s*.12,.10,.05*s,.10)],c,.04).rope([(s*.50,-.14,0,.215),(s*.44,-.11,0,.215)],g,.008)
            for q in range(4):k.rope([(-s*.02,.14-.085*q,.16*s+.02,.055),(-s*.24,.10-.085*q,.13*s+.02,.050),(-s*.30,.05-.08*q,.02*s,.035)],c*(1.05-.05*q),.012)
        k.rope([(.12,.18,.12,.06),(-.03,.30,.10,.055),(-.16,.28,.06,.04)],H('#e0a880'),.02)
    elif i==20:
        k.rope([(math.sin(a)*.24,.44+math.cos(a)*.24,0,.075) for a in np.linspace(0,2*pi_,25)],g,.008).rope([(0,.20,0,.09),(0,-.70,0,.075)],g,.01,tip=g*.8).ell((0,.14,0),(.13,.09,.12),gl*.9,.01)
        for y,L in((-.62,.30),(-.42,.22)):k.slab((.04,y,0),(L,y,0),.065,.055,g*1.1,rng,face=(0,0,1),taper=1,chips=1)
        k.ell((0,.44,0),(.09,.09,.05),H('#4fd0f0',1.2),.004).rope([(0,.53,0,.03),(0,.62,0,.03)],g,.006)
    elif i==21:
        k.slab((0,-.52,-.06),(0,.50,-.06),.78,.05,lea*.8,rng,taper=1,chips=1)
        for s in(1,-1):
            k.rope([(s*.06,-.46,.10,.02),(s*.07,.46,.10,.02)],cr,.02).slab((s*.37,-.46,.05),(s*.37,.46,.05),.33,.06,cr,rng,taper=1,chips=0)
            for j in range(5):k.rope([(s*.14,.32-.13*j,.125,.012),(s*(.62-.10*(j%2)),.32-.13*j,.125,.012)],H('#6a4a34'),.002)
        k.rope([(.06,.50,.12,.05),(.05,-.40,.15,.05),(.06,-.72,.12,.05)],red,.006,((0,0,1),.25)).rope([(.36,.12,.14,.02),(.48,.24,.14,.02),(.58,.08,.14,.02),(.46,-.02,.14,.02),(.36,.12,.14,.02)],gn,.003)
    elif i==22:
        k.rope([(0,-.40,0,.30),(0,-.05,0,.38),(0,.26,0,.28)],H('#f08a2c'),.02).ell((0,-.06,.16),(.24,.28,.25),H('#ffe08a',1.4),.10).rope([(0,.34,0,.26),(0,.44,0,.12)],red,.01).rope([(0,-.48,0,.28),(0,-.54,0,.20)],red,.01)
        for a in np.arange(8)*pi_/4:k.rope([(math.sin(a)*.27,.30,math.cos(a)*.27,.025),(math.sin(a)*.385,-.05,math.cos(a)*.385,.022),(math.sin(a)*.30,-.42,math.cos(a)*.30,.025)],g,.004)
        k.rope([(0,.46,0,.03),(0,.76,0,.03)],g,.006).rope([(math.sin(a)*.09,.80+math.cos(a)*.09,0,.028) for a in np.linspace(0,2*pi_,15)],g,.004);[k.rope([(x,-.56,.05,.03),(x*1.3,-.74,.05,.028),(x*1.4,-.86,.05,.004)],red*1.2,.004) for x in(-.09,0,.09)]
    elif i==23:
        k.ell((0,-.22,0),(.50,.42,.40),lea,.04).rope([(0,.10,0,.24),(0,.26,0,.17),(0,.42,0,.26)],lea*1.1,.06).rope([(math.sin(a)*.19,.25,math.cos(a)*.17,.045) for a in np.linspace(0,2*pi_,19)],g,.008)
        for x,y,z in((.42,-.56,.3),(.60,-.60,.1),(-.46,-.58,.3),(.30,-.62,.44)):k.ell((x,y,z),(.14,.05,.13),g,.006).ell((x,y+.03,z),(.10,.04,.09),gl,.006)
        k.ell((0,-.20,.38),(.17,.17,.05),g,.006).ell((0,-.20,.42),(.10,.10,.03),gl*.9,.004)
    return k
def main(kind,out):
    cols,rows=(8,4) if kind=='fish' else (6,4)
    for c in range(cols*rows):
        if kind=='fish':put(fish(c%8,c//8),c,'scale',cols,rows,(.12,.10,-.10),1.24)
        else:put(trade(c),c,{1:'rock',4:'metal',20:'gold',6:'gem',11:'gem',14:'gem'}.get(c,'skin'),cols,rows,(.42 if c in(5,7,16) else .30,.0,-.28) if c in(2,3,4,5,7,9,16,23,1) else (.10,0,-.16))
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=False;S.render.resolution_x,S.render.resolution_y=cols*192,rows*192;S.render.film_transparent=True;S.view_settings.view_transform='Standard'
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));cam.data.type='ORTHO';cam.data.ortho_scale=cols*2;cam.location=(0,-20,0);cam.rotation_euler=(pi_/2,0,0);S.collection.objects.link(cam);S.camera=cam
    for e,col,r in((4.2,(1,.86,.66),(.75,.25,-.55)),(2.6,(.45,.65,1),(1.9,0,2.5)),(1.1,(.8,.85,1),(1.35,0,.2))):l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=e;l.data.color=col;l.data.angle=.12;l.rotation_euler=r;S.collection.objects.link(l)
    S.world=bpy.data.worlds.new('w2');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.6,1);S.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    S.render.filepath='/tmp/work/out/'+kind+'.png';bpy.ops.render.render(write_still=True)
    from PIL import Image,ImageFilter,ImageChops
    im=Image.open(S.render.filepath).convert('RGBA');W,Q=im.size;bg=np.zeros((Q,W,3));yy,xx=np.mgrid[0:192,0:192]/96.-1;r=np.hypot(xx,yy)
    tint=[P3(*(H(PAL[i][1])[:3])) for i in range(8)]
    for y in range(rows):
        for x in range(cols):
            c=(tint[x]*.9+P3(.03,.08,.16)) if kind=='fish' else P3(.10,.24,.38);bg[y*192:y*192+192,x*192:x*192+192]=(c*np.clip(1.15-r[...,None]*.85,.12,1)+P3(.012,.03,.06))
    bg=Image.fromarray((np.clip(bg,0,1)**(1/2.2)*255*.92).astype('u1')).convert('RGBA');a=im.split()[3];glow=a.filter(ImageFilter.GaussianBlur(9)).point(lambda v:int(v*.75));sh=Image.new('RGBA',im.size,(2,6,14,255));sh.putalpha(ImageChops.offset(glow,4,7));bg.alpha_composite(sh);bg.alpha_composite(im)
    bg.convert('RGB').resize((cols*128,rows*128),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,70,2)).save(out,quality=86)
main(sys.argv[1],sys.argv[2])
