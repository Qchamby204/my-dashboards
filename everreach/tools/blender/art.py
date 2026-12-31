# Flat painted pictures for cloth: colour, with the glow in alpha.
import math,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
D='/tmp/work/art/';os.makedirs(D,exist_ok=True)
def sunlion(W=900,H=1500):
    K=2;w,h=W*K,H*K;yy=np.linspace(0,1,h)[:,None];xx=np.abs(np.linspace(-1,1,w))[None]
    a=np.array([150,28,40.]);b=np.array([64,12,34.]);t=np.clip(yy*.9+.25*xx**2,0,1)[...,None];im=Image.fromarray((a*(1-t)+b*t).astype('u1'));d=ImageDraw.Draw(im);gl=Image.new('L',(w,h));e=ImageDraw.Draw(gl)
    cx,cy=w/2,h*.555;R=w*.235;G=(226,150,48);HI=(255,214,110);DK=(120,58,30);RED=(112,18,34)
    def poly(p,c,g=0,out=None):
        p=[(cx+x*R,cy+y*R) for x,y in p];d.polygon(p,fill=c)
        if out:d.line(p+[p[0]],fill=out,width=int(R*.03),joint='curve')
        if g:e.polygon(p,fill=g)
    def sym(p,c,g=0,out=None):poly(p,c,g,out);poly([(-x,y) for x,y in p],c,g,out)
    def flame(ang,r0,r1,wd,bend,c,g=0,out=None):
        L=[];Q=[]
        for u in np.linspace(0,1,14):
            r=r0+(r1-r0)*u;q=ang+bend*math.sin(u*math.pi*1.1)*.5+bend*u*.5;k=wd*(1-u)**.8*(1+.5*math.sin(u*math.pi))
            for s,A in((1,L),(-1,Q)):A.append((math.sin(q)*r+math.cos(q)*k*s,-math.cos(q)*r+math.sin(q)*k*s))
        poly(L+Q[::-1],c,g,out)
    n=16
    for i in range(n):flame(2*math.pi*(i+.5)/n,.9,1.52,.16,.16*(1 if i<n/2 else -1),(196,70,34),120,DK)
    for i in range(n):flame(2*math.pi*i/n,.7,1.85 if i%2==0 else 1.6,.20,.14*(1 if i<n/2 else -1),G,40,DK)
    for i in range(n):flame(2*math.pi*i/n,.8,1.55 if i%2==0 else 1.35,.07,.14*(1 if i<n/2 else -1),HI,150)
    for i in range(22):flame(2*math.pi*(i+.5)/22,.45,1.12,.17,.10*(1 if i<11 else -1),(178,92,34),0,DK)
    # face: broad brow, long nose, open jaw
    sym([(0,-.62),(.30,-.60),(.52,-.44),(.56,-.18),(.46,.10),(.40,.38),(.30,.62),(.12,.80),(0,.84)],G,0,DK)
    sym([(.34,-.58),(.56,-.80),(.68,-.56),(.55,-.40)],G,0,DK);sym([(.42,-.58),(.56,-.69),(.60,-.55),(.53,-.48)],RED)
    sym([(0,-.60),(.10,-.58),(.13,-.20),(.17,.14),(0,.18)],HI)
    sym([(.15,-.26),(.30,-.34),(.52,-.30),(.50,-.38),(.28,-.46),(.13,-.38)],DK)
    sym([(.17,-.20),(.30,-.27),(.44,-.22),(.32,-.13)],RED);sym([(.21,-.195),(.30,-.245),(.39,-.21),(.31,-.155)],(255,236,150),255)
    sym([(0,.12),(.19,.12),(.17,.22),(0,.30)],DK)
    sym([(0,.31),(.10,.26),(.30,.30),(.36,.42),(.22,.44),(0,.40)],HI,0,DK)
    sym([(0,.42),(.22,.45),(.28,.44),(.24,.64),(.10,.74),(0,.75)],RED,0,DK)
    sym([(.13,.43),(.23,.43),(.17,.62)],(250,238,210));sym([(.10,.74),(.18,.70),(.12,.55)],(250,238,210))
    for y in(.0,.10,.20):sym([(.24,.06+y),(.46,-.04+y),(.44,-.005+y),(.24,.09+y)],DK)
    # fire climbing from the hem, stars above
    for i in range(13):
        x=(i+.5)/13*w;hh=h*(.13+.07*math.sin(i*2.4)+.05*(i%2));ww=w*.052
        for k,(c,g,f) in enumerate((((190,62,32),70,1),((232,140,44),130,.72),((255,222,120),255,.42))):
            L=[];Q=[]
            for u in np.linspace(0,1,16):
                s=ww*(1-.12*k)*f**.4*(1-u)**.8*(1+.35*math.sin(u*3));m=x+w*.02*math.sin(u*4+i)*u*2;yv=h*.962-hh*f*u;L.append((m-s,yv));Q.append((m+s,yv))
            p=L+Q[::-1];d.polygon(p,fill=c);e.polygon(p,fill=g)
    for q in(-1,1):
        for y,r in((.13,.034),(.205,.022),(.80-.03,.020)):
            X,Y=cx+q*w*.27,h*y;p=[(X+math.cos(k*math.pi/4-math.pi/2)*r*w*(1 if k%2==0 else .36),Y+math.sin(k*math.pi/4-math.pi/2)*r*w*(1 if k%2==0 else .36)) for k in range(8)];d.polygon(p,fill=HI);e.polygon(p,fill=170)
    # border: gold band with lozenges, thin inner line
    B=int(w*.055);d.rectangle([0,0,w-1,h-1],outline=G,width=B);d.rectangle([B,B,w-B,h-B],outline=DK,width=int(B*.18));d.rectangle([int(B*1.6)]*2+[w-int(B*1.6),h-int(B*1.6)],outline=(206,132,46),width=int(B*.2))
    for i in range(24):
        for X in(B/2,w-B/2):
            Y=(i+.5)/24*h;p=[(X,Y-B*.7),(X+B*.3,Y),(X,Y+B*.7),(X-B*.3,Y)];d.polygon(p,fill=(150,30,36))
    im=im.resize((W,H),Image.LANCZOS);gl=gl.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.5));im.putalpha(gl);im.save(D+'sunlion.png');Image.composite(im.convert('RGB'),im.convert('RGB'),gl).save(D+'sunlion_view.png')
