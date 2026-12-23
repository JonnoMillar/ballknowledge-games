# Value reveal: hand-over

Branch `claude/value-reveal-1f06a2` (worktree `.claude/worktrees/value-reveal-1f06a2`). Started 2026-12-21 by the
coordinator. This session writes notes here only; it never merges or pushes.

## RESUME HERE

**2026-12-23: Jonno rejected the gate 3 reveal (boring, two colours) and Report (far too much text). Both redone, waiting
for them to pick a reveal: the pour (my pick) or the case. Not merged, not pushed.**

- **What the app plays until then is a stand-in**: the figure rolls up, silver coins drop into the curve, the gold one lands.
  Its last frame is the pour's own (`reveal-scene.ts` copies the pour's numbers; under 0.11% of pixels differ), and the
  Report's first screen is that frame, so the picked take can go in with no jump. If a take's last frame changes, change both.

- **Reveal, two takes in motion** (double-click, phone frame, nothing in the app yet): `money/take-a.html` "The pour" (coins
  onto a pile that spreads into the curve, yours the one gold coin) and `money/take-b.html` "The case" (cash packed
  into a case). A/B, 48/74/92, Replay, Sound (off). Gold is money and nothing else. Shared: `stage.js`, `calc.js`. The coins
  are baked from the coordinator's coin art (`art/coin.webp`, `bake/coins.py`, run from `bake/`; it writes the Report's two coins as
  well). The notes and case are stand-ins, with no art made until the case is picked. The room and magnets are the coordinator's.
- **Watch a take play on the clock before calling it done.** `seek()` strips missed a crash on the first frame of real playback.
- **Report, in the app**: `/journey?report=74` and `?report=48`. Six magnets with what each game earned, one round at a
  time under them, arrow or swipe, on into the next game. `games/journey/report/`: `Board` (the pages), `rounds` (five
  games), `Link` (Trace the link and its search), `bits`. Data: `src/lib/run/recap.ts` has one type a game;
  `app/api/run/recap/pictures.ts` finds faces, crests and flags. The search asks the game's own `/api/step/pick`; the £ is the day's
  total with that mark in your answer's place, less what you got.
- **The Report wears the approved room (2026-12-23)**: its parts are the coordinator's, cut from
  `board-journey-a12d02/design-drafts/room/img/parts/` into `public/journey/report/` (board, plate, ring, frame, bridge, five
  medals, pin, mole) and the six new icons into `public/journey/`. Plates are `border-image` slices with cream behind them, or the
  joins show the board. Share is amber, the one next move on the
  screen; every other button is cream. The medals are
  grades 1 to 5, Basic to Elite.
