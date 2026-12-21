# Value reveal: hand-over

Branch `claude/value-reveal-1f06a2` (worktree `.claude/worktrees/value-reveal-1f06a2`). Started 2026-12-21 by the
coordinator. This session writes notes here only; it never merges or pushes.

## RESUME HERE

Gate 1 (concepts), 2026-12-21: three concepts drafted, waiting for Jonno's pick. Nothing built in the app, no
credits spent.
- Draft: `design-drafts/value-reveal/index.html`. Opens by double-click (fonts come from Google Fonts, so it needs a
  connection). Concept, score (Low 32, Mid 60, High 84, Uneven 54), Phone 390 / Laptop, Ink / Cream card, Replay,
  End, half speed, Sound, a scrubber. A tap on the card jumps to the end.
- Research: `research.md`.

## Jonno's ask (2026-12-21)

The reveal always ends on a picture of where you stand (the curve by default). In the reveal, each game's recap
boosts the number ("+£3.6m"); then the final figure shimmers, locks in, shrinks, and the curve comes back with you
on it.

## The maths: what each game adds

`reportValue(R) = 1.0 × 1.05^R`, and R is the mean of the six marks, so the value is a product of one factor per
game (`1.05^(mark/6)`). Splitting it into six "+£Xm" needs care.

**Rejected: cumulative in play order** (each boost = value after game k minus value before). It sums exactly, but
the exponential makes late games look worth far more. Six marks of 80 give boosts of
+0.9, +1.8, +3.4, +6.5, +12.4, +23.7: the season game "earns" 26 times what the rumours game does for the same mark.
Reversing the order reverses the unfairness, so it is the order, not the play.

**Chosen: split the gain by mark.** Each game's boost is the value gained over the £1.0m base, shared out by each
game's share of R:

  boost_k = (value − £1.0m) × mark_k / Σ marks

- Sums exactly to the figure on screen: worked in tenths of £1m, rounded by largest remainder, so the six shown
  boosts add up to the shown figure to the 0.1.
- Order-free: equal marks give equal boosts. A 0 adds +£0.0m.
- Honest: R is linear in the marks, so a game's share of R is its share of the gain. Checked against the Shapley
  value (the fair split over every play order): within £0.2m on all four samples, and equal for equal marks. Shapley
  can't be explained in a sentence; this can.
- Samples (marks → boosts): 74 55 62 48 70 51 → +3.6 +2.7 +3.1 +2.4 +3.4 +2.5 = £18.7m.
  92 81 88 76 95 72 → +10.8 +9.5 +10.3 +8.9 +11.2 +8.5 = £60.2m.
- At gate 2 this goes into `src/lib/run/score.ts` as a pure function (`boosts(marks)`) with tests: sum exactness
  across many random runs, order independence, zero marks, all zeros (£1.0m, six +£0.0m).

## Concepts (all drawn in code: type, SVG, boxes; no raster)

Shared timeline (about 10 s to the still frame, any tap skips): six beats in an accelerando (950, 850, 760, 690,
640 ms apart), the last arrival held longest; lock at 6.05 s (light sweep 750 ms, one punch to 1.07 on a back-out,
the biro ring drawn 650 ms); shrink at 7.35 s; the standing from 7.9 s. The figure is an odometer in all three: a
drum per digit, and a high digit turns only as the one below passes 9 (the carry is the felt moment of growth).

- **A. Ticker.** A list of the six; each mark counts up, its boost flies up into the figure, the drums roll. The
  figure shrinks in place and the curve draws below it, the share you beat filled darker, a marker and "Top X%".
  Closest to Jonno's words; the safe one.
- **B. Crowd (recommended).** Each boost drops onto a column as a block, level with its game's name and mark, so you
  see which games built the report. Lock: the joins close and the light runs up the bar. Then the column collapses
  into one dot, you, and 99 other scouts land round you on our curve (dots at the scale's quantiles, stacked in bins
  of 5): the ones ahead of you hollow, the ones behind filled, you solid with a ring. Top 6% is 5 hollow dots.
- **C. Climb.** One game at a time up top; your tag climbs a ladder of real transfer fees (linear in £, so each step
  is the boost), each signing it passes lights up. Then the ladder clears, the tag becomes the heading and the curve
  draws. Most football; but the ladder is a second scale competing with the curve, and it repeats the deal line.

**Why B:** the thing you built becomes you on the curve, so the reward leads somewhere and moves in place (no
second copy, no cut). The crowd makes the standing countable and readable without colour (hollow vs filled, your
ring). The column also answers "which game earned what" at a glance, which a list does not.

## Open questions for Jonno

- The ring is yellow on the ink card (biro blue on cream). Yellow is rationed to the main button; the ring is the
  one yellow thing on screen at that moment, but a Share button would make two.
- Bottom half: today the site shows "Top X%" only up to 50 and a band word below that ("Basic", "Decent"). Kept.
- Sound: off in the draft unless toggled (a tick per boost a step higher each game, a chord on the lock,
  synthesised). The site has no sound today.
- The deal line in the draft is picked from 24 embedded real deals; the app keeps `/api/run/deal`.

## Gate 2 plan (after the pick)

Build the chosen concept as `games/journey/Reveal.tsx` (self-contained, sized by its container, so it sits on the
new board or the run sheet), driven by one pure `render(t)` like the draft; replace `Report` in `Clipboard.tsx`
with it; `boosts()` in `score.ts` with tests; `prefers-reduced-motion` gets the still frame; a tap skips. Check
`/journey?reveal=74` at 390x844 and 1440x900, then `npx tsc --noEmit` and `npm test`.