if __name__=="__main__":sunlion()
# ---- stained glass ----
class Pane:
    def __init__(s,W,H,bg,K=2):s.K=K;s.W,s.H=W,H;s.w,s.h=W*K,H*K;s.im=Image.new('RGB',(s.w,s.h),bg);s.d=ImageDraw.Draw(s.im);s.g=Image.new('L',(s.w,s.h));s.e=ImageDraw.Draw(s.g)
    def poly(s,p,c,g=0,lead=None,lw=.006):
        p=[(x*s.w,y*s.h) for x,y in p];s.d.polygon(p,fill=tuple(int(v) for v in c));s.e.polygon(p,fill=int(g))
        if lead:
            L=max(1,int(lw*s.w));s.d.line(p+p[:2],fill=lead,width=L,joint='curve');s.e.line(p+p[:2],fill=0,width=L,joint='curve')
    def save(s,name,blur=1.2):
        im=s.im.resize((s.W,s.H),Image.LANCZOS);gl=s.g.resize((s.W,s.H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur));im.save(D+name+'_view.png');im.putalpha(gl);im.save(D+name+'.png')
GL=[(58,120,220),(110,205,255),(190,240,255),(120,110,225),(40,84,180),(235,250,255)]
LEAD=(22,28,58)
def rose_on(P,cx,cy,r,asp,n=12,f=1.0):
    """A wheel window: centre star, petals, roundels, outer lights."""
    pt=lambda R,a:(cx+math.sin(a)*R*r,cy-math.cos(a)*R*r*asp);T=2*math.pi
    P.poly([pt(1.0,k*T/64) for k in range(64)],(196,212,236));P.poly([pt(.93,k*T/64) for k in range(64)],LEAD)
    for k in range(n):
        a=(k+.5)*T/n;h=T/n/2*.86
        P.poly([pt(.60,a-h*.9)]+[pt(.60+.29*math.sin(u*math.pi)**.6,a-h+2*h*u) for u in np.linspace(0.02,.98,12)]+[pt(.60,a+h*.9)],GL[0] if k%2 else GL[3],165*f,LEAD)
        P.poly([pt(.66,a-h*.45),pt(.80,a),pt(.66,a+h*.45)],GL[2],230*f)
    for k in range(n):
        a=k*T/n;h=T/n/2*.88
        P.poly([pt(.20,a)]+[pt(.42+.14*math.sin(u*math.pi),a-h+2*h*u) for u in np.linspace(0,1,10)],GL[1] if k%2 else GL[4],190*f,LEAD);P.poly([pt(.27,a),pt(.44,a-h*.45),pt(.52,a),pt(.44,a+h*.45)],GL[5] if k%2 else GL[1],230*f)
    P.poly([pt(.24,k*T/40) for k in range(40)],LEAD);P.poly([pt(.21 if k%2==0 else .10,k*T/16) for k in range(16)],(250,253,255),255*f)
