# Item pictures made from the sculpts themselves: python icons.py NAME  ->  out/icons-NAME.webp
# Eight tiles, four across: head, shoulders, chest, hands, waist, legs, feet, back.
from bake import *
from sdf import *
from base import *
from cinder import *
from sets import *
from heavens import *
from cuts import *
from recruits import *
from PIL import Image,ImageFilter
kind=sys.argv[1];S=336
bend_=lambda a,m,z,n=11:[(1-t)**2*np.asarray(a)+2*t*(1-t)*np.asarray(m)+t*t*np.asarray(z) for t in np.linspace(0,1,n)]
bpy.ops.wm.read_factory_settings(use_empty=True);b=Body(W,1.0,heroic);hz=b.j['head'][2]
skin(b,lambda p,d:d=='head' or p[2]>hz-.055 or d[:4]!='hand');q=PIECES[0];q.col[:]=hexc('#3a2f33');q.mat='leather'
globals()[kind](b)
extra=len(PIECES)
if kind=='robe_fine':
    c,top=hood(b,hexc('#3a3f8f'),GOLD,trimm='gold',peak=.07);facet(b,c+V(0,-.215,.085),V(0,-1,.2),V(0,0,1),.030,hexc('#7fe0ff',1.3),HD);PIECES[-2].glow=1
if kind=='leather_fine':
    import leather;keep=(leather.WRAP,leather.GILT,leather.HIDED);leather.WRAP,leather.GILT,leather.HIDED=hexc('#3f5e3c'),hexc('#c99a4c'),hexc('#3b2a22')
    n=len(PIECES);s_=torso(b);leather.rogue(b,s_,None,b.j['legL'][2],b.j['armL'][2],b.j['head']);PIECES[n:]=[q for q in PIECES[n:] if q.name not in('leaf','leafrim')]
new=kind.startswith('recruit_');trade=kind[8:]
if new:
    # Starting outfits have no hat or cloak, but plain ones drop, so the pictures show some in the same cloth.
    main,dark,rim=[hexc(c) for c in dict(warrior=('#b3262e','#4a1a20','#c98a3e'),paladin=('#2f58b8','#e9e4d6','#c98a3e'),hunter=('#5c9a3e','#43301f','#c08a48'),rogue=('#8d2340','#2c2634','#b9bccb'),mage=('#2f56c4','#22284e','#e2b04c'),warlock=('#4a2a66','#1d1428','#8d86a0'),priest=('#f6f0e2','#b7a98c','#e8b648'),druid=('#5f8f3a','#3f2c1e','#c9a860'),shaman=('#2f8f9c','#40291d','#e6d8b8'))[trade]]
    has=lambda *n:any(q.name.rstrip('~') in n for q in PIECES)
    if not has('cape'):
        n=len(PIECES);capes(b,main,dark,clasps=False)
        for q in PIECES[n:]:
            if q.mat=='gold':q.col=q.col*0+rim
    if trade in('warrior','paladin','shaman'):
        IR=IRN*1.15 if trade!='shaman' else hexc('#8a5a34');c=b.j['head']+V(0,-.02,.15);dome(b,'helm','metal' if trade!='shaman' else 'leather',c,V(0,.05,1),V(0,-1,0),(.150,.175,.175),IR,HD,1.62,32,12,None,rim,.012)
        tube(b,'ridge','gold',[c+V(0,-.175*math.cos(t),.175*math.sin(t)+.004) for t in np.linspace(.05,2.9,18)],.013,rim,HD,n=7)
        for q in(-1,1):blade(b,'cheek','metal' if trade!='shaman' else 'leather',[c+V(q*(.135-.02*u),-.075-.03*u,.02-.17*u) for u in np.linspace(0,1,7)],.050,IR*.95,HD,V(q,-.4,0),.25,5)
        if trade=='warrior':blade(b,'nose','metal',[c+V(0,-.180,.03-.13*u) for u in np.linspace(0,1,5)],.020,IR*1.1,HD,V(0,-1,0),.4,5)
        if trade=='paladin':sunmark(b,c+V(0,-.178,.045),.060,HD,BRZ*1.1,8)
        if trade=='shaman':
            for q in(-1,1):tube(b,'horn','leather',bend_(c+V(q*.12,0,.09),c+V(q*.30,-.02,.10),c+V(q*.27,-.06,.30)),.036,hexc('#e6d8b8'),HD,n=8,taper=lambda t:1.15-1.05*t)
            clasp(b,c+V(0,-.172,.06),hexc('#6ff0ff',1.35),HD,.032)
    elif not has('hood','hoodrim') and not any(q.w[:,2].mean()>.6 for q in PIECES if q.name!='skin'):
        hood(b,main,rim,trimm='gold',peak=.05)
    if trade not in('warrior','paladin','shaman'):blob(b,'shroud','cloth',b.j['head']+V(0,.012,.13),(.118,.120,.150),dark*.35,HD,18,12)
    if trade=='rogue':cap_(b,'L',(1.0,.88,.78),hexc('#5a5064'),rim,'leather')
    if trade in('mage','warlock'):
        for q in PIECES:
            if q.name.rstrip('~') in('foot','boot','cuff'):q.col=q.col*2.4
