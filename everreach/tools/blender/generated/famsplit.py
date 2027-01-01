# The named weapon families. One sculpt holds six weapons in a row: sword, hammer, bow, dagger, staff, axe.
# piece(family, kind) gives one of them, standing from -.5 to .5 with its front towards +X.
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *
OLD=False
SHEET='/tmp/arm/glb/%d.glb'
ORDER=['cairnfang','gravetoll','drownedking','deadstar','stormshard','duskwing','furnace','seraph','lasthour','warhorn','ashenmaw','gravebloom','galetyrant','eclipse','hollowchoir']
KINDS=['blade','hammer','bow','knives','staff','axe']
def columns(c,e):
    """Which of the six weapons each point belongs to: loose parts first, then the six widest gaps between them."""
    import scipy.sparse as sp
    from scipy.sparse.csgraph import connected_components as cc
    _,s=np.unique(np.round(c,5),axis=0,return_inverse=True);s=s.ravel();e=s[e];n=s.max()+1
    m,l=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False);L=l[s];b=np.bincount(L)
    lo=np.full(m,9.);hi=np.full(m,-9.);np.minimum.at(lo,L,c[:,1]);np.maximum.at(hi,L,c[:,1]);big=[i for i in np.argsort(-b) if b[i]>4000]
    # big parts that overlap sideways are one weapon; crumbs join the nearest
    g=[]
    for i in sorted(big,key=lambda i:lo[i]):
        if g and lo[i]<g[-1][1]-.3*min(hi[i]-lo[i],g[-1][1]-g[-1][0]):g[-1][1]=max(g[-1][1],hi[i]);g[-1][2].append(i)
        else:g.append([lo[i],hi[i],[i]])
    mid=np.array([(a+b_)/2 for a,b_,_ in g]);zl=np.full(m,9.);zh=np.full(m,-9.);np.minimum.at(zl,L,c[:,2]);np.maximum.at(zh,L,c[:,2])
    # the nearest weapon in width and height, so a cog floating beside a staff stays with the staff
    box=[(a,b_,min(zl[i] for i in q),max(zh[i] for i in q)) for a,b_,q in g]
    far=lambda y,z,B:math.hypot(max(B[0]-y,y-B[1],0),max(B[2]-z,z-B[3],0))+1e-3*abs(y-(B[0]+B[1])/2)
    own=np.array([np.argmin([far((lo[i]+hi[i])/2,(zl[i]+zh[i])/2,B) for B in box]) for i in range(m)])
    if OLD:own=np.array([np.argmin(np.abs(mid-(lo[i]+hi[i])/2)) for i in range(m)])
    for k,(_,_,q) in enumerate(g):own[q]=k
    return own[L],len(g)
