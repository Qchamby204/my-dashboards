# The weapons of Wayfarer, Copperthorn, Winterglass, Sunlion and Wildroot. Same rules as weapons.py.
from weapons import *
from winter import *
from sets import *
import sets as _s
BRASS=hexc('#d8a552');HIDE=hexc('#7d5337');HIDED=hexc('#432c22');BLUE=hexc('#2f6a8c');CLEAR=hexc('#7fe3ff',1.25);STEELW=hexc('#c4ccd8')
COPR=hexc('#b5623a');VER=hexc('#5fa88f');SAP=hexc('#b8ff4a',1.25);BRI=hexc('#4a2438');PET=hexc('#d13a5e')
def disc(b,name,mat,c,Rx,Rz,bow,col,w,th=.022,n=40,wob=None):
    """A round, bowed board facing forward. wob(a) bends its outline."""
    f=wob or (lambda a:1);P=np.array([[c+V(math.sin(a)*Rx*r*f(a),-bow*(1-r*r),math.cos(a)*Rz*r*f(a)) for a in np.linspace(0,2*pi,n+1)] for r in np.linspace(.02,1,7)]);q=grid(name,mat,P,col,w,b,th)
    if volume_sign2(q,F_):q.f=[g[::-1] for g in q.f]
    return P
def strapped(b,c=L):tube(b,'strap','leather',[c+V(x,.055-.1*abs(x),0) for x in np.linspace(-.18,.18,8)],.022,HIDED,D,n=7,flat=.4)
def compass(b,c,R,w,both_=True,col=BRASS,core=CLEAR,t=.012):
    for y in((-1,1) if both_ else (-1,)):
        for k in range(8):a=pi*k/4;d=V(math.sin(a),0,math.cos(a));l=R*(1 if k%2==0 else .58);blade(b,'needle','gold',[c+V(0,y*t,0)+d*l*u for u in np.linspace(.05,1,5)],R*.17,col*(1.15 if k%2==0 else .85),w,F_,.4)
        z=blob(b,'eye','gem',c+V(0,y*(t+R*.06),0),(R*.17,R*.12,R*.17),core,w,10,7);z.glow=1
    tube(b,'dialrim','gold',[c+V(math.sin(a)*R*.72,0,math.cos(a)*R*.72) for a in np.linspace(0,2*pi,26,endpoint=False)],R*.07,col,w,True,6)
def wood(b,lo,hi,r,col,w=S,wob=.008,n=18,mat='wood'):return tube(b,'shaft',mat,[A+V(wob*math.sin(z*6),wob*math.cos(z*5),z) for z in np.linspace(lo,hi,n)],r,np.array([col*(.85+.3*(i%3)/2) for i in range(n)]),w,n=8)
# ---- Wayfarer: brass, leather, lantern light and a compass that always knows the way
def arms_wayfarer_blade(b):
    def edge(t):z=.22+1.16*t;w_=.070-.018*t;w_*=np.clip((1-t)/.20,0,1)**.8;return z,max(.001,w_),max(.001,w_)
    steel(b,'blade','metal',edge,.024,STEELW,S,A,54,CLEAR);grip(b,-.20,.15,BLUE,BRASS)
    for q in(-1,1):curl(b,'quillon','gold',bend(A+V(0,0,.18),A+V(q*.17,0,.12),A+V(q*.25,0,.24)),.030,BRASS,tip=4);blob(b,'knob','gold',A+V(q*.245,0,.245),(.030,)*3,BRASS*1.1,S,10,7)
    compass(b,A+V(0,0,.22),.125,S,t=.030);lantern(b,A+V(0,0,-.17),.20,S,BRASS);wayfarer_shield(b)
def wayfarer_shield(b):
    disc(b,'board','wood',L,.36,.36,.09,HIDE*.95,D)
    for x in(-.20,-.07,.07,.20):tube(b,'plank','wood',[L+V(x,-.09*(1-(x*x+z*z)/.13)-.004,z) for z in np.linspace(-1,1,9)*math.sqrt(.115-x*x)],.007,HIDED,D,n=5)
    for r,t,c in((.36,.030,BRASS),(.25,.011,BRASS*.9)):tube(b,'rim','gold',[L+V(math.sin(a)*r,-.09*(1-(r/.36)**2)-.006,math.cos(a)*r) for a in np.linspace(0,2*pi,40,endpoint=False)],t,c,D,True,8)
    for k in range(8):a=pi*(k+.5)/4;tube(b,'rope','cloth',[L+V(math.sin(a+u)*.36,-.004+.036*math.sin(v),math.cos(a+u)*.36)+V(math.sin(a),0,math.cos(a))*.036*math.cos(v) for u,v in zip(np.linspace(-.07,.07,14),np.linspace(0,6*pi,14))],.010,hexc('#e2cd9c'),D,n=5)
    compass(b,L+V(0,-.115,0),.235,D,False,t=.0);strapped(b)
def arms_wayfarer_hammer(b):
    wood(b,-.42,.42,.028,HIDE);grip(b,-.12,.12,BLUE,BRASS,.032)
    for z in(-.38,.20,.36):ringed(b,z,.033,.012,BRASS)
    # a watchman's lantern, big enough to swing
    lantern(b,A+V(0,0,1.04),.62,S,BRASS)
    for k in range(6):a=pi*k/3;d=V(math.cos(a),math.sin(a),0);curl(b,'flange','gold',[A+d*(.215+.02*math.sin(u*3))+V(0,0,.50+.34*u)+d*.075*math.sin(u*pi) for u in np.linspace(0,1,9)],.030,BRASS*1.05,tip=5,flat=.5,up=d)
    spike(b,'tip',A+V(0,0,.98),A+V(0,0,1.16),.034,BRASS*1.2,S,6,'gold');compass(b,A+V(0,0,-.46),.055,S,t=.014);grow(1.1);wayfarer_shield(b)
def arms_wayfarer_axe(b):
    wood(b,-.42,.84,.028,HIDE);grip(b,-.12,.12,BLUE,BRASS,.032)
    for z in(-.38,.20,.42,.82):ringed(b,z,.034,.012,BRASS)
    i=edgecurve((-.02,.80),(-.06,.64),(-.02,.48));o=edgecurve((-.24,1.00),(-.38,.76),(-.37,.50),(-.22,.24));wedge(b,'blade','metal',i,o,.036,(BRASS*.9,STEELW*.9,STEELW*1.3),A,S,.12)
    for y in(-1,1):
        for q in(-1,1):curl(b,'inlay','gold',bend(A+V(-.06,y*.036,.64),A+V(-.20,y*.032,.64+q*.02),A+V(-.24,y*.026,.64+q*.17)),.011,BRASS*1.1)
    curl(b,'pick','metal',bend(A+V(.02,0,.66),A+V(.16,0,.68),A+V(.31,0,.56)),.046,STEELW);compass(b,A+V(0,0,.645),.100,S,t=.040);lantern(b,A+V(.24,0,.60),.17,S,BRASS)
    spike(b,'tip',A+V(0,0,.84),A+V(0,0,.98),.034,BRASS*1.2,S,6,'gold');grow(1.12);wayfarer_shield(b)
