import numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
S=900;rng=np.random.default_rng(4)
src=cv2.imread('../../items.webp')
yy,xx=np.mgrid[0:S,0:S].astype(float);X=(xx-450)/450;Y=(yy-450)/450
def poly(half):  # right half outline, mirrored, smoothed
    h=np.array(half,float);full=np.vstack([h,[[-a,b] for a,b in half[::-1]]]);im=np.zeros((S,S),np.uint8)
    cv2.fillPoly(im,[((full*430+450)*8).astype(np.int32)],255,cv2.LINE_AA,3);return im>127
def curve(ps,n=14):
    out=[]
    for a,b,c in ps:
        for i in range(n):
            t=i/n;out.append(tuple((1-t)**2*np.array(a)+2*t*(1-t)*np.array(b)+t*t*np.array(c)))
    return out
half=curve([((0,-.93),(.05,-.72),(.20,-.76)),((.20,-.76),(.38,-.80),(.60,-.98)),((.60,-.98),(.56,-.80),(.68,-.68)),((.68,-.68),(.80,-.60),(.86,-.66)),((.86,-.66),(.70,-.30),(.76,-.05)),((.76,-.05),(.84,.02),(.88,.10)),((.88,.10),(.68,.16),(.58,.36)),((.58,.36),(.40,.70),(0,1.0))])
M=poly(half);d=edt(M)
noise=lambda s:(lambda a:(a-a.min())/(a.max()-a.min()))(gf(rng.random((S,S)),s))
strokes=cv2.GaussianBlur(rng.random((S,S)).astype(np.float32),(0,0),sigmaX=2.2,sigmaY=16);strokes=(strokes-strokes.mean())/strokes.std()
fine=noise(3)-.5
# height field in layers: rolled rim, groove, inner bevel, domed field with a keel
def roll(d,a,b):u=np.clip((d-a)/(b-a),0,1);return np.sqrt(np.clip(1-(2*u-1)**2,0,1))
rim=52;h=np.zeros((S,S));gold=(d>0)&(d<rim);h+=roll(d,0,rim)*26*gold
inner=(d>=rim+7);fd=d-rim-7;line=inner&(fd<15);h+=roll(fd,0,15)*9*line
field=inner&(fd>=15);h+=field*(np.minimum(fd-15,14)*.8+np.sqrt(np.clip(fd,0,None))*2.2-np.abs(X)*34)
h+=(gf(strokes,1.2)*.22+fine*1.2)*(d>0)
gy,gx=np.gradient(gf(h,1.6));n=np.dstack([-gx,-gy,np.ones_like(h)*1.0]);n/=np.linalg.norm(n,axis=2,keepdims=True)
L=np.array([-.45,-.68,.58]);L/=np.linalg.norm(L);lam=(n@L)
def ramp(v,cols):
    p=np.linspace(0,1,len(cols));c=np.array(cols,float)[:,::-1];return np.dstack([np.interp(v,p,c[:,i]) for i in range(3)])
