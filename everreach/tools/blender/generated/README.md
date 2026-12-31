# Generated models

Bodies and creatures that start as one picture turned into a dense 3D shape, then get slimmed and fitted to the game's own joints here.

1. `body.py RAW NAME TURN HEIGHT TRIS [size]` slims the shape, repaints it at one picture and draws measuring views. People: `-90 2.0 22000`. Creatures: `0 2.0 12600`.
2. `bindh.py NAME-gen OUT` fits a person to the hero's joints. `bodies.json` holds what is particular to each. It cuts the head at the collar, lets cloth follow the legs, closes the fists and marks skin in the red channel of the shine picture (0 is skin, tinted per ancestry).
3. `bindb.py NAME` fits a creature. `beasts.json` holds its joints. On four legs all hips must sit .012 below the body joint, or it floats.
4. `PACK=/tmp/pack node tools/pack.mjs in.glb out.glb --tris 21000 --loose .08 --tear 1` (creatures 12000). `--tear` needs meshoptimizer 0.25.

5. `seta.sh SET-KIND` makes one weapon file from `s3/<set>-<shape>.glb` through `arm.py` (kinds: blade, hammer, axe, staff, knives, bow). The Sunlion blade is saved as `arms-sunlion.glb`.
6. `prop.py` slims still town pieces. `tone.py` holds the colour helpers both use.
7. `cuticons.py IN OUT` cuts 3 by 3 icon pictures into the bag sheets (`items-*.webp`, 4 by 3, ninth picture is the starting weapon).

The scripts expect their working folder at /tmp/hf with an `out` folder, and Blender's Python module (`pip install bpy`). Look at the `-rest` and `-bend` pictures before packing.
