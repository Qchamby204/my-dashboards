# python backs.py NAME : a sculpt made from one picture is plain behind, and the back is what players see. Runs after body.py and before
# bindh.py. Thin things at the back take the painting of their own front, and each set gets its emblem. NAME without -w picks the plan.
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import px,put
from PIL import Image,ImageDraw,ImageFilter
name=sys.argv[1];plan=name[4:-4].removesuffix('-w')
bpy.ops.wm.open_mainfile(filepath=f'/tmp/hf/out/{name}.blend');o=bpy.data.objects['Body'];me=o.data
im=[n for n in me.materials[0].node_tree.nodes if n.type=='TEX_IMAGE' and n.image.name.endswith('_c')][0].image;A=px(im);W,H=im.size;A=A.reshape(H,W,4)
c=co(o);U=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].data.foreach_get('uv',U);U=U.reshape(-1,2)*[W,H]
P=np.full((H,W,3),9,'f4');N=np.zeros((H,W,3),'f4')
for p in me.polygons:
    t=U[list(p.loop_indices)][:3];q=c[list(p.vertices)][:3];lo=np.maximum(np.floor(t.min(0)).astype(int)-2,0);hi=np.minimum(np.ceil(t.max(0)).astype(int)+3,[W,H])
    d=(t[1,1]-t[2,1])*(t[0,0]-t[2,0])+(t[2,0]-t[1,0])*(t[0,1]-t[2,1])
    if abs(d)<1e-6:continue
    X,Y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5)
    a=((t[1,1]-t[2,1])*(X-t[2,0])+(t[2,0]-t[1,0])*(Y-t[2,1]))/d;b=((t[2,1]-t[0,1])*(X-t[2,0])+(t[0,0]-t[2,0])*(Y-t[2,1]))/d;g=1-a-b
    s=np.minimum(np.minimum(a,b),g);size=max(np.ptp(t[:,0]),np.ptp(t[:,1]),1);m=s>-1.6/size
    o_=(P[lo[1]:hi[1],lo[0]:hi[0],0]>8)|(s>=0);m&=o_
    P[lo[1]:hi[1],lo[0]:hi[0]][m]=(a[...,None]*q[0]+b[...,None]*q[1]+g[...,None]*q[2])[m];N[lo[1]:hi[1],lo[0]:hi[0]][m]=p.normal
x,y,z=P[...,0],P[...,1],P[...,2];back=(N[...,1]>.15)&(x<8)
def front(far,res=1400):
    """The painting of everything further back than `far`, seen from the front with the body out of the way."""
    only(o);bpy.ops.object.duplicate();q=bpy.context.object;bm=bmesh.new();bm.from_mesh(q.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().y<far],context='FACES');bm.to_mesh(q.data);bm.free();o.hide_render=True
    m=bpy.data.materials.new('flat');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();e=nt.nodes.new('ShaderNodeEmission');t=nt.nodes.new('ShaderNodeTexImage');t.image=im;u=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(t.outputs[0],e.inputs[0]);nt.links.new(e.outputs[0],u.inputs[0]);q.data.materials.clear();q.data.materials.append(m)
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=4;S.cycles.device='CPU';S.cycles.use_denoising=False;S.view_settings.view_transform='Standard';S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=res
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);cam.data.type='ORTHO';cam.data.ortho_scale=2.1;cam.location=(0,-5,1);cam.rotation_euler=(math.pi/2,0,0);S.camera=cam;S.render.filepath=V_;bpy.ops.render.render(write_still=True)
    a=np.asarray(Image.open(V_).convert('RGBA')).astype('f4')/255;bpy.data.objects.remove(q);bpy.data.objects.remove(cam);o.hide_render=False;S.render.film_transparent=False;return a
def at(pic,x,z):r=pic.shape[0];i=np.clip(((x/2.1+.5)*r).astype(int),0,r-1);k=np.clip(((.5-(z-1)/2.1)*r).astype(int),0,r-1);return pic[k,i]
def stamp(pic,x0,x1,z0,z1,m):
    """Lays a picture with see-through parts on the back. It is drawn as somebody behind would see it."""
    w,h=pic.size;a=np.asarray(pic).astype('f4')/255;u=1-(x-x0)/(x1-x0);v=1-(z-z0)/(z1-z0);m=m&(u>=0)&(u<1)&(v>=0)&(v<1);s=a[(v[m]*h).astype(int),(u[m]*w).astype(int)];return m,s
