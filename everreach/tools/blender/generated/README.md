# Generated models

Bodies and creatures that start as one picture turned into a dense 3D shape, then get slimmed and fitted to the game's own joints here.

1. `body.py RAW NAME TURN HEIGHT TRIS [size]` slims the shape, repaints it at one picture and draws measuring views. People: `-90 2.0 22000`. Creatures: `0 2.0 12600`.
2. `bindh.py NAME-gen OUT` fits a person to the hero's joints. `bodies.json` holds what is particular to each. It cuts the head at the collar, lets cloth follow the legs, closes the fists and marks skin in the red channel of the shine picture (0 is skin, tinted per ancestry).
3. `bindb.py NAME` fits a creature. `beasts.json` holds its joints. On four legs all hips must sit .012 below the body joint, or it floats.
4. `PACK=/tmp/pack node tools/pack.mjs in.glb out.glb --tris 21000 --loose .08 --tear 1` (creatures 12000). `--tear` needs meshoptimizer 0.25.

5. `seta.sh SET-KIND` makes one weapon file from `s3/<set>-<shape>.glb` through `arm.py` (kinds: blade, hammer, axe, staff, knives, bow). The Sunlion blade is saved as `arms-sunlion.glb`.
6. `prop.py` slims still town pieces. `tone.py` holds the colour helpers both use.
7. `cuticons.py IN OUT` cuts 3 by 3 icon pictures into the bag sheets (`items-*.webp`, 4 by 3, ninth picture is the starting weapon).
8. `lods.py` gives every shape two lighter copies cut freely and repainted into a strip of the same picture. They look like the full shape at a third and a tenth of the triangles, where `pack.mjs --loose` smears or flattens colours. `pk.sh NAME FILE TRIS SIZE` runs trim, lods and pack in one go. Use it for anything new.
9. Townsfolk: `"dye":true` in `bodies.json` turns ivory cloth into coat dye (.35 in the red of the shine picture) and turquoise into trim dye (.65). `townwear.js` colours them per town. Pack with `--shine full`, or the dye marks blur and leave pale edges.
10. `hats.py make` cuts the ten hats from three sheets and sits them on the brow; `hats.json` holds each fit. `hats.py look NAME` draws one on a head.
11. Buildings: `hs.sh NAME` slims and paints one (`house.py`), `fit.py` gives it metres (walls inside the town's solid circle, up to a sixth taller), `hp.sh` adds lighter copies, packs it and drops the shine picture.
12. `relall.sh NAME MID FAR` gives a model that is already packed new lighter copies. Every head, outfit, set and creature with one material has been through it.
13. Trees: `tree.py RAW NAME TRIS [gain] [glow]` slims one, stands it on its trunk and leaves out bumps; `tp.sh NAME FILE` adds lighter copies and packs it. `painted` in `groves.js` says how tall each grows and where. Trunks block the way in `world.js` (`tree`), except where `kept` leaves a story spot or a line of sight open.
14. `backs.py NAME [far]` paints the back of a suit that carries something large there (organ pipes), from parts of its own front. Run it after `body.py` and before `bindh.py`. In `bodies.json`, `plate` and `stiff` keep shoulder and back pieces from bending.
15. `forge.py NAME` builds a weapon from parts of the sculpted ones in new colours (`FORGE` lists parts, heights and finish) and draws it. `arm.py NAME` then makes the weapon file and `pk.sh arms-NAME arms-NAME 3800 1024` packs it. `icon.py NAMES` draws the bag pictures.
16. Entrances, lairs and the chest: `hk.sh` runs `haunt.py` (slim, stand on the ground, paint), then lighter copies and packing. `rings.py` measures the solid circles for `gates.js`. Look at a doorway from inside: a hole there needs a plane of light in `haunts.js`.
17. A portrait for every new name in `FILES` of `beasts.js`: seven across in `foes-2.webp`. When a row is added, change the two numbers in `faceOf()`.
18. `armour.py` writes the entries for the ten later sets into `bodies.json`. `bk.sh NAME FAR TOP [FRONT]` paints a back and binds again. `bindh.py` prints TORN with the places that stretch in the test pose.

The scripts expect their working folder at /tmp/hf with an `out` folder, and Blender's Python module (`pip install bpy`). Look at the `-rest` and `-bend` pictures before packing.
16. Named weapon families: one picture with six weapons in a row makes one sculpt (`/tmp/arm/glb/<n>.glb`). `famsplit.py` cuts it into six and holds each family's shield, glow and grip. `arm.py FAMILY-KIND fam` makes the weapon file, `pk.sh` packs it, `famicon.py FAMILY` draws the six bag pictures.