v=np.clip(.40+.74*(lam-.50)+strokes*.008+(noise(16)-.5)*.34-.12*Y,0,1)
G=ramp(np.clip(v*1.05,0,1),[(58,26,16),(120,62,20),(196,128,38),(236,180,72),(255,232,150),(255,250,220)])
B=ramp(np.clip(v,0,1),[(16,20,52),(26,40,104),(40,70,164),(70,112,206),(150,190,246)])
img=np.zeros((S,S,3));img[gold|line]=G[gold|line];img[field]=B[field]
# a steel cross-band through the middle, bevelled
band=field&(np.abs(X)<.105+.02*np.cos(Y*3));bd=edt(band);bv=np.clip(.5+.35*np.where(X<0,1,-1)*np.clip(1-bd/26,0,1)*1.0+strokes*.03+.2*(X<0)-.10,0,1)
St=ramp(bv,[(40,38,54),(92,96,120),(150,160,184),(206,216,234),(250,252,255)]);img[band]=St[band];e=band&(bd<6);img[e]=img[e]*.45
sh=cv2.GaussianBlur((gold|line).astype(np.float32),(0,0),11);img[field]*=(1-.55*sh[field])[:,None]
groove=(d>=rim)&(d<rim+7);img[groove]=(38,18,30)
# rivets round the rim
cs,_=cv2.findContours((d>rim*.5).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=cs[0][:,0];
for i in range(0,len(c),len(c)//18):
    x,y=c[i];cv2.circle(img,(int(x)+2,int(y)+4),12,(20,40,80),-1,cv2.LINE_AA);cv2.circle(img,(int(x),int(y)),10,(60,150,220),-1,cv2.LINE_AA);cv2.circle(img,(int(x)-3,int(y)-4),4,(220,248,255),-1,cv2.LINE_AA)
def paste(tile,poly_,centre,size,angle=0,flip=False):
    r,cc=divmod(tile,4);t=cv2.resize(src[r*300:r*300+300,cc*300:cc*300+300],(900,900),interpolation=cv2.INTER_CUBIC)
    if flip:t=t[:,::-1].copy();poly_=[(300-a,b) for a,b in poly_]
    m=np.zeros((900,900),np.uint8);p=np.array(poly_,float)*3;cv2.fillPoly(m,[p.astype(np.int32)],255,cv2.LINE_AA);lo,hi=p.min(0),p.max(0);mid=(lo+hi)/2;s=size/(hi-lo).max()
    A=cv2.getRotationMatrix2D(tuple(mid),angle,s);A[:,2]+=np.array(centre)-mid
    t2=t.max(2).astype(float);ny=np.clip((t2-52)/40,0,1);ny[(t[...,0].astype(float)<=t[...,2]*1.15)]=1;m=(m*cv2.GaussianBlur(ny,(0,0),1.2)).astype(np.uint8);a=cv2.warpAffine(m,A,(S,S)).astype(float)/255;w=cv2.warpAffine(t,A,(S,S),flags=cv2.INTER_CUBIC)
    s2=cv2.GaussianBlur(np.roll(a,(10,6),(0,1)),(0,0),9)[...,None];img[:]=img*(1-.7*s2);a=cv2.GaussianBlur(a,(0,0),1)[...,None];img[:]=img*(1-a)+w*a
import sys
if len(sys.argv)>1:
    r,cc=divmod(4,4);cv2.imwrite('belt.png',cv2.resize(src[r*300:r*300+300,cc*300:cc*300+300],(900,900)));cc=0;cv2.imwrite('helm.png',np.hstack([cv2.resize(src[0:300,k*300:k*300+300],(600,600)) for k in (0,2)]))
# painted edge lights: a thin bright line where a form turns to the light, dark where it turns away
edge=np.clip((lam-gf(lam,5))*2.4,-.5,.6);img=np.where((edge>0)[...,None],img+(255-img)*np.clip(edge,0,1)[...,None]*.5,img*(1+edge)[...,None])
star=[((x-594)/1.98,y/1.98) for x,y in [(903,188),(925,245),(960,248),(970,285),(1052,305),(975,347),(952,397),(935,397),(915,475),(895,410),(848,418),(850,372),(773,357),(800,335),(843,300),(848,264),(880,265)]]
wing=[((x-1188)/1.98,y/1.98) for x,y in [(1292,1),(1262,60),(1280,130),(1340,150),(1368,200),(1395,290),(1407,360),(1380,417),(1350,395),(1300,352),(1262,322),(1235,310),(1222,255),(1203,200),(1196,150),(1210,120),(1240,95),(1262,40)]]
paste(0,wing,(262,400),440,-4);paste(0,wing,(638,400),440,4,True);paste(4,star,(450,440),420)
img[~M]=0
np.save('shield_mask.npy',M);E=None
if __name__=='__main__':cv2.imwrite('shield0.png',np.clip(img,0,255))
