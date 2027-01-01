# python forge.py NAME : build a new weapon from parts of the weapons already sculpted, in new colours.
# A part is (source, from, to, scale, lift, options). Heights run from -.5 to .5 along the source.
# Options: y and x shift it, flip mirrors it sideways, turn spins it about the shaft (degrees), wide stretches it sideways.
# A finish is (dark, light, accent, glow): painted greys run from dark to light, gold becomes the accent, lit colours the glow.
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *
import tone as _t
RAW='/tmp/sets/w/raw/%d.glb'
hexa=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
fin=lambda *c:[hexa(x) for x in c]
EMBER=fin('#0b0c10','#8c93a0','#a97b45','#ff7a1e');NOON=fin('#0c0c10','#7f8590','#e0a93c','#ffd257');DUSKY=fin('#0b0d16','#6f7f9e','#aab6cc','#38d6ff')
TWIN=fin('#0a0a0e','#a9b0bd','#5d6170','#e8313f');DAWN=fin('#0d0b12','#77738a','#d99a4e','#ff9450');VOID=fin('#07060b','#5d5470','#6c5a86','#a63cff')
MERCY=fin('#101218','#c3cad6','#c8a860','#fff0b8');BOUGH=fin('#0d0b0a','#7a6a58','#4f6a3a','#9dff4a');STORM=fin('#090c12','#7288a6','#9aa9bd','#3fa8ff')
RARE=fin('#141a24','#aebccd','#7c8fa8','#3b8dff');EPIC=fin('#0a0810','#8a80a0','#8d74b8','#c04dff')
WARM=[(24,26,.55,.55)];GOLD=[(40,16,.35,.3)];COLD=[(200,28,.35,.5)];PURP=[(285,35,.35,.45)]
# name: (finish, hue bands that light up, hue bands that take the accent, [weapon parts], [shield parts] or None, hands)
FORGE={
'legend-warrior':(EMBER,COLD+WARM,GOLD,[(67,-.5,-.13,1,0,{}),(91,-.17,.5,1.12,.02,{'wide':1.25})],[(87,-.5,.5,1,0,{'wide':1.15,'x':.07}),(63,-.5,.5,1.08,0,{})],'blade'),
'legend-paladin':(NOON,[(48,14,.5,.85),(200,28,.35,.5)],GOLD,[(127,-.5,.12,1,0,{}),(60,.1,.5,1.08,-.02,{}),(58,.1,.5,2.3,-.47,{'ring':(.33,.075,.16)})],[(118,-.5,.5,1,0,{'x':-.07}),(75,-.5,.5,.98,.01,{'wide':1.1})],'hammer'),
'legend-hunter':(DUSKY,PURP+COLD,GOLD,[(80,-.5,.5,1,0,{}),(80,-.5,.5,.72,0,{'y':.03}),(86,-.16,.16,.8,0,{'y':-.005,'flipy':1})],None,'bow'),
'legend-rogue':(TWIN,[(352,16,.6,.35)],GOLD,[(125,-.24,.5,1,0,{'wide':1.1}),(85,-.5,-.14,1.05,-.02,{})],None,'knives'),
'legend-mage':(DAWN,COLD+[(200,40,.2,.75)],GOLD,[(82,-.5,.12,1,0,{}),(88,.08,.5,1.15,-.03,{}),(58,.1,.5,1.75,-.31,{'ring':(.33,.075,.16)})],None,'staff'),
'legend-warlock':(VOID,WARM+[(110,40,.45,.4)],GOLD,[(64,-.5,.2,1,0,{}),(66,.05,.5,1.0,.08,{}),(123,.1,.5,.62,.17,{'y':-.02})],None,'staff'),
'legend-priest':(MERCY,[(178,26,.2,.55)]+COLD,GOLD+[(32,16,.4,.3)],[(82,-.5,.04,1,0,{}),(102,.03,.5,.95,-.02,{}),(58,.05,.24,1.35,-.12,{})],None,'staff'),
'legend-druid':(BOUGH,[(34,18,.75,.75)],[(95,35,.35,.2)],[(70,-.5,.5,1,0,{}),(121,.12,.5,1.15,.03,{})],None,'staff'),
'legend-shaman':(STORM,[(180,24,.5,.5)],GOLD+[(15,14,.5,.25)],[(120,-.5,.5,1,0,{}),(120,.02,.5,1,0,{'flip':1})],[(119,-.5,.5,1,0,{})],'axe'),
'rare-blade':(RARE,COLD+[(180,24,.35,.6)],GOLD,[(129,-.5,-.14,1.1,.02,{}),(103,-.2,.5,1.02,0,{'wide':1.1})],[(118,-.5,.5,1,0,{'lit':[(215,32,.35,.22)]})],'blade'),
'rare-hammer':(RARE,[(45,14,.5,.9)],GOLD,[(90,-.5,.03,1,0,{}),(127,-.0,.5,1.05,-.01,{})],[(118,-.5,.5,1,0,{'lit':[(215,32,.35,.22)]})],'hammer'),
'rare-axe':(RARE,[(180,24,.35,.5)],GOLD,[(174,-.5,.1,1,0,{}),(101,.06,.5,1.1,-.02,{})],[(118,-.5,.5,1,0,{'lit':[(215,32,.35,.22)]})],'axe'),
'rare-staff':(RARE,COLD,GOLD,[(124,-.5,0,1,0,{}),(88,-.03,.5,1.05,0,{})],None,'staff'),
'rare-bow':(RARE,COLD,GOLD,[(56,-.5,.5,1,0,{})],None,'bow'),
'rare-knives':(RARE,[(352,20,.5,.35)],GOLD,[(129,-.5,.5,1,0,{'wide':1.1})],None,'knives'),
'epic-blade':(EPIC,WARM+[(260,30,.45,.3)],GOLD,[(67,-.5,-.08,1.08,.02,{}),(85,-.12,.5,1.02,0,{'wide':1.15})],[(63,-.5,.5,1,0,{})],'blade'),
'epic-hammer':(EPIC,PURP,GOLD,[(66,-.5,.1,1,0,{}),(84,.06,.5,1.1,-.02,{})],[(63,-.5,.5,1,0,{'lit':WARM})],'hammer'),
'epic-axe':(EPIC,WARM,GOLD,[(65,-.5,.5,1,0,{}),(65,.0,.5,.8,.05,{'flip':1})],[(63,-.5,.5,1,0,{})],'axe'),
'epic-staff':(EPIC,PURP+WARM,GOLD,[(64,-.5,.2,1,0,{}),(82,.16,.5,1.35,-.06,{})],None,'staff'),
'epic-bow':(EPIC,WARM,GOLD,[(62,-.5,.5,1,0,{})],None,'bow'),
'epic-knives':(EPIC,[(352,20,.5,.35)],GOLD,[(67,-.5,-.1,.95,0,{}),(125,-.22,.5,1.02,0,{'wide':1.1})],None,'knives')}
def mask(a,bands):
    q=a[:,:3];mx=q.max(1);mn=q.min(1);d=np.maximum(mx-mn,1e-6);r,g,b=q.T;H=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60;h=np.zeros(len(q))
    for hue,tol,sat,val in bands:h=np.maximum(h,np.clip((tol-np.abs((H-hue+180)%360-180))/6+1,0,1)*np.clip((d/np.maximum(mx,.01)-sat)/.1+.5,0,1)*np.clip((mx-val)/.1+.5,0,1))
    return h
