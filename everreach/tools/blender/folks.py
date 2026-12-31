# Townspeople: four cuts of everyday clothing. Undyed cloth is painted pale; the game
# dyes zone a (coat, vest, gown, tabard) and zone b (scarf, lapels, sash) for each region.
import os
from base import *
from gear import _skirt
from bake import bake
import winter
_flat=winter.grid
def grid(name,mat,P,col,w,b,thick=None,art=None,flip=False,closed=False,back=.55):
    """The kit's sheet, always facing away from the body."""
    P=np.asarray(P,float);c=P.mean(1,keepdims=True) if closed else np.array([[[0,.03,0]]]);n=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0));out=(P-c)*V(1,1,0)
    return _flat(name,mat,P,col,w,b,thick,art,bool((n*out).sum()<0),closed,back)
winter.grid=grid
DYE=hexc(os.environ.get('DYEA','#d2d2d2'));DIM=hexc('#9a9a9a');SHIRT=hexc('#e2d3b0');LEAF_=hexc('#7b5236')
A_='cloth@a';B_='cloth@b'
if 'DYEB' in os.environ:                     # colours for a look at the draft
    PV=hexc(os.environ['DYEB'])/hexc('#d2d2d2')
SOFT=dict(arm=1.04,elbow=1.16,hand=(1.24,1.12),leg=1.08,shin=1.18,ankle=(1.2,1.1,1.14),head=(1.16,1.14,1.13),torso=(1.0,1.03,1.0),hips=(1.02,1.03,1))
def at(s):return lambda z,a,o=.05:s.c(z)+s.dir(a)*(blurr(s,z,a)+o)
def scarf(b,sh,mat=B_,col=DYE,r=.034,tail=.26):
    nc=b.j['head'];P=[V(math.sin(a)*.128,nc[1]+.022-math.cos(a)*(.118),sh+.070+.030*-math.cos(a)*-1*0+.028*(-math.cos(a)<0)*0+.022*math.sin(a*3)*.3-.030*max(0,math.cos(a))) for a in np.linspace(-pi,pi,30,endpoint=False)]
    tube(b,'scarf',mat,P,r*1.05,col,{'torso':.85,'head':.15},True,9,flat=1.25)
    P2=[p*V(.94,.94,1)+V(0,.002,.034) for p in P];tube(b,'scarf',mat,P2,r*.8,col*.9,{'torso':.7,'head':.3},True,8)
    k=V(.035,nc[1]-.125,sh+.030);blob(b,'knot',mat,k,(.036,.030,.036),col*1.05,{'torso':1},12,8)
    for q,l in((.010,tail),(.062,tail*.78)):
        P=np.array([[k+V(q-.035+u*(.026+.018*v),-.018-.024*math.sin(v*2.2)+.004*math.cos(u*3),-l*v) for u in np.linspace(-1,1,6)] for v in np.linspace(0,1,8)]);grid('scarftail',mat,P,np.array([[col*(1.05-.25*v+.12*(int(v*9)%3==2)*-1)]*6 for v in np.linspace(0,1,8)]),{'torso':1},b,.008)
def trouser(b,col,boot,cuff):
    i=legs(b,col,boot,cuff);mirror(i);PIECES[:]=[q for q in PIECES if q.name.rstrip('~') not in('pin',)]
def shirtsleeves(b,col,rolled=True,mat='cloth',cuffm=B_):
    i=len(PIECES);a,L=limb(b,'armL','elbowL',['armL','elbowL'])
    patch(b,'sleeve',mat,a,-.045,L*1.10,nu=28,nv=16,off=lambda U,Vv,T,Z:.018+.026*np.sin(pi*np.clip(Vv*1.05,0,1))**1.4+.007*np.sin(Z*70+T*1.5+np.sin(T)*2)*sm(.1,.5,Vv)+.004*np.sin(T*7),col=col,hull=2,cap=.112)
    if rolled:
        for k,o in enumerate((.036,.040,.034)):tube(b,'sleeveroll',mat,ring(a,L*(1.12-.055*k),o),.018,col*(.94+.03*k),None,True,8)
    else:
        e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL'])
        patch(b,'forearm',mat,e,-.03,Le*.80,nu=26,nv=14,off=lambda U,Vv,T,Z:.022+.020*np.sin(pi*Vv)+.006*np.sin(Z*66+T*2),col=col,hull=2)
        patch(b,'turnback',cuffm,e,Le*.62,Le*.92,nu=26,nv=6,off=lambda U,Vv,T,Z:.036+.022*(1-Vv),col=DYE,hull=2,rim=GOLD,rimr=.006)
        for t in(.3,.75):d=e.dir(-1.2);blob(b,'button','gold',e.c(Le*(.66+.2*t))+d*(near(e,Le*.75,-1.2)+.058),(.010,)*3,GOLD,{'elbowL':1},8,6)
    mirror(i)
def girdle(b,s,hip,col=LEAD,mat='leather',h=.060,o=.052):
    W2={'hips':.6,'torso':.4};strap(b,s,'belt',mat,hip+.05,h,off=o,col=col,nu=56,hull=5,w=W2);f=at(s);buckle(b,f(hip+.05,0,o+.014),V(0,-1,0),V(0,0,1),.036,W2,'gold',GOLD);return W2
def base_(b,shirt=SHIRT,mat='cloth',low=.235,puff=.040):
    s=torso(b);sh=b.j['armL'][2];hip=b.j['legL'][2]
    patch(b,'shirt',mat,s,lambda a:hip-low+.02*math.cos(a*2),lambda a:sh-.045,nu=60,nv=28,off=lambda U,Vv,T,Z:.018+(1-sm(hip-.05,hip+.16,Z))*(puff+.4*puff*np.sin(T*9+np.sin(T*2)*1.2))+.006*np.sin(Z*90+T*3)*bump(Z,hip+.19,.09),col=shirt,w=lambda p:_skirt(b,p),hull=3)
    yoke(b,shirt,mat=mat,lo=.16);return s,hip,sh,at(s)