def arms_wayfarer_bow(b):
    grip(b,-.12,.12,BLUE,BRASS,.031)
    for s in(-1,1):
        P=path([A+V(0,0,s*.10),A+V(0,-.10,s*.28),A+V(0,-.06,s*.52),A+V(0,.12,s*.70),A+V(0,.27,s*.80),A+V(0,.22,s*.92)],20);tube(b,'limb','wood',P,.036,np.array([HIDE*(1.1-.02*i) for i in range(20)]),S,n=8,taper=lambda t:1.15-.6*t,flat=.75,up=V(1,0,0))
        for i in(4,8,12,16):q=P[i];t=nrm(P[i+1]-P[i-1]);x=V(1,0,0);y=np.cross(t,x);tube(b,'band','gold',[q+(x*math.cos(a)+y*math.sin(a))*(.040-.0008*i) for a in np.linspace(0,2*pi,12,endpoint=False)],.009,BRASS,S,True,5)
        curl(b,'tipcap','gold',P[15:],.030,BRASS,tip=2)
    for x in(-1,1):
        for k in range(8):a=pi*k/4;d=V(0,math.cos(a),math.sin(a));blade(b,'needle','gold',[A+V(x*.034,-.03,0)+d*(.10 if k%2==0 else .055)*u for u in np.linspace(.05,1,4)],.016,BRASS,S,V(x,0,0),.4)
        z=blob(b,'eye','gem',A+V(x*.040,-.03,0),(.014,.020,.020),CLEAR,S,9,6);z.glow=1
    lantern(b,A+V(0,-.115,.44),.22,S,BRASS,chain=A+V(0,-.085,.50))
def arms_wayfarer_knives(b):
    i0=len(PIECES);grip(b,-.13,.10,BLUE,BRASS,.026);i=edgecurve((.03,.12),(.035,.40),(.03,.62),(-.03,.82));o=edgecurve((-.035,.12),(-.060,.38),(-.080,.60),(-.03,.83));wedge(b,'blade','metal',i,o,.020,(STEELW*.7,STEELW*.95,STEELW*1.35),A,S)
    for y in(-1,1):z=tube(b,'line','gem',[A+V(-.004-.02*t,y*.019*(1-.4*t),.18+.44*t) for t in np.linspace(0,1,8)],.008,CLEAR,S,n=5,flat=.5,up=V(0,y,0));z.glow=1
    for q in(-1,1):curl(b,'quillon','gold',bend(A+V(0,0,.12),A+V(q*.11,0,.09),A+V(q*.13,0,.12+q*.08)),.022,BRASS,tip=4)
    compass(b,A+V(0,0,.125),.080,S,t=.022);lantern(b,A+V(0,0,-.115),.13,S,BRASS);both(i0)
def arms_wayfarer_staff(b):
    wood(b,-.98,.90,.028,HIDE,wob=.012);grip(b,-.14,.14,BLUE,BRASS,.034)
    P=path([A+V(0,0,.88),A+V(.02,0,1.10),A+V(-.06,0,1.32),A+V(-.24,0,1.37),A+V(-.35,0,1.24),A+V(-.28,0,1.15)],24);tube(b,'crook','wood',P,.034,HIDE*1.1,S,n=9,taper=lambda t:1.1-.5*t);blob(b,'knob','gold',P[-1],(.034,)*3,BRASS,S,10,7)
    for i in(0,8,16):q=P[i];t=nrm(P[i+1]-P[max(0,i-1)]);x=V(0,1,0);y=np.cross(t,x);tube(b,'band','gold',[q+(x*math.cos(a)+y*math.sin(a))*.040 for a in np.linspace(0,2*pi,12,endpoint=False)],.011,BRASS,S,True,6)
    lantern(b,A+V(-.205,0,1.25),.42,S,BRASS,chain=A+V(-.205,0,1.345));compass(b,A+V(0,0,.92),.115,S,t=.034)
    for z in(-.90,-.34,.26,.62):ringed(b,z,.035,.012,BRASS)
    for k,(z,c) in enumerate(((.74,BLUE),(.69,hexc('#e2cd9c')))):blade(b,'ribbon','cloth',path([A+V(.02,-.02,z),A+V(.10,-.05,z-.10),A+V(.07,-.05,z-.26),A+V(.13,-.04,z-.40)],10),.034,c,S,F_,.15,6)
    spike(b,'foot',A+V(0,0,-.94),A+V(0,0,-1.12),.036,BRASS,S,6,'gold')
# ---- Copperthorn: a rose hedge that learned to fight
def vine(b,lo,hi,r,turns,seed=0,at=A,w=S,rad=.030,n=26):return briar(b,[at+V(math.cos(a)*rad,math.sin(a)*rad,z) for a,z in zip(np.linspace(0,turns*2*pi,n),np.linspace(lo,hi,n))],r,BRI*1.5,w,n,3,.042,seed,tip=COPR*1.6)
def arms_copperthorn_blade(b):
    def edge(t):
        z=.22+1.22*t;h=(t*6)%1;w_=.046+.012*math.sin(t*pi);w_*=np.clip((1-t)/.18,0,1);return z,max(.001,w_+(.045*(1-h)**2 if .06<t<.88 else 0)),max(.001,w_+(.045*(1-(t*6+.5)%1)**2 if .06<t<.88 else 0))
    steel(b,'blade','metal',edge,.026,COPR*1.15,S,A,86,SAP);grip(b,-.20,.15,hexc('#33203a'),VER);vine(b,-.18,.62,.011,3.2,3)
    for q in(-1,1):
        leaf(b,A+V(q*.02,0,.17),V(q*1,0,.10),F_,.27,.070,VER,S,COPR*1.5);leaf(b,A+V(q*.02,.01,.19),V(q*.8,0,.75),F_,.20,.050,VER*.8,S,COPR*1.5);rose(b,A+V(0,q*.030,.20),V(0,q,.1),.085,PET,S)
    for k in range(5):a=2*pi*k/5;thorn(b,A+V(0,0,-.21),V(math.cos(a)*.7,math.sin(a)*.7,-1),.10,.018,COPR,S,mat='metal')
    copperthorn_shield(b)
