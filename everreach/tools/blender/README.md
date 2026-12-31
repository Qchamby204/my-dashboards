Run from /tmp/work (paths are fixed). Needs a Python with bpy 5.3, numpy, pillow, scikit-image, scipy. Body data: CC0 MakeHuman set in the ara3d-data repository (see mh.py).
python art.py                      flat paintings for cloth (colour, glow in alpha)
python make.py NAME TRIS v         sculpt, bake 1024 maps, rig, export out/NAME.glb and preview pictures
PACK=/tmp/pack node everreach/tools/pack.mjs out/NAME.glb models/x.glb --tris N   (1024 colour and glow, 512 bumps and shine)
arms.py shows a sword and shield: grip at 0,0,0, blade up, front is -Y in Blender (+Z in the game). Two joints, handR at x=-1 and handL at x=+1.
kit.py: Piece, patch, tube, blob, blade. sdf.py: Clay sculpting and the Sunlion set. bake.py: bake and rig. Set q.glow=1 on pieces that should glow.