def lancet_on(P,x0,x1,y0,y1,seed=0,f=1.0,nd=4):
    """A pointed window filled with leaded diamonds and a star."""
    w=x1-x0;cx=(x0+x1)/2;asp=P.w/P.h
    def outline(k):
        W=w*k;pts=[];spring=y0+w*asp*.95
        for u in np.linspace(0,1,10):pts.append((cx-W/2+W/2*u**1.0*(1),spring-(spring-y0)*(math.sin(u*math.pi/2)**.8)*k))
        return [(cx-W/2,y1-(1-k)*w*asp*.5)]+pts+[(2*cx-x,y) for x,y in pts[::-1]]+[(cx+W/2,y1-(1-k)*w*asp*.5)]
    P.poly(outline(1.0),(205,220,240));P.poly(outline(.86),LEAD);o=outline(.76)
    from PIL import ImageDraw as I
    M=Image.new('L',(P.w,P.h));I.Draw(M).polygon([(x*P.w,y*P.h) for x,y in o],fill=255)
    L=Image.new('RGB',(P.w,P.h),LEAD);l=I.Draw(L);G=Image.new('L',(P.w,P.h));g=I.Draw(G);n=nd;dx=w/n;dy=dx*asp*1.35;rng=np.random.default_rng(seed);j=0;y=y0-dy
    while y<y1+dy:
        for i in range(-1,n+2):
            X=x0+i*dx+(j%2)*dx/2;t=(y-y0)/(y1-y0);c=GL[int(rng.choice([1,2,5] if t<.35 else [0,1,3] if t<.7 else [4,0,3]))]
            p=[(X,y-dy*.46),(X+dx*.44,y),(X,y+dy*.46),(X-dx*.44,y)];q=[(a*P.w,b*P.h) for a,b in p];l.polygon(q,fill=c);g.polygon(q,fill=int(f*(235-90*max(0,min(1,t)))))
        y+=dy/2;j+=1
    P.im.paste(L,(0,0),M);P.g.paste(G,(0,0),M)
    sy=y0+w*asp*.95;R=w*.27;P.poly([(cx+math.sin(k*math.pi/4)*R*(1 if k%2==0 else .36),sy-math.cos(k*math.pi/4)*R*asp*(1.35 if k%2==0 else .36)) for k in range(8)],(255,255,255),255*f,LEAD,.004)
def winter():
    P=Pane(700,700,LEAD);rose_on(P,.5,.5,.5,1);P.save('rose')
    P=Pane(256,768,LEAD);lancet_on(P,.02,.98,.01,.99,2);P.save('lancet')
    P=Pane(900,1500,(24,36,74));d=P.d
    for i in range(P.h):t=i/P.h;d.line([(0,i),(P.w,i)],fill=(int(26+30*t),int(40+58*t),int(84+80*t)))
    rose_on(P,.5,.40,.27,.6)
    for x0,x1,y0,s in((.13,.34,.52,3),(.385,.615,.57,5),(.66,.87,.52,7)):lancet_on(P,x0,x1,y0,.90 if s!=5 else .93,s)
    rng=np.random.default_rng(5)
    def fern(x,y,a,l,dep):   # frost creeping from the edges
        x1=x+math.cos(a)*l;y1=y+math.sin(a)*l*.6;w=max(2,int(P.w*.0035*dep));q=[(x*P.w,y*P.h),(x1*P.w,y1*P.h)];d.line(q,fill=(214,236,255),width=w);P.e.line(q,fill=90,width=w)
        if dep>1:
            for u in np.linspace(.2,.95,6):
                for s in(-1,1):fern(x+(x1-x)*u,y+(y1-y)*u,a+s*1.0,l*.36*(1.1-u*.6),dep-1)
    for i in range(12):fern((i+.5)/12+rng.uniform(-.02,.02),1.0,-math.pi/2+rng.uniform(-.35,.35),rng.uniform(.12,.24),3)
    for q in(0,1):
        for i in range(7):fern(q,.06+i*.13,(0 if q==0 else math.pi)+rng.uniform(-.5,.5),rng.uniform(.07,.13),3)
    B=int(P.w*.022);d.rectangle([0,0,P.w-1,P.h-1],outline=(222,234,248),width=B);P.save('winter')
    P=Pane(1500,750,(24,36,74));d=P.d
    for i in range(P.h):t=(i/P.h)**1.5;d.line([(0,i),(P.w,i)],fill=(int(32+46*t),int(48+72*t),int(98+84*t)))
    for i in range(7):
        x=(i+.5)/7;lancet_on(P,x-.048,x+.048,.36 if i%2 else .48,.88,20+i,.9,3)
        q=(x+.5/7)*P.w;d.line([(q,.35*P.h),(q,.9*P.h)],fill=(196,214,240),width=int(P.w*.006));P.poly([(x+.5/7+math.sin(k*math.pi/4)*.020*(1 if k%2==0 else .35),.33-math.cos(k*math.pi/4)*.040*(1.5 if k%2==0 else .35)) for k in range(8)],(235,247,255),200)
    d.rectangle([0,.90*P.h,P.w,.915*P.h],fill=(205,222,244))
    for i in range(30):fern((i+.5)/30,1.0,-math.pi/2+rng.uniform(-.3,.3),rng.uniform(.04,.085),3)
    P.save('winterrobe')
    P=Pane(300,900,(30,46,92));lancet_on(P,.16,.84,.05,.62,9);rose_on(P,.5,.78,.34,1/3);d=P.d;d.rectangle([0,0,P.w-1,P.h-1],outline=(222,234,248),width=int(P.w*.05));P.save('wintertab')
