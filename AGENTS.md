# Dashboard design and maintenance

For interface changes, read `.agents/skills/apple-design/SKILL.md` and apply its relevant guidance. This project uses the MIT-licensed skill from https://github.com/emilkowalski/skills/tree/main/skills/apple-design (source blob `66f56807cb503fd482b86c4e0aaee5a080918242`). Its license is retained alongside it.

Use `docs/apple-design-direction.md` for the suite's visual contract and release evidence. Passing interaction tests alone does not establish aesthetic completion. Apply the contract one dashboard at a time and inspect the rendered result before publishing.

## Established product choices

- Improve one dashboard at a time. Atlas is a passive reference hub.
- The October 9 dashboard suite update plan establishes warm stone and night indigo surfaces, Figtree typography, bronze actions, 24px panels, pill controls, 14px fields and an abstract horizon mark. Life Ledger remains the interaction reference. Use the shared palette and material tokens; do not restore the former condensed headings or mineral-grey design.
- Le Chef (December 28 user direction) is a standalone app: Week, Prep, Shop and Recipes tabs, with Sunday meal prep at the centre. It does not load suite chrome, page navigation or the shared neumorphism and HUD layers, and the build leaves it alone. Prep plans, add-ons, the prep scheduler and the grocery aisle rules live in its one file; keep every prep component quantity for two people and its storage days accurate. Records stay in `chef:state` with schema 2; never drop version 1 fields. Keep its look: forest green and gold (dark), cream and brown gold (light), cut corners, gold labels and food photos. There are 23 Sunday prep plans; every plan needs a photo of its lunch bowl in shared/chef-<photo>.webp (a test checks this), plus main and cuisine fields for the Prep filters.
- Life Map has three primary tabs: Home, Projects, Calendar (October 23 user direction). Home keeps its opening card followed immediately by the daily checklist. Task capture exposes title, category and date in one form. Projects contains all projects/tasks with category filters; Calendar shows the current month, editable project timelines and a next-12-month selector. Preserve the original progress overview, Focus, Horizon, area board, Chores, Momentum and editors under Projects’ full-record tools. Its original composition lives in `atlas/life-map-legacy.html`.
- Keep explanations behind tappable, keyboard-operable **i** disclosures. Keep necessary field labels, action feedback, and errors visible.
- Life Map's header comes first. Transfer and recovery tools stay by the footer and must not leave an empty panel at the top.
- Preserve Dynamic Island clearance, rotation support, touch targets, and room for the on-screen keyboard.
- Add gesture physics or dependencies only when an actual requested gesture needs them. Native scrolling and discrete press feedback are sufficient for ordinary lists and forms.
- Respect reduced motion, reduced transparency, and increased contrast without losing state feedback.

## Content and control hierarchy

- Life Ledger keeps its original full-colour habit imagery in cards and lists. Keep navigation and utility icons in the shared line family; do not substitute those for the activity imagery.
- Content records must have a distinct format: recipe cards, activity cards and reading records need a clear title, concise metadata, separated details and a primary action. Use the shared palette without blending every record into the surrounding panel.
- Use pills for compact actions. Text-only titles and navigation links must not inherit raised button surfaces. Choices need even spacing and consistent alignment; disclosures need separate rows with an explicit expansion indicator.
- Inspect scrolled, populated and expanded states visually. Geometric containment checks alone do not establish good hierarchy, safe-area clearance or spacing.

## Implementation and records

