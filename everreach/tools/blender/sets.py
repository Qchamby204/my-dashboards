# Three armour sets that grew out of the scout's leathers: Wayfarer, Copperthorn and Wildroot.
import leather
from leather import *
def path(P,n=12):
    """A smooth line through a few points."""
    from scipy.interpolate import CubicSpline
    P=np.asarray(P,float);return CubicSpline(np.arange(len(P)),P)(np.linspace(0,len(P)-1,n))
def recolour(trim,gem):
    """Belts, hems and settings from the shared kit take this set's trim and glow."""
    for q in PIECES:
        if q.mat=='gold' and np.abs(q.col[0]-GOLD).max()<.02:q.col[:]=trim
        if q.name=='gem' and q.mat=='gem' and q.col[0][2]>q.col[0][0]*1.5 and gem is not None:q.col=q.col.mean(1,keepdims=True)/q.col.mean()*np.asarray(gem);q.glow=.9
HD={'head':1};T1={'torso':1}
# ---------------------------------------------------------------- Wayfarer
def lantern(b,c,h,w,col,glow=1,flame=hexc('#7fe3ff',1.25),n=6,chain=None):
    """A brass street lantern: peaked roof, barred cage and a flame inside. c is the ring at the top."""
    c=np.asarray(c,float);r=h*.30
    if chain is not None:tube(b,'chain','gold',path([chain,(chain+c)/2+V(0,0,-.004),c],6),h*.022,col,w,n=5)
    tube(b,'ring','gold',[c+V(math.sin(a)*h*.07,0,math.cos(a)*h*.07-h*.05) for a in np.linspace(0,2*pi,10,endpoint=False)],h*.022,col,w,True,5)
    q=lambda z,k,a:c+V(math.cos(a)*r*k,math.sin(a)*r*k,-z*h)
    tube(b,'roof','gold',[c+V(0,0,-z*h) for z in(.10,.16,.22,.34,.38)],r,np.array([col*x for x in(1.4,1.25,1.1,1,.7)]),w,n=n,taper=lambda u:np.interp(u,[0,.25,.5,.75,1],[.14,.34,.52,1.22,1.16]))
    tube(b,'base','gold',[c+V(0,0,-z*h) for z in(.86,.90,.96,1.02)],r,col*.9,w,n=n,taper=lambda u:np.interp(u,[0,.33,.66,1],[1.05,1.18,.9,.3]))
    for k in range(n):a=2*pi*(k+.5)/n;tube(b,'bar','gold',[q(.36,1.02,a),q(.62,1.10,a),q(.88,1.0,a)],h*.026,col*1.1,w,n=5)
    f=tube(b,'flame','gem',[c+V(.012*math.sin(z*14),0,-z*h) for z in np.linspace(.84,.36,8)],r*.62,np.array([flame*x for x in np.linspace(1.5,.75,8)]),w,n=8,taper=lambda u:(.35+1.0*math.sin(min(1,u*1.25+.12)*pi*.72))*(1-u**2.2)+.03);f.glow=glow
