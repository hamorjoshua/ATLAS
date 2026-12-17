# ATLAS · Theme and mobile interface

Five candidate settings for the [mechanics in DESIGN.md](DESIGN.md). **The Common Bench** is the recommended direction for a first prototype. The setting and title remain open.

[Original five-game study · earlier terminology and rules](docs/Five-Games-Theme-and-Interface-Studies.pdf) · ATLAS occupies pages 3–7.

## 1. The Common Bench

*A federation of free cities*

**Your role** · First clerk of a court shared by nine free cities

When a city joins the federation it earns the right to a regular hearing. It must also lend the court a judge. A city with a gift for settling toll disputes can clear a neighbor’s docket while its own appeals wait.

The judges sit together in the capital. The map determines who can join next. The **assize calendar** fixes the date on which each city may file its cases. A city assigned the second sitting files in periods 2, 5, 8 and so on. An older case can still be waiting when the next assize comes around. Giving a city its own bench sends its judge home, leaving the other eight to discover how much they depended on her.

The federation appoints **two senior justices**, W1 and W2. They can hear any case and belong to no city. A city can recall its own judge. Both senior justices stay on the roll.

Open a central office and you get an extra judge each sitting, along with another docket. Local judges become costlier to recall with each case they settle. The long political story is there in the appointments book.

**Visual language** · Green cloth, blind stamps and a ribbon laid across the next two names on the roll. A city that takes back its judge keeps its place on the map.

> “We can hear the petition on Thursday. The assessor returns to Ferry End on Wednesday.”

## Four other settings

### 2. The Mutual

A marine insurer pools the surveyors of nine harbors. Each new port brings an expert in hulls, cargo or salvage and a book of recurring claims. A port can insure itself, taking its expert home. Show the first overdue claim on the outgoing surveyor’s slip.

### 3. The General Chapter

An order of monasteries shares visitors trained in accounts, land or discipline. Each house can seek exemption and recall its visitor. A wax seal still fills the empty place on the roll. This gives delegation emotional weight, though the fiction needs a clear reason for regular deadlines.

### 4. The Winter Circuit

Provincial theaters pool directors, machinists and musicians. Each new house also gets a guaranteed opening night. Granting a house independence can strand the company’s next production. A playbill shows which expert is due next. The politics come from deciding whose public loses a performance.

### 5. The Long Signal

Nine remote observatories join a common clock network. Each brings a specialized processor and a stream of calibration requests. An autonomous station keeps correcting its own clock. Depict lost capacity as a missing beat in the schedule. This is the cleanest technological reading of a missed turn.

### When to choose The Winter Circuit

I’d pick the theaters for a comedy about taking turns. Imagine an orchestra waiting for its own conductor, lent out to save a rival’s opening. An assize date gives the court the same visible deadline. Keep the court for the moment when recalling a judge starts to feel like a declaration of independence.

## Portrait study · A hearing that slips

*Period 3 · first review · static preview*

<img src="docs/portrait-study.png" alt="Cairn’s water case misses review while Ferry End’s toll judge sits idle. Four cities earn eight credit." width="400">

Cairn’s water case misses review while Ferry End’s toll judge sits idle. Four cities earn eight credit.

## Let the calendar explain the map

### Where the eye should land

Open the assize calendar at the next review. Mark each city’s recurring filing day separately from the review that checks its docket. Label the senior justices with the federal seal and their numerals. City judges carry their home seal. Give its date and the names likely to miss it more space than the balance. A player returning after dinner should remember “Cairn is still waiting” before trying to remember the rules for water cases.

### A single connected selection

Touch Cairn. Leave the town in place and underline every eligible judge along the roll. Let the ribbon travel to each day in the forecast. The first eligible judge is occupied by an older case. Touch that case and highlight its city. The player has just followed the reason for the delay.

### Make a costly order feel costly

Put “Return judge” beside the city’s own clear docket. Before signing, show the first other town that loses service and the later price of recall. If nobody loses a hearing before the next review, say so. A warning on every delegation soon loses its force.

## Show the cost of a good decision