settle();bulk(b,HEFT)
I=BONES.index;hip=b.j['legL'][2];sh=b.j['armL'][2]
BACK={'cape','capehem','scaleleaf','strand','hangroot','halo','tracery','bracket','ray','rayin','rayout','boss','moon','moonrim','hung','disc','discin','discrim','beam','ribbon','ribrim','spine','spineglow'};WAIST={'belt','beltrim','sash','sashend','sashrim','buckle','pin','stud','pouch','flap','rope','clasp','cord','tassel','satchel','bag','chart','ribbon','tail','setting','gem','root','locket','sheath','chape','guard','grip','pommel','flame','roof','base','bar','chain','ring'};SHO={'pauldron','lame','lion','stump','rings','shelf','shelfrim','cap','stalk','gill','spot','owl','owlbreast','owlhead','owlwing','disc','lid','tuft','beak','grip','petal','petalrim','heart','bedroll','spiral','rollstrap','mapcase','casecap','plinth','scroll','finial','splint','thorn','spur','fang','throat'}
def slot(q):
    n=q.name.rstrip('~').replace('_rim','').replace('_hem','');w=q.w.mean(0);z=q.p[:,2].mean();y=q.p[:,1].mean();arm=w[I('armL')]+w[I('armR')];hand=w[I('handL')]+w[I('handR')]+w[I('elbowL')]+w[I('elbowR')];x=abs(q.p[:,0].mean())
    if n in('jerkin','shirt') or n[:6]=='jerkin' or n[:5]=='shirt':return 'chest'
    if n=='couter':return 'hands'
    if new:
        if n in('cape','capehem') or (n in('halo','ray') and y>.05):return 'back'
        if n in('hooddrop','dropped','hoodfold') :return 'left out'
        if n[:10]=='sleeveroll' or n=='satchel' or (n in('gem','setting') and x>.2 and z<hip+.2):return 'left out'
        if n in('skull','jaw','socket','vial','cork'):return 'waist'
        if n in('strand','leaf','vein','fang','cord','bead'):return 'feet' if w[I('shinL')]+w[I('shinR')]>.5 else 'shoulders' if arm>.2 else 'chest' if z>sh-.35 else 'legs'
        if n in('stole','stolerim','book','page','pages'):return 'legs'
        if n in('mantlecape','mantlehem','mantleneck'):return 'chest'
    if n in('mantlecape','mantlehem','mantleneck') and kind=='robe_fine':return 'left out'
    if n in('corner','lock') and z<hip+.2 or (kind=='robe_fine' and n in('gem','setting') and x>.2 and z<hip+.12):return 'legs'
    if n in('vein','leaf') and y>.06 and x<.36:return 'back'
    if n=='thorn' and x<.3 and hip+.1<z<sh+.06:return 'chest'
    if w[2]>.55:return 'head'
    if n in BACK and y>.05:return 'back'
    if hand>.55:return 'hands'
    if w[I('ankleL')]+w[I('ankleR')]>.5 or n in('boot','cuff','bootstrap','greave') or w[I('shinL')]+w[I('shinR')]>.8:return 'feet'
    if arm>.2 and n not in('sleeve','bstrap','yoke','mantlecape','mantlehem'):return 'shoulders'
    if n in SHO and x>.12 and z>sh-.25:return 'shoulders'
    if n in WAIST and (hip-.09 if n[:4]!='sash' else hip-.4)<z<hip+.13:return 'waist'
    if w[I('legL')]+w[I('legR')]+w[I('shinL')]+w[I('shinR')]>.25 or n in('robe','robehem','robeband','tailcoat','tailrim','tailseam','fauld','tab','tabrim') or z<hip-.05:return 'legs'
    return 'chest'