def copperthorn_shield(b):
    disc(b,'back','metal',L,.31,.36,.08,COPR*.8,D)
    for r,n_,l,wd,y,c in((.17,10,.30,.100,.005,VER*.85),(.12,8,.24,.085,-.045,VER*1.05),(.07,7,.18,.070,-.085,COPR*1.1)):
        for k in range(n_):a=2*pi*(k+.5*(y<-.02))/n_;d=V(math.sin(a),0,math.cos(a)*1.12);leaf(b,L+d*r+V(0,y-.02,0),d+V(0,.10,0),F_,l,wd,c,D,COPR*1.5 if c[1]>c[0] else VER*1.3,nu=5,nv=6)
    rose(b,L+V(0,-.12,0),F_,.155,PET,D)
    for k in range(12):a=2*pi*k/12;d=V(math.sin(a),0,math.cos(a)*1.1);thorn(b,L+d*.33,d+V(0,-.2,0),.16 if k%3==0 else .10,.028,BRI*1.4,D,COPR*1.6,mat='metal')
    briar(b,[L+V(math.sin(a)*.315,-.03+.02*math.sin(a*5),math.cos(a)*.35) for a in np.linspace(0,2*pi,40)],.018,BRI*1.5,D,40,4,.05,5,tip=COPR*1.6);strapped(b)
def arms_copperthorn_hammer(b):
    wood(b,-.42,.50,.027,BRI*1.7);grip(b,-.12,.12,hexc('#33203a'),VER,.032);vine(b,.14,.52,.012,2,1)
    # an iron bud, and it has not opened in a good mood
    c=A+V(0,0,.68);blob(b,'bud','metal',c,(.155,.155,.185),COPR,S,16,10)
    for r_ in range(2):
        for k in range(6):a=2*pi*(k+.5*r_)/6;d=V(math.cos(a),math.sin(a),0);leaf(b,c+V(0,0,-.17)+d*.03,d*.62+V(0,0,1),d,.36-.06*r_,.095,VER*(1-.2*r_),S,COPR*1.5,cup=.3,curl=-.45 if r_==0 else .15,nu=5,nv=6)
    for z,rr in((-.07,.15),(.03,.155),(.12,.12)):
        for k in range(7):a=2*pi*(k+z*4)/7;d=V(math.cos(a),math.sin(a),z*2.4);thorn(b,c+V(math.cos(a)*rr,math.sin(a)*rr,z),d,.15,.032,BRI*1.5,S,COPR*1.8,mat='metal')
    rose(b,c+V(0,0,.17),V(0,-.25,1),.115,PET,S)
    for k in range(5):a=2*pi*k/5;thorn(b,A+V(0,0,-.42),V(math.cos(a)*.6,math.sin(a)*.6,-1),.11,.018,COPR,S,mat='metal')
    grow(1.14);copperthorn_shield(b)
def arms_copperthorn_axe(b):
    wood(b,-.42,.90,.027,BRI*1.7);grip(b,-.12,.12,hexc('#33203a'),VER,.032);vine(b,.14,.88,.013,3,2)
    for s,k in((-1,1),(1,.62)):
        n=26;t=np.linspace(0,1,n);tooth=.045*(1-(t*5)%1)**2;i=edgecurve((s*.02,.80),(s*.05,.64),(s*.02,.48));o=edgecurve((s*.16*k,1.04),(s*.39*k,.84),(s*.44*k,.58),(s*.30*k,.32),(s*.12*k,.26))+np.stack([s*tooth*k,0*t],1)
        wedge(b,'leafblade','metal',i,o,.034,(COPR*.8,VER*.95,COPR*1.7),A,S,.1)
        for y in(-1,1):
            for z0,z1 in((.70,.90),(.64,.62),(.57,.40)):tube(b,'vein','metal',bend(A+V(s*.05,y*.036,z0),A+V(s*.18*k,y*.034,(z0+z1)/2+.02),A+V(s*.32*k,y*.022,z1),8),.012,COPR*1.4,S,n=5,taper=lambda u:1.2-u)
    for y in(-1,1):rose(b,A+V(0,y*.045,.64),V(0,y,0),.105,PET,S)
    thorn(b,A+V(0,0,.86),V(0,0,1),.26,.040,COPR,S,mat='metal')
    for k in range(5):a=2*pi*k/5;thorn(b,A+V(0,0,-.42),V(math.cos(a)*.6,math.sin(a)*.6,-1),.11,.018,COPR,S,mat='metal')
    grow(1.12);copperthorn_shield(b)
def arms_copperthorn_bow(b):
    grip(b,-.12,.12,hexc('#33203a'),VER,.031)
    for s in(-1,1):
        P=path([A+V(0,0,s*.10),A+V(0,-.16,s*.26),A+V(0,-.10,s*.52),A+V(0,.10,s*.70),A+V(0,.27,s*.80)],22);tube(b,'limb','wood',P,.036,BRI*1.8,S,n=8,taper=lambda t:1.15-.7*t)
        briar(b,[p+(V(1,0,0)*math.cos(i*.9)+V(0,1,0)*math.sin(i*.9))*(.036-.0008*i) for i,p in enumerate(P)],.012,COPR*.9,S,22,4,.045,4,tip=SAP)
        for i in(4,8,12,16):leaf(b,P[i],V(.0,-.8,s*.75),V(1,0,0),.17-.004*i,.048,VER,S,COPR*1.5,nu=5,nv=6)
        for i in(6,10,14):thorn(b,P[i],V(0,-1,s*.3),.13,.022,COPR,S,mat='metal')
        rose(b,P[2]+V(0,-.03,0),V(.2,-1,s*.2),.060,PET,S)
        thorn(b,P[-1],V(0,.2,s),.12,.020,COPR,S,mat='metal')
def arms_copperthorn_knives(b):
    i0=len(PIECES);grip(b,-.13,.10,hexc('#33203a'),VER,.026);n=26;t=np.linspace(0,1,n);i=edgecurve((0,.12),(.005,.40),(.02,.64),(.05,.84));
    for s in(-1,1):o=edgecurve((s*.03,.12),(s*.090+.0,.32),(s*.075+.015,.58),(.05,.85))+np.stack([s*.022*(1-(t*6)%1)**2*(t<.85),0*t],1);wedge(b,'leafblade','metal',i,o,.018,(COPR*1.2,VER,COPR*1.8),A,S,.1)
    for y in(-1,1):z=tube(b,'vein','gem',[A+V(x,y*.020,z) for x,z in i[1:-3]],.009,SAP,S,n=5,taper=lambda u:1.2-u,flat=.6,up=V(0,y,0));z.glow=.8;rose(b,A+V(0,y*.024,.12),V(0,y,0),.058,PET,S)
    for s in(-1,1):leaf(b,A+V(s*.01,0,.11),V(s,0,.35*s),F_,.15,.042,VER,S,COPR*1.5,nu=5,nv=6)
    thorn(b,A+V(0,0,-.12),V(.1,0,-1),.12,.026,COPR,S,mat='metal');both(i0)
