# Reads the CC0 MakeHuman data (ara3d-data) into numpy.
import gzip,struct,json
import numpy as np
A='/tmp/assets/ara3d-data/package/assets/'
TY={'Float32Array':'<f4','Uint32Array':'<u4','Uint16Array':'<u2','Int16Array':'<i2','Uint8Array':'u1'}
_c={}
def load(f):
    if f in _c:return _c[f]
    b=gzip.decompress(open(A+f,'rb').read());n=struct.unpack('<I',b[4:8])[0]
    h=json.loads(b[8:8+n]);o=8+n;o+=(-o)%4
    arr={}
    for a in h['arrays']:
        t=np.dtype(TY[a['type']]);arr[a['name']]=np.frombuffer(b,t,a['length'],o+a['offset'])
    _c[f]=(h['meta'],arr);return _c[f]
def base():return load('base.pack')
def targets():return load('targets.pack')
def shape(w):
    m,a=base();v=a['coords' if 'coords' in a else 'positions'].reshape(-1,3).astype(float).copy()
    tm,ta=targets()
    for k,x in w.items():
        if not x:continue
        s,n,sc=tm['targets'][k];idx=np.cumsum(ta['idx'][s:s+n].astype(np.uint16),dtype=np.uint16).astype(int)
        for i,c in enumerate('xyz'):
            q=(ta[c+'lo'][s:s+n].astype(np.uint16)|(ta[c+'hi'][s:s+n].astype(np.uint16)<<8))
            v[idx,i]+=np.cumsum(q,dtype=np.uint16).astype(np.int16)*sc*x
    return v
def both(k,x):return {k.replace('*','l'):x,k.replace('*','r'):x}
def joint(v,n):return v[base()[0]['joints'][n]].mean(0)
def faces(a):
    fv=a['faceVerts'].reshape(-1,4);return fv,a['faceUVs'].reshape(-1,4),a['uvs'].reshape(-1,2)
def fit(v,name):
    m,a=load('proxies/'+name+'.pack');r=a['refs'].reshape(-1,3);w=a['weights'].reshape(-1,3);o=a['offsets'].reshape(-1,3).astype(float).copy()
    for i,(p,q,d) in enumerate(m['scale']):o[:,i]*=abs(v[p,i]-v[q,i])/d
    return (v[r]*w[...,None]).sum(1)+o,a,m
IDX='indices';DEL='deltas'
if __name__=='__main__':
    m,a=base();print({k:(v if len(str(v))<300 else type(v)) for k,v in m.items()});print([(k,v.shape,v[:6],v.max()) for k,v in a.items()])
    m2,a2=targets();print([(k,v.shape,v[:6],v.max()) for k,v in a2.items()]);
    ks=list(m2['targets']);import collections;c=collections.defaultdict(list)
    for k in ks:c[k.split('/')[0]].append(k.split('/')[-1])
    for k,v in c.items():print('\n##',k,len(v),' '.join(v)[:3300])
    print([k for k in m if k not in('joints',)])
    for k in m:
        if isinstance(m[k],(dict,list)):print(k,str(m[k])[:1200])