# --- the labourer: waistcoat, rolled sleeves, neckerchief, leather apron --------------------
def folkwork(b):
    trouser(b,hexc('#5a4a42'),hexc('#6a4630'),hexc('#8a5f3e'));s,hip,sh,f=base_(b);shirtsleeves(b,SHIRT)
    top=lambda a:sh-.035-.17*math.exp(-(a/.36)**2)
    patch(b,'vest',A_,s,lambda a:hip-.05-.035*math.exp(-(abs(a)-.22)**2/.02),top,(.075,2*pi-.075),nu=60,nv=22,off=lambda U,Vv,T,Z:.036+.050*(1-sm(hip-.04,hip+.12,Z))+.004*np.sin(Z*50+T*3),col=lambda U,Vv,T,Z:np.where((np.abs(np.sin(T*13))<.13)[...,None],DYE*.80,DYE),w=lambda p:_skirt(b,p),hull=5,rim=DYE*.9,rimr=.008,rimm=B_)
    for q in(-1,1):
        P=[];U=[];bv=b.bvh(['torso','head','armL','armR'])
        for y in np.linspace(-.15,.17,15):
            h=bv.ray_cast(Vector((q*.140,y,2.2)),Vector((0,0,-1)),1.2)
            if h[0]:P.append(np.array(h[0])+np.array(h[1])*.036);U.append(np.array(h[1]))
        P=np.array(P)
        for _ in range(2):P[1:-1]=(P[:-2]+P[1:-1]*2+P[2:])/4
        tube(b,'vstrap',A_,P,.060,DYE,None,n=8,flat=.2,up=np.array(U))
    for k in range(4):blob(b,'button','gold',f(hip+.09+.062*k,.17,.052),(.013,.009,.013),GOLD*1.1,{'torso':1},10,6)
    scarf(b,sh);W2=girdle(b,s,hip)
    pc=f(hip-.03,-1.0,.095);blob(b,'pouch','leather',pc,(.064,.042,.066),LEA*1.25,{'hips':1},16,10,shape=lambda P:np.sign(P)*np.abs(P)**.7);blob(b,'flap','leather',pc+V(-.004,-.010,.022),(.068,.044,.046),LEA*.8,{'hips':1},16,10,shape=lambda P:np.sign(P)*np.abs(P)**.7);blob(b,'stud','gold',pc+V(-.02,-.046,.0),(.012,)*3,GOLD,{'hips':1},8,6)
    # apron with a stitched hem and a tool pocket, its own piece so only trades that need it wear it
    y0=f(hip+.05,0,.082)[1];n=11;w_=lambda p:_skirt(b,p)
    for nm,rows in(('bib',[(hip+.36-.31*v,.105+.05*v,f(hip+.36-.31*v,0,.066)[1]) for v in np.linspace(0,1,7)]),('apron',[(hip+.055-.52*v,.165+.05*v,y0-.035*v) for v in np.linspace(0,1,13)])):
        P=np.array([[V(u*wd,y+.30*(u*wd)**2*2.4+(.010*math.cos(u*8)*(-(z-hip)*2) if nm=='apron' else 0),z) for u in np.linspace(-1,1,n)] for z,wd,y in rows]);q=grid(nm,'leather',P,np.array([[LEAF_*(1.1-.3*abs(u)*(i/len(rows)))for u in np.linspace(-1,1,n)] for i in range(len(rows))]),w_,b,.010);q.part='Apron'
        E=np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]);t=tube(b,'apronhem','leather',E,.009,LEAF_*.6,w_,n=6);t.part='Apron'
    P=np.array([[V(u*.085,y0-.028+.7*(u*.085)**2,hip-.10-.12*v) for u in np.linspace(-1,1,7)] for v in np.linspace(0,1,5)]);q=grid('pocket','leather',P,np.array([[LEAF_*1.25]*7]*5),w_,b,.012);q.part='Apron'
    for x,h,m,c in((-.045,.09,'metal',IRON),(0,.06,'wood',hexc('#9a6a3c')),(.045,.10,'metal',IRON*1.2)):t=tube(b,'toolbit',m,[V(x,y0-.040,hip-.14),V(x*1.05,y0-.046,hip-.10+h)],.013,c,w_,n=7);t.part='Apron'
