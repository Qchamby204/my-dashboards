# Wildfront mobile performance review

Local-only comparisons originally against 330c2721056b363e512f487f84fdad7210459d3d, then against the reconciled main tip. The tests use disposable browser contexts, never the player's browser or live repository.

## Set up

Use Node 20+, Python 3 and Playwright with a Chromium browser available. A local headless Chromium 131 binary was used for the recorded comparison. Set CHROMIUM_PATH to a compatible executable or install Playwright's Chromium with its normal setup command. These browser helpers are opt-in and are not part of the quick Node-only suite.

Create a baseline worktree and host both checkouts locally in separate terminals:

```sh
git worktree add --detach /tmp/wildfront-baseline 330c2721056b363e512f487f84fdad7210459d3d
python wildsong/tests/mobile-review/serve.py 8765 /tmp/wildfront-baseline
python wildsong/tests/mobile-review/serve.py 8766 .
```

From the candidate checkout, run (one process at a time for comparable profiling):

```sh
node wildsong/tests/mobile-performance.cjs
node wildsong/tests/offline.cjs
node wildsong/tests/update.cjs
node wildsong/tests/handling.cjs
node wildsong/tests/touchpoints.cjs
node wildsong/tests/articulation.cjs
node wildsong/tests/first-clash.cjs
node wildsong/tests/mobile-review/profile.cjs 8765 3
node wildsong/tests/mobile-review/profile.cjs 8766 3
node wildsong/tests/mobile-review/touch.cjs 8765 8766
node wildsong/tests/mobile-review/weighted-trail.cjs 8765 8766
node wildsong/tests/mobile-review/overworld.cjs 8765 8766 3
node wildsong/tests/mobile-review/terrain-visual.cjs 8765 8766 /tmp/wildfront-visual
node wildsong/tests/terrain-projection.cjs
node wildsong/tests/terrain-render-cache.cjs
node wildsong/tests/survey-render-cache.cjs
node wildsong/tests/mobile-review/visual-memory.cjs 8765 8766
node wildsong/tests/mobile-review/offline-save.cjs 8765 8766
```

Profile uses a 390×844 CSS-pixel touchscreen viewport, DPR 3, fresh contexts, 4× CDP CPU throttling and simulated 40 ms latency / 10 Mbit/s for startup; it resets throttling for the fixed Bell Square field and First Clash rendering samples. It reports medians/p95 per sample, not a real iPhone benchmark. Title resources are counted 2.5 seconds after boot. Route planning probes exercise 80 deterministic map targets. The repeated-tap lab measures pointer-handler work and pointerup-to-first-step scheduling, not screen presentation latency.

The weighted-trail comparison runs three alternating trials on the real initial Bellhaven map, using a blocked north-bank objective and a reachable destination. It separately measures 60 repeated closed-route queries, 30 forced fresh reachable searches (at 4× CPU throttling), and a 2.4-second closed-guide render sample without throttling. A result of 0 ms means below the browser timer's resolution, not zero work. Frame pacing can be GPU/scheduling limited even when the measured render calls become cheaper. The Node weighted-trail-cache test checks 100 exact choices against the earlier weighted search, plus invalidation and result copying.

The overworld comparison alternates three fresh 390×844 DPR 3 Chromium sessions on the same reconciled game. It checks real scenery identity/order and counts the visibility predicates in 400 stable-camera selections; it separately measures idle and 29-tile ground-route frame pacing, normal animation and the number of actual logical steps. This is not an iPhone GPU benchmark. Terrain projection compares every original-resolution strip and its order to the previous geometry in 24 viewport/camera configurations; the scenery test compares 300 exact selections. The mini chart cache test checks background rebuilds only when the relief or canvas size changes. The terrain visual harness exports 16 fixed-clock full-game-canvas PNGs per build (all eight coast maps in both lenses) for pixel comparison. It does not write a real player's save.

The visual test compares nine fixed-clock full-resolution pose rasterizations under a mirrored/rotated transform, allowing a small rounding tolerance (0.1% pixels and 16 maximum channel units). It also loads the same 8-island illustrations and reports retained cache entries and width × height × 4 decoded RGBA estimates. JS heap is not total process memory. The offline-save test downloads all packs, transfers a disposable baseline save fixture containing both slots and associated records, starts the candidate offline, checks byte equality before resume, and loads a packaged legendary image.

