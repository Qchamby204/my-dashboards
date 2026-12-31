"""The keepers of the seven lands beyond Sunvale. python bosses.py NAME TRIS [draft]"""
from beasts import *
import beasts
P3=lambda *a:np.array(a,float)
def cl(b,lo,hi,fn,mat,w,tris,h,half=True,name='plate',dens=1):
    k=Clay(lo,hi,h,not half);fn(k);return b.clay(k,mat,w={w:1} if isinstance(w,str) else w,half=half,tris=tris,name=name,dens=dens)
def horn(b,P,r,cols,w,tris=60,half=True,mat='bone',n=7,p=1.5,name='horn'):
    P=np.asarray(P,float);from scipy.interpolate import CubicSpline as CS
    q=CS(np.arange(len(P)),P)(np.linspace(0,len(P)-1,(len(P)-1)*4+1));u=np.linspace(0,1,len(q))[:,None];cols=np.asarray(cols,float);x=u[:,0]*(len(cols)-1);i=np.minimum(x.astype(int),len(cols)-2);c=cols[i]*(1-(x-i)[:,None])+cols[i+1]*(x-i)[:,None]
    b.part(lambda B:tube(B,'tooth','skin',G(q),r,c,{BONES[0]:1},n=n,taper=lambda t:1.08-1.04*t**p),mat,w if isinstance(w,dict) else {w:1},half,tris=tris,name=name)
def ring(b,c,R,r,axis,col,w,tris=120,mat='gold',half=False,arc=(0,2*pi_),n=5):
    a=nrm(P3(*axis));x=nrm(np.cross(a,[.2,.3,1]) if abs(a[2])<.9 else np.cross(a,[0,1,.1]));y=np.cross(a,x);full=arc[1]-arc[0]>6.2;t=np.linspace(*arc,29)[:-1] if full else np.linspace(*arc,20);p=P3(*c)+R*(np.cos(t)[:,None]*x+np.sin(t)[:,None]*y)
    b.part(lambda B:tube(B,'ring','gold',G(p),r,col,{BONES[0]:1},closed=full,n=n),mat,{w:1},half,tris=tris,name='ring')
def feather(b,p,d,n,L,W,col,tip,w,half=True,mat='cloth'):
    p,d,n=P3(*p),nrm(P3(*d)),P3(*n);n=nrm(n-d*np.dot(n,d));e=np.cross(d,n);v=[];c=[]
    for t,f in((0,.45),(.42,1.),(.82,.86)):
        o=p+d*L*t-n*L*.10*t*t;k=col*(1-t)+tip*t;v+=[o-e*W*f,o+n*W*.22,o+e*W*f];c+=[k*.8,k*1.15,k*.72]
    v.append(p+d*L-n*L*.12);c.append(tip*1.1);m=len(v);v+=[q-n*.006 for q in v];c+=[q*.6 for q in c];f=[]
    for i in(0,3):f+=[(i,i+1,i+4),(i,i+4,i+3),(i+1,i+2,i+5),(i+1,i+5,i+4)];f+=[(i+m,i+3+m,i+5+m),(i+m,i+5+m,i+2+m)]
    f+=[(6,7,9),(7,8,9),(6+m,9+m,8+m)];b.add(np.array(v),np.array(f),np.array(c),mat,w={w:1} if isinstance(w,str) else w,half=half,tris=len(f),name='leaf')
def cloth(b,fn,nu,nv,col,w,half=True):
    u=np.linspace(0,1,nu+1);v=np.linspace(0,1,nv+1);p=np.array([fn(a,e) for e in v for a in u],float);c=np.array([col(a,e) for e in v for a in u],float);f=[]
    for j in range(nv):
        for i in range(nu):a=j*(nu+1)+i;f+=[(a,a+1,a+nu+2),(a,a+nu+2,a+nu+1)]
    m=len(p);f=np.array(f);nn=np.zeros_like(p);t=p[f];g=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
    for k in range(3):np.add.at(nn,f[:,k],g)
    nn=nrm(nn);b.add(np.concatenate([p,p-nn*.012]),np.concatenate([f,f[:,::-1]+m]),np.concatenate([c,c*.55]),'cloth',w=w if isinstance(w,dict) else {w:1},half=half,tris=len(f)*2,name='cape')
def man(name,body,head,hip,knee,foot,sh,el,ha,rl=(.15,.12,.11),ra=(.14,.10,.10),chest=(.4,.3),more={}):
    J=dict(body=body,head=head,legP=hip,shinP=knee,armP=sh,handP=el);Pa=dict(body=None,head='body',legP=None,shinP='legP',armP='body',handP='armP');y=body[1]
    caps=dict(body=[((0,y,0),(0,sh[1],0),chest[1],chest[0]*.8),((0,sh[1],0),(sh[0]*.6,sh[1],0),chest[0]*.7,.16)],head=[(head,(head[0],head[1]+.25,head[2]+.05),.12,.2)],legP=[(hip,knee,rl[0],rl[1])],shinP=[(knee,foot,rl[1],rl[2])],armP=[(sh,el,ra[0],ra[1])],handP=[(el,ha,ra[1],ra[2])])
    return Beast(name,J,Pa,caps)
LEG,ARM=('legP','shinP'),('armP','handP')

