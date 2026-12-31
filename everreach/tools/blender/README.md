Run from /tmp/work (paths are fixed). Needs a Python with bpy 5.3, numpy, pillow, scikit-image, scipy. Body data: CC0 MakeHuman set in the ara3d-data repository (see mh.py).
python art.py                      flat paintings for cloth (colour, glow in alpha)
python make.py NAME TRIS v         sculpt, bake 1024 maps, rig, export out/NAME.glb and preview pictures
PACK=/tmp/pack node everreach/tools/pack.mjs out/NAME.glb models/x.glb --tris N   (1024 colour and glow, 512 bumps and shine)
arms.py shows a sword and shield: grip at 0,0,0, blade up, front is -Y in Blender (+Z in the game). Two joints, handR at x=-1 and handL at x=+1.
kit.py: Piece, patch, tube, blob, blade. sdf.py: Clay sculpting and the Sunlion set. bake.py: bake and rig. Set q.glow=1 on pieces that should glow.

Creatures: `python beasts.py NAME TRIS` sculpts one from `clay.py`, bakes it to a light shape with two lighter copies, and writes out/NAME.glb. Add `draft` to see the clay alone in 15 seconds. Pack with `--tris 90000 --size 768 --lods 0`, then name the file in `beasts.js`. Joint names (body, head, jaw, tail, foreP, foreshinP, forefootP, hind…) must match `beasts.js`. Work in the game's axes: x side, y up, z forward.

The seven keepers past Sunvale are in `bosses.py`, run the same way: `python bosses.py skeld 12600`. Upright ones use `man()`, which adds knees (`shin`) and elbows (`hand`). Whatever they hold is weighted to one hand. `beasts.js` bends those joints in `flex`.

`echoes.py` sculpts the raid's bosses. `python sheets.py trades trades.webp` and `python sheets.py fish fish.webp` draw the small pictures for the trade, fishing and request screens.
