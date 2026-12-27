# The Lee, and what comes after it

The Lee is the act after the ending. It is two islands behind the Great Squall, it opens levels 61 to 80, and it is built so the next act can be added the same way.

| File | What is in it |
| --- | --- |
| `far-data.js` | Words, places and teams: people, town plans, wild pools, matches, dialogue, scenes |
| `far.js` | The engine: building the two maps, the tide, the journal, sailing, matches, travel home |
| `far-levels.js` | What a crew earns between 61 and 80, and how new moves are stored |
| `far-art.js` | Pictures: painted files when they exist, drawn stand-ins until then |
| `far.css` | Styles for the above |
| `far/` | Drop painted art here. `release.py` lists it in `far/index.json` |
| `tests/expansion.cjs` | Levels, ground, old saves, new saves and the whole act played by script |

## The story

The young flocks fly out past Sunspire every evening and turn back. Then a red float washes in, tied with Ada's little rabbit knot. The thread is new. Mira, the player and Elias Vale (on washing up) take the Lark through the Squall.

**Overkeel.** Forty-one people whose ships could not get home after Vale shut the crossings. They turned the hulls over and live in them. The wind bells swap which side of the island is dry. Three people have a vote on whether to trust the visitors: Hob, Bettany and Dunstan. Each can be won with a kindness or with a match. Corrie, who was nine when she got stuck, is the pilot. Reeve Hester holds the last vote herself.

**Tarry.** A green island where Pim, who is twelve, has lived her whole life. Ada raised her. Ada left a lamp, footprints and an unfinished job. Tarry is not an island. It is a very old Tortower that lay down so people could climb on, and was tied up for one night, and nobody untied it. Untie the long line, the coil and the iron line, then Pim's knot. It wakes. After the match it stands up, above the weather, and far to the north Ada's lamp answers.

**Where it leaves off.** Old Tarry is walking north towards that light, slowly, and the player can go and watch. Ada is alive and has not been met. That is the door for the next act.

## Cast

| id | Who | Role | Drawing borrowed until their own exists |
| --- | --- | --- | --- |
| 84 | Reeve Hester Pell | Runs Overkeel. Last vote | cast 78 |
| 85 | Pim | Twelve. Raised by Ada on Tarry | cast 81 |
| 86 | Hob Larkin | Shipwright, now roofer | cast 67 |
| 87 | Bettany Crewe | Shop and kettle | cast 76 |
| 88 | Dunstan Abbot | Signals, on the wreck of the Patience | cast 29 |
| 89 | Corrie Ashdown | Pilot. Lost at nine | cast 44 |
| 90 | Tully Marsh | Rings the bell | cast 80 |
| 91 | Nan Aldous | Passenger. Had a ticket | cast 59 |
| 92 | Brack | Sits on the coil | cast 41 |
| 93 | Joss Whitlow | Ropewalk | cast 42 |
| 94 to 99 | Marren, Ferris, Osgood, Lisbet, Teague, Imre | Matches on the paths | 30, 36, 45, 28, 71, 47 |

## The map

Both islands are 96 by 78 tiles.

- **Overkeel**: the square in the middle, the Long Table to the east with the Patience on it, Kettle Rocks to the west, the Backbone across the north with the Tail at the top, Second Patience to the south-east. Four turn bells. The gangway from the Backbone to the square comes down once Corrie is found.
- **Tarry**: the Elbow is the town, on the western toe. The Rim runs all the way round. The second plate opens after the coil, the crown after Pim's knot. Ada's lamp is at the top.

## Levels

| Where | Rivals' levels |
| --- | --- |
| The Squall | 57 to 58 |
| Overkeel, wild and paths | 61 to 66 |
| The three votes | about 64 |
| The stray flock | about 65 |
| Reeve Hester | about 67 |
| Tarry, wild and paths | 69 to 75 |
| Joss, the coil family | 71 to 72 |
| Elias Vale | about 74 |
| Pim | about 77 |
| Old Tarry | 80 |

A crew that arrives at 58 to 60 finishes the main path at about 75. The rest comes from wildlings, path rematches and the standing rivals.

The cap lives in one place, `levelGates` in `data.js`. It opens at a story moment, **The Landing**, when the Lark first touches the beach.

| Level | What it brings |
| --- | --- |
| 64 | Weathered: the first burn, slow or daze in each battle washes off |
| 66 | Crossing move: a new move chosen by element |
| 70 | Signature moves hit 15% harder |
| 74 | A calling: Pilot, Breakwater or Stormrunner |
| 80 | Finished crossing: 5% more of every stat |

Below 60 a level costs what it always did. From 60 a level costs `2.1 + 0.05 for each level past 60` times that (`xpSpan`). Saved XP still runs from 0 to 99.

## Saves

- The act is kept in `S.far`, with `S.area` set to `'far'`. `S.i` stays at 7. Older copies of the game refuse a save with an island number of 8 or more, and every painting list is indexed 0 to 7. An older copy does not know the area `'far'`, so it opens the save at Sunspire and carries `S.far` along without touching it.
- Moves `w1` to `w9` are never written into a wildling's four moves. They go in `wide`, with an older move standing in, so an older copy can open the save and still fight.
- Import refuses a level above `levelCap()` for that save.

## Adding the next island

1. Add a row to `farIsles` in `far-data.js`: name, zones, `lands` (ellipses of ground), the town plan in `rows`, the letters in `names`, then `things`, `trainers` and `meadows`.
2. Add its pool to `farPools`, its path teams to `farRoad` and its big matches to `farMatches`.
3. Add its steps to `plan()` in `far.js` and what each person does to `act()`. A step is a mark in `S.far.marks`. Nothing else needs saving.
4. `restore()` clamps `isle` to the number of rows, so check it accepts the new one.
5. Let `sail()` offer it at the ferry when the story allows.
6. Add the new stages to `stages` in `tests/expansion.cjs`. The test walks the whole thing by the journal alone and fails if anyone can be stranded.

