# The same set cut for another trade: python make.py sunlion_robe, cinder_leather, winterglass_plate ...
from heavens import *
import sdf,cinder as cin,winter as win,gear,leather as lea
def boots():
    """Sets hang claws on a piece called foot; other cuts call it a boot."""
    if any(q.name=='foot' for q in PIECES):return
    c=[q for q in PIECES if not q.mirror and q.w[:,BONES.index('ankleL')].mean()>.5 and len(q.p)>60];c=c or [q for q in PIECES if q.name=='boot' and not q.mirror]
    max(c,key=lambda q:len(q.p)).name='foot'
def dark(b,c):
    q=PIECES[0];h=q.w[:,[BONES.index('handL'),BONES.index('handR')]].sum(1)>.4;q.col[h]=c
def robed(b,col,inner,trim,art,edge,tab,trimm):
    s,hip,sh=robe(b,col,inner,trim,art=art,edge=edge,trimm=trimm);f=lambda z,a,o=.03:s.c(z)+s.dir(a)*(blurr(s,z,a)+o);dark(b,inner*1.3)
    B_={'hips':.6,'torso':.4};strap(b,s,'belt','leather',hip+.055,.060,off=.050,col=inner*1.6,nu=48,hull=5,w=B_)
    for z in(.026,.086):tube(b,'beltrim',trimm,[f(hip+z,a,.058) for a in np.linspace(-pi,pi,40,endpoint=False)],.007,trim,B_,True)
    tabard(b,s,hip,f,col,tab,trim,trimm)
def leathered(b,**pal):
    pal={k:hexc(v) for k,v in pal.items()};lea.GILT=pal['GILT'];n=len(PIECES);scout(b,pal=pal,shoulders=False,scales=False,knives=True,cloak=False,head=False)
def cut(fn,name,base,g):
    """Build a set with another trade's clothes underneath."""
    old=g[name]
    def swap(b,*a,**k):
        r=base(b);boots();return r
    g[name]=swap
    def build(b):
        fn(b)
        for i,q in enumerate(PIECES):
            if q.name=='greave' and base.__name__!='plated':pass
    return build
def _r5(b):robed(b,hexc('#a82f3a'),hexc('#54202a'),SUNGOLD,'sunrobe',hexc('#e08a3a'),'suntabred','gold')
def _l5(b):leathered(b,HIDE='#96502f',HIDED='#43241c',WRAP='#b5313a',WRAPD='#6d1c2c',GILT='#eda53c',PALE='#d9c7a4')
def _r7(b):robed(b,hexc('#3a2834'),hexc('#1f151c'),hexc('#a8593a'),'cinderrobe',hexc('#c2451e'),'cindertab','metal')
def _l7(b):leathered(b,HIDE='#4c4250',HIDED='#292029',WRAP='#8a2e22',WRAPD='#4c1a18',GILT='#b8623c',PALE='#8d8492')
def frame(b):s=torso(b);return s,b.j['legL'][2],b.j['armL'][2]
def _p3(b):
    plate(b,STEEL=hexc('#6f8cc8'),RED=NAVY,CL=hexc('#31406e'),DARK=hexc('#222c52'),shoulders=False,cape=False)
    PIECES[:]=[q for q in PIECES if q.name.rstrip('~') not in('chevron','chevron2','rivet','sun','sunc','filigree','tab','tabrim','tabard')]
    for q in PIECES:
        if q.name=='gem':q.glow=1;q.col=q.col*0+hexc('#7fe0ff',1.3)
    return frame(b)
def _l3(b):leathered(b,HIDE='#6a82b4',HIDED='#2c3a68',WRAP='#4568b4',WRAPD='#26366e',GILT='#c9d6ec',PALE='#bfe4ff');return frame(b)
sunlion_robe=lambda b:(cut(sdf.sunlion,'plate',_r5,sdf.sunlion.__globals__)(b),settle())
sunlion_leather=lambda b:(cut(sdf.sunlion,'plate',_l5,sdf.sunlion.__globals__)(b),settle())
cinder_robe=lambda b:cut(cin.cinder,'plate',_r7,cin.cinder.__globals__)(b)
cinder_leather=lambda b:cut(cin.cinder,'plate',_l7,cin.cinder.__globals__)(b)
winterglass_plate=lambda b:cut(win.winterglass,'robe',_p3,win.winterglass.__globals__)(b)
winterglass_leather=lambda b:cut(win.winterglass,'robe',_l3,win.winterglass.__globals__)(b)