def arms_copperthorn_staff(b):
    wood(b,-.98,.84,.027,BRI*1.8,wob=.012);grip(b,-.14,.14,hexc('#33203a'),VER,.034);vine(b,-.92,-.16,.012,3,7);vine(b,.16,.86,.013,3,8)
    c=A+V(0,-.02,1.14)
    for k in range(3):
        a0=2*pi*k/3;briar(b,[A+V(math.cos(a0+u*2.4)*(.02+.20*math.sin(u*pi)**.8),math.sin(a0+u*2.4)*(.02+.20*math.sin(u*pi)**.8)*.8,.82+.62*u) for u in np.linspace(0,1,18)],.022,BRI*1.7,S,18,2,.085,k,tip=COPR*1.8)
    rose(b,c,V(0,-1,.35),.170,PET,S)
    for k in range(7):a=2*pi*k/7;d=V(math.sin(a),.12,math.cos(a));leaf(b,c+V(0,.03,0)+d*.07,d,F_,.24,.075,VER,S,COPR*1.5,nu=5,nv=6)
    for q in(-1,1):leaf(b,A+V(0,0,.84),V(q,0,.25),F_,.22,.062,VER*.9,S,COPR*1.5)
    for k in range(4):a=pi*k/2;thorn(b,A+V(0,0,-.94),V(math.cos(a)*.4,math.sin(a)*.4,-1),.16,.022,COPR,S,mat='metal')
# ---- Winterglass: a frozen cathedral, one piece at a time
def rosewin(b,c,R,w,spikes=12,both_=True,lo=.0):
    for y in((-1,1) if both_ else (-1,)):q=round_(b,'rose',c+V(0,y*.014,0),R,w,'rose',V(0,y,0),bow=.01);q.glow=.25
    tube(b,'roserim','metal',[c+V(math.sin(a)*R*1.02,0,math.cos(a)*R*1.02) for a in np.linspace(0,2*pi,32,endpoint=False)],R*.10,SIL,w,True,8)
    for k in range(spikes):a=2*pi*k/spikes;d=V(math.sin(a),0,math.cos(a));spike(b,'icicle',c+d*R*1.05,c+d*R*(1.75 if k%3==0 else 1.38),R*.12,ICE,w,5,glow=.25)
def arms_winterglass_blade(b):
    def edge(t):z=.26+1.20*t;w_=.066+.022*math.sin(t*pi)-.016*((t*4)%1);w_*=np.clip((1-t)/.30,0,1)**.8;return z,max(.001,w_),max(.001,w_)
    steel(b,'blade','gem',edge,.030,ICE*.80,S,A,56,FROST*1.3);grip(b,-.20,.16,DEEP,SIL,mat='metal')
    for q in(-1,1):
        tube(b,'guard','metal',bend(A+V(0,0,.20),A+V(q*.16,0,.18),A+V(q*.24,0,.26)),.026,SIL,S,n=6);spire(b,A+V(q*.235,0,.24),V(q*.25,0,1),.018,.27,S);spire(b,A+V(q*.13,0,.21),V(q*.12,0,1),.014,.17,S);spike(b,'icicle',A+V(q*.16,0,.17),A+V(q*.17,0,.03),.020,ICE,S,5,glow=.2)
    rosewin(b,A+V(0,0,.215),.070,S,0);spike(b,'pommel',A+V(0,0,-.20),A+V(0,0,-.34),.036,ICE,S,6,glow=.3);ringed(b,-.20,.034,.011,SIL,mat='metal');winterglass_shield(b)
def winterglass_shield(b):
    disc(b,'back','metal',L+V(0,.02,0),.36,.36,.05,NAVY,D);q=round_(b,'rose',L+V(0,-.045,0),.335,D,'rose',F_,bow=.05);q.glow=.2
    for r,t in((.36,.032),(.345,.014)):tube(b,'rim','metal',[L+V(math.sin(a)*r,-.02-(.02 if t<.02 else 0),math.cos(a)*r) for a in np.linspace(0,2*pi,44,endpoint=False)],t,SIL,D,True,8)
    for k in range(16):a=2*pi*k/16;d=V(math.sin(a),0,math.cos(a));spike(b,'icicle',L+d*.37,L+d*(.60 if k in(0,8) else .52 if k%4==0 else .45),.032,ICE,D,5,glow=.25)
    for q in(-1,1):spire(b,L+V(q*.20,-.02,.31),V(q*.18,0,1),.022,.38,D)
    z=facet(b,L+V(0,-.10,0),F_,V(0,0,1),.055,hexc('#7fd8ff',1.3),D);PIECES[-2].glow=1;strapped(b)
def arms_winterglass_hammer(b):
    shaft(b,-.42,.46,NAVY,'metal',SIL,'metal',.027,(-.38,-.14,.14,.42));grip(b,-.12,.12,DEEP,SIL,.032,mat='metal');c=A+V(0,0,.66)
    q=tube(b,'ice','gem',[c+V(x,0,0) for x in np.linspace(-.24,.24,7)],.120,ICE*.75,S,n=6,flat=.95,up=F_);q.glow=.12
    for x in(-.25,-.09,.09,.25):tube(b,'frame','metal',[c+V(x,math.cos(a)*.128,math.sin(a)*.128) for a in np.linspace(0,2*pi,12,endpoint=False)],.019,SIL,S,True,6)
    for s in(-1,1):
        for k in range(5):a=2*pi*k/5+.3;spike(b,'shard',c+V(s*.23,math.cos(a)*.055,math.sin(a)*.055),c+V(s*(.40-.02*(k%2)),math.cos(a)*.10,math.sin(a)*.10),.042,ICE,S,5,glow=.25)
        spike(b,'shard',c+V(s*.23,0,0),c+V(s*.47,0,0),.052,FROST,S,6,glow=.3);spire(b,c+V(s*.17,0,.11),V(s*.12,0,1),.024,.30,S)
        for k in range(3):spike(b,'icicle',c+V(s*(.05+.08*k),0,-.12),c+V(s*(.05+.08*k),0,-.20-.05*(k%2)),.017,ICE,S,5,glow=.2)
    for y in(-1,1):rosewin(b,c+V(0,y*.128,0),.062,S,0,True)
    spire(b,c+V(0,0,.11),V(0,0,1),.034,.42,S);spike(b,'pommel',A+V(0,0,-.41),A+V(0,0,-.56),.036,ICE,S,6,glow=.3);grow(1.12);winterglass_shield(b)