def hart(h=.0075):
    F=((.17,1.05,.36),(.18,.62,.34),(.18,.28,.36),(.18,.05,.40));Hd=((.17,1.05,-.46),(.19,.66,-.38),(.19,.36,-.58),(.19,.05,-.50))
    J,Pa,caps=legcaps(F,Hd,(.11,.06,.045),(.14,.075,.045));J=dict(body=(0,1.06,0),head=(0,1.66,.68),jaw=(0,1.655,.86),tail=(0,1.22,-.66),**J);Pa=dict(body=None,head='body',jaw='head',tail='body',**Pa)
    caps.update(body=[((0,1.12,.26),(0,1.13,-.44),.30,.24),((0,1.25,.44),(0,1.52,.60),.22,.15)],head=[((0,1.74,.78),(0,1.66,1.1),.15,.08)],jaw=[((0,1.61,.92),(0,1.58,1.1),.03,.03)],tail=[((0,1.2,-.74),(0,1.05,-.82),.06,.05)])
    b=Beast('hart',J,Pa,caps);rng=np.random.default_rng(3)
    m,d,cr,dk=H('#8a3d20'),H('#3f1c20'),H('#ecd2a0'),H('#2a1416');cop,cp2,ver=H('#c8683a'),H('#f0a668'),H('#4fae98');hot=lava('#ff8a22',1.4,1.5);fall=[H('#e8892a'),H('#c2431f'),H('#f0bf3c')]
    c=Clay((0,-.02,-1.05),(.55,2.0,1.35),h)
    c.ell((0,1.12,.26),(.26,.34,.33),m).ell((0,1.11,-.08),(.225,.25,.40),m,.14).ell((0,1.15,-.46),(.22,.25,.26),m,.12).rope([(0,1.20,.40,.25),(0,1.46,.57,.175),(0,1.66,.70,.135)],m,.1)
    c.ell((0,1.735,.79),(.112,.12,.165),m,.05).rope([(0,1.72,.90,.092),(0,1.665,1.10,.060),(0,1.645,1.19,.052)],m*1.15,.04).ell((0,1.655,1.235),(.050,.036,.026),dk,.015).ell((.022,1.66,1.255),(.014,.012,.014),dk*.3,.005,cut=True)
    c.ell((.094,1.755,.885),(.026,.022,.034),dk*.4,.012,cut=True).rope([(.03,1.80,.95,.014),(.085,1.79,.90,.024),(.115,1.775,.80,.018)],m*.8,.012).ell((0,1.625,1.02),(.045,.014,.16),dk,.01,cut=True)
    c.rope([(.095,1.80,.72,.036),(.20,1.84,.67,.056),(.30,1.83,.62,.030),(.345,1.81,.59,.004)],m,.02,((0,.4,1),.35)).rope([(.12,1.80,.74,.018),(.20,1.835,.695,.034),(.29,1.828,.64,.014)],cr*.7,.008,((0,.4,1),.35))
    c.ell((.165,1.02,.36),(.12,.27,.18),m,.06).rope([(.17,.90,.36,.105),(.18,.62,.34,.066),(.18,.45,.35,.046),(.18,.28,.36,.044),(.18,.12,.37,.046)],m,.04,tip=dk)
    c.ell((.165,1.04,-.45),(.12,.28,.22),m,.06).rope([(.18,.86,-.42,.125),(.19,.66,-.38,.080),(.19,.52,-.48,.052),(.19,.36,-.575,.042),(.19,.20,-.54,.040),(.19,.12,-.52,.045)],m,.04,tip=dk)
    for z in(.40,-.49):
        for q in(-1,1):c.rope([(.185+q*.024,.10,z-.03,.044),(.185+q*.030,.030,z+.02,.040),(.185+q*.026,.016,z+.070,.014)],cop if q>0 else ver,.005,tip=cp2)
    # The kiln still burns behind its ribs.
    c.ell((.185,1.08,-.02),(.052,.165,.25),hot,.012)
    for i in range(5):z=.20-.105*i;c.rope([(.12,1.32,z+.03,.022),(.238,1.20,z+.02,.022),(.258,1.06,z,.022),(.205,.91,z-.01,.020),(.10,.86,z,.012)],cop if i%2 else ver,.006,tip=cp2)
    c.shell(lambda c:.02*sm(.8,.95,c.ax[1])[None,:,None]*sm(.80,.66,c.ax[2])[None,None,:])
    def zone(p):
        if p[1]<.78 or p[2]>.66 or p[1]>1.66 or(abs(p[2]+.02)<.27 and p[0]>.13 and .90<p[1]<1.27):return 0
        return .062 if p[2]>.2 else .075
    def fur(p,n):
        x,y,z=p;ruff=sm(.22,.40,z);un=n[1]<-.5 and z<.3
        if un:return None
        if ruff>.5:return dict(d=(.35*(x>.03),-.85,-.35+.5*(n[2]>.4)),L=.23,w=.048,col=(cr*.72 if n[2]>.0 else m*.9),tip=(cr*1.08 if n[2]>0 else cp2*.8),lift=.42,order=-y,keep=.55)
        return dict(d=(.1,-.35,-1),L=.14,w=.044,col=m*.8,tip=m*1.5,lift=.22,order=-z,keep=.12)
    print('clumps',c.scatter(rng,zone,fur));b.clay(c)
    hd,bd={'head':1},{'body':1}
    j=Clay((0,1.5,.8),(.15,1.75,1.3),h*.8);j.rope([(0,1.615,.86,.055),(0,1.598,1.04,.038),(0,1.60,1.17,.030)],m,.02).lock([(0,1.57,.98,.03),(0,1.48,.97,.034),(0,1.36,.93,.003)],cr*.8,.01,((1,0,0),.7),cr);b.clay(j,w={'jaw':1},tris=110)
    t=Clay((0,.85,-1.0),(.2,1.35,-.55),h);
    for i in range(3):t.lock([(.02*i,1.24,-.66,.05),(.05*i,1.20,-.76,.06),(.06*i,1.06,-.84,.04),(.05*i,.95,-.84,.003)],m if i else cr*.8,.012,((.3,0,1),.6),cr)
    b.clay(t,w={'tail':1},tris=40)
    # a chamfron and breast collar of beaten copper
    cl(b,(0,1.55,.75),(.2,2.0,1.2),lambda k:k.rope([(0,1.875,.80,.035),(0,1.86,.90,.045),(0,1.775,1.00,.038),(0,1.715,1.10,.010)],cop,.01,((0,1,.45),.35),tip=cp2).rope([(0,1.83,.93,.030),(.07,1.85,.88,.026),(.13,1.82,.78,.008)],cop,.01,((.2,1,.3),.5),tip=cp2),'gold','head',90,h*.8)
    orb(b,(0,1.848,.925),.026,H('#ff9a30',1.5),hd,glow=1.4,half=False,sz=(.8,1.2,.7));orb(b,(.100,1.757,.885),.019,H('#ffb84a',1.7),hd,glow=1.4,sz=(.8,.62,1.3),tris=36)
    def collar(k):
        for i in range(4):
            a=.0+.42*i;o=P3(math.sin(a)*.30,1.12-.03*i+.12*i*i*.12,.24+math.cos(a)*.36);k.rope([(*(o+[0,.12,-.03]),.05),(*o,.062),(*(o+[0,-.16,-.02]),.008)],cop if i%2 else ver,.004,((math.sin(a),0,math.cos(a)),.35),tip=cp2)
    cl(b,(0,.8,0),(.5,1.4,.75),collar,'gold','body',150,h)
    # the rack: raw copper, gone green toward the skull
    beam=[(.055,1.84,.72),(.15,2.02,.62),(.34,2.20,.54),(.54,2.42,.54),(.62,2.68,.64),(.56,2.90,.78)];co=[ver*.8,ver,cop,cop*1.1,cp2]
    horn(b,beam,.044,co,'head',110,mat='gold',p=2.2)
    for i,P,r in((1,[(.13,1.98,.64),(.15,2.06,.82),(.13,2.20,.98)],.028),(1,[(.13,2.0,.62),(.10,2.14,.72),(.05,2.30,.80)],.022),(2,[(.32,2.19,.54),(.48,2.18,.62),(.64,2.28,.74)],.028),(3,[(.50,2.38,.54),(.68,2.44,.50),(.84,2.60,.52)],.028),(3,[(.50,2.36,.54),(.46,2.54,.40),(.44,2.74,.32)],.026),(4,[(.62,2.66,.63),(.76,2.80,.62),(.84,2.98,.70)],.022),(4,[(.61,2.64,.62),(.52,2.80,.54),(.40,2.96,.56)],.020)):horn(b,P,r,[cop,cop*1.1,cp2],'head',34,mat='gold',n=6)
    for i,(x,y,z) in enumerate(((.16,2.02,.62),(.30,2.16,.55),(.44,2.30,.54),(.57,2.46,.55),(.61,2.60,.60),(.62,2.24,.70),(.46,2.62,.36),(.74,2.52,.51),(.70,2.76,.62),(.14,2.10,.88))):
        a=i*2.1;leaf(b,(x,y,z),(math.sin(a)*.6,-.55,math.cos(a)*.6),(.2,.4,1),.12+.02*(i%3),fall[i%3],hd)
    return b,(0,1.5,.1),7.6

def aurum(h=.0072):
    b,_,_=goldmane(h);b.name='aurum';rng=np.random.default_rng(4);g,lt,dk=H('#f2a92e'),H('#fff0b0'),H('#8a4a18');red=H('#a81e2c')
    # The mask of office covers the brow and nose, and never blinks.
    def mask(k):
        k.rope([(0,1.36,.93,.05),(0,1.335,1.03,.055),(0,1.275,1.13,.045),(0,1.225,1.24,.030),(0,1.20,1.31,.008)],g,.01,((0,1,.5),.4),tip=lt).rope([(.02,1.315,1.06,.030),(.10,1.315,1.05,.036),(.19,1.345,.96,.028),(.26,1.42,.86,.004)],g,.008,((0,.6,1),.5),tip=lt).rope([(.06,1.20,1.17,.012),(.13,1.17,1.08,.030),(.205,1.20,.96,.030),(.27,1.24,.84,.004)],g*.9,.008,((1,0,.5),.4),tip=lt)
        for i in range(4):
            a=.10+.34*i;o=P3(math.sin(a),math.cos(a),0);k.rope([(*(P3(0,1.29,.98)+o*.10),.036),(*(P3(0,1.29,.92)+o*.26),.036),(*(P3(0,1.29,.84)+o*(.50-.06*i)),.003)],g,.004,((0,.2,1),.4),tip=lt)
    cl(b,(0,1.1,.7),(.55,1.9,1.4),mask,'gold','head',560,h*.85);orb(b,(0,1.345,1.045),.036,H('#ff4a2a',1.5),{'head':1},glow=1.3,half=False,sz=(.8,1.3,.6))
    # the noon sun stands behind the mane
    def rays(k):
        k.rope([(math.sin(a)*.46,1.10+math.cos(a)*.46,.40,.034) for a in np.linspace(0,1.95,14)],dk*1.5,.004)
        for i in range(7):
            a=.0+.30*i;o=P3(math.sin(a),math.cos(a),0);L=.44 if i%2==0 else .28;c0=P3(0,1.10,.40);k.rope([(*(c0+o*.44),.050),(*(c0+o*(.46+L*.5)+[0,0,-.03]),.056),(*(c0+o*(.46+L)+[0,0,-.12]),.003)],g if i%2==0 else red*1.4,.004,((0,0,1),.34),tip=lt)
    cl(b,(0,.8,.1),(1.05,2.15,.6),rays,'gold','head',430,h)
    # broken barding over the shoulders and haunch
    def bard(k):
        for i in range(3):
            y=.98-.13*i;k.rope([(.13,y+.10,.30-.02*i,.05),(.275+.01*i,y,.32,.085),(.30,y-.12,.31,.05),(.29,y-.21,.30,.006)],g if i!=1 else red,.004,((1,.2,0),.36),tip=lt)
        for i in range(4):z=.02-.17*i;k.rope([(.0,1.075-.012*i,z,.075),(.13,1.03-.012*i,z,.08),(.225,.90,z-.01,.062),(.245,.78,z-.02,.008)],red if i%2 else g,.004,((.5,1,0),.3),tip=lt if i%2==0 else g)
    cl(b,(0,.55,-.75),(.5,1.3,.6),bard,'gold','body',470,h)
    for z in(.08,-.09,-.26,-.43):orb(b,(0,1.135,z-.06),.032,g*1.2,{'body':1},half=False,mat='gold',sz=(.8,1.6,1),tris=24)
    def cuff(n,x,y,z):cl(b,(0,y-.15,z-.2),(.42,y+.2,z+.25),lambda k:[k.rope([(x+math.cos(q)*.072,y+.09,z+math.sin(q)*.075,.028),(x+math.cos(q)*.086,y,z+math.sin(q)*.088,.034),(x+math.cos(q)*.10,y-.08,z+math.sin(q)*.10,.006)],g,.006,((math.cos(q),0,math.sin(q)),.4),tip=lt) for q in np.arange(5)*1.257],'gold',n,120,h)
    cuff('foreshinP',.22,.33,.355);cuff('hindshinP',.21,.36,-.49)
    return b,(0,.95,.1),6.0