lum=A[...,:3]@np.array([.3,.55,.15],'f4')
if plan=='mothwing':
    far=float(sys.argv[2]) if len(sys.argv)>2 else .05;pic=front(far);m=back&(y>far+.01);s=at(pic,x[m],z[m]);k=s[:,3]>.9;q=A[m];q[k,:3]=np.clip(s[k,:3]*1.1,0,1);A[m]=q;print('wing texels',int(m.sum()),'painted',int(k.sum()))
if plan=='hollowchoir':
    far=float(sys.argv[2]) if len(sys.argv)>2 else .12;z0,z1=[float(v) for v in sys.argv[3:5]] if len(sys.argv)>4 else (1.325,1.475);wide=.43
    # the mouths of the pipes burn on both sides, and the chest that holds them is a keyboard
    pic=front(far);s=at(pic,x,z);teal=(s[...,1]>s[...,0]*1.35)&(s[...,1]>.2)&(s[...,3]>.9);m=(y>far+.03)&(z>z1)&teal&(x<8);A[m,:3]=np.clip(s[m,:3]*1.7+[0,.12,.1],0,1);print('teal',int(m.sum()))
    w,h=1720,300;k=Image.new('RGBA',(w,h),(18,16,22,255));d=ImageDraw.Draw(k);n=29
    for i in range(n):d.rounded_rectangle((i*w/n+3,8,(i+1)*w/n-3,h-10),8,fill=(236,228,208,255));d.rectangle((i*w/n+3,h-46,(i+1)*w/n-3,h-16),fill=(196,184,160,255))
    for i in range(n-1):
        if i%7 in(0,1,3,4,5):d.rounded_rectangle(((i+.68)*w/n,8,(i+1.32)*w/n,h*.6),6,fill=(26,22,30,255))
    m,s=stamp(k,-wide,wide,z0,z1,(N[...,1]>.6)&(y>far+.1));A[m,:3]=s[:,:3]*(.75+.25*lum[m]/max(np.median(lum[m]),.01))[:,None].clip(.7,1.15);print('keys',int(m.sum()))
if plan=='bellringer':
    zc=float(sys.argv[2]) if len(sys.argv)>2 else .98;w=900;k=Image.new('RGBA',(w,w),(0,0,0,0));d=ImageDraw.Draw(k);g=(240,190,92,255);e=(250,226,170,255)
    d.ellipse((30,30,w-30,w-30),outline=g,width=26);d.ellipse((72,72,w-72,w-72),outline=e,width=8)
    for i in range(24):
        a=i*math.pi/12;r0,r1=w*.435,w*.475;d.line((w/2+r0*math.cos(a),w/2+r0*math.sin(a),w/2+r1*math.cos(a),w/2+r1*math.sin(a)),fill=e,width=8)
    body=[];
    for i in range(41):
        t=i/40;body.append((w/2+(.115+.075*t+.13*t**6)*w,(.26+.40*t)*w))
    d.polygon(body+[(w-p[0],p[1]) for p in body[::-1]],fill=g);d.pieslice((w*.385,w*.17,w*.615,w*.37),180,360,fill=g);d.ellipse((w*.46,w*.125,w*.54,w*.205),outline=g,width=18)
    d.rounded_rectangle((w*.16,w*.655,w*.84,w*.70),16,fill=e);d.ellipse((w*.44,w*.70,w*.56,w*.80),fill=g);d.line((w*.33,w*.56,w*.67,w*.56),fill=(150,60,36,255),width=14);d.line((w*.375,w*.36,w*.625,w*.36),fill=(150,60,36,255),width=12)
    r=.19;m,s=stamp(k.filter(ImageFilter.GaussianBlur(1.5)),-r,r,zc-r*1.05,zc+r*1.05,back&(y>.1));f=s[:,3:]*.95;sh=(lum[m]/max(np.median(lum[m]),.01)).clip(.5,1.4)[:,None];A[m,:3]=A[m,:3]*(1-f)+np.clip(s[:,:3]*sh,0,1)*f;print('emblem',int(m.sum()))
def star(d,cx,cy,r,c,w=None,n=4):
    """A long thin star: n points, every second one shorter."""
    q=[]
    for i in range(n*4):
        a=i*math.pi/(n*2)-math.pi/2;l=r*(1 if i%(4)==0 else .5 if i%4==2 else .1);q.append((cx+l*math.cos(a),cy+l*math.sin(a)))
    d.polygon(q,fill=c)
