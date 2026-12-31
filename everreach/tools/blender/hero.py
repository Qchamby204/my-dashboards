import sys;sys.path.insert(0,'/tmp/work')
from kit import *
import look
M='macrodetails/'
W={M+'caucasian-male-young':1,M+'universal-male-young-maxmuscle-averageweight':1,M+'proportions/male-young-maxmuscle-averageweight-idealproportions':.7,M+'height/male-young-maxmuscle-averageweight-maxheight':.2,
 'torso/torso-vshape-incr':.7,'torso/torso-muscle-dorsi-incr':.7,'torso/torso-muscle-pectoral-incr':.6,'neck/neck-scale-horiz-incr':.8,'neck/neck-scale-depth-incr':.5,
 'chin/chin-width-incr':.6,'chin/chin-prominent-incr':.6,'chin/chin-bones-incr':.9,'chin/chin-height-incr':.25,'head/head-square':.5,'head/head-rectangular':.2,'eyebrows/eyebrows-trans-down':.35,'eyebrows/eyebrows-trans-forward':.5,'eyebrows/eyebrows-angle-up':.55,
 'nose/nose-scale-depth-incr':.25,'nose/nose-greek-incr':.4,'mouth/mouth-scale-horiz-incr':.3}
for k,x in {'armslegs/*-hand-scale-incr':.9,'armslegs/*-foot-scale-incr':.5,'armslegs/*-lowerarm-muscle-incr':1,'armslegs/*-lowerarm-scale-horiz-incr':.5,'armslegs/*-lowerarm-scale-depth-incr':.6,'armslegs/*-upperarm-shoulder-muscle-incr':1,'armslegs/*-upperarm-muscle-incr':.7,'armslegs/*-hand-fingers-diameter-incr':1,'cheek/*-cheek-bones-incr':.8,'eyes/*-eye-scale-incr':1.0,'eyes/*-eye-height2-incr':1.0}.items():W.update(mh.both(k,x))
import os
SHE=os.environ.get('SHE')=='1'
if SHE:
    # A grown woman with the same heroic build: strong, narrower across the shoulder, wider at the hip.
    Y=M+'universal-female-young-';W={M+'caucasian-female-young':1,Y+'maxmuscle-averageweight':.6,Y+'averagemuscle-averageweight':.4,M+'proportions/female-young-averagemuscle-averageweight-idealproportions':.9,
     'breast/female-young-averagemuscle-averageweight-averagecup-maxfirmness':1,M+'height/female-young-averagemuscle-averageweight-maxheight':.35,'torso/torso-vshape-incr':.35,'hip/hip-scale-horiz-incr':.45,'neck/neck-scale-horiz-incr':.2,
     'head/head-oval':.35,'head/head-scale-vert-incr':.35,'head/head-fat-decr':.55,'head/head-age-incr':.12,'chin/chin-width-decr':.6,'chin/chin-prominent-incr':.2,'chin/chin-bones-incr':.6,'chin/chin-height-incr':.25,'nose/nose-scale-horiz-decr':.45,'nose/nose-scale-vert-decr':.2,'eyebrows/eyebrows-trans-up':.25,'eyebrows/eyebrows-angle-up':.6,
     'mouth/mouth-lowerlip-volume-incr':.7,'mouth/mouth-upperlip-volume-incr':.7,'mouth/mouth-upperlip-height-incr':.4,'mouth/mouth-lowerlip-height-incr':.4,'mouth/mouth-cupidsbow-incr':.5}
    for k,x in {'armslegs/*-hand-scale-incr':.55,'armslegs/*-hand-fingers-diameter-incr':.6,'armslegs/*-foot-scale-incr':.3,'armslegs/*-upperarm-shoulder-muscle-incr':.5,'cheek/*-cheek-bones-incr':1,'cheek/*-cheek-inner-decr':.6,'cheek/*-cheek-volume-decr':.35,'eyes/*-eye-scale-incr':1.1,'eyes/*-eye-corner2-up':.5,'eyes/*-eye-height2-incr':.45}.items():W.update(mh.both(k,x))
