# Everreach development brief

## Intent

Build an original high-fantasy RPG that delivers the journey from an unknown adventurer to a visibly accomplished level 60 hero. The three priorities are satisfying levelling, gear worth pursuing and a connected world that rewards curiosity. Treat high-end fantasy games as quality references. Create original characters, landmarks, lore, interface art, audio and equipment.

Use this brief when continuing development. For the next assignment, start with the [Sunvale milestone](ROADMAP.md#first-assignment). The roadmap lists proposals separately from working features.

## Player promises

- Keep real-time third-person exploration, seamless travel between regions, hidden locations, rare foes and roaming AI adventurers. Let players reach landmarks they can see.
- Preserve the solo route through every armour tier. Allow AI party matching by role. Give players a reason to invite a companion, with no need to wait for other people.
- Preserve nine ancestries and nine classes, each with two specializations. A new talent or set bonus should change a decision in combat. Keep the two, four, six and eight-piece thresholds and make earned gear visible.
- Aim for 30–50 active hours from 1 to 60 on a first Classic character. Keep the optional fast pace and the separate endgame trial. Judge pacing from play sessions.
- Design for two thumbs in landscape. Keep movement on the left. Camera drag, target selection, auto-attack and manual cooldown abilities must work together. Respect reduced motion and safe areas. Keep enemy warnings legible under party effects.

## Working in this repo

The public game is the standalone `everreach/` directory. It uses browser ES modules, local textures, fonts and a vendored Three.js build. There is no required game backend or package install. Keep public game assets relative to this folder. The site's other apps and connected records have separate owners and release processes.

| Change | Start here |
| --- | --- |
| Hero storage, backups and repair of damaged saves | `saves.js` |
| Device settings, first lessons, objective marker | `settings.js`, `coach.js` |
| On-screen cards that fold into badges, and what a tap does | `quiet.js`, `fold()` in `realm.js`, end of `royal.css` |
| Side view in a fight, and which side the enemy takes | `sight.js`, used by `besideMe()` in `main.js`. A press on an attack or skill turns the view through `press()`, `astray()` and `turnTo()`. The stick follows `yaw+swing`, never `yaw` alone |
| Enemy portraits | `foes-2.webp`, placed by `faceOf()` in `beasts.js`. Taken from the sculpts with `likeness()` in `studio.js`; a new entry in `FILES` needs a new tile. Changing the grid needs a new file name, because phones keep the old picture |
| Offline copy and release consistency | `sw.js` |
| Browser entry, controls, quests, combat and encounters | `index.html`, `main.js` |
| Character and creature construction, joints and attacks | `models.js`, `motion.js` |
| The eight region bosses | `creatures.js` (Cairnmaw), `keepers.js` (the other seven, by name) |
| Sculpted monsters and bosses: which file each one wears, how it fits the joints, knees, elbows and wing tips | `beasts.js`; made with `tools/blender/beasts.py` and `bosses.py`, checked by `tests/beasts.mjs`. The shapes in `creatures.js` and `keepers.js` show only until the file loads |
| Townspeople and their trades, living faces | `villagers.js`, `expression.js` |
| Sculpted `.glb` models: loading, copies, detail levels | `sculpt.js` (the interface), `gltf.js` (parser, fetched on first use), `tools/pack.mjs` (makes the small file), then `tools/shrink.mjs` (run once on every new model: a third less to download, places in 12 bits that `prepare()` widens), `models/` |
| Sculpted heroes and set weapons: which body a hero wears, fitting it to the joints in `models.js` | `figures.js`; made with `tools/blender/` (read its README), checked by `tests/figures.mjs` |
| Armour shown piece by piece: which part of a suit belongs to which slot | `pieces.js`. `usual` holds the cuts in metres, `own` the exceptions for one suit. `outfit()` in `figures.js` picks the suits a hero mixes and `match` fits them to one body. A new suit needs a look from behind with each piece worn alone |
| Armour sets that are not tiers (Hollow Choir, Eclipse and nine more) | `troves.js` holds each set's name, colours, drop place, powers and drop rules (`region` for the road to 60, `mode` for a place at 60). Items carry `suit`. The model is `set-<suit>`, the bag pictures `items-<suit>.webp`. `moodOf` in `stirring.js` says how it glows in fights. A new one also needs `own`, `open` and `tailless` in `pieces.js`, a glove in `hands.js` and a place in `helmed` and `masked` in `figures.js`. |
| Rare, epic and legendary weapons | `wrought.js` names the model for a class and rank; the pictures are on `arms-wrought.webp` in the order of `pictured`. Shapes come from `tools/blender/generated/forge.py`. |
| Sets that answer to a fight; the ring of light on the Firstlight helm | `stirring.js`: `ways` says how a set's corners move, `stir()` how bright and how open each set is. It reads fight, health and attacks once a frame and touches the hero only |
| Footsteps of a complete set | `treads.js`: one shape for each tier in the shader and its seconds in `last`. `complete()` says which set counts; sets without a tier are in `named` |
| Light edge round the hero | `outline()` and `edgeHero()` in `light.js`, one colour for each region. Only the hero's own materials carry it |
| Levelling gear in the colours of its region | `road` in `models.js`, one colour for each stretch of levels, dyed by `tone` in `regalia.js` and by `retone()` in `dyes.js` for bag pictures |
| Dyes for armour | `tints.js` holds the colours, who owns them and what is dyed (`p.dyed`, `p.tints`). `look()` in `gear.js` puts `dye` on the worn piece, `dye` and `tone` in `regalia.js` colour the cloth and leave metal and skin, `retone()` in `dyes.js` does the bag pictures. Colours 16 to 19 are rewards: `grantTint(p,weeklyTint(p))` |
| What a hero chooses to show: looks per slot, hidden cloak, helm or shoulders, the weapon that goes with a set | `wardrobe.js` (`p.transmog`, `p.unseen`), applied by `look()` in `gear.js`, drawn by `showLook()` and `styles()` there. Four pieces of any set lend the weapon its look. Checked by `tests/wardrobe.mjs` |
| Mounts | `mounts.js`: one creature from the roads for each keeper, at riding size. The blanket is laid over the outline of the creature's own back, so a new mount needs only a size and how far along the back to sit. `sit()` bends the rider after the usual pose. `stable.js` is the screen, `ride()` and `unseat()` in `main.js` start and end it. Any fight, skill, door or talk ends the ride |
| Mounts won by other deeds | `won` in `mounts.js` reads the save: Gravemane for finishing chapter nine, Emberwing for floor 20 of the Tower, Marrowfang for all eight rare champions. Keep new ids at the end |
| The Long Shadow's true form | `longShadow(hero)` in `figures.js` dresses a hero's joints in it; `callShadow()` fetches the file early |
| Full-screen reveal of a set piece or legendary | `reveal.js`, opened by `reveal()` in `outings.js` before the results and after a world boss |
| Hero proportions; hands that grip | `frame` in `figures.js` draws each bone out to heroic length for every body, so new armour needs no change. `hands.js` tucks a body's own hands into the cuffs and fits shared ones from `handshapes.js` (sculpted by `tools/blender/generated/hands.py`), turns the wrists to the haft and moves the string with the fingers. Give a new body its hand colour in `covers` |
| Named weapons: fifteen families, one weapon for every class in each | `families.js` holds names, powers, drop places and drop rules (`region` for the road to 60, `mode` for a place at 60). Items carry `arm`. The model is `arms-<family>-<kind>` and the bag pictures `arms-<family>.webp`, in the order of `shapes`. The Armoury in `gear.js` (`showArms`) lists them all. Shapes: `tools/blender/generated/famsplit.py` cuts one sculpt into six. |
| How weapons are held and swung | Judge every pose from behind, where the player is: hand and haft must both show beside the body (checked in `tests/motion.mjs`). `cuts` in `motion.js`: each swing turns in one plane, so the edge always leads; name where the fist starts, lands and ends. `carries` holds weapons on guard and on the run, `stands` at rest. `settle` in `hands.js` keeps the angle a wrist allows between forearm and haft. A bow hangs on the back away from a fight and is fetched over the shoulder: `f.slung` in `motion.js`, `sling` in `hands.js`, and `userData.inHand` keeps it out. An axe carved with its blade towards +X needs `keen` set in `figures.js` |
| Painted weapons, shields and item pictures | `arms.js` (shapes from `relief.js`, paint from `arms.webp`), `dyes.js` (set colours), `itemart.js` (icons). `forge()` returns one mesh with the grip at the origin and the blade up |
| Armour sets without a sculpt of their own | `regalia.js` dyes the shared plate body in the shader and hangs painted ornaments from `trappings()` in `arms.js` on its shoulders and brow. Delete a set's use of it by giving that set its own body in `figures.js`. Weapons never drop in a set: `look()` in `gear.js` lends them the look of four matching pieces |
| Wayfarer, Copperthorn and Wildroot armour | `tools/blender/sets.py` on the scout in `leather.py`. Run `python sets.py` once for the painted cloaks, then `make.py wayfarer 20000`, then `pack.mjs --tris 18000`. `figures.js` lists them in `shared`, so every trade wears them until it has its own cut |
| Item pictures of armour | `sheetFor()` in `itemart.js` picks the sheet for the body the hero wears, and `tests/rewards.mjs` checks it against `bodyFor()`. Draw a new body's sheet with `tools/blender/icons.py NAME`, save it as `items-NAME.webp` and add it to both |
| Sculpted weapons for the sets | `tools/blender/weapons.py` and `arsenal.py`, one function per set and kind (blade, hammer, bow, knives, staff, axe). Build with `make.py arms_SET_KIND 7000`, pack with `--tris 7000`, list in `figures.js`. `armsFor()` picks by class and set |
| The bar over an attack being prepared, and the interrupt (skill 6) | `castbar.js`. The named bar hangs under the chosen enemy's name, never in the middle of the screen (Quinton's wish). Whatever sets `e.zone` must also write `e.cast`; its fields are at the top of that file. `breaker()` in `main.js` picks who is interrupted, `halt()` in `kit.js` ends the attack at the press. Checked by `tests/castbar.mjs` |
| Marks painted on the ground | `decals.js` |
| Tier silhouettes, Sunvale's signature creatures, metal, cloth and fur finishes | `armoury.js`, `creatures.js`, `finish.js` |
| Held frames, shoves, camera shake, and combat events for sound and effects | `impact.js`, `feel.js` |
| Sound: synthesis, composed music, playback, and what plays when | `synth.js`, `synth-worker.js`, `score.js`, `audio.js`, `soundscape.js` |
| Time of day and weather | `weather.js`, with light in `light.js` and sky in `paint.js` |
| Townsfolk, the pedlar, adventurers and road events; who they are; their props | `townsfolk.js`, `folk.js`, `props.js` |
| Wild animals and birds; town cats and dogs | `critters.js`, `pets.js` |
| Goat herding and road races; lantern night lights and fireworks | `diversions.js`, `festival.js` |
| Field notes: sightings, finished pages, the Notes panel | `fieldnotes.js`, `critters.js` |
| Night camps and their eight tales; guards that defend a town | `firesides.js`, `brawl()` and the watch in `townsfolk.js` |
| Fireflies, embers and other specks; the rainbow after rain | `motes.js` |
| Sea, plunge pools and falls; the shared brush tile | `water.js` |
| Mountains | `peaks.js` |
| `groves.js` | Trees, bushes, stones and crystals beyond Sunvale: one table of models and colours per region. Starfall, Goldsteppe, Thornwild and Dawnspire swap in two painted trees each (`painted`) once the hero is near. `world.js` sows the spots (`planted`) and removes its plain versions (`plain` region + 10) once these load |
| `boulders.js` | Every loose stone in the wild: shapes cut from planes with bevelled edges, and one paint table per region (`beds`: tone, moss or snow, bands, glowing cracks). Used by `groves.js` and `hamlet.js`. Rock that is part of the plain world is painted in `stoneCode` in `paint.js` |
| Smooth modelled bodies from blended masses | `flesh.js` |
| The ten skills from 1 to 99: experience, grades, recipes, upgrades to +10, meals, draughts and capes | `skills.js` holds every number and nothing that draws, saved in `p.craft`; checked by `tests/skills.mjs`. Grade 0 of ore, herbs and hides stays in `p.trades` for older saves, so spend goods with `owned` and `spend` |
| Trees, seams and herb beds in the world, the tools, one try each beat | `harvest.js` (`groves`; `plots` in `trades.js`), plants and ore in `forage.js`, work poses in `toil()` in `motion.js`. A find passes through `on` of `harvest` in `main.js`: the one place for anything extra a find can bring |
| How work looks: chopping, mining, picking, fishing | `toil()` in `motion.js` draws the path of the tool first, so that its edge lands on the work at .46 of each stroke, then `take()` brings both arms to the haft. `measure()` in `harvest.js` finds the face of the tree or rock and where to stand for this hero and tool. `labour()` in `hands.js` closes the hands and answers where the tool goes (`l.held`); what the hero usually carries is left alone, so a bow stays on the back. `aslant()` in `sight.js` brings the view round to the side |
| How crafting and skinning look | `bench.js` (the hero at the top of each crafting page, `Pace` keeps the hammer on the beat), `stations.js` (the five stands, built to the measure of the motions), `crafts` and `strokes.smith` in `motion.js`, tools in `tools.js`. A beast that falls lies for a while (`lieStill`, `tendHide` in `main.js`) and `Harvest.skin` skins it; the hides are given at the kill, so it can stop at any time. Keep a handle across the forearm, never along it, or the wrist spins. Checked by `tests/bench.mjs`. |
| Tap and press-and-hold on the world: what is under a finger, walking over to it, the "Choose option" menu | `choose.js` is the menu and the touch marks, and knows nothing of the game. In `main.js`, `under()` finds the thing, `menu` lists its choices, `goTo()` and `walkOver()` walk there. A tap always does the first line of the menu. A new choice for trees, rocks, beds and pools goes in `choices()` in `harvest.js`. The hold must give way to a drag, a second finger and the stick |
| Shoals: where the fish are, and bait | `settle()`, `shoal()` in `harvest.js`; `chance()` and `worthOf()` in `skills.js` keep both ways to fish worth about the same. Working on to the next tree stops by itself after five minutes (`REST`) |
| The tools of the gathering skills, bronze to dragon | `tools.js` builds each shape in code. A tool comes with the skill: `tier()` follows the level, `beatOf()` sets its speed, and a smith can temper the one in hand (`p.craft.tools`). After changing a shape run `node tools/toolsheet.mjs`, which photographs all forty into `tooltiers.webp` for the Skills screen |
| The Skills screen, and the one thing to do next; the card, numbers and banners while working | `workshop.js`, `advice()` in `skills.js`; `toil.js` |
| The capes for level 99, three looks, emblems that are also the skill icons | `skillcape.js`; `setFashion` picks the look, worn through `look()` in `gear.js`, shown by `master()` in `main.js` |
| The eleven old recipes and their short games | `trades.js`, `tradegames.js` |
| Local requests; fishing and its line game; collections and titles; town standing | `requests.js`, `fishing.js` and `angling.js`, `collections.js` and `inscriptions.js`, `standing.js` |
| Companion stories | `pacts.js`, saved in `p.pacts`. Friendships on the road are `bonds.js` and `p.bonds`. Never mix the two: they have different shapes |
| How those screens look | `activities.css` and `panelart.js`. Pictures come from `trades.webp` and `fish.webp`, made by `tools/blender/sheets.py` |
| The Hall of Echoes raid, its four bosses and the Loose Voice | `echoes.js`; bodies in `beasts.js`, made with `tools/blender/echoes.py` |
| Boats, jumping fish and footprints | `incidental.js` |
| Landscape, interiors, landmarks and regional objectives | `world.js`, `landmarks.js`, `contracts.js` |
| Level 60 places: Tower rooms and climb; Battleground valley and flags; Vaults, short Raid court and Sunvale Heroic | `spires.js`, `spire.js`; `field.js`, `strife.js`; `courts.js`. All are drawn with `halls.js` and checked by `tests/spire.mjs`, `tests/strife.mjs` and `tests/visuals.mjs`. Keep solid pieces in `courts.js` outside 17 metres |
| The short Raid's four fights: a pack, a named champion in that tier's armour, a guard, the keeper | `raid.js`, with the fights themselves in `keeperfights.js` (`duel` on a unit). Checked by `tests/raid.mjs` |
| Camera room indoors | `back` in `spires.js` says how far the camera may stand outside a room; `look.open` in `halls.js` hides what stands between it and the hero |
| Sunvale's town, the courier quest and its dialogue | `sunvale.js`, `vale.js`, `talk.js`, `vale.css` |
| Shrines, road camps, lookouts and stranded travellers | `landmarks.js` holds the tools and Sunvale's set; `sites.js` holds the regional ones |
| Dungeon entrances, keepers' lairs and the treasure chest | Sculpted: `haunts.js` loads `models/delve-N`, `lair-N` and `prop-chest` and tints them per region. `gates.js` says where each stands, how large it is and which circles are solid (measured by `rings.py`), for all eight regions. Checked by `tests/towns.mjs` |
| Eight walk-in landmarks off the roads | `wonders.js`: shape, story and placement, checked by `tests/wonders.mjs` |
| The seven dungeons beyond the Root Cellar | `delve.js`: plans, walls, hazards and keys, checked by `tests/delve.mjs` |
| Fights with the seven keepers beyond Sunvale, and the last fight of the story | `keeperfights.js`, checked by `tests/keepers.mjs` |
| How ordinary beasts fight: one move each, the second creature of each land (`seconds` in `lore.js`), shields and healing | `beastmoves.js`, checked by `tests/beastmoves.mjs`. Pack sizes and strengths are `packs` and `ranks` in `main.js` |
| Leans, the bonuses on ordinary gear | `leans` and `leaning()` in `gear.js`, checked by `tests/rewards.mjs` |
| The other seven regional towns and where their people live | `towns.js`, checked by `tests/towns.mjs` |
| Townspeople's clothes | `townwear.js`: `wearFor()` picks a cut, a hat and two colours from trade, region and name. `figures.js` `townsperson()` puts them on, `adventurer()` dresses travellers and companions as heroes. Clothes are painted pale and dyed by the red of the shine picture (`cloth@a`, `cloth@b` in `tools/blender/folks.py`). Hats share one file, `folk-hats.glb`. Pack with `tools/pack.mjs --tris 7500 --size 512 --lods .4,.14 --loose .05` |
| Cats, dogs and goats | `pets.js` moves and dyes them, `tools/blender/pets.py` sculpts them. Blue paint is the coat, grey the pale parts, green the collar |
| Crowds | `thin()` in `main.js` draws only the nearest few people in full. Keep each person's far copy near 1,000 triangles |
| Lowest-setting shapes | `thrift.js` joins close corners into a cheaper copy at load. Call `lighten(mesh,on)` and only turn it on when `budget.detail(quality)` is 0. Never use it nearer than about 9 metres |
| How dungeons look | `crypts.js`: colours, props and one great sight for each. `vault.js` lays the stone and bakes the lamplight. Drawn after `cellar.js` and `delve.js` build, so walls you bump into stay in those two. Far stone loses its bevels in `settle` |
| How each town looks: one file per region, each with its landmark | `hamlet.js` (Sunvale), `copperwood.js`, `frostmere.js`, `starfall.js`, `goldsteppe.js`, `thornwild.js`, `emberhold.js` (Ashen Rift), `dawnspire.js`; shared shapes in `carve.js`, merging and distance detail in `joiner.js`. Colliders stay in `towns.js`, where the old pieces are what shows until the model loads |
| Generated houses, inns, street furniture and town landmarks | `wares.js`: which model stands where, cloth dyes, night glow and distance steps. Pack new ones with `tools/pack.mjs` |
| The Root Cellar and the Cairnmaw encounter | `cellar.js`, built with `mason.js` |
| XP curve, names and story text, inventory, sets, stats | `lore.js`, `gear.js`, `gear.css` |
| Class kits: resources, abilities, techniques, talents | `classes.js` holds the data, `kit.js` runs it, `classes.css` draws it |
| Relics, set powers, legendary powers, marks and drop tables | `rewards.js` |
| Rolling bounties, champions and caches | `bounties.js` |
| Story chapters two to eight and their objects | `story.js`, `storyprops.js` |
| The level 60 omen ladder and its weekly traits | `omens.js` |
| Weekly goals at level 60: a keeper with a twist, a Tower floor with two rules, one place. Marks, a cache and a dye for all three | `weekly.js`, paid by `weekGoal()` and `weekPrize()` in `outings.js`, checked by `tests/weekly.mjs` (`WEEK=3` tries another week) |
| The running game: loop, fighting, moving, input, hero screens | `main.js`. Six parts were split off: `populace.js` (who and what stands in the world), `errands.js` (tasks and what they pay), `outings.js` (everything with an entrance and a result), `overlay.js` (what is drawn over the world), `pages.js` (quests, journal, challenges, map) and `realm.js` (settings, backups, heroes). `main.js` hands each one the object `game`. Read and write anything that changes as `game.p`, `game.run`, `game.target`. To use something new from `main.js` in one of them, add it to `game`. Put new work in its own file, not in `main.js` |
| Second chapters, one a land, and when they open | `encores.js`; `story.js` plays them as books 10 to 17 through `bookAt()`; `openSecond()` and `encoreEnds()` in `errands.js` and `main.js`. `LANDS=2,5 node tests/encores.mjs` plays only those |
| Chapter nine, The Long Shadow: its steps, the answer that changes the ending, the dark over Sunvale | `ninth.js`; `story.js` plays it through `bookAt(8)`; its fight is `fights[8]` in `keeperfights.js`; `shade.js` turns any model into a shadow. At half health `takeForm()` in `populace.js` swaps it for its true form, `longShadow()` in `figures.js`. `ONLY=9 node tests/story.mjs` plays it alone |
| The rising legendary chance and the eight-piece power of each tier | `sunChance()` and `crownPowers` in `rewards.js`, checked by `tests/rewards.mjs` |
| Keeping enemies out of towns | `townGap()` in `towns.js` and `beyondTown()` in `populace.js`, checked by `tests/weekly.mjs` |
| What each relic looks like on the hero | `relicwear.js`. Only head and back relics show; shapes on arms, legs and shoulders read as faults. |
| Companion health, threat, taunts and healing | `party.js` |
| Sun shadows, haze towards the sun, sky reflections, colour grade | `sun.js`, read by every surface through `lightShader()` in `light.js`. Mark a new solid mesh with `casts()` |
| Grass and flowers around the hero | `grass.js`, WebGL only. Keep it off laid ground with `keepClear(x,z,r)` or `paved(x,z)` |
| Render cost, terrain, lighting, effects and fallback | `performance.js`, `paint.js`, `light.js`, `shadows.js`, `spells.js`, `software.js` |
| Interface, minimap and layout | `interface.js`, `style.css`, `royal.css` |
| The map of the land and of a dungeon: markers, drag, pinch, guide me | `atlas.js` draws it; `mapPins()` and `guideTo()` in `pages.js`; `flow.css` |
| What the gold marker follows, one thing at a time | `trail.js`; every screen that starts a trail calls `track()` there. `questList()` in `pages.js` feeds the journal. `storyTask()` always answers with a place to go, and `tests/quests.mjs` fails on a blank marker |
| What a quest pays, and the same numbers on its journal row | `sidePay`, `bountyPay`, `chapterPay` in `main.js`, `requestPay` in `requests.js`, `jobPay` in `standing.js`. Change the pay there, never in the row |
| The gold mark over people with a quest or news | `hasNews()` and `hearOut()` in `errands.js`; drawn by `hail()` in `atlas.js` on both maps and `.label.news` in the world. A mark must always open what it promises |
| Breaking gear into supplies, selling supplies | `salvage()` in `skills.js`, `breakUp()` in `gear.js`, `supplyValue()` in `market.js`. `tests/market.mjs` checks that nothing bought, broken or made can be sold for a profit |
| The five tabs (Hero, Journal, Map, Skills, More) | `openPanel()` in `main.js`. A new screen belongs under More, in `activities` in `panelart.js` |
| The market, and the bag's grid, sorting, locks and Wear best | `market.js`; `gear.js` (`cell`, `sell`, `wearBest`); opened by smiths and sellers in `townsfolk.js` |
| Where the usual places of a land stand, and every direction in the text | `places.js`. Never write a compass word by hand: use `way()`, `placed()` or `heading()` |
| Secret places | `secrets.js` (words, answers, pay), `secretprops.js` (models), `byways.js` (in the world). No marker leads to one |
| Treasure trails | `trails.js` (clues, riddles, maps, pay), `byways.js` (digging, the rival, the chest). New dig spots must pass `tests/byways.mjs` |
| What people remember, nicknames and statues | `memory.js`; spoken in `townsfolk.js`, listed in `standing.js`, statues in `byways.js` |
| Backup reminder and the date of the last backup | `keepsafe.js`, kept in the device settings; asked in town every five levels by `askBackup()` in `realm.js` |
| The level each thing opens at, and the card that introduces it | `gate` in `opens.js`, never more than one new thing a level; `showNew()` in `realm.js`. Older heroes keep what they had in `p.early` |
| Parts of a page that fold | `fold()` in `folds.js` (called `tuck()` in `main.js`). Show what is open and under way, fold the rest |
| Settings | The `Settings` page in `openPanel()`. Anything a player sets goes there, never under More itself |
| What exploring pays | `finding` in `lore.js`, given by `explored()` in `errands.js`; `tests/pacing.mjs` keeps the road to 60 between 30 and 50 hours |
| Gentle, Classic and Grim | `peril.js`. Only damage taken, rests between special moves and gold from kills may differ |
| Standing stones and their blessings | `stones.js`; placed and touched in `byways.js`. `blessed()` is applied in `restat()` in `main.js`. A new spot must pass `tests/night.mjs` |
| Boasts before a fight | `boasts.js`; laid in `launch()`, settled in `victory()`, lost in `defeat()` |
| The eight hunters who stalk you | `stalkers.js` (who, tricks, ambushes, pay), owned by `byways.js`; models in `hunterModel()` in `overlay.js` |
| The Long Night | `longnight.js` (waves, darkness, card, prizes); entered by `enterNight()` in `outings.js`; the two cloaks are drawn in `skillcape.js` |
| The Arena | `ladder.js` (ranks, rivals, bets, the crowd, the fan); entered by `enterArena()` in `outings.js`; the champion's cloak is drawn in `skillcape.js` |
| Words of Dawn | `words.js` (walls, parts, shouts). Hold the attack button to shout. A new wall must pass `tests/legend.mjs` |
| Weapons that grow | `deeds.js` (deeds, levels, title), `kindle.js` (the glow and the trail). `witness()` in `main.js` reports what the hero did |
| Saved outfits | `outfits.js`; the page is in `gear.js`. A new dye raises the limit in `outfits.js` and `saves.js` |
| When a card on the play screen opens, folds or stays away | `quiet.js`. Countdowns, metres and percentages never count as news, and a card tapped away stays away for that task until `renew()`. The skill box in `toil.js` remembers its cross in `opts.hushed`. Checked by `tests/quiet.mjs` |
| Page zoom in Safari | `zoom.js`. Use `touch-action:pan-x pan-y` on buttons, never `manipulation`, which allows a pinch. Checked by `tests/zoom.mjs` |
| Long hunts | `hunts.js` (tasks, points, shop, the old ones); `hunted()` and `wakeElder()` in `main.js`; the card is on Challenges |
| Task books and collection prizes | `taskbooks.js` (tasks, land capes, prizes), shown in `collections.js`; `turnBook()` in `outings.js` pays them. Most tasks read old save fields; new counters live in `p.local` |
| Capes that are not skills | Add the id to `nightCape`, `capes()`, `capeName`, `capePerk` in `skills.js`, and its emblem, colours and motif in `skillcape.js` |
| A pet of your own | `pal.js` (rules, nose, following, the page inside the stable). Never fights. Shown with `posePet` or as a small keeper |
| Doors that talk | `talkdoors.js` (wants, words, model, solid walls), placed by `strange.js`. `doors.js` is something else: the dungeon entrances. A new spot must pass `tests/strange.mjs` |
| Eight strange things, and the dead | `oddities.js` (favours, rules, numbers), placed by `strange.js`. `carried(p,run)` says what works now, and answers nothing in contests. `oddFight()` and `turnLeaf()` in `main.js` are the parts that act in a fight |
| The masked dinner | `masks.js` (who did what, clues, talk, endings), `manor.js` (the house, masks, coach and the evening itself). Only the servant tells a lie, and exactly one; `tests/evenings.mjs` deals 400 evenings |
| The nine class trials | `proving.js` (rules, numbers, the black weapon). Everybody is lent the same gear: `stats(evenGear(p))`. `node tests/evenings-play.mjs tune27` prints how simple players of classes 2 and 7 do |
| The trophy hall | `trophyhall.js`: `placed()` says what stands where, `put()` swaps, `still()` cuts the head off a sculpted creature (or a weapon out of a hand) as a still shape |
| Night rifts | `rifts.js` (when, where, plans, twelve stones on `item.rift`), `riftland.js` (the islands and the four dangers). `node tests/rifts.mjs 3` plays only land 3 |
| Undermere, the country underneath | `undermere.js` (three holes, treasures, blind fish, the list), `underland.js` (the cavern, `open()`, `route()`, the Sleeper). `run.deep` is the one run where gathering works: test `walled()`, never `run`, in that code. `raiseNode()` in `harvest.js` puts a seam or shoal anywhere |
| Hoods and helms that belong to no set | `hoodFor()` in `figures.js`, colours in `shroud()` in `regalia.js`, made by `tools/blender/generated/hood.py` (`hoodfit.json` seats them) |
| Travel to a camp or the milestone | `trip` on a pin in `mapPins()`, `travelTo()` in `main.js` and `pages.js` |
| Welcome-back card | `welcome.js`. **Add a line to `news` with every release players would notice** |