def arms_winterglass_axe(b):
    shaft(b,-.42,.86,NAVY,'metal',SIL,'metal',.027,(-.38,-.14,.14,.42,.84));grip(b,-.12,.12,DEEP,SIL,.032,mat='metal');c=A+V(0,0,.64);n=26;t=np.linspace(0,1,n)
    i=edgecurve((-.05,.84),(-.12,.64),(-.05,.44));o=edgecurve((-.22,1.08),(-.40,.84),(-.43,.60),(-.30,.32),(-.16,.20))+np.stack([-.035*np.abs((t*5)%1-.5)*2,0*t],1);wedge(b,'ice','gem',i,o,.036,(ICE*.45,ICE*.75,FROST*1.15),A,S,.35)
    tube(b,'spine','metal',[A+V(x,0,z) for x,z in i],.020,SIL,S,n=6);rosewin(b,c,.100,S,0)
    for a,l in((.9,.30),(1.35,.38),(1.8,.38),(2.25,.28)):d=V(math.sin(a),0,math.cos(a));spike(b,'shard',c+d*.09,c+d*l,.036,ICE,S,5,glow=.25)
    spire(b,A+V(0,0,.82),V(0,0,1),.030,.34,S);spike(b,'pommel',A+V(0,0,-.41),A+V(0,0,-.56),.036,ICE,S,6,glow=.3);grow(1.12);winterglass_shield(b)
def arms_winterglass_bow(b):
    grip(b,-.12,.12,DEEP,SIL,.031,mat='metal')
    for s in(-1,1):
        P=bend(A+V(0,0,s*.10),A+V(0,-.30,s*.44),A+V(0,.27,s*.81),16);tube(b,'limb','metal',P,.030,SIL,S,n=6,taper=lambda t:1.2-.7*t)
        for i,l in((1,.17),(3,.24),(5,.27),(7,.24),(9,.20),(11,.15),(13,.10)):spike(b,'shard',P[i],P[i]+nrm(V(0,-1,s*(.25+.09*i)))*l,.034,ICE,S,5,glow=.25)
        for i in(4,8,12):spike(b,'icicle',P[i],P[i]+V(0,.02,-.10),.013,ICE,S,5,glow=.2)
        spike(b,'tip',P[-1],P[-1]+V(0,-.02,s*.16),.026,ICE,S,6,glow=.3)
    for x in(-1,1):q=round_(b,'rose',A+V(x*.036,-.03,0),.062,S,'rose',V(x,0,0));q.glow=.3;tube(b,'roserim','metal',[A+V(x*.034,-.03+math.cos(a)*.064,math.sin(a)*.064) for a in np.linspace(0,2*pi,20,endpoint=False)],.010,SIL,S,True,6)
def arms_winterglass_knives(b):
    i0=len(PIECES);grip(b,-.13,.10,DEEP,SIL,.026,mat='metal')
    def edge(t):z=.15+.70*t;w_=.058*(1-t)**.75-.010*((t*4)%1)*(1-t);return z,max(.001,w_),max(.001,w_*.9)
    steel(b,'blade','gem',edge,.026,ICE*.80,S,A,30,FROST*1.3)
    for q in(-1,1):
        spike(b,'shard',A+V(q*.03,0,.13),A+V(q*.115,0,.34),.026,ICE,S,5,glow=.25);spire(b,A+V(q*.09,0,.12),V(q*.55,0,1),.013,.17,S);tube(b,'guard','metal',[A+V(0,0,.12),A+V(q*.10,0,.12)],.020,SIL,S,n=6)
    rosewin(b,A+V(0,0,.12),.044,S,0);spike(b,'pommel',A+V(0,0,-.13),A+V(0,0,-.25),.028,ICE,S,6,glow=.3);both(i0)
def arms_winterglass_staff(b):
    shaft(b,-.95,.84,NAVY,'metal',SIL,'metal',.026,(-.86,-.30,.24,.56,.80));grip(b,-.14,.14,DEEP,SIL,.032,mat='metal');c=A+V(0,0,1.16);rosewin(b,c,.185,S,12)
    for q in(-1,1):tube(b,'buttress','metal',bend(A+V(0,0,.74),A+V(q*.22,0,.78),A+V(q*.25,0,1.02)),.020,SIL,S,n=6);spire(b,A+V(q*.25,0,1.00),V(q*.10,0,1),.022,.44,S);spike(b,'icicle',A+V(q*.17,0,.84),A+V(q*.17,0,.68),.018,ICE,S,5,glow=.2)
    spire(b,c+V(0,0,.19),V(0,0,1),.030,.36,S)
    for y in(-1,1):facet(b,c+V(0,y*.030,0),V(0,y,0),V(0,0,1),.040,hexc('#7fd8ff',1.35),S);PIECES[-2].glow=1
    for k in range(4):a=pi/4+k*pi/2;d=V(math.cos(a),math.sin(a),0);spike(b,'icicle',A+d*.03+V(0,0,.82),A+d*.075+V(0,0,.68),.016,ICE,S,5,glow=.2)
    spike(b,'foot',A+V(0,0,-.92),A+V(0,0,-1.14),.038,ICE,S,6,glow=.3)
# ---- Sunlion: the rest of the pride
HOT=hexc('#ffb23a',1.3);RED=hexc('#b5313a');SG=SUNGOLD
def head(b,at,fwd,size,w,up=V(0,0,1),helm=False,res=64,rings=None,wd=.17):
    c=place(b,'lion','gold',lion(res=res,helm=helm),at,fwd,up,size,w,keep=1.6);eyesglow(b,c,w,HOT)
    if not helm:
        for q in(-1,1):fang(b,c,(q*.13,-.76,-.12),(0,-.03,-.22),.036,w);fang(b,c,(q*.095,-.62,-.44),(0,-.02,.17),.028,w)
        z=blob(b,'throat','gem',c.at((0,-.30,-.28)),V(.15,.10,.12)*size,hexc('#ff6a1c',1.4),w,8,6);z.glow=1
    if rings:mane(b,c,w,SG,rings,wd=wd)
    return c
def sunlion_shield(b):
    n=len(PIECES);arms_sunlion(b);PIECES[n:]=[q for q in PIECES[n:] if q.p[:,0].mean()>0]
def sunpommel(b,z,r=.045):
    blob(b,'pommel','gold',A+V(0,0,z),(r,r*.85,r),SG,S,12,8)
    for k in range(8):a=2*pi*k/8;blade(b,'pray','gold',[A+V(math.cos(a)*q,0,z+math.sin(a)*q) for q in(r*.8,r*1.4,r*1.9)],r*.3,SG*1.1,S,F_,.6)
    for y in(-1,1):q=blob(b,'glow','gem',A+V(0,y*r*.7,z),(r*.5,r*.35,r*.5),HOT,S,8,6);q.glow=1