# --- the merchant and traveller: a long coat with wide lapels -------------------------------
def folkcoat(b):
    trouser(b,hexc('#4c4348'),hexc('#54382a'),hexc('#7a5236'));s,hip,sh,f=base_(b,low=-.02,puff=0);shirtsleeves(b,DYE,False,A_)
    nu,nv=64,26;P=np.zeros((nv+1,nu+1,3));C=np.zeros((nv+1,nu+1,3));T0=sh+.005;hem=.50
    for i in range(nv+1):
        v=i/nv;z=T0-(T0-hem)*v
        for k in range(nu+1):
            op=.20+.26*sm(hip+.10,hem,z)+.10*sm(hip+.2,sh,z);a=op+(2*pi-2*op)*k/nu;zz=max(z,hip-.06);r=near(s,min(zz,sh-.05),a);d=sm(hip+.12,hem,z);fl=.020*d*math.sin(a*9)
            q=s.c(max(hip-.0,z))*V(1,1,0)+V(0,.02*d,z)+s.dir(a)*(max(r,.148*(.4+.6*sm(hip-.1,hip+.15,z)))+.044+.135*d+fl);P[i,k]=q;C[i,k]=DYE*(1.08-.30*d+.06*math.sin(a*9)*d)
    for _ in range(2):P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    cw=lambda p:robew(b,p);pc=grid('coat',A_,P,C,cw,b,.012,back=.45)
    E=np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]);tube(b,'coathem',B_,E,.013,DYE,cw,n=6);yoke(b,DYE,A_,off=.034,lo=.15)
    # lapels fold back in the second dye, a tall collar stands behind the neck
    for q in(-1,1):
        L=[]
        for t in np.linspace(0,1,12):
            z=hip+.10+(sh+.03-hip-.10)*t;wd=.30*math.sin(min(1,t*1.12+.05)*pi*.72)+.03;L.append([f(min(z,sh-.03),q*(.22+.06*t+wd*u),.062+.010*math.sin(u*pi))+V(0,0,max(0,z-sh+.03)) for u in np.linspace(0,1,6)])
        g=grid('lapel',B_,np.array(L),np.array([[DYE*(1.1-.1*u) for u in np.linspace(0,1,6)]]*12),{'torso':1},b,.010);
        if (volume_sign2(g,V(0,-1,0)) if False else 0):pass
        tube(b,'lapeltrim','gold',np.array(L)[:,-1],.006,GOLD,{'torso':1},n=6)
    nc=b.j['head'];n=21;P=np.array([[V(math.sin(a)*(.125+.045*v),nc[1]+.03-math.cos(a)*(.115+.045*v),sh+.055+v*(.040+.095*max(0,-math.cos(a))**.8)) for a in np.linspace(.75,2*pi-.75,n)] for v in np.linspace(0,1,6)]);grid('collar',B_,P,np.array([[DYE*(.8+.3*v)]*n for v in np.linspace(0,1,6)]),{'torso':.9,'head':.1},b,.012)
    for k in range(4):
        for q in(-1,1):blob(b,'button','gold',f(hip+.10+.075*k,q*(.30+.02*k),.066),(.014,.010,.014),GOLD*1.1,{'torso':1},10,6)
    # shoulder caps with a gilt edge cover the seam where the sleeve is set in
    i=len(PIECES);A=b.j['armL'];dome(b,'epaulette',A_,A+V(-.010,0,.004),V(.62,-.02,.80),V(0,-1,0),(.150,.150,.105),DYE*1.05,{'armL':.45,'torso':.55},1.5,26,8,None,GOLD,.008);mirror(i)
    # a cravat, a broad belt and a purse
    c=f(sh-.05,0,.050);blob(b,'cravat','cloth',c+V(0,-.005,.06),(.050,.030,.034),SHIRT*1.08,{'torso':1},12,8)
    for k in range(3):blob(b,'ruffle','cloth',c+V(.006*(-1)**k,-.012-.004*k,.02-.050*k),(.052-.006*k,.022,.040),SHIRT*(1.1-.05*k),{'torso':1},12,8)
    facet(b,c+V(0,-.040,.056),V(0,-1,.1),V(0,0,1),.018,hexc('#e0483a',1.2),{'torso':1});W2=girdle(b,s,hip,o=.085)
    satchel(b,f,hip,-1.15,LEA*1.2);PIECES[-1].col[:]=GOLD
# --- the keeper, healer and singer: a gown, a pinafore and a shawl --------------------------
def folkgown(b):
    s,hip,sh=robe(b,DYE,hexc('#4a4038'),DYE,slit=.02,bell=.17,trimm=B_,edge=DYE*.92);f=at(s)
    for q in PIECES:
        n=q.name.rstrip('~')
        if n in('bodice','yoke','robe','sleeve','bell'):q.mat=A_
    # pinafore over the front
    w_=lambda p:robew(b,p);n=13;rows=np.linspace(0,1,14);y0=f(hip+.05,0,.066)[1]
    P=np.array([[V(u*(.150+.075*v),min(y0,-(.235+.150*v))+1.35*(u*(.150+.075*v))**2-.012*math.cos(u*6)*v-.006,hip+.06-.72*v) for u in np.linspace(-1,1,n)] for v in rows])
    C=np.array([[SHIRT*1.10*(1.05-.18*v+.05*math.cos(u*6)) for u in np.linspace(-1,1,n)] for v in rows]);q=grid('pinafore','cloth',P,C,w_,b,.010);q.part='Apron'
    E=np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]);t=tube(b,'pinhem',B_,E,.011,DYE,w_,n=6);t.part='Apron'
    for k in(-3,-5):t=tube(b,'pinband',B_,P[k]+V(0,-.010,0),.008,DYE,w_,n=5);t.part='Apron'
    W2={'hips':.6,'torso':.4};strap(b,s,'sash',B_,hip+.075,.085,off=.044,col=DYE,nu=48,hull=5,w=W2)
    k=f(hip+.075,pi-.0,.085);blob(b,'bow',B_,k,(.045,.035,.040),DYE,W2,12,8)
    for q in(-1,1):blob(b,'bow',B_,k+V(q*.075,.012,.012),(.065,.026,.042),DYE*.95,W2,12,8);P=[k+V(q*(.02+.05*u),.02+.09*u,-.36*u) for u in np.linspace(0,1,7)];tube(b,'bowtail',B_,P,.034,DYE*.9,lambda p:robew(b,p),n=6,flat=.22,up=V(0,1,0))
    m0=len(PIECES);mantle(b,s,hip,sh,DYE,DYE,mat=B_,drop=.16,trimm=B_)
    for q in PIECES[m0:]:d=q.p-V(0,s.c(sh)[1],sh-.12);q.p=q.p+nrm(d)*.020
    facet(b,f(sh-.06,0,.095),V(0,-1,.1),V(0,0,1),.026,hexc('#7fe0ff',1.2),{'torso':1})
    for q in(-1,1):
        for j in range(3):blob(b,'bead','gold',f(sh-.05+.012*j,q*(.16+.13*j),.092-.004*j),(.012,)*3,GOLD,{'torso':1},8,6)
    P=[f(hip+.05,.95,.075)+V(0,0,-.10*u) for u in np.linspace(0,1,5)];tube(b,'keycord','leather',P,.006,LEA,W2,n=5);o=P[-1]
    tube(b,'keyring','metal',[o+V(.030*math.cos(a),-.004,-.026+.030*math.sin(a)) for a in np.linspace(0,2*pi,14,endpoint=False)],.006,IRON,w_,True,6)
    for q in(-1,0,1):tube(b,'key','gold',[o+V(.014*q,-.006,-.05),o+V(.030*q,-.012,-.125)],.009,GOLD,w_,n=6)
