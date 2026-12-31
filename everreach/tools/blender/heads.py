# Nine ancestries: a face each, and a crown of hair, ears or horns that a closed helm can hide.
import hero
from hero import SHE
from winter import *
B2=mh.both
F_={'head/head-square':0,'head/head-rectangular':0}
RACES=[
 dict(name='human',skin='#e2a077',hair='#7a3f1c',eye=('#2b7fb5','#6fd0ee'),W={}),
 dict(name='highelf',skin='#f0c39c',hair='#e8c25e',eye=('#2f9a62','#8ff0b4'),W={'head/head-oval':.8,'head/head-square':0,'chin/chin-width-incr':0,'chin/chin-width-decr':.5,'chin/chin-bones-incr':.3,'chin/chin-height-incr':.5,'nose/nose-scale-horiz-decr':.4,'eyebrows/eyebrows-angle-up':1,'neck/neck-scale-horiz-incr':.3,**B2('eyes/*-eye-corner2-up',1),**B2('cheek/*-cheek-inner-decr',.6)}),
 dict(name='darkelf',skin='#7a68a8',hair='#e6e4f2',eye=('#c08cff','#f0dcff'),glow=1,W={'head/head-oval':.6,'head/head-square':0,'chin/chin-width-incr':0,'chin/chin-width-decr':.4,'chin/chin-height-incr':.4,'nose/nose-scale-horiz-decr':.3,'eyebrows/eyebrows-angle-up':1,'eyebrows/eyebrows-trans-down':.7,'neck/neck-scale-horiz-incr':.3,**B2('eyes/*-eye-corner2-up',1),**B2('cheek/*-cheek-inner-decr',1)}),
 dict(name='dwarf',skin='#df9068',hair='#b5491c',eye=('#4a6fa8','#9cc4f0'),W={'head/head-square':1,'head/head-scale-horiz-incr':.8,'chin/chin-width-incr':1,'nose/nose-scale-horiz-incr':1,'nose/nose-volume-incr':1,'nose/nose-scale-depth-incr':.5,'eyebrows/eyebrows-trans-down':.2,'eyebrows/eyebrows-trans-forward':.4,**B2('cheek/*-cheek-volume-incr',.8)}),
 dict(name='orc',skin='#6f9444',hair='#1e1a20',eye=('#c25a1c','#ffb04a'),W={'head/head-square':1,'chin/chin-width-incr':1,'chin/chin-prognathism-incr':1,'chin/chin-jaw-drop-incr':.2,'chin/chin-prominent-incr':1,'nose/nose-scale-horiz-incr':1,'nose/nose-flaring-incr':1,'nose/nose-compression-compress':1,'nose/nose-greek-incr':0,'eyebrows/eyebrows-trans-down':1,'eyebrows/eyebrows-trans-forward':1.2,'forehead/forehead-trans-backward':.7,'mouth/mouth-scale-horiz-incr':1,'mouth/mouth-lowerlip-volume-incr':1}),
 dict(name='undead',skin='#93a392',hair='#3d3a4c',eye=('#7dff9a','#e4ffe0'),glow=2,W={'head/head-age-incr':1,'head/head-fat-decr':1,'head/head-square':.2,'chin/chin-width-incr':.2,'nose/nose-volume-decr':1,'nose/nose-scale-horiz-decr':.5,'forehead/forehead-temple-decr':1,**B2('cheek/*-cheek-inner-decr',1),**B2('cheek/*-cheek-volume-decr',1),**B2('eyes/*-eye-push1-in',1),**B2('eyes/*-eye-bag-incr',1)}),
 dict(name='dragonkin',skin='#a8402e',hair='#e0b070',eye=('#ffb52e','#fff0a0'),glow=2,W={}),
 dict(name='fellborn',skin='#b4483e',hair='#1c1420',eye=('#ffd24a','#fff4b0'),glow=2,W={'head/head-triangular':.4,'chin/chin-prominent-incr':1,'chin/chin-bones-incr':1,'eyebrows/eyebrows-angle-up':1.2,'eyebrows/eyebrows-trans-down':.7,'nose/nose-hump-incr':.5,**B2('eyes/*-eye-corner2-up',.8),**B2('cheek/*-cheek-inner-decr',1)}),
 dict(name='auralin',skin='#8fb4e6',hair='#eaf4ff',eye=('#8ff0ff','#ffffff'),glow=2,W={'head/head-oval':1,'head/head-square':0,'chin/chin-width-incr':0,'chin/chin-width-decr':.6,'chin/chin-bones-incr':.2,'nose/nose-scale-horiz-decr':.6,'eyebrows/eyebrows-trans-up':.5,'eyebrows/eyebrows-trans-down':0,'neck/neck-scale-horiz-incr':.2,**B2('eyes/*-eye-corner2-up',1),**B2('cheek/*-cheek-inner-decr',.6)}),
]
Hd={'head':1}
def dragon():
    c=Clay((-.75,-1.25,-.75),(.75,.75,.75),92);G=hexc('#b8452f');dk=hexc('#5e1f22');by=hexc('#e6b27a')
    c.ell((0,.10,.12),(.40,.50,.36),G).ell((0,-.35,.02),(.29,.46,.22),G,.10).cap((0,-.10,.26),(0,-.95,.02),.13,.095,G*1.1,.08)
    c.cap((.10,-.88,-.02),(.10,-.98,-.02),.085,.07,G*1.15,.05).ell((0,-.95,-.08),(.17,.13,.08),G,.05)
    c.ell((.30,-.02,-.12),(.16,.28,.24),G,.10).cap((.10,-.42,.17),(.40,-.02,.38),.075,.12,G*1.25,.03,flat=((.4,-.4,.8),.55))
    c.cap((0,.05,-.36),(0,-.84,-.25),.17,.10,by,.08);c.ell((0,-.55,-.165),(.30,.62,.018),dk,.02,cut=True)
    c.ell((.235,-.33,.09),(.115,.11,.055),dk,.03,cut=True).ell((.095,-1.03,.03),(.030,.05,.022),dk,.015,cut=True)
    c.cap((0,.10,-.30),(0,.22,-.75),.24,.27,by*.9,.10)
    c.rough(lambda P:.012*np.maximum(0,np.cos(P[...,0]*38+np.floor(P[...,1]*12)%2*3.14)*np.cos(P[...,1]*38))*sm(-.7,-.2,P[...,1])*sm(-.35,0,P[...,2]))
    return c
