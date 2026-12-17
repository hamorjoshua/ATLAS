# ATLAS · Administrative overextension

> How much of a growing system can you afford to govern directly?

ATLAS is a repository codename. All labels below describe functions. Setting, historical period, final title, artwork and narrative are open. This is a design for an original single-player game. It describes a proposed first playable build.

## 1. What makes the game work

**Core.** Expansion changes both the obligations you must meet and the order in which you can meet them. A city contributes a specialist to the rotating bench. The judge changes which cases can be heard. Only opening an office adds a daily hearing. It also acquires a permanent claim on service. The specialist can work anywhere with the same requirement. The new claim belongs to one place.

The player chooses the shape of the administration. It keeps working when left alone. A sound policy should carry several periods, then fail for a reason the player can recognize. A card that arrives just after a deadline can be more damaging than a missing card. Bringing more work into the system can actually solve this by changing the rotation.

There are three ways to manage pressure. Add capacity and inherit its maintenance, reorganize the queue for immediate relief, or delegate a territory and give up the use of its specialist. Early expansion can reward a larger staff. Later, the same staff may need fewer territories under direct control to keep up.

**Baseline.** The following board, costs, schedules and thresholds form one reproducible scenario. They are tuning proposals. Keep the two consequences of expansion together when testing changes.

### Core scenario generation

Permute the three assize dates independently in each row. Assign the two pressure waves to different rows. Deal two X, two Y and two Z specialties to D–I in any of 90 arrangements. Each city supplies the same specialty it requires. The founders, both senior justices, office types and total scheduled work stay fixed.

The generator has 116,640 candidate configurations under rules version 2. The tables and worked decisions below use seed zero. Show the realized board and calendar at setup. Save them with the seed, rules version and objective. Keep earlier saves on their original board and objective.

**Provisional objectives, in credit**

Lesson 132 · Standard 168 · Distinction 185

Standard is the default for balance tests. All other victory conditions apply at every level. Offer Distinction only when a replay on this board has earned it.

### Before building the interface

For a generated campaign use `deal(seed, proof)` from [the verified dealer](tools/balance/deal.mjs). Show the requested board only after a legal Standard win replays. On a search miss report the seed as unresolved. Never silently reroll. Keep the 12 [verified playtest boards](scenarios.json) as teaching fixtures. Each has [two winning lines](docs/balance/ATLAS-routes.json) with different opening orders and different positions at the first checkpoint. See [the audit](BALANCE.md) for coverage beyond those fixtures. Run `npm test`, `npm run balance` and the [scenario checks](BALANCE.md) after a rule change.

Compare delegation dates with an order that waits until it is affordable. Count structural routes separately from free priority changes. Use the [13-card trial](playtest.html) before freezing the phone layout.

## 2. Starting position

The board has three rows, `ABC / DEF / GHI`. Each site touches only its horizontal and vertical neighbors. A, B and C start under direct control. The rest are available. A link grants access for expansion. Service itself can cross any distance.

The **assize calendar** sets a recurring date for each city, once every three periods. Each cell gives the site, the service type it both supplies and needs, and the due period within each group of three. The site letter identifies the source of its card, even when several cards do the same work.

| Row | Left | Center | Right |
|---|---|---|---|
| 1 | A · X · 1 | B · Y · 2 | C · Z · 3 |
| 2 | D · Y · 1 | E · X · 2 | F · Z · 3 |
| 3 | G · X · 3 | H · Z · 1 | I · Y · 2 |

Start at the opening of period 1 with 10 funds, 8 confidence out of 8, zero credit and no outstanding work. The administration has two processing slots per period. No offices exist. The queue runs from left to right.

| Position | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Card ID | B | W1 | C | A | W2 |
| Can serve | Y | Any | Z | X | Any |

W1 and W2 are permanent generalists. In The Common Bench they are the federation’s two senior justices. Neither belongs to a city, so both stay on the roll through every delegation. Every other card has exactly one source. A site or office keeps a dated list of unmet tasks in creation order. Each task takes one matching card. Multiple tasks can be cleared at a site in one period.

## 3. What the player controls

At the start of each period choose **one** structural order or wait. Spending uses the opening balance. Rejected orders leave all state untouched.

| Order | Funds | Immediate effect |
|---|---:|---|
| Integrate | 3 | Choose an available neighbor of a direct site. Place it under direct control and append its card. Its schedule starts now. |
| Establish | 5 | Open J or K if absent. Append its card, add one processing slot and begin its maintenance schedule. Each exists at most once. |
| Delegate | 1 | Move a direct site to local control. Remove its exact card wherever it is. Transfer its backlog intact. At least one site must remain direct. |
| Resume | 2 + autonomy | Reclaim a local site and append its card. Keep every pending task and clear its autonomy. Reclaiming needs no adjacent site. |
| Expedite | 1 | Move one card outside the coming draw to the front, preserving the order of all others. The draw size stays fixed. |
| Wait | 0 | Keep the structure unchanged. All recurring operations still run. |

