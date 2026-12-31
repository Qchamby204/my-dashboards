# Cinder: a dragon forged into a suit of black plate, lit from inside.
from base import *
from heads import dragon
BLK=hexc('#4a3f4c');EMB=hexc('#ff6a1c',1.4);HOTT=hexc('#ffc04a',1.5);BONE=hexc('#e6c896');RDK=hexc('#8a2f28')
def lava(b,path,r,w,up=None,taper=None):
    q=tube(b,'lava','gem',path,r,EMB,w,n=6,flat=.5,up=up,taper=taper or (lambda u:.35+.9*math.sin(u*pi)));q.glow=1;return q
def wingbone(b,name,a,m,z,r,col,w):
    u=np.linspace(0,1,10);P=[(1-t)**2*a+2*t*(1-t)*m+t*t*z for t in u];cs=np.array([col*(1-x)+BONE*x for x in u]);return tube(b,name,'metal',P,r,cs,w,n=7,taper=lambda t:1.15-1.0*t**1.3)
def membrane(b,A_,B_,w,col,sag=.18,n=9):
    """Hide stretched between two bones, scalloped at the free edge and hot along its veins."""
    a,z=np.array(A_),np.array(B_);u=np.linspace(0,1,len(a));P=np.array([[a[i]*(1-t)+z[i]*t-(nrm(a[-1]-a[0])+nrm(z[-1]-z[0]))*.5*sag*math.sin(t*pi)*u[i]**2*np.linalg.norm(a[-1]-z[-1]) for t in np.linspace(0,1,n)] for i in range(len(a))])
    C=np.array([[col*(.55+.9*u[i]**1.5)+EMB*.25*u[i]**3 for _ in range(n)] for i in range(len(a))]);pc=grid('membrane','leather',P,C,w,b,.006);pc.glow=np.concatenate([np.repeat(u**4*.35,n)]*2)
    tube(b,'membedge','gem',P[-1],.007,EMB,w,n=5).glow=1;return P
