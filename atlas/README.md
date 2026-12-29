# Atlas: a reference hub

Atlas is a passive directory of dashboards. Both the original index and private root show app links and brief descriptions, with light, dark, and system appearance. The hub does not load the planning client, query user records, generate tasks, rank priorities, or run reviews.

Earlier workspace records remain accessible through a secondary archive link. Existing databases and original app storage are retained. Individual dashboards own their functions and records.

## Dashboard 1: Life Map

Purpose: manage projects, dates, notes, and recurring household chores.

Life Map uses its original dashboard composition: quick capture, Today's plan, progress overview, Focus, Horizon, the area board, Projects, recurring Chores, and Momentum. The original editors and expandable sections are retained. Do not replace this interface with a generic tabbed project list. The preserved template matches the GitHub page before the September 8 replacement; the generated page is checked against its original render function.

Chores retain calendar-cycle recurrence and assignment to Today. Parked projects retain their wake-up rules and Horizon placement. Optional explanations use native i disclosures. Backup restoration validates dates, record lists, duplicate IDs, and unsafe fields before review. Delete Undo restores only the affected record, and status Undo preserves unrelated edits.

Atlas opens Life Map at the original GitHub Pages `life-map.html` address. All original views, editing, and backups use the existing `lifemap_v1` browser store. Opening performs no seed or migration writes. The first successful change preserves the previous bytes in `lifemap:before-github:v1`. Read failures block editing, save failures remain visible, and conflicting changes from another tab are not overwritten.

`atlas/build-life-map.mjs` generates the public page from `atlas/life-map-legacy.html`, bounded safety additions, and the browser-local adapter. The private build uses the same original interface and its existing connected adapter, without seed or migration writes on opening. Its database and private records are retained. To move private records, use Export backup in the private Life Map and Import backup on GitHub; restoration replaces the current browser board after confirmation. No private records are embedded in GitHub files.

## The Herald: retired

The public dashboard was removed on December 29, 2026, pending a replacement. Its browser records (`herald:v1` and `herald:video-style:v1`) are not cleared: Atlas Settings > Back up and restore still includes them. Do not reuse `herald:v1` with a different shape; a replacement must migrate it or use a new key.

Private Herald records and their APIs remain in this workspace. `/apps/herald` redirects to the saved content plan at `/workspace#herald`.

## Shared records

The private Life Map runs at `/apps/life-map` and saves its records across devices. Earlier private Herald records are retained for recovery.

Earlier records stored in the original browser apps need one reviewed transfer through Settings. The transfer reads only the two supported app stores and excludes contacts. Original app copies remain unchanged and do not receive background synchronization. Other original apps remain separate.

## Saving and recovery

Owner-scoped APIs enforce same-origin writes, revision checks, shared priority capacity, and atomic source/detail updates. Idle refresh protects active drafts. Failed saves retain the latest draft in the open tab, with a download option. This is online saving; unsaved drafts are not persisted after closing the tab.

Migration 0009 adds source priorities and connected app details. Applied migrations 0000 through 0009 remain unchanged. Workspace backup format 8 retains these records and supports earlier formats conservatively.

## Validation

Run `node atlas/build.mjs`, then `node --test atlas/tests/*.test.mjs`.

Automated checks cover the retired Herald redirect, Life Map editing, publication date round trips, shared source updates, concurrent saves, ownership, import review, and recovery. Tests use synthetic records and mock page elements. No live user records were transferred during development. Browser testing was not performed for this pass.
