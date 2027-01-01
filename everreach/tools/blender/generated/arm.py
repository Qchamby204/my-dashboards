# python arm.py CLASS : place a class's weapon and shield in the hands' own frames, slim, repaint as one, export
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import *
from forge import FORGE,build
import famsplit as F
V=lambda *a:np.array(a,float);who=sys.argv[1]
R,L=V(-1,0,0),V(1,0,0)
# file, hand, turn, height, where along it the hand closes (from -.5 to .5), triangles
KIT={'warrior':[('sword','handR',-90,1.62,-.37,1500),('shield','handL',-90,1.0,None,2000)],
'paladin':[('hammer','handR',-90,1.32,-.2,1300),('shield-paladin','handL',-90,1.02,None,1900)],
'hunter':[('bow','handR',0,1.86,0,2600)],
'rogue':[('dagger','handR',-90,.98,-.33,1500),('dagger','handL',-90,.98,-.33,1500)],
'mage':[('staff-mage','handR',-90,2.35,-.05,3200)],'warlock':[('staff-warlock','handR',-90,2.35,-.08,3200)],
'priest':[('staff-priest','handR',-90,2.35,-.05,3200)],'druid':[('staff-druid','handR',-90,2.35,-.05,3200)],
'shaman':[('axe','handR',-90,1.3,-.27,1400),('shield-shaman','handL',-90,.98,None,2000)]}
# the eight armour sets: arm.py SET-KIND, shapes in s3/
GRIP={'wayfarer':-.30,'copperthorn':-.30,'winterglass':-.315,'astral':-.33,'sunlion':-.30,'wildroot':-.33,'cinder':-.29,'firstlight':-.32}
fam=who.split('-')[0] if who.split('-')[0] in F.FAMILY and who.count('-')==1 and who.split('-')[1] in F.KINDS and len(sys.argv)>2 else None
if fam:
    kind=who.split('-')[1];q_=F.FAMILY[fam];g_=q_.get('grip',{}).get(kind,F.GRIPS[kind]);t_=q_.get('tall',{}).get(kind);sh=(('S',),'handL',-90,1.08,None,2000)
    KIT={'blade':[(('W',),'handR',-90,t_ or 1.7,g_,1900),sh],'hammer':[(('W',),'handR',-90,t_ or 1.4,g_,1900),sh],'axe':[(('W',),'handR',-90,t_ or 1.4,g_,1900),sh],
    'staff':[(('W',),'handR',-90,t_ or 2.5,g_,3600)],'knives':[(('W',),'handR',-90,t_ or 1.04,g_,1700)]*2,'bow':[(('W',),'handR',q_.get('turn',0),t_ or 1.95,g_,3200)]}[kind]
elif who in FORGE:
    Fn=FORGE[who];kind=Fn[5];sh=(('S',),'handL',-90,1.06,None,1900)
    G={'legend-warrior':-.28,'rare-blade':-.33,'epic-blade':-.29}.get(who,-.3)
    KIT={'blade':[(('W',),'handR',-90,1.66,G,1700),sh],'hammer':[(('W',),'handR',-90,1.36,-.2,1700),sh],'axe':[(('W',),'handR',-90,1.34,-.22,1700),sh],
    'staff':[(('W',),'handR',-90,2.6,-.07,3400)],'knives':[(('W',),'handR',-90,1.02,-.31,1600)]*2,'bow':[(('W',),'handR',0 if who=='legend-hunter' else 180,1.9,0,2900)]}[kind]
elif '-' in who:
    order,kind=who.split('-');f=lambda k:f'../../s3/{order}-{k}';round_=order in('copperthorn','astral','wildroot')
    shield=(f('shield'),'handL',-90,1.0 if round_ else 1.1,None,1900)
    KIT={'blade':[(f('blade'),'handR',-90,1.66,GRIP[order],1500),shield],'hammer':[(f('hammer'),'handR',-90,1.34,-.2,1500),shield],'axe':[(f('axe'),'handR',-90,1.34,-.22,1500),shield],
    'staff':[(f('staff'),'handR',-90,2.4,-.05,3200)],'knives':[(f('blade'),'handR',-90,1.0,GRIP[order],1600)]*2,'bow':[(f('bow'),'handR',180 if order in('winterglass','cinder','firstlight') else 0,1.9,0,2800)]}[kind]