def arms_sunlion_hammer(b):
    shaft(b,-.42,.50,RED*.8,'metal',SG,'gold',.028,(-.38,-.14,.14,.40));grip(b,-.12,.12,hexc('#5a1c22'),SG,.032);c=A+V(0,0,.66)
    tube(b,'block','metal',[c+V(x,0,0) for x in np.linspace(-.12,.20,5)],.120,RED,S,n=8)
    for x in(-.02,.12,.20):tube(b,'band','gold',[c+V(x,math.cos(a)*.128,math.sin(a)*.128) for a in np.linspace(0,2*pi,18,endpoint=False)],.017,SG,S,True,6)
    head(b,c+V(-.17,0,.01),V(-1,0,0),.215,S,rings=[(.42,11,.42,.35,.04,0),(.38,11,.60,.80,.22,1)])
    for k in range(8):a=2*pi*k/8;d=V(.9,math.cos(a)*.6,math.sin(a)*.6);blade(b,'flame','gold',[c+V(.19,math.cos(a)*.08,math.sin(a)*.08)+d*.20*u for u in np.linspace(0,1,5)],.036,SG*1.05,S,V(0,-math.sin(a),math.cos(a)),.4)
    z=blob(b,'sun','gem',c+V(.21,0,0),(.05,.08,.08),HOT,S,12,8);z.glow=1;sunpommel(b,-.45);grow(1.12);sunlion_shield(b)
def arms_sunlion_axe(b):
    shaft(b,-.42,.90,RED*.8,'metal',SG,'gold',.028,(-.38,-.14,.14,.40,.86));grip(b,-.12,.12,hexc('#5a1c22'),SG,.032);n=26;t=np.linspace(0,1,n)
    for s,k in((-1,1),(1,.70)):
        i=edgecurve((s*.03,.80),(s*.08,.63),(s*.03,.46));o=edgecurve((s*.18*k,1.06),(s*.40*k,.86),(s*.45*k,.62),(s*.34*k,.36),(s*.14*k,.22))+np.stack([s*.05*np.abs((t*5)%1-.5)*2,0*t],1);wedge(b,'blade','metal',i,o,.036,(RED,SG,hexc('#ffe0a0',1.2)),A,S,.3)
    for y in(-1,1):head(b,A+V(0,y*.050,.63),V(0,y,-.1),.150,S,helm=True,res=56,rings=[(.42,11,.42,.35,.04,0)])
    blade(b,'point','gold',[A+V(0,0,.84+.26*u) for u in np.linspace(0,1,6)],.050,SG,S,F_,.5);sunpommel(b,-.45);grow(1.12);sunlion_shield(b)
def arms_sunlion_bow(b):
    grip(b,-.12,.12,hexc('#5a1c22'),SG,.031)
    for s in(-1,1):
        P=bend(A+V(0,0,s*.10),A+V(0,-.28,s*.44),A+V(0,.27,s*.81),16);tube(b,'limb','metal',P,.034,RED,S,n=8,taper=lambda t:1.2-.8*t);tube(b,'spine','gold',[p+V(0,-.022,0) for p in P],.017,SG,S,n=6,taper=lambda t:1.2-.6*t)
        for i in range(1,14,2):l=.26-.012*i;blade(b,'mane','gold',bend(P[i],P[i]+V(0,-l*.7,s*.03),P[i]+V(0,-l*.75,s*l*.75),7),.036,SG*(1.1-.02*i),S,V(1,0,0),.4)
        curl(b,'claw','gem',bend(P[-2],P[-1]+V(0,.02,s*.08),P[-1]+V(0,-.10,s*.14),8),.022,hexc('#f3e6cc'))
    head(b,A+V(0,-.055,0),F_,.115,S,helm=True,res=56,rings=[(.42,11,.42,.35,.04,0)])
def arms_sunlion_knives(b):
    # one great claw for each hand
    i0=len(PIECES);grip(b,-.13,.10,hexc('#5a1c22'),SG,.026);i=edgecurve((.035,.13),(.05,.40),(.02,.64),(-.12,.86));o=edgecurve((-.055,.13),(-.075,.36),(-.085,.60),(-.125,.87));wedge(b,'claw','gem',i,o,.030,(hexc('#c98a4a'),hexc('#f3e6cc')*.9,hexc('#fff3da')*1.05),A,S,.2)
    for k in range(3):blade(b,'mane','gold',[A+V(.03,0,.15+.05*k)+V(.10,0,.12)*u*(1.3-.2*k) for u in np.linspace(0,1,5)],.026,SG,S,F_,.4)
    for y in(-1,1):head(b,A+V(0,y*.020,.135),V(0,y,-.1),.090,S,helm=True,res=48,rings=[(.42,9,.40,.35,.04,0)])
    sunpommel(b,-.165,.032);both(i0)
def arms_sunlion_staff(b):
    shaft(b,-.95,.90,RED*.8,'metal',SG,'gold',.027,(-.86,-.30,.24,.56,.84));grip(b,-.14,.14,hexc('#5a1c22'),SG,.032);c=A+V(0,-.02,1.12)
    for s in(-1,1):q=round_(b,'sun',c+V(0,.05+s*.014,0),.195,S,None,V(0,s,0),col=HOT);q.glow=.8
    tube(b,'sunrim','gold',[c+V(math.sin(a)*.20,.05,math.cos(a)*.20) for a in np.linspace(0,2*pi,30,endpoint=False)],.020,SG,S,True,8)
    for k in range(16):a=2*pi*k/16;d=V(math.sin(a),0,math.cos(a));L_=.22 if k%2==0 else .14;blade(b,'ray','gold',[c+V(0,.05,0)+d*(.20+L_*u)+V(math.cos(a),0,-math.sin(a))*.025*math.sin(u*3) for u in np.linspace(0,1,6)],.036,SG*1.05,S,F_,.4)
    head(b,c+V(0,-.03,.0),V(0,-1,-.12),.185,S,rings=[(.42,11,.42,.35,.04,0)]);spike(b,'foot',A+V(0,0,-.92),A+V(0,0,-1.12),.038,SG,S,6,'gold')
    for s in(-1,1):blade(b,'cloth','cloth',path([A+V(s*.02,-.02,.84),A+V(s*.09,-.04,.70),A+V(s*.06,-.04,.52),A+V(s*.10,-.03,.40)],9),.036,RED,S,F_,.15,6)
