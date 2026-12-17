# ATLAS · Scenario generation and balance

[Current mechanics](DESIGN.md) · [Five-game findings](docs/Balance-Findings.md) · [Recorded results](docs/balance/)

## What changes between runs

Permute each row’s three due dates independently. Assign the two pressure waves to two different rows. Keep dates, service types, opening sites and total scheduled work constant.

The proposed first catalog has 1,296 distinct input configurations. Seed 0 is the original reference board. Keep the selected configuration, rules version and seed in the save. Show the whole schedule from turn one. Every action and reply thereafter is deterministic.

## Before committing to interface work

The tested script wins 1,208 of 1,296 calendars. Rotating the queue by one to four cards left that same script winning 900, 998, 924 and 1,288 times. Test changing the location of scarce service types relative to expansion access next. Ask which city the player would delegate differently.

Keep the current thresholds for this comparison. An automatically found win demonstrates feasibility. For a release candidate, inspect two or more substantially different early decisions, assess recovery after a poor order, and look for a fixed script that trivializes many seeds. A failed search requires more investigation. The developer records include solutions and should stay outside the playable build.

## Run locally

Use Node 20 or newer with npm. No dependency installation is needed.

```sh
npm test
npm run balance -- --start=0 --count=5 --width=48 --json=sample.json
npm run transfer
npm run stress
```

Run `npm run rotation` for the separate opening queue experiment.

The default balance run uses a bounded forward search. It keeps high-ranked states plus a sample of alternative first orders. It deduplicates positions at each depth and checks each surviving winning route by replay. It counts a single representative for identical last-step outcomes from a given prefix. It can miss wins. The same prefix can lead to several successes.

| Seed | Wins found | Positions at turn 3 on winning routes | Final states | First orders |
|---|---:|---:|---:|---:|
| 0 | 1,734 | 11 | 1139 | 11 |
| 1 | 1,643 | 9 | 981 | 9 |
| 2 | 2,247 | 12 | 1951 | 12 |
| 3 | 2,093 | 10 | 1611 | 10 |
| 4 | 1,835 | 11 | 1733 | 11 |

`npm run transfer` tests the reference scripts and selected examples across the entire catalog. `npm run stress` searches for a single reusable script. That script won 1,163/1,248 (93.2%) on layouts outside its first 48 training seeds. Failed and illegal scripts stay in the denominator. These statistics describe this generator and this search.

## Replay notation

Uppercase A–K admits a site or office, lowercase delegates, + resumes, @ expedites and - waits. A missing suffix selects Pressure on that turn. Use :age or :A for Age or Protect A. The search chooses priority explicitly every period, so previously selected priorities never constrain later choices.

## Scope

The model reproduces the rules required to test wins. It omits presentation, persistence and historical detail that cannot influence play. It validates player input through the replay path. Use `orders` before calling the lower-level `step` directly. Keep the provisional rule examples in developer tests.