def heroic(v):
    # broader shoulders, bigger head and hands than life
    v=v.copy();c=mh.joint(v,'head____head');n=mh.joint(v,'neck01____head')
    k=1+.12*sm(n[1]+.3,c[1]+.3,v[:,1])*(np.abs(v[:,0])<1.6);v=c+(v-c)*k[:,None]
    # hands a fifth larger, so they look able to hold what they carry
    for S in 'LR':
        w=mh.joint(v,f'wrist.{S}____head');e=mh.joint(v,f'lowerarm01.{S}____head');ax=nrm(w-e);d=(v-w)@ax;near=np.linalg.norm(v-w,axis=1)<2.6;g=1+.22*sm(-.25,.35,d)*near*(np.sign(v[:,0])==np.sign(w[0]));v=w+(v-w)*g[:,None]
    return v
BLUSH=None
SKIN=hexc('#e2a077');HAIR=hexc('#7a3f1c')
def skin(b,cover):
    """Skin that shows. cover(p, dominant bone) says what clothing hides."""
    ok=np.array([not cover(b.p[i],BONES[b.dom[i]]) for i in range(13380)])
    f=b.f[ok[b.f].any(1)];ids=np.unique(f);mp=-np.ones(len(b.p),int);mp[ids]=np.arange(len(ids))
    p=b.p[ids];c=np.tile(SKIN,(len(ids),1));J=lambda n:B(mh.joint(b.v,n))
    def tint(at,r,col,k):
        nonlocal c
        if BLUSH is not None:col=SKIN*BLUSH
        d=np.linalg.norm((p-at)/r,axis=1);a=(k*(1-sm(.3,1,d)))[:,None];c=c*(1-a)+np.asarray(col)*a
    eyeL,eyeR=J('eye.L____head'),J('eye.R____head')
    fy=p[:,1].min()
    face=p[(p[:,2]>eyeL[2]-.12)&(np.abs(p[:,0])<.02)];nose=face[face[:,1].argmin()] if len(face) else eyeL*V(0,1,1)+V(0,-.05,-.03);
    for e in(eyeL,eyeR):
        tint(e+V(0,-.02,0),V(.036,.05,.022),hexc('#8f4a3a'),.6);tint(V(e[0]*1.35,nose[1]+.03,nose[2]-.012),V(.034,.06,.03),hexc('#d4705a'),.20 if SHE else .45)
    tint(nose,V(.024,.03,.024),hexc('#d06a55'),.18 if SHE else .4)
    for e in(eyeL,eyeR):
        # a dark socket and lit cheekbone, so a face still reads from across a room
        if not SHE:tint(e+V(0,-.02,.008),V(.031,.05,.016),hexc('#4a2620'),.72)
        tint(V(e[0]*1.62,nose[1]+.05,nose[2]-.036),V(.020,.06,.026),SKIN*.62,.55);tint(V(e[0]*1.40,nose[1]+.035,nose[2]+.012),V(.022,.05,.012),np.clip(SKIN*1.22,0,1),.45)
    tint(nose+V(0,.004,.030),V(.007,.03,.030),np.clip(SKIN*1.22,0,1),.5)
    lips=nose+V(0,.018,-.047)
    if SHE:
        lips=(J('oris05____tail')+J('oris01____tail'))/2*V(0,1,1)+V(0,-.0085,0)
        for e in(eyeL,eyeR):s_=np.sign(e[0]);tint(e+V(s_*.004,-.02,.006),V(.030,.05,.017),hexc('#4a2230'),.85);tint(V(e[0]*1.45,nose[1]+.04,nose[2]+.004),V(.026,.06,.014),hexc('#c9604f'),.35)
    tint(lips,V(.040 if SHE else .031,.05 if SHE else .04,.0165 if SHE else .0105),hexc('#b5303c' if SHE else '#a9493f'),.95 if SHE else .85)
    if not SHE:tint(nose+V(0,.03,-.085),V(.075,.1,.05),hexc('#8d6a58'),.4)     # stubble
    q=Piece('skin','skin',p,[[mp[i] for i in g] for g in f],c,b.w[ids])
    return q,dict(eyeL=eyeL,eyeR=eyeR,nose=nose,lips=lips)
