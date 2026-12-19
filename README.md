# Wraeclast war replay

A war map and replay for the Path of Exile 2 Conquerors of Wraeclast castle war (softcore trade, HC, SSF, HC SSF).

- `index.html`: the page. It reads `data/<league>.json` (`sc`, `hc`, `ssf`, `hcssf`); pick a league with the dropdown or `#hc` in the URL.
- `collect.js`: fetches every league from `https://web.poecdn.com/api/endgame-castles/<league name>` and adds what changed (new holders, commanders and strength) to `data/`. Run `node collect.js` (Node 18 or later).
- `.github/workflows/collect.yml`: runs the collector every 15 minutes and commits `data/` when something changed, then deploys the page to GitHub Pages. It also runs on every push to `main`.

## Set up on GitHub

1. Create a **public** repository (public repos get unlimited Actions minutes) and push this folder.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**. (Not "Deploy from a branch": the collector's own commits don't trigger that, so the site would go stale.)
3. Actions → "Collect war map snapshots" → Run workflow. The run started by the first push fails if Pages wasn't set yet; that is fine.

The API sends no CORS headers, so the page can't call it from a browser; it reads the collected files instead.
Not affiliated with Grinding Gear Games.
