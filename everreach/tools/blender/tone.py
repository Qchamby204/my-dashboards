import bpy,numpy as np
def px(im):a=np.empty(im.size[0]*im.size[1]*4,'f4');im.pixels.foreach_get(a);return a.reshape(-1,4)
def put(im,a):im.pixels.foreach_set(a.ravel());im.update();im.pack()
def tone(mat,gamma=1,gain=1,rough=(.34,1),metal=.45,glow=None,strength=1.):
    nt=mat.node_tree;p=nt.nodes['Principled BSDF'];c=p.inputs['Base Color'].links[0].from_node.image;s=p.inputs['Roughness'].links[0].from_node;r=s.inputs[0].links[0].from_node.image
    a=px(c);src=a.copy();a[:,:3]=np.clip(a[:,:3]**gamma*gain,0,1);put(c,a)
    b=px(r);b[:,0]=1;b[:,1]=np.clip(b[:,1],*rough);b[:,2]*=metal;put(r,b)
    if glow is not None:
        m=glow(src)[:,None];e=bpy.data.images.new(mat.name+'_e',*c.size);z=np.ones_like(src);z[:,:3]=src[:,:3]*m;put(e,z);n=nt.nodes.new('ShaderNodeTexImage');n.image=e;nt.links.new(n.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=strength