Use an HTTP development server to serve the repository root. Open `/everreach/` to exercise the same relative paths as Pages. Run these checks from the repository root with Node 24.

```sh
cd everreach
node tools/check.mjs            # every test, several at a time, and only the failures in full
node tools/check.mjs quests spire
node tests/adventure.mjs
node tests/bag.mjs
node tests/market.mjs
node tests/quests.mjs
node tests/motion.mjs
node tests/release.mjs
node tests/visuals.mjs
node tests/mobile.mjs
node tests/saves.mjs
node tests/skills.mjs
node tests/guide.mjs
node tests/classes.mjs
node tests/rewards.mjs
node tests/story.mjs
node tests/company.mjs
node tests/omens.mjs
node tests/weekly.mjs
node tests/wardrobe.mjs
node tests/pacing.mjs
node tests/sound.mjs
node tests/weather.mjs
node tests/living.mjs
node tests/cellar.mjs
node tests/towns.mjs
node tests/keepers.mjs
node tests/beastmoves.mjs
node tests/chase.mjs
node tests/delve.mjs
node tests/wonders.mjs
node tests/sculpt.mjs
```

The camera sits at the end of `stepPlay`. `clearance()` in `world.js` brings it in front of buildings, `heroView` fades trees and posts between it and the hero, and `clearSight()` hides bystanders. Give new solid scenery a `block()` so both can see it.