else:KIT=KIT[who]
clear();highs=[];lows=[];groups=[]
for k,(f,hand,turn,tall,grip,tris) in enumerate(KIT):
    if k and f==KIT[0][0]:continue
    h=(F.piece(fam,kind) if f==('W',) else F.shield(fam)) if fam else build(Fn[3] if f==('W',) else Fn[4],Fn[:3]) if isinstance(f,tuple) else load(f'/tmp/hf/raww/w/{f}.glb');c=co(h).astype(float);a=math.radians(turn);c=c@np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]).T
    if f=='shield-shaman':
        q=c-c.mean(0);w,E=np.linalg.eigh(np.cov(q[::7].T));n=E[:,0];n*=-np.sign(n[1]);t=math.atan2(n[2],-n[1]);print('lean',math.degrees(t));c=c@np.array([[1,0,0],[0,math.cos(t),-math.sin(t)],[0,math.sin(t),math.cos(t)]]);c-=(c.min(0)+c.max(0))/2
    at=R if hand=='handR' else L
    if grip is None:c=c*tall/(c[:,2].max()-c[:,2].min());c[:,1]-=c[:,1].max()+.05;c[:,2]+=.06
    else:
        s=c[(np.abs(c[:,2]-grip)<.03)];mid=(s.min(0)+s.max(0))/2
        if fam and kind=='bow':mid[1]=(s[:,1].max() if turn==0 else s[:,1].min())-(.02 if turn==0 else -.02)+F.FAMILY[fam].get('back',0)
        small_={'legend-mage':.7,'legend-priest':.5,'legend-warlock':.76,'legend-druid':.85,'epic-staff':.76,'rare-staff':.9}.get(who)
        if small_:
            if who=='legend-druid':c[:,:2]=mid[:2]+(c[:,:2]-mid[:2])*.72
            up=np.clip((c[:,2]-.04)/.05,0,1)[:,None];o_=V(mid[0],mid[1],.04);c=c*(1-up)+(o_+(c-o_)*small_)*up
        if who=='warlock':up=np.clip((c[:,2]-.08)/.06,0,1)[:,None];small=V(mid[0],mid[1],.08)+(c-V(mid[0],mid[1],.08))*.72;c=c*(1-up)+small*up
        c=c-V(mid[0],mid[1],grip);c*=tall
    setco(h,c+at);o=slim(h,tris,f'low{k}');highs.append(h);lows.append((o,hand))
n0=[len(o.data.vertices) for o,_ in lows]
mats=[h.data.materials[0] for h in highs]
only(*highs);
if len(highs)>1:bpy.ops.object.join()
high=bpy.context.object;los=[o for o,_ in lows];only(*los)
if len(los)>1:bpy.ops.object.join()
low=bpy.context.object;low.name=low.data.name='Body';unwrap(low)
def paint(high,low,name,size=1024,reach=.02):
    """Carry colour, bumps and shine from the heavy shape to the light one."""
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=4;S.render.bake.use_selected_to_active=True;S.render.bake.cage_extrusion=reach;S.render.bake.max_ray_distance=reach*2.5;S.render.bake.margin=8
    m=bpy.data.materials.new(name);m.use_nodes=True;low.data.materials.clear();low.data.materials.append(m);nt=m.node_tree;p=nt.nodes['Principled BSDF'];imgs={}
    HS=[]
    for m_ in {m_.name:m_ for m_ in high.data.materials}.values():
        hn=m_.node_tree;HS.append(([x for x in hn.nodes if x.type=='BSDF_PRINCIPLED'][0],hn,[n for n in hn.nodes if n.type=='OUTPUT_MATERIAL'][0]))
    def feed(hp,k):return hp.inputs[k].links[0].from_socket if hp.inputs[k].links else None
    def go(tag,kind,space):
        im=bpy.data.images.new(name+tag,size,size);im.colorspace_settings.name=space;n=nt.nodes.new('ShaderNodeTexImage');n.image=im;nt.nodes.active=n;only(low);high.select_set(True);bpy.context.view_layer.objects.active=low
        bpy.ops.object.bake(type=kind,use_clear=True);im.filepath_raw=f'/tmp/hf/out/{name}{tag}.png';im.file_format='PNG';im.save();imgs[tag]=n
    go('_n','NORMAL','Non-Color')
    ES=[]
    for hp,hn,out in HS:e=hn.nodes.new('ShaderNodeEmission');hn.links.new(e.outputs[0],out.inputs[0]);hn.links.new(feed(hp,'Base Color'),e.inputs[0]);ES.append(e)
    S.cycles.samples=4;go('_c','EMIT','sRGB')
    for (hp,hn,out),e in zip(HS,ES):
        c=hn.nodes.new('ShaderNodeCombineColor');c.inputs[0].default_value=1
        for i,k in((1,'Roughness'),(2,'Metallic')):
            f=feed(hp,k)
            if f:hn.links.new(f,c.inputs[i])
            else:c.inputs[i].default_value=hp.inputs[k].default_value
        hn.links.new(c.outputs[0],e.inputs[0])
    go('_r','EMIT','Non-Color')
    nt.links.new(imgs['_c'].outputs[0],p.inputs['Base Color']);s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(imgs['_r'].outputs[0],s.inputs[0]);nt.links.new(s.outputs[1],p.inputs['Roughness']);nt.links.new(s.outputs[2],p.inputs['Metallic'])
    q=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(imgs['_n'].outputs[0],q.inputs['Color']);nt.links.new(q.outputs[0],p.inputs['Normal']);return m

