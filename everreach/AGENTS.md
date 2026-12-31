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
| Offline copy and release consistency | `sw.js` |
| Browser entry, controls, quests, combat and encounters | `index.html`, `main.js` |
| Character and creature construction, joints and attacks | `models.js`, `motion.js` |
| The eight region bosses | `creatures.js` (Cairnmaw), `keepers.js` (the other seven, by name) |
| Townspeople and their trades, living faces | `villagers.js`, `expression.js` |
| Tier silhouettes, Sunvale's signature creatures, metal, cloth and fur finishes | `armoury.js`, `creatures.js`, `finish.js` |
| Held frames, shoves, camera shake, and combat events for sound and effects | `impact.js`, `feel.js` |
| Sound: synthesis, composed music, playback, and what plays when | `synth.js`, `synth-worker.js`, `score.js`, `audio.js`, `soundscape.js` |
| Time of day and weather | `weather.js`, with light in `light.js` and sky in `paint.js` |
| Townsfolk, the pedlar, adventurers and road events; who they are; their props | `townsfolk.js`, `folk.js`, `props.js` |
| Landscape, interiors, landmarks and regional objectives | `world.js`, `arena.js`, `landmarks.js`, `contracts.js` |
| Sunvale's town, the courier quest and its dialogue | `sunvale.js`, `vale.js`, `talk.js`, `vale.css` |
| The Root Cellar and the Cairnmaw encounter | `cellar.js`, built with `mason.js` |
| Classes, rewards, XP, inventory, sets and talents | `lore.js`, `gear.js`, `gear.css` |
| Render cost, terrain, lighting, effects and fallback | `performance.js`, `paint.js`, `light.js`, `shadows.js`, `spells.js`, `software.js` |
| Interface, minimap and layout | `interface.js`, `style.css`, `royal.css` |

Use an HTTP development server to serve the repository root. Open `/everreach/` to exercise the same relative paths as Pages. Run these checks from the repository root with Node 24.

```sh
cd everreach
node tests/adventure.mjs
node tests/bag.mjs
node tests/motion.mjs
node tests/visuals.mjs
node tests/mobile.mjs
node tests/saves.mjs
node tests/guide.mjs
node tests/classes.mjs
node tests/sound.mjs
node tests/weather.mjs
node tests/living.mjs
node tests/cellar.mjs
```

The camera sits at the end of `stepPlay`. `clearance()` in `world.js` brings it in front of buildings, `heroView` fades trees and posts between it and the hero, and `clearSight()` hides bystanders. Give new solid scenery a `block()` so both can see it.

Every sound is rendered in the browser by `synth.js`, so there are no audio files. Add an effect to `effects`, its variant count to `variants` and its level to `trim` in `audio.js`, then call `audio.play(name, {x, z})`. Combat sounds listen to `feel.js` events. Pieces in `score.js` hold a melody, chords and parts. `tests/sound.mjs` fails if a melody and its harmony differ in length. `er.mix` stores the three volume sliders.

A day lasts 24 minutes. `climate.hour` decides where each person in `folk.js` should be, through `goalFor()`. A module that rebuilds a town can call `setPlaces(region, [{kind, x, z}])` with its own forge, stall, well, bench, inn, home, square and post positions. Heroes gain three optional fields: `clock`, `met` and `deeds`. An event needs an entry in `eventNames`, `begin()`, `choose()` and `end()`, and must finish and expire in `tests/living.mjs`.

Set `model.userData.stance = {kind, start, length}` to play a boss tell: `brace`, `charge`, `stunned` or `roar`. Creatures share cached geometry, so change a creature's joints and never its vertices. Colours made with `dye()` carry a surface finish. Use `shade()` to tint them so the finish survives.

`node tests/cellar.mjs all 3` plays the Root Cellar with every class at level 3, by both entrances. The careful pilot should always win. The careless one should often lose. If that changes, the charge has stopped mattering.

The tests use synthetic game state. They check encounter flow, equipment safeguards, animation poses, scene rendering and adaptive resolution. They cannot certify the feel of touch controls, sustained phone performance or the duration of a full playthrough.

## Release checks

1. Keep saves compatible with `everreach.dawn.v1`, `er.res` and `er.mute`. Write heroes only through `saves.js`: it merges heroes from other tabs, keeps `everreach.dawn.v1.bak`, and sets unreadable data aside in `.rescue`. Device settings live in `er.opts`. Preserve the meaning of stored class, region and quest indices. If the save shape changes, test migration on a copy. Keep player data out of the repository.
2. On a clean browser profile, create a hero, take the first fight, equip shoulders, save and reload. Try a separate trial, a solo Tower run and an AI party. Confirm the campaign hero still loads. Check portrait and landscape, reduced motion, interruption and resume.
3. Keep the font and Three.js licences. Check case-sensitive asset names and version changed public references so browsers receive a consistent release.
4. Check the changed files and deploy through the repository's Pages process. Verify the exact commit, production game link and load of its modules and artwork. Report physical device measurements separately from simulated tests.
