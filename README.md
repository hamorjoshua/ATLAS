# ATLAS · The Common Bench

Serve the checkout with `python3 -m http.server 3000` and open [the portrait campaign](http://localhost:3000/). Play the 36-period seed-zero Lesson or use the Lesson menu to start at period 16 or 21. Tap a neighbouring city to invite it. The clockwise roll starts at the crown. Tap or drag a waiting judge to bring them forward. Seal the sitting to advance. Undo revisits the previous sitting. Reloading starts a new game.

Open [the offline trial](playtest.html) directly. Answer four blind forecasts, then compare the return decisions under two treasury requirements. This is a short study of the roll.

**Save responses** downloads a local JSON file. Run `npm run results -- path/to/file.json` to score it. Run `npm run cards` to rebuild the trial and paper materials.

[Title screen](docs/title-screen.jpg) · [Portrait board](docs/portrait-board.png) · [Wide board](docs/wide-board.jpg) · Period 16 with Ivel joining the bench

## Rules and checks

[Rules 3](DESIGN.md) · [Provisional balance](BALANCE.md) · [Interface](THEME_AND_UX.md)

Use Node.js 20 or newer. Run `npm test` for the rules and fixtures, then `npm run balance` for the three checks. No package installation is needed.

The Git tag `lab-2026-12-17` preserves the pre-cleanup main branch, including the archived studies, tools and route data. Inspect it with `git ls-tree -r --name-only lab-2026-12-17`.

## Board playback

Open the title screen to choose Normal, Half speed or Instant. Tap anywhere during a turn or press Escape to skip. The system’s reduced motion setting takes precedence. The games share the preference on the same origin. Each standalone checkout includes the shared step runner in `steps.mjs` and text-free artwork in `pieces/`.

Run `python tools/check_board.py` with Python Playwright and Chromium installed to check the board at phone and desktop widths, signing, interruptions and reduced motion. The check serves this checkout on a temporary loopback port and uses an isolated browser session.

## Tips and home-screen artwork

Tap the game title to turn tips on or off, or choose **Show every tip again**. Open **Rules · Tips** below the board to reread filed notes. The reading list and setting are saved per game on this device. The ordered conditions live in `hints.mjs`. The shared `tips.mjs` waits for dialogs and animations to finish and limits ordinary notes to one per turn.

The Lesson introduces offices and delegation after the first review. Once revealed, the controls stay visible through Undo. The solver test replays a win without using either option in the first three periods.

Run `npm run build` for a Pages-ready `dist/` with relative manifest and icon links. The build adds startup links for 20 device profiles in both orientations. To refresh the checked-in artwork from `docs/icon-master.png`, run `node tools/icons.mjs` with ImageMagick’s `convert` installed. Normal builds use the exported PNGs directly.
