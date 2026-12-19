# Living islands

Visit the three landmarks per island, found in the settlement, wildlife refuge and outer coastal district. Discovery notes record two local wildlings as seen and give the leading companion one bond point the first time. The animations and attendant paths are presentation-only, and do not use the encounter RNG. The scenery is intentionally placed on open verges without changing collision tiles. The journal under Island notes offers directions and a count of discoveries.

Artwork: original built-in image generation, based on Wildfront's own painted regional asset references. The production prompt requested six separate true-alpha three-quarter-view game dioramas in three columns with matching resting and active variants; detailed hand-painted materials, grounded small footprints, no characters, no text, clear gutters, and a transparent exterior. Per-region pairs:

| Island | Settlement (rest → active) | Wildlife refuge (rest → active) | Coastal vista (rest → active) |
|---|---|---|---|
| Bellhaven | Blossom stall → fountain sprays | Nectar spring → petals and shimmering water | Kite observatory → unfurled sails |
| Coral Key | Pearl kiosk → wheel and water | Coral grotto → bright coral polyps | Scallop observatory → luminous pearl |
| Cinder Cay | Copper forge → sparks and bellows | Hot spring → steam and ripples | Brass dragon valve → heat and steam |
| Fernwild | Leaf-roof book stall → blooming awning | Dew pond → lilies in bloom | Seed tree → opening pods |
| Voltridge | Turbine workbench → illuminated coil | Wind garden → moving turbine and streamers | Crystal collector → electrical arcs |
| Snowcap | Tea booth → warm kettle steam | Ice pond → blue crystal glow | Aurora telescope → prism refraction |
| Gloam Isle | Lantern maker → illuminated glass | Glowcap grotto → bioluminescent caps | Moon arch → glowing crystal basin |
| Sunspire | Spice market → bright awning | Laurel oasis → fountain and lilies | Sundial → golden arm and solar light |

The 48 final transparent WebP cels are stored under virtual paths `living/<island>-<site>-<state>.webp` in the versioned ZIP files `art/living-world-*.zip`, indexed by `art-index.json`. Each resting/active pair shares its scale and ground baseline. Art is loaded lazily with the existing pack loader and supported in the offline install. `pack-living-world.py` rebuilds the packs from the flat cels.
