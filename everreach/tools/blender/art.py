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
sunlion()