- **First screen and foot (2026-12-23)**: the deal is crest, player and fee on a plate; it is left out when the buyer has no crest
  (`ABROAD` in `pictures.ts` adds nine foreign clubs; Al-Hilal has none, the crest found was another club's). A fake you
  spotted has one green tick and no strike. The record is on plates, the last seven days are binders on a shelf.
- **Crests**: `public/badges/` is a git-ignored cache. Without it every crest redirects to Wikimedia, and here some
  came up blank. The live site uses the same redirect: not checked there. It was copied into this worktree from the main checkout.
- **Checked 2026-12-23**: every round at 390x664, 375x667 and 1440x900, both samples, and four other days' games with no
  answers kept (careers of nine clubs, double names); swipe, magnets, the search (right, wrong, on the board, nobody). `tsc`
  clean, 2,271 tests, production build clean. Not checked: a real phone, Safari, the search with a real keyboard up.
- **No flag file** for Scotland, China, Saudi Arabia or Serbia: those sides show three letters.
- **After games-pass merges**: replace `app/api/run/recap/season.ts` with `value-reveal-season-after-merge.ts` from the
  coordinator's shared notes folder (rewritten for the picture rounds).

### Sprites wanted (all transparent, lit from the upper left, no text except where said)

| For | Object | View | Size |
|---|---|---|---|
| Both | One gold coin: **delivered and in** | | |
| B | One £50-style banknote, invented design | Flat, straight on | 1600x800 |
| B | One bundle of those notes, gold paper band | From above at 33 degrees, long side to us | 600x600 |
| B | Open case: tray with its lining, empty | Same 33 degree camera | 1440 wide |
| B | Its front wall alone, to sit over the notes | Same camera, same place in the frame | 1440 wide |
| B | Its lid, open | Same | 1440 wide |
| B | The case shut | Same | 1440 wide |
| Both, optional | The room with a clear sunny desk and no goal net where the total sits (the takes darken it today) | As `room-desk.webp`; not transparent | 2400x2160 |

## Gate 3, 2026-12-22 (reveal and Report since rejected; the value curve, opening, layout and bar still stand)

Links, nothing to play and nothing saved: `/journey?reveal=74`, `?reveal=48` (the reveal, then the Report under it),
`?report=74`, `?report=48` (straight to the Report). Any other R works too, with marks but no answers. After approval,
the next piece here is the menu, archive and record pages.

- **Value**: `reportValue(R) = 1 + 199 * (R/100)^4.2`. 48 is £10.1m, 60 £24.3m, 74 £57.2m, 85 £101.6m, 100 £200m.
  Over about £149.5m (5% above our dearest fee) the deal line is "More than any transfer on our list", with no fee,
  year or club; the old `/run` handles that too.
- **The Report** (`games/journey/Report.tsx`, `report.css`): Share, the games (a row opens on its rounds), best find,
  record, countdown (or today's assignment, if it is still to play), archive, other games. It knows nothing about any
  one game: it draws `RecapRound`s (`src/lib/run/recap.ts`) from `POST /api/run/recap`, which gets only finished games.
- **Layout** (`reveal.css`): under 600 px the card stops short of the foot so Share is in sight once it settles; up to
  1059 px the Report sits under the card at its width; wider, the card steps left and the Report comes in beside it.
- **Opening**: a filed day lands on its Report, no animation, with Replay on the card. `?date=YYYY-MM-DD` opens a past
  day on the board (from 2026-11-13). A click on the filed sheet, or Report in the bar, goes back to it.
- **Bar**: "Leave game", "Today's games" (a past day: "20 Dec games"), and on the board "Report" and "Other games". A
  phone has room for one, so a filed day shows Report there and "Other games" is at the Report's foot.
- **Answers**: all six games already kept the player's own. Rumours and Link keep them in their own progress, handed in
  by `JourneyRoute.tsx` (`kept`); the rest are in the run's `items`. Where they are missing, the row shows the answer
  alone; a game whose day is gone shows its mark and does not open.
- **Archive** is the last 7 days, until its page is built.
- **Merging games-pass** (old rounds; tried with its `099b0fe`): no conflicts, but `app/api/run/recap/season.ts` must be replaced in
  the merge commit, since `runView` changed. The replacement is `value-reveal-season-after-merge.ts` in the
  coordinator's shared notes folder. It reads the new saved shape (`clubs`, `scorers`) and both old ones (`seasons`,
  `season`); with it the merged tree type-checks and passes all 2289 tests. Until then this branch's file takes the new
  shape too: it shows the club guesses and leaves the scorer out. `games/journey/sample.ts` needs no change.

**Checked 2026-12-22** at 390x844, 375x667, 1440x900 (and 1024x768): a run filed for real (five marks seeded, the sixth
played), reopened, left and reopened from the sheet; an old day with every answer, one with two games and no answers,
an unfinished day (no Report, no answers asked for), an unplayed past day, junk dates, a failed load and its retry,
£200.0m at 375, reduced motion, Share's copy. `npx tsc --noEmit` clean,
`npm test` 2268 passed, production build clean.
**After the coordinator's look at 390x664 (2026-12-22)**: the scene's width gives way on a short card, so the caption always
clears its foot (`rv-fit`, every score); the card comes in blank and the sheet under it is blank while it is up (both ways);
Trace the link lists only Sharp and Elite as best, with "The obvious one" (the game's own) under its own label. Checked at
390x664, 375x667, 390x844, 1024x768 and 1440x900. Development runs the opening twice, which had hidden the card's growth
out of the sheet on localhost; it now cancels the first.

**Not checked**: the native share sheet, a real phone, Safari, how the sound sounds.

Seen, not touched: the pool names a goalkeeper "Antonio Mirante el flecheiro" (`data/pool.json`, Q603681), and he can
come up as a best answer.

### Gate 2 (2026-12-22): Crowd, not yet watched by Jonno. Its figures below are on the old curve.

- `games/journey/Reveal.tsx`: the component. Card, clock, tap or Escape to skip, reduced motion (starts on the last
  frame), sound button (off by default, kept in `run.sound.v1`), deal line, screen-reader text.
- `games/journey/reveal-scene.ts`: the picture as one pure `render(t)`; sized from its container. `crowd(r)`,
  `standingOf(r)`, `marksFor(r)` (made-up marks for `?reveal=`), timings.
- `games/journey/reveal.css`: all its styles (`.rv*`), nothing in `journey.css`.
- `src/lib/run/score.ts`: `boosts(marks)`. Tests: `tests/run/score.test.ts`, `games/journey/tests/reveal.test.ts`.

**The hook, for the new lobby** (`claude/mobile-lobby-85ffe5`). One element in `Journey.tsx`:
`<Reveal open how title games from>` with the Report as its child. `open` true opens it (`how`: play, open or land), false sends it back; `from` gives the rectangle it grows out
of and returns to. It sits below the site bar (`--bar`). `setHeld(true)` runs before the flight and Clipboard's `held`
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

(Worked out on the old curve, `1.0 × 1.05^R`. The split and its reasons carry over to the new one; the figures do not.)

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
