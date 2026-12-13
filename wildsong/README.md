# Wildsong · The Singing Sea

[Play Wildsong](https://qchamby204.github.io/my-dashboards/wildsong/)

Explore eight islands, choose one of three partners and discover 282 wildlings. Use **Starters** on the title screen to see each evolution and awakened form.

## Install on iPhone

1. Open the game link in Safari. Use **Share** and **Add to Home Screen**. Enable **Open as Web App** and tap **Add**.
2. Launch Wildsong from the new icon while online.
3. To play without a connection, choose **Save files → Download for offline play**. Keep the app open until **Ready offline** appears. Allow about 60 MB of data plus space for the browser cache.
4. A browser or phone can clear downloaded files. After a game update, check offline readiness again before travelling.

## Bring an existing adventure

Progress stays in local storage. An installation, a browser and a different game URL may each have separate saves. On the device and site with your progress, finish any active battle, return to the title and select **Save files → Export**. Save the JSON file in Files. Open the new app from its Home Screen icon, choose **Save files → Import** in an empty slot and confirm the adventure. Check your team before removing the original. Keep a separate export as a backup.

## Development

Serve the repository at localhost over HTTP or use HTTPS. The service worker needs a secure context and is confined to this directory. To run locally, use `python3 -m http.server 8000` at the repository root and visit `http://localhost:8000/wildsong/`. No package install is needed.

- The game scripts, CSS, fonts, icons and cover art are ordinary static files.
- The art directory contains standard uncompressed ZIP files. Every WebP retains its original path and bytes. The worker uses the index to load a scene on demand, checks each pack with SHA-256 and serves the matching byte ranges as WebP. It never needs access to another app’s cache.
- To edit artwork, extract the packs into a temporary directory, edit the images there and run `python3 pack.py /path/to/temporary-directory .` from this directory. The input must contain the full collection of extracted images. The output replaces the generated packs and index. Keep a backup.
- After any changes, run `python3 release.py` here to version asset references and regenerate the worker catalogue. Commit the generated files along with the edits.
- Run `node tests/offline.cjs` and `node tests/playthrough.cjs` with Node 22 or newer. These use disposable storage. The offline test reads the published pack format and simulates an interrupted install and a cold restart. The campaign suite runs all three partners in Story and Veteran modes.

Font licence notices are in OFL.txt and dawn/Fraunces-OFL.txt.
