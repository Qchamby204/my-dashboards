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