Every sound is rendered in the browser by `synth.js`, so there are no audio files. Add an effect to `effects`, its variant count to `variants` and its level to `trim` in `audio.js`, then call `audio.play(name, {x, z})`. Combat sounds listen to `feel.js` events. Pieces in `score.js` hold a melody, chords and parts. `tests/sound.mjs` fails if a melody and its harmony differ in length. `er.mix` stores the three volume sliders. `r0` to `r7` are the regions, `t0` to `t7` the towns and `b1` to `b7` the keepers' fights. A `fury` drum list waits until the keeper is below half health. After changing a piece, measure its loudness and adjust `levels`: regions and towns sit near -21 dB, fights near -17.5.

A class rule is data: `{on, if, do}` in `classes.js`, with the grammar at the top of `kit.js`. `kit.js` never touches the scene. It asks `main.js` through the host object given to `new Fight()`. Every specialization needs its own resource loop, four attacks by level 10 (slots 1, 2, 5 and 8, where 8 costs nothing and arrives at level 7), an interrupt in slot 6 and talents no other specialization has. `tests/classes.mjs` counts them. Slot 8 lights up through `ripe()` when its target is in the state it punishes. A press up to `earlyBy` seconds ahead of a button waits in `early` and follows by itself. Powers that ready every skill must name 8 too.