def skeld(h=.0085):
    b=man('skeld',(0,.98,0),(0,1.72,.12),(.20,.88,0),(.22,.48,.04),(.22,.08,0),(.48,1.50,0),(.62,1.10,.02),(.66,.74,.14),rl=(.17,.14,.13),ra=(.16,.12,.11),chest=(.46,.30));rng=np.random.default_rng(9)
    ice,deep,skin,fur,iron,cloth_,lea=H('#8fd0ee'),H('#2f69a8'),H('#4a7fa8'),H('#5b4a4e'),H('#4c5468'),H('#28385c'),H('#4a3a3a');lt=np.append(H('#e6fbff',1.1),.45);glow=H('#8df4ff',1.6);W=lambda *a:tuple(a)
    c=Clay((0,.55,-.75),(.95,2.0,.75),h)
    c.ell((0,1.42,.0),(.43,.27,.28),skin,.05).ell((0,1.12,.02),(.32,.27,.23),skin,.1).ell((0,.92,0),(.29,.17,.21),cloth_,.05).ell((.18,1.44,.19),(.20,.14,.12),skin*1.1,.05)
    for i in range(3):c.ell((.075,1.26-.10*i,.225-.008*i),(.075,.052,.04),skin*1.1,.02)
    c.rope([(.0,1.50,.0,.2),(.40,1.54,-.02,.15)],skin,.08)
    # belt of anchor chain, and mail of a drowned ship
    for i in range(8):a=.05+i*.42;c.rope([(math.sin(a-.12)*.30,.985,math.cos(a-.12)*.225,.028),(math.sin(a+.12)*.30,.985,math.cos(a+.12)*.225,.028)],iron*(1.5 if i%2 else .9),.004,((0,1,0),.6) if i%2 else None)
    for r in range(3):
        for i in range(6):a=.1+(i+.5*(r%2))*.54;o=P3(math.sin(a)*.30,0,math.cos(a)*.235);y=.92-.11*r;c.rope([(*(o+[0,y,0]),.075),(*(o*1.10+[0,y-.12,0]),.070),(*(o*1.14+[0,y-.17,0]),.012)],(iron if (i+r)%2 else cloth_)*1.15,.004,(tuple(o),.30))
    c.shell(.01)
    def zone(p):return .085 if p[1]>1.50 and p[2]<.22 or(p[2]<-.10 and p[1]>.95) or(p[0]>.36 and p[1]>1.40) else 0
    def pelt(p,n):
        x,y,z=p;return dict(d=(.8*x/.4,-.75,-.25 if z<.1 else .5),L=.30,w=.062,col=fur*.45,tip=fur*1.1 if rng.random()<.75 else H('#b9cbd6'),lift=.45,order=-y,keep=.7)
    print('clumps',c.scatter(rng,zone,pelt));b.clay(c,'fur',w=('body',))
    k=Clay((0,.85,.1),(.4,1.6,.6),h*.9);k.slab((0,.90,.27),(0,1.06,.25),.10,.045,iron,rng,taper=.9,chips=2).crystal((0,.915,.30),(0,1.06,.30),.05,deep,lt,rng,glow=1)
    b.clay(k,'metal',w={'body':1},tris=90,name='rock')
    # Icebergs calve from the shoulders and back.
    def berg(k):
        for a,e,r in(((.36,1.58,-.06),(.62,2.10,-.22),.105),((.26,1.60,-.16),(.34,2.30,-.42),.115),((.46,1.56,.02),(.84,1.88,-.02),.075),((.12,1.56,-.22),(.13,2.06,-.56),.09),((.30,1.38,-.24),(.52,1.62,-.62),.07),((.52,1.50,-.10),(.90,1.66,-.26),.06),((.42,1.60,-.12),(.50,1.96,-.34),.07)):k.crystal(a,e,r,deep,lt,rng,glow=.3)
    cl(b,(0,1.2,-.8),(1.1,2.5,.2),berg,'gem','body',380,h,name='ice')
    # face, helm of a longship's prow, and a beard that has never thawed
    def face(k):k.ell((0,1.80,.14),(.145,.17,.15),skin,.02).ell((0,1.70,.20),(.11,.10,.10),skin,.04).rope([(0,1.80,.29,.030),(0,1.745,.325,.036)],skin*1.15,.02).ell((.062,1.815,.275),(.040,.024,.03),H('#0a1420'),.012,cut=True).ell((.09,1.75,.235),(.05,.04,.05),skin*1.1,.03)
    cl(b,(0,1.5,-.1),(.3,2.1,.45),face,'skin','head',220,h*.8)
    def helm(k):k.ell((0,1.875,.12),(.175,.155,.185),iron,.02).rope([(0,2.05,.10,.022),(0,1.99,.25,.026),(0,1.89,.315,.024),(0,1.78,.345,.012)],iron*1.9,.006).rope([(0,1.875,.315,.026),(.09,1.865,.285,.026),(.165,1.86,.17,.024),(.17,1.86,.0,.022),(.10,1.86,-.08,.02)],iron*1.9,.006).rope([(.155,1.86,.16,.04),(.165,1.74,.17,.036),(.135,1.65,.20,.008)],iron*1.2,.006,((1,0,.3),.4))
    cl(b,(0,1.55,-.15),(.3,2.15,.45),helm,'metal','head',250,h*.8)
    orb(b,(.064,1.813,.272),.024,glow,{'head':1},glow=1.6,sz=(1.4,.55,.8),tris=24)
    horn(b,[(.15,1.95,.10),(.32,1.98,.09),(.46,2.10,.14),(.48,2.32,.24)],.055,[iron,ice*.7,ice,H('#f2fdff')],'head',90,mat='gem')
    def crest(k):
        for i in range(4):k.crystal((0,2.0-.02*i,.18-.10*i),(0,2.30-.05*i,.10-.17*i),.05,deep,lt,rng,glow=.3)
        for x,L,r in((0,.46,.055),(.055,.40,.048),(.10,.32,.040),(.135,.22,.030)):k.crystal((x,1.73,.30-x*.6),(x*1.5,1.72-L*1.15,.46-x*.8),r,ice*.8,lt,rng,glow=.25,point=.7)
        k.rope([(.0,1.735,.335,.022),(.06,1.72,.32,.028),(.12,1.66,.27,.022),(.15,1.56,.25,.004)],H('#dff4fb'),.008)
    cl(b,(0,1.2,-.5),(.3,2.4,.5),crest,'gem','head',360,h*.85,name='ice')
    def leg(k):
        k.rope([(.20,.90,0,.165),(.22,.62,.03,.145),(.22,.48,.05,.115),(.22,.36,.0,.12),(.22,.14,-.01,.09)],cloth_,.04).rope([(.22,.13,-.02,.12),(.225,.07,.10,.10),(.23,.05,.22,.07)],lea,.03).rope([(.22,.60,.13,.05),(.22,.50,.18,.075),(.22,.38,.14,.03)],iron*1.6,.006)
        for r in range(2):
            for q in range(7):a=q*.9;o=P3(math.cos(a),0,math.sin(a));y=.40-.12*r;k.lock([(*(P3(.22,y,0)+o*.09),.04),(*(P3(.22,y-.07,0)+o*.14),.045),(*(P3(.22,y-.19,0)+o*.16),.004)],fur*.7,.01,(tuple(o),.6),fur*1.1)
    k=Clay((0,-.02,-.3),(.5,1.1,.4),h);leg(k);b.clay(k,'fur',w=LEG,tris=430,name='limb')
    def spikes(k):
        for x,y in((-.06,.0),(.0,.04),(.06,.0)):k.crystal((.22+x,.50+y,.18),(.22+x*2,.68+y,.27),.032,deep,lt,rng,glow=.3)
    cl(b,(0,.4,0),(.5,.85,.4),spikes,'gem','shinP',60,h*.9,name='ice')
    def arm(k):
        k.ell((.50,1.49,0),(.16,.17,.16),skin,.03).rope([(.52,1.42,0,.145),(.58,1.24,.0,.125),(.62,1.10,.02,.095),(.645,.96,.06,.11),(.66,.80,.12,.080)],skin,.04).ell((.555,1.26,.06),(.08,.11,.07),skin*1.1,.04).ell((.665,.72,.15),(.085,.09,.09),skin,.03)
        for q in range(4):k.rope([(.62+.03*q,.71,.22,.030),(.615+.03*q,.64,.235,.028),(.62+.028*q,.61,.18,.024)],skin*1.08,.008)
        for q in range(6):a=q*1.05;o=P3(math.cos(a),0,math.sin(a));k.rope([(*(P3(.632,1.04,.04)+o*.095),.045),(*(P3(.655,.88,.09)+o*.105),.040),(*(P3(.66,.82,.11)+o*.10),.01)],iron if q%2 else lea,.004,(tuple(o),.4),tip=iron*1.7)
    k=Clay((.25,.5,-.3),(1.0,1.75,.45),h);arm(k);b.clay(k,'skin',w=ARM,tris=520,name='limb')
    # The shield he is named for: a round of black ice with a sun trapped in it. A mast, broken and frozen, for an axe.
    S=P3(.86,.86,.16)
    def shield(k):
        k.ell(S,(.055,.42,.42),deep*.8,.01)
        for i in range(12):a=i*pi_/6;o=P3(0,math.sin(a),math.cos(a));k.crystal(S+o*.36,S+o*(.60 if i%2 else .50),.075,deep,lt,rng,glow=.3)
        for i in range(8):a=i*pi_/4+.2;o=P3(0,math.sin(a),math.cos(a));k.crystal(S+[.05,0,0]+o*.10,S+[.04,0,0]+o*.33,.045,ice*.7,lt,rng,glow=.6)
        k.rope([(S[0]+.02,S[1]+.40*math.sin(a),S[2]+.40*math.cos(a),.028) for a in np.linspace(0,2*pi_,25)],iron*1.7,.004)
    cl(b,(.65,.1,-.6),(1.1,1.6,.95),shield,'gem','handP',760,h,half=False,name='ice');orb(b,S+[.05,0,0],.10,H('#dffbff',1.5),{'handP':1},glow=1.5,half=False,sz=(.5,1,1),tris=60)
    A=P3(-.665,.70,.15)
    b.part(lambda B:tube(B,'haft','wood',G(np.array([A+[0,-.10,-.62],A+[0,-.02,-.1],A+[0,.06,.5],A+[0,.12,.98]])),.040,H('#6b5444'),{BONES[0]:1},n=8),'wood',{'handN':1},False,tris=48,name='haft')
    def axe(k):
        o=A+[0,.095,.80]
        ax,up=nrm(P3(0,.12,1)),nrm(P3(0,1,-.12))
        for s in(1,-1):
            for r,wd,c_,z in((.20,.13,deep,.050),(.33,.085,ice,.026),(.42,.050,np.append(H('#f4feff',1.1),.5),.010)):k.rope([(*(o+up*s*(r*math.cos(a)+.02)+ax*r*1.15*math.sin(a)),wd*(1-.6*(abs(a)/1.15)**2)+.004) for a in np.linspace(-1.15,1.15,9)],c_,.004,((1,0,0),z/wd))
            for a_,L in((-.75,.16),(0,.20),(.75,.16)):q=o+up*s*(.40*math.cos(a_)+.02)+ax*.46*math.sin(a_);k.crystal(q,q+(up*s*math.cos(a_)+ax*math.sin(a_))*L,.034,ice,lt,rng,glow=.4)
        k.crystal(o+[0,.02,.14],o+[0,.06,.52],.05,ice,lt,rng,glow=1).rope([(*(o+[0,-.005,-.14]),.06),(*(o+[0,.01,.14]),.06)],iron*1.5,.01)
    cl(b,(-.95,.2,.4),(-.4,1.5,1.6),axe,'gem','handN',420,h,half=False,name='ice')
    return b,(0,1.25,0),6.4