def ear(b,F,col,L,up,w=.034,back=.55):
    sk=b.p[:13380][b.w[:13380,2]>.9];e=F['eyeL'];x=sk[(np.abs(sk[:,2]-e[2])<.03)][:,0].max();o=V(x-.018,F['eyeL'][1]+.105,e[2]-.004)
    for m,cl,wd,of in(('skin',col,w,0),('skin',hexc('#8a3f3a')*.8+col*.25 if col[0]>col[1]*1.3 and col[0]>col[2] else col*V(.45,.38,.5),w*.55,-.009)):
        P=[o+V(L*.62*u,L*back*u+.0,L*up*u**1.3)+V(0,of,0) for u in np.linspace(0,.9 if of else 1,8)];q=tube(b,'ear',m,P,wd,np.array([cl*(1.05-.2*u) for u in np.linspace(0,1,8)]),Hd,n=8,taper=lambda u:(.8+.6*math.sin(min(1,u*1.6+.1)*pi))*(1-u**2.2)+.02,flat=.30,up=V(.35,-1,0));q.crown=True
def fall(b,F,col,L,rows=3,spread=2.1,seed=1,wide=.019,flare=.35):
    """Long hair: blades hung from the scalp at the sides and back."""
    rng=np.random.default_rng(seed);sk=b.p[:13380][b.w[:13380,2]>.9];e=(F['eyeL']+F['eyeR'])/2;c=V(0,(sk[:,1].min()+sk[:,1].max())/2+.01,e[2]);R=V((sk[:,0].max()-sk[:,0].min())/2-.012,(sk[:,1].max()-sk[:,1].min())/2,1)
    for r in range(rows):
        n=13-r
        for k in range(n):
            u=(k+.5*(r%2)+.25)/n*2-1;a=pi+u*(spread-.18*r);d=V(math.sin(a),-math.cos(a),0);l=L*(.8+.35*rng.random())*(1-.12*r);z0=.10-.055*r
            P=[c+d*R*(1.0+.012*(3-r))*(1-.10*(t<.2)*(1-t*5))+V(0,0,z0-l*t)+d*(flare*.10*math.sin(t*2.4)-.02*t)+V(0,.02*t,0)+V(rng.random()*.006,0,0) for t in np.linspace(0,1,9)]
            blade(b,'lock','hair',P,wide*(.8+.4*rng.random()),col*(.75+.45*rng.random()),{'head':.85,'torso':.15},d,.42,1.8)
