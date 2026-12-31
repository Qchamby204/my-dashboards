# Original Hourglass improvements

The Hourglass is a life calendar with milestone dates, relationship spans and a chosen planning horizon. Its existing dashboard stays at `the-hourglass.html`. The shared appearance loader adds `hourglass-enhancements.js` and its scoped stylesheet only on that page. The original HTML, seeded dates, tabs and storage key remain intact.

The Weeks screen now shows the next three milestones. Today and Tomorrow use calendar dates rather than elapsed hours, so daylight-saving changes do not shift the day count. Edit opens the matching Setup field; Add milestone creates and focuses one new entry.

Milestone names and emojis now update their respective properties. Text and date changes save without rebuilding the form, preserving the active mobile field. Bond end dates cannot precede their start dates. Milestone and bond deletion Undo restores only the removed item and retains later edits or additions.

The original countdown refreshes both values immediately, pauses updates while hidden and recalculates from the clock when the app returns. The horizon field is labelled as a planning assumption. These changes add no health predictions or financial calculations.

Saving still uses `hourglass:v1` on this device. A failed write displays Retry saving and Download backup instead of quietly appearing to succeed. Backup creates a JSON recovery file; it does not add a cloud sync or import workflow.

Mobile improvements include separate rows for milestone dates, wider name fields, descriptive input/delete labels, clearer bottom navigation labels, and room for the existing dialogs and toasts. Colors follow the shared appearance preference.

Verification runs the original dashboard script and enhancement in a synthetic environment. It covers independent name/emoji edits, calendar ordering, safe deletion Undo, invalid date ranges, save recovery, countdown lifecycle and direct edit/add focus. Physical iPhone and visual browser testing remain outstanding.

## Live sand (December 30, 2026 user direction)

`shared/hourglass-sand.js` and `.css` turn the Weeks and Reckoning title scenes into a glass that measures the current week of your life, the same week the wall marks as now. The top holds what is left of the week and the bottom what has gone. Levels are rewritten once a minute while the page is visible (SVG attributes and one style variable, which no page observer watches), and the falling grains are a transform animation that pauses off screen, so the page gains no frame loop. When the week turns the glass glows and flips over; the first visit in a new week plays the same turn once. A week that holds a milestone, bond or goal keeps a warm glow in its sand. Reduced motion keeps the levels and the glow without the grains or the flip. The only stored value is the last week shown, in `hourglass:sand-week`; records in `hourglass:v1` are never read for writing. `?sandturn=1` previews the turn.

## Daylight look (December 30, 2026 user direction)

The Hourglass now opens in the Daylight look Life Ledger, The Forge, Meridian and The Herald share. `shared/hourglass-daylight.js` draws a sky that follows the time of day behind the top of each page, and `shared/hourglass-daylight.css` restyles the page: the title and the live sand glass rest on the sky, cards are paper in light and night glass in dark. The life wall, the sand, the week colours and every record stay as they were. The HUD motion that suits the look still runs (the wall, the page sweep, panels rising, bars filling, the ripple on save), and the look adds an arrival, a living sky, a warmer sky while the glass flips at a new week, and a once-a-day sky moment on a birthday, a marked day or a milestone's anniversary. The only stored value is the day that moment last played, in `hourglass:daylight-moment`. `?look=hud` shows the older HUD look; `?sky=18`, `?card=dark` and `?moment=1` preview a phase, a material and the moment.

Second pass (same day): your week, share lived and a life bar sit on the sky on Weeks, Reckoning's days count sits on the sky, the wall uses warm sand, sky and sage with soft labels and a small sun for this week, and the ground under the cards is warm sand by day.

Third pass (same day): the wheel sits in front of a sky-to-sand backdrop and is lit from the front, the time rail and its controls are sand and sky pills, the glass has frosted bulbs and a shadow, the life bar marks where you are, Ahead of you is a path of stops, and Reckoning, The Climb and Setup share the same colours and type.

Fourth pass (same day): the sky behind the wheel follows the age the time rail shows, from dawn at birth to night at 95; more grains fall in the glass; the dunes move slower than the cards on scroll; the week number rises in place on arrival.

Fifth pass (same day): your life clock, a life of the planning age read as one day from 6 AM at birth to midnight, on Reckoning's sky and beside each mark in Ahead of you; a tap turns the Weeks glass over for play.
