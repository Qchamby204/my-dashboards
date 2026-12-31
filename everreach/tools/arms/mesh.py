# Cuts the weapons out of items.webp and raises them into shapes. Run shield.py, then mesh.py, from this folder.
# Needs numpy, scipy and opencv. Writes relief.js and arms.webp. Other files it leaves here are scratch.
import numpy as np,cv2,base64,json
from scipy.spatial import Delaunay
from cut import cut,P
K=3
# axis: two points in 300px space, hand point, metres per px, and thickness rules (from,to along axis measured from the hand in px, max half depth m, roundness px)
A={
8:dict(a=(252,36),b=(12,298),s=.00362,rules=[(-60,22,.036,11),(22,75,.052,13),(75,400,.030,34)]),
9:dict(a=(98,203),b=(172,78),s=.0036,rules=[(-140,42,.045,13),(42,75,.075,14),(75,400,.105,7)]),
10:dict(a=(122,118),b=(380,-171),s=.0042,rules=[(-400,400,.034,8)]),
11:dict(a=(249,68),b=(110,297),s=.0030,rules=[(-60,16,.034,10),(16,62,.042,11),(62,400,.024,24)]),
12:dict(a=(37,293),b=(151,150),s=.0036,lift=.10,shaft=(8,95,11.5),rules=[(-60,140,.040,11),(140,400,.075,20)]),
13:dict(a=(68,292),b=(191,80),s=.0037,lift=.16,shaft=(4,66,11.5),rules=[(-60,140,.042,12),(140,400,.062,14)]),
14:dict(a=(90,290),b=(154,128),s=.0037,lift=.14,shaft=(4,88,11.5),rules=[(-60,185,.046,13),(185,400,.055,13)]),
16:dict(a=(150,190),b=(150,20),s=.00318,rules=[(-400,400,.115,95)]),
15:dict(a=(43,290),b=(149,90),s=.0030,lift=-.17,rules=[(-60,185,.050,14),(185,400,.055,16)]),
}
def build(t):
    if t==16:big=cv2.imread('shield0.png');k=np.load('shield_mask.npy').astype(np.uint8)*255
    else:big,k=cut(t);np.save(f'm{t}.npy',k)
    D=cv2.distanceTransform(k,cv2.DIST_L2,5)/K
    cs,_=cv2.findContours(k,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    pts=[]
    for c in cs:
        c=c[:,0,:].astype(float)
        if len(c)<40:continue
        ap=cv2.approxPolyDP(c.astype(np.float32).reshape(-1,1,2),2.6,True)[:,0,:]
        for i in range(len(ap)):
            p,q=ap[i],ap[(i+1)%len(ap)];n=max(1,int(np.hypot(*(q-p))/(13*K)+.5))
            for j in range(n):pts.append(p+(q-p)*j/n)
    rim=len(pts);pts=[tuple(p) for p in pts]
    # crest lines: local maxima of the distance field carry the ridge
    dil=cv2.dilate(D,np.ones((9,9)));crest=np.argwhere((D>=dil-.02)&(D>2.2))
    def far(p,m):return all((p[0]-q[0])**2+(p[1]-q[1])**2>m*m for q in pts)
    for y,x in crest:
        if far((x,y),(14 if t==16 else 7.5)*K):pts.append((x,y))
    for gap,least in ((3.2,2.6),):
        for y in range(0,900,(15 if t==16 else 7)*K):
            for x in range(0,900,(15 if t==16 else 7)*K):
                if D[y,x]>least and far((x,y),(14 if t==16 else 6.2)*K):pts.append((x,y))
    p=np.array(pts,float);tri=Delaunay(p).simplices
    good=[]
    for a,b,c in tri:
        ok=True
        for w in ((1/3,1/3,1/3),(.5,.5,0),(.5,0,.5),(0,.5,.5)):
            q=p[a]*w[0]+p[b]*w[1]+p[c]*w[2];x,y=min(899,int(q[0])),min(899,int(q[1]))
            if k[max(0,y-3):y+4,max(0,x-3):x+4].max()==0:ok=False
        q=(p[a]+p[b]+p[c])/3
        if k[min(899,int(q[1])),min(899,int(q[0]))]==0:ok=False
        area=np.cross(p[b]-p[a],p[c]-p[a]) if False else (p[b]-p[a])[0]*(p[c]-p[a])[1]-(p[b]-p[a])[1]*(p[c]-p[a])[0]
        if ok and abs(area)>6:good.append((a,b,c) if area<0 else (a,c,b))
    a=np.array(A[t]['a'],float);d=np.array(A[t]['b'],float)-a;d/=np.hypot(*d);n=np.array([-d[1],d[0]]);s=A[t]['s']
    q=p/K-a;along=q@d;side=q@n
    h=np.zeros(len(p))
    for i in range(rim,len(p)):
        x,y=map(int,p[i]);v=D[min(y,899),min(x,899)]
        for lo,hi,H,R in A[t]['rules']:
            if lo<=along[i]<hi:u=min(1,v/R);h[i]=H*(np.sqrt(1-(1-u)**2) if t!=8 and t!=11 or hi<100 else u**.8)
    if t==16:h=.035*(np.minimum(1,(np.hypot(0,0)+np.array([D[min(int(q[1]),899),min(int(q[0]),899)] for q in p]))/6))+.10*np.cos(np.clip(side/150,-1,1)*1.5)*np.cos(np.clip((along-20)/190,-1,1)*1.4)
    X=side*s;Y=along*s+A[t].get('lift',0);UV=p/900;good=[tuple(g) for g in good]
    if t==10:X=X+.125*(Y/.85)**2
    if 'shaft' in A[t]:
        # The painting cuts the staff off. Carry the wrapped part on down, turning back on itself.
        a0,a1,R=A[t]['shaft'];base=len(X);x2,y2,h2,u2=[],[],[],[];top=a0*s+A[t]['lift']+.03;rows=9;cols=5;step=(top+.95)/(rows-1);period=(a1-a0)*s
        for j in range(rows):
            q=(j*step)%(2*period);q=q if q<period else 2*period-q;al=a0+q/s
            for i in range(cols):
                w=-np.cos(np.pi*i/(cols-1));x2.append(w*R*s);y2.append(top-j*step);h2.append(R*s*np.sqrt(max(0,1-w*w)));pt=a+d*al+n*w*R*.55;u2.append(pt/300)
            if j:
                for i in range(cols-1):
                    q0=base+(j-1)*cols+i;good+= [(q0,q0+cols,q0+1),(q0+1,q0+cols,q0+cols+1)]
        X=np.r_[X,x2];Y=np.r_[Y,y2];h=np.r_[h,h2];UV=np.vstack([UV,u2])
    G=np.array(good);v0,v1,v2=[np.stack([X[G[:,i]],Y[G[:,i]]],1) for i in range(3)];cr=(v1-v0)[:,0]*(v2-v0)[:,1]-(v1-v0)[:,1]*(v2-v0)[:,0];G[cr<0]=G[cr<0][:,[0,2,1]]
    print('flipped',(cr<0).sum(),'of',len(G))
    out=dict(uv=UV,x=X,y=Y,h=h,i=G,rim=rim);p=X;good=G
    print(t,len(p),len(good),'y',out['y'].min().round(2),out['y'].max().round(2),'x',out['x'].min().round(2),out['x'].max().round(2));return out,big,k
    out=dict(uv=p/900,x=side*s,y=along*s,h=h,i=np.array(good),rim=rim)
    print(t,len(p),len(good),'y',out['y'].min().round(2),out['y'].max().round(2),'x',out['x'].min().round(2),out['x'].max().round(2));return out,big,k
if __name__=='__main__':
    js={};sheet=np.zeros((900,1200,3),np.uint8)
    for n,t in enumerate([*P,16]):
        o,big,k=build(t)
        # position in tenths of a millimetre, picture place in 1/20000
        V=np.stack([o['x']*1e4,o['y']*1e4,o['h']*1e4,o['uv'][:,0]*2e4,o['uv'][:,1]*2e4],1).round().astype('<i2')
        js[t]=[base64.b64encode(V.tobytes()).decode(),base64.b64encode(o['i'].astype('<u2').tobytes()).decode()]
        # bleed the paint outward so no navy shows on the rim
        inner=cv2.erode(k,np.ones((7,7)));fill=big.copy()
        _,lab=cv2.distanceTransformWithLabels(255-inner,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
        ys,xs=np.nonzero(inner);look=np.zeros((lab.max()+1,3),np.uint8);look[lab[ys,xs]]=big[ys,xs];ex=look[lab];fill[inner==0]=ex[inner==0]
        r,c=divmod(n,4);sheet[r*300:r*300+300,c*300:c*300+300]=cv2.resize(fill,(300,300),interpolation=cv2.INTER_AREA)
    import parts
    s,mk,inf=parts.make();fill=cv2.resize(s,(300,300),interpolation=cv2.INTER_AREA);sheet[600:900,300:600]=fill
    extra={}
    for name,mm,R,L,dep in inf:
        x,y,h,uv,g=parts.mesh(mm,R,L,dep);V=np.stack([x*1e4,y*1e4,h*1e4,uv[:,0]*2e4,uv[:,1]*2e4],1).round().astype('<i2')
        extra[name]=[base64.b64encode(V.tobytes()).decode(),base64.b64encode(np.array(g).astype('<u2').tobytes()).decode()]
    json.dump(js,open('arms.json','w'));open('../../relief.js','w').write("// Weapon and shield shapes cut from the item paintings. Each is [points, triangles] in base64:\n// x, y and half depth in tenths of a millimetre, then the place in the painting. Read by arms.js.\nexport default "+json.dumps(list(js.values()),separators=(',',':')).replace('],[','],\n[')+"\n// Ornaments, one unit long from root to tip.\nexport const ornaments="+json.dumps(extra,separators=(',',':')).replace('],','],\n')+"\n");cv2.imwrite('../../arms.webp',sheet,[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite('arms.webp',sheet,[cv2.IMWRITE_WEBP_QUALITY,88])
    import os;print(os.path.getsize('arms.json'),os.path.getsize('arms.webp'))