def warm(m,to,gain=1.15,floor=.55):
    """Bright parts take one strong colour, so they are the ones that glow."""
    l=A[...,:3].max(-1);m=m&(l>floor)&(x<8);A[m,:3]=np.clip(np.array(to,'f4')*(l[m]*gain)[:,None],0,1);print('warm',int(m.sum()))
def lay(k,x0,x1,z0,z1,m,soft=0,shade=.6):
    """Draws k on the cloth, keeping the folds underneath."""
    m,s=stamp(k.filter(ImageFilter.GaussianBlur(soft)) if soft else k,x0,x1,z0,z1,m);f=s[:,3:];sh=((lum[m]/max(np.median(lum[m]),.01)).clip(.4,1.6)**shade)[:,None];A[m,:3]=A[m,:3]*(1-f)+np.clip(s[:,:3]*sh,0,1)*f;print('laid',int(m.sum()))
if plan=='eclipse':
    far,zc,r=[float(v) for v in sys.argv[2:5]] if len(sys.argv)>4 else (.1,1.645,.225);gold=(1,.80,.40)
    warm((y>far)&(z>zc-.42)&(x**2+(z-zc)**2>(r*.9)**2),gold,1.2,.5);warm((x.__abs__()<.095)&(y<-.1)&(z>1.2)&(z<1.5),gold,1.2,.6);warm((z<1.02)&(A[...,0]>A[...,2]*1.1),gold,1.2,.72)
    w=1200;k=Image.new('RGBA',(w,w),(0,0,0,0));d=ImageDraw.Draw(k);d.ellipse((0,0,w-1,w-1),fill=(14,9,24,255))
    for i,cc in enumerate(((60,34,92,255),(120,70,120,255),(214,140,84,255),(255,206,112,255))):
        q=40+i*16;d.ellipse((q,q,w-q,w-q),outline=cc,width=18)
    d.ellipse((118,118,w-118,w-118),fill=(7,5,13,255));d.pieslice((118,118,w-118,w-118),200,250,fill=(7,5,13,255))
    for i in range(12):
        a=i*math.pi/6;R=w*.335;star(d,w/2+R*math.cos(a),w/2+R*math.sin(a),46 if i%3==0 else 22,(255,214,128,255))
    lay(k,-r,r,zc-r,zc+r,(N[...,1]>.15)&(y>far)&(x<8),1.5,.15)
    # the night sky on the cloak
    import random;R=random.Random(9);w,h=1100,1100;k=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(k);g=(255,206,112,255);t=(214,170,120,150)
    big=[(.5,.20,74),(.30,.36,40),(.70,.34,44),(.20,.60,52),(.42,.56,36),(.62,.60,58),(.82,.62,38),(.34,.80,46),(.56,.84,34),(.76,.84,50)]
    for a,b in((0,1),(0,2),(1,3),(1,4),(2,5),(2,6),(4,5),(3,7),(5,8),(5,9)):d.line((big[a][0]*w,big[a][1]*h,big[b][0]*w,big[b][1]*h),fill=t,width=4)
    for i in range(150):
        q=R.choice((2,3,3,4,6));u,v=R.random()*w,R.random()*h;d.ellipse((u-q,v-q,u+q,v+q),fill=(255,214,140,R.choice((120,180,255))))
    for a,b,q in big:star(d,a*w,b*h,q,g)
    lay(k,-.5,.5,.2,zc-r*1.15,(N[...,1]>.1)&(y>far-.06)&(x<8),.8,.3)
def recloth(m,to):
    l=lum[m];A[m,:3]=np.clip(np.array(to,'f4')*((l/max(np.median(l),.01)).clip(.45,1.5)**.75)[:,None],0,1)
def crumbs(least):
    bm=bmesh.new();bm.from_mesh(me);seen=set();gone=[];at_={}
    for v in bm.verts:at_.setdefault(tuple(round(q,4) for q in v.co),[]).append(v)
    for v in bm.verts:
        if v in seen:continue
        isle=[v];seen.add(v)
        for a in isle:
            for b in [e.other_vert(a) for e in a.link_edges]+at_[tuple(round(q,4) for q in a.co)]:
                if b not in seen:seen.add(b);isle.append(b)
        if len(isle)<least:gone+=isle
    bmesh.ops.delete(bm,geom=gone,context='VERTS');bm.to_mesh(me);bm.free();print('warm crumbs',len(gone))