A story step is `[type, line, options]` in `story.js`. `p.progress[i]` keeps its old meaning: 7 opens the cave and 8 is finished. The detail lives in `p.story[i]`. Places are metres from the town centre and must be open ground, which `tests/story.mjs` checks before it plays every chapter to the end. Set `rival` on a named opponent, `tale` on anything the story spawned, and leave `event` to road events.

Add a companion through `unit()` or `befriend()` so that it receives health. Enemies pick a target with `chooseFoe()`. In a party, `grip` on an enemy scales what it does to companions and tanks. Standing orders are the `plans` table in `party.js`. Keep a cost on each one: `Spread` should save companions from a roar and lose a fight if it is left on.

A day lasts 24 minutes. `climate.hour` decides where each person in `folk.js` should be, through `goalFor()`. A module that rebuilds a town can call `setPlaces(region, [{kind, x, z}])` with its own forge, stall, well, bench, inn, home, square and post positions. Heroes gain three optional fields: `clock`, `met` and `deeds`. An event needs an entry in `eventNames`, `begin()`, `choose()` and `end()`, and must finish and expire in `tests/living.mjs`.

Set `model.userData.stance = {kind, start, length}` to play a boss tell: `brace`, `charge`, `stunned` or `roar`. Creatures share cached geometry, so change a creature's joints and never its vertices. Colours made with `dye()` carry a surface finish. Use `shade()` to tint them so the finish survives.