For a real same-origin service-worker upgrade, use a disposable symlink. The test creates both saves and recovery records on the original release, installs every optional art pack, verifies the original offline, changes the symlink to the candidate, uses the supported play.html upgrade path, asserts every art pack was reused and every save record is byte-identical, installs only the remaining resources, and resumes offline:

```sh
ln -s /tmp/wildfront-baseline /tmp/wildfront-update-root
python wildsong/tests/mobile-review/serve.py 8767 /tmp/wildfront-update-root
# From a separate terminal in the candidate repository:
node wildsong/tests/mobile-review/in-place-update.cjs 8767 /tmp/wildfront-baseline "$PWD" /tmp/wildfront-update-root
```

Never point this harness at production or the user's browser. The supplied symlink is replaced atomically during the test and restored in finally. Do not publish from the baseline worktree. Before release, reconcile against the current production branch, regenerate using python wildsong/release.py, rerun tests and use device Safari and installed home-screen checks. The historical campaign assertion assumed the arena field never animates before the fighter; the corrected check independently identifies both fighter actions and checks the guarded defender's actual recoil.

## Phase 5 terrain-section experiment

```sh
node wildsong/tests/terrain-section-shadows.cjs
node wildsong/tests/tide-projection.cjs
node wildsong/tests/mobile-review/terrain-build.cjs 8765 8766
```

The shadow fixture compares the exact original bounds and order for 357 sections on each actual generated island (plus fractional, negative, boundary and oversized synthetic objects). The tide fixture compares 96 canvas command sequences against the original projection, including all paint properties, geometry, shoals and time-varying crests. The cold-terrain browser bench clears only in-memory terrain sections between paired camera placements and times the original `get` calls and complete landscape draw. It uses disposable Chromium contexts and 390×844/DPR 2, not a physical iPhone. Results describe an experimental candidate, not a proven whole-game FPS gain.

## Phase 5 follow-up: controlled movement, skyline memory and combat recovery

The earlier independent-context walking sample regressed. To isolate the
terrain changes, the paired harness alternates ABBA BAAB in a single mobile
Chromium context with predecoded art and the same 29-tile route and save.
The original terrain implementation is read directly from the baseline;
the instrumented disposable checkout must **never** be published.

```sh
git worktree add --detach /tmp/wildfront-paired 4b242efd2ea6188df75d9060aedab45b47de3a1c
node wildsong/tests/mobile-review/paired-terrain.cjs 8768 /tmp/wildfront-paired "$PWD" --emit > /tmp/paired-terrain.js
cp /tmp/paired-terrain.js /tmp/wildfront-paired/wildsong/terrain-detail.js
(cd /tmp/wildfront-paired && python wildsong/release.py)
python wildsong/tests/mobile-review/serve.py 8768 /tmp/wildfront-paired
# Separate terminal; use an unmodified baseline checkout here.
node wildsong/tests/mobile-review/paired-terrain.cjs 8768 /tmp/wildfront-baseline "$PWD"
```

On the Phase 4 base (4b242ef), median of four per-variant trial medians:
renderMap 10.05 -> 9.30 ms (-7.5%), landscape 6.60 -> 6.00 ms (-9.1%).
Median of trial p95 render time 18.05 -> 16.80 ms (-6.9%); frame interval
p95 100 -> 91.75 ms (-8.3%), median 50 -> 50 ms. All eight routes
completed all 29 steps. The cold-terrain single pair was 175.6 -> 145.5 ms.
These are controlled browser measurements of the terrain change, not
physical iPhone FPS or the subsequently updated main's end-to-end timing.

```sh
node wildsong/tests/skyline-cache.cjs
node wildsong/tests/battle-visual-completion.cjs
node wildsong/tests/perry-finish.cjs
node wildsong/tests/trainer-returns.cjs
# Existing disposable in-place upgrade command, with --skyline appended:
node wildsong/tests/mobile-review/in-place-update.cjs 8767 /tmp/wildfront-baseline "$PWD" /tmp/wildfront-update-root --skyline
```

The skyline cache keeps two full-resolution source images rather than eight.
At 1774 x 439 x 4 bytes per decoded RGBA image, that is an estimated 17.8 MiB
less strongly referenced source image data after visiting every island.
This does not measure the browser's decoded-image eviction, heap, or GPU
memory. The offline upgrade can additionally decode every full-size
skyline and verify a pixel-identical revisit after application cache eviction.
The combat test injects failures in presentation only, verifies equal
rewards, persisted victory, return to exploration, and stale tap safety.
It complements the upstream trainer checkpoint recovery tests; it does not
claim to identify every possible stuck battle.