# --- the guard: mail, a tabard, steel shoulders ---------------------------------------------
def folkguard(b):
    ST=hexc('#8b97a8');s=torso(b);hip=b.j['legL'][2];sh=b.j['armL'][2];f=at(s);T1={'torso':1}
    trouser(b,hexc('#4c4654'),hexc('#5a4030'),hexc('#3e2c24'))
    mail=lambda U,Vv,T,Z:hexc('#717b8a')*(.80+.42*(np.sin(T*46+(np.floor(Z*62)%2)*pi)>0)*(np.sin(Z*62*2*pi)>-.2))[...,None]
    patch(b,'mail','metal',s,lambda a:hip-.20-.02*math.cos(a*8),sh-.045,nu=110,nv=60,off=lambda U,Vv,T,Z:.024+(1-sm(hip-.05,hip+.14,Z))*(.040+.012*np.sin(T*8)),col=mail,w=lambda p:_skirt(b,p),hull=4);yoke(b,hexc('#66707e'),'metal',off=.024,lo=.15)
    i=len(PIECES);a,L=limb(b,'armL','elbowL',['armL','elbowL']);patch(b,'sleeve','metal',a,-.045,L*.95,nu=54,nv=26,off=lambda U,Vv,T,Z:.022+.010*np.sin(pi*Vv),col=mail,hull=2,cap=.105)
    patch(b,'undersleeve','cloth',a,L*.80,L*1.12,nu=24,nv=6,off=.018,col=hexc('#4c4654'),hull=2)
    e,Le=limb(b,'elbowL','handL',['elbowL','handL','armL']);patch(b,'bracer','metal',e,Le*.12,Le*.92,nu=26,nv=10,off=lambda U,Vv,T,Z:.020+.020*sm(.35,0,Vv)+.012*sm(.8,1,Vv),col=ST,rim=GOLD,rimr=.007,hull=3)
    A=b.j['armL'];mw={'armL':.55,'torso':.45}
    for k in range(3):dome(b,'pauldron','metal',A+V(.030+.032*k,0,.022-.050*k),V(.80,-.04,.62-.08*k),V(0,-1,0),(.160-.012*k,.150-.010*k,.118),ST*(1.16-.12*k),mw,1.48,28,9,None,GOLD if k==0 else ST*.6,.010 if k==0 else .006)
    facet(b,A+V(.115,-.02,.125),V(.8,-.1,.62),V(0,0,1),.026,hexc('#ffd27a',1.2),mw)
    kn=b.j['shinL'];dome(b,'knee','metal',kn+V(0,-.030,0),V(.10,-1,.10),V(0,0,1),(.092,.080,.066),ST*1.05,{'shinL':.55,'legL':.45},1.6,22,8,None,GOLD,.008);mirror(i)
    # tabard front and back, split below the belt, with a raised emblem
    for sg,a0 in((-1,0),(1,pi)):
        rows=np.linspace(0,1,20);n=13;P=[]
        for v in rows:
            z=sh+.035-(sh+.035-.40)*v;y=(f(max(min(z,sh-.03),hip+.02),a0,.052)[1])+sg*(.075*sm(hip+.1,.40,z));P.append([V(u*(.150+.055*sm(hip+.1,.4,z)-.02*sm(hip+.35,hip+.1,z)*sm(hip,hip+.1,z)),y-sg*1.0*(u*.15)**2+sg*.012*math.cos(u*7)*sm(hip+.05,.4,z),z-.045*(1-abs(u))*(v==1)) for u in np.linspace(-1,1,n)])
        P=np.array(P);C=np.array([[DYE*(1.08-.28*v) for u in range(n)] for v in rows]);wf=lambda p:_skirt(b,p);g=grid('tabard',A_,P,C,wf,b,.012)
        E=np.concatenate([P[:,0],P[-1,1:],P[::-1][1:,-1]]);tube(b,'tabhem',B_,E,.013,DYE,wf,n=6)
        c=P[6,6]+V(0,sg*.012,0)
        for q in range(8):an=q*pi/4;l=.072 if q%2==0 else .048;blade(b,'ray',B_,[c+V(math.cos(an)*t*l,sg*.004,math.sin(an)*t*l) for t in np.linspace(.25,1,5)],.016,DYE*1.05,T1,V(0,sg,0),.35,1.2)
        blob(b,'boss','gold',c,(.026,.014,.026),GOLD*1.1,T1,12,7)
    W2=girdle(b,s,hip,o=.074);nb=b.bvh(['head','torso']);nc=b.j['head']
    P=np.array([[V(math.sin(a)*(.110+.030*v),nc[1]+.022-math.cos(a)*(.105+.030*v),sh+.125-.075*v) for a in np.linspace(0,2*pi,28,endpoint=False)] for v in np.linspace(0,1,5)]);grid('gorget','metal',P,np.array([[ST*(1.1-.2*v)]*28 for v in np.linspace(0,1,5)]),{'torso':.85,'head':.15},b,.012,closed=True)
    capes(b,DYE,DIM,clasps=False);q=[x for x in PIECES if x.name=='cape'][-1];q.mat=A_