def eyes(b,F):
    p,a,_=mh.fit(b.v,'eyes_high-poly');p=B(p);f=a['faceVerts'].reshape(-1,4)
    c=np.tile(hexc('#e9e2d8'),(len(p),1));
    for e in(F['eyeL'],F['eyeR']):
        near=np.linalg.norm(p-e,axis=1)<.04;q=p[near];ctr=q.mean(0);r=np.linalg.norm(q-ctr,axis=1).max();d=nrm(p-ctr);s=np.sign(e[0])
        look_=nrm(V(-.02*s,-1,-.02));a_=np.arccos(np.clip(d@look_,-1,1));k=near
        c[k]*=(1-.45*sm(.05,.75,d[k][:,2]))[:,None]       # the lid shades the white
        R_=.74;c[k&(a_<R_)]=hexc('#2b7fb5');c[k&(a_<R_)&(d[:,2]<0)]=hexc('#6fd0ee');c[k&(a_<R_)&(a_>.60)]=hexc('#10243a');c[k&(a_<.33)]=hexc('#07080c')
        gl=np.arccos(np.clip(d@nrm(V(-.02*s+.20,-1,.24)),-1,1));c[k&(gl<.13)]=hexc('#ffffff',1.2)
        F['r']=r
    w=np.zeros((len(p),len(BONES)));w[:,2]=1;Piece('eyes','eye',p,f,c,w)
def lashes(b,F):
    bv=surface(b)
    for s in(-1,1):
        e=F['eyeL'] if s>0 else F['eyeR'];path=[]
        for u in np.linspace(0,1,9):
            x=e[0]+s*(-.017+.043*u);z=e[2]+.0015+.0105*math.sin(min(1,u*1.12)*2.75)+.007*max(0,u-.72)/.28;h=bv.ray_cast(Vector((x,-1,z)),Vector((0,1,0)),2);y=h[0][1] if h[0] else e[1]-.02;y=min(y,e[1]-math.sqrt(max(0,F.get('r',.016)**2-(x-e[0])**2-(z-e[2])**2))-.001);path.append(V(x,y-.002-.004*max(0,u-.7),z))
        tube(b,'lash','eye',path,.0032 if SHE else .0024,hexc('#160c14'),{'head':1},n=5,taper=lambda u:.45+.9*math.sin(math.pi*min(1,u*.75+.05)) if u<.98 else .1)