## Phase 6: battle command rendering

Against the published Phase 5 (3ae3680), the controlled browser comparison
uses a single 390 x 844, DPR 3 touch page and alternates the original
panel/forecast functions with the candidate ABBA BAAB. The original functions
are taken from the unmodified baseline checkout; the test changes only its
disposable save fixture. Each trial makes 45 timed panel redraws, forcing
layout after each, with five preview transitions, HP/PP/status/charge/switch
changes, busy/idle transitions and a real final touchscreen attack.

```sh
node wildsong/tests/mobile-review/duel-panels.cjs 8766 /tmp/wildfront-baseline
node wildsong/tests/battle-hands.cjs
node wildsong/tests/keeper-tactics.cjs
node wildsong/tests/battle-visual-completion.cjs
node wildsong/tests/perry-finish.cjs
node wildsong/tests/trainer-returns.cjs
```

The 45-update trial consistently made 235 -> 140 panel HTML writes
(-40.4%) and 555 -> 235 forecast calls (-57.7%), including the untimed
preview transitions. Median of four trial medians for update plus forced
layout: 5.20 -> 4.00 ms (-23.1%); median of trial p95 11.35 -> 6.60 ms
(-41.9%). Every trial produced identical panel markup and serialized
save state. A real touchscreen move consumed one use and advanced exactly
one turn with two articulated rigs ready and zero page errors. These
measurements isolate command UI work, not total battle animation FPS or
physical iPhone touch-to-presentation latency. No canvas resolution,
pose, frame rate, effects, damage formula, save schema or asset changed.

The public Phase 5 deployment was verified through successful Pages run
50524881337 and service worker release 544a1d5fb8434fb0. The repository's
separate Release consistency check fails on three unrelated generated
dashboard files (Life Ledger, Hourglass, Workout Forge); the exact same
failure was confirmed on the pre-Phase-5 main. Keep unrelated dashboards
unchanged.

## Phase 7: perspective water projection and attack artwork retention

Baseline: published Phase 6 (475f5ae, release 476f291b3a50a1f2).
Candidate: 17d86b615d0564c5. The wave renderer reuses the actual
camera row's vertical and horizontal projection, bounds the horizontal
scan conservatively, and keeps the original per-cell clip, wave, shoal,
crest, alpha, and Canvas command ordering. Non-perspective and arbitrary
projection callers use their original X function. The 96 existing tide
fixtures plus 240 real-camera cases (all eight islands, five viewport
sizes, fractional and negative camera positions, two fixed timestamps)
compare exact drawing commands to the original oracle.

For controlled movement timing, use a **disposable** checkout (never
publish its instrumentation). The old and candidate water functions
alternate ABBA BAAB on the same page and same decoded artwork:

```sh
git worktree add --detach /tmp/wildfront-water 475f5aef555b919de08b9f55eadb1849fad11209
node wildsong/tests/mobile-review/paired-water.cjs 8768 /tmp/wildfront-baseline "$PWD" --emit > /tmp/wildfront-water/wildsong/terrain-detail.js
(cd /tmp/wildfront-water && python wildsong/release.py)
python wildsong/tests/mobile-review/serve.py 8768 /tmp/wildfront-water
# Separate terminal:
node wildsong/tests/mobile-review/paired-water.cjs 8768 /tmp/wildfront-baseline "$PWD"
```

All eight trials completed 29/29 logical steps. Median of four trial
medians: complete render 7.35 -> 7.05 ms (-4.1%), landscape 4.90 ->
4.75 ms (-3.1%). Median of four trial p95s: complete render 16.00 ->
12.85 ms (-19.7%), landscape 9.60 -> 8.65 ms (-9.9%); water-only
p95 0.35 -> 0.30 ms, near timer resolution. Median and p95 frame
intervals were essentially unchanged (33.3 and 66.7 ms). This is a
small noisy Chromium sample and does not demonstrate an FPS gain.

```sh
node wildsong/tests/attack-cache.cjs
node wildsong/tests/tide-projection.cjs
node wildsong/tests/terrain-projection.cjs
node wildsong/tests/mobile-review/in-place-update.cjs 8767 /tmp/wildfront-baseline "$PWD" /tmp/wildfront-update-root --skyline --attack-cache
```

