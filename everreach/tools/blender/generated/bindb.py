# python bindb.py NAME : straighten a creature, find its legs, joint it, light its glow, export, bend it
import sys,json,re;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import *
name=sys.argv[1];C=json.load(open('/tmp/hf/beasts.json'))[name];V=lambda *a:np.array(a,float)
bpy.ops.wm.open_mainfile(filepath=f'/tmp/hf/out/{name}-gen.blend');o=bpy.data.objects['Body'];c=co(o).astype(float)
raw0=c.copy()
def turn(c,a):a=math.radians(a);return c@np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]).T
c=turn(c,C.get('turn',0))
me=o.data;me.calc_loop_triangles();T=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('vertices',T);T=T.reshape(-1,3);rng=np.random.default_rng(1)
def cloud(c,n=120000):
    a,b,d=c[T[:,0]],c[T[:,1]],c[T[:,2]];ar=np.linalg.norm(np.cross(b-a,d-a),axis=1);i=rng.choice(len(T),n,p=ar/ar.sum());u,v=rng.random((2,n));f=u+v>1;u[f]=1-u[f];v[f]=1-v[f];return a[i]+(b[i]-a[i])*u[:,None]+(d[i]-a[i])*v[:,None]
j={};P={};kind=C['kind']
def feet(c,z,k):
    q=cloud(c);q=q[q[:,2]<z][:,:2];m=q[rng.choice(len(q),1)];
    for _ in range(k-1):
        d=np.min(np.linalg.norm(q[:,None]-m[None],axis=2),1);m=np.vstack([m,q[d.argmax()]])
    for _ in range(40):
        l=np.linalg.norm(q[:,None]-m[None],axis=2).argmin(1);m=np.array([q[l==i].mean(0) for i in range(k)])
    return m
if kind=='four':
    # turn until the front pair sits squarely ahead of the back pair
    for _ in range(3):
        m=feet(c,C.get('sole',.09),4);m=m[m[:,1].argsort()];f,b=m[:2].mean(0),m[2:].mean(0)
        if C.get('yaw') is not None:break
        ax=f-b;c=turn(c,-math.degrees(math.atan2(ax[0],-ax[1])))
    if C.get('yaw'):c=turn(c,C['yaw'])
    m=feet(c,C.get('sole',.09),4);m=m[m[:,1].argsort()];mid=m.mean(0);c[:,:2]-=mid;m=m-mid
else:
    m=None;c[:,1]-=C.get('back',0)
for e,*d in C.get('pull',[]):
    x,y,z=c.T;c=c+np.where(eval(e),1,0)[:,None]*V(*d)
k=C['size']/2;c=c*k;setco(o,c);S={};q=cloud(c)
def trace(p,top,r):
    # follow a leg upward by the middle of each slice
    path=[];p=np.array(p,float)
    for z in np.arange(.04*k,top*k,.04*k):
        s=q[(np.abs(q[:,2]-z)<.03*k)&(np.linalg.norm(q[:,:2]-p,axis=1)<r*k)]
        if len(s)>8:
            n=(s[:,:2].min(0)+s[:,:2].max(0))/2;p=p*.35+n*.65
        path.append([*p,z])
    return np.array(path)
at=lambda path,z:V(*path[np.abs(path[:,2]-z*k).argmin()])
if kind=='four':
    m=m*k;B=C['body'];j['body']=V(0,0,B*k);P['body']=None
    for tag,pair,zs in(('fore',m[:2],C['fore']),('hind',m[2:],C['hind'])):
        pair=pair[pair[:,0].argsort()]
        for s,p in zip('NP',pair):
            w=trace(p,zs[0],C.get('reach',.17));print(tag+s,np.round(p,2));a,b,d=at(w,zs[0]),at(w,zs[1]),at(w,zs[2])
            if C.get('thick'):a[0]*=C['thick']
            n=tag;j[n+s]=a;j[n+'shin'+s]=b;j[n+'foot'+s]=d;P[n+s]=None;P[n+'shin'+s]=n+s;P[n+'foot'+s]=n+'shin'+s
            r=C.get('rad',1);S[n+s]=(a,b*.9+a*.1,.9*r);S[n+'shin'+s]=(b,d*.8+b*.2,.8*r);S[n+'foot'+s]=(d-V(0,0,.03*k),V(d[0],d[1]-.1*k,.03*k),.8*r)
