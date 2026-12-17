# ATLAS · Scenario checks under rules 2

[Rules](DESIGN.md) · [What the results mean](docs/Balance-Findings.md) · [Recorded runs](docs/balance/)

## Provisional targets

Lesson 132 · Standard 168 · Distinction 185

All additional victory tests still apply. The [trial set](scenarios.json) uses 12 of 116,640 possible generator inputs. Each has two [verified routes](docs/balance/ATLAS-routes.json) with different opening orders and different positions at turn 3. In this set 7 boards have a recorded Distinction route. An unverified medal can still be possible.

## Generated campaigns

A legal Standard route was verified for **116,640 of 116,640** inputs. See [the full result](docs/balance/ATLAS-cover.json). The 12 training fixtures serve a different purpose. The full check includes every seed, even when a particular strategy makes it easy.

Use `npm run deal -- 0` with any seed in range. The dealer checks the exact board and withholds the solution. A verified Distinction is sufficient evidence to offer it. A missing medal is inconclusive. A failed check never replaces a requested seed. Run `npm run cover` for the full catalogue. The separate `npm run audit` stores the 480 evaluation routes.

Run `npm run bench` to remove Age and to silence frontier judges one at a time. The six proof files are indexed by founding dates. The cover command replays all of them. The much slower rebuild command searches from scratch and writes a separate report.

## Reproduce the checks

Use Node 20 or later with npm. No dependency installation is needed. Run from this repository’s root.

```sh
npm test
npm run balance
npm run balance -- --start=0 --count=5 --width=48 --json=docs/balance/ATLAS.json
npm run --silent stress > docs/balance/ATLAS-stress.json
npm run --silent transfer > docs/balance/ATLAS-transfer.json
npm run --silent recipe > docs/balance/ATLAS-recipe.json
npm run --silent validation > docs/balance/ATLAS-validation.json
npm run catalog
npm run report
npm test
```

Run `npm run priority` to vary the current priority through the next review. Run `npm run recipe` before validation to refresh the affordability-aware comparison. The rotation command isolates changes to the opening roll at the lesson target with original specialties.

## Search results

| Seed | Search | Wins | Structural lines | First orders | Checkpoint positions | Final positions |
|---|---|---:|---:|---:|---:|---:|
| 0 | pooled | 1465 | 351 | 5 | 5 | 870 |
| 1 | pooled | 1618 | 244 | 7 | 7 | 895 |
| 2 | pooled | 1340 | 298 | 4 | 4 | 876 |
| 3 | pooled | 2124 | 158 | 1 | 1 | 1386 |
| 4 | pooled | 1367 | 256 | 1 | 1 | 875 |

The pooled beam keeps up to 48 states per pass and reserves some space for different starts. It merges equivalent positions and counts one final outcome per retained prefix and final position. It replays every reported victory. Structural lines ignore priority suffixes. If a pooled search misses every win, the report shows the first successful opening-specific retry alone. All these counts are lower bounds. A search miss leaves the board unresolved.

## Can a plan travel?

Choose a script on seeds 0–47 from the reference and comparison pool and try up to four single-order improvements. The strict script on 480 other boards produced **0 wins**, 0 losses and 480 illegal continuations. The transfer command evaluates the whole comparison pool and all three targets. Looking for the best script after scoring that pool is exploratory.

Each run uses the same deterministic shuffle of the remaining seeds, skipping the first block of 480 and evaluating the next 480. These are held out from script selection. Generator tuning used repeated comparisons. This is a development benchmark. Pass `-- --full` to stress or transfer to include every seed outside training. Large catalogs can be expensive.

Independent searches verified wins on 24 of the first 24 evaluation boards. On those boards the policy that waits for funds produced 2 wins, 22 losses and 0 illegal continuations. The [independent lines](docs/balance/ATLAS-validation.json) let a reviewer replay an alternative when a script fails. The full catalogue audit above checks existence separately.

## First play

Check the 13-card roll at phone width in [the offline trial](playtest.html). Regenerate it and the paper cards with `npm run cards`. Save responses after four predictions. Use `npm run results -- session1.json session2.json` with one export per session to summarize accuracy, errors at confidence 4–5, median seconds and card inspections. Keep personal responses outside this repository.

## Reading the results

Uppercase integrates a city or opens an office. Lowercase delegates. A plus resumes, @ expedites and a dash waits. The effective priority is explicit each period. A bare action uses Pressure, `:age` uses Age and `:A` protects A.

These are machine trials. Keep the keys and winning routes away from participants. The archived five-game PDF predates these rules.

## Maintaining the tools

Each checkout runs offline. Tests check the shared modules against [their pinned hashes](tools/balance/kit-lock.json). The source for the common search and report code lives in MIDAS. ARGUS maintains the matched opening and rival probes. Local rules and findings remain game-specific.