G={k:[] for k in('head','shoulders','chest','hands','waist','legs','feet','back')}
objs=show(PIECES)
for q,o in zip(PIECES,objs):
    k=slot(q);one=k in('shoulders','hands') and q.p[:,0].mean()<0
    o['slot']=k if not one else k+'R';G.setdefault(o['slot'],[]).append(o);o.hide_render=True
print({k:len(v) for k,v in G.items()})
if len(sys.argv)>2:
    for k in sys.argv[2:]:print('NAMES',k,sorted({(o.name.split('.')[0],round(float(np.mean([v.co.x for v in o.data.vertices])),2),round(float(np.mean([v.co.z for v in o.data.vertices])),2)) for o in G[k]}))
    sys.exit()
P=bpy.context.scene;P.render.engine='CYCLES';P.cycles.samples=20;P.cycles.use_denoising=True;P.render.resolution_x=P.render.resolution_y=S;P.render.film_transparent=True;P.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');P.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.5,.62,1);w.node_tree.nodes['Background'].inputs[1].default_value=.34
def sun(rot,e,c):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=c;l.angle=.12;o=bpy.data.objects.new('s',l);o.rotation_euler=[math.radians(r) for r in rot];P.collection.objects.link(o)
sun((44,0,34),4.7,(1,.92,.78));sun((-62,0,-25),4.2,(.55,.78,1))
cm=bpy.data.cameras.new('c');cm.type='ORTHO';co=bpy.data.objects.new('c',cm);P.collection.objects.link(co);P.camera=co
view=dict(head=(24,6),shoulders=(38,14),chest=(14,3),hands=(62,8),waist=(18,16),legs=(20,4),feet=(48,14),back=(196,6))
out=Image.new('RGB',(168*4,168*2));glow={'sunlion':(120,52,18),'winterglass':(20,70,120),'wayfarer':(18,62,92),'copperthorn':(48,84,30),'wildroot':(84,70,22)}.get(kind,(24,48,104))
for i,k in enumerate(('head','shoulders','chest','hands','waist','legs','feet','back')):
    g=G[k]
    if not g:print('EMPTY',k);continue
    if k=='shoulders' and kind=='wayfarer':g=G['shouldersR'];view[k]=(-32,8)   # the lantern is the thing to want
    if k=='shoulders' and kind=='leather_fine':view[k]=(4,10)
    if k=='feet':g=[o for o in g if np.mean([v.co.x for v in o.data.vertices])>0]
    for o in g:o.hide_render=False
    if k=='legs' and new:
        import bmesh
        for o in g:
            B=bmesh.new();B.from_mesh(o.data);bmesh.ops.delete(B,geom=[v for v in B.verts if v.co.z>hip+.11],context='VERTS');B.to_mesh(o.data);B.free()
        g=[o for o in g if len(o.data.vertices)>3]
    if k=='hands':
        import bmesh
        for o in g:
            B=bmesh.new();B.from_mesh(o.data);bmesh.ops.delete(B,geom=[v for v in B.verts if v.co.x<.12],context='VERTS');B.to_mesh(o.data);B.free()
        g=[o for o in g if len(o.data.vertices)>3]
    y,p=[math.radians(a) for a in view[k]];d=Vector((math.sin(y)*math.cos(p),-math.cos(y)*math.cos(p),math.sin(p)));rot=(-d).to_track_quat('-Z','Y');R=np.array(rot.to_matrix())
    pts=np.concatenate([np.array([v.co[:] for v in o.data.vertices]) for o in g])@R;e=0 if k in('head','hands','back') else .5;lo,hi=np.percentile(pts,e,axis=0),np.percentile(pts,100-e,axis=0);c=(lo+hi)/2;cm.ortho_scale=max(hi[0]-lo[0],hi[1]-lo[1])*1.10
    co.rotation_euler=rot.to_euler();co.location=Vector(R@c)+d*4;P.render.filepath='/tmp/work/out/_tile-'+kind+'.png';bpy.ops.render.render(write_still=True)
    im=Image.open(P.render.filepath).convert('RGBA');a=im.getchannel('A')
    q=np.asarray(im.convert('RGB')).astype(float)/255;am=np.asarray(a).astype(float)[...,None]/255
    def soft(v,r):return np.asarray(Image.fromarray((np.clip(v,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
    lum=(q*am).mean(-1);wide=soft(lum,14)/np.maximum(soft(am[...,0],14),.05);near_=soft(lum,2.2)/np.maximum(soft(am[...,0],2.2),.05)
    gain=1+(lum-wide)*1.1+(lum-near_)*1.6;q=q*np.clip(gain,.45,1.7)[...,None]
    edge=np.clip(soft(am[...,0],3)*2-1,0,1)[...,None];q=q*(.62+.38*edge)
    fall=np.linspace(1.10,.80,S)[:,None,None];q=q*fall*np.array([1,.97+.0,1.0]);im=Image.fromarray((np.clip(q,0,1)*255).astype('u1'))
    yy,xx=np.mgrid[0:S,0:S]/S-.5;r=np.clip(1-np.hypot(xx,yy)*1.55,0,1)[...,None]**1.2;bg=np.array([5,9,22])*(1-r)+np.array(glow)*r;T=Image.fromarray(bg.astype('u1'))
    sh_=Image.new('L',(S,S));sh_.paste(a.filter(ImageFilter.GaussianBlur(9)),(5,9));T=Image.composite(Image.new('RGB',(S,S),(1,2,8)),T,sh_.point(lambda v:int(v*.8)))
    rim=a.filter(ImageFilter.MaxFilter(5));T.paste((4,5,14),(0,0),rim);T.paste(im.convert('RGB'),(0,0),a)
    x=np.asarray(T)/255.;x=np.clip((x-.5)*1.10+.52,0,1);m=x.mean(-1,keepdims=True);x=np.clip(m+(x-m)*1.18,0,1);T=Image.fromarray((x*255).astype('u1')).resize((168,168),Image.LANCZOS)
    out.paste(T,(i%4*168,i//4*168))
    for o in g:o.hide_render=True
# Boots hide under a robe, so the sculpt's are plain. The picture borrows the scout's, recoloured.
if kind in('robe_fine','winterglass'):
    t=np.asarray(Image.open('/tmp/work/out/icons-wayfarer.png').crop((336,168,504,336))).astype(float)/255;l=t.mean(-1,keepdims=True);hi,lo=t.max(-1,keepdims=True),t.min(-1,keepdims=True);st=(hi-lo)/(hi+.001)
    gold=np.clip((hi-.45)*5,0,1)*np.clip((st-.4)*5,0,1)*(t[...,:1]>t[...,2:]);blue=(t[...,2:]>t[...,:1]+.02)
    main,band,trim=((.20,.18,.56),(.42,.36,.86),None) if kind=='robe_fine' else ((.16,.27,.58),(.34,.52,.86),(.86,.92,1.))
    up=lambda c:np.clip(np.array(c)*l/.26,0,1)
    back=blue&(l<.16);r=np.where(blue&~back,up(band)*.7,up(main));r=np.where(back,t,r);r=r*(1-gold)+(t if trim is None else np.clip(np.array(trim)*l/.52,0,1))*gold
    out.paste(Image.fromarray((np.clip(r,0,1)*255).astype('u1')),(336,168))
# Browns and greens go muddy at button size, so lift the lit parts and leave the backdrop dark.
if kind not in('robe_fine','sunlion'):
    x=np.asarray(out).astype(float)/255;m=x.max(-1,keepdims=True);x=x*(1+.55*np.clip((m-.14)/.2,0,1)*(1-m));out=Image.fromarray((np.clip(x,0,1)*255).astype('u1'))
out.save(f'/tmp/work/out/icons-{kind}.webp',quality=88,method=6);out.save(f'/tmp/work/out/icons-{kind}.png')