def vesper(h=.0078):
    F=((.18,.85,.24),(.20,.54,.30),(.20,.24,.24),(.20,.05,.30));Hd=((.18,.85,-.42),(.21,.50,-.30),(.20,.26,-.52),(.20,.05,-.44))
    J,Pa,caps=legcaps(F,Hd,(.14,.08,.05),(.16,.09,.05));J=dict(body=(0,.86,0),head=(0,1.30,.42),jaw=(0,1.40,.80),tail=(0,.94,-.60),wingP=(.18,1.10,.12),wingP2=(.78,1.62,-.02),**J);Pa=dict(body=None,head='body',jaw='head',tail='body',wingP='body',wingP2='wingP',**Pa)
    caps.update(body=[((0,.95,.22),(0,.92,-.42),.28,.22),((0,1.15,.30),(0,1.2,.35),.2,.2)],head=[((0,1.45,.52),(0,1.45,.6),.24,.24)],jaw=[((0,-5,0),(0,-6,0),.01,.01)],tail=[((0,.92,-.66),(0,.9,-1.0),.1,.1)])
    # joints with a number after the side need a twin of their own
    j2=J.pop('wingP2');Pa.pop('wingP2');b=Beast('vesper',J,Pa,caps)
    for s,n in((1,'P'),(-1,'N')):b.j['wing'+n+'2']=np.array(j2)*[s,1,1];b.parent['wing'+n+'2']='wing'+n
    BONES[:]=list(b.j);tw=lambda q:q.replace('P2','#').replace('N2','P2').replace('#','N2') if q[-1]=='2' and q[:4]=='wing' else q[:-1]+'N' if q[-1]=='P' else q[:-1]+'P' if q[-1]=='N' else q;SWAP[:]=[BONES.index(tw(q)) for q in BONES]
    rng=np.random.default_rng(12);m,d,c_,sil,vi=H('#5a3fb0'),H('#1e1846'),H('#cdbcf8'),H('#c8c4ec'),H('#8a5cf0');gold=H('#f0c060');star=np.append(H('#ffe6ff',1.4),1.4)
    c=Clay((0,-.02,-1.0),(.62,2.05,1.0),h)
    c.ell((0,.98,.20),(.27,.31,.32),m).ell((0,.92,-.12),(.23,.25,.36),m,.14).ell((0,.92,-.42),(.21,.23,.26),d*1.5,.12).rope([(0,1.12,.30,.25),(0,1.36,.46,.22)],m,.12)
    c.ell((0,1.47,.54),(.27,.24,.22),m,.06).ell((.115,1.46,.71),(.135,.15,.055),c_,.03).ell((.115,1.46,.765),(.095,.105,.035),c_*.8,.02,cut=True).ell((.115,1.47,.735),(.058,.062,.03),d*.4,.01).ell((0,1.56,.74),(.035,.10,.05),d*1.6,.03)
    c.rope([(.02,1.545,.80,.024),(.13,1.61,.79,.034),(.25,1.72,.66,.036),(.34,1.90,.50,.003)],d*1.4,.012,((0,.2,1),.6),tip=vi)
    c.ell((.165,.80,.25),(.13,.25,.18),m,.06).rope([(.18,.70,.27,.12),(.20,.54,.30,.075),(.20,.38,.265,.05),(.20,.24,.24,.042),(.20,.08,.25,.045)],sil*.7,.04)
    c.ell((.165,.80,-.42),(.14,.26,.21),d*1.6,.06).rope([(.19,.66,-.38,.13),(.21,.50,-.30,.085),(.20,.37,-.42,.052),(.20,.26,-.52,.042),(.20,.08,-.48,.045)],sil*.7,.04)
    for z in(.27,-.46):
        for q in(-1,0,1):x=.20+q*.055;c.rope([(.20+q*.02,.05,z,.036),(x,.045,z+.09,.030),(x+q*.02,.04,z+.16,.026)],sil*.75,.01).rope([(x+q*.02,.05,z+.16,.024),(x+q*.025,.055,z+.22,.018),(x+q*.03,.008,z+.28,.002)],d*.8,.004)
        c.rope([(.20,.05,z-.03,.03),(.20,.04,z-.10,.022),(.20,.008,z-.15,.002)],d,.004)
    c.shell(.014)
    def zone(p):
        if p[1]<.52 or(p[2]>.64 and p[1]>1.28):return 0
        return .062
    def plume(p,n):
        x,y,z=p;br=sm(.0,.5,n[2])*sm(.2,.35,z)*(y<1.3);col=d*1.3*(1-br)+m*.9*br;tip=(vi if not br>.5 else c_)
        if y>1.26:return dict(d=(.6*np.sign(x),.35,-1),L=.17,w=.042,col=m*.7,tip=vi*1.2,lift=.35,order=-z,keep=.4,flat=.32)
        return dict(d=(.12,-.75 if z>0 else -.4,-.75),L=.17,w=.052,col=col,tip=tip*(.8+.4*rng.random()),lift=.22,order=-y*.7-z*.3,keep=.24,flat=.30)
    print('clumps',c.scatter(rng,zone,plume));b.clay(c)
    hd={'head':1};b.part(lambda B:tube(B,'beak','bone',G(np.array([(0,1.50,.76),(0,1.47,.85),(0,1.405,.90),(0,1.33,.875)])),.052,np.array([H('#e8a83a'),H('#f4c860'),H('#d08a2a'),H('#5a3414')]),{BONES[0]:1},n=8,taper=lambda t:1-.93*t**1.4),'bone',hd,False,tris=60,name='horn')
    orb(b,(.112,1.47,.772),.060,H('#ff9af0',1.6),hd,glow=1.5,sz=(1,1,.55),tris=60);orb(b,(.112,1.47,.808),.026,d*.2,hd,sz=(.55,1.3,.5),tris=24)
    # her orbits still turn about her head
    ring(b,(0,1.56,.50),.50,.013,(.32,1,.18),gold,'head',170);ring(b,(0,1.56,.50),.62,.010,(-.45,1,-.12),sil,'head',150)
    for p,r,co in(((.46,1.44,.66),.05,H('#ffd9a0',1.3)),((-.34,1.80,.16),.038,H('#a0f0ff',1.3)),((-.44,1.30,.92),.045,H('#ff9af0',1.3))):orb(b,p,r,co,hd,glow=.9,half=False,tris=50)
    # wings of night: a shoulder, an arm, and three rows of feathers
    A=[(.16,1.10,.12,.10),(.44,1.38,.10,.085),(.78,1.62,.00,.065),(1.20,1.74,-.14,.045),(1.62,1.66,-.40,.016)]
    def arm(k):
        k.rope(A,m,.03,tip=d*1.5);k.shell(.01);n=0
        def f(p,q):t=(p[0]-.16)/1.46;return dict(d=(.55,-.35,-1),L=.20-.05*t,w=.048,col=d*1.4,tip=vi*1.1,lift=.25,order=-p[2],keep=.3,flat=.30)
        k.scatter(rng,.075,f)
    k=Clay((.0,.8,-.9),(1.8,1.95,.4),h);arm(k)
    caps['wingP']=[(A[0][:3],A[2][:3],.10,.07)];caps['wingP2']=[(A[2][:3],A[4][:3],.07,.02)];b.clay(k,'fur',w=('wingP','wingP2'),tris=330,name='wing')
    pts=np.array(A)[:,:3];at=lambda t:np.array([np.interp(t*4,range(5),pts[:,i]) for i in range(3)])
    for i in range(15):
        t=.05+.95*i/14;p=at(t);a=t**1.3;dr=P3(.10+.95*a,-.62+.40*a,-.60-.10*a);L=.62+.36*math.sin(t*2.6);feather(b,p+[0,-.02,-.02],dr,(-.15,.45,-.6),L,.075,d*1.2,(vi if i%2 else m*1.4),'wingP2' if t>.5 else 'wingP')
    for i in range(12):
        t=.04+.9*i/11;p=at(t);a=t**1.3;dr=P3(.12+.8*a,-.62+.35*a,-.62);feather(b,p+[0,.0,.015],dr,(-.15,.5,-.5),.38,.062,m*.8,c_*.95,'wingP2' if t>.5 else 'wingP')
    for i in range(9):t=.12+.8*i/8;p=at(t)+P3(.03,-.16-.05*(i%3),-.12);orb(b,p+[0,.03,.03],.014,star[:3],{'wingP2' if t>.5 else 'wingP':1},glow=1.6,tris=8)
    for i in range(5):a=.02+.24*i;feather(b,(.03*i,.96,-.60),(math.sin(a),-.12,-math.cos(a)),(0,1,.1),.62-.05*i,.075,d*1.3,vi if i%2 else c_,'tail',half=True)
    return b,(0,1.1,0),7.4