def tone_up(m,ch,ratio,floor,to,gain=1.25):
    """Parts already lit in one colour, made strong enough to glow in the game."""
    q=A[...,:3];o1,o2=[q[...,i] for i in range(3) if i!=ch];warm(m&(q[...,ch]>=np.maximum(o1,o2))&(q[...,ch]>ratio*np.minimum(o1,o2))&(q[...,ch]>floor),to,gain,floor)
def sheet(w=1100,h=1100):k=Image.new('RGBA',(w,h),(0,0,0,0));return k,ImageDraw.Draw(k)
def bolt(d,x,y,a,l,w,c,R,deep=0):
    """A crooked line of lightning with branches."""
    n=max(3,int(l/46));p=[(x,y)]
    for i in range(n):a2=a+R.uniform(-.7,.7);x+=l/n*math.cos(a2);y+=l/n*math.sin(a2);p.append((x,y));
    for i in range(n):
        d.line((*p[i],*p[i+1]),fill=c,width=max(2,int(w*(1-i/n*.7))));d.ellipse((p[i+1][0]-w*.3,p[i+1][1]-w*.3,p[i+1][0]+w*.3,p[i+1][1]+w*.3),fill=c)
        if deep<2 and i and R.random()<.5:bolt(d,*p[i],a+R.choice((-1,1))*R.uniform(.5,1),l*.42,w*.55,c,R,deep+1)
def halo(k,c,r=14,f=.8):
    g=k.filter(ImageFilter.GaussianBlur(r));a=np.asarray(g).copy();a[...,:3]=c;a[...,3]=np.clip(a[...,3]*f*1.6,0,255);o=Image.fromarray(a);o.alpha_composite(k);return o
import random
R=random.Random(4);front_=(N[...,1]<.6)&(x<8);X=np.abs(x);cape=(N[...,1]>.1)&(x<8)
far=float(sys.argv[2]) if len(sys.argv)>2 else .03;top=float(sys.argv[3]) if len(sys.argv)>3 else 1.5
if plan=='gravetoll':
    e=(1,.42,.1);tone_up(front_&(y<-.1)&((z>1.62)&(X<.13)|(X<.22)&(z>1.3)&(z<1.66)),0,1.9,.3,e,1.5)
    k,d=sheet();c=(226,112,40,255);i_=(120,112,104,255);w=1100
    body=[(w/2+(.10+.07*t+.10*t**5)*w,(.20+.38*t)*w) for t in [i/30 for i in range(31)]]
    d.polygon(body+[(w-p[0],p[1]) for p in body[::-1]],fill=(34,32,36,255),outline=i_,width=10);d.pieslice((w*.4,w*.11,w*.6,w*.29),180,360,fill=(34,32,36,255),outline=i_,width=10);d.ellipse((w*.465,w*.05,w*.535,w*.12),outline=i_,width=12)
    d.rounded_rectangle((w*.21,w*.575,w*.79,w*.615),14,fill=i_);d.ellipse((w*.45,w*.62,w*.55,w*.71),fill=i_)
    d.line((w*.34,w*.50,w*.66,w*.50),fill=i_,width=8);bolt(d,w*.47,w*.2,1.5,w*.34,16,c,R);bolt(d,w*.5,w*.78,1.57,w*.18,10,c,R)
    lay(halo(k,(160,60,20),8,.35),-.3,.3,top-.75,top-.1,cape&(y>far),1)
if plan=='drownedking':
    e=(.16,1,.86);tone_up(x<8,1,1.9,.3,e,1.5)
    k,d=sheet();c=(120,222,200,255);p=(96,142,134,255);w=1100
    d.polygon([(w*.24,w*.40),(w*.20,w*.14),(w*.34,w*.27),(w*.42,w*.08),(w*.5,w*.25),(w*.58,w*.08),(w*.66,w*.27),(w*.80,w*.14),(w*.76,w*.40)],fill=(20,44,44,255),outline=p,width=12);d.rectangle((w*.24,w*.40,w*.76,w*.46),fill=p)
    for q in(.33,.5,.67):d.ellipse((w*(q-.022),w*.408,w*(q+.022),w*.452),fill=c)
    for j in range(4):
        pts=[(w*(.16+.68*i/60),w*(.56+j*.085+.018*math.sin(i/60*math.pi*6+j))) for i in range(61)];d.line(pts,fill=(*p[:3],230-j*45),width=12)
    for q in(.2,.8):d.line([(w*(q+.03*math.sin(i/5)),w*(.40-.012*i)) for i in range(4)],fill=c,width=7)
    lay(halo(k,(40,120,110),9,.35),-.31,.31,top-.62,top-.0,cape&(y>far),1)
