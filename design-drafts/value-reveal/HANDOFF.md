# Value reveal: hand-over

Branch `claude/value-reveal-1f06a2` (worktree `.claude/worktrees/value-reveal-1f06a2`). Started 2026-12-21 by the
coordinator. This session writes notes here only; it never merges or pushes.

## RESUME HERE

**Gate 2 (build), 2026-12-22: Crowd is built on this branch, waiting for Jonno to watch it. Not merged, not pushed.**
Watch: `/journey?reveal=74` and `/journey?reveal=48` (dev server on this worktree).

- `games/journey/Reveal.tsx`: the component. Card, clock, tap or Escape to skip, reduced motion (starts on the last
  frame), sound button (off by default, kept in `run.sound.v1`), deal line, screen-reader text.
- `games/journey/reveal-scene.ts`: the picture as one pure `render(t)`; sized from its container. `crowd(r)`,
  `standingOf(r)`, `marksFor(r)` (made-up marks for `?reveal=`), timings.
- `games/journey/reveal.css`: all its styles (`.rv*`), nothing in `journey.css`.
- `src/lib/run/score.ts`: `boosts(marks)`. Tests: `tests/run/score.test.ts`, `games/journey/tests/reveal.test.ts`.

**The hook, for the new lobby** (`claude/mobile-lobby-85ffe5`). One element in `Journey.tsx`:
`<Reveal open r title games from />`. `open` true plays it, false sends it back; `from` gives the rectangle it grows out
of and returns to. It sits below the site bar (`--bar`). `setReveal(r)` runs before the flight and Clipboard's `held`
hides the sheet's own figure until the reveal has played (it used to show the answer during the flight). The sheet
that stays on the board (`Report` in `Clipboard.tsx`) is now still; its old count-up is gone, so `.rep.is-live` and
`jy-draw` in `journey.css` are unused and can go when that file is next touched.

**Decisions**
- The dots are our own scale (mean 60, sd 15), **not real players**. Say "on our scale"; never "other scouts" or
  "players", in the UI or in notes.
- Ring is cream on ink. Yellow stays for the main button.
- Bottom half keeps the band word instead of "Top X%".
- Columns are 5 marks wide, cut so yours ends at your score: you top your column, everything left is behind (filled),
  everything right is ahead (hollow).
- Digits roll in equal cells so nothing jitters, then close to their own widths as the figure locks.

**Checked 2026-12-22**: 74 and 48 at 390x844, 375x667 and 1440x900, each played at full speed (about 10.5 s), nothing
outside the card, no scrolling, no page errors; tap to skip, reduced motion, sound button's saved state, turned to
landscape at the end; and a filed run (five marks seeded, the sixth played): 63.5, six boosts adding up to £22.2m.
`npx tsc --noEmit` clean, `npm test` 2261 passed. **Not checked**: how the sound sounds, a real phone, Safari, the
prod build.

Known: `runScore` averages floats, so a mean landing exactly on .x5 can round differently if the games are in another
order. Not changed here; no effect on a day's run, whose order is fixed.

Gate 1 (2026-12-21): draft `design-drafts/value-reveal/index.html` (opens by double-click), research in `research.md`.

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
- Built as `boosts(marks)` in `src/lib/run/score.ts`, with tests.

## Concepts (all drawn in code: type, SVG, boxes; no raster)

Shared timeline (about 10 s to the still frame, any tap skips): six beats in an accelerando (950, 850, 760, 690,
640 ms apart), the last arrival held longest; lock at 6.05 s (light sweep 750 ms, one punch to 1.07 on a back-out,
the biro ring drawn 650 ms); shrink at 7.35 s; the standing from 7.9 s. The figure is an odometer in all three: a
drum per digit, and a high digit turns only as the one below passes 9 (the carry is the felt moment of growth).

- **A. Ticker.** A list of the six; each mark counts up, its boost flies up into the figure, the drums roll. The
  figure shrinks in place and the curve draws below it, the share you beat filled darker, a marker and "Top X%".
  Closest to Jonno's words; the safe one.
- **B. Crowd (Jonno's pick, 2026-12-22).** Each boost drops onto a column as a block, level with its game's name and mark, so you
  see which games built the report. Lock: the joins close and the light runs up the bar. Then the column collapses
  into one dot, you, and the rest of our scale fills in round you (dots at the scale's quantiles, stacked in bins
  of 5; not real players): ahead of you hollow, behind you filled, you solid with a ring.
- **C. Climb.** One game at a time up top; your tag climbs a ladder of real transfer fees (linear in £, so each step
  is the boost), each signing it passes lights up. Then the ladder clears, the tag becomes the heading and the curve
  draws. Most football; but the ladder is a second scale competing with the curve, and it repeats the deal line.

**Why B:** the thing you built becomes you on the curve, so the reward leads somewhere and moves in place (no
second copy, no cut). The crowd makes the standing countable and readable without colour (hollow vs filled, your
ring). The column also answers "which game earned what" at a glance, which a list does not.