for n,p in C['at'].items():
    if n[-1]=='*':
        for s,x in(('N',-1),('P',1)):
            o_=C['at'].get(n[:-1]+s);p_=o_ or p;j[n[:-1]+s]=V(p_[0]*x if not o_ else p_[0],*p_[1:])*k
    elif n[-1] not in 'NP' or n in C['up']:j[n]=V(*p)*k
for n,p in C['up'].items():
    if n[-1]=='*':
        for s in 'NP':P[n[:-1]+s]=(p[:-1]+s if p and p[-1]=='*' else p)
    else:P[n]=p
for n,(a,b,r) in C['seg'].items():
    if n[-1]=='*':
        for s,x in(('N',-1),('P',1)):S[n[:-1]+s]=(V(a[0]*x,*a[1:])*k,V(b[0]*x,*b[1:])*k,r)
    else:S[n]=(V(*a)*k,V(*b)*k,r)
legs_=[n for n in j if n in('foreN','foreP','hindN','hindP')]
if legs_:
    # the game hangs all four legs a hair below the body's own joint
    L_=np.mean([j[n][2] for n in legs_])
    for n in legs_:j[n]=V(*j[n][:2],L_)
    j['body']=V(*j['body'][:2],L_+.012)
order=[]
while len(order)<len(P):
    for n in P:
        if n not in order and (P[n] is None or P[n] in order):order.append(n)
P={n:P[n] for n in order}
rules=C.get('only',{})
def allow(n,c):
    c=c/k;x,y,z=c.T;m=np.ones(len(c));side=1 if n[-1]=='P' else -1 if n[-1]=='N' else 0
    if side and not C.get('odd'):m=m*(x*side>C.get('mid',.03))
    if kind=='four' and n[:4] in('fore','hind'):
        zs=C[n[:4]];m=m*(z<zs[0]+.06);m*=np.where(z>zs[0]-C.get('soft',.2),.3,1);m*=(y<0) if n[:4]=='fore' else (y>0)
    e=rules.get(n) or rules.get(n[:-1]+'*')
    if e:m=m*np.where(eval(e,{'np':np,'x':x*side if side else x,'y':y,'z':z,'abs':np.abs}),1,1e-4)
    if n=='jaw':m=m*C.get('jawpull',6)
    return m
weights(o,S,allow,power=C.get('power',5),rounds=C.get('rounds',6))
g=C.get('glow');glow=None
if g:
    def glow(a):
        q=a[:,:3];h=np.zeros(len(q))
        for hue,tol,sat,val,amt in g:
            mx=q.max(1);mn=q.min(1);d=np.maximum(mx-mn,1e-6);r_,g_,b_=q.T;H=np.where(mx==r_,((g_-b_)/d)%6,np.where(mx==g_,(b_-r_)/d+2,(r_-g_)/d+4))*60;dh=np.abs((H-hue+180)%360-180);h=np.maximum(h,(dh<tol)*(d/np.maximum(mx,.01)>sat)*(mx>val)*amt)
        return h
mt=o.data.materials[0]
if C.get('hue'):
    ci=mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links[0].from_node.image;Q=px(ci);l=Q[:,:3].mean(1,keepdims=True);Q[:,:3]=np.clip(l+(Q[:,:3]-l)*C['hue'],0,1);put(ci,Q)
fire=None
if C.get('paint'):
    # recolour by where on the body a spot of the picture sits
    ci=mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links[0].from_node.image;W,Hh=ci.size;uv=np.empty(len(me.loops)*2,'f4');me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    L=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('loops',L);L=L.reshape(-1,3);pos=np.full((Hh,W,3),99.)
    for t,l in zip(T,L):
        u=uv[l]*[W,Hh]-.5;x0,y0=np.floor(u.min(0)-1).astype(int);x1,y1=np.ceil(u.max(0)+1).astype(int);x0=max(x0,0);y0=max(y0,0);X,Y=np.meshgrid(np.arange(x0,min(x1+1,W)),np.arange(y0,min(y1+1,Hh)))
        d=(u[1,1]-u[2,1])*(u[0,0]-u[2,0])+(u[2,0]-u[1,0])*(u[0,1]-u[2,1])
        if abs(d)<1e-9:continue
        a=((u[1,1]-u[2,1])*(X-u[2,0])+(u[2,0]-u[1,0])*(Y-u[2,1]))/d;b=((u[2,1]-u[0,1])*(X-u[2,0])+(u[0,0]-u[2,0])*(Y-u[2,1]))/d;e=1-a-b;ok=(a>-.35)&(b>-.35)&(e>-.35)
        pos[Y[ok],X[ok]]=(a[...,None]*raw0[t[0]]+b[...,None]*raw0[t[1]]+e[...,None]*raw0[t[2]])[ok]
    pos=pos.reshape(-1,3);Q=px(ci);pre=Q.copy();fire=np.zeros(len(Q))
    for d in C['paint']:
        near=np.clip(1.6-1.6*np.linalg.norm((pos-V(*d['at']))/V(*d['r']),axis=1),0,1);r_,g_,b_=Q[:,:3].T;lum=Q[:,:3].mean(1)
        if d.get('fur'):m_=near*np.clip((r_-g_)*60+.15,0,1)*(lum<.42)*d['fur']
        else:m_=near*np.clip((.2-lum)*12,0,1);fire=np.maximum(fire,m_)
        to=V(*d['to']);new=to*(np.clip(lum/.19,0,1.7)[:,None] if d.get('fur') else 1);Q[:,:3]=np.clip(Q[:,:3]*(1-m_[:,None])+new*m_[:,None],0,1)
    put(ci,Q);glow0=glow
    def glow(a):return np.maximum(glow0(pre) if glow0 else 0,fire)