mt=paint(high,low,'arms-'+who,1024,.012);bpy.data.objects.remove(high)
def glow(a):
    q=a[:,:3];mx=q.max(1);mn=q.min(1);d=np.maximum(mx-mn,1e-6);r_,g_,b_=q.T;H=np.where(mx==r_,((g_-b_)/d)%6,np.where(mx==g_,(b_-r_)/d+2,(r_-g_)/d+4))*60;h=np.zeros(len(q))
    for hue,tol,sat,val,amt in GLOW.get(who.split('-')[0],[]):h=np.maximum(h,(np.abs((H-hue+180)%360-180)<tol)*(d/np.maximum(mx,.01)>sat)*(mx>val)*amt)
    return h
GLOW={'wayfarer':[(184,22,.3,.72,1)],'copperthorn':[(85,22,.6,.65,1)],'winterglass':[(198,20,.35,.72,.9)],'astral':[(292,32,.4,.68,1)],'sunlion':[(24,9,.85,.85,1)],'wildroot':[(42,10,.72,.9,1)],'cinder':[(20,17,.8,.68,1)],'firstlight':[(200,18,.35,.78,1),(46,12,.12,.97,.5)],'warlock':[(110,35,.5,.5,1)],'mage':[(205,22,.3,.75,1)],'priest':[(24,12,.6,.8,.8)],'druid':[(24,14,.75,.8,.9)],'shaman':[(174,18,.45,.55,1)],'rogue':[(352,14,.8,.45,.8)],'paladin':[(42,14,.45,.92,.7)],'warrior':[(24,10,.8,.8,.7)]}
if who in FORGE:
    hue={'legend-warrior':24,'legend-paladin':45,'legend-hunter':192,'legend-rogue':357,'legend-mage':23,'legend-warlock':279,'legend-priest':47,'legend-druid':97,'legend-shaman':207}.get(who,214 if who[:4]=='rare' else 278)
    GLOW[who.split('-')[0]]=[(hue,16,.3 if who=='legend-priest' else .55,.62 if who in('legend-paladin','legend-mage') else .45,1)]
    if who=='legend-priest':GLOW['legend']=[(47,14,.12,.9,1)]
if fam:GLOW[fam]=F.FAMILY[fam]['glow']
tone(mt,gamma=.8,gain=1.1,rough=(.3,1),metal=.5,glow=glow,strength=1.6)
c=co(low);right=c[:,0]<0;low.vertex_groups.clear()
if who=='rogue' or KIT[0][0]==KIT[-1][0] and len(KIT)==2:
    only(low);bpy.ops.object.duplicate();o2=bpy.context.object;c2=co(o2);c2[:,0]+=2;setco(o2,c2);only(low,o2);bpy.context.view_layer.objects.active=low;bpy.ops.object.join();low=bpy.context.object;c=co(low);right=c[:,0]<0
for n,m in(('handR',right),('handL',~right)):low.vertex_groups.new(name=n).add([int(i) for i in np.nonzero(m)[0]],1,'REPLACE')
UP=np.stack([V(1,0,0),V(0,0,1),V(0,-1,0)],1)
rg=skeleton([low],{'handR':None,'handL':None},{'handR':(UP,R),'handL':(UP,L)});export(f'/tmp/hf/out/arms-{who}.glb',low,rg)
view(f'/tmp/hf/out/arms-{who}-v.png',low,((0,5),(180,5)),480,span=3.6);print('done',who,len(low.data.polygons),c.min(0).round(2),c.max(0).round(2))