`node tests/cellar.mjs all 3` plays the Root Cellar with every class at level 3, by both entrances. The careful pilot should always win. The careless one should often lose. If that changes, the charge has stopped mattering.

The tests use synthetic game state. They check encounter flow, equipment safeguards, animation poses, scene rendering and adaptive resolution. They cannot certify the feel of touch controls, sustained phone performance or the duration of a full playthrough.

## Release checks

1. Keep saves compatible with `everreach.dawn.v1`, `er.res` and `er.mute`. Write heroes only through `saves.js`: it merges heroes from other tabs, keeps `everreach.dawn.v1.bak`, and sets unreadable data aside in `.rescue`. Device settings live in `er.opts`. Preserve the meaning of stored class, region and quest indices. If the save shape changes, test migration on a copy. Keep player data out of the repository.
2. On a clean browser profile, create a hero, take the first fight, equip shoulders, save and reload. Try a separate trial, a solo Tower run and an AI party. Confirm the campaign hero still loads. Check portrait and landscape, reduced motion, interruption and resume.
3. Keep the font and Three.js licences. Check case-sensitive asset names and version changed public references so browsers receive a consistent release.
4. Check the changed files and deploy through the repository's Pages process. Verify the exact commit, production game link and load of its modules and artwork. Report physical device measurements separately from simulated tests.