if plan=='stormshard':
    e=(.42,.70,1);tone_up((y<-.12)&(X<.26)&(z>1.1)&(z<1.9),2,1.6,.45,e,1.4);f=float(sys.argv[4]) if len(sys.argv)>4 else -.335
    warm((y<f)&(z>1.15)&(z<1.6)&(X<.24),e,1.9,.06)
    k,d=sheet();c=(150,205,255,255);w=1100
    bolt(d,w*.5,w*.02,1.5,w*.95,26,c,R);bolt(d,w*.44,w*.1,2.2,w*.5,14,c,R);bolt(d,w*.56,w*.1,.95,w*.5,14,c,R)
    lay(halo(k,(60,120,230),16,.7),-.42,.42,.25,top,cape&(y>far),.8,.2)
if plan=='duskwing':
    e=(.55,1,.55);tone_up(x<8,1,1.12,.5,e,1.2)
    recloth(cape&(y>far),(.27,.17,.34));k,d=sheet(1400,1400);w=1400;g=(168,240,170,255)
    for s in(-1,1):
        for cx,cy,r in((.135,.30,.082),(.375,.70,.062)):
            q=(w*(.5+s*cx),w*cy);rr=r*w
            for f,cc in((1,(30,18,40,255)),(.84,(118,72,150,255)),(.66,(24,16,32,255)),(.48,g),(.3,(18,14,26,255))):d.ellipse((q[0]-rr*f,q[1]-rr*f*1.15,q[0]+rr*f,q[1]+rr*f*1.15),fill=cc)
            d.ellipse((q[0]-rr*.2-s*rr*.1,q[1]-rr*.42,q[0]+rr*.05-s*rr*.1,q[1]-rr*.15),fill=(240,255,240,255))
        for j in range(6):
            a=.25+j*.2;d.line([(w*(.5+s*(.03+t*.5*math.sin(a))),w*(.04+t*.98*math.cos(a))) for t in [i/12 for i in range(13)]],fill=(96,62,124,190),width=7)
        for j in range(9):
            u=.05+j*.05;d.ellipse((w*(.5+s*u)-13,w*.93-13,w*(.5+s*u)+13,w*.93+13),fill=(*g[:3],210))
    d.ellipse((w*.44,w*.10,w*.56,w*.22),fill=g);d.ellipse((w*.465,w*.085,w*.585,w*.205),fill=(46,34,58,255))
    lay(k,-.56,.56,.08,top,cape&(y>far),1,.35)
def dial(k,d,c,hands=(1.9,-.55)):
    w=k.size[0];q=w/2;d.ellipse((8,8,w-8,w-8),fill=(18,20,30,255),outline=(150,158,176,255),width=26);d.ellipse((66,66,w-66,w-66),outline=c,width=12)
    for i in range(12):a=i*math.pi/6;r0=w*(.30 if i%3==0 else .35);d.line((q+r0*math.cos(a),q+r0*math.sin(a),q+w*.415*math.cos(a),q+w*.415*math.sin(a)),fill=c,width=22 if i%3==0 else 10)
    for a,l,t in((hands[0],.24,26),(hands[1],.33,16)):d.line((q,q,q+w*l*math.cos(a),q+w*l*math.sin(a)),fill=(226,232,244,255),width=t)
    d.ellipse((q-28,q-28,q+28,q+28),fill=c)
if plan=='lasthour':
    e=(.22,.52,1);tone_up((X<.1)&(y<0),2,1.45,.3,e,1.5);k,d=sheet(800,800);dial(k,d,(90,170,255,255));r=.155 if '-w' not in name else .112;zc=float(sys.argv[3]) if len(sys.argv)>3 else 1.36
    lay(k,-r,r,zc-r,zc+r,(N[...,1]>.25)&(y>far),1,.25)

