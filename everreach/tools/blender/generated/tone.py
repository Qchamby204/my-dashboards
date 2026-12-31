import bpy,numpy as np
def px(im):a=np.empty(im.size[0]*im.size[1]*4,'f4');im.pixels.foreach_get(a);return a.reshape(-1,4)
def put(im,a):im.pixels.foreach_set(a.ravel());im.update();im.pack()
def tone(mat,gamma=1,gain=1,rough=(.34,1),metal=.45,glow=None,strength=1.):
    nt=mat.node_tree;p=nt.nodes['Principled BSDF'];c=p.inputs['Base Color'].links[0].from_node.image;s=p.inputs['Roughness'].links[0].from_node;r=s.inputs[0].links[0].from_node.image
    a=px(c);src=a.copy();a[:,:3]=np.clip(a[:,:3]**gamma*gain,0,1);put(c,a)
    b=px(r);b[:,0]=1;b[:,1]=np.clip(b[:,1],*rough);b[:,2]*=metal;put(r,b)
    if glow is not None:
        m=glow(src)[:,None];e=bpy.data.images.new(mat.name+'_e',*c.size);z=np.ones_like(src);z[:,:3]=src[:,:3]*m;put(e,z);n=nt.nodes.new('ShaderNodeTexImage');n.image=e;nt.links.new(n.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=strength
def hues(bands):
    """Which painted colours give light: a list of (hue, tolerance, saturation above, brightness above, amount)."""
    def glow(a):
        q=a[:,:3];mx=q.max(1);mn=q.min(1);d=np.maximum(mx-mn,1e-6);r,g,b=q.T;H=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60;h=np.zeros(len(q))
        for hue,tol,sat,val,amt in bands:h=np.maximum(h,(np.abs((H-hue+180)%360-180)<tol)*(d/np.maximum(mx,.01)>sat)*(mx>val)*amt)
        return h
    return glow
