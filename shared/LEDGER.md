# Life Ledger: ongoing progress and weekly rhythm

The original Life Ledger URL, visual language and device-local records remain in place. This extension changes the goal model and check-in flow without introducing new health or body targets.

## Lifetime leveling

Levels remain part of the system. Saved activity earns 100 XP per existing standard check-in amount (for example, 25 pages, one workout, or five minutes of meditation). Partial amounts earn proportional XP. Habit thresholds use 52 weeks of the original normal rhythm to reach Level 99 (156 workouts, 208 standard reading sessions, or 364 days without social media). Values use the sum of their habits’ reference thresholds. Life Level 99 requires 72,800 XP (728 standard check-ins), about a year at the three default focus targets combined. These are fixed activity thresholds: changing goals, focus or week mode does not reprice past activity. Levels continue past 99; there is no annual reset. Each habit contributes to its value and the overall Life Level. Week mode, goal edits, focus choices, calendar gaps and year-end do not change earned XP. Correcting or undoing an entry recalculates that activity. Weekly catch-up contributes only its difference above dated records. Opening the dashboard derives XP from saved history without rewriting it.

The main check-in shows the Life Level and XP to the next level. Progress restores the five-value constellation, habit/value levels, next-level meters and level-up celebrations after verified saves.

## Goals and progress

Each habit can be an ongoing practice, a milestone, or an actual deadline. Practices have normal and smaller weekly targets, measured in completed days or the habit's amount. Milestones start from a saved baseline of accumulated progress; only actual deadlines require a date. There is no automatic December 31 finish or season reset.

Lasting totals include saved past records, undated legacy history, and remembered weekly catch-up. Recent weekly rhythm is shown separately. Future-dated entries do not count yet. Earned achievements remain claimed after smaller weeks, goal changes, or Undo. Archived season settings remain available in backups.

Today holds the complete daily habit card deck and nothing else. It opens on the first habit without an answer for that date, and saving a card moves to the next unanswered one. Cards and List both include every enabled habit; choosing a focus never hides a habit. Inactive cards are excluded from keyboard and screen-reader navigation. Board Work, LinkedIn Strategy, No Social Media, Chambers Wealth and Content Schedule (stored as YouTube Strategy) are retired. Their past entries keep their XP and stay in backups. A value left with no habits, such as Wealth, keeps its level.

Every card and list row shows this week against the habit's own target: seven day marks (Monday first) and a count. "Needs today" appears only when the target is still reachable and every remaining day is required. A target that can no longer be reached stays a plain count. Progress repeats this for every habit under **This week against target**, with the last four full weeks and any focus habit tagged. XP only rises, so this panel is where a slipping habit shows.

Achievements list only awards that can still be earned plus any already claimed; awards tied to retired habits leave the count. Each closed group previews the two best earned and the two closest to earn, with Show all.

Badges are drawn, not stored: the frame is the category, the colour is the value, the metal and marks are the tier (Bronze, Silver, Gold, Prism) and the picture is the habit. An unearned badge fills with light by its saved progress. The date on an earned badge is the day the dated record first reached the target; if undated entries carried it over, the card says Earned.

Saving a day or tapping Mark done both compare awards before and after, and before the new ones are recorded as claimed. A single tap interrupts only for an achievement, a Life Level or a personal reward. `[data-moment]` on the reward dialog asks `ledger-hud.js` to draw the unlock behind it. The dialog waits for you, and reduced motion shows the finished card. Awards that existing records already meet are lit without an announcement.

Blank days are unknown. A dated check-in can explicitly record "Didn't do" or return to unknown. Quick catch-up records a whole remembered weekly total and optionally completed-day count. It adds only the difference above individually dated entries, so filling in those dates later does not double count. It does not invent daily dates or streaks.

## Streak flame and week recap

Today's opening shows the saved-day streak as a flame that grows with each day and burns low until today's first check-in is saved. A save that extends the streak plays a short surge. On Sundays and Mondays, **Your week** plays a short recap of the week: days checked in, habits done, XP, the streak, the most done habit and weekly targets met. It also opens by itself once a week. Both read saved days only; see `shared/ledger-flame.js`.

## Screen time

No Social Media was retired on December 28, 2026. Past check-ins keep their XP, and saved plans omit it.

The optional screen-time timer still tracks scrolling and gaming, with a 60-minute reference point. Timer sessions, manual totals and Discern imports are independent of the habit. A session crossing midnight splits its recorded minutes by local date.

Legacy gaming totals and reading-reset fields are retained. An old gaming-only record does not automatically confirm a combined screen total. Guardrails, slips and reset notes remain separate from the daily outcome.

## Storage and backups

Existing keys remain `lifeledger:v2`, `lifeledger:goals:v2`, `lifeledger:model:v1`, `lifeledger:metrics:v1`, `lifeledger:season:v1`, and `lifeledger:drafts:v1`. Weekly goal settings, focus, week choices, catch-up and earned achievement names live inside `drafts.rhythm`, included in version 3 backups. Opening the app does not migrate or rewrite saved history. The prior season and habit simplifiers are skipped when the ongoing core is loaded.

Drafts persist separately from saved days. Saving updates by date and preserves hidden or unknown habit values. Undo affects only the last saved date. Writes verify readback; failed saves show Retry and Backup and do not claim success. Backups validate structures before confirmed restore. Older backups remain accepted and omitted fields preserve current values. Malformed records block editing and offer the original bytes in a recovery download. Browser storage remains specific to this device.

The private Atlas transfer remains restricted to its established check-ins and notes; the new fields are not transferred automatically.

## Verification

`node --test atlas/tests/ledger-original.test.mjs atlas/tests/ledger-rhythm.test.mjs` exercises saved-data compatibility, weekly calculation, catch-up deduplication, unknown/missed days, fixed screen-time boundaries, timer checkpoints, drafts, failed writes, backups, Undo and navigation. `atlas/tests/ledger-browser.py` covers isolated mobile browser journeys in Chromium and WebKit through the Life Ledger UI workflow. Physical iPhone and home-screen behavior requires separate device verification.

A user-triggered **Reset progress** in Settings or History archives saved days, drafts and rhythm records inside `drafts.archives`, then starts active levels, achievements and weekly totals at zero. Goals and habit settings stay. Archives are included in normal backups and can be restored from History. `drafts.resetPending` journals the explicit reset before the active day key is cleared, so interrupted writes can resume without discarding the archived record. There is no reset on a date boundary or merely opening the app. The scrolling recovery shortcut appears only in Today; a running screen-time timer remains available in all tabs.

## Glance iPhone widget (Dec 26)

`shared/glance-widget.js` sends today's list, this week's counts and the next Hourglass milestone to the Glance Supabase project after each verified save. It is one way: habits are ticked only in Life Ledger, and the widget only displays. Amounts, notes, history and AUM are never sent. The owner code lives in this browser's IndexedDB (`ledger-glance-widget`), outside backups and Atlas Cloud. The widget receives a SHA-256 of it, which can read but not write. Connect from Settings (the gear), Widgets, Glance widget.