A locally controlled site cannot serve as the point of origin for further integration. Existing holdings remain connected administratively even when their access path is delegated. J and K are central offices outside the map. Their opening is permanent for this run.

The player can also choose one **standing priority** at no cost. Keep it until changed. During a draft, changing priority recomputes every assignment. There is no need to tap each task.

- **Pressure** selects the largest backlog, then the oldest first task, then ascending source ID. This is the default.
- **Age** remains available in details for existing replays. It selects the oldest first task, then the largest backlog, then ascending ID.
- **Protect** names one current direct site or office. Clear its matching work first, then use Pressure. Fall back to Pressure permanently if it leaves central control.

## 4. Resolution of one period

Apply the structural order and standing priority, then perform these steps in order. Use the current one-based period `t` throughout.

1. **Generate work.** At each integrated site, including local sites, append one task if its due period equals `1 + ((t - 1) mod 3)`. Unacquired sites accumulate nothing. For coincident tasks, insert the regular task before additional work.
2. **Apply pressure.** At periods 14, 20, 26 and 32, add one task at each integrated site in the first selected row (D–F on seed zero). At periods 29 and 35 do the same in the second selected row (G–I on seed zero). All additional tasks use the site's ordinary type. The entire calendar is public from the beginning.
3. **Add office work.** J contributes an X card and owes one X task on odd periods. K contributes a Y card and owes one Y task on even periods. A newly opened office can owe work immediately. An office task competes on exactly the same terms as site work.
4. **Resolve local service.** Each delegated site clears its own oldest task if any. It clears at most one. It neither supplies nor receives central service. On each successful local clearance increase autonomy by one, capped at 3. This is the future cost of reclaiming authority.
5. **Process central cards.** Repeat `2 + open offices` times. Remove the front card, select among matching direct sites and offices with a backlog using the current priority, clear the oldest task at the chosen target and append the card to the tail. Re-evaluate after every card. An idle card still rotates. If the queue is shorter than the draw, continue around it.
6. **Check confidence.** Count all sites and offices with at least two tasks still due. Lose one confidence per such source, including local sites. Clamp at zero. At zero the run ends immediately, before any review.
7. **Review every third period.** Add one fund and two credit for each direct site with no backlog. Add one credit and zero funds for each clear local site. Offices generate no income or credit. If no source had two outstanding tasks at step 6, recover one confidence up to 8. Record the review even if nothing was earned.
8. **Close.** After the period 36 review, evaluate the finish. Otherwise increment the period. Keep every queue position, backlog, balance, priority and delegation.

An unpaid office still supplies its processing slot. It can erode confidence just like a neglected territory. Order costs are the only expenditure. A zero balance permits waiting and changing priority.

## 5. Why expansion is a timing decision

Integrate D in period 1. Funds fall to 7. D appends its Y card and both A and D have work due. B clears D, then W1 clears A. The queue now reads `C A W2 D B W1`.

Integrate E in period 2. Funds fall to 4. B and E need service. C finds no Z work and rotates unused. A clears E. B waits. In period 3, waiting lets W2 clear B because it is older than C's new task. D cannot serve C, so C misses the review. Four clean sites return 4 funds and 8 credit. The closing balance is 8.

Now rewind the draft to period 2 and compare expediting W2 instead of integrating E. W2 clears B and C rotates unused. The changed queue persists. The comparison should report both the money available at review and the site excluded by spending the period on reorganization.

**A useful warning.** With all nine sites direct, a three-period cycle generates nine ordinary tasks. Two offices add another three maintenance tasks per three periods on average. Twelve draws leave no spare capacity even before the extra work arrives. Service types and timing make that theoretical ceiling hard to reach.

## 6. Campaign and finish

The first 12 periods let the player choose which types to acquire. The middle 12 put extra work on the first pressure row. The last 12 add the second wave. No board reset occurs.

To succeed after period 36, retain positive confidence, hold at least eight sites, govern at least five directly and accumulate at least **168 credit on Standard**. Show each shortfall separately. Rank successful runs by credit, then confidence, then remaining funds. Keep exact ties. A player who never expands can earn at most 72 credit.

The closing report should identify the most productive acquisition, the card responsible for the most idle draws and the longest delay. Use actual review credit by site and task history. Distinguish a task that missed a review from one that damaged confidence.

### Lesson replay

Use Pressure throughout. The following is a regression fixture for the proposed rules. Wait on every omitted period.

| Periods | Orders in period order |
|---|---|
| 1, 2, 4, 5 | Integrate D, integrate E, establish J, integrate F |
| 7, 10, 13, 16 | Integrate G, integrate H, establish K, integrate I |
| 17, 18, 19 | Delegate F, delegate I, delegate G |

Expect 34 credit at period 12, 84 at 24 and 142 at 36. Finish with six direct sites, 40 funds and 8 confidence. With the same opening through period 16 and no delegation or further orders, confidence reaches zero in period 27. This pair isolates the value of letting go. The 142-credit route wins the lesson and misses Standard by 26.

### Standard replay