def thorn(h=.0085):
    b=man('thorn',(0,1.02,0),(0,1.86,.08),(.16,.92,0),(.18,.50,.05),(.18,.06,.02),(.34,1.62,0),(.60,1.24,.04),(.70,.80,.18),rl=(.12,.10,.10),ra=(.09,.07,.07),chest=(.30,.2));rng=np.random.default_rng(17)
    bark,pith,moss,lf,lf2,rose,rose2=H('#4a3428'),H('#a8805a'),H('#4f7f34'),H('#5f9a30'),H('#a2cc48'),H('#c01f4c'),H('#ff7a9c');sap=lava('#c4ff5a',1.4,1.5);pale=H('#ead2a6')
    twist=lambda k,P,r,n,col,R,tw=2.2,tip=None:[k.rope([(p[0]+R*math.cos(q+tw*t),p[1],p[2]+R*math.sin(q+tw*t),r*(1-.25*t)) for t,p in((t,P[0]*(1-t)+P[1]*t) for t in np.linspace(0,1,7))],col*(.8+.4*(i%3)/2),.006,tip=tip) for i,q in enumerate(np.arange(n)*2*pi_/n)]
    def torso(k):
        k.ell((0,1.06,.0),(.12,.30,.10),bark,.04).ell((0,1.52,.0),(.27,.23,.17),bark,.1)
        k.ell((0,1.47,.15),(.10,.15,.10),sap,.02,cut=True)
        for i in range(9):
            q=i*.7+.2;k.rope([(math.cos(q)*.23,.80,math.sin(q)*.20,.050),(math.cos(q+.6)*.13,1.05,math.sin(q+.6)*.105,.045),(math.cos(q+1.1)*.17,1.28,math.sin(q+1.1)*.14,.045),(math.cos(q+1.4)*.25,1.52,math.sin(q+1.4)*.16,.045),(math.cos(q+1.5)*.20,1.70,math.sin(q+1.5)*.10,.03)],(bark,pith*.75,bark*1.4)[i%3],.008)
        # the ribs of a cradle, where the missing keeper sleeps
        for i in range(4):y=1.60-.09*i;k.rope([(.0,y+.02,.215,.012),(.09,y,.21,.020),(.19,y+.02,.145,.026),(.25,y+.08,.03,.03)],pith,.006)
        k.rope([(0,1.70,.02,.07),(0,1.86,.07,.060)],bark*1.2,.04).rope([(.10,1.72,.04,.05),(.24,1.72,.0,.075),(.36,1.64,.0,.09)],bark,.03)
        k.shell(.006)
        k.scatter(rng,lambda p:.075 if p[1]>1.62 and p[2]<.12 else 0,lambda p,n:dict(d=(.7,-.5,-.6),L=.17,w=.05,col=moss*.6,tip=lf2,lift=.4,order=-p[1],keep=.7))
    k=Clay((0,.6,-.45),(.6,2.0,.45),h);torso(k);b.clay(k,'wood',w=('body',))
    orb(b,(0,1.47,.115),.085,sap[:3],{'body':1},glow=1.5,half=False,sz=(.8,1.2,.7),tris=60)
    # a skirt of roots and petals
    for r,(y,L,n) in enumerate(((1.04,.46,7),(.96,.60,7))):
        for i in range(n):a=.1+(i+.5*r)*.46;o=P3(math.sin(a),0,math.cos(a)*.85);feather(b,P3(0,y,0)+o*(.13+.05*r),o*.55+[0,-.85,0],o+[0,.5,0],L,.105,(lf*.7,rose*.8)[(i+r)%2],(lf2,rose2)[(i+r)%2],'body')
    def face(k):
        k.ell((0,1.98,.10),(.115,.165,.115),pale,.01).ell((0,1.88,.135),(.070,.07,.075),pale,.03).rope([(0,2.02,.205,.014),(0,1.955,.235,.018),(0,1.945,.225,.014)],pale*1.05,.01).ell((.048,1.985,.205),(.034,.017,.03),H('#20140c'),.01,cut=True).rope([(.012,2.02,.215,.010),(.055,2.028,.20,.014),(.10,2.05,.15,.006)],pith*.7,.008).ell((0,1.895,.215),(.028,.009,.014),rose*.6,.006)
        for i in range(3):k.rope([(.045+.02*i,1.96-.02*i,.198-.018*i,.004),(.055+.02*i,1.88-.02*i,.175-.018*i,.005)],H('#7a5432'),.004)
        k.ell((0,2.04,.02),(.14,.15,.13),bark,.02)
    cl(b,(0,1.75,-.2),(.25,2.25,.35),face,'wood','head',300,h*.65)
    orb(b,(.049,1.985,.198),.020,H('#c8ff5a',1.6),{'head':1},glow=1.6,sz=(1.5,.55,.8),tris=24)
    bh=bark*1.5
    for P,r in(([(.05,2.14,.04),(.16,2.32,-.02),(.18,2.56,.04),(.30,2.76,.0)],.034),([(.09,2.10,.02),(.28,2.22,-.06),(.44,2.42,-.02),(.62,2.50,-.08)],.032),([(.02,2.15,.0),(.04,2.38,-.12),(.00,2.60,-.14),(.08,2.84,-.22)],.03),([(.11,2.06,-.02),(.30,2.06,-.14),(.46,2.16,-.24)],.026),([(.16,2.36,.0),(.06,2.50,.10),(.10,2.66,.14)],.02),([(.36,2.32,-.04),(.40,2.52,.10),(.52,2.68,.10)],.02)):vine(b,P,r,bh,{'head':1},[(.2+.2*i,i*2.2,r*2.3) for i in range(4)],tris=54,tip=rose2)
    def bloom(p,r,w,face=(0,.3,1)):
        f=nrm(P3(*face));x=nrm(np.cross(f,[.1,1,.2]));y=np.cross(f,x)
        for i in range(5):a=i*1.257;o=x*math.cos(a)+y*math.sin(a);feather(b,P3(*p)+o*r*.1,o+f*.45,f-o*.5,r,r*.42,rose*.75,rose2,w)
        orb(b,P3(*p)+f*r*.25,r*.22,H('#ffd95a',1.2),{w:1} if isinstance(w,str) else w,glow=.5,tris=16)
    bloom((.12,2.16,.10),.12,'head');bloom((.40,2.40,.02),.11,'head',(.3,.6,1));bloom((.17,2.52,.06),.09,'head');bloom((.30,1.76,.08),.15,'body',(.4,.7,1))
    for i in range(7):a=.55+.36*i;o=P3(math.sin(a),0,math.cos(a));feather(b,P3(0,2.06,.02)+o*.12,o*.4+[0,-1,0],o,.42+.10*(i%2),.045,moss*.8,lf2,'head')
    for i,(x,y,z) in enumerate(((.18,2.56,.04),(.30,2.74,.0),(.60,2.50,-.08),(.45,2.42,-.02),(.45,2.16,-.23),(.06,2.80,-.2),(.52,2.66,.1),(.02,2.5,-.13))):leaf(b,(x,y,z),(math.sin(i*2)*.7,.5,math.cos(i*2)*.6),(.1,.4,1),.15,lf if i%2 else lf2,{'head':1})
    def leg(k):
        for i in range(5):q=i*1.257;k.rope([(.16+.09*math.cos(q),.95,.09*math.sin(q),.055),(.175+.06*math.cos(q+.8),.70,.03+.06*math.sin(q+.8),.052),(.18+.055*math.cos(q+1.5),.48,.05+.055*math.sin(q+1.5),.046),(.18+.05*math.cos(q+2.2),.24,.0+.05*math.sin(q+2.2),.044),(.18+.10*math.cos(q+2.6),.06,.03+.11*math.sin(q+2.6),.042),(.18+.24*math.cos(q+2.7),.012,.05+.26*math.sin(q+2.7),.008)],(bark,pith*.7,bark*1.4)[i%3],.012)
        k.rope([(.18,.56,.11,.04),(.18,.49,.15,.05),(.18,.40,.12,.012)],moss,.01)
    k=Clay((-.12,-.02,-.4),(.55,1.1,.45),h,True);leg(k);b.clay(k,'wood',w=LEG,tris=440,name='limb')
    def arm(k):
        for i in range(4):q=i*1.571;k.rope([(.33+.05*math.cos(q),1.64+.05*math.sin(q),.05*math.sin(q+1),.052),(.47+.03*math.cos(q+1),1.45,.02+.045*math.sin(q+1),.046),(.60+.03*math.cos(q+2),1.24,.04+.035*math.sin(q+2),.042),(.66+.04*math.cos(q+3),1.02,.11+.045*math.sin(q+3),.044),(.70+.03*math.cos(q+4),.84,.17+.03*math.sin(q+4),.034)],(bark,pith*.8,bark*1.4,pith*.6)[i],.012)
        for q in range(4):x=(q-1.5)*.04;k.rope([(.70+x,.82,.18,.026),(.71+x*1.8,.70,.25,.021),(.70+x*2.4,.56,.27,.017),(.69+x*2.6,.40,.22,.002)],bark*1.3,.008,tip=rose*.8)
        k.rope([(.68,.84,.13,.024),(.60,.76,.20,.018),(.58,.64,.24,.002)],bark*1.3,.008,tip=rose*.8).rope([(.60,1.30,-.03,.03),(.66,1.32,-.14,.024),(.72,1.44,-.24,.002)],bark*1.4,.008,tip=rose2)
    k=Clay((.2,.35,-.4),(.95,1.8,.45),h,True);arm(k);b.clay(k,'wood',w=ARM,tris=500,name='limb')
    for i,(p,w) in enumerate((((.42,1.55,.05),'armP'),((.50,1.42,.07),'armP'),((.64,1.10,.14),'handP'),((.68,.95,.19),'handP'))):leaf(b,p,(.6,-.3,.4*(-1)**i),(.3,.6,.5),.20,lf2 if i%2 else lf,{w:1})
    return b,(0,1.42,0),6.6