if __name__=="__main__":winter()
def cloths():
    def star(P,x,y,r,c,g,k=8,inner=.36):
        asp=P.w/P.h;P.poly([(x+math.sin(i*math.pi/(k/2)*.5*1)*0+math.sin(i*2*math.pi/k)*r*(1 if i%2==0 else inner),y-math.cos(i*2*math.pi/k)*r*asp*(1 if i%2==0 else inner)) for i in range(k)],c,g)
    def grad(P,a,b):
        for i in range(P.h):t=i/P.h;P.d.line([(0,i),(P.w,i)],fill=tuple(int(a[k]*(1-t)+b[k]*t) for k in range(3)))
    def ringp(P,x,y,r,wd,c,g=0,n=64):
        asp=P.w/P.h
        for k in range(n):
            a,b=2*math.pi*k/n,2*math.pi*(k+1)/n;P.poly([(x+math.sin(u)*q,y-math.cos(u)*q*asp) for u,q in((a,r),(b,r),(b,r-wd),(a,r-wd))],c,g)
    G=(232,168,76)
    P=Pane(300,900,(44,48,120));grad(P,(66,66,150),(38,34,92));ringp(P,.5,.20,.30,.03,G);star(P,.5,.20,.26,(150,235,255),240,16,.45);star(P,.5,.20,.12,(255,255,255),255)
    for i,y in enumerate((.42,.55,.68)):ringp(P,.5,y,.20-.03*i,.03,G);star(P,.5,y,.12-.02*i,(170,150,255),200)
    for q in(.18,.82):
        for i in range(8):star(P,q,.1+i*.1,.05,G,60,4 if 0 else 8)
    P.d.rectangle([0,0,P.w-1,P.h-1],outline=G,width=int(P.w*.05));P.save('magetab')
    P=Pane(900,1500,(40,44,116));grad(P,(58,60,148),(30,24,78));rng=np.random.default_rng(3)
    for i in range(70):star(P,rng.uniform(.06,.94),rng.uniform(.04,.95),rng.uniform(.004,.014),(230,230,255),200)
    ringp(P,.5,.46,.36,.016,G);ringp(P,.5,.46,.31,.007,G);ringp(P,.5,.46,.20,.010,G)
    for k in range(12):a=2*math.pi*k/12;star(P,.5+math.sin(a)*.335,.46-math.cos(a)*.335*.6,.028,(150,235,255),230)
    star(P,.5,.46,.30,(116,96,220),110,16,.5);star(P,.5,.46,.19,(150,235,255),230,8,.34);star(P,.5,.46,.09,(255,255,255),255)
    for k in range(7):  # phases of the moon down the hem
        x=.14+k*.12;r=.036;ringp(P,x,.86,r+.012,.007,G);P.poly([(x+math.sin(t)*r,.86-math.cos(t)*r*.6) for t in np.linspace(0,2*math.pi,30)],(236,232,255),190);o=(k-3)*.018
        if k!=3:P.poly([(x+o+math.sin(t)*r*.95,.86-math.cos(t)*r*.57) for t in np.linspace(0,2*math.pi,30)],(38,32,92),0)
    P.d.rectangle([0,0,P.w-1,P.h-1],outline=G,width=int(P.w*.04));P.save('magecape')
    P=Pane(900,1500,(50,72,46));grad(P,(70,96,58),(34,48,36))
    def leaf(x,y,a,l,w,c,g):
        L=[];R=[]
        for u in np.linspace(0,1,12):k=w*math.sin(math.pi*u**.8);cx,cy=x+math.cos(a)*l*u,y+math.sin(a)*l*u*.6;L.append((cx-math.sin(a)*k,cy+math.cos(a)*k*.6));R.append((cx+math.sin(a)*k,cy-math.cos(a)*k*.6))
        P.poly(L+R[::-1],c,g)
    for i in range(9):
        for k in range(8):leaf((k+.5*(i%2))/7.5,.60+i*.05,1.57,.13,.045,(54+i*5,82+(k*13+i*7)%26,44),0)
    # a stag's head in pale thread
    T=(222,206,150);P.poly([(.5,.62),(.44,.52),(.42,.43),(.46,.39),(.54,.39),(.58,.43),(.56,.52)],T,40);P.poly([(.5,.60),(.47,.54),(.48,.47),(.52,.47),(.53,.54)],(240,230,186),60)
    for s in(-1,1):
        leaf(.5+s*.07,.42,-.3 if s>0 else math.pi+.3,.12,.022,T,40);P.poly([(.5+s*.045,.455),(.5+s*.022,.475),(.5+s*.03,.485)],(150,255,110),255)
        pts=[(.5+s*x,y) for x,y in((.03,.395),(.09,.33),(.17,.29),(.23,.21),(.24,.12))];w=.012
        for (a,b),(c,d) in zip(pts,pts[1:]):P.poly([(a-w,b),(a+w,b),(c+w*.8,d),(c-w*.8,d)],T,40)
        for (x,y),(x1,y1) in(((.09,.33),(.08,.22)),((.17,.29),(.16,.17)),((.20,.25),(.31,.20)),((.235,.17),(.32,.11))):P.poly([(.5+s*x-w,y),(.5+s*x+w,y),(.5+s*x1,y1)],T,40)
    P.save('scoutcape')
