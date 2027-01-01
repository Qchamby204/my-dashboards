# python backs.py NAME : a sculpt made from one picture is plain behind, and the back is what players see. Runs after body.py and before
# bindh.py. Thin things at the back take the painting of their own front, and each set gets its emblem. NAME without -w picks the plan.
import sys;sys.path.insert(0,'/tmp/hf')
from gen import *;from tone import px,put
from PIL import Image,ImageDraw,ImageFilter
name=sys.argv[1];plan=name.replace('-w','').replace('set-','').replace('-gen','')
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
put(im,A.reshape(-1,4));bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/hf/out/{name}.blend')
span=2.1;view(f'/tmp/hf/out/{name}-back.png',o,((180,8),(145,10)),700,(0,0,1),span)