The attack warm cache retains eight instead of twelve original pose sets
and touches a hit to keep the active partner recent. An ongoing cast owns
its own image references; the offline worker is unchanged. A real offline
workload of twelve distinct species (100–111) measured retained source
dimensions for an estimated 30.30 -> 20.61 MiB (-9.70 MiB, 32% less
decoded RGBA data strongly referenced by this cache). This is not total
browser/process/GPU memory. A repeatedly accessed partner survived fifteen
new foes, whereas the old FIFO lost it. An evicted set can need another
image decode, so a very rapid attack after a rare revisit may temporarily
use the existing fallback until the full-size art is ready. No artwork
is deleted, compressed further or resized. The real same-origin offline
upgrade compares original-size pixel hashes of an evicted set and launches
a real painted nonstarter attack, verifies exactly one turn and PP use,
and checks all cache and save records before the disposable test battle.

## Phase 8: sleep the inactive overworld frame loop

Baseline: published Phase 7 (b52f4d5, release 17d86b615d0564c5).
Candidate: b511928dcd27569a. The map owns at most one pending frame.
The chain stops when the document is hidden, a menu/story/result covers
the map, or another mode takes over. Closing the overlay, entering the
map or returning to the page wakes it with a fresh movement clock.
The scheduler does not change any world draw calls, rig poses, canvas
size, movement speed, battle rules or persistence format.

```sh
node wildsong/tests/field-scheduling.cjs
# Serve baseline on 8830 and candidate on 8831 using serve.py, then:
node wildsong/tests/mobile-review/field-scheduling.cjs 8830 8831
node wildsong/tests/mobile-review/in-place-update.cjs 8832 /tmp/wildfront-baseline "$PWD" /tmp/wildfront-update-root --skyline
```

In three approximately one-second samples per state, mobile Chromium
(390×844 CSS pixels, DPR 3, touch enabled) invoked the old field callback
128 times on the title screen, 178 times behind a map overlay, and 178
times in battle. The candidate invoked it zero times in all nine windows
after settling. Both builds rendered and resumed the active map, moved
exactly one logical tile with a touchscreen tap, and advanced a real
battle by one turn and one move use with two articulated rigs ready.
Twenty immediate modal open/close cycles did not multiply scheduling.
These are actual callbacks, not CPU utilization, battery or total FPS.
Active-map frame timing in separate contexts is noisy; no speedup is
claimed for the active map. No iPhone Safari trace was collected.

Same-origin offline update in Chromium from the previous release
reused all 509 cached artwork packs and retained all four save/checkpoint
records. The evicted skyline was rebuilt offline with the identical
pixel hash. No artwork, attack animation or service-worker cache policy
was changed.

## Phase 9: shared articulation geometry and dormant hidden rigs

Baseline: publicly deployed Phase 8 reconciled with the island landmark
release (d93fb94, f6678fe10244aae2). Candidate: ed2d7f7cef8dbd56.
No strip, contact plane, artwork resolution, pose exposure, movement,
combat clock, CSS fallback, or save/cache format has changed. Fixed
source-band sine/power values are computed once, using the same original
inputs and arithmetic order. New canvas elements start at zero dimensions
and get the same 320×320 backing surface immediately before their first
paint. Already-painted hidden rigs keep their last frame. If intersection
and mutation observers are available, an entirely hidden rig set sleeps,
wakes on intersection/document visibility, and releases detached canvases
via a scoped child-list observer while asleep. Older engines continue
polling. There is intentionally no quality or frame-rate downgrade.

```sh
node wildsong/tests/rig-scheduling.cjs
node wildsong/tests/mobile-review/rig-geometry.cjs /tmp/wildfront-baseline
# Serve baseline on 8835 and candidate on 8836 using serve.py, then:
node wildsong/tests/mobile-review/rig-scheduling.cjs 8835 8836
node wildsong/tests/mobile-review/field-scheduling.cjs 8835 8836 --candidate-only
node wildsong/tests/mobile-review/in-place-update.cjs 8837 /tmp/wildfront-baseline "$PWD" /tmp/wildfront-update-root --skyline
```

The paired geometry fixture compares exact Canvas source/destination
rectangles and transform arguments: 3,384 creature poses across all
282 species and 640 standing/walking NPC poses across all 80 cast IDs
(107,912 identical recorded commands). Counted runtime Math.sin calls
fell from 153,156 to 118,368 for creatures (-22.7%) and 17,920 to 1,920
for NPCs (-89.3%); one-time setup costs 61 sine calls. Wing-tip powers
are also shared. These are operation counts, not total renderer time.