def ink(o,f,lit,gilt):
    for m in o.data.materials:
        p=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0];im=p.inputs['Base Color'].links[0].from_node.image
        if max(im.size)>1024:im.scale(1024,1024)
        a=_t.px(im);L=a[:,:3]@np.array([.3,.55,.15]);lo,hi=np.percentile(L[L>.01],[4,97]);t=np.clip((L-lo)/(hi-lo),0,1)[:,None];g=mask(a,lit)[:,None];k=mask(a,gilt)[:,None]*(1-g)
        c=f[0]+(f[1]-f[0])*t**1.5;c=c*(1-k)+k*(f[2]*(.25+.95*t));c=c*(1-g)+g*np.clip(f[3]*(.55+.75*t)+.25*np.maximum(t-.75,0),0,1);a[:,:3]=np.clip(c,0,1);_t.put(im,a)
def build(parts,spec):
    f,lit,gilt=spec;os_=[]
    for s,lo,hi,k,dz,q in parts:
        o=load(RAW%s)
        for i,m in enumerate(o.data.materials):o.data.materials[i]=m.copy()
        for m in o.data.materials:
            for n in m.node_tree.nodes:
                if n.type=='TEX_IMAGE':n.image=n.image.copy()
        if lo>-.5 or hi<.5:
            bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not lo<=v.co.z<=hi],context='VERTS');bm.to_mesh(o.data);bm.free()
        if 'ring' in q:
            z,a,b=q['ring'];bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not a<=math.hypot(v.co.y,v.co.z-z)<=b],context='VERTS');bm.to_mesh(o.data);bm.free()
        ink(o,f,q.get('lit',lit),gilt);c=co(o).astype(float)
        # the shaft's own middle, so that parts of two weapons meet on one line
        w=c[np.abs(c[:,2]-(lo if lo>-.5 else min(hi,.0)))<.03];mid=np.array([(w[:,0].min()+w[:,0].max())/2,np.median(w[:,1]),0]) if 'ring' not in q and len(parts)>1 and (lo>-.5 or hi<.5) else 0
        c=(c-mid)*np.array([1,q.get('wide',1),1])*k+np.array([q.get('x',0),q.get('y',0),dz])
        if 'turn' in q:a=math.radians(q['turn']);c=c@np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]).T
        if q.get('flip') or q.get('flipy'):
            c[:,1]*=-1;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.reverse_faces(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
        setco(o,c);os_.append(o)
    only(*os_)
    if len(os_)>1:bpy.ops.object.join()
    return bpy.context.object
if __name__=='__main__':
    n=sys.argv[1];f,lit,gilt,w,s,kind=FORGE[n];clear();o=build(w,(f,lit,gilt));view(f'/tmp/hf/out/forge-{n}.png',o,((-90,4),(-50,10)),420,samples=4)
    if s:
        clear();o=build(s,(f,lit,gilt));view(f'/tmp/hf/out/forge-{n}-s.png',o,((-90,4),(90,4)),420,samples=4)
    print('ok',n,co(o).min(0).round(2),co(o).max(0).round(2))