## Drawing limits

`tidy.js` frees pictures nobody has seen for 25 seconds and models unused for 70. Keep a texture cache in `remember(new Map())` and list new model files with `lend(urls)`, or they stay in memory until the page closes.

The menu row "Speed reading" shows frames per second, draws and triangles while you play. Counts exclude the sun shadow pass and are taken at 844 by 390.

| View | Draws | Triangles, normal detail | Triangles, lowest detail |
| --- | --- | --- | --- |
| Any town | 250 | 320,000 | 160,000 |
| Open country or a dungeon | 180 | 230,000 | 120,000 |

Shares of a town view: buildings, trees and props 150,000; grass 60,000; mountains, sea, falls and sky 25,000; the hero 30,000; everyone else 45,000; effects 10,000. Anything behind the camera costs nothing.

Downloads: one town 2.5 MB of `.glb`, a hero body or an armour set 1 MB, a creature 500 KB, a boss 1 MB. Fetch a region's models only when the hero nears it.

## Keepers' lairs

- The sculpted entrances and lairs in `haunts.js` are what players see. The carved ones below only stand in when a file fails to load.
- `doors.js` holds the seven dungeon entrances past Sunvale the same way; `raiseLair` raises both.
- `lairs.js` holds the seven lairs past Sunvale, one entry per region: carved parts, where they stand, and the painted court floor. Each town file calls `raiseLair` before `raise`, so a lair shares the town's draws. `gates.js` keeps the collision shapes, lamps and the plain version shown until the town has loaded.
- Nothing wild stands in a court or between a dungeon door and the town: `cleared()` in `lairs.js` says where. `groves.js` leaves the plants out and `world.js` drops their collision and shade. Keep the two together, and never skip a random call there or the whole world moves.
- `joiner.js` keeps three triangle lists for every piece: full, light, and bare. Bare is drawn only at the lowest quality, more than 13 metres away. At that quality pieces off to the side of the view are left out too.

