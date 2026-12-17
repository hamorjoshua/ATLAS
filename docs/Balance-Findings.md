# ATLAS · When is a judge worth giving up?

## The period 21 return

Keep H, spend from the five funds available in period 21, then wait through period 27. The trial uses the same Pressure priority in every branch. Credit through 27 includes the reviews at 21, 24 and 27. Remaining funds include review income.

| Order | Upfront cost | Credit today | Credit through 27 | Funds left |
|---|---:|---:|---:|---:|
| Wait | 0 | 15 | 45 | 23 |
| Resume F | 4 | 14 | 42 | 19 |
| Resume G | 3 | 14 | 46 | 22 |
| Resume I | 4 | 16 | 48 | 22 |

I has no case today, so it earns central credit immediately. F and G need their local hearing. With a requirement to retain 22 funds, I earns the most credit. With 23 required, only waiting qualifies. The two reserve requirements apply to this exercise alone.

Run the [trial](../playtest.html) after the four blind questions. Record both choices before revealing the explanation. A correct first answer alone could reflect taking the highest score without checking funds. Report the number of attempts separately from the blind responses. Physical phone and screen reader trials remain open.

**The target did more work than the reshuffle.** On 480 evaluation boards, the old script won 438 at the lesson threshold with fixed specialties and 423 with mixed specialties. At 168 credit it won zero under both arrangements. With mixed specialists, 428 of those losses were legal and 52 runs broke. Keep the specialty deal because it changes who can hear a case. Give the higher threshold most of the credit for retiring this particular recipe.

## Is period 17 still the answer?

The strict script selected by the search became illegal on every evaluation board. That tells us little about the decision. A second comparison tried 222 policies combining an expansion order, a delegation sequence and an earliest date. Each waits for an action to become affordable and uses Pressure. Training selected D, F, E, J, H, G, I, K with G, H, I delegated from period 13 as soon as expansion and funds permit. It won **23 of 480**. The old build order with F, I, G delegated from period 17 won once.

On seed zero the 142-credit lesson delegates once expansion is complete. A 191-credit route first delegates B in period 5, brings H back in period 9 and ends with seven direct cities. Ask a player to name the case that makes an early withdrawal worth reversing. A calendar date alone is weak evidence of that judgement.

The [trial](../playtest.html) now asks that question after the four forecasts. In period 21 of the lesson, keeping H and waiting earns 15 credit. Resuming I for four funds earns 16 because its docket is clear. Resuming F or G earns 14. Each files that day, and a returning judge joins the end of the roll, outside the draw. Running `npm run cards` checks each order against the same position. These scores cover the immediate review.

## Which priorities deserve space?

Across 14 winning routes on five boards, keep the structural move and all subsequent orders through the next review fixed. Change the effective priority for this one period. Compare with Pressure. For Protect count a decision once if any eligible target changes the result.

| Alternative | Decisions | Cleared list or economy changed | Credit changed |
|---|---:|---:|---:|
| Age | 504 | 9 | 6 |
| Protect | 504 | 263 | 221 |

Protect has many possible targets. Its figure measures the opportunity to change credit, including changes for the worse. The result does not tell us how often a player will choose well. Leave Age available in the detail sheet. Put Protect on the city itself. In period 3 of the lesson, protecting Cairn lets W2 hear its water case while D takes Bell Quay’s older toll work. Credit rises from eight to ten.

## First session

Use [the bench trial](../playtest.html) at 360 CSS pixels. Check answers, inspection taps and time separately. A player who misreads slot 13 needs a different fix from one who reads the whole queue but misses the old case. Compare the same cases at larger text size before approving the layout.

[Fixed-date comparison](balance/ATLAS-recipe.json) · [Priority changes and examples](balance/ATLAS-priority.json) · [How to reproduce](../BALANCE.md)

## Can Age leave the main controls?

Yes. In the [480-board comparison](balance/ATLAS-bench.json) 13 winning routes used Age. Replacing every Age instruction with Pressure changed final credit on eleven and kept 479 wins. Replanning recovered the last one. A separate [full audit](balance/ATLAS-cover.json) now has a legal Standard win **without Age on all 116,640 boards**. Keep the notation in the engine for old replays. Use Pressure and Protect on the main screen.

## What a judge contributes

Only offices buy extra hearings. A frontier judge changes which cases a slot can hear. To isolate that contribution, keep the seat in the roll, charge all the same obligations and turn off its ability to hear a case. With later orders fixed, silencing judges D through I broke 472, 478, 471, 471, 466 and 465 of 480 routes respectively. Every route was sensitive to at least one judge. None survived muting all six. Some plans lose funding for later instructions. This measures reliance on that hearing within a route, not whether a different policy could compensate.

In headless Chromium the [full roll](../playtest.html) kept all 13 targets at least 44 × 44 CSS pixels across 14 viewport widths from 280 to 1,280 pixels and four root font sizes (16, 20, 24 and 32 pixels). The specialty labels stayed on one line and the page fit each width. At 360 pixels with default text, a simulated touch session exported a minimum target of 45 × 68 pixels and recorded inspections of slots 5 and 13. Physical legibility and targeting still need real readers.

### Checking the full set

An accelerated beam search proposed routes without Age. Its first passes left 187 seeds. A wider pass supplied the remaining proposals. The JavaScript simulator validated the exact orders on all 116,640 original seeds. The six files named in the [coverage report](balance/ATLAS-cover.json) contain the routes and seed indices. Run `npm run cover` to recheck them with the current engine. The proposal accelerator is separate from this checkout. The optional JavaScript rebuild uses a different search and can return different routes.