# ---- Wildroot: things the forest was willing to lend
def rooted(b,lo,hi,r,seed=0,at=A,w=S,n=3,rad=None,turns=1.3):
    rad=rad or r*1.05;tube(b,'shaft','wood',[at+V(.012*math.sin(z*7),.010*math.cos(z*6),z) for z in np.linspace(lo,hi,18)],r,np.array([BARK*(.8+.35*(i%3)/2) for i in range(18)]),w,n=8)
    for k in range(n):a=np.linspace(0,turns*2*pi,16)+2*pi*k/n+seed;tube(b,'root','wood',[at+V(math.cos(x)*rad,math.sin(x)*rad,z) for x,z in zip(a,np.linspace(lo,hi,16))],r*.42,BARKD*(1.5+.4*k),w,n=6,taper=lambda t:.5+.9*math.sin(t*pi)**.5)
def arms_wildroot_blade(b):
    def edge(t):z=.24+1.14*t;w_=.072+.018*math.sin(t*9)*(1-t);w_*=np.clip((1-t)/.30,0,1)**.8;return z,max(.001,w_),max(.001,w_*.95)
    steel(b,'blade','gem',edge,.030,BONE*.95,S,A,56,AMB);rooted(b,-.22,.20,.030,1,turns=.8)
    for k,(s,h) in enumerate(((-1,.42),(1,.34),(-1,.26),(1,.50))):P=path([A+V(s*.03,-.02+.012*k,.16),A+V(s*.085,-.02+.012*k,.24),A+V(s*.05,-.03+.02*k,.20+h*.5),A+V(s*.075,-.02+.012*k,.20+h)],12);tube(b,'root','wood',P,.020,BARK*(1+.15*k),S,n=6,taper=lambda t:1.2-1.05*t)
    for s in(-1,1):antler(b,[A+V(s*.02,0,.18),A+V(s*.14,0,.17),A+V(s*.25,0,.24),A+V(s*.29,0,.38)],.030,S,((.45,V(s*.1,0,1),.13),(.70,V(s*.6,0,.6),.11)),hexc('#a98a58'));leaf(b,A+V(s*.03,-.03,.19),V(s*.9,-.3,-.35),F_,.15,.045,MOSS,S,hexc('#c8d67a'),nu=5,nv=6)
    for y in(-1,1):z=blob(b,'amber','gem',A+V(0,y*.036,.205),(.036,.024,.046),AMB,S,10,7);z.glow=1
    mushroom(b,A+V(0,0,-.21),V(.1,0,-1),.05,.048,S);wildroot_shield(b)
def wildroot_shield(b):
    wob=lambda a:1+.035*math.sin(a*5+1)+.025*math.sin(a*9);P=disc(b,'stump','wood',L,.35,.37,.05,BARK*1.3,D,.07,44,wob)
    for r in(.22,.42,.62,.82):tube(b,'ring','wood',[L+V(math.sin(a)*.35*r*wob(a),-.05*(1-r*r)-.004,math.cos(a)*.37*r*wob(a)) for a in np.linspace(0,2*pi,34,endpoint=False)],.007,BARKD*1.4,D,True,5)
    tube(b,'bark','wood',[p+V(0,.02,0) for p in P[-1][:-1]],.042,BARKD*1.5,D,True,9)
    for k in range(5):
        a=2*pi*k/5+.4;d=V(math.sin(a),0,math.cos(a));e=V(d[2],0,-d[0]);tube(b,'root','wood',path([L+V(0,-.07,0)+d*.06,L+d*.16+e*.05+V(0,-.075,0),L+d*.29-e*.03+V(0,-.05,0),L+d*.40+V(0,-.01,0),L+d*.50+e*.05+V(0,-.03,0)],12),.026,BARK*1.05,D,n=7,taper=lambda t:1.3-1.05*t)
    z=blob(b,'amber','gem',L+V(0,-.075,0),(.085,.055,.095),AMB,D,14,9);z.glow=1;tube(b,'nest','wood',[L+V(math.sin(a)*.095,-.075,math.cos(a)*.105) for a in np.linspace(0,2*pi,20,endpoint=False)],.022,BARK,D,True,7)
    for x,z,h,r in((-.22,.24,.10,.062),(-.13,.29,.075,.045),(.25,-.20,.085,.052),(.17,-.27,.06,.038)):mushroom(b,L+V(x,-.04,z),V(x*.6,-1,.55),h,r,D)
    for x,z in((.18,.30),(.25,.25),(-.26,-.18),(-.20,-.27)):leaf(b,L+V(x,-.05,z),V(x*3,-.3,z*2),F_,.17,.050,MOSS*1.1,D,hexc('#c8d67a'),nu=5,nv=6)
    mossy(b,L+V(0,-.02,-.33),(.16,.03,.03),D,14,3,up=V(0,-.5,-.6));strapped(b)
def arms_wildroot_hammer(b):
    rooted(b,-.44,.52,.029,2);c=A+V(0,0,.66);q=tube(b,'stump','wood',[c+V(x,.0,.01*math.sin(x*30)) for x in np.linspace(-.25,.25,11)],.135,BARK*1.05,S,n=14,taper=lambda t:1+.10*abs(t*2-1)**2);q.p[:,1:]+=bark(q.p,.006)[:,None]
    for s in(-1,1):
        q=round_(b,'cut','wood' if 0 else c+V(s*.262,0,0),.128,S,None,V(s,0,0),col=hexc('#c9a468')) if 0 else blob(b,'cut','wood',c+V(s*.250,0,0),(.022,.138,.138),hexc('#c9a468'),S,14,8)
        for r in(.045,.085,.12):tube(b,'ring','wood',[c+V(s*.272-s*r*.06,math.cos(a)*r,math.sin(a)*r) for a in np.linspace(0,2*pi,18,endpoint=False)],.006,BARKD*1.6,S,True,5)
        P=path([A+V(s*.02,-.03,.46),c+V(s*.10,-.145,-.03),c+V(s*.16,-.10,.12),c+V(s*.13,.10,.13)],12);tube(b,'root','wood',P,.024,BARKD*1.9,S,n=6,taper=lambda t:1.2-.9*t);leaf(b,c+V(s*.12,-.13,.02),V(s*.6,-.6,.4),F_,.14,.042,MOSS*1.1,S,hexc('#c8d67a'),nu=5,nv=6)
    for y in(-1,1):z=blob(b,'amber','gem',c+V(0,y*.128,0),(.052,.030,.060),AMB,S,12,8);z.glow=1
    for x,h,r in((-.15,.11,.066),(-.03,.15,.080),(.10,.09,.056),(.19,.06,.040)):mushroom(b,c+V(x,0,.12),V(x*.8,-.15,1),h,r,S)
    mossy(b,c+V(0,0,.10),(.22,.08,.03),S,18,2);grow(1.12);wildroot_shield(b)