def piece(fam,kind):
    o=load(SHEET%(ORDER.index(fam)+1));c=co(o);e=np.empty(len(o.data.edges)*2,'i4');o.data.edges.foreach_get('vertices',e);w,n=columns(c,e.reshape(-1,2))
    if n!=6:print('WARNING',fam,'has',n,'columns')
    k=KINDS.index(kind);bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[v for v in bm.verts if w[v.index]!=k],context='VERTS');bm.to_mesh(o.data);bm.free()
    c=co(o).astype(float);lo,hi=c.min(0),c.max(0);c=(c-(lo+hi)/2)/(hi[2]-lo[2])
    # blades and bellies all face the same way
    if kind in FAMILY[fam].get('flip',()):
        c[:,1]*=-1;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.reverse_faces(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    setco(o,c);return o

# What each family needs beyond the common recipe: shield (raw sculpt, finish), the hues that glow, and small repairs by kind.
# A finish is (dark, light, accent, glow), as in forge.py.
FAMILY={
'cairnfang':dict(shield=63,ink=('#17130f','#8f8672','#6b4a2e','#ffa02c'),glow=[(34,15,.6,.5,1)]),
'gravetoll':dict(flip=('axe',),grip=dict(knives=-.29),shield=118,ink=('#0f1014','#6d6660','#b5653a','#ff7a28'),glow=[(20,14,.78,.7,1)]),
'drownedking':dict(grip=dict(blade=-.28,knives=-.28),shield=119,ink=('#0c1514','#5c7f78','#7d6a3c','#46f0d0'),glow=[(168,18,.4,.62,1)]),
'deadstar':dict(shield=87,ink=('#0b0c14','#6c7590','#8a93a8','#ff6ad5'),glow=[(318,28,.28,.68,1)]),
'stormshard':dict(grip=dict(knives=-.3),shield=118,ink=('#10131b','#8796aa','#5d6c84','#5cd0ff'),glow=[(202,20,.35,.7,1)]),
'duskwing':dict(shield=119,ink=('#0e0b15','#6f5f8c','#4b3c63','#b4ffc0'),glow=[(135,40,.16,.6,1)]),
'furnace':dict(flip=('axe','bow'),shield=63,ink=('#0c0b0c','#5d5552','#3d3532','#ff4a22'),glow=[(12,20,.68,.62,1)]),
'seraph':dict(flip=('bow',),grip=dict(blade=-.345),shield=118,ink=('#0f0d0c','#77695a','#b5853c','#ffd678'),glow=[(44,14,.4,.85,1)]),
'lasthour':dict(grip=dict(knives=-.3),shield=119,ink=('#111319','#a39c8c','#6d5a3e','#8fd4ff'),glow=[(203,20,.2,.75,1)]),
'warhorn':dict(grip=dict(blade=-.26,knives=-.28),shield=63,ink=('#0e0f12','#767b84','#6b2020','#ff3a26'),glow=[(6,14,.74,.6,1)]),
'ashenmaw':dict(flip=('axe',),shield=87,ink=('#0f0d0e','#5f5452','#7a2226','#ff8a2c'),glow=[(26,17,.72,.72,1)]),
'gravebloom':dict(flip=('axe',),grip=dict(blade=-.37),shield=119,ink=('#15120d','#a89d80','#4c5230','#6cff4a'),glow=[(108,26,.4,.55,1)]),
'galetyrant':dict(shield=87,ink=('#0c0f1b','#5f709c','#8f9ab0','#b56cff'),glow=[(275,24,.3,.68,1)]),
'eclipse':dict(grip=dict(knives=-.265),shield=119,ink=('#0b0912','#57486f','#d99a3a','#ffc860'),glow=[(38,12,.6,.82,.8)]),
'hollowchoir':dict(shield=118,ink=('#0f1013','#6f7378','#5d1f36','#5ff0dc'),glow=[(172,20,.3,.66,1)])}
GRIPS={'blade':-.32,'hammer':-.2,'bow':0,'knives':-.31,'staff':-.07,'axe':-.22}
def shield(fam):
    """A carved shield in the family's colours, with the head of its staff as the boss in the middle."""
    from forge import RAW,hexa,ink,COLD,WARM,PURP,GOLD
    q=FAMILY[fam];o=load(RAW%q['shield']);ink(o,[hexa(x) for x in q['ink']],COLD+PURP+WARM,GOLD);c=co(o).astype(float);c=(c-(c.min(0)+c.max(0))/2)/np.ptp(c[:,2]);setco(o,c)
    b=piece(fam,'staff');lo=q.get('from',.16);bm=bmesh.new();bm.from_mesh(b.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<lo],context='VERTS');bm.to_mesh(b.data);bm.free()
    d=co(b).astype(float);m=(d.min(0)+d.max(0))/2;d=(d-m)*(q.get('boss',.5)/max(np.ptp(d[:,1]),np.ptp(d[:,2])))
    near=c[(np.abs(c[:,1])<.12)&(np.abs(c[:,2])<.12)][:,0].max();d[:,0]=(d[:,0]-d[:,0].min())*.6+near-.06;setco(b,d)
    only(o,b);bpy.ops.object.join();return bpy.context.object
