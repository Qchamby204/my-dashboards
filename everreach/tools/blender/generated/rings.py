# rings.py : solid circles for every entrance and lair, from the shapes themselves.
# Prints one row per model: [size, x, z, sink, [[x,z,r],...]] in metres, z towards the town.
import sys;sys.path.insert(0,'/tmp/hf')
import json
from gen import *
S=dict(delve=[5,5.1,5.4,5.6,5.2,5.4,5.4,5.6],lair=[5,8.2,8.4,8,8,8,8.6,8])
FRONT=dict(delve=3.1,lair=1.2)
out={}
for kind,base in (('delve',1),('lair',9)):
  rows=[]
  for k in range(8):
    clear();h=load(f'/tmp/hf/out/q{base+k}.glb');me=h.data;me.calc_loop_triangles();c=co(h).astype(float)
    M=np.array(h.matrix_world);c=c@M[:3,:3].T+M[:3,3];t=np.array([x.vertices for x in me.loop_triangles]);s=S[kind][k]
    A,B,C=c[t[:,0]],c[t[:,1]],c[t[:,2]];ar=np.linalg.norm(np.cross(B-A,C-A),axis=1)/2;rng=np.random.default_rng(1)
    i=rng.choice(len(t),300000,p=ar/ar.sum());u=rng.random((300000,2));f=u.sum(1)>1;u[f]=1-u[f];P=(A[i]+(B[i]-A[i])*u[:,:1]+(C[i]-A[i])*u[:,1:])*s
    low=P[P[:,2]<.25*s];front=-np.percentile(low[:,1],.3);zc=FRONT[kind]-front   # game z = -blender y
    X,Z,Y=P[:,0],-P[:,1]+zc,P[:,2];w=(Y>.75)&(Y<2.6);g=.25;N=160;G=np.zeros((N,N),bool)
    a=((X[w]/g)+N/2).astype(int);b=((Z[w]+12)/g).astype(int)+20;ok=(a>=0)&(a<N)&(b>=0)&(b<N);np.add.at(H:=np.zeros((N,N)),(a[ok],b[ok]),1);G=H>=3
    # close what is hollow but walled in from the front: fill everything behind the first wall
    gx,gz=np.meshgrid((np.arange(N)-N/2+.5)*g,(np.arange(N)-20+.5)*g-12,indexing='ij')
    F=G.copy()
    for q in range(N):
      col=np.nonzero(G[q])[0]
      if len(col):F[q,col.min():col.max()+1]=True
    left=F.copy();rings=[]
    pts=np.argwhere(F);
    from math import hypot
    free=np.stack([gx[~F],gz[~F]],1)
    while left.sum()>10 and len(rings)<22:
      best=None
      L=np.argwhere(left);cand=pts[::max(1,len(pts)//500)];
      for (q,r) in cand:
        x,z=gx[q,r],gz[q,r];d=min(5.5,np.sqrt(((free-[x,z])**2).sum(1).min())+.18);d=max(d,.45)
        n=((gx-x)**2+(gz-z)**2<=d*d)&left;n=n.sum()
        if best is None or n>best[0]:best=(n,x,z,d)
      n,x,z,d=best
      if n<7:break
      rings.append([round(float(x),1),round(float(z),1),round(float(d),1)]);left&=~((gx-x)**2+(gz-z)**2<=(d+.1)**2)
    rows.append([s,0,round(float(zc),1),rings]);print(kind,k,'centre z',round(zc,1),'front wall at x=0:',(gz[N//2][F[N//2]].max() if F[N//2].any() else None),'left',int(left.sum()),len(rings),'width',np.ptp(X).round(1),'back',Z.min().round(1),'tall',Y.max().round(1),flush=True)
  out[kind]=rows
open('/tmp/hf/rings.js','w').write('\n'.join(k+':[\n'+',\n'.join('  '+json.dumps(r).replace(' ','') for r in v)+'],' for k,v in out.items()))
