# Painted cloth and engraving for the recruits. Colour in RGB, glow in alpha (none here).
import math,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
D='/tmp/work/art/';K=2
def field(W,H,a,b,seed,streak=.10):
    """Cloth laid in with long brush strokes, darker toward the hem."""
    w,h=W*K,H*K;r=np.random.default_rng(seed);yy=np.linspace(0,1,h)[:,None];n=np.asarray(Image.fromarray((r.random((H//60+2,W//10+2))*255).astype('u1')).resize((w,h),3),float)/255;m=np.asarray(Image.fromarray((r.random((9,7))*255).astype('u1')).resize((w,h),3),float)/255
    c=np.array(a,float)*(1-yy[...,None])+np.array(b,float)*yy[...,None];return Image.fromarray(np.clip(c*(1-streak+2*streak*n)[...,None]*(.84+.32*m)[...,None],0,255).astype('u1'))
class Pen:
    def __init__(s,im):s.im=im;s.d=ImageDraw.Draw(im);s.w,s.h=im.size
    def poly(s,p,c,out=None,wd=.006):
        s.d.polygon(p,fill=c)
        if out:s.d.line(p+p[:2],fill=out,width=max(2,int(s.w*wd)),joint='curve')
    def raised(s,p,c,hi,dk,o=.008):
        """A shape that stands proud: dark below, light above."""
        k=s.w*o;s.poly([(x+k*.6,y+k*1.3) for x,y in p],dk);s.poly([(x-k*.35,y-k*.7) for x,y in p],hi);s.poly(p,c)
    def save(s,n):s.im.resize((s.w//K,s.h//K),1).convert('RGBA').save(D+n+'.png');a=Image.open(D+n+'.png');a.putalpha(0);a.save(D+n+'.png')
G=(214,150,62);HI=(255,222,136);DK=(74,34,28)
def border(P,B,col=G,hi=HI,dk=DK,step=1.9,bottom=True):
    w,h=P.w,P.h;d=P.d
    for x0,x1 in((0,B),(w-B,w)):d.rectangle([x0,0,x1,h],fill=col)
    if bottom:d.rectangle([0,h-B*1.7,w,h],fill=col)
    for x in(B,w-B):d.line([(x,0),(x,h)],fill=dk,width=int(B*.16))
    d.line([(B*.18,0),(B*.18,h)],fill=hi,width=int(B*.12));d.line([(w-B*.82,0),(w-B*.82,h)],fill=hi,width=int(B*.12))
    n=int(h/(B*step))
    for i in range(n):
        y=(i+.5)*B*step
        for x in(B/2,w-B/2):P.raised([(x,y-B*.55),(x+B*.26,y),(x,y+B*.55),(x-B*.26,y)],(150,38,36),hi,dk,.004)
    for x in(B*1.45,w-B*1.45):d.line([(x,0),(x,h-B*2.1)],fill=col,width=int(B*.14))
def crest(P,cx,cy,R,c=G,hi=HI,dk=DK):
    """A sword between two wings, over a broken ring: the mark of the Sunvale guard."""
    q=lambda p,m=1:[(cx+x*m*R,cy+y*R) for x,y in p]
    for k in range(20):
        if k%5==0:continue
        a=k*2*math.pi/20+.157;b=a+.25;P.raised([(cx+math.cos(t)*r*R,cy+math.sin(t)*r*R) for t,r in((a,.98),(b,.98),(b,.84),(a,.84))],c,hi,dk,.004)
    for m in(1,-1):
        for i in range(6):
            a=-.95+.34*i;L=.80-.07*i;x0,y0=.13,-.05+.10*i;ex,ey=x0+math.cos(a)*L,y0+math.sin(a)*L;nx,ny=-math.sin(a)*.085,math.cos(a)*.085
            P.raised(q([(x0,y0),(x0+(ex-x0)*.55-nx,y0+(ey-y0)*.55-ny),(ex,ey),(x0+(ex-x0)*.6+nx,y0+(ey-y0)*.6+ny),(x0+nx*.6,y0+ny*.9)],m),c,hi,dk,.005)
    P.raised(q([(-.075,-.55),(0,-.78),(.075,-.55),(.075,.42),(-.075,.42)]),(232,226,214),(255,255,250),dk,.006);P.poly(q([(-.012,-.62),(.012,-.62),(.012,.42),(-.012,.42)]),(130,120,124))
    P.raised(q([(-.32,.38),(.32,.38),(.26,.50),(-.26,.50)]),c,hi,dk);P.raised(q([(-.045,.50),(.045,.50),(.045,.74),(-.045,.74)]),(110,40,34),(170,70,50),dk);P.raised(q([(0,.72),(.085,.81),(0,.90),(-.085,.81)]),c,hi,dk)
def tab():P=Pen(field(420,1100,(196,40,46),(104,18,34),2));border(P,P.w*.085);crest(P,P.w/2,P.h*.40,P.w*.33);[P.raised([(P.w/2+x*P.w,P.h*(.70+.055*i)),(P.w/2,P.h*(.735+.055*i)),(P.w/2-x*P.w,P.h*(.70+.055*i)),(P.w/2,P.h*(.72+.055*i))],G,HI,DK,.005) for i,x in enumerate((.26,.20,.13))];P.save('wartab')
def cape():
    P=Pen(field(900,1100,(182,34,42),(74,14,30),5,.16));B=P.w*.05;border(P,B,bottom=False);crest(P,P.w/2,P.h*.40,P.w*.25)
    r=np.random.default_rng(3)
    for i in range(26):x=(i+.5)/26*P.w;l=P.h*(.05+.10*r.random());P.poly([(x-P.w*.022,P.h),(x+P.w*.022,P.h),(x+P.w*.004,P.h-l)],(48,12,24))
    P.save('warcape')
def steel():
    """Breastplate, unrolled: front in the middle. Engraved bands follow the shape."""
    W,H=1400,560;im=field(W,H,(166,176,194),(112,120,140),8,.05);P=Pen(im);w,h=P.w,P.h;d=P.d;cx=w/2
    def cut(p,wd=.0035):
        k=w*.0016;d.line([(x+k,y+k*1.6) for x,y in p],fill=(226,234,246),width=int(w*wd));d.line(p,fill=(48,50,66),width=int(w*wd),joint='curve')
    for m in(1,-1):
        X=lambda x:cx+m*x*w
        for o in(0,.016):cut([(X(.012+o+.17*t**.8),h*(.98-.86*t**1.5)+0) for t in np.linspace(0,1,30)])
        # scrollwork beside the keel and over each breast
        for (sx,sy,R,t0,t1) in((.075,.60,.040,0,5.4),(.125,.34,.034,.6,6.0),(.055,.30,.026,2.2,7.2),(.175,.62,.030,1.2,6.4)):cut([(X(sx+R*(1-.13*t)*math.cos(t)),h*sy+w*R*(1-.13*t)*math.sin(t)) for t in np.linspace(t0,t1,40)],.003)
        for i in range(7):y=h*(.20+.10*i);P.raised([(X(.235),y-h*.03),(X(.248),y),(X(.235),y+h*.03),(X(.222),y)],(188,130,60),HI,(50,40,48),.002)
        for x in(.21,.26):cut([(X(x),0),(X(x),h)])
        for y in np.linspace(.12,.9,8):cut([(X(.30),h*y),(X(.48),h*(y-.05))],.002)
    P.raised([(cx,h*.10),(cx+w*.010,h*.5),(cx,h*.97),(cx-w*.010,h*.5)],(200,206,220),(250,252,255),(56,58,74),.002);P.save('warplate')
if __name__=='__main__':tab();cape();steel()
