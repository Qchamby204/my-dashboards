import numpy as np,cv2
from scipy.spatial import Delaunay
src=cv2.imread('../../items.webp')
wing=[((x-1188)/1.98,y/1.98) for x,y in [(1292,1),(1262,60),(1280,130),(1340,150),(1368,200),(1395,290),(1407,360),(1380,417),(1350,395),(1300,352),(1262,322),(1235,310),(1222,255),(1203,200),(1196,150),(1210,120),(1240,95),(1262,40)]]
star=[((x-594)/1.98,y/1.98) for x,y in [(903,188),(925,245),(960,248),(970,285),(1052,305),(975,347),(952,397),(935,397),(915,475),(895,410),(848,418),(850,372),(773,357),(800,335),(843,300),(848,264),(880,265)]]
# name: tile, outline, root, tip, slot in the 300 square (x,y,w,h), half depth as a share of length
Q=dict(
 wing=(0,wing,(100,195),(48,20),(0,0,128,178),.05),
 horn=(13,[(118,38),(135,14),(160,3),(196,2),(175,15),(158,28),(155,45),(163,60),(150,74),(135,60),(118,75),(113,60)],(142,70),(172,5),(130,0,80,120),.12),
 crystal=(12,[(182,72),(181,60),(198,31),(250,-1),(254,2),(254,62),(224,97),(200,94),(188,97)],(196,92),(251,2),(212,0,72,130),.13),
 thorn=(10,[(140,66),(160,58),(158,28),(172,38),(190,22),(219,16),(222,20),(258,20),(272,12),(262,2),(285,3),(291,14),(284,28),(278,25),(270,36),(240,38),(212,42),(200,52),(180,62),(172,82),(150,82)],(156,78),(272,20),(0,180,92,118),.10),
 star=(4,star,(162,238),(156,96),(96,182,100,116),.09),
 ray=(14,[(137,66),(74,77),(137,84)],(136,75),(76,77),(204,134,40,110),.10),
 feather=(15,[(141,187),(150,182),(166,200),(183,245),(170,288),(157,262),(144,235)],(147,186),(171,285),(250,132,48,160),.03),
)
def make():
    K=3;sheet=np.zeros((900,900,3),np.uint8);mask=np.zeros((900,900),np.uint8);info=[]
    for name,(t,poly,root,tip,(sx,sy,sw,sh),dep) in Q.items():
        r,c=divmod(t,4);im=cv2.resize(src[r*300:r*300+300,c*300:c*300+300],(900,900),interpolation=cv2.INTER_CUBIC)
        rough=np.zeros((900,900),np.uint8);cv2.fillPoly(rough,[(np.array(poly)*K).astype(np.int32)],255)
        f=cv2.GaussianBlur(im,(0,0),1.2).astype(float);navy=(f.max(2)<82)&(f[...,0]>f[...,2]*1.25);k=((rough>0)&~navy).astype(np.uint8)*255
        k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((9,9)));k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((5,5)))
        n,l,s,_=cv2.connectedComponentsWithStats(k);k=(l==1+np.argmax(s[1:,4])).astype(np.uint8)*255
        inner=cv2.erode(k,np.ones((7,7)));_,lab=cv2.distanceTransformWithLabels(255-inner,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
        ys,xs=np.nonzero(inner);look=np.zeros((lab.max()+1,3),np.uint8);look[lab[ys,xs]]=im[ys,xs];im=look[lab]
        a=np.array(root,float)*K;d=np.array(tip,float)*K-a;ang=np.degrees(np.arctan2(d[0],-d[1]))
        A=cv2.getRotationMatrix2D(tuple(a),ang,1);ys,xs=np.nonzero(k);P=(A@np.stack([xs,ys,np.ones(len(xs))])).T;lo,hi=P.min(0),P.max(0)
        z=min((sw-6)*K/(hi[0]-lo[0]),(sh-6)*K/(hi[1]-lo[1]));A*=z;A[:,2]+=np.array([sx+3,sy+3])*K-lo*z
        w=cv2.warpAffine(im,A,(900,900),flags=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);m=cv2.warpAffine(k,A,(900,900));m=(m>127).astype(np.uint8)*255
        S=np.s_[sy*K:(sy+sh)*K,sx*K:(sx+sw)*K];sheet[S]=w[S];mm=np.zeros_like(m);mm[S]=m[S];mask=np.maximum(mask,mm)
        R=A@np.array([*a,1]);TT=A@np.array([*(np.array(tip)*K),1.]);info.append((name,mm,R,np.hypot(*(TT-R)),dep))
    return sheet,mask,info
def mesh(m,R,L,dep,K=3):
    D=cv2.distanceTransform(m,cv2.DIST_L2,5);cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(cs,key=len);ap=cv2.approxPolyDP(c,3.2,True)[:,0].astype(float);pts=[]
    for i in range(len(ap)):
        p,q=ap[i],ap[(i+1)%len(ap)];n=max(1,int(np.hypot(*(q-p))/54+.5));pts+=[p+(q-p)*j/n for j in range(n)]
    rim=len(pts);far=lambda x,y,g:all((x-q[0])**2+(y-q[1])**2>g*g for q in pts)
    cr=np.argwhere((D>=cv2.dilate(D,np.ones((9,9)))-.02)&(D>7))
    for y,x in cr:
        if far(x,y,30):pts.append((x,y))
    p=np.array(pts,float);good=[]
    for a,b,c in Delaunay(p).simplices:
        g=(p[a]+p[b]+p[c])/3;ar=(p[b]-p[a])[0]*(p[c]-p[a])[1]-(p[b]-p[a])[1]*(p[c]-p[a])[0]
        if m[int(g[1]),int(g[0])] and abs(ar)>8:good.append((a,b,c) if ar<0 else (a,c,b))
    h=np.zeros(len(p));dm=D.max()
    for i in range(rim,len(p)):h[i]=dep*(D[int(p[i][1]),int(p[i][0])]/dm)**.7
    x=(p[:,0]-R[0])/L;y=-(p[:,1]-R[1])/L;return x,y,h,p/900,good
if __name__=='__main__':
    s,m,i=make();v=s.copy();v[m==0]=(200,60,200);cv2.imwrite('parts.png',v)
    for n,mm,R,L,d in i:x,y,h,uv,g=mesh(mm,R,L,d);print(n,len(x),len(g),x.min().round(2),x.max().round(2),y.min().round(2),y.max().round(2))
