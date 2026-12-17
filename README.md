# ATLAS · The Common Bench

Serve the checkout with `python3 -m http.server 3000` and open [the portrait campaign](http://localhost:3000/). Play the 36-period seed-zero Lesson or use the Lesson menu to start at period 16 or 21. A draft changes only the preview until you sign. Undo revisits the previous sitting. Reloading starts a new game.

Open [the offline trial](playtest.html) directly. Answer four blind forecasts, then compare the return decisions under two treasury requirements. This is a short study of the roll.

**Save responses** downloads a local JSON file. Run `npm run results -- path/to/file.json` to score it. Run `npm run cards` to rebuild the trial and paper materials.

[Portrait board](docs/portrait-board.png) · [Wide board](docs/wide-board.jpg) · Period 16 with Ivel joining the bench

## Rules and checks

[Rules 3](DESIGN.md) · [Provisional balance](BALANCE.md) · [Interface](THEME_AND_UX.md)

Use Node.js 20 or newer. Run `npm test` for the rules and fixtures, then `npm run balance` for the three checks. No package installation is needed.

The Git tag `lab-2026-12-17` preserves the pre-cleanup main branch, including the archived studies, tools and route data. Inspect it with `git ls-tree -r --name-only lab-2026-12-17`.