def horns(b,F,kind,col,tip):
    sk=b.p[:13380][b.w[:13380,2]>.9];top=sk[:,2].max();y=(sk[:,1].min()+sk[:,1].max())/2;i=len(PIECES)
    if kind=='ram':P=[V(.062+.075*math.sin(u*2.2)+.045*u,y-.055+.12*math.sin(u*3.6)*(1-.2*u)+.02,top-.028+.075*math.sin(u*2.9)-.115*u**2) for u in np.linspace(0,1.25,14)];r=.034
    elif kind=='sweep':P=[V(.070+.06*u+.02*math.sin(u*3),y+.02+.27*u,top-.055+.09*math.sin(u*2.6)+.10*u*u) for u in np.linspace(0,1,12)];r=.032
    elif kind=='small':P=[V(.115+.03*u,y+.0+.14*u,top-.13+.03*u) for u in np.linspace(0,1,6)];r=.018
    n=len(P);cs=np.array([np.asarray(col)*(1-u)+np.asarray(tip)*u for u in np.linspace(0,1,n)]);tube(b,'horn','leather',P,r,cs,Hd,n=9,taper=lambda u:1.12*(1-u**1.7)+.04+.05*(int(u*13)%2))
    if kind!='small':tube(b,'hornband','gold',[np.array(P[2])+V(math.cos(a)*r*1.1,math.sin(a)*r*.7,math.sin(a)*r*.8) for a in np.linspace(0,2*pi,12,endpoint=False)],.007,GOLD,Hd,True)
    mirror(i)
def tuft(b,F,col,braid=False,L=.20):
    """A real beard: a full jaw of locks, with braids if wanted."""
    beard(b,col)
    if not braid:return
    hd=b.bvh(['head']);z=F['nose'][2];rng=np.random.default_rng(3)
    for r in range(3):
        for k in range(-6,7):
            a=k*.235;d=V(math.sin(a),-math.cos(a),0);o=V(0,-.015,z-.055-.012*r+.045*abs(k/6)**1.5);h=hd.ray_cast(Vector(o+d*.4),Vector(-d))
            if h[0] is None:continue
            p=np.array(h[0]);l=L*(1-.5*abs(k)/6)*(1-.16*r)*(.85+.3*rng.random());blade(b,'beard','hair',[p+d*(.008+.034*math.sin(u*2.2)+.008*(2-r))+V(-d[0]*.03*u,-.01*u,-l*u) for u in np.linspace(0,1,8)],.024,col*(.75+.45*rng.random()),{'head':.9,'torso':.1},d,.5,1.7)
    for q in(-1,0,1):
        x=q*.055;P=[V(x*(1-.2*u),F['nose'][1]+.018-.028*math.sin(u*2.2),z-.10-.24*u) for u in np.linspace(0,1,10)]
        for s in(0,1):tube(b,'braid','hair',[p+V(.011*math.sin(i*1.5+s*pi),-.008*math.cos(i*1.5+s*pi),0) for i,p in enumerate(P)],.0165,col*(1.15-.25*s),{'head':.85,'torso':.15},n=7,taper=lambda u:1-.45*u)
        blob(b,'bead','gold',P[7]+V(0,-.004,0),(.023,.021,.017),GOLD,{'head':.85,'torso':.15},10,6)
def crowned(since):
    for q in PIECES[since:]:q.crown=True