def arms_wildroot_axe(b):
    rooted(b,-.44,.92,.028,3,turns=2)
    i=edgecurve((-.02,.84),(-.07,.64),(-.02,.46));o=edgecurve((-.20,1.02),(-.38,.84),(-.42,.58),(-.31,.36),(-.12,.24));wedge(b,'bone','gem',i,o,.044,(hexc('#8a6a42'),BONE*.9,BONE*1.2),A,S)
    for y in(-1,1):
        for k,(z0,z1) in enumerate(((.74,.86),(.66,.66),(.56,.42))):tube(b,'root','wood',path([A+V(.03,y*.03,z0),A+V(-.08,y*.050,z0),A+V(-.19,y*.040,(z0+z1)/2),A+V(-.29,y*.026,z1)],10),.018,BARK*(1+.1*k),S,n=6,taper=lambda t:1.2-1.05*t)
        z=blob(b,'amber','gem',A+V(0,y*.044,.65),(.044,.026,.054),AMB,S,12,8);z.glow=1
    antler(b,[A+V(.02,0,.68),A+V(.14,0,.66),A+V(.26,0,.72),A+V(.32,0,.88)],.032,S,((.35,V(.3,0,-1),.14),(.55,V(.2,0,1),.16),(.75,V(.9,0,.3),.12)),hexc('#a98a58'));owl(b,A+V(0,0,.92),.23,S,V(0,-1,0))
    for x,h,r in((-.12,.07,.044),(-.18,.05,.032)):mushroom(b,A+V(x,-.03,.88 if x>-.15 else .92),V(-.3,-.4,1),h,r,S)
    leaf(b,A+V(.04,-.03,.58),V(.8,-.3,-.5),F_,.16,.048,MOSS,S,hexc('#c8d67a'),nu=5,nv=6);grow(1.12);wildroot_shield(b)
def arms_wildroot_bow(b):
    rooted(b,-.13,.13,.028,1,turns=.6)
    for s in(-1,1):
        antler(b,[A+V(0,0,s*.10),A+V(0,-.17,s*.28),A+V(0,-.12,s*.54),A+V(0,.10,s*.70),A+V(0,.27,s*.80)],.040,S,(),hexc('#a98a58'));P=path([A+V(0,0,s*.10),A+V(0,-.17,s*.28),A+V(0,-.12,s*.54),A+V(0,.10,s*.70),A+V(0,.27,s*.80)],18)
        for i,l in((4,.20),(7,.24),(10,.20),(13,.13)):tube(b,'tine','wood',bend(P[i],P[i]+V(0,-l*.8,s*.01),P[i]+V(0,-l*.9,s*l*.8),8),.022,np.array([hexc('#a98a58')*(.8+.9*u) for u in np.linspace(0,1,8)]),S,n=7,taper=lambda t:1.2-1.1*t)
        for k in range(2):tube(b,'root','wood',[p+(V(1,0,0)*math.cos(i*.8+k*pi)+V(0,1,0)*math.sin(i*.8+k*pi))*(.042-.0014*i) for i,p in enumerate(P[:12])],.010,BARK*1.2,S,n=5)
        for i,x in((3,1),(8,-1),(12,1)):leaf(b,P[i],V(x*.5,-.5,s*.6),V(x,0,0),.13,.040,MOSS*1.1,S,hexc('#c8d67a'),nu=5,nv=6)
        mossy(b,P[6],(.03,.03,.05),S,7,4)
    for x in(-1,1):z=blob(b,'amber','gem',A+V(x*.032,-.02,0),(.018,.034,.048),AMB,S,10,7);z.glow=1
    mushroom(b,A+V(0,-.10,.20),V(0,-.7,.7),.07,.045,S);mushroom(b,A+V(0,-.07,.14),V(.3,-.9,.3),.05,.032,S)
def arms_wildroot_knives(b):
    i0=len(PIECES);rooted(b,-.14,.13,.025,2,turns=.8);i=edgecurve((.03,.12),(.045,.38),(.03,.62),(-.07,.84));o=edgecurve((-.045,.12),(-.085,.34),(-.090,.58),(-.075,.85));wedge(b,'bone','gem',i,o,.026,(hexc('#8a6a42'),BONE*.9,BONE*1.2),A,S)
    for y in(-1,1):
        z=blob(b,'amber','gem',A+V(0,y*.032,.135),(.026,.018,.034),AMB,S,10,7);z.glow=1
        for k in(-1,1):tube(b,'root','wood',path([A+V(k*.02,y*.02,.10),A+V(k*.05-.01,y*.034,.22),A+V(k*.015-.01,y*.030,.34),A+V(k*.03-.02,y*.022,.46)],10),.013,BARK*1.1,S,n=6,taper=lambda t:1.2-1.05*t)
    for s in(-1,1):leaf(b,A+V(s*.02,-.01,.13),V(s,-.1,.3),F_,.15,.044,MOSS*1.1,S,hexc('#c8d67a'),nu=5,nv=6)
    mushroom(b,A+V(0,0,-.13),V(.1,0,-1),.045,.040,S);both(i0)
def arms_wildroot_staff(b):
    rooted(b,-.98,.84,.029,4,turns=2.6);c=A+V(0,0,1.02)
    for k in range(5):a=2*pi*k/5;d=V(math.cos(a),math.sin(a)*.85,0);tube(b,'root','wood',path([A+V(0,0,.80)+d*.02,A+V(0,0,.90)+d*.115,c+V(0,0,.03)+d*.135,c+V(0,0,.15)+d*.06],12),.026,BARK*(.9+.12*k),S,n=7,taper=lambda t:1.25-.75*t)
    z=blob(b,'amber','gem',c,(.088,.088,.108),AMB,S,14,10);z.glow=1
    for s in(-1,1):antler(b,[A+V(s*.04,.01,1.13),A+V(s*.15,.02,1.20),A+V(s*.28,.01,1.32),A+V(s*.29,-.01,1.52)],.028,S,((.30,V(s*.3,-.6,.7),.13),(.52,V(s*.1,0,1),.17),(.72,V(s*.9,0,.4),.13)),hexc('#a98a58'));leaf(b,A+V(s*.06,-.02,.84),V(s*.9,-.2,.05),F_,.20,.058,MOSS*1.1,S,hexc('#c8d67a'));leaf(b,A+V(s*.05,.02,.80),V(s*.7,.2,-.5),F_,.17,.050,MOSS*.85,S,hexc('#c8d67a'))
    owl(b,A+V(0,0,1.15),.27,S,V(0,-1,0));mushroom(b,A+V(.025,-.02,.62),V(.5,-.6,.6),.07,.046,S);mushroom(b,A+V(.02,-.02,.55),V(.3,-.9,.3),.05,.032,S);mushroom(b,A+V(-.025,-.01,.44),V(-.8,-.4,.5),.05,.034,S);mossy(b,A+V(0,0,.80),(.06,.06,.03),S,12,5)