def surface(b,bones=('head',)):return b.bvh(bones)
def locks(b,F,style='swept',col=HAIR,seed=3):
    """Hair as big carved locks lying over the scalp, each a tapered, bent blade."""
    rng=np.random.default_rng(seed);bv=surface(b);H={'head':1};e=(F['eyeL']+F['eyeR'])/2
    skull=b.p[:13380][(b.w[:13380,2]>.9)&(b.p[:13380,2]>e[2]+.02)];top=skull[:,2].max();ctr=V(0,(skull[:,1].min()+skull[:,1].max())/2,e[2]+.02);R=(skull[:,1].max()-skull[:,1].min())/2
    def proj(d,h):
        d=nrm(d);r=bv.ray_cast(Vector(ctr+d*.4),Vector(-d),.4);q=np.array(r[0]) if r[0] else ctr+d*R;return q+d*h
    # cap below the locks
    P=[];F_=[];n=28;m=10
    for i in range(m+1):
        for k in range(n):
            a=2*math.pi*k/n;front=math.cos(a);low=1.42 if front>.35 else 1.42+.75*sm(.35,-.55,front)
            if abs(math.sin(a))>.8:low=min(low,1.75)
            q=low*i/m;P.append(proj(V(math.sin(q)*math.sin(a),-math.sin(q)*math.cos(a),math.cos(q)),.006*(1-.75*sm(.7,1,i/m))))
    F_=[(i*n+k,(i+1)*n+k,(i+1)*n+(k+1)%n,i*n+(k+1)%n) for i in range(m) for k in range(n)]
    cap=Piece('scalp','hair',P,F_,col*.5,None);cap.w=weigh(b,cap.p,H)
    def lock(a0,q0,flow,length,wide,rise,lift0=.012,curl=0,k=8):
        # march across the scalp from polar (a0,q0) in the flow direction
        d=V(math.sin(q0)*math.sin(a0),-math.sin(q0)*math.cos(a0),math.cos(q0));path=[];step=length/k;ups=[]
        for i in range(k+1):
            u=i/k;h=lift0+rise*math.sin(math.pi*min(1,u*1.15))**1.0+curl*u*u;q=proj(d,h);path.append(q);ups.append(nrm(d))
            t=flow(d,u);t=t-d*np.dot(t,d);d=nrm(d+nrm(t)*step/R)
        s=rng.uniform(.80,1.22);root=col*s*.55;tip=col*s*1.55;cs=np.array([root*(1-u)+tip*u for u in np.linspace(0,1,k+1)])
        tube(b,'lock','hair',path,wide,cs,H,n=6,taper=lambda u:(.3+1.0*math.sin(math.pi*min(1,.06+u*.7)))*(1-u**2.6)+.02,flat=.34,up=np.array(ups))
    if style=='swept':
        back=lambda d,u:V(d[0]*.35,1,.25-.9*u)
        for row,(q0,cnt,sp,L,wd,rs) in enumerate([(1.36,17,.98,.16,.0115,.020),(1.2,18,1.05,.21,.012,.034),(1.0,18,1.25,.21,.0125,.034),(.75,17,1.6,.20,.013,.026),(.42,14,2.4,.19,.014,.02),(.15,8,3.0,.17,.015,.016)]):
            if SHE and row==0:cnt,wd,L,q0=21,.0165,.20,1.31
            for i in range(cnt):
                a=(i/(cnt-1)*2-1)*sp+rng.uniform(-.06,.06);side=.35*(1 if row<3 else .3)
                fl=lambda d,u,g=rng.uniform(-.25,.25)+side:V(d[0]*.3+g,1,.45-1.2*u)
                lock(a,q0+rng.uniform(-.05,.05),fl,L*rng.uniform(.8,1.2),wd*rng.uniform(.75,1.3),rs*rng.uniform(.7,1.25)*(1.3-.7*abs(a)/sp),lift0=.002,curl=rng.uniform(0,.014))
        down=lambda d,u:V(d[0]*.25,.5+.2*u,-1)
        for s in(-1,1):
            for q0,a0,n_ in[(1.18,1.3,4),(1.05,1.12,3),(1.0,1.7,5),(.85,2.2,5)]:
                for i in range(n_):lock(s*(a0+i*.2),q0+rng.uniform(-.06,.06),down,rng.uniform(.1,.13),.018,.012,.008)
        for i in range(9):lock(math.pi+(i-4)*.24,.85+rng.uniform(-.1,.1),down,.17,.021,.016,.008)
    return lock,ctr,proj
def brows(b,F,col=HAIR):
    bv=surface(b)
    for s in(-1,1):
        e=F['eyeL'] if s>0 else F['eyeR'];path=[]
        for u in np.linspace(0,1,7):
            x=e[0]+s*(-.024+.056*u);z=e[2]+.0195+.012*math.sin(u*2.1)-.005*u-(.0015 if SHE else .0045)*(1-u)**2;h=bv.ray_cast(Vector((x,-1,z)),Vector((0,1,0)),2);path.append(np.array(h[0])+V(0,-.003,0))
        tube(b,'brow','hair',path,.0044 if SHE else .0070,col*.50,{'head':1},n=6,taper=lambda u:.55+1.0*math.sin(math.pi*min(1,u*.8+.18)) if u<.98 else .2,flat=.8)