- Extend the existing interface in place. Keep unrelated dashboards unchanged.
- Public Life Map uses the existing `lifemap_v1` browser records. Private Life Map uses its existing connected adapter. Do not move records between them automatically, seed over existing data, or migrate records merely by opening a page.
- Build with `node atlas/build.mjs`. It generates public `life-map.html` and the private assets; edit the source modules, then regenerate.
- Keep public asset references versioned when their content changes. Check the actual Pages deployment before reporting GitHub publication, and the private deployment separately when publishing there.
- `shared/atlas-refinements.js` and `.css` extend the remaining dashboards in place. The build updates their content hashes. Keep this layer free of record writes, skip Life Map's separate interaction layer, and use the shared Figtree typography. Scope new rules to the dashboard being improved.
- The source checkout's Courier manifest may lag GitHub. Never include generated episodes, manifests, recovery requests, feeds, credentials, or records in an unrelated UI publish.
- Retain the original Life Map composition and persistence checks when changing its controls. Report browser/iPhone testing only when it was actually performed.

## Shared experience contract

- Settings (December 29 user direction): every app keeps its plumbing (Cloud sync, widget connects, reminders, edit tools, backup, restore, reset, app updates) on one Settings page opened from the gear at the top right, never in the middle of a dashboard. `shared/suite-settings.js` and `.css` provide the page markup (`SuiteSettings.html`), the gear and its attention dot, and move shared panels into place with `SuiteSettings.place` (Cloud sync from the `atlas-cloud*.js` files, Reminders from `reminder-entry.js`). Life Ledger, Forge and Communicator draw it as a view inside their own page so their delegated handlers keep working; The Hourglass, Library and Atlas show it as a full-screen sheet. Meridian and Le Chef keep their own settings sheets; Meridian uses the same groups and classes. Groups appear in a fixed order: Sync, Widgets, Reminders, Customize, Backup and restore, App, Reset. The file never reads or writes records.

- Atlas is a landing map, not a tracker (December 6 user direction). `index.html` keeps the launch cards in the Gazetteer as the single source; `shared/atlas-chart.js` draws six islands from them with one province per tool, an island panel whose rows open tools directly (two taps from landing), province previews with screenshots from `shared/atlas-previews/`, one search box that lights matching provinces, keys 1–5, / and Esc, and a one-island-per-page swipe view on phones. My country (December 9 user direction) is the central island: its section starts empty, and + on a tool moves that card there; the arrow returns it to its own island. The choice is the one thing Atlas keeps, in `atlas:my-country:v1` (this browser only, included in the Vault backup). It reads no app records except through the Vault: its Settings page (the gear) holds Back up and restore, which mounts `shared/atlas-vault.js`, which downloads one backup of every app on request and restores only after the user reviews it. Apart from My country, nothing on Atlas reads or writes storage. Do not add live tiles, streaks, week strips, recents or agendas back to Atlas. When a dashboard is added or renamed, add its card, a landmark in `ICONS`, and refresh its preview screenshot.
- Streaks use shared/atlas-streak.js: saved local completion days, one missed day per rolling seven days, no count for grace days or launches. Counts can be hidden from Appearance.
- Home changes to its evening set at 18:00 local. Public projections remain read-only; private priorities retain source ownership and revision checks.
- Never embed prospecting contact datasets in public source. Imports belong to the existing private/browser record and backups.
- Completion feedback follows a verified save; no confetti, sound or animated counters. The one celebration is the HUD milestone flare in `shared/hud-core.js` (ring flare, shockwaves and a short tag when a labelled ring reaches 100% within seconds of the user's own input, or a Herald script reaches Published; November 20 user direction). Keep it silent, data-driven and reduced-motion aware. Scripted motion must check reduced motion.
- Forge's live workout runs in focus mode (`shared/forge-focus.js`, November 22 user direction): one exercise and one set at a time, weight and reps prefilled from the last session or the progression target, rest in place, and pause, hide, swap, cancel and finish behind the options menu. A set reaches the draft only when it is logged, so a prefilled number is never saved as work done. Drafts, finishing, cancelling, pausing and the rest timer stay with `shared/forge-enhancements.js`.
- HUD labels use sentence case in every app (November 20 user direction), consistent with the retired-caps rule.
- Accountability's record rules and weekly maths live in `shared/accountability-core.js`, shared by each dashboard's calendar.