if __name__=="__main__":cloths()
def cinder():
    """A burnt banner: cracked black hide, a dragon curled round a coal, embers and a burning hem."""
    P=Pane(900,1500,(34,24,30));rng=np.random.default_rng(11);d=P.d
    for i in range(P.h):t=i/P.h;d.line([(0,i),(P.w,i)],fill=(int(48+66*t**3),int(24+14*t**3),int(32-8*t)))
    def crack(x,y,a,l,w,n):
        for _ in range(n):
            x1=x+math.cos(a)*l;y1=y+math.sin(a)*l*.6;q=[(x*P.w,y*P.h),(x1*P.w,y1*P.h)];d.line(q,fill=(255,120,30),width=int(P.w*w));P.e.line(q,fill=200,width=int(P.w*w));d.line(q,fill=(255,214,120),width=max(1,int(P.w*w*.4)))
            if rng.random()<.45 and w>.003:crack(x1,y1,a+rng.uniform(.6,1.2)*rng.choice([-1,1]),l*.8,w*.6,n//2)
            x,y=x1,y1;a+=rng.uniform(-.55,.55)
    for i in range(9):crack(rng.uniform(.05,.95),1.0,-1.57+rng.uniform(-.5,.5),.045,.008,8)
    BK=(20,14,20);RIM=(214,74,34);G=(255,176,70)
    # dragon, front on, wings raised
    def sym(p,c,g=0,lead=None,lw=.006):P.poly(p,c,g,lead,lw);P.poly([(1-x,y) for x,y in p],c,g,lead,lw)
    wing=[(.5,.42),(.44,.33),(.36,.21),(.30,.11),(.22,.20),(.12,.26),(.05,.37),(.13,.37),(.12,.47),(.21,.44),(.22,.54),(.31,.49),(.36,.57),(.42,.50)]
    sym(wing,(150,40,28),70,G,.007)
    for a,b in(((.44,.34),(.30,.12)),((.42,.38),(.06,.37)),((.43,.42),(.13,.465)),((.44,.45),(.23,.535))):sym([(a[0],a[1]-.008),(a[0],a[1]+.010),(b[0],b[1])],BK,0,RIM,.003)
    sym([(.5,.30),(.455,.34),(.43,.44),(.44,.56),(.47,.66),(.5,.72)],BK,0,RIM,.005)
    for k in range(6):y=.40+k*.045;w=.045-.004*k;sym([(.5,y),(.5-w,y+.006),(.5-w*.8,y+.034),(.5,y+.036)],(190,74,34) if k%2 else (226,106,44),90,BK,.003)
    sym([(.5,.205),(.465,.215),(.445,.25),(.46,.30),(.48,.345),(.5,.352)],(60,26,28),0,G,.004)
    sym([(.462,.225),(.425,.185),(.405,.125),(.445,.165),(.48,.21)],(232,196,140),0,BK,.003);sym([(.462,.262),(.485,.275),(.478,.284),(.462,.276)],(255,240,150),255)
    sym([(.49,.318),(.482,.318),(.486,.335)],(255,150,60),255)
    P.poly([(.5+math.sin(k*math.pi/12)*.055,.80-math.cos(k*math.pi/12)*.033) for k in range(24)],(255,110,24),230,BK,.006);P.poly([(.5+math.sin(k*math.pi/12)*.032,.80-math.cos(k*math.pi/12)*.019) for k in range(24)],(255,224,130),255)
    t_=[(.5+.20*math.sin(u*3.6+3.1)*(.4+u*.6),.68+.17*u) for u in np.linspace(0,1,26)]
    for i,((x,y),(x1,y1)) in enumerate(zip(t_,t_[1:])):w=.026*(1-i/27);P.poly([(x-w,y),(x+w,y),(x1+w*.9,y1),(x1-w*.9,y1)],BK);P.poly([(x-w*.4,y),(x+w*.4,y),(x1+w*.3,y1),(x1-w*.3,y1)],RIM,90)
    for i in range(16):
        x=(i+.5)/16;hh=.07+.06*rng.random()+.03*(i%2);w=.045
        for f,c,g in((1,(200,50,20),150),(.7,(255,120,30),210),(.4,(255,226,140),255)):P.poly([(x-w*f**.5,1.0),(x-w*.7*f,1-hh*f*.5),(x+.012*math.sin(i*2),1-hh*f),(x+w*.7*f,1-hh*f*.45),(x+w*f**.5,1.0)],c,g)
    for i in range(60):x,y=rng.uniform(.04,.96),1-rng.random()**2*.8;r=rng.uniform(.002,.006);P.poly([(x,y-r),(x+r,y),(x,y+r),(x-r,y)],(255,170,70),240)
    B=int(P.w*.02);d.rectangle([0,0,P.w-1,P.h-1],outline=(92,40,34),width=B);P.save('cinder')
def cloud(w,h,seed,octs=6,sx=3,sy=3):
    r=np.random.default_rng(seed);o=np.zeros((h,w));a=1
    for k in range(octs):
        g=Image.fromarray((r.random((int(sy*2**k)+1,int(sx*2**k)+1))*255).astype('u1')).resize((w,h),Image.BICUBIC);o+=a*np.asarray(g)/255.;a*=.55
    o-=o.min();return o/o.max()
def sky(P,seed=1,lo=(22,16,58),band=True,hem=True):
    """Paint a night sky into a pane: nebula, a river of stars, dawn at the hem."""
    w,h=P.w//4,P.h//4;y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h;a,b_=cloud(w,h,seed),cloud(w,h,seed+7);C=np.array(lo)[None,None]*(1+.35*y[...,None])
    def add(m,c):
        nonlocal C;C=C+(np.array(c)-C)*np.clip(m,0,1)[...,None]
    d=np.abs((x-.5)*.8+(y-.5)*.62)*(1 if band else 0)+(0 if band else 1);r=np.exp(-(d/.17)**2);add(r*(.25+.9*a**1.5),(112,70,190));add(np.exp(-(d/.08)**2)*(a**2)*1.1,(255,123,229));add(np.exp(-(d/.05)**2)*(b_**2.4)*1.3,(214,226,255))
    add((b_>.62)*(b_-.62)*2.2,(50,110,190))
    if hem:add(np.clip((y-.66)/.34,0,1)**1.7*(.6+.6*a),(255,112,200));add(np.clip((y-.86)/.14,0,1)**1.5*(.5+.5*b_),(120,214,255))
    P.im.paste(Image.fromarray(np.clip(C,0,255).astype('u1')).resize((P.w,P.h),Image.BICUBIC));g=np.clip(r*a**2*150+(np.clip((y-.72)/.28,0,1)**1.5*150 if hem else 0),0,255);P.g.paste(Image.fromarray(g.astype('u1')).resize((P.w,P.h),Image.BICUBIC))
def star(P,x,y,r,c=(236,240,255),asp=1.,n=4,thin=.16):
    q=[(x+math.sin(k*pi_/n)*r*(1 if k%2==0 else thin),y-math.cos(k*pi_/n)*r*asp*(1 if k%2==0 else thin)) for k in range(2*n)];P.poly(q,c,255)
pi_=math.pi
def sprinkle(P,n,seed,asp,big=.012):
    r=np.random.default_rng(seed)
    for k in range(n):star(P,r.random(),r.random(),.003+big*r.random()**5,((236,240,255),(199,184,255),(150,220,255),(255,190,240))[k%4],asp)
def disc(P,x,y,r,asp,c,g=0,lead=None,lw=.005):P.poly([(x+math.sin(k*pi_/24)*r,y-math.cos(k*pi_/24)*r*asp) for k in range(48)],c,g,lead,lw)
def moon(P,x,y,r,asp,ph,c=(236,232,255),dk=(44,34,92)):
    disc(P,x,y,r,asp,dk,0,(199,184,255),.006);e=lambda s,k:[(x+s*math.sin(t)*r*k,y-math.cos(t)*r*asp) for t in np.linspace(0,pi_,20)]
    if abs(ph)>=1:disc(P,x,y,r*.96,asp,c,235)
    elif ph:s=1 if ph>0 else -1;P.poly(e(s,.96)+e(s,.96*(1-2*abs(ph)))[::-1],c,235)
def astral():
    P=Pane(900,1500,(22,16,58));A=.6;sky(P,3);sprinkle(P,190,1,A);G=(240,214,150)
    for r in(.36,.27,.18):
        L=[(.5+math.sin(k*pi_/40)*r,.36-math.cos(k*pi_/40)*r*A) for k in range(81)];P.d.line([(a*P.w,b*P.h) for a,b in L],fill=G,width=int(P.w*.0055));P.e.line([(a*P.w,b*P.h) for a,b in L],fill=70,width=int(P.w*.0055))
    for r,t,s,c in((.36,.7,.034,(255,150,220)),(.36,3.6,.026,(120,214,255)),(.27,5.0,.030,(255,214,130)),(.27,2.4,.020,(160,240,210)),(.18,1.3,.020,(199,184,255))):x,y=.5+math.sin(t)*r,.36-math.cos(t)*r*A;disc(P,x,y,s,A,c,190,(30,20,66),.004);disc(P,x-s*.3,y-s*.3*A,s*.45,A,(255,250,255),240)
    star(P,.5,.36,.17,(255,246,214),A,8,.34);disc(P,.5,.36,.062,A,(255,236,170),255,(255,255,255),.004)
    S=[(.20,.66),(.30,.72),(.42,.69),(.52,.75),(.64,.71),(.76,.77),(.70,.84),(.52,.75)];P.d.line([(a*P.w,b*P.h) for a,b in S],fill=(214,226,255),width=int(P.w*.005));P.e.line([(a*P.w,b*P.h) for a,b in S],fill=170,width=int(P.w*.005))
    for x,y in S:star(P,x,y,.030,(255,255,255),A)
    P.save('astral')
    P=Pane(1400,900,(22,16,58));sky(P,9,band=False);sprinkle(P,240,2,1.55,.010);P.save('astralrobe')
    P=Pane(300,1100,(26,20,66));sky(P,5,band=False,hem=False);A=.27;sprinkle(P,30,4,A,.03)
    for k,ph in enumerate((.25,.5,1,-.5,-.25)):moon(P,.5,.10+.165*k+(.012*(k-2)),.19 if ph!=1 else .28,A,ph)
    star(P,.5,.90,.30,(255,236,170),A,4,.2);P.save('astraltab')
    P=Pane(500,500,(16,10,44));w=125;y,x=np.mgrid[0:w,0:w]/w-.5;r=np.hypot(x,y)*2;t=np.arctan2(y,x);v=np.clip(np.cos(2*t+9*r**.6)*.5+.5,0,1)**2*np.exp(-(r/.62)**2);C=np.array([16,10,44])+v[...,None]*np.array([200,110,220])+np.exp(-(r/.20)**2)[...,None]*np.array([255,240,190])
    P.im.paste(Image.fromarray(np.clip(C,0,255).astype('u1')).resize((P.w,P.h),Image.BICUBIC));P.g.paste(Image.fromarray(np.clip(v*230+np.exp(-(r/.2)**2)*255,0,255).astype('u1')).resize((P.w,P.h),Image.BICUBIC));sprinkle(P,40,6,1);P.save('galaxy')
    P=Pane(400,500,(10,7,30));sprinkle(P,46,8,.8,.012)
    for s in(-1,1):star(P,.5+s*.17,.44,.16,(190,236,255),.62,4,.30);disc(P,.5+s*.17,.44,.055,.8,(255,255,255),255)
    P.save('void')
def dawn():
    """Ribbons of first light, a sun tabard and a white hem."""
    P=Pane(256,1500,(250,240,214));d=P.d
    for i in range(P.h):
        t=i/P.h;c=np.array([252,244,222])*(1-t)+np.array([255,196,84])*t if t<.72 else np.array([254,210,122])*(1-(t-.72)/.28)+np.array([255,132,62])*(t-.72)/.28;d.line([(0,i),(P.w,i)],fill=tuple(int(v) for v in c));P.e.line([(0,i),(P.w,i)],fill=int(20+170*t**2))
    for s in(.13,.87):d.line([(s*P.w,0),(s*P.w,P.h)],fill=(206,140,44),width=int(P.w*.035))
    for k in range(9):disc(P,.5,.09+.10*k,.16-.008*k,.17,(224,158,50),60);star(P,.5,.09+.10*k,.30-.012*k,(255,250,224),.17,4,.24)
    P.save('dawn')
    P=Pane(300,1100,(246,240,228));A=.27
    for k in range(16):a=k*pi_/8;P.poly([(.5+math.sin(a-.09)*.17,.24-math.cos(a-.09)*.17*A),(.5+math.sin(a)*(.42 if k%2 else .33),.24-math.cos(a)*(.42 if k%2 else .33)*A),(.5+math.sin(a+.09)*.17,.24-math.cos(a+.09)*.17*A)],(232,168,56),110)
    disc(P,.5,.24,.17,A,(255,226,130),255,(196,128,36),.012)
    for k in range(5):y=.46+.095*k;[P.poly([(.5,y),(.5+s*.30,y-.045),(.5+s*.36,y-.030),(.5,y+.030)],(232,168,56) if k%2==0 else (120,180,236),70) for s in(-1,1)]
    P.save('suntab')
def flames(P,n,h0,seed,cols=((200,50,20),(255,120,30),(255,226,140)),gl=(150,210,255)):
    r=np.random.default_rng(seed)
    for i in range(n):
        x=(i+.5)/n;h=h0*(.65+.6*r.random());w=.75/n
        for f,c,g in zip((1,.7,.4),cols,gl):P.poly([(x-w*f**.5,1),(x-w*.7*f,1-h*f*.5),(x+.2/n*math.sin(i*2),1-h*f),(x+w*.7*f,1-h*f*.45),(x+w*f**.5,1)],c,g)
def fade(P,a,z,p=1.5):
    for i in range(P.h):t=(i/P.h)**p;P.d.line([(0,i),(P.w,i)],fill=tuple(int(u*(1-t)+v*t) for u,v in zip(a,z)))
def cuts():
    P=Pane(1400,900,(150,40,50));fade(P,(150,38,48),(96,18,34));A=1.55;G=(246,184,78)
    for k in range(7):     # suns rising from the hem, rays climbing the folds
        x=(k+.5)/7
        for j in range(13):a=-1.35+j*.225;l=.42 if j%2==0 else .28;P.poly([(x+math.sin(a-.035)*.045,1-math.cos(a-.035)*.045*A),(x+math.sin(a)*l*.36,1-math.cos(a)*l*A*.62),(x+math.sin(a+.035)*.045,1-math.cos(a+.035)*.045*A)],G if j%2==0 else (226,132,48),70)
        disc(P,x,1,.050,A,(255,220,120),230,(190,110,30),.003)
    P.save('sunrobe')
    P=Pane(300,1100,(160,40,48));fade(P,(168,44,52),(110,22,36));A=.27
    for y,r in((.17,.30),(.45,.24),(.68,.19)):
        for k in range(16):a=k*pi_/8;P.poly([(.5+math.sin(a-.12)*r*.5,y-math.cos(a-.12)*r*.5*A),(.5+math.sin(a)*r*(1.35 if k%2 else 1.05),y-math.cos(a)*r*(1.35 if k%2 else 1.05)*A),(.5+math.sin(a+.12)*r*.5,y-math.cos(a+.12)*r*.5*A)],G,80)
        disc(P,.5,y,r*.55,A,(255,214,110),220,(180,100,30),.01)
    P.save('suntabred')
    P=Pane(1400,900,(44,28,38));fade(P,(40,26,36),(84,28,28));r=np.random.default_rng(3)
    def vein(x,y,a,l,w,n):
        for _ in range(n):
            x1=x+math.cos(a)*l;y1=y+math.sin(a)*l*1.4;q=[(x*P.w,y*P.h),(x1*P.w,y1*P.h)];P.d.line(q,fill=(255,120,30),width=max(1,int(P.w*w)));P.e.line(q,fill=210,width=max(1,int(P.w*w)))
            if r.random()<.35 and w>.0012:vein(x1,y1,a+r.uniform(.5,1.1)*r.choice([-1,1]),l*.8,w*.6,n//2)
            x,y=x1,y1;a+=r.uniform(-.5,.5)
    for i in range(16):vein((i+.5)/16,1.0,-1.57+r.uniform(-.3,.3),.026,.0034,10)
    flames(P,34,.16,4)
    for i in range(90):x,y=r.random(),1-r.random()**1.7*.9;q=r.uniform(.001,.003);P.poly([(x,y-q*1.5),(x+q,y),(x,y+q*1.5),(x-q,y)],(255,170,70),240)
    P.save('cinderrobe')
    P=Pane(300,1100,(44,28,38));fade(P,(46,28,38),(110,34,28));A=.27
    for k in range(9):y=.07+.085*k;w=.36-.018*k;P.poly([(.5,y+.075),(.5-w,y),(.5-w*.9,y-.018),(.5,y+.028),(.5+w*.9,y-.018),(.5+w,y)],(70,46,58),0,(20,12,18),.012);P.poly([(.5,y+.060),(.5-w*.55,y+.016),(.5,y+.044),(.5+w*.55,y+.016)],(255,120,36),200)
    flames(P,5,.16,9);P.save('cindertab')
if __name__=="__main__":cuts()