## Hero creation, skill fan and first load

- `#create` is one layout for both ways of holding the phone: the hero fills the screen, `.choices` slides up from below (from the left when sideways). `animatePreview` reads where the panel stands and fits the hero, crown to dais, into the space it leaves free, so change the panel in CSS and the camera follows.
- The four attack skills curl round Attack at equal distances; the defence, potion, interrupt and long skill stand behind them. Moving one needs a look at 375 by 667, 390 by 844 and sideways.
- `tucked()` in `quiet.js` decides which skills step back; `opts.spread` ("Skill buttons") shows them all, and the dots button shows them for eight seconds.
- Only what the first scene needs loads before the first step. Pictures for menus belong in `lateArt()` in `main.js`, and a dungeon keeper's model follows 20 seconds after arrival (`prime` in `beasts.js`). Save interface pictures as WebP at about quality 80.

## Releases that arrive in pieces

- Run `node tools/stamp.mjs` after every edit or merge. It writes the import map and the preload list in `index.html`, so every script is asked for by the stamp of its contents. Import other scripts as plain `'./name.js'`, never with `?v=`. In a merge conflict in `index.html`, keep either side and run it.
- Pictures (`.webp`) are stamped too, but only where the code writes the whole file name. Don't build a picture's name from parts.
- Array patterns with a default or a gap, such as `([a,b,c=1])=>` or `const [x,,z]=`, can fail for good in Safari until the page reloads. Read by place instead: `({0:a,1:b,2:c=1})=>`. `tests/safari.mjs` checks this.
- `sw.js` keeps scripts under that stamp. When a connection drops it fails rather than hand over an older file. `tests/update.mjs` checks this.
- The script at the end of `index.html` repairs a start that fails: it drops stored code, never saves, fetches the release whole and starts again, once. `everreach.started` in `main.js` marks the point after which errors are the game's own.
