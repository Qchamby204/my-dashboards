# Auggie • Together

Editable source for the family care dashboard launched from Atlas. The main screens are Home, Play and Tracker. Start in `app/care-app.tsx`. The window timers, checklist and history share `app/rhythm.tsx`. The illustrated tummy-time logger is in `app/play-journal.tsx`.

This public working copy uses example household settings and synthetic test fixtures. Production records live in the private site's D1 database. GitHub changes are not automatically deployed to the journal.

## Windows and play

- Woke up ends an active sleep and opens a wake window. Fell asleep ends the wake and any active play at the same instant. The wind-down checklist is optional and belongs to the current wake. Change and nursing are cues only.
- Tracker opens on Windows. The timeline nests timed play under a wake window. Averages use finished wakes, and daily totals split at midnight. Growth, observations, activities and notes remain in Growth & care. Earlier feeds, pumping, bottles and diapers are in Archive and the full export.
- `/api/rhythm` uses the existing authenticated journal and event table. Each wake uses kind `wake` with checked keys in `subtype`. Sleep and tummy sessions retain their existing kinds. Upright play is timed `exercise` with subtype `upright`. Other play uses an empty exercise subtype. Untimed observations and exercise checks do not add play minutes.
- The route validates transitions with `lib/rhythm.ts` and commits changed rows in one conditional SQL statement. No schema migration or data conversion is needed. A timer started under an older version can be stopped in the new interface.

## Development

Use Node 22.13 or later and pnpm. From this folder run `pnpm install --frozen-lockfile` and `pnpm dev`. The app requires a compatible Sites runtime with sign-in and a local D1 binding for data-backed flows. Schema migrations are in `drizzle/`.

Run `node --experimental-strip-types --test tests/*.test.ts` for unit checks. After a production Worker build, run `node tests/api.integration.mjs` against an isolated test database. For a separate deployment, configure your own Site project and database. The source folder is independent of the private deployment.