def bellows(h=.0092):
    b=man('bellows',(0,.86,0),(0,1.58,.20),(.25,.74,0),(.27,.42,.04),(.27,.08,.02),(.54,1.36,.0),(.72,.98,.04),(.78,.58,.16),rl=(.16,.14,.14),ra=(.16,.14,.15),chest=(.46,.36));rng=np.random.default_rng(23)
    ir,ir2,br,lea,hot,wht=H('#47434e'),H('#2b2830'),H('#c98436'),H('#8a4c30'),lava('#ff6a14',1.4,1.5),lava('#ffc04a',1.5,1.6);lt=H('#ffd68a')
    band=lambda k,y,R,r,c_,zs=.82,n=15:k.rope([(math.sin(a)*R,y,math.cos(a)*R*zs,r) for a in np.linspace(0,pi_,n)],c_,.004)
    def body(k):
        k.ell((0,1.10,.0),(.47,.46,.40),ir,.02).ell((0,.80,0),(.34,.20,.28),ir2,.06)
        k.ell((0,1.12,.36),(.21,.20,.16),wht,.015,cut=True)
        for y,R in((1.40,.36),(.86,.42),(.72,.33)):band(k,y,R+.02,.034,br)
        for y,R in((1.40,.40),(.86,.455)):
            for i in range(9):a=.1+i*.37;k.ell((math.sin(a)*R,y,math.cos(a)*R*.82),(.018,.018,.018),lt,.003)
        # a grate for a heart
        k.rope([(math.sin(a)*.235,1.12+math.cos(a)*.22,.375-.03*abs(math.sin(a)),.034) for a in np.linspace(0,pi_,13)],br,.004)
        for x in(0,.075,.15):k.rope([(x,1.31-x*.4,.385,.017),(x,1.12,.405-x*.12,.019),(x,.93+x*.4,.385,.017)],ir2,.003)
        for i in range(6):a=.95+.42*i;k.slab((math.sin(a)*.44,.94,math.cos(a)*.36),(math.sin(a)*.43,1.32,math.cos(a)*.35),.075,.035,ir*(1.1 if i%2 else .85),rng,face=(math.sin(a),0,math.cos(a)),taper=.92,chips=3)
        for i in range(5):a=.6+.5*i;k.rope([(math.sin(a)*.36,.76,math.cos(a)*.30,.07),(math.sin(a)*.42,.62,math.cos(a)*.35,.065),(math.sin(a)*.44,.50,math.cos(a)*.36,.012)],lea if i%2 else ir,.004,((math.sin(a),0,math.cos(a)),.35),tip=br)
        k.rope([(0,.76,.30,.09),(0,.60,.35,.085),(0,.42,.35,.014)],lea,.004,((0,0,1),.3),tip=br)
    cl(b,(0,.35,-.55),(.7,1.75,.62),body,'metal','body',1300,h,name='plate')
    # chimneys over the shoulders, leather lungs behind them
    def pipes(k):
        for x,z,y,r in((.24,-.20,2.02,.085),(.42,-.24,1.82,.068),(.10,-.34,1.74,.055)):
            k.rope([(x,1.30,z,r),(x*1.05,y,z-.06,r)],ir2*1.3,.004).rope([(x*1.05,y-.05,z-.055,r*1.05),(x*1.06,y+.05,z-.065,r*1.35)],br,.004)
            k.ell((x*1.06,y+.10+r*.9,z-.07),(r*.95,.10,r*.95),wht,.005,cut=True)
            k.rope([(x+math.cos(a)*r,1.52,z-.02+math.sin(a)*r,.02) for a in np.linspace(0,2*pi_,12)],br,.003)
        for i in range(5):y=1.36-.12*i;k.ell((.20,y,-.42),(.17,.052,.15),lea*(1.15 if i%2 else .8),.012)
        k.slab((.20,1.38,-.42),(.20,1.46,-.42),.17,.15,br,rng,taper=.95,chips=1)
    cl(b,(0,.7,-.85),(.7,2.3,.1),pipes,'leather','body',620,h,name='plate')
    def head(k):
        k.slab((0,1.60,.24),(0,1.80,.20),.17,.17,ir,rng,taper=.85,chips=2).ell((0,1.60,.36),(.13,.085,.11),wht,.012,cut=True).ell((.07,1.755,.375),(.05,.018,.05),wht,.005,cut=True)
        # an anvil for a brow
        k.slab((0,1.80,.20),(0,1.90,.20),.20,.16,ir*1.25,rng,taper=1.05,chips=1).rope([(.12,1.86,.20,.075),(.28,1.88,.21,.055),(.44,1.94,.24,.004)],ir*1.3,.02,tip=lt).slab((0,1.77,.36),(0,1.84,.39),.20,.045,ir*1.1,rng,taper=1,chips=2)
        for x in(.0,.055,.11):k.rope([(x,1.70,.405-x*.2,.013),(x,1.60,.43-x*.3,.014),(x,1.50,.39-x*.2,.013)],ir2,.003)
        k.rope([(0,1.50,.42,.045),(.10,1.51,.38,.045),(.17,1.57,.28,.04),(.18,1.68,.20,.03)],br,.006)
        for i in range(3):k.rope([(0,1.90,.10-.12*i,.05),(0,2.02-.03*i,.05-.14*i,.04),(0,2.16-.06*i,-.06-.16*i,.003)],hot,.01)
    cl(b,(0,1.35,-.4),(.55,2.3,.6),head,'metal','head',620,h*.8)
    def leg(k):
        k.rope([(.25,.76,0,.13),(.27,.42,.03,.11),(.27,.14,0,.11)],ir2,.02).slab((.26,.50,.02),(.25,.76,.0),.15,.15,ir,rng,taper=1.05,chips=3)
        for i in range(8):a=i*pi_/4;k.rope([(.27+math.cos(a)*.13,.30,.01+math.sin(a)*.13,.045),(.275+math.cos(a)*.155,.12,.01+math.sin(a)*.155,.05)],ir*(1.1 if i%2 else .85),.006,((math.cos(a),0,math.sin(a)),.5))
        k.rope([(.27+math.cos(a)*.15,.33,.01+math.sin(a)*.15,.028) for a in np.linspace(0,2*pi_,14)],br,.004).ell((.27,.44,.13),(.085,.085,.05),br,.006).slab((.275,.0,.06),(.275,.13,.03),.17,.22,ir2*1.3,rng,taper=.85,chips=3)
        for q in(-1,0,1):k.rope([(.275+q*.105,.075,.22,.06),(.275+q*.11,.045,.31,.045)],br,.006)
    k=Clay((0,-.02,-.3),(.6,.95,.45),h,);leg(k);b.clay(k,'metal',w=LEG,tris=560,name='limb')
    def arm(k):
        k.ell((.56,1.36,0),(.20,.19,.20),ir,.02).rope([(.60,1.26,0,.10),(.72,.98,.03,.095)],ir2*1.2,.02)
        for i in range(3):k.rope([(.42,1.52-.07*i,.0,.10),(.60+.03*i,1.555-.09*i,.0,.155),(.80+.01*i,1.40-.13*i,0,.05)],ir*(1.2-.12*i),.004,((.35,1,0),.4),tip=br)
        for x,y,z in((.50,1.60,.10),(.64,1.60,.10),(.50,1.60,-.10),(.64,1.60,-.10)):k.ell((x,y,z),(.022,.03,.022),lt,.003)
        k.ell((.72,.98,.03),(.12,.12,.12),br,.008)
        for i in range(8):a=i*pi_/4;o=P3(math.cos(a),0,math.sin(a));k.rope([(*(P3(.735,.90,.06)+o*.115),.05),(*(P3(.77,.66,.13)+o*.135),.052)],(ir if i%2 else ir2*1.4),.005,(tuple(o),.5))
        for y,z in((.90,.06),(.68,.125)):k.rope([(.735+(.9-y)*.15+math.cos(a)*.145,y,z+math.sin(a)*.145,.026) for a in np.linspace(0,2*pi_,14)],br,.004)
        k.ell((.76,.79,.215),(.055,.09,.03),hot,.01)
    k=Clay((.3,.45,-.35),(1.05,1.75,.45),h,True);arm(k);b.clay(k,'metal',w=ARM,tris=760,name='limb')
    # the left hand still holds; the right hand is the hammer that shaped the mountain
    def fist(k):
        k.ell((.79,.55,.17),(.12,.11,.12),ir2*1.3,.01)
        for q in range(4):k.rope([(.70+.06*q,.55,.27,.042),(.70+.06*q,.46,.30,.040),(.70+.058*q,.41,.22,.034)],ir*1.1,.006)
        k.rope([(.68,.55,.14,.045),(.64,.46,.22,.038)],br,.006)
    cl(b,(.5,.3,-.05),(1.0,.75,.45),fist,'metal','handN',230,h*.9,half=False) if 0 else None
    m=Clay((-1.05,.3,-.05),(-.5,.75,.45),h*.9,True)
    m.ell((-.79,.55,.17),(.12,.11,.12),ir2*1.3,.01)
    for q in range(4):m.rope([(-.70-.06*q,.55,.27,.042),(-.70-.06*q,.46,.30,.040),(-.70-.058*q,.41,.22,.034)],ir*1.1,.006)
    m.rope([(-.68,.55,.14,.045),(-.64,.46,.22,.038)],br,.006);b.clay(m,'metal',w={'handN':1},half=False,tris=330,name='plate')
    def hammer(k):
        o=P3(.80,.40,.20);k.slab(o+[0,-.17,-.02],o+[0,.15,.02],.21,.27,ir*1.2,rng,taper=.96,chips=5).slab(o+[0,-.23,-.03],o+[0,-.15,-.02],.235,.30,br,rng,taper=.97,chips=2).slab(o+[0,.12,.02],o+[0,.18,.02],.18,.22,br,rng,taper=.9,chips=1)
        for s in(1,-1):
            for i in range(3):k.rope([(*(o+[s*.215,-.10+.0*i,-.16+.15*i]),.018),(*(o+[s*.215,.02,-.09+.15*i]),.022),(*(o+[s*.21,.10,-.16+.15*i]),.006)],hot,.002)
        k.rope([(*(o+[-.10,-.02,.28]),.022),(*(o+[0,.08,.275]),.026),(*(o+[.10,-.02,.28]),.022),(*(o+[0,-.10,.29]),.026),(*(o+[-.10,-.02,.28]),.022)],wht,.003)
    cl(b,(.45,.1,-.2),(1.15,.7,.6),hammer,'metal','handP',420,h,half=False,name='rock')
    return b,(0,1.10,0),6.4