# --- hats, one to a mesh, all sat on the same brow -----------------------------------------
def hats():
    H={'head':1};cy=.0;z0=0;wood=hexc('#8a5a34');straw=hexc('#e2b95c')
    def ring_(a,rx,ry,z,dy=0):return V(math.sin(a)*rx,-math.cos(a)*ry+dy,z)
    def lathe(b,nm,mat,prof,n=36,wob=None,thick=.010,back=.5):
        A=np.linspace(0,2*pi,n,endpoint=False);P=np.array([[O+ring_(a,rx,ry,z,dy)+(wob(a,k/(len(prof)-1)) if wob else 0) for a in A] for k,(rx,ry,z,dy,c) in enumerate(prof)]);C=np.array([[c]*n for *_,c in prof]);return grid(nm,mat,P,C,H,b,thick,closed=True,back=back),P
    def band(b,mat,rx,ry,z,r,c,flat=.4,dy=0):return tube(b,'hatband',mat,[O+ring_(a,rx,ry,z,dy) for a in np.linspace(0,2*pi,32,endpoint=False)],r,c,H,True,8,flat=1)
    def feather(b,o,mat,c,l=.30,lean=.10,wd=.045):
        P=[o+V(.02+lean*u,.30*u*l/.3,l*math.sin(u*2.0)*.8) for u in np.linspace(0,1,10)];blade(b,'feather',mat,P,wd,c,H,V(1,-.2,.2),.22,1.6);tube(b,'quill','cloth',P[:8],.004,SHIRT,H,n=5)
    RX,RY=.138,.160
    def straw_(b):
        w=lambda a,v:V(0,0,(1-v)*(.018*math.sin(a*2+.6)+.010*math.sin(a*5)))
        lathe(b,'brim','wood',[(.34-.020*i,.35-.020*i,-.028+.0055*i,0,straw*(1.12 if i%2 else .82)) for i in range(11)],48,w)
        lathe(b,'crown_','wood',[(RX+.006,RY+.004,.02,0,straw*.8)]+[(RX*(1-.10*u-.28*u**5),RY*(1-.10*u-.28*u**5),.02+.135*u,0,straw*(1.1 if i%2 else .84)) for i,u in enumerate(np.linspace(.05,1,10))]+[(.05,.06,.166,0,straw),(.002,.002,.166,0,straw)],40)
        band(b,B_,RX+.004,RY+.004,.034,.017,DYE);k=O+V(RX+.012,0,.036);blob(b,'knot',B_,k,(.024,.03,.024),DYE,H,10,7)
        for i in range(3):blade(b,'ear_','wood',[k+V(.01+.03*u*(i-.5),-.02+.12*u*(i-1)*.6,.15*u) for u in np.linspace(0,1,6)],.018,straw*(1.2-.1*i),H,V(1,0,0),.6,1.4)
    def lamp_(b):
        L=hexc('#7a5030')
        lathe(b,'brim','leather',[(RX+.055,RY+.060,-.012,0,L*.7),(RX+.030,RY+.034,.000,0,L),(RX+.012,RY+.012,.022,0,L*1.1)],36)
        lathe(b,'dome_','leather',[(RX+.012-.0*u if u==0 else (RX+.012)*math.cos(u*1.5),(RY+.012)*math.cos(u*1.5),.02+.155*math.sin(u*1.5),0,L*(1.0+.35*u)) for u in np.linspace(0,1,10)],36)
        for q in(-1,0,1):tube(b,'rib','metal',[O+V(q*.055*math.cos(t)*1.0+q*.03,-(RY+.016)*math.cos(t)*(1-.10*abs(q)),.022+(.158-.022*abs(q))*math.sin(t)) for t in np.linspace(.05,pi-.05,16)],.009,hexc('#b9773a'),H,n=6)
        band(b,B_,RX+.018,RY+.018,.026,.013,DYE);o=O+V(0,-RY-.030,.060)
        tube(b,'lampcase','gold',[o+V(0,.02,0),o+V(0,-.030,0)],.046,GOLD,H,n=14);q=blob(b,'flame','gem',o+V(0,-.036,0),(.036,.018,.036),hexc('#ffd976',1.3),H,14,9);q.glow=np.ones(len(q.p))
        tube(b,'lamprim','gold',[o+V(math.cos(a)*.044,-.034,math.sin(a)*.044) for a in np.linspace(0,2*pi,16,endpoint=False)],.010,GOLD*1.1,H,True)
    def fur_(b):
        F1=hexc('#e8dcc6');rng=np.random.default_rng(3)
        lathe(b,'dome_',A_,[((RX+.014)*math.cos(u*1.5),(RY+.014)*math.cos(u*1.5),.03+.170*math.sin(u*1.5),0,DYE*(.85+.25*u)) for u in np.linspace(0,1,10)],36)
        for r in range(2):
            for k in range(26):
                a=k*2*pi/26+r*.12;d=V(math.sin(a),-math.cos(a),0);o=O+ring_(a,RX+.010,RY+.010,.045-.030*r);blade(b,'tuft','fur',[o+d*(.050*math.sin(u*2.4))+V(.012*math.sin(k*3),0,.028-.075*u) for u in np.linspace(0,1,6)],.030,F1*(.72+.4*rng.random()),H,d,.6,1.4)
        for q in(-1,1):
            P=np.array([[O+V(q*(RX+.012+.012*math.sin(v*3)),.005+w*(.070-.022*v),.02-.17*v) for w in np.linspace(-1,1,7)] for v in np.linspace(0,1,8)]);grid('flap',A_,P,np.array([[DYE]*7]*8),H,b,.016)
            for k in range(9):u=k/8;a=pi*(u-.5);blade(b,'tuft','fur',[O+V(q*(RX+.022),.005+math.sin(a)*(.066-.018*math.cos(a)),-.03-.13*math.cos(a))+V(q*.018*t,math.sin(a)*.03*t,-.045*t*max(.2,math.cos(a))) for t in np.linspace(0,1,5)],.020,F1*(.75+.35*rng.random()),H,V(q,0,0),.6,1.4)
            tube(b,'cord',B_,[O+V(q*(RX+.006),-.02,-.15-.10*t) for t in np.linspace(0,1,4)],.008,DYE,H);blob(b,'pom',B_,O+V(q*(RX+.006),-.02,-.265),(.022,)*3,DYE,H,9,7)
        blob(b,'pom','fur',O+V(0,.01,.215),(.045,.045,.040),F1,H,12,9)
    def star_(b):
        P=[(.300,.315,-.006,0),(.225,.240,.012,0),(RX+.014,RY+.012,.026,0),(RX,RY,.06,.004),(.105,.120,.15,.018),(.072,.080,.24,.045),(.044,.048,.32,.095),(.020,.022,.37,.150),(.003,.003,.385,.185)]
        w=lambda a,v:V(0,0,(v<.2)*(.022*math.sin(a*2)+.010*math.sin(a*3+1)))
        lathe(b,'cone',A_,[(x,y,z,d,DYE*(1.05-.2*(i%2))) for i,(x,y,z,d) in enumerate(P)],40,w,.012);tube(b,'brimedge','gold',[O+ring_(a,.300,.315,-.006)+w(a,0) for a in np.linspace(0,2*pi,40,endpoint=False)],.008,GOLD,H,True)
        band(b,B_,RX+.012,RY+.010,.044,.018,DYE);o=O+V(0,-RY-.024,.052)
        for k in range(8):a=k*pi/4+pi/2;l=.062 if k%2==0 else .036;blade(b,'ray','gold',[o+V(math.cos(a)*l*t,-.004,math.sin(a)*l*t) for t in np.linspace(.1,1,5)],.013,GOLD*1.15,H,V(0,-1,0),.5,1.2)
        facet(b,o+V(0,-.008,0),V(0,-1,0),V(0,0,1),.013,hexc('#b9a0ff',1.4),H,False);PIECES[-1].glow=1
        for k,(a,z,r) in enumerate(((.7,.13,.118),(-.6,.17,.105),(2.3,.14,.118),(3.6,.17,.105),(-1.6,.12,.122))):facet(b,O+V(math.sin(a)*r,-math.cos(a)*r*1.12+.018,z),V(math.sin(a),-math.cos(a),.3),V(0,0,1),.012,GOLD*1.2,H,False)
        c=O+V(0,.185,.385);tube(b,'chain','gold',[c,c+V(0,.02,-.05)],.004,GOLD,H,n=5);facet(b,c+V(0,.022,-.068),V(0,-1,0),V(0,0,1),.022,hexc('#9fe0ff',1.4),H,False);PIECES[-1].glow=1
    def wrap_(b):
        for k in range(6):
            u=k/5;t=(-1)**k*.16;m=A_ if k%2==0 else B_;r=1+.10*math.sin(u*2.2+.3)-.42*u*u
            tube(b,'wrap',m,[O+V(math.sin(a)*RX*r*1.03,-math.cos(a)*RY*r*1.03,.022+.140*u+t*.13*math.sin(a+.4*k)) for a in np.linspace(0,2*pi,30,endpoint=False)],.036,DYE*(1.05-.03*k),H,True,9)
        blob(b,'top_',A_,O+V(0,0,.165),(.070,.080,.045),DYE,H,16,9);o=O+V(0,-RY*1.12,.075);facet(b,o+V(0,-.026,0),V(0,-1,.1),V(0,0,1),.026,hexc('#4fd6c0',1.3),H)
        feather(b,o+V(0,-.004,.02),B_,DYE,.26,.04,.040)
        P=np.array([[O+V(.055+.055*w+.02*v,RY*.98+.020+.045*math.sin(v*2.4),.02-.40*v+.010*math.cos(w*3)) for w in np.linspace(-1,1,7)] for v in np.linspace(0,1,10)]);grid('tail',A_,P,np.array([[DYE*(1-.2*v)]*7 for v in np.linspace(0,1,10)]),{'head':.8,'torso':.2},b,.012);tube(b,'tailhem',B_,P[-1],.012,DYE,{'head':.8,'torso':.2})
    def leaf_(b):
        rng=np.random.default_rng(5);G=[hexc('#5f9440'),hexc('#86b04a'),hexc('#3f7440')]
        tube(b,'vine','wood',[O+ring_(a,RX+.006,RY+.006,.035+.010*math.sin(a*5)) for a in np.linspace(0,2*pi,36,endpoint=False)],.015,wood*.9,H,True,7)
        for k in range(30):
            a=k*2*pi/30;d=V(math.sin(a),-math.cos(a),0);sd=V(math.cos(a),math.sin(a),0)*(1 if k%2 else -1);o=O+ring_(a,RX+.012,RY+.012,.034);l=.085+.045*rng.random();blade(b,'leaf','cloth',[o+d*(.045*u)+sd*(.05*u)+V(0,0,l*u-.03*u*u) for u in np.linspace(0,1,6)],.026,G[k%3]*(.9+.3*rng.random()),H,d,.25,1.3)
        for a in(-.75,.0,.7,2.4,3.7):
            o=O+ring_(a,RX+.030,RY+.032,.052);d=V(math.sin(a),-math.cos(a),0);u_=V(0,0,1);r_=np.cross(d,u_)
            for k in range(6):t=k*pi/3;e=r_*math.cos(t)+u_*math.sin(t);blade(b,'petal',B_,[o+e*(.040*v)+d*(.012*math.sin(v*2)) for v in np.linspace(.1,1,4)],.020,DYE*1.1,H,d,.4,1.1)
            blob(b,'pip','gold',o+d*.010,(.012,)*3,GOLD*1.2,H,8,6)
        for q in(-1,1):tube(b,'antler','wood',[O+V(q*(.085+.12*u),-.03+.03*u,.05+.20*u-.02*math.sin(u*6)) for u in np.linspace(0,1,8)],.016,wood*1.3,H,n=7,taper=lambda u:1-.7*u);tube(b,'antler','wood',[O+V(q*(.140+.02*u),-.02-.07*u,.135+.07*u) for u in np.linspace(0,1,5)],.010,wood*1.4,H,n=6,taper=lambda u:1-.7*u)
    def ash_(b):
        lathe(b,'kerch',A_,[((RX+.008)*math.cos(u*1.5),(RY+.008)*math.cos(u*1.5),.010+.155*math.sin(u*1.5),0,DYE*(.9+.2*u)) for u in np.linspace(0,1,10)],36,lambda a,v:V(0,0,.006*math.sin(a*7)*(1-v)))
        band(b,'leather',RX+.014,RY+.014,.040,.016,LEA)
        for q in(-1,1):
            o=O+V(q*.052,-RY+.004,.052);ax=V(q*.18,-1,.10);tube(b,'cup','gold',[o,o+nrm(ax)*.040],.046,GOLD,H,n=14);z=blob(b,'glass','gem',o+nrm(ax)*.040,(.034,.014,.034),hexc('#ff9a3c',1.2),H,14,8);z.glow=np.ones(len(z.p))*.6
        k=O+V(.03,RY+.012,.020);blob(b,'knot',A_,k,(.034,.028,.028),DYE,H,10,7)
        for q in(-.03,.04):blade(b,'tie',A_,[k+V(q*(1+u*1.5),.02+.05*u,-.20*u) for u in np.linspace(0,1,7)],.036,DYE*.95,H,V(0,1,0),.25,3)
    def veil_(b):
        A=np.linspace(.95,2*pi-.95,26);P=np.array([[O+V(math.sin(a)*(RX+.016+.05*v**1.5+.010*v*math.sin(a*9)),-math.cos(a)*(RY+.012+.05*v)+.015*v,.055-.42*v*max(.45,-math.cos(a)*.5+.62)) for a in A] for v in np.linspace(0,1,14)])
        grid('veil',A_,P,np.array([[DYE*(1.1-.2*v+.06*math.sin(a*9)*v) for a in A] for v in np.linspace(0,1,14)]),{'head':.85,'torso':.15},b,.010);tube(b,'veilhem',B_,np.concatenate([P[:,0],P[-1,1:-1],P[::-1][:,-1]]),.008,DYE,{'head':.85,'torso':.15},n=6)
        lathe(b,'capp',A_,[((RX+.014)*math.cos(u*1.5),(RY+.012)*math.cos(u*1.5),.035+.140*math.sin(u*1.5),0,DYE*(1+.1*u)) for u in np.linspace(0,1,9)],36)
        band(b,'gold',RX+.020,RY+.018,.044,.012,GOLD)
        for k in range(-3,4):
            a=k*.30;d=V(math.sin(a),-math.cos(a),0);o=O+ring_(a,RX+.022,RY+.020,.048);l=.115-.022*abs(k);blade(b,'ray','gold',[o+V(d[0]*.12*u*l/.1*.3,0,l*u) for u in np.linspace(0,1,5)],.014,GOLD*1.15,H,d,.5,1.2)
        facet(b,O+V(0,-RY-.032,.050),V(0,-1,0),V(0,0,1),.022,hexc('#7fe0ff',1.4),H);PIECES[-1].glow=1
    def kettle_(b):
        ST=hexc('#8b97a8')
        lathe(b,'brim','metal',[(.225,.250,-.030,0,ST*.9),(.190,.212,-.008,0,ST*1.1),(RX+.016,RY+.014,.022,0,ST)],36)
        lathe(b,'dome_','metal',[((RX+.016)*math.cos(u*1.5),(RY+.014)*math.cos(u*1.5),.02+.180*math.sin(u*1.5),0,ST*(1+.25*u)) for u in np.linspace(0,1,10)],36)
        tube(b,'brimedge','gold',[O+ring_(a,.225,.250,-.030) for a in np.linspace(0,2*pi,36,endpoint=False)],.009,GOLD,H,True)
        tube(b,'comb','gold',[O+V(0,-(RY+.020)*math.cos(t),.022+.186*math.sin(t)) for t in np.linspace(.05,pi-.05,18)],.013,GOLD,H,n=7);band(b,B_,RX+.022,RY+.020,.034,.014,DYE)
        o=O+V(0,.0,.205);tube(b,'socket','gold',[o,o+V(0,0,.045)],.020,GOLD,H,n=9)
        for k in range(12):a=k*2.4;l=.26+.05*(k%3);blade(b,'plume',B_,[o+V(math.sin(a)*.03*u+.0,.30*u**1.4,.045+l*(math.sin(u*2.3))*.62-.10*u*u) for u in np.linspace(0,1,9)],.030,DYE*(.85+.05*(k%5)),H,V(math.cos(a),-.2,.5),.5,1.6)
    def cap_(b):
        lathe(b,'capp',A_,[(RX+.008,RY+.008,.012,0,DYE*.85),(RX+.034,RY+.040,.060,-.004,DYE),(RX+.036,RY+.044,.095,-.010,DYE*1.1),(RX-.02,RY-.02,.140,-.006,DYE*1.1),(.002,.002,.155,0,DYE*1.12)],36);band(b,'leather',RX+.012,RY+.012,.020,.014,LEA)
        n=13;P=np.array([[O+V(math.sin(a)*(RX+.012+.02*v),-math.cos(a)*(RY+.014+.085*v)+.0,.014-.016*v-.022*v*abs(math.sin(a))) for a in np.linspace(-1.05,1.05,n)] for v in np.linspace(0,1,5)]);grid('peak','leather',P,np.array([[LEA*(1-.2*v)]*n for v in np.linspace(0,1,5)]),H,b,.012)
        o=O+V(RX+.018,-.02,.045);feather(b,o,B_,DYE,.30,.06,.040);facet(b,o+V(.006,0,0),V(1,0,0),V(0,0,1),.018,hexc('#e0483a',1.3),H)
    return dict(straw=straw_,lamp=lamp_,fur=fur_,star=star_,wrap=wrap_,leaf=leaf_,ash=ash_,veil=veil_,kettle=kettle_,cap=cap_)