### The first reversal

In period 1, admit Ferry End. The judge from Bell Quay hears its toll case. In period 2 admit Eastgate. By review, Bell Quay’s older case takes Senior Justice II, so Cairn is left out. The player’s first successful rescue has a history. Let the player read that history in Cairn’s file, where the harm is felt.

### The map can mislead

A cart moving between towns would imply a journey time the rules never charge. Animate paper crossing the desk instead. Reserve roads for legal access to a new member. Once expansion slows, let the docket occupy more space while the nine seals remain in the same order.

### A detail worth retaining

In the final account, let the player open the record of the judge who acted most often outside her home city. List the cities that would have missed a review without her. A minor town with the right judge might have held the whole federation together.

## First playtest

### Thirteen judges at phone width

Open [the four bench decisions](playtest.html). On the third prediction, read left to right across each row. At 360 CSS pixels with default text the full roll shows seven cards above six. At 320 pixels it shows five, five and three. Larger text gives each card more room and can add rows. The draw still ends at slot four.

Ask who sits fifth and thirteenth and whether either sits today. Tap or focus each card and check the slot, judge, specialty and draw status. Each target should measure at least 44 × 44 CSS pixels. The offline trial exports the smallest target dimensions, overflow and inspected slots. Record missed taps and mistaken row breaks separately. Repeat with enlarged text and a screen reader on a real phone.

After all four predictions, open the review for Hale. Ask the player which city to bring back before expanding the explanation. Listen for how they connect the returning judge’s position to the cases due today.

Keep Pressure as the starting policy. Tap a city to preview Protect and the displaced hearing at the next assize. Keep Age in replay details. Every generated board has a verified win without it. A free policy change deserves the player’s attention when the review actually changes. The inspection line should name the judge, the case it takes and the case it leaves.

> Show an idle toll judge beside a missed water case. Can the player explain the miss and locate the next eligible judge without opening the guide?

### Before the first order

Show the position for five seconds and hide it. Ask “Who are you, what can you change, and what is about to happen without you?” If someone remembers the scenery but cannot answer, improve the visible relationship between office and action.

### After the first reversal

Ask for the cause of one surprising result. Let the player start at the injury. Count how many screens they must leave to find the responsible order. Aim for a single inspection sheet on the same board. Test again with all animation disabled.

### After a night away

Resume a saved position with two decisions already in motion. Ask the player to name a commitment, an approaching deadline and one option still open. A return summary should recover that knowledge without spoiling the choice.

## Shared interaction across the five games

### One place worth remembering

When a player returns to a city, show the last hearing it missed and the judge who served another city instead. Keep the old queue available from that hearing.

### One habit to carry between games

Tap a place to inspect it. Draft an order. Compare it with the current plan. Confirm once. Reopen the result to see who acted and why. Keep those movements familiar while letting the thing under the finger change from a calendar to a chart, a decree, a channel or a building.

### A narrow field of authority

Give the player an office with a precise jurisdiction. An excellent setting makes it obvious why the player can return a judge, book a boat or change a gate, yet cannot simply choose which city prospers. The uncooperative parts of the world give these games their scale.

## Phone controls and accessibility

### Spend the bottom third on the decision

Keep the active place in view above a short sheet. Put the draft, its cost and the verb that commits it within thumb reach. When detail runs long, scroll the sheet within its own space. Avoid moving the map just as the player is comparing two positions.

### Make comparison work with one hand

Tap once to pin the current plan, again to return to the draft. Preserve the selected place and date in both. A held press can provide a quick look. Offer a tap for every drag or scrub, with controls at least 44 points tall in the first phone prototype.

### Give the small marks a second reading

Select the entire city seal. An enlarged reading of the forecast could say “Cairn has one water case. The next judge who can hear it sits in period 4.” At larger type sizes, put the details in a scrollable sheet and keep the selection visible on the board.

### Respect an interruption

Save the selected place and forecast date with a draft. On return, mark the draft as unsigned. After confirmation, save the complete turn and let the player replay the explanation. Closing the phone during a result should never spend a second turn.