def wayfarer(b):
    pal=dict(HIDE=hexc('#7d5337'),HIDED=hexc('#432c22'),WRAP=hexc('#2f6a8c'),WRAPD=hexc('#1d3c54'),GILT=hexc('#d8a552'),PALE=hexc('#c9b391'));leather.GILT=pal['GILT']
    s,f,hip,sh,nc=scout(b,pal=pal,shoulders=False,scales=False,knives=False,cloak=.90,art='waymap',head=False)
    HIDE,HIDED,WRAP,WRAPD,GILT,PALE=[pal[k] for k in('HIDE','HIDED','WRAP','WRAPD','GILT','PALE')];BL=hexc('#7fe3ff',1.25);W2={'hips':.6,'torso':.4}
    rogue(b,s,f,hip,sh,nc,mask=False)
    # the second strap, and the brass compass where they cross
    U=np.linspace(0,1,17);an=lambda u:.95-1.75*u;P=[f(hip+.13+(sh+.03-hip-.13)*u,an(u),.092-.03*sm(.75,1,u)) for u in U];tube(b,'crossbelt','leather',P,.030,HIDED*1.3,T1,n=6,flat=.25,up=np.array([s.dir(an(u)) for u in U]))
    c=f(hip+.305,0,.105);R=.088;fw=V(0,-1,.10);fw=nrm(fw);up=nrm(V(0,.1,1));sd=V(1,0,0);disc=lambda r,a,h=0:c+(sd*math.sin(a)+up*math.cos(a))*r+fw*h
    P=np.array([[disc(R*r,a,.012*(1-r*r)) for a in np.linspace(0,2*pi,25)] for r in np.linspace(.02,1,5)]);sheet('dial','gem',P,np.array([hexc('#183a52')*(1.6-.9*r) for r in np.linspace(0,1,5) for _ in range(25)]).reshape(-1,3),T1,b,fw,.012,at=(3,0))
    tube(b,'bezel','gold',[disc(R*1.04,a) for a in np.linspace(0,2*pi,28,endpoint=False)],.017,GILT,T1,True,8);tube(b,'bezel2','gold',[disc(R*.70,a,.012) for a in np.linspace(0,2*pi,24,endpoint=False)],.0042,GILT*1.2,T1,True,5)
    for k in range(8):
        a=k*pi/4;l=.98 if k%2==0 else .60;q=blade(b,'point','gem' if k==0 else 'gold',[disc(R*l*u,a,.020) for u in np.linspace(.04,1,5)],.019 if k%2==0 else .012,BL if k==0 else GILT*1.15,T1,fw,.4,1.1);q.glow=1 if k==0 else 0
    facet(b,disc(0,0,.016),fw,up,.020,BL,T1);PIECES[-2].glow=1;blob(b,'crown','gold',disc(R*1.30,0),(.022,.014,.022),GILT,T1,10,6)
    # right shoulder: a street lantern in a frame of iron leaves
    A=b.j['armR'];mr={'armR':.35,'torso':.65};ax=nrm(V(-.72,-.05,.70))
    for k in reversed(range(3)):dome(b,'lame','leather',A+V(-.012-.034*k,0,.045-.060*k),nrm(ax-V(0,0,.20*k)),V(0,-1,0),V(.172,.158,.125)*(1-.07*k),HIDE*(1.25-.12*k),mr if k<2 else {'armR':.85,'torso':.15},1.15+.1*k,32,9,None,GILT,.009)
    o=A+V(-.085,.0,.135);tube(b,'plinth','gold',[o+V(0,0,z) for z in(-.03,.0,.02,.05)],.090,GILT*.8,mr,n=8,taper=lambda u:np.interp(u,[0,.4,.7,1],[1.15,1.2,.8,.75]))
    lantern(b,o+V(0,0,.42),.385,mr,GILT,n=6)
    for k in range(4):
        a=pi/4+k*pi/2;d=V(math.cos(a),math.sin(a),0);tube(b,'scroll','gold',path([o+d*.085,o+d*.165+V(0,0,.07),o+d*.150+V(0,0,.19),o+d*.105+V(0,0,.245),o+d*.135+V(0,0,.285)],12),.0105,GILT*1.05,mr,n=6,taper=lambda u:1.2-.7*u)
    spike(b,'finial',o+V(0,0,.385),o+V(0,0,.50),.020,GILT*1.3,mr,6,'gold')
    # left shoulder: a strapped bedroll across the back of a layered guard, with map cases above
    A=b.j['armL'];ml={'armL':.45,'torso':.55};ax=nrm(V(.74,-.05,.68))
    for k in reversed(range(4)):
        g=1.0-.075*k;dome(b,'lame','leather',A+V(.012+.034*k,0,.045-.062*k),nrm(ax-V(0,0,.20*k)),V(0,-1,0),V(.182,.168,.130)*g,HIDE*(1.28-.12*k),ml if k<2 else {'armL':.85,'torso':.15},1.12+.10*k,34,10,None,GILT,.009)
    B0=A+V(.085,.035,.200);dr=nrm(V(.16,1,.04));L_=.235;r=.078
    tube(b,'bedroll','cloth',[B0+dr*L_*u for u in np.linspace(-1,1,13)],r,np.array([WRAP*(1.25 if (k//2)%2 else .95) for k in range(13)]),ml,n=14,taper=lambda u:.93+.05*math.cos(u*8*pi)*(u>.05)*(u<.95))
    for q in(-1,1):
        e=B0+dr*L_*q*1.005;x=nrm(np.cross(dr,V(0,0,1)));y=np.cross(x,dr);tube(b,'spiral','cloth',[e+dr*q*.004+(x*math.cos(t)+y*math.sin(t))*r*.90*(1-t/16.5) for t in np.linspace(0,15,40)],.0075,PALE*1.05,ml,n=5)
    for u in(-.55,.55):
        e=B0+dr*L_*u;x=nrm(np.cross(dr,V(0,0,1)));y=np.cross(x,dr);tube(b,'rollstrap','leather',[e+(x*math.cos(t)+y*math.sin(t))*r*1.10 for t in np.linspace(0,2*pi,18,endpoint=False)],.017,HIDED*1.2,ml,True,6,flat=.4,up=np.array([x*math.cos(t)+y*math.sin(t) for t in np.linspace(0,2*pi,18,endpoint=False)]));buckle(b,e+(x*-.75+y*.66)*r*1.16,nrm(x*-.75+y*.66),dr,.019,ml)
    for k,(x_,z_,l) in enumerate(((-.055,.115,.27),(.040,.125,.22),(-.010,.185,.25))):
        c0=B0+V(x_,.0,z_-.02);tube(b,'mapcase','leather' if k!=2 else 'cloth',[c0+dr*l*u for u in(-1,-.6,0,.6,1)],.036,(HIDE*.9,HIDED*1.7,hexc('#e2cd9c'))[k],ml,n=10)
        for q in(-1,1):
            tube(b,'casecap','gold',[c0+dr*l*q*.86,c0+dr*l*q*1.03],.042,GILT,ml,n=10) if k!=2 else tube(b,'ribbon','cloth',[c0+dr*l*.05*(q+1),c0+dr*l*.05*(q+1)+dr*.03],.041,hexc('#a8353a'),ml,n=10)
    # the crook above the brow, with its small lantern
    H=[q for q in PIECES if q.name=='hood'][0].p;top=H[:,2].max();fy=H[H[:,2]>top-.12][:,1].min();o=V(0,fy+.075,top-.012)
    tube(b,'crook','wood',path([o+V(0,.16,-.05),o+V(0,.05,.045),o+V(0,-.035,.125),o+V(0,-.135,.135),o+V(0,-.180,.070),o+V(0,-.150,.035),o+V(0,-.128,.058)],22),.0165,hexc('#6e4527'),HD,n=8,taper=lambda u:1.25-.6*u)
    for u in(.16,.30):tube(b,'binding','cloth',[o+V(math.cos(t)*.024,.05-.30*(u-.2)+0*t,.045+.45*(u-.2)+math.sin(t)*.024) for t in np.linspace(0,2*pi,10,endpoint=False)],.007,PALE,HD,True,5)
    lantern(b,o+V(0,-.183,.060),.165,HD,GILT,chain=o+V(0,-.181,.074))
    # rolled charts and a boot-worn hem: things carried at the hips
    for a,l in((2.25,.20),(2.45,.24)):p=f(hip+.06,a,.115);d=s.dir(a);tube(b,'chart','cloth',[p-V(0,0,1)*l*u*.5+d*.0 for u in(-1,0,1)],.026,hexc('#e2cd9c'),{'hips':1},n=10);tube(b,'ribbon','cloth',[p+V(0,0,.012),p-V(0,0,.012)],.029,hexc('#a8353a'),{'hips':1},n=10)
    hang=f(hip-.02,1.15,.125);lantern(b,hang,.17,{'hips':1},GILT*.9,chain=hang+V(0,0,.05));recolour(GILT,None);settle()
# ---------------------------------------------------------------- Copperthorn
def thorn(b,p,d,l,r,col,w,tip=None,bend=None,mat='leather',glow=0):
    d=nrm(np.asarray(d,float));bend=np.asarray(bend if bend is not None else V(0,0,0),float);u=np.linspace(0,1,7);tip=col*2.2 if tip is None else tip;cs=np.array([col*(.65+.4*x)*(1-x**3)+tip*x**3 for x in u])
    q=tube(b,'thorn',mat,[p+d*l*x+bend*l*x*x for x in u],r,cs,w,n=6,taper=lambda x:(1.25-.35*min(1,x*5))*(1-x**1.25)+.02);q.glow=glow;return q
def briar(b,P,r,col,w,n=12,every=2,size=.055,seed=0,name='vine',tip=None,out=None):
    """A bramble along a path, with hooked thorns all the way round."""
    P=path(P,n) if len(P)<n else np.asarray(P);rng=np.random.default_rng(seed);tube(b,name,'wood',P,r,np.array([col*(.85+.3*rng.random()) for _ in P]),w,n=7,taper=lambda u:(1.1-.55*u)*(1+.10*math.sin(u*37)))
    for i in range(1,len(P)-1,every):
        t=nrm(P[i+1]-P[i-1]);a=rng.uniform(0,2*pi) if out is None else rng.uniform(-.9,.9);x=nrm(np.cross(t,V(.3,.2,1)));y=np.cross(t,x)
        d=x*math.cos(a)+y*math.sin(a)
        if out is not None:o=nrm(out(P[i]));o=nrm(o-t*np.dot(o,t));d=nrm(o*math.cos(a)+np.cross(t,o)*math.sin(a))
        thorn(b,P[i]+d*r*.6,d+t*.25,size*rng.uniform(.8,1.3),r*.55,col*.9,w,tip,t*.35)
    return P
def leaf(b,p,d,n,l,wd,col,w,vein=None,cup=.12,curl=.25,mat='leather',name='leaf',nu=7,nv=8,jag=.10):
    d=nrm(np.asarray(d,float));n=np.asarray(n,float);n=nrm(n-d*np.dot(n,d));sd=np.cross(d,n);W=lambda v:wd*(math.sin(min(1,v*1.02)**.72*pi)**.85+.03)*(1+jag*(1 if int(v*nv+.5)%2 else -1)*(0<v<1))
    P=np.array([[p+d*l*v+sd*W(v)*x+n*(cup*wd*2*abs(x)**1.5*math.sin(v*pi)-curl*l*v*v) for x in np.linspace(-1,1,nu)] for v in np.linspace(0,1,nv+1)]);C=np.array([[np.asarray(col)*(.72+.45*v+.22*abs(x)) for x in np.linspace(-1,1,nu)] for v in np.linspace(0,1,nv+1)])
    sheet(name,mat,P,C,w,b,n,.006,.5)
    if vein is not None:tube(b,'vein','gold',P[:,nu//2]+n*.004,wd*.085,vein,w,n=5,taper=lambda u:1.2-u)
    return P
def rose(b,c,n,r,col,w,core=hexc('#b8ff4a',1.3)):
    n=nrm(np.asarray(n,float));x=nrm(np.cross(n,V(.2,1,.1)));y=np.cross(n,x)
    for ring_,(k,rr,op,h) in enumerate(((7,1.0,1.05,.0),(6,.78,.72,.10),(5,.54,.42,.20),(3,.30,.18,.28))):
        for j in range(k):
            a=2*pi*(j+.5*ring_)/k+ring_*.4;d=x*math.cos(a)+y*math.sin(a);s_=np.cross(n,d)
            P=np.array([[c+n*r*(h+.55*v*math.cos(op*1.25)+.10*(1-q*q)*0)+d*r*rr*(.18+.82*v**.8*math.sin(op*1.25+.2)+.06)+s_*r*rr*.62*q*math.sin(min(1,v*.8+.22)*pi*.62)-n*r*.10*sm(.7,1,v)*op+d*r*(-.16*q*q*rr) for q in np.linspace(-1,1,5)] for v in np.linspace(0,1,6)])
            C=np.array([[col*(.45+.95*v+.12*ring_) for q in range(5)] for v in np.linspace(0,1,6)]);sheet('petal','cloth',P,C,w,b,nrm(n*1.0-d*.4),.006,.7)
    q=blob(b,'heart','gem',c+n*r*.30,(r*.16,)*3,core,w,10,7);q.glow=1
def copperthorn(b):
    COP=hexc('#b5623a');VER=hexc('#5fa88f');SAP=hexc('#b8ff4a',1.25);BRI=hexc('#4a2438');PET=hexc('#d13a5e')
    pal=dict(HIDE=hexc('#a45a37'),HIDED=hexc('#40243a'),WRAP=hexc('#3f7f6e'),WRAPD=hexc('#33203a'),GILT=hexc('#6cb79c'),PALE=COP*1.3)
    s,f,hip,sh,nc=scout(b,pal=pal,shoulders=False,scales=False,knives=False,cloak=False,head=False)
    for q in PIECES:
        if q.name.rstrip('~') in('jerkin','knee','greave','bracer','fin') and q.mat=='leather':q.mat='metal';q.col=q.col*1.12
    PIECES[:]=[q for q in PIECES if q.name!='baldrick']
    # a ribcage of copper vines closing round a glowing seed
    c=f(hip+.300,0,.080);sd=tube(b,'seed','gem',[c+V(0,0,z) for z in np.linspace(-.095,.105,9)],.062,np.array([SAP*x for x in np.linspace(.6,1.35,9)]),T1,n=10,taper=lambda u:math.sin(min(1,u*.86+.07)*pi)**.75);sd.glow=1
    for k in range(5):
        for q in(-1,1):
            z=hip+.135+.078*k;R=lambda t,o:f(z+.055*math.sin(min(1,t)*2.0)-.020*t,q*t,o);P=[R(t,o) for t,o in((2.0,.050),(1.45,.058),(.95,.072),(.52,.100),(.20,.128),(.05,.120))];Q=path(P,14);tube(b,'rib','metal',Q,.0215,np.array([COP*(.8+.6*x) for x in np.linspace(0,1,14)]),T1,n=8,taper=lambda u:1.05-.75*u**2)
            for i in(5,8):o=nrm(Q[i]-s.c(Q[i][2]));thorn(b,Q[i]+o*.012,o+V(0,0,.7),.065,.012,COP,T1,VER*1.4)
            if k%2==0:leaf(b,Q[6]+V(0,-.02,.0),V(q*.5,-.3,-1),s.dir(q*.8)+V(0,0,.3),.115,.036,VER,T1,COP*1.2)
    tube(b,'sternum','metal',path([f(hip+.10,0,.075),f(hip+.16,0,.110),f(hip+.40,0,.108),f(hip+.47,0,.080)],8)[[0,1]],.02,COP,T1,n=6)
    # shoulders: tangled coils, three long thorns and an open rose each
    i=len(PIECES);A=b.j['armL'];mw={'armL':.5,'torso':.5};ax=nrm(V(.74,-.05,.68));x=V(0,-1,0);y=np.cross(ax,x)
    for k in reversed(range(3)):dome(b,'lame','metal',A+V(.012+.036*k,0,.040-.064*k),nrm(ax-V(0,0,.20*k)),V(0,-1,0),V(.176,.162,.125)*(1-.08*k),COP*(1.2-.15*k),mw if k<2 else {'armL':.85,'torso':.15},1.2+.1*k,32,9,lambda q,t:1+.15*max(0,math.cos(t*4))**5*sm(.7,1.2,q),GILT if 0 else VER,.009)
    C0=A+V(.045,0,.075);out=lambda p:p-(C0+ax*.02)
    for j in range(4):
        ph=j*1.7;tilt=.35*math.sin(j*2.1);P=[C0+ax*(.045+.045*j+tilt*.09*math.cos(t))+(x*math.cos(t+ph)*(.182-.022*j)+y*math.sin(t+ph)*(.165-.020*j)) for t in np.linspace(0,2*pi*.86,16)];briar(b,P,.026-.002*j,BRI*(1+.25*j),mw,16,2,.075,j,out=out,tip=COP*1.6)
    for a,l,bd in((-.95,.40,-.10),(0,.50,.0),(.95,.40,.10)):
        d=nrm(ax*.62+V(.25,0,1)*.75+x*a*-.42);thorn(b,C0+ax*.09-x*a*.075,d,l,.040,BRI*1.1,mw,COP*2.0,V(-.34,-bd*.6,.10),mat='metal')
    rose(b,C0+ax*.165+V(.035,-.075,-.015),nrm(ax+V(.25,-.85,.0)),.118,PET,mw)
    for k in range(5):a=k*1.25+.4;d=x*math.cos(a)+y*math.sin(a);leaf(b,C0+ax*.120+V(.030,-.06,-.01)+d*.06,d+ax*-.15,ax+V(0,-.4,0),.15,.045,VER*(.9+.1*(k%2)),mw,COP*1.3)
    # brambles run down the arm and burst from the bracer
    e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL']);EL={'elbowL':1};briar(b,[e.c(Le*(.10+.78*u))+e.dir(u*9)*(near(e,Le*(.1+.78*u),u*9)+.040) for u in np.linspace(0,1,20)],.0155,BRI*1.3,EL,20,3,.055,9,out=lambda p:p-e.c(np.dot(p-e.c(0),nrm(e.c(1)-e.c(0)))),tip=COP*1.6)
    a2,L2=limb(b,'shinL','ankleL',['shinL','legL','ankleL']);briar(b,[a2.c(L2*(.10+.72*u))+a2.dir(.6+u*8)*(near(a2,L2*(.1+.72*u),.6+u*8)+.062) for u in np.linspace(0,1,20)],.0165,BRI*1.3,{'shinL':1},20,3,.055,4,out=lambda p:p-a2.c(np.dot(p-a2.c(0),nrm(a2.c(1)-a2.c(0)))),tip=COP*1.6)
    mirror(i)
    # helm: a closed visor of leaves under a crown of forward-swept thorns
    hz=nc[2];sk=b.p[:13380][b.w[:13380,2]>.9];top=sk[:,2].max();c=V(0,(sk[:,1].min()+sk[:,1].max())/2,top-.125)
    dome(b,'helm','metal',c+V(0,.004,-.010),V(0,0,1),V(0,-1,0),(.150,.128,.150),COP*1.05,HD,1.95,36,14,lambda q,t:1+.05*bump(math.sin(t),0,.12)*(math.cos(t)>0)+.03*sm(1.2,1.9,q),None)
    dome(b,'nape','metal',c+V(0,.030,-.06),V(0,.6,-.15),V(0,0,1),(.13,.135,.120),COP*.8,HD,1.5,24,8,None,VER,.008)
    for q in(-1,1):
        for k,(a,z,l,wd,tn) in enumerate(((1.10,.060,.205,.074,.40),(.68,.060,.215,.072,.34),(.24,.078,.235,.066,.14))):
            p=c+V(q*math.sin(a)*.140,-math.cos(a)*.158-.004,z);leaf(b,p,V(-q*tn*.36,-.24-.05*k,-1),V(q*math.sin(a),-math.cos(a),-.05),l,wd,VER*(.72+.17*k),HD,COP*1.25,cup=.10,curl=.22,mat='metal',jag=.05)
        e=c+V(q*.054,-.214,.012);g=blade(b,'eye','gem',[e+V(q*x*.040,x*x*.012,.016*x) for x in np.linspace(-1,1,6)],.0125,SAP,HD,V(0,-1,0),.5,2.5);g.glow=1
    band=[c+V(math.sin(t)*.148,-math.cos(t)*.170,.066+.010*math.cos(t)) for t in np.linspace(0,2*pi,24)]
    for j in range(2):tube(b,'crownvine','wood',[p+V(math.sin(i*1.05+j*pi)*.012,math.cos(i*.9)*.006,math.cos(i*1.05+j*pi)*.020) for i,p in enumerate(band)],.016,BRI*(1.2+.3*j),HD,n=7)
    for k,(t,l) in enumerate(((0,.30),(.42,.27),(-.42,.27),(.88,.25),(-.88,.25),(1.38,.24),(-1.38,.24),(1.95,.22),(-1.95,.22),(2.6,.20),(-2.6,.20))):
        d=V(math.sin(t),-math.cos(t),0);thorn(b,c+V(d[0]*.146,d[1]*.168,.072),d*.45+V(0,0,1),l,.0225,BRI*1.25,HD,COP*2.1,V(0,-.42 if abs(t)<1.5 else -.22,.05),mat='metal')
    facet(b,c+V(0,-.186,.080),V(0,-1,.15),V(0,0,1),.026,SAP,HD);PIECES[-2].glow=1
    # the cloak is made of overlapping copper-edged leaves
    n0=len(PIECES);capes(b,WRAPC:=hexc('#2f5f55'),hexc('#33203a'),clasps=False);cp=PIECES[n0];G=cp.p[:23*27].reshape(23,27,3);W_=cp.w[:23*27].reshape(23,27,-1)
    for r in range(9):
        i_=min(21,int(r*2.45));n=6 if r%2 else 7
        for k in range(n):
            u=(k+.5*(r%2)+.02)/(6)*26;u=min(25.5,u);k0=int(u);p=G[i_,k0]*(1-(u-k0))+G[i_,min(26,k0+1)]*(u-k0);l=.205;w_=W_[min(22,i_+3),k0];nn=V(.25*(k/(n-1)-.5),1,.18)
            leaf(b,p+V(0,.006,.012),V(.10*(k/(n-1)-.5),.17+.10*r/8,-1),nn,l,.062,(VER*(.62+.05*r) if (r+k)%3 else COP*.75)*(1+.12*((k*7+r*3)%3-1)),{x:w_[j] for j,x in enumerate(BONES) if w_[j]>0},COP*1.25,cup=.16,curl=-.10,nu=5,nv=6,name='scaleleaf')
    # collar of upright leaves behind the neck
    for k in range(9):a=(k-4)*.36;d=V(math.sin(a),math.cos(a),0);leaf(b,V(0,.035,sh+.065)+d*V(.16,.12,0),d*.42+V(0,0,1),V(0,0,.3)-d,.24+.05*(k%2),.055,VER*(.75+.12*(k%2)),T1,COP*1.3,curl=-.12,mat='metal')
    recolour(VER,SAP);settle()
# ---------------------------------------------------------------- Wildroot
BARK=hexc('#6a4a2c');BARKD=hexc('#3a281a');MOSS=hexc('#7fa04a');BONE=hexc('#e3d3a8');AMB=hexc('#ffcf52',1.3);SHROOM=hexc('#a03a66')
def bark(p,k=.012):return k*(np.sin(p[:,0]*61+np.sin(p[:,2]*23)*2)+.6*np.sin(p[:,1]*83+p[:,2]*31))
def antler(b,P,r,w,tines,col=hexc('#8a6238')):
    P=path(P,18);n=len(P);cs=np.array([col*(.7+.95*x**1.3) for x in np.linspace(0,1,n)]);tube(b,'antler','wood',P,r,cs,w,n=8,taper=lambda u:(1.35-.55*min(1,u*6)-.45*u)*(1-u**5)+.03)
    for u,d,l in tines:i=int(u*(n-1));d=nrm(np.asarray(d,float));q=np.linspace(0,1,7);t=V(0,0,1);tube(b,'tine','wood',[P[i]+d*l*x+t*l*.42*x*x for x in q],r*.72*(1-.35*u),np.array([col*(.9+.95*x) for x in q]),w,n=7,taper=lambda x:(1.1-.6*x)*(1-x**4)+.03)
    return P
def mushroom(b,p,up,h,r,w,cap=SHROOM,glow=.55):
    up=nrm(np.asarray(up,float));tube(b,'stalk','cloth',path([p,p+up*h*.5+V(.008,0,0),p+up*h],5),r*.28,BONE*1.05,w,n=7,taper=lambda u:1.3-.45*u)
    M=np.stack([nrm(np.cross(up,V(.1,1,.2))),nrm(np.cross(up,np.cross(up,V(.1,1,.2)))),up],1);q=blob(b,'cap','cloth',p+up*h,(r,r,r*.72),cap,w,14,8,M,lambda P:np.stack([P[:,0],P[:,1],np.where(P[:,2]<0,P[:,2]*.18,P[:,2])],1))
    g=blob(b,'gill','gem',p+up*(h-r*.12),(r*.86,r*.86,r*.12),AMB,w,12,4,M);g.glow=glow
    for k in range(4):a=k*2.1;d=M@V(math.cos(a)*.62,math.sin(a)*.62,.56);blob(b,'spot','cloth',p+up*h+d*r*V(1,1,1)*.93,(r*.13,)*3,BONE*1.2,w,6,4)
def mossy(b,c,size,w,n=16,seed=0,col=MOSS,up=V(0,0,1)):
    rng=np.random.default_rng(seed)
    for k in range(n):d=nrm(rng.normal(size=3)+up*1.1);p=c+d*np.asarray(size);blade(b,'strand','fur',[p,p+d*.026+V(0,0,-.012),p+d*.034+V(0,0,-.052*rng.uniform(.7,1.5))],.026,col*rng.uniform(.65,1.25),w,d,.6,1.6)
def owl(b,c,s,w,fw):
    fw=nrm(np.asarray(fw,float));sd=np.cross(V(0,0,1),fw);M=np.stack([sd,-fw,V(0,0,1)],1)*1.;Q=lambda x,y,z:c+(M@V(x,y,z))*s;F1=hexc('#9a7448');F2=hexc('#e8d6ae')
    blob(b,'owl','fur',Q(0,0,.42),V(.34,.31,.46)*s,F1,w,16,10,M);blob(b,'owlbreast','fur',Q(0,-.10,.36),V(.25,.25,.34)*s,F2*.95,w,14,9,M);blob(b,'owlhead','fur',Q(0,-.02,.92),V(.33,.30,.27)*s,F1*1.1,w,16,10,M)
    for q in(-1,1):
        blob(b,'disc','fur',Q(q*.135,-.235,.93),V(.155,.075,.165)*s,F2*1.1,w,12,8,M);tube(b,'lid','leather',[Q(q*(.135+.095*math.cos(t)),-.325+.02*abs(math.cos(t)),.925-.055*math.sin(t)) for t in np.linspace(0,pi,7)],.020*s,BARKD*.7,w,n=5)
        blade(b,'tuft','fur',[Q(q*(.17+.12*u),-.03,1.08+.26*u) for u in np.linspace(0,1,5)],.085*s,F1*.9,w,-fw,.5,1.5);blade(b,'owlwing','fur',[Q(q*(.30+.04*math.sin(u*3)),.02+.10*u,.66-.62*u) for u in np.linspace(0,1,6)],.19*s,F1*.72,w,sd*q,.35,2)
    blade(b,'beak','gem',[Q(0,-.30,.90),Q(0,-.38,.85),Q(0,-.36,.77)],.045*s,hexc('#e0a040'),w,sd,.8,1.5)
def wildroot(b):
    pal=dict(HIDE=BARK*1.05,HIDED=BARKD,WRAP=hexc('#6d7f3a'),WRAPD=hexc('#33331f'),GILT=hexc('#96b05a'),PALE=BONE)
    s,f,hip,sh,nc=scout(b,pal=pal,shoulders=False,scales=False,knives=False,cloak=.98,art='mossroot',head=False);W2={'hips':.6,'torso':.4}
    for q in PIECES:
        n=q.name.rstrip('~')
        if n in('jerkin','knee','greave','bracer','fin'):q.mat='wood'
        if n=='greave' or n=='jerkin':q.col=q.col*(1+.35*np.sin(q.p[:,2:3]*7+q.p[:,0:1]*50))
    PIECES[:]=[q for q in PIECES if q.name!='baldrick']
    # bark plates parted over a lit hollow
    c=f(hip+.300,0,.050);g=blob(b,'hollow','gem',c+V(0,.02,0),(.105,.060,.165),AMB,T1,16,12);g.glow=1;g.glow=np.clip(1.15-np.abs((g.p-c)[:,2])/.17,.15,1)
    for q in(-1,1):
        for k in range(4):
            a0=.20+.34*k;P=np.array([[f(hip+.13+.35*v+.02*math.sin(k*2),q*(a0+.42*x*(1-.30*abs(v-.5)*2)+.10*(k==0)*(4*(v-.5)**2-.55)),.052+.030*(1-x)**1.5*(k==0)+.024*math.sin(x*pi)+.012*(3-k)*.5+.006*math.sin(v*31+x*9+k)) for x in np.linspace(0,1,6)] for v in np.linspace(1,0,12)])
            C=np.array([[BARK*(.75+.45*abs(math.sin(x*7+k*1.3+math.sin(v*9)))+(.35 if x<.15 else 0)) for x in np.linspace(0,1,6)] for v in np.linspace(1,0,12)]);sheet('plate','wood',P,C,T1,b,s.dir(q*(a0+.2)),.016,.4)
        P=path([f(hip+.10,q*.42,.075),f(hip+.19,q*.24,.100),f(hip+.30,q*.20,.108),f(hip+.41,q*.26,.098),f(hip+.52,q*.62,.070)],14);tube(b,'root','wood',P,.021,BARK*1.35,T1,n=7,taper=lambda u:.7+.6*math.sin(u*pi))
        for z,a,r in((.16,.30,.030),(.44,.36,.036)):leaf(b,f(hip+z,q*a,.105),V(q*.9,-.2,.45),V(0,-1,.2),.12,.036,MOSS,T1,GILT_:=hexc('#c8d67a'))
    # belts become roots, hung with bones and acorns
    for j in range(3):tube(b,'root','wood',[f(hip+.045+.03*j+.022*math.sin(t*3+j*2),t,.082+.010*math.cos(t*5+j)) for t in np.linspace(-pi,pi,46,endpoint=False)],.0165-.002*j,BARK*(1.0+.25*j),W2,True,7)
    # shoulders: broken stumps on a bed of moss, one with an owl asleep
    for S in(1,-1):
        A=b.j['armL'] if S>0 else b.j['armR'];mw={'armL' if S>0 else 'armR':.45,'torso':.55};lw={'armL' if S>0 else 'armR':.85,'torso':.15}
        for k in reversed(range(3)):dome(b,'lame','wood',A+V(S*(.012+.036*k),0,.030-.064*k),nrm(V(S*.74,-.05,.68-.20*k)),V(0,-1,0),V(.178,.166,.120)*(1-.07*k),BARK*(1.15-.12*k),mw if k<2 else lw,1.2+.1*k,34,10,lambda q,t:1+.05*math.sin(t*9)*sm(.4,1,q)+.10*max(0,math.sin(t*3.5))**4*sm(.8,1.3,q),MOSS*.8,.012)
        ax=nrm(V(S*.42,-.02,.92));o=A+V(S*.055,0,.085);x=nrm(np.cross(ax,V(0,1,0)));y=np.cross(ax,x);h=.25 if S>0 else .33;n=26;rows=[(-.05,1.30),(.0,1.12),(.05,.99),(.13,.93),(.20,.92),(.26,.95)]
        P=np.array([[o+ax*(z*h/.26+(.055*max(0,math.sin(t*2.5+S))+.030*math.sin(t*7))*(i>=5))+(x*math.cos(t)+y*math.sin(t))*.128*r*(1+.075*math.sin(t*6+z*9)+.05*math.sin(t*13)+(.18*max(0,math.sin(t*5))**3 if i<2 else 0)) for t in np.linspace(0,2*pi,n,endpoint=False)] for i,(z,r) in enumerate(rows)])
        C=np.array([[BARK*(.62+.55*abs(math.sin(t*6+z*9))+.8*z) for t in np.linspace(0,2*pi,n,endpoint=False)] for z,r in rows]);pc=grid('stump','wood',P,C,mw,b,.020,closed=True,back=1.5)
        if volume(pc)<0:pc.f=[g_[::-1] for g_ in pc.f]
        dk=np.array([[o+ax*(h*.92)+(x*math.cos(t)+y*math.sin(t))*.118*r for t in np.linspace(0,2*pi,25)] for r in np.linspace(.02,1,7)]);sheet('rings','wood',dk,np.array([[hexc('#d9b374')*(1.05 if i%2 else .62) for _ in range(25)] for i in range(7)]),mw,b,ax,.01,at=(3,0))
        mossy(b,o+ax*.0,V(.165,.165,.05),mw,34,3+S);mossy(b,o+ax*h*.98+x*.10*-1,V(.05,.07,.02),mw,9,8+S)
        for j,(t,z,r) in enumerate(((1.25,.05,.060),(1.75,.13,.050),(.95,.17,.042))):   # shelf fungus, facing forward
            d=nrm(-y*math.sin(t)*np.sign(np.dot(-y,V(0,-1,0)))+x*math.cos(t)*1.0);p=o+ax*z*h/.26+d*.118;M=np.stack([np.cross(ax,d),d,ax],1);blob(b,'shelf','cloth',p,(r,r*.95,r*.30),hexc('#e08a44')*(1+.15*j),mw,16,7,M,lambda P:np.stack([P[:,0],P[:,1],np.where(P[:,2]<0,P[:,2]*.4,P[:,2])],1));tube(b,'shelfrim','cloth',[p+M@V(math.cos(a)*r,math.sin(a)*r*.95,0) for a in np.linspace(-.3,pi+.3,12)],.007,BONE*1.1,mw,n=5)
        if S>0:
            for (a,rr,hh,r) in((.4,.55,.115,.066),(2.4,.50,.075,.048),(4.3,.62,.09,.052),(5.4,.2,.15,.058)):mushroom(b,o+ax*h*.90+(x*math.cos(a)+y*math.sin(a))*.118*rr,ax+(x*math.cos(a)+y*math.sin(a))*.35,hh,r,mw)
        else:owl(b,o+ax*h*.90,.275,mw,V(-.35,-1,0));mushroom(b,o+ax*.02+V(.02,-.13,.0),V(0,-.7,.8),.075,.042,mw);mushroom(b,o+ax*.0+V(-.07,-.115,.0),V(-.3,-.7,.8),.055,.032,mw)
        for j in range(5):   # roots grip the arm
            t=j*1.25+.3;d=x*math.cos(t)+y*math.sin(t);tube(b,'grip','wood',path([o+d*.13,o+d*.175-ax*.05,o+d*.185-ax*.13+V(S*.02,0,-.02),o+d*.150-ax*.21+V(S*.035,0,-.03)],9),.024,BARK*1.15,mw,n=7,taper=lambda u:1.2-1.05*u)
    # helm: a stag's skull over the hood, eyes lit, with a full spread of antlers
    sk=b.p[:13380][b.w[:13380,2]>.9];top=sk[:,2].max();c=V(0,(sk[:,1].min()+sk[:,1].max())/2,top-.125)
    hood(b,hexc('#4c5a2c'),hexc('#96b05a'),trimm='cloth',peak=.02,size=(.150,.165,.170),open_=1.0)
    k=Clay((-.75,-1.25,-.75),(.75,.70,.75),92);BN=BONE*.92;DK=hexc('#2a1c14')
    k.ell((0,.10,.12),(.44,.46,.36),BN).cap((0,-.10,.10),(0,-.98,-.42),.27,.130,BN*1.08,.10).ell((0,-1.00,-.44),(.150,.13,.100),BN*1.1,.06)
    k.cap((.12,-.30,.27),(.40,-.10,.30),.075,.095,BN*1.12,.06).cap((.38,-.18,.02),(.17,-.66,-.24),.075,.045,BN,.05).ell((.40,.05,.05),(.12,.26,.20),BN,.08)
    k.ell((.265,-.325,.105),(.125,.135,.105),DK,.03,cut=True).ell((.065,-1.04,-.375),(.045,.12,.060),DK,.025,cut=True).cap((0,-.35,.32),(0,-.88,-.22),.014,.010,DK,.02,cut=True).ell((0,-.05,-.55),(.36,.95,.40),DK,.05,cut=True)
    for j in range(3):k.cap((.20,-.55-.10*j,-.24-.06*j),(.12,-.57-.10*j,-.34-.06*j),.016,.012,DK,.02,cut=True)
    h=place(b,'helm','wood',k,c+V(0,-.020,.052),V(0,-1,-.02),V(0,0,1),.365,HD,keep=2.4,sq=(1.0,.70,.92))
    blob(b,'shroud','cloth',c+V(0,-.030,-.085),(.112,.150,.125),hexc('#17140f'),HD,16,10)
    for q in(-1,1):
        e=blob(b,'glow','gem',h.at((q*.262,-.330,.105)),(.024,.018,.013),AMB,HD,10,7);e.glow=1
        base_=h.at((q*.30,.06,.36));antler(b,[base_,base_+V(q*.075,.05,.075),base_+V(q*.215,.075,.115),base_+V(q*.305,.045,.225),base_+V(q*.310,-.015,.345),base_+V(q*.250,-.055,.440)],.030,HD,((.16,V(q*.15,-1,.25),.150),(.42,V(q*.10,-.65,.8),.170),(.62,V(q*1,.1,.35),.150),(.70,V(-q*.45,-.2,1),.185),(.86,V(q*.9,-.1,.6),.120)))
        for t in(.30,.55,.75):   # moss and hanging threads on the antlers
            p=base_+V(q*(.09+.33*t),.06,.10+.20*t*t*1.4);tube(b,'thread','cloth',path([p,p+V(.008,0,-.06),p+V(-.006,.004,-.12-.05*t)],6),.0055,MOSS*.9,HD,n=4,taper=lambda u:1.3-u)
        leaf(b,h.at((q*.36,-.02,.30)),V(q*1,-.35,.05),V(0,-.4,1),.150,.044,MOSS*1.1,HD,hexc('#c8d67a'));leaf(b,h.at((q*.30,.05,.36)),V(q*.6,.5,.45),V(0,-.4,1),.130,.038,MOSS*.85,HD,hexc('#c8d67a'))
    mossy(b,h.at((0,.12,.40)),V(.090,.070,.018),HD,26,5);facet(b,h.at((0,-.22,.40)),V(0,-.7,.75),V(0,0,1),.024,AMB,HD);PIECES[-2].glow=1
    # roots and moss hang down over the top of the cloak
    rng=np.random.default_rng(12)
    for r in range(2):
        for j in range(15):
            u=(j+.5)/15*2-1;a=u*1.3;p=V(math.sin(a)*(.225-.03*r),.150+.045*math.cos(a)+.012*r,sh+.055+.05*r);l=(.30 if r==0 else .19)*rng.uniform(.7,1.35)*(1-.25*abs(u));blade(b,'strand','fur',[p+V(.02*math.sin(t*4+j),.055*math.sin(t*2.2)+.045*t,-l*t) for t in np.linspace(0,1,7)],.034,MOSS*rng.uniform(.55,1.1),T1,V(math.sin(a)*.5,1,.1),.5,1.4)
    for j in range(7):u=j/3-1;p=V(u*.19,.215,sh+.05);l=.62+.22*math.sin(j*2.3);tube(b,'hangroot','wood',[p+V(.030*math.sin(t*6+j*1.7)+.12*u*t,.040+.150*t**1.2,-l*t) for t in np.linspace(0,1,12)],.0135,BARK*1.25,{'torso':.55,'cape':.45},n=6,taper=lambda t:1.2-1.05*t)
    # knees and forearms sprout
    i=len(PIECES);e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL']);EL={'elbowL':1}
    for j in range(3):p=e.c(Le*(.25+.2*j))+e.dir(2.0)*(near(e,Le*(.25+.2*j),2.0)+.03);leaf(b,p,nrm(e.c(0)-e.c(1))+e.dir(2.0)*.7,e.dir(2.0),.13,.038,MOSS*(1-.1*j),EL,hexc('#c8d67a'))
    kn=b.j['shinL'];mossy(b,kn+V(0,-.07,.05),V(.07,.05,.02),{'shinL':.5,'legL':.5},10,2);mirror(i);recolour(MOSS*1.1,AMB);settle()
# ---------------------------------------------------------------- painted cloaks
def cloaks():
    import art as a_;from PIL import ImageDraw,ImageFilter,Image;import art
    rng=np.random.default_rng(3)
    # an old road map with one lit route
    P=art.Pane(900,1500,(222,196,140));d=P.d;w,h=P.w,P.h
    n=Image.fromarray((np.clip(rng.normal(128,46,(30,18)),0,255)).astype('u1')).resize((w,h),Image.BICUBIC);t=np.asarray(n)[...,None]/255.;yy=np.linspace(0,1,h)[:,None,None];xx=np.abs(np.linspace(-1,1,w))[None,:,None];ed=np.clip(np.maximum(xx**5,(np.abs(yy*2-1))**7),0,1)
    im=(np.array([226,198,140])*(1-.45*(1-t))*(1-ed*.55)+np.array([96,52,22])*ed*.35);P.im.paste(Image.fromarray(np.clip(im,0,255).astype('u1')));d=ImageDraw.Draw(P.im);P.d=d;INK=(74,42,24);SEA=(66,128,142)
    q=lambda x,y:(x*w,y*h)
    coast=[(0,.62),(.10,.60),(.18,.64),(.26,.62),(.30,.68),(.40,.70),(.44,.76),(.55,.75),(.62,.81),(.74,.80),(.82,.86),(1,.84),(1,1),(0,1)]
    from scipy.interpolate import make_interp_spline as mk
    cx=np.array(coast[:12]);cu=mk(np.arange(12),cx,3)(np.linspace(0,11,90));d.polygon([q(*p) for p in cu]+[q(1,1),q(0,1)],fill=SEA)
    for j in range(3):d.line([q(x,y+.008+.010*j) for x,y in cu],fill=(140,186,180),width=int(w*.004))
    d.line([q(*p) for p in cu],fill=INK,width=int(w*.008))
    for j in range(22):x,y=rng.uniform(.05,.95),rng.uniform(.88,.98);d.arc([x*w-w*.02,y*h-w*.012,x*w+w*.02,y*h+w*.012],180,360,fill=(170,206,196),width=int(w*.004))
    def peak(x,y,s):d.polygon([q(x-s,y),q(x,y-s*.95),q(x+s,y)],fill=(188,150,98));d.polygon([q(x,y-s*.95),q(x+s,y),q(x+s*.15,y)],fill=(120,78,48));d.line([q(x-s,y),q(x,y-s*.95),q(x+s,y)],fill=INK,width=int(w*.007),joint='curve')
    for x,y,s in((.20,.20,.075),(.31,.235,.095),(.43,.21,.08),(.26,.285,.07),(.80,.50,.08),(.70,.53,.065),(.89,.55,.07)):peak(x,y,s)
    def tree(x,y,s=.022):d.ellipse([x*w-s*w,(y*h)-s*w*1.9,x*w+s*w,y*h],fill=(92,122,66),outline=INK,width=int(w*.004));d.line([q(x,y),q(x,y+.010)],fill=INK,width=int(w*.006))
    for j in range(26):x,y=rng.uniform(.10,.42),rng.uniform(.42,.56);tree(x,y+.0*x)
    for j in range(12):tree(rng.uniform(.68,.92),rng.uniform(.33,.41))
    for x,y in((.60,.30),(.30,.38),(.80,.24)):
        for k in(-1,0,1):X=x+k*.028;H=.030+.018*(k==0);d.rectangle([X*w-w*.013,(y-H)*h,X*w+w*.013,y*h],fill=(196,92,58),outline=INK,width=int(w*.004));d.polygon([q(X-.018,y-H),q(X,y-H-.022),q(X+.018,y-H)],fill=(62,96,128),outline=INK)
    r=np.array([(.80,.25),(.70,.30),(.60,.315),(.50,.37),(.40,.385),(.30,.395),(.36,.48),(.50,.53),(.58,.62),(.52,.69)]);ru=mk(np.arange(10),r,3)(np.linspace(0,9,60))
    for j in range(0,60,2):
        L=[q(*ru[j]),q(*ru[min(59,j+1)])];d.line(L,fill=(120,236,255),width=int(w*.016));P.e.line(L,fill=255,width=int(w*.016))
    for x,y in((.80,.25),(.30,.395),(.52,.69)):
        for R,cl,g in((.036,(38,92,120),0),(.026,(150,240,255),255)):d.ellipse([x*w-R*w,y*h-R*w,x*w+R*w,y*h+R*w],fill=cl);P.e.ellipse([x*w-R*w,y*h-R*w,x*w+R*w,y*h+R*w],fill=g)
    # compass rose in the sea
    X,Y,R=.24,.86,.150
    d.ellipse([X*w-R*w*.8,Y*h-R*w*.8,X*w+R*w*.8,Y*h+R*w*.8],outline=(236,214,160),width=int(w*.008))
    for k in range(16):
        a=k*pi/8;l=R*(1.05 if k%4==0 else .72 if k%2==0 else .45);p=[(X*w+math.sin(a)*l*w,Y*h-math.cos(a)*l*w),(X*w+math.sin(a+.32)*R*.2*w,Y*h-math.cos(a+.32)*R*.2*w),(X*w,Y*h),(X*w+math.sin(a-.32)*R*.2*w,Y*h-math.cos(a-.32)*R*.2*w)];cl=(150,240,255) if k==0 else (240,220,164) if k%2==0 else (206,150,78);d.polygon(p,fill=cl,outline=INK)
        if k==0:P.e.polygon(p,fill=255)
    # sewn patches and a leather border
    for x0,y0,x1,y1,cl in((.62,.60,.93,.73,(48,98,132)),(.05,.045,.30,.125,(122,58,48))):
        d.rectangle([x0*w,y0*h,x1*w,y1*h],fill=cl)
        for u in np.linspace(0,1,12):
            for A_,B_ in(((x0+(x1-x0)*u,y0-.006),(x0+(x1-x0)*u,y0+.008)),((x0+(x1-x0)*u,y1-.008),(x0+(x1-x0)*u,y1+.006))):d.line([q(*A_),q(*B_)],fill=(238,220,176),width=int(w*.006))
        for u in np.linspace(0,1,9):
            for X_ in(x0,x1):d.line([(X_*w-w*.012,(y0+(y1-y0)*u)*h),(X_*w+w*.012,(y0+(y1-y0)*u)*h)],fill=(238,220,176),width=int(w*.006))
    d.rectangle([0,0,w-1,h-1],outline=(88,52,32),width=int(w*.045))
    for u in np.linspace(.01,.99,46):
        for X_ in(.032,.968):d.line([q(X_,u-.005),q(X_,u+.005)],fill=(224,186,116),width=int(w*.007))
    P.save('waymap',1.6)
    # moss, roots and small lights
    P=art.Pane(900,1500,(44,52,26));w,h=P.w,P.h;d=P.d
    for j in range(5200):
        x,y=rng.random(),rng.random()**.9;s=rng.uniform(.006,.020);v=(1-y)*.75+.25*rng.random();c=np.array([58,74,30])*(1-v)+np.array([142,166,74])*v;d.ellipse([(x-s)*w,y*h-s*w*1.6,(x+s)*w,y*h+s*w*1.6],fill=tuple(int(z) for z in c*rng.uniform(.75,1.15)))
    def root(x,y,a,l,wd,dep):
        pts=[(x,y)]
        for k in range(14):a+=rng.uniform(-.26,.26);x+=math.sin(a)*l/14;y+=math.cos(a)*l/14*.6;pts.append((x,y))
        for i in range(14):
            W_=max(2,wd*(1-i/15)*w);d.line([q(*pts[i]),q(*pts[i+1])],fill=(48,30,18),width=int(W_*1.5))
        for i in range(14):
            W_=max(1,wd*(1-i/15)*w);d.line([(pts[i][0]*w-W_*.15,pts[i][1]*h),(pts[i+1][0]*w-W_*.15,pts[i+1][1]*h)],fill=(142,102,60),width=int(W_*.8))
        if dep:
            for i in(4,7,10):root(*pts[i],a+rng.choice([-1,1])*rng.uniform(.5,1),l*.5,wd*.5*(1-i/16),dep-1)
    q=lambda x,y:(x*w,y*h)
    for x in(.14,.33,.50,.68,.86):root(x,-.01,rng.uniform(-.15,.15),1.25,.032,2)
    # the great tree in the middle, lit from inside
    X,Y=.5,.44
    for k in range(7):
        for s in(-1,1):
            a=s*(.12+.24*k);pts=[(X+s*.02,Y+.10)];r=0
            for i in range(12):r+=.030;pts.append((X+math.sin(a)*r*(1+.15*math.sin(i*.8+k)),Y+.06-math.cos(a)*r*.62-.02))
            for i in range(12):W_=int(w*.020*(1-i/13)*(1-.06*k))+2;d.line([q(*pts[i]),q(*pts[i+1])],fill=(255,206,90),width=W_);P.e.line([q(*pts[i]),q(*pts[i+1])],fill=170,width=W_)
            for i in(7,9,11):
                x,y=pts[i];d.ellipse([x*w-w*.020,y*h-w*.020,x*w+w*.020,y*h+w*.020],fill=(255,232,140));P.e.ellipse([x*w-w*.014,y*h-w*.014,x*w+w*.014,y*h+w*.014],fill=255)
    d.polygon([q(X-.035,Y+.07),q(X+.035,Y+.07),q(X+.028,Y+.19),q(X+.09,Y+.25),q(X,Y+.22),q(X-.09,Y+.25),q(X-.028,Y+.19)],fill=(255,206,90));P.e.polygon([q(X-.035,Y+.07),q(X+.035,Y+.07),q(X+.028,Y+.19),q(X+.09,Y+.25),q(X,Y+.22),q(X-.09,Y+.25),q(X-.028,Y+.19)],fill=170)
    for j in range(16):
        x,y,s=rng.uniform(.08,.92),rng.uniform(.70,.96),rng.uniform(.016,.034);d.line([q(x,y),q(x,y+.02)],fill=(228,214,170),width=int(w*s*.35));d.pieslice([(x-s)*w,y*h-s*w,(x+s)*w,y*h+s*w],180,360,fill=(172,66,106));d.line([((x-s*.9)*w,y*h),((x+s*.9)*w,y*h)],fill=(255,214,110),width=int(w*.008));P.e.line([((x-s*.9)*w,y*h),((x+s*.9)*w,y*h)],fill=230,width=int(w*.008))
    P.save('mossroot',1.6)
if __name__=='__main__' and len(sys.argv)<2:cloaks()