O=V(0,0,0)
def brow(b):
    """Where a hat rests: over the eyes, in the middle of the skull."""
    sk=b.p[:13380][b.w[:13380,2]>.9];return V(0,(sk[:,1].min()+sk[:,1].max())/2+.012,B(mh.joint(b.v,'eye.L____head'))[2]+.060)
def send(name,keep,names={}):
    bpy.ops.object.select_all(action='DESELECT')
    for x in bpy.context.scene.objects:
        if x.name in keep:
            x.select_set(True)
            if x.name in names:n=names[x.name];x.name=n;x.data.name=n
    bpy.ops.export_scene.gltf(filepath=f'/tmp/work/out/{name}.glb',export_format='GLB',use_selection=True,export_animations=False,export_yup=True,export_tangents=False,export_influence_nb=4,export_def_bones=False)
def bakehats(tris):
    global O
    bpy.ops.wm.read_factory_settings(use_empty=True);PIECES.clear();b=Body(W,1.0,heroic);O=brow(b);H=hats();names=list(H)
    for i,n in enumerate(names):          # side by side while painting, so no hat shades another
        m=len(PIECES);H[n](b)
        for q in PIECES[m:]:q.p=q.p+V(i*2.0-9,0,0);q.hat=i
    finish();o=bake(b,'folk-hats',1024,tris,heft=0);x=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',x);x=x.reshape(-1,3);who=np.round((x[:,0]+9)/2).astype(int);x[:,0]-=who*2.0-9;me=o.data;a=me.attributes.new('hat','INT','POINT');a.data.foreach_set('value',who.astype('i4'))
    me.vertices.foreach_set('co',x.ravel());me.update()
    for i in range(1,len(names)):
        f=np.array([who[p.vertices[0]]==i for p in o.data.polygons]);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_mode(type='FACE');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT');o.data.polygons.foreach_set('select',f);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='SELECTED');bpy.ops.object.mode_set(mode='OBJECT')
        z=[z for z in bpy.context.selected_objects if z!=o][0];z.name=z.data.name='hat_'+names[i];who=who_of(o)
    o.name=o.data.name='hat_'+names[0];print('brow',O,'head',b.j['head']);send('folk-hats',['hat_'+n for n in names]+['Rig'])