The [seed-zero replay](docs/balance/ATLAS.json) earns 191 credit. Its first delegation sends B home in period 5. It brings H back in period 9 and later reclaims other cities. Compare the value of a temporary release with the lesson’s permanent withdrawals. The replay gives each period’s effective priority explicitly. A bare order uses Pressure, `:age` uses Age and a city suffix protects that city. The interface carries the chosen setting into the next draft.

## 7. Portrait interaction

Show the next review, funds, confidence and credit target above the nine sites. Each site needs only its type, pending count and due tick. Use a distinct outline for local control. Put office backlogs next to the two additional slot indicators.

Below the board, show the next draw, then the next few cards on one horizontally inspectable strip. Touching a card lights its eligible destinations and predicted assignment. Tapping a site brings up integration or delegation, its service record and the future price of recall. Expose Expedite through a tap as well as a drag.

Compare the current plan with waiting through the next review. Extend to six periods on request with unchanged priority and no new orders. Show idle draws by type and the earliest source that would cost confidence. A useful explanation reads “C missed review 3. W2 served the older task at B. D could only serve Y.”

## 8. State and implementation checks

Persist period, funds, confidence, credit, priority, ordered card IDs, open offices, site modes, autonomy, creation periods of every pending task and the completed reviews. Keep a service log keyed by period, slot, source and recipient. Derive legal neighbors, type counts and draw capacity. Retain the scenario's schedule with its rules version.

- Assert that every direct site and active office appears exactly once in the queue, every local site appears zero times and both generalists survive all orders.
- Assert that opening backlog plus generated tasks equals cleared work plus closing backlog for every source, including transfers of authority.
- Test an office opening on its due period, a simultaneous extra task, a priority target removed by delegation, an idle specialist before a review and zero confidence on a review.
- For playtests compare early integration, early office construction, selective delegation and repeated expediting from identical openings. Track unused draws while work exists, missed reviews, money spent reclaiming sites and credit by control mode. Investigate any policy that makes all three service types interchangeable.

## 9. Development sequence

1. Implement queue rotation, obligations and reviews. Reproduce the first three periods and show why C is late.
2. Add local control and offices. Replay both complete trajectories and validate every intermediate balance.
3. Build the portrait planner, history and offline resume. Compare a structural change with waiting using the same simulation.
4. Test local access at an additional autonomy cost as a separate rule change.

The open balancing question is whether a second office remains an interesting commitment once delegation is understood. Measure office timing and total obligations before changing the price.

### Longer campaign experiment

Carry the organization into a second 36-period term. Keep office commitments, queue order, autonomy, funds, confidence and unfinished work. Reset only the period and term credit. For the second term, rotate the additional workload by one row, moving the first pressure from D–F to G–I and the second from G–I to A–C. Announce the change at period 25 of the first term. Score each term separately and compare the weaker result.

The question is whether a player preparing for a second term will keep an apparently inefficient specialist or delay delegation. Compare with a fresh start under the new schedule. Retune the second target independently after measuring the advantage of inherited territory.

## 10. Mobile and engineering conventions

**Direction.** Keep the first playable version self-contained and inspectable. Use an abstract board with functional labels. Let the player recognize places by their position, understand an autonomous decision and inspect how an earlier order produced the current situation. Keep the worked solutions in development materials.

### From a draft to a saved turn

- Start paused. Offer step, run to review and stop before a confidence loss. Running assumes wait with the current priority. Backgrounding pauses play. Resume at the last committed decision with a short report of pending effects. The baseline has no calendar or resource changes while away.
- Target a 390 × 844 portrait viewport with a compact layout at 360 × 740. Keep the current decision and its main consequence visible together. Allow details to scroll in a sheet. Provide 44 × 44 CSS pixel touch targets, keyboard equivalents, text labels for symbols and reduced motion. Every drag or long press needs a tap alternative.
- Make the draft reversible until confirmation. Show the cost and the first consequence that cannot be undone. A forecast runs the same rules as a commit on an isolated copy. Distinguish the exact next result from any longer projection that assumes additional choices.
- Write one versioned save after each complete decision. Include scenario and rules versions, the committed position, action history and pending effects. Retain the previous valid save if a write fails. A reload must never repeat a payment, automatic response or settlement. Offer backup export and validated restore before replacing a live run.

### First build and acceptance

Use a pure JavaScript rules module with operations for initialization, legal orders, simulation and result evaluation. Given the same state and order, simulation returns the same next state and ordered event list. Record causes with stable entity IDs so previews, history and tests can use the same explanation. Keep device time, presentation and storage outside the rules.

Package independently with Vite, a web app manifest, locally bundled assets, relative asset paths and a service worker scoped to this repository's URL. Use `atlas` as the namespace for saves and caches. Apply updates between drafts and preserve the current run across compatible updates.

Provide `npm test` for the rule examples and replay checks, `npm run balance` for strategy comparisons, and `npm run build` followed by `npm run preview` for the installable version. On a phone, install from HTTPS, play through a review with a delegated site, close, reopen offline and compare the next forecast with a continuous run. Test a second game under the same host for save and cache isolation. Build, installation and offline checks remain future work.