**To raise the cap**, add a row to `levelGates`, for example `{cap:100,open:d=>!!d?.far?.marks?.answer}`. Then decide what `xpSpan` asks for past 80, and add rows to `farMarks`.

**Later species.** Nothing here adds a wildling. The guide still ends at 282. Good places for new ones, in the order the story would want them: a storm bird family for the edge of the Squall, a sand and tide family for the Overkeel flats, a moss and shell family for Tarry's plates, and a legend for whatever is standing next to Ada's light. Old Tarry and Wednesday are both the existing Tortower.

## ART REQUESTS

**Painted on 26 December 2026.** Everything below now exists: portraits 84 to 93, map figures 85 to 93 (in `folk/`), the houses, props, views, and battle scenes for both islands (`stage/lee0`, `stage/lee1`). Kept as a record, and as the brief if a picture is ever redone. Tarry's own scenes must not show the tortoise before it stands up.

Save as `.webp` in `far/` under the name given and run `python3 release.py`. No code changes. Until then the stand-in named in each row is used. Every picture: lush painted storybook anime, warm rim light, rich shadow, the same finish as the existing Keepers and islands. No lettering in the picture.

1. **`face-85.webp`**, 512 x 512, transparent. Pim, in every conversation on Tarry. A twelve year old girl with short, wind-chewed copper hair full of bits of leaf, freckles, a mustard scarf far too long for her and a rope belt tied in rabbit-ear knots. Chin up, deciding whether to like you. *Now: cast 81 with a colour turn.*
2. **`cast-85.webp`**, same size and layout as the existing travelling figures. Pim on the map. Same clothes, bare feet, hands in the ends of her scarf. *Now: cast 81.*
3. **`farSky.webp`**, 1280 x 860. The big moment, when Old Tarry stands up. The view from its shell above a floor of violet storm cloud at sunset, moss and lanterns along the near edge, a long line of small birds coming over the cloud, and one tiny warm light far away to the north. *Now: existing skies combined.*
4. **`face-84.webp`**, 512 x 512, transparent. Reeve Hester. Sixties, broad shoulders, silver hair piled into a blue headscarf, rolled sleeves, a brass gear for an earring, laughing at something you have not said yet. *Now: cast 78.*
5. **`far0.webp`**, 1280 x 860. Overkeel behind conversations. A square of round-doored houses made from upturned ship hulls, painted navy, brick and teal, with stovepipes, lamps and patched bunting, wet sand shining beyond and a gold evening sky. *Now: drawn in code.*
6. **`far1.webp`**, 1280 x 860. Tarry behind conversations. A green hillside of huge mossy six-sided plates, thick old ropes running over the edge, washing on a line, warm light through leaves. *Now: drawn in code.*
7. **`hull-moot.webp`**, 620 x 540, transparent. The meeting hall. The biggest upturned hull, navy planks with barnacles low down, double doors, a brass bell and strings of signal flags. Seen from the front and slightly above, like the existing houses. *Now: drawn in code.*
8. **`hull-heal.webp`**, **`hull-shop.webp`**, **`hull-shed.webp`**, **`hull-wall.webp`**, 420 x 380 each, transparent. The rest house in brick red with a quilt airing, the shop in teal with crates and a kettle sign, Hob's shed in raw timber with half a roof, and a hull end used as a notice wall covered in ship's nameplates. *Now: drawn in code.*
9. **`horizon-overkeel.webp`**, 1774 x 439. The far view from Overkeel. Calm gold water, sandbars, a few masts, and the Squall as a slow violet wall with sun breaking over it. Left and right edges must meet. *Now: existing skies combined.*
10. **`horizon-tarry.webp`** and **`horizon-above.webp`**, 1774 x 439. The same sea from Tarry with softer green light, and the view once it is standing: cloud tops all the way out, and no water. Edges must meet. *Now: existing skies combined.*
11. **`face-90.webp`**, **`face-88.webp`**, **`face-89.webp`**, 512 x 512, transparent. Old Tully, thin and sea-green coated with his spectacles on a chain. Dunstan, straight-backed signals officer in a patched uniform. Corrie, twenty-two, sun-bleached, blue neckerchief, looking at the horizon and not at you. *Now: cast 80, 29 and 44.*
12. **`face-86.webp`**, **`face-87.webp`**, **`face-91.webp`**, **`face-92.webp`**, **`face-93.webp`**, 512 x 512, transparent. Hob with nails in his mouth. Bettany with a tea towel over one shoulder. Nan Aldous in a wide straw hat, eyes shut, smiling. Brack, square and unmoved. Joss with rope round both arms. *Now: borrowed drawings.*
13. **`cast-86.webp`** to **`cast-93.webp`**, the map figures to match. Hester only appears in the Moot, so she does not need one. *Now: borrowed drawings.*
14. **`lamphouse.webp`**, about 480 x 640, transparent. Ada's lamp. A small driftwood tower on the top plate with moss up one side and a big old ship's lamp, lit. *Now: the lantern tree from Fernwild.*
15. **`coil.webp`**, **`cable.webp`**, **`post.webp`**, **`kettle.webp`**, **`nails.webp`**, **`prints.webp`**, about 256 x 256 each, transparent. A house-high coil of tarred rope, a taut cable going over the edge, a mooring post worn smooth, a dented copper kettle, a handful of square ship's nails, and a line of small old footprints pressed in moss. *Now: drawn in code.*

Later, not needed for this act: battle scenes for Overkeel's flats and for the crown of Tarry (the existing arenas stand in), and a standing portrait of Ada as she is now.