def asterion(h=.0082):
    b=man('asterion',(0,1.02,0),(0,1.72,.16),(.18,.94,0),(.21,.56,.08),(.21,.08,.0),(.46,1.54,0),(.60,1.16,.0),(.64,.80,.14),rl=(.17,.10,.09),ra=(.15,.11,.10),chest=(.44,.26));rng=np.random.default_rng(29)
    m,cr,sk,g,lt,blue,nite=H('#e8dcc2'),H('#fff8e6'),H('#c79f78'),H('#f0ae34'),H('#fff0b4'),H('#2a55b0'),H('#141f52');star=H('#8df4ff',1.6);dk=H('#4a3630')
    c=Clay((0,.6,-.55),(.8,2.05,.75),h)
    c.ell((0,1.48,.0),(.41,.27,.27),sk).ell((0,1.18,.02),(.29,.26,.21),sk,.1).ell((0,.98,0),(.26,.16,.20),sk,.06).ell((.175,1.50,.19),(.19,.135,.11),sk*1.12,.04).rope([(0,1.56,-.05,.22),(.38,1.60,-.02,.15)],sk,.08).rope([(0,1.62,.02,.19),(0,1.76,.12,.15)],sk,.06)
    for i in range(3):c.ell((.072,1.33-.10*i,.215-.006*i),(.070,.052,.04),sk*1.12,.018)
    c.shell(.012)
    def zone(p):return .070 if p[1]>1.56 or(p[2]<-.05 and p[1]>1.2) or(p[0]<.13 and p[2]>.1 and p[1]>1.40) else 0
    print('clumps',c.scatter(rng,zone,lambda p,n:dict(d=(1.2*p[0],-.9,-.4 if p[2]<.1 else .15),L=.23,w=.050,col=m*.62,tip=cr,lift=.4,order=-p[1],keep=.55)));b.clay(c,'fur',w=('body',))
    # a harness of gold about the night sky
    def har(k):
        k.rope([(0,1.36,.30,.05),(.10,1.44,.32,.045),(.26,1.60,.24,.045),(.34,1.72,.05,.04),(.30,1.70,-.12,.03)],g,.006,((.2,.2,1),.45),tip=lt)
        for i in range(9):a=.0+i*.38;k.rope([(math.sin(a)*.275,1.03,math.cos(a)*.215,.045),(math.sin(a+.2)*.275,1.03,math.cos(a+.2)*.215,.045)],g if i%2 else blue,.004,((math.sin(a),0,math.cos(a)),.5),tip=lt if i%2 else blue)
        for i in range(4):a=.62+.62*i;o=P3(math.sin(a),0,math.cos(a)*.8);k.rope([(*(o*.27+[0,1.0,0]),.085),(*(o*.33+[0,.86,0]),.085),(*(o*.36+[0,.72,0]),.014)],blue if i%2 else g,.004,(tuple(o),.28),tip=lt)
        for i in range(3):k.rope([(.30+.06*i,1.76-.03*i,.0,.09),(.50+.05*i,1.75-.08*i,.0,.15-.01*i),(.72+.01*i,1.60-.13*i,.0,.02)],(g,blue,g)[i],.004,((.3,1,0),.36),tip=lt)
    cl(b,(0,.6,-.35),(.95,1.95,.5),har,'gold','body',760,h)
    def sun(k):
        for i in range(9):a=pi_*i/8;o=P3(math.sin(a),math.cos(a),0);c0=P3(0,1.36,.325);L=.17 if i%2==0 else .12;k.rope([(*(c0+o*.07),.026),(*(c0+o*(.07+L*.5)),.020),(*(c0+o*(.07+L)+[0,0,-.03]),.003)],g,.003,((0,0,1),.5),tip=lt)
        k.rope([(math.sin(a)*.08,1.36+math.cos(a)*.08,.335,.018) for a in np.linspace(0,pi_,10)],lt,.003)
    cl(b,(0,1.0,.2),(.35,1.7,.45),sun,'gold','body',170,h*.8);orb(b,(0,1.36,.335),.066,star,{'body':1},glow=1.4,half=False,sz=(1,1,.5),tris=50)
    cloth(b,lambda u,v:(.36*u*(1+.85*v)+.035*math.sin(u*9)*v,.0+1.70-1.42*v,-.24-.10*u*u*-1-.30*v-.05*math.cos(u*9+1)*v-.05*math.sin(v*3.1)),6,8,lambda u,v:(g if u>.9 or v>.94 else nite*(1-v)+blue*v*1.1),'body')
    for i,(u,v) in enumerate(((.15,.2),(.55,.28),(.3,.42),(.7,.5),(.12,.6),(.45,.68),(.75,.75),(.28,.84))):orb(b,(.36*u*(1+.85*v)+.035*math.sin(u*9)*v,1.70-1.42*v,-.27+.10*u*u-.30*v-.05*math.cos(u*9+1)*v-.05*math.sin(v*3.1)),.017+.008*(i%2),H('#ffe9a0',1.5),{'body':1},glow=1.3,tris=8,sz=(1,1,.5))
    cloth(b,lambda u,v:(.13*u*(1+.2*v),1.0-.62*v,.245+.05*v+.02*math.cos(u*4)),2,5,lambda u,v:(g if u>.8 or v>.9 else blue*(1-.4*v)),'body')
    # the bull's head
    k=Clay((0,1.5,-.2),(.45,2.2,.85),h*.8)
    k.ell((0,1.86,.20),(.165,.165,.185),m,.03).rope([(0,1.86,.32,.14),(0,1.79,.48,.108),(0,1.735,.60,.090)],m,.05).ell((.075,1.80,.36),(.09,.10,.13),m,.05).ell((0,1.735,.675),(.088,.066,.040),dk,.025).ell((.044,1.745,.712),(.024,.020,.024),dk*.3,.008,cut=True).ell((0,1.675,.58),(.075,.014,.12),dk*.5,.01,cut=True).ell((0,1.645,.54),(.075,.035,.12),m*.9,.02)
    k.ell((.118,1.875,.375),(.030,.022,.04),dk*.4,.012,cut=True).rope([(.05,1.93,.42,.022),(.115,1.922,.40,.030),(.17,1.92,.30,.022)],m*.85,.014).rope([(.15,1.90,.17,.04),(.29,1.86,.15,.062),(.40,1.80,.14,.004)],m*.9,.02,((0,.4,1),.4))
    k.shell(lambda c:.012*sm(1.88,1.95,c.ax[1])[None,:,None])
    k.scatter(rng,lambda p:.055 if(p[1]>1.93 and p[2]<.42) or p[2]<.12 else 0,lambda p,n:dict(d=(1.3*p[0],-.35,.9 if p[2]>.2 else -1),L=.18,w=.042,col=m*.65,tip=cr,lift=.45,order=p[2]*(-1 if p[2]<.2 else 1),keep=.5))
    k.lock([(0,1.62,.50,.045),(0,1.52,.50,.050),(0,1.36,.47,.003)],m*.7,.012,((0,0,1),.6),cr);b.clay(k,'fur',w={'head':1},tris=620,name='face')
    orb(b,(.124,1.876,.375),.022,star,{'head':1},glow=1.6,sz=(.8,.6,1.4),tris=30)
    horn(b,[(.12,2.0,.18),(.36,2.03,.17),(.60,2.12,.22),(.72,2.34,.32),(.66,2.58,.40)],.074,[dk*1.4,H('#d8c49a'),H('#f6e8c4'),H('#f6e8c4'),g],'head',150,p=2.)
    for x,y,z,r in((.24,2.018,.172,.082),(.46,2.055,.182,.074)):ring(b,(x,y,z),r,.018,(1,.12,.05),g,'head',50,half=True)
    ring(b,(0,1.665,.71),.045,.010,(0,.1,1),g,'head',70);orb(b,(0,2.075,.33),.035,star,{'head':1},glow=1.4,half=False,tris=36,sz=(.8,1.5,.6))
    def leg(k):
        k.rope([(.18,.94,0,.165),(.20,.74,.05,.140),(.21,.56,.08,.098),(.21,.40,.0,.072),(.21,.26,-.07,.060),(.21,.12,-.02,.062)],m*.95,.04)
        for q in(-1,1):k.rope([(.21+q*.036,.12,-.02,.062),(.21+q*.045,.035,.05,.060),(.21+q*.040,.02,.12,.022)],g*.8,.006,tip=lt)
        k.shell(.012);k.scatter(rng,lambda p:.075 if p[1]>.18 else 0,lambda p,n:dict(d=(n[0]*.2,-1,-.25),L=.17+.06*(p[1]<.4),w=.044,col=m*.66,tip=cr,lift=.3,order=-p[1],keep=.45))
    k=Clay((0,-.02,-.35),(.5,1.15,.4),h);leg(k);b.clay(k,'fur',w=LEG,tris=640,name='limb')
    def arm(k):
        k.ell((.48,1.52,0),(.155,.165,.16),sk,.03).rope([(.50,1.46,0,.135),(.56,1.30,.0,.118),(.60,1.16,.0,.088),(.625,1.02,.05,.102),(.64,.86,.12,.070)],sk,.04).ell((.53,1.31,.06),(.075,.11,.07),sk*1.1,.04).ell((.645,.77,.15),(.078,.085,.085),sk,.03)
        for q in range(4):k.rope([(.60+.029*q,.76,.215,.029),(.595+.029*q,.69,.225,.027),(.60+.027*q,.665,.17,.023)],sk*1.08,.008)
        for q in range(7):a=q*.9;o=P3(math.cos(a),0,math.sin(a));k.rope([(*(P3(.61,1.10,.03)+o*.095),.042),(*(P3(.635,.92,.095)+o*.102),.040),(*(P3(.64,.86,.115)+o*.10),.008)],g if q%2 else blue,.004,(tuple(o),.4),tip=lt)
    k=Clay((.25,.55,-.3),(.9,1.75,.4),h);arm(k);b.clay(k,'skin',w=ARM,tris=520,name='limb')
    # the labrys: two crescent moons on a pole of brass
    A=P3(.645,.74,.14);b.part(lambda B:tube(B,'haft','gold',G(np.array([A+[0,-.16,-.70],A+[0,-.04,-.2],A+[0,.10,.5],A+[0,.20,1.02]])),.030,np.array([g*.8,blue,g*.7,g]),{BONES[0]:1},n=8),'gold',{'handP':1},False,tris=48,name='haft')
    def labrys(k):
        o=A+[0,.165,.84];ax=nrm(P3(0,.1,.52));up=nrm(P3(0,1,-.19))
        for s in(1,-1):
            for r,wd,c_,z in((.30,.075,g,.026),(.37,.050,H('#dff0ff'),.012)):k.rope([(*(o+up*s*(r*math.cos(a)-.02)+ax*r*1.05*math.sin(a)),wd*(1-.75*(abs(a)/1.25)**2)+.004) for a in np.linspace(-1.25,1.25,11)],c_,.004,((1,0,0),z/wd))
            k.rope([(*(o+up*s*.02),.06),(*(o+up*s*.26),.085)],blue,.01,((1,0,0),.35),tip=g)
        k.rope([(*(o-ax*.12),.055),(*(o+ax*.12),.055)],g,.01).rope([(*(o+ax*.1),.04),(*(o+ax*.34),.003)],lt,.01)
    cl(b,(.45,.2,.45),(.85,1.55,1.6),labrys,'gold','handP',520,h*.85,half=False);orb(b,A+[0,.165,.84],.052,star,{'handP':1},glow=1.5,half=False,sz=(1.5,1,1),tris=40)
    return b,(0,1.30,0),6.6
if __name__=='__main__':
    n=sys.argv[1];t=int(sys.argv[2]) if len(sys.argv)>2 else 12000
    b,at,dist=globals()[n](*([.014] if 'draft' in sys.argv else []))
    if 'draft' in sys.argv:preview(b,None,at,dist,high=True)
    else:o=cook(b,t//2);preview(b,o,at,dist)