def who_of(o):
    a=o.data.attributes.get('hat');v=np.empty(len(a.data),'i4');a.data.foreach_get('value',v);return v
def finish():
    settle()
    if 'DYEB' in os.environ:
        for q in PIECES:
            if q.mat==B_ and not q.mirror:q.col=q.col/DYE*hexc(os.environ['DYEB'])
CUTS=dict(work=folkwork,coat=folkcoat,gown=folkgown,guard=folkguard)
if __name__=='__main__':
    import os;os.makedirs('/tmp/work/out',exist_ok=True)
    k=sys.argv[1]
    if k=='bakehats':bakehats(int(sys.argv[2]));sys.exit()
    if k=='hats':
        import heads
        from PIL import Image
        for n in sys.argv[2].split(','):
            bpy.ops.wm.read_factory_settings(use_empty=True);PIECES.clear();b=heads.head(int(sys.argv[3]) if len(sys.argv)>3 else 0);O=brow(b);print('brow',O)
            for q in PIECES:
                if q.crown:m=(q.p[:,2]>O[2]+.01)&(np.abs(q.p[:,0])<.17);q.p[m]=O+(q.p[m]-O)*.3
            hats()[n](b);finish();show(PIECES)
            for t,y in(('a',28),('b',215)):look.studio(f'/tmp/work/hat_{n}_{t}.png',O,2.0,y,8,(400,440),samples=6)
        sys.exit()
    bpy.ops.wm.read_factory_settings(use_empty=True);b=Body(W,1.0,heroic);hz=b.j['head'][2]
    hands=k!='guard';skin(b,lambda p,d:d=='head' or p[2]>hz-.055 or (hide(p,d) if k in('work','gown') else d[:4]!='hand'))
    CUTS[k](b);finish()
    she='-w' if W.get('macrodetails/caucasian-female-young') else ''
    if len(sys.argv)<3:
        bulk(b,SOFT);show(PIECES);tag='draft'+she
    else:
        for q in PIECES:q.crown=getattr(q,'part','')=='Apron'
        o=bake(b,'folk-'+k+she,768,int(sys.argv[2]),heft=SOFT);n=[x for x in bpy.context.scene.objects if x.name=='Crown']
        send('folk-'+k+she,['Body','Rig','Crown'],{'Crown':'Apron'});tag='low'+she
    for n,y in(('a',28),('b',205)):look.studio(f'/tmp/work/folk_{k}_{tag}_{n}.png',(0,0,.95),4.6,y,6,(560,800),samples=8)