if plan=='warhorn':
    e=(1,.12,.08);tone_up((y<-.12)&(X<.3)&(z>1.2),0,1.7,.22,e,1.9)
    recloth(cape&(y>far)&(z<1.62)&(X<.6)&(A[...,0]>A[...,1]*1.35),(.46,.075,.085));k,d=sheet();b=(22,15,18,255);w=1100;g=(236,70,48,255)
    for s_ in(-1,1):
        P_=lambda u,v:(w*(.5+s_*u),w*v)
        d.polygon([P_(.09,.36),P_(.20,.37),P_(.31,.30),P_(.36,.19),P_(.34,.07),P_(.43,.17),P_(.44,.31),P_(.36,.44),P_(.22,.49),P_(.10,.47)],fill=b)
        d.polygon([P_(0,.33),P_(.12,.35),P_(.17,.46),P_(.15,.60),P_(.09,.66),P_(.07,.80),P_(0,.86)],fill=b)
        d.polygon([P_(.035,.545),P_(.125,.49),P_(.115,.575),P_(.055,.60)],fill=g)
        for q in(.015,.045):d.line([P_(q,.70),P_(q,.80)],fill=(150,34,34,255),width=7)
    lay(k,-.36,.36,top-.82,top-.1,cape&(y>far),1,.3)
if plan=='ashenmaw':
    e=(1,.46,.10);tone_up(x<8,0,2.1,.5,e,1.25)
    k,d=sheet(800,1100);c=(255,140,44,255)
    bolt(d,400,10,1.57,1050,30,c,R)
    for q in(.14,.30,.46,.62):bolt(d,400,1100*q,.35,300,15,c,R);bolt(d,400,1100*q,2.8,300,15,c,R)
    lay(halo(k,(170,40,10),14,.7),-.2,.2,1.06,1.64,(N[...,1]>.2)&(x<8)&(y>far),.8,.15)
    k,d=sheet(1100,500)
    for i in range(16):bolt(d,40+i*68,500,-1.57,150+R.random()*190,13,c,R)
    lay(halo(k,(170,40,10),12,.7),-.4,.4,.2,.56,cape&(y>far)&(z<.56),.8,.2)
if plan=='gravebloom':
    bm=bmesh.new();bm.from_mesh(me);z0,z1=(1.545,1.64) if '-w' not in name else (1.6,1.69)
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if abs(f.calc_center_median().x)>.35 and z0<f.calc_center_median().z<z1],context='FACES');bm.to_mesh(me);bm.free();crumbs(150)
    e=(.50,1,.16);tone_up(x<8,1,1.9,.42,e,1.35);warm((X<.055)&(y<-.15)&(z>top-.13)&(z<top+.09)&(A[...,1]>A[...,0]*1.02),e,1.6,.25)
    k,d=sheet(900,900);c=(150,255,70,255);q=450
    for j in range(5):
        a0=j*2*math.pi/5;d.line([(q+(60+t*330)*math.cos(a0+t*2.3),q+(60+t*330)*math.sin(a0+t*2.3)) for t in [i/24 for i in range(25)]],fill=c,width=16)
    d.polygon([(q,q-120),(q+74,q),(q,q+130),(q-74,q)],fill=(205,255,130,255),outline=(60,120,30,255),width=10)
    lay(halo(k,(60,150,20),14,.6),-.17,.17,top-.19,top+.15,(N[...,1]>.15)&(x<8)&(y>far),1,.3)
if plan=='galetyrant':
    e=(.62,.38,1);tone_up((X<.16)&(y<-.15)|(X>.38)&(z>1.55),2,1.25,.5,e,.92);tone_up(z<1.05,0,1.25,.4,e,1.4)
    k,d=sheet();c=(202,150,255,255);w=1100
    for u,a in((.42,1.9),(.58,1.24),(.30,1.75),(.70,1.39),(.5,1.57)):bolt(d,w*u,w*.02,a,w*(.92 if u!=.5 else .2),22,c,R)
    lay(halo(k,(96,50,220),16,.7),-.5,.5,.2,top,cape&(y>far+.03+np.maximum(0,1.3-z)*.09),.8,.2)

put(im,A.reshape(-1,4));bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/hf/out/{name}.blend')
span=2.1;view(f'/tmp/hf/out/{name}-back.png',o,((180,8),(145,10)),700,(0,0,1),span)
