# Everreach quality roadmap

[Play](https://qchamby204.github.io/my-dashboards/everreach/) · [Player guide](README.md) · [Development brief](AGENTS.md)

**Recommendation.** Spend the next production cycle on one excellent ten-minute adventure. The test is whether a new player remembers where they went, how they survived the boss and what they earned. Use the existing browser game to prove that experience before expanding the world or changing engines.

These are proposals and acceptance targets. They describe work still to do.

## First assignment

**Sunvale → The Root Cellar → Cairnmaw → first signature reward**

1. **Make the gate tell the story.** Put a damaged mail cart under a broken arch. Lead the eye from torn red cloth to a Briarwolf with a shard in its jaw. Let players follow tracks to the cellar even if the HUD is hidden. Keep the existing starter shoulders as an early reward.
2. **Give the player a choice.** The direct path follows the wolves. A detour rescues the letter writer from the existing side quest. The writer can reveal a drain that opens a side room in the cellar. Both routes reach the same boss. The detour changes what the player finds.
3. **Build an actual cellar.** Connect a storeroom, a flooded passage and a root chamber. Use a distant growl, a moving shadow and dust falling from the beams to announce the boss. Put a patrol on a route the player can observe and avoid. Make room for the camera at each doorway.
4. **Teach the fight.** A wolf lowers its shoulder before it lunges. Cairnmaw repeats the motion, then charges hard enough to break a support. Dodging behind a marked post exposes the shard for a short damage window. Show the attack with pose, dust, a directional ground mark and sound. Make the fight readable with audio muted.
5. **Make the reward personal.** The first clear yields a distinctive shard clasp for the hero's cloak. Show the before and after on the moving character. Later clears can roll stronger stats. Let the player retain the look. Have the rescued writer return to town and acknowledge the hero.

**First playtest.** Give five new players a phone each, with no guidance beyond what the game shows. Aim for four to reach the cellar, explain the charge after seeing it twice and equip the reward within ten minutes. Ask them to describe their route and reward from memory. Record where each player hesitates, loses sight of the boss or misses a tap.

## Production priorities

| Priority | What limits the current build | Recommended change | Evidence to collect |
| --- | --- | --- | --- |
| 1. Hero and enemy art | The current meshes use shaped procedural parts. Many armour sets share their underlying forms. | Give one warrior, one Briarwolf and Cairnmaw a hand-modelled, painted finish. Prototype a skinned GLB character, a shared skeleton and armour attachment points. Build genuinely different Wayfarer and Firstlight outlines. | At typical phone size, players should identify the class and which armour is more powerful from a silhouette. Check clipping during turns, casts and falls. |
| 2. Movement and camera | The camera adjusts for ground height. A wall or tree can still obscure the hero. | Sweep a small sphere from the hero toward the desired camera position. Pull in before collision and ease out after. Blend turns, stops and directional strides with planted feet. | Record a full orbit at the cart, a doorway and a tree. The target stays visible, the camera stays outside geometry and movement responds immediately. |
| 3. Combat and audio | Attacks use a shared contact phase. Music, ambience, footsteps, creature calls and combat sounds are synthesized in the browser. Nobody has judged the mix on a phone speaker yet. | Use authored anticipation, contact and recovery markers for each weapon. Synchronize damage, trail, impact and recoil. Layer original footsteps, leather, metal, creature calls and local ambience. Reserve the loudest cue for danger. | Check frame by frame at 30 and 60 FPS. A sword connects on contact, an arrow on arrival, a dodge before impact avoids the hit. Repeat with sound off. |
| 4. Quest and dungeon variety | All eight chapters have their own structure, and a ninth closes the story across every region. All eight dungeons have rooms, a way to open the keeper's door, a secret and their own keeper. Shard Wardens teach each keeper's first move outdoors. Past Sunvale, a Heroic is the same place at level 60. Raid, tower and vault encounters still use a circular arena. | Give the Raid a place of its own, built with `mason.js`. | In a second region, players can describe a new decision they made and a route they chose. |
| 5. Class identity and AI | Every specialization has its own resource, eight actions and 13 talents. Companions have health and threat, take three standing orders (focus, spread, gather), and tanks can cross the field to cover a companion. | Watch real players choose talents and cut those nobody takes. | Play the same boss as a tank, healer and damage dealer and record three distinct decisions. Verify a solo clear without an AI-only mechanic. |
| 6. Loot and prestige | Relics, set powers and legendary weapons change how a class plays. Drop tables are visible, order marks buy a missing piece, relics show on the hero, omens give level 60 a 20-rank ladder with weekly traits, and three weekly goals pay marks, a cache and a dye. | Add a second relic for each keeper that suits healers and tanks. | Players can explain why they chose a set over a higher score. Simulate drops across thousands of runs, including solo play. Review median and unlucky completion times. |

## Levelling and gear checks

- **Classic levelling.** `node tests/pacing.mjs` models a first campaign at about 33 hours: 11 in story and exploration, 8 hunting packs, 4 looking around, 2 in second chapters, 2 in dungeons, 2 on champions and errands, 1 in the Arena, and the rest in menus. The longest level takes about 37 minutes. It assumes a dungeon after every five rounds of hunting. Those figures rest on assumed times for each activity. Record active minutes, travel time and XP by source from real players, then correct the assumptions before claiming 30–50 hours.
- **The final slot.** Every endgame victory pays order marks, and 10 marks forge a chosen missing piece. Check that this shortens an unlucky run without making drops feel pointless.
- **Long-term ownership.** Add an optional local export and import with a versioned save format, validation, a preview and a separate imported hero. Test an interrupted import and an old save. Keep the existing hero intact. The GitHub build already prevents selling a one-time legendary.

## Mobile release test

Measure the current game first. Use the same route and devices after each change. Run at least one recent iPhone in Safari and a midrange Android phone in Chrome. Record the exact models, OS, browser, graphics settings and starting battery level.

| Test | Proposed pass condition |
| --- | --- |
| Cold start on a recorded connection, three attempts | Record median time to first movement. Aim for under five seconds on a 20 Mbps connection. Defer nonstarter regions and texture sheets if needed. |
| Twenty minutes of travel, fights and a party encounter | On Balanced, aim for 95% of frames within 33.3 ms. On suitable high-end devices, target 16.7 ms at 60 FPS. Compare the first and final five minutes for heat-related slowdown. |
| Enter and leave the same instance ten times | Memory stabilizes after warm-up. No accumulating scene objects, missing art, lost input or browser reload. |
| Interrupt during a fight, resume and reopen | Movement stops when hidden. Controls recover. Reopening restores the last valid hero and no reward is duplicated. |
| Small landscape phone, portrait and large screen | Guard, target health, danger warnings and thumb controls remain readable. Check bright and dark terrain, muted audio and reduced motion. |

Keep one detailed nearby model and cheaper distant versions. Reuse materials, compress mobile textures and load new areas in small steps. Track render resolution alongside FPS so automatic scaling cannot hide loss of visual quality. Use the in-game frame readout for a quick check and a device profiler for frame-time distributions and memory.

## When to expand

First assign a character artist and animator to the hero and wolf. Pair an environment artist with a gameplay developer on the cellar and camera. Add sound design at the first playable fight. A small team can combine roles. Review the result on a phone each week.

If players can read the fight, remember the reward and sustain the mobile frame budget, reuse the tools and expand to a second class and region. If the browser misses the targets after profiling, benchmark this same scene in a native engine before committing to a rewrite. Hold new continents and extra armour tiers until the first two regions demonstrate different play.