tone(mt,gamma=C.get('gamma',.8),gain=C.get('gain',1.1),rough=tuple(C.get('rough',(.55,1))),metal=C.get('metal',0),glow=glow,strength=C.get('strength',1.5))
if C.get('steel'):
    p=mt.node_tree.nodes['Principled BSDF'];A=px(p.inputs['Base Color'].links[0].from_node.image);ri=p.inputs['Roughness'].links[0].from_node.inputs[0].links[0].from_node.image;R=px(ri);r_,g_,b_=A[:,:3].T;gold=(r_>.4)&(b_<r_*.55)&(g_>r_*.55)&(g_<r_*.9);R[gold,2]=C['steel'];R[gold,1]=.38;put(ri,R)
if C.get('hold'):
    # a weapon of its own, closed in the fist
    f,hand,pos,rot,long=C['hold']
    with bpy.data.libraries.load(f'/tmp/hf/out/{f}-gen.blend') as(s,d):d.objects=['Body']
    w=d.objects[0];bpy.context.collection.objects.link(w);w.name='Arm';wc=co(w);wc[:,2]-=wc[:,2].min();wc*=long*k/wc[:,2].max();wc[:,2]-=C.get('grip',.35)*long*k;R_=np.array(Matrix.Rotation(math.radians(rot[2]),3,'Z')@Matrix.Rotation(math.radians(rot[1]),3,'Y')@Matrix.Rotation(math.radians(rot[0]),3,'X'));wc=wc@R_.T+V(*pos)*k;setco(w,wc)
    [im.scale(256,256) or im.pack() for im in bpy.data.images if im.name.startswith(f) and im.name.endswith('_n.png') or im.name==f+'-gen_n'];w.vertex_groups.clear();w.vertex_groups.new(name=hand).add(list(range(len(wc))),1,'REPLACE');tone(w.data.materials[0],gamma=.8,gain=1.1,rough=(.4,1),metal=0)
for old in [n for n in P if re.fullmatch(r'wing2[NP]',n)]:
    new='wing'+old[-1]+'2';j[new]=j.pop(old);P={new if k==old else k:(new if v==old else v) for k,v in P.items()};o.vertex_groups[old].name=new;C['bend']=[[new if b[0]==old else b[0],*b[1:]] for b in C['bend']]
r=skeleton([o]+([w] if C.get('hold') else []),P,at=j);export(f'/tmp/hf/out/b-{name}.glb',o,r,*([w] if C.get('hold') else []));print('done',name,len(o.data.polygons),{n:np.round(v,2).tolist() for n,v in j.items()})
look=(0,0,C['size']/2*.95);span=C.get('span',C['size']*1.5)
if C.get('hold'):only(o,w);bpy.ops.object.duplicate();bpy.ops.object.join();v_=bpy.context.object;o.hide_render=w.hide_render=True
else:v_=o
view(f'/tmp/hf/out/b-{name}-rest.png',v_,((25,8),(90,5)),480,look,span)
for n,ax,d in C['bend']:
    for s in('NP' if n[-1]=='*' else ' '):
        b=r.pose.bones[n[:-1]+s if n[-1]=='*' else n];b.rotation_mode='XYZ';setattr(b.rotation_euler,ax,math.radians(d*(-1 if s=='N' and n[-1]=='*' else 1)))
bpy.context.view_layer.update();view(f'/tmp/hf/out/b-{name}-bend.png',v_,((25,8),(90,5),(155,10)),480,look,span)