Paired mobile Chromium (390×844, DPR 3, touch) compared 20 fixed-time
pixel hashes for representative creature idle/coil/strike poses and NPC
standing/walking poses. All were identical. In a disposable four-rig
fixture containing two visible originals and two concealed alternate
forms, measured backing dimensions corresponded to 1,638,400 versus
819,200 RGBA bytes (estimated 0.78 MiB not needed until first reveal;
not measured whole-browser/GPU memory). After all rigs were hidden, the
original ran 178 callbacks over three one-second windows, versus zero
in the candidate. Both alternate forms subsequently painted at 320×320;
all four surfaces released on removal, including removal while asleep.
No page errors. A real same-origin offline upgrade reused all 509 packs
and preserved four save/checkpoint records; offline skyline hashes
matched. No physical iPhone, GPU memory, battery or whole-frame FPS
measurement was made.

## Phase 10: reuse terrain classifications and waterfall seeds

Baseline: published Phase 9 (d65ad99, ed2d7f7cef8dbd56).
Candidate: 982671e970cc5624. A terrain section now reads each of the
196 cells in its existing 14×14 apron once and classifies land, road,
and paving into a temporary byte mask. This changes neither the
contour tracer nor the logical grid. A fresh snapshot is built for
every cold section, including after a bridge or terrain edit. No
cross-island terrain cache is added. Waterfall streak, foam and spray
seeds are computed once for the exact original inputs. No animation
is frozen, simplified, or drawn at a lower resolution.

```sh
node wildsong/tests/landscape-masks.cjs
node wildsong/tests/landforms.cjs
# Serve the candidate using serve.py on 8839, then:
node wildsong/tests/mobile-review/paired-landmarks.cjs 8839 /tmp/wildfront-baseline "$PWD"
node wildsong/tests/mobile-review/field-scheduling.cjs 8839 8841 --candidate-only
node wildsong/tests/mobile-review/in-place-update.cjs 8840 /tmp/wildfront-baseline "$PWD" /tmp/wildfront-update-root --skyline
```

The deterministic contour oracle tested 456 section configurations
including negative boundaries and in-place bridge edits. It matched
451,306 path commands exactly; repeated terrain reads fell from
459,930 to 89,376 (-80.6%). In the actual browser, 32 cold sections
across all eight live-generated island boards had identical pixel
hashes, with complete section-builder terrain reads dropping from
55,693 to 27,541 (-50.5%). The original waterfall issued 107
deterministic rd calls per visible frame; the candidate incurs 107
on first reveal of the first island, 68 on first reveal of each other
island, and zero on warm frames. The 48 waterfall pixel comparisons
(three timestamps in both ordinary and reduced-motion modes on
all eight islands) were identical, and the moving timestamps differed.

Paired mobile Chromium (390×844, DPR 3, touch), same page and decoded
art, alternating ABBA BAAB: median of eight island trial medians for
four cold section builds was 8.90 → 7.88 ms (-11.5%); for 80 waterfall
submissions, 4.35 → 3.88 ms (-10.9%). Timings are noisy (some islands'
medians regressed); they measure isolated JavaScript/Canvas submission
and allocation, not presented GPU FPS. Pixel hashes were read back
separately. There is a small additional retained waterfall seed table,
at most 13 shared streaks and 17 spray records per island; the 196-byte
cell mask is transient. No new large canvas or decoded artwork cache.
No physical iPhone, total memory, thermal or battery measurement was
made.

Reconciled before publication with the concurrently released diagonal-run,
companion-greeting and NPC animation update (956ea95, c567ea97385eea73).
The two production renderer files were unchanged on the new base;
regenerated release fe27d74e4a7afeca includes all 513 artwork packs and
530 app files. The paired comparison was repeated on the new base:
all 80 pixel hashes still matched, and complete terrain reads remained
55,693 → 27,541. The concurrent-load timing run was 11.15 → 11.30 ms
for section builds and 5.48 → 5.70 ms for waterfall submissions, so
the earlier favorable timings are not consistent speedups. Treat
the operation reduction as the reliable finding. The real offline
in-place upgrade reused 513/513 packages, preserved four test saves,
and reproduced the same skyline pixels. The touch movement, animated
battle and victory return browser checks passed on the new candidate.