def head(i):
    r=RACES[i];w=dict(W);w.update({k:x*(.45 if k[:4] in('chin','eyeb','nose','head','fore') and 'decr' not in k and 'oval' not in k and 'angle' not in k else 1) for k,x in r['W'].items()} if SHE else r['W']);hero.SKIN=hexc(r['skin']);hero.BLUSH=None if i in(0,1,3) else V(.62,.42,.55) if i!=4 else V(.62,.55,.45);col=hexc(r['hair']);b=Body(w,1.0,heroic);hz=b.j['head'][2];sk=hero.SKIN
    def cover(p,d):return not(d=='head' or d=='torso' and p[2]>hz-.075) or p[2]<hz-.10
    if i==6:
        q,F=skin(b,lambda p,d:cover(p,d) or p[2]>hz+.05);sk6=b.p[:13380][b.w[:13380,2]>.9];top=sk6[:,2].max();c=V(0,(sk6[:,1].min()+sk6[:,1].max())/2+.005,top-.105)
        d=place(b,'dragon','leather',dragon(),c,V(0,-1,-.12),V(0,-.12,1),.265,Hd,keep=2.6,sq=(.92,1,.95))
        for s in(-1,1):
            z=blob(b,'eyes','gem',d.at((s*.245,-.335,.085)),(.019,.017,.0125),hexc(r['eye'][0],1.3),Hd,12,8);z.glow=.8;blob(b,'slit','eye',d.at((s*.270,-.385,.085)),(.0035,.0045,.0105),hexc('#120808'),Hd,6,6)
            for k,(y,z_,l) in enumerate(((-.90,-.14,.09),(-.78,-.15,.06),(-.64,-.15,.06))):fang(b,d,(s*(.12+.035*k),y,z_+.02),(s*.01,0,-l),.022,Hd)
        n0=len(PIECES);horns(b,F,'sweep',hexc('#5a3a2c'),hexc('#f0dcb0'));horns(b,F,'small',hexc('#5a3a2c'),hexc('#f0dcb0'))
        for k in range(8):u=k/7;blade(b,'spine','leather',[d.at((0,.02+.60*u,.44-.62*u*u))+V(0,.05*t+.02*t*u,.085*t*(1-u*.4)) for t in np.linspace(0,1,5)],.026,hexc('#d8863c')*(1.1-.05*k),Hd,V(1,0,0),.3,1.6)
        for s in(-1,1):
            for k in range(3):blade(b,'fin','leather',[d.at((s*.40,.05,-.10-.13*k))+V(s*.09*t,.13*t,(.05-.05*k)*t) for t in np.linspace(0,1,5)],.028,hexc('#d8863c'),Hd,V(s*.5,-1,0),.25,1.5)
        crowned(n0);settle();return b
    q,F=skin(b,cover)
    if i in(5,8,2,7):       # painted marks: hollow eyes, war paint, veins of light
        p=q.p
        for e in(F['eyeL'],F['eyeR']):
            k=(1-sm(.35,1,np.linalg.norm((p-e-V(0,-.02,-.004))/V(.042,.05,.034),axis=1)))[:,None]*(.8 if i==5 else .55);q.col=q.col*(1-k)+hexc({5:'#2a2036',8:'#d8f4ff',2:'#2c1c4e',7:'#3a0f16'}[i])*k
    hero.eyes(b,F);ey=PIECES[-1];a,z=hexc('#2b7fb5'),hexc('#6fd0ee');A,Z=np.abs(ey.col-a).sum(1)<1e-3,np.abs(ey.col-z).sum(1)<1e-3;ey.col[A]=hexc(r['eye'][0],1.3);ey.col[Z]=hexc(r['eye'][1],1.2)
    g=r.get('glow',0)
    if g:ey.glow=(A|Z).astype(float)*.8
    if g==2:pu=ey.col.sum(1)<.05;wh=~(A|Z|pu);ey.col[wh]=hexc(r['eye'][0],.55);ey.col[pu]=hexc(r['eye'][1],1.2);ey.glow=np.ones(len(ey.p))*.85
    if SHE:hero.lashes(b,F)
    brows(b,F,col if i not in(8,) else hexc('#b8d8f4'))
    if i==0 and not SHE:tuft(b,F,col)
    if i==3 and not SHE:tuft(b,F,col,True)
    if i==7 and not SHE:beard(b,col)
    if i==4:
        for s in(-1,1):
            o=V(s*(.024 if SHE else .030),F['lips'][1]+(.020 if SHE else .004),F['lips'][2]-(.002 if SHE else .010));tube(b,'tusk','gem',[o+V(s*.012*u,-.026*math.sin(u*2.4),(.036 if SHE else .058)*u) for u in np.linspace(0,1,7)],.0105,np.array([hexc('#b89a6a')*(1-u)+hexc('#fff4d8')*u for u in np.linspace(0,1,7)]),Hd,n=7,taper=lambda u:1.1-u*.95)
        tube(b,'ring','gold',[F['nose']+V(math.cos(a)*.016,.004,-.016+math.sin(a)*.014) for a in np.linspace(0,2*pi,12,endpoint=False)],.0035,GOLD,Hd,True)
    n0=len(PIECES)
    if i in(0,):
        locks(b,F,col=col)
        if SHE:fall(b,F,col,.40,3,2.0,3,.021)
    if i in(1,2):
        locks(b,F,col=col,seed=4);fall(b,F,col,.40 if i==1 else .46,3,2.05)
        j=len(PIECES);ear(b,F,sk,.21 if i==1 else .24,.35 if i==1 else .55);mirror(j)
        band=[V(math.sin(a)*.088,-math.cos(a)*.112+.012,F['eyeL'][2]+.066+.014*math.cos(a)) for a in np.linspace(0,2*pi,28,endpoint=False)]
        P=[]
        for p in band:
            d=nrm(p*V(1,1,0));h=b.bvh(['head']).ray_cast(Vector(p+d*.3),Vector(-d));P.append((np.array(h[0]) if h[0] is not None else p)+d*.026)
        tube(b,'circlet','gold' if i==1 else 'metal',P,.0085,GOLD if i==1 else hexc('#cfd6ee'),Hd,True,6);facet(b,P[0]+V(0,-.004,.004),V(0,-1,0),V(0,0,1),.015,hexc('#7dffb0' if i==1 else '#c890ff',1.3),Hd,False)
    if i==3:
        locks(b,F,col=col,seed=6);fall(b,F,col,.36 if SHE else .22,3 if SHE else 2,1.95,2,.022);j=len(PIECES);ear(b,F,sk,.06,.1,.026,.3);mirror(j)
    if i==4:
        # shaven sides, a high topknot bound in bone, notched ears
        sk_=b.p[:13380][b.w[:13380,2]>.9];top=V(0,(sk_[:,1].min()+sk_[:,1].max())/2+.03,sk_[:,2].max());rng=np.random.default_rng(1)
        for r_ in range(2):tube(b,'bind','gold',[top+V(math.cos(a)*.034,math.sin(a)*.034,.012+.022*r_) for a in np.linspace(0,2*pi,14,endpoint=False)],.012,GOLD,Hd,True)
        for k in range(15):a=k*2.4;rr=.022*math.sqrt(k/15);l=.22+.12*rng.random();blade(b,'lock','hair',[top+V(math.cos(a)*rr*(1+2.5*t),math.sin(a)*rr+.26*t**1.3,.02+.20*math.sin(t*2.5)-.20*t*t) for t in np.linspace(0,1,9)],.020,hexc('#2a2230')*(1+1.3*rng.random()),Hd,V(math.cos(a)*.3,-.3,1),.5,1.7)
        for k in range(9):u=k/8;y=top[1]-.10+.11*u;h=b.bvh(['head']).ray_cast(Vector((0,y,top[2]+.3)),Vector((0,0,-1)));p=np.array(h[0]);blade(b,'lock','hair',[p+V(0,.05*t,.045*t) for t in np.linspace(-.1,1,5)],.018,hexc('#2a2230')*1.4,Hd,V(1,0,0),.6,1.6)
        j=len(PIECES);ear(b,F,sk,.13,.12,.036);mirror(j)
    if i==5:
        rng=np.random.default_rng(7);fall(b,F,col,.34,2,1.75,7,.013,.15);locks(b,F,col=col*.9,seed=9)
    if i==7:
        locks(b,F,col=col*1.6,seed=5)
        if SHE:fall(b,F,col*1.6,.42,3,2.0,5,.020)
        horns(b,F,'ram',hexc('#33222a'),hexc('#d8b080'));j=len(PIECES);ear(b,F,sk,.15,.3,.030);mirror(j)
    if i==8:
        fall(b,F,col,.38,3,2.0,8,.017,.6);locks(b,F,col=col,seed=8);sk_=b.p[:13380][b.w[:13380,2]>.9];tp=sk_[:,2].max();cy=(sk_[:,1].min()+sk_[:,1].max())/2
        for k in range(9):a=(k-4)*.42;d=V(math.sin(a),0,math.cos(a));s=spike(b,'crest',V(0,cy+.06,tp-.10)+d*.10,V(0,cy+.10,tp-.10)+d*(.28 if k%2==0 else .22),.020,hexc('#9fe8ff'),Hd,6,glow=.6)
        facet(b,V(0,F['nose'][1]+.034,F['eyeL'][2]+.052),V(0,-1,.2),V(0,0,1),.013,hexc('#8ff0ff',1.5),Hd,False);PIECES[-1].glow=1;PIECES[-1].crown=False
        j=len(PIECES);ear(b,F,sk,.19,.45);mirror(j)
    crowned(n0)
    if i==8:PIECES[-3 if False else n0].crown=True
    settle();return b