def cinder(b):
    T1={'torso':1};H={'head':1}
    plate(b,STEEL=BLK,RED=hexc('#6d2a22'),CL=hexc('#2a1c22'),DARK=hexc('#1c1418'),shoulders=False,cape=False);s=torso(b);hip=b.j['legL'][2];sh=b.j['armL'][2];f=lambda z,a,o=.05:s.c(z)+s.dir(a)*(blurr(s,z,a)+o)
    PIECES[:]=[q for q in PIECES if q.name.rstrip('~') not in('chevron','chevron2','rivet','sun','sunc','filigree')]
    for q in PIECES:
        if q.mat=='gold':q.mat='metal';q.col=q.col/GOLD*hexc('#a8593a')
    # furnace in the chest behind broken plates
    c=f(hip+.335,0,.040);q=blob(b,'furnace','gem',c,(.088,.046,.105),HOTT,T1,18,12);q.glow=1
    for k,a in enumerate((-2.45,-1.25,0,1.25,2.45)):
        d=V(math.sin(a),0,math.cos(a));l=.20 if k!=2 else .17;P=[c+d*(l*(1-t))+V(0,.012-.085*math.sin(min(1,t*1.15)*pi*.80),0) for t in np.linspace(0,.86,9)]
        tube(b,'talon','metal',P,.034,np.array([BLK*1.3*(1-u)+BONE*1.15*u for u in np.linspace(0,1,9)**2.2]),T1,n=8,taper=lambda u:(1.15-1.0*u**1.6)+.10*math.sin(u*14)*(u<.6))
        blade(b,'knuckle','metal',[P[0]-d*(-.02),P[1]+V(0,-.02,0),P[3]+V(0,-.012,0)],.040,BLK*1.9,T1,V(0,-1,0),.4,1.5)
    for q_ in(-1,1):
        for k,(z0,z1,a0,a1) in enumerate(((.42,.50,.35,1.15),(.30,.20,.42,1.2),(.36,.36,.5,1.3))):lava(b,[f(hip+z0+(z1-z0)*t+.012*math.sin(t*14+k),q_*(a0+(a1-a0)*t),.048) for t in np.linspace(0,1,10)],.0085,T1,V(0,-1,0))
    # shoulders: a dragon's shoulder blade with a wing folded up and back
    i=len(PIECES);A=b.j['armL'];mw={'armL':.42,'torso':.58}
    for k in range(3):dome(b,'pauldron','metal',A+V(.035+.030*k,0,.022-.052*k),V(.80,-.04,.62-.10*k),V(0,-1,0),(.178-.014*k,.170-.012*k,.135),BLK*(1.25-.14*k),mw,1.45,28,9,lambda q,t:1+.10*max(0,math.cos(t*5))**3*sm(.7,1.4,q),hexc('#a8593a'),.009)
    root=A+V(.02,.07,.09);tips=[(V(.16,.12,.74),V(.22,.02,.42)),(V(.42,.22,.60),V(.32,.06,.34)),(V(.60,.24,.34),V(.40,.08,.20)),(V(.62,.20,.05),V(.38,.09,.05))];B=[]
    for k,(t_,m) in enumerate(tips):wingbone(b,'wingbone',root,root+m,root+t_,.034-.003*k,BLK*1.4,mw);B.append([(1-u)**2*root+2*u*(1-u)*(root+m)+u*u*(root+t_) for u in np.linspace(.06,.97,10)])
    for a,z in zip(B,B[1:]):membrane(b,a,z,mw,hexc('#8c2a22'))
    for k in range(5):
        a=(k-2)*.45;d=nrm(V(.80,-math.sin(a)*.9,.62));o=A+V(.03,0,.02)+d*.150;spike(b,'thorn',o-d*.02,o+d*(.17 if k==2 else .12)+V(0,0,.05),.030,BLK*1.7,mw,6,'metal')
    for t in(-.8,-.35,.1,.55):lava(b,[A+V(.045,0,.02)+np.array([math.cos(.2+u)*.9,-math.sin(t+.3*u),.8-.9*u])/1.25*V(.175,.172,.17) for u in np.linspace(0,1,8)],.009,mw)
    e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL']);out=nrm(V(1,0,.25))
    for k in range(3):c1=e.c(Le*(.30+.24*k))+out*.045;spike(b,'thorn',c1,c1+out*(.17-.02*k)-nrm(e.c(1)-e.c(0))*.09,.026,BLK*1.7,{'elbowL':1},6,'metal')
    kn=b.j['shinL'];spike(b,'thorn',kn+V(.02,-.10,.0),kn+V(.03,-.22,.10),.032,BLK*1.7,{'shinL':.55,'legL':.45},6,'metal')
    s2,L2=limb(b,'shinL','ankleL',['shinL','legL','ankleL']);lava(b,[s2.c(L2*(.22+.66*t))+s2.dir(.25*math.sin(t*9))*(near(s2,L2*(.22+.66*t),0)+.046) for t in np.linspace(0,1,12)],.010,{'shinL':1},V(0,-1,0))
    ft=[q for q in PIECES if q.name=='foot' and not q.mirror][-1].p;y0=ft[:,1].min();cx=ft[ft[:,1]<y0+.05][:,0].mean()
    for t in range(3):o=(t-1)*.052;tube(b,'talon','metal',[V(cx+o*.8,y0+.10,.10),V(cx+o,y0+.03,.095),V(cx+o*1.1,y0-.035,.060),V(cx+o*1.15,y0-.085,.012)],.026,np.array([BLK*1.3,BLK*1.6,BONE*.8,BONE*1.1]),{'ankleL':1},n=7,taper=lambda u:1.1-.95*u**1.5)
    mirror(i)
    # helm: a dragon's skull worn over the brow, horns swept back, fire in the sockets
    hd=b.p[:13380][b.w[:13380,2]>.9];top=hd[:,2].max();yc=(hd[:,1].min()+hd[:,1].max())/2;hc=V(0,yc+.015,top-.135)
    hood(b,hexc('#2a1c22'),hexc('#a8593a'),1.05,(.142,.162,.172),mat='leather',trimm='metal')
    D=dragon();D.ell((0,-.40,-.72),(.60,1.2,.62),hexc('#2a1c22'),.05,cut=True);D.C=D.C*0+BLK*1.35
    d=place(b,'dragonhelm','metal',D,V(0,yc-.035,top+.012),V(0,-1,-.16),V(0,-.16,1),.285,H,keep=2.4,sq=(.98,.92,1.0))
    for q_ in(-1,1):
        z=blob(b,'glow','gem',d.at((q_*.245,-.335,.085)),(.021,.018,.015),HOTT,H,8,6);z.glow=1
        for y,l in((-.92,.13),(-.76,.09),(-.60,.08),(-.44,.07)):fang(b,d,(q_*(.13+.30*max(0,-y-.4)*0+.10*(1+y)),y,-.10),(q_*.01,.01,-l*1.2),.034,H,BONE*1.1)
    i=len(PIECES)
    for r,(P0,P1,P2,rr) in enumerate(((V(.075,.02,.05),V(.15,.20,.16),V(.23,.34,.46),.040),(V(.115,.03,.0),V(.24,.12,.02),V(.34,.26,.18),.027),(V(.120,.0,-.07),V(.20,.08,-.09),V(.27,.17,-.02),.020))):
        u=np.linspace(0,1,13);o=V(0,yc,top-.02);P=[o+(1-t)**2*P0+2*t*(1-t)*P1+t*t*P2 for t in u];cs=np.array([BLK*1.1*(1-t)+BONE*1.1*t**1.4 for t in u]);tube(b,'horn','leather',P,rr,cs,H,n=9,taper=lambda t:(1.15-1.08*t**1.25)+.05*(int(t*12)%2))
    lava(b,[V(.052+.03*t,yc-.10+.16*t,top+.045-.01*t) for t in np.linspace(0,1,7)],.007,H);mirror(i)
    # spine ridge down the back, over the burning cloak
    for k in range(7):u=k/6;o=V(0,.150+.045*math.sin(u*3)+.05*u,sh+.12-.46*u);l=.20*(1-.55*u);P=[o+V(0,l*.85*t,l*(.75*t-.25*t*t)) for t in np.linspace(0,1,6)];blade(b,'spine','metal',P,.050*(1-.35*u),BLK*1.6,T1,V(1,0,0),.35,1.3);blade(b,'spineglow','gem',[p-V(0,.004,.012) for p in P[:5]],.040*(1-.35*u),EMB,T1,V(1,0,0),.30,1.4).glow=1
    capes(b,hexc('#5a2420'),hexc('#2a1418'),clasps=False,art='cinder')
    for q in PIECES:
        if q.name=='gem':q.glow=1;q.col=q.col*0+EMB*(1+.3*np.sin(np.arange(len(q.p)))[:,None])
        if q.name in('capehem',):q.mat='metal';q.col=q.col*0+hexc('#8a4a30')
        if q.name in('setting',):q.mat='metal'
    settle()
