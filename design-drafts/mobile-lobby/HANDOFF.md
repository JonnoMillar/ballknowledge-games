# Phone lobby: hand-over

Branch `claude/mobile-lobby-85ffe5` (worktree `.claude/worktrees/mobile-lobby-85ffe5`). Started 2026-12-18 by the
coordinator (board-journey session). This session owns this folder only; it does not edit `games/journey/HANDOFF.md`,
`next-gen.md`, root `HANDOFF.md` or `CLAUDE.md`, and never merges or pushes.

## RESUME HERE

2026-12-23: Jonno kept the room layout and **rejected the code-drawn look** (reads as CSS coded, flat wall, no real light, bad
window). **New rule: generated art carries the room, its objects and its lighting; code does live text, motion and tap targets
only.** The coordinator session generates the art (laptop room 16:9 4K, phone room 9:16 4K, bobblehead, blank white shirt, six
enamel magnets). This session generates nothing; its quote is withdrawn. **No building until the final files arrive.**

Ready for them:
- `placement.js`: where everything sits, per room, as fractions of the image, plus `fit()`, which places a room on any screen.
  **The numbers are seeds from the approved layout, not measured on any art.**
- `place.html` (double-click): Load art, drag the outlines onto it (arrow keys nudge, shift resizes), see it at five screen
  sizes, Copy data, paste over that room in `placement.js`. `?room=laptop&laptop=relative/path` preloads.

Next: measure both rooms on the final art, then build. `scene.html` and `scene-art.js` stay only as the layout record; `KITS`,
`lcd()` and the bobblehead spring in them are worth reusing.

## The smallest iPhones (375 x 550 visible)

- **The whole room fits.** Header 56 to 48 px, footer 144 to 104 px, spare wall above the board and cabinet below the shelf crop.
- **Stays:** all six magnets, the value, the six-digit clock, bobblehead, record, archive, shirt, labels, headline, button.
- **Shrinks with the room:** magnets draw at 38 px (next one 48), nearest pair 57 px apart, so a 44 px tap circle fits
  without overlap. Clock window 64 x 19 px.
- **Depends on the art:** from the top of the board frame to the bottom of the shelf edge must be **at most 59% of the phone
  image's height** (65% on the laptop image, for 1366 x 650). Anything outside that needs to be plain wall or cabinet, because
  it gets cropped. About 7% each side of the phone image must be plain wall too.
- **If the art comes taller than that:** the footer rises to cover the whole shelf and the board gets the space (magnets
  42 px). Never half a shelf. Record, archive and shirt are still in Menu.
- Seen at 375x550, 390x664, 375x667, 430x740 and 390x844, laptop 1366x650 to 1920x950, with outlines on a flat colour and on the
  old laptop plate. Not checked: real art, the scores beside the magnets, a real phone. At 1440x900 the 16:9 art ends about
  17 px above the bottom, behind the footer, so the footer must be solid there.

## Scene plan (Gate A, room layout approved 2026-12-23)

- **Assumption, stated on the draft:** the office stays as a place and the tactics board is the board in it.
- **One wall, one shelf, one sideboard front.** Same order on both sizes: bobblehead, notepad (record), binders
  (archive), shirt; stopwatch hung on the board's top left. The shelf edge carries the labels. The sideboard front is
  ink and holds the headline and the one yellow button. The laptop adds a window and is one screen, no scrolling.
- **The room changes with play**, which is the reason to be in it: arrows and marks on the board, the value in the
  goal, today's binder sliding into its gap, the streak on the notepad, a new shirt daily, the countdown.
- **Phone: room recommended over board only.** Cost: at 390x664 magnets drop from 52 to 44 px (still a full tap
  target). Gain: shirt, record and archive one tap away, and the same place as the laptop.
- **Zooming:** Start goes into the board, games follow arrow to arrow (the app already goes straight to the next game:
  `Journey.tsx` `enter(i + 1)`), then reveal, then the Report
  (`value-reveal`), then the room when they leave the report. The finished room keeps "See your report".
- **Laptop board** is the same half pitch, wider; the pass pattern is hand-placed (`pts` in `scene()`).
- **Stopwatch (Jonno, 2026-12-23):** "dont make stopwatch change size, just have the 6 sigit clock always there". One size,
  always HH:MM:SS, always in the scene. Seven-segment digits drawn in code, each in a fixed cell. Label "New run in", true
  in every state. Left of the goal, about 8 px clear of it at 390x664, 375x667 and 390x844.
- **Menu** (Today's run, Archive, Your record, Shirt of the day, All games, How to play, Settings, Credits) matches the
  master plan's list; `value-reveal` builds it.
- **Cut:** chair, pitch view, booklet, keepsakes, framed print, binoculars, mug, trophy, box, plants, bookcase, rug,
  floor. The window keeps sky, treetops and a floodlight, no pitch.
- Object, job, place, how made and largest size: the table on the draft.
- Stand-ins in the draft: bobblehead, shirt cloth and icons. Sample data throughout.

## Room treatment (2026-12-23, REJECTED: code-drawn look)

- One light, high from the left: window shaft on the wall, contact shadows, mitred oak frame, shelf with a top face and a
  front edge, steel board with a sheen, magnets with a bevel. No ink outlines on objects.
- Paint and oak grain are live SVG noise filters, free and sharp at any size. **Before the build, bake them to WebP**:
  filters this large are slow on phones. No generated textures needed.
- Neck: a damped spring in JS (`sway()` in `scene.html`), a small push for idle, a kick on tap, held at 0 under reduced
  motion. It runs on the stand-in now; the real head drops into the same `.bob` group.
- Not checked: an iPhone SE in Safari shows only about 550 px of its 667. The room is not planned for that height.

## Gate B plan and quote (WITHDRAWN, art is made in the coordinator session; quoted 2026-12-23, balance 569)

GPT Image 2.6, high, 2k, transparent background, one variant each: 2 credits an image. Re-quote if it goes stale.

| Step | Image | Credits |
| --- | --- | --- |
| 1 | Bobblehead, whole figure, from the reference photo | 2 |
| 1 | Blank white shirt on a hanger, back view | 2 |
| 2, only if they like the figure | Same figure: head alone | 2 |
| 2 | Same figure: body and spring, no head | 2 |

- The reference photo has to be uploaded to Higgsfield; say so when asking. Never commit or ship it.
- **Figure prompt:** a hand-painted resin bobblehead toy of the man in the reference, oversized head about 45% of the
  height, gently caricatured (strong brows, thick dark swept hair, stubble, big warm smile showing teeth), plain red football
  shirt with white collar trim, red shorts and socks, black boots, hands on hips, steel spring at the neck, round black
  gloss plinth. Visible paint and soft gloss, clearly a toy, not a photo of a person. Front view, light high from the left.
  No crest, no logos, no text. The crest is added in code from the real asset if it is wanted.
- **Shirt prompt:** back of a plain white short-sleeved modern football shirt on a wooden hanger, straight on, soft natural
  folds, light high from the left, sleeves clear of the body, no logos, no text, no pattern.
- **How the shirt works:** the generated blank gives folds and light as one neutral layer (multiply and screen). Under it,
  code draws the kit from a row in `KITS`: pattern, two colours, sleeve, trim, collar, name, number, number edge.
- **Test kits, checked against shop photos on 2026-12-23:** Messi 2014-15 (front seen, yellow back print from a seller's
  text only), Saka 2022-23 and Kyogo 2022-23 (backs seen). Colours and layout match. Not matched: the real number fonts,
  sponsor on the back, printed texture in the cloth, and collar shapes, since every shirt shares one cut.
- **Daily or weekly:** decide on the real blank. Daily works with one batch of about 60 rows written and checked once, then
  looped. If the cloth looks fake, go weekly with fewer, better shirts.

## Brief

The home page `/` on a phone held upright, where the daily run of six starts. It must: show today's six and how far
you are, one clear Start/Continue, the countdown to the next daily, reopen a finished game, the end-of-day report
(valuation reveal), a link to All games (`/games`). Into a game and back transitions, never cuts. Minimal text, one
action per screen. Nothing is protected (Jonno, 2026-12-18): design first, then see what can be kept.

Gates: 1 direction (Jonno picks), 2 concept art in Higgsfield plus keep/change/cut list (quote before each generation;
Jonno types each approval here), 3 build on this branch, checked at 390x844, 375x812 and laptop 1440x900.

## What's wrong today (live, 390x844)

The landscape plate is cropped and panned: the bottom ~45% is desk, drawers and rug; three of six games are off the
edge; no game names; the stopwatch countdown is off-screen; memo text ~8 px; the report's payoff (all six results round
the valuation) can't be seen. What works: the games themselves play well on cork at phone width (phone skins, 12-17).
Shots: `shots/now-390.jpg`, `shots/now-390-report.jpg`.

## Jonno's notes (2026-12-18, via the coordinator)

- "We are just selling the run as a whole", not six games. The lobby sells the prize: what you're worth today.
- Polish is near the top: no soft or low-res raster; nothing that looks undeliberate.
- The pieces melt into the cork. Take from the old lobby: one crisp contrasting colourway for every game, an icon
  each, same for the run sheet in the middle. Jonno clarified "old lobby" = the journey prototype, not `/games`
  or the office hub. Taken as rounds 5-6 (`journey.html` at 60beaf2 / 198d858 / 4bc9fa7, 25 Nov): flat ink and
  cream pieces and the ink clipboard on the cork (`shots/proto-round5b.jpg`). Not confirmed by him yet.
- Cut the decorative pinned items (tickets, postcard, fixture list, badge): they read as games.

## Directions (gate 1, round 2; superseded by round 3)

All three share: six identical ink step cards (code), a cream line icon each, a step number; done = cream card
with the mark in biro (lightness plus the mark, never hue alone); next = scaled up with an inset cream ring. The run
sheet is an ink card in code with the brand touchline marks; headline "What are you worth today?", yellow Start only.
String, type, icons in code/SVG. The one raster is the cork background (4k high, checked at 3x).

- **A. The board, upright (recommended).** Sheet low on the cork in thumb reach, the six steps in a horseshoe round
  it on the string, stopwatch hung at the top. Fly-in camera as today. The report is the board itself: six marks
  round the valuation, the laptop's ending on a phone. Art: a cork tile (4k, seamless) and six icons; the stopwatch is code.
- **B. The run sheet.** The ink sheet fills the screen: question, the bell curve with "?" where you'll land, six
  steps in a row, Start. Crispest (almost no raster) and sells the prize hardest; barely a world.
- **C. The climb.** Start at the bottom, six steps up the string, the prize note at the top ("£?m" in biro). Reads
  as one line to one prize; the teaser may wear thin, and it departs from the laptop board.
- Dropped from round 1: "Next up" (sold one game at a time) and the clipboard list (a name per row).

Icons in the draft are placeholders. Per the brand rule (hand-coded marks read "computer coded"), the six icons are
generated as a set, then pixel-fitted to SVG.

## Round 4 (2026-12-22): the tactics board, opening screen fixed

Jonno's pick, with one fix: unplayed games were dark magnets on a dark board, so the opening was the dullest state.
- **Every magnet is cream with an ink icon from the start.** The board is a step lighter than the brand ink (#26334a,
  stripes #2b3951) so the bar, the goal and the magnets separate from it. That tone is new, not in `style.html`.
- **Unplayed:** plain cream magnet, dotted line on to the next. **Played:** a tick clipped to its outer edge, the mark
  handwritten outside it, a solid arrow onward. **Next:** bigger, cream ring, yellow.
- Yellow is on two things, the next magnet and Start/Continue. They do the same thing, and the brand rule already
  allows yellow on the Next flag. If he wants one yellow only, the magnet goes cream and keeps its size and ring.
- The report sits in a real goal on the goal line; after the reveal the goal holds the ringed value. The foot then
  shows only the countdown. A played magnet reopens its game; the goal reopens the report.
- Checked in the browser: headline, marks and buttons fit at both sizes, sharp at 3x. Safari's bars leave a 390x844
  phone about 664 px of height, so the 667 layout is the one many players will really see.
- Step icons are still placeholders.

**Hand-over to the reveal:** after game 6 the lobby shows Crowd, planned (not built yet) as `games/journey/Reveal.tsx` on
`claude/value-reveal-1f06a2` (self-contained, sized by its container, cream ring). When it finishes, the value lands
in the goal. How it travels there is still to agree with that session.

### Surfaces still on cork (not to be touched until Jonno decides)

- `games/journey/Journey.tsx`: `plate.webp` (the room), `.jy-cork` and `.jy-grain` (`cork-detail.webp`), the
  keepsakes, the clouds, steam and bobblehead, the panel's pin.
- `games/journey/journey.css`: `.jy-cork`, `.jy-grain`, and the six "Skins" sections. Every pinned piece draws
  `pin-head.webp` in a `::before`; shadows are cork brown (`rgba(40,20,5,...)`). Spoofed's arrows and Chain's links are
  ink marker lines, which would need to turn cream on a dark board.
- `games/journey/camera.ts`: the phone fly-in closes in until the cork fills the window (`cork` rect).
- `games/journey/board.ts`: `CORK`, `FRAME`, `STOPWATCH`, item positions, and the painted pieces (`print-*`, `card-*`,
  `pitch-sheet`, `graph-blank`, `string`). `Defs.tsx`: the pitch sheet and pin head as SVG fills.
- `games/journey/Clipboard.tsx`: `memo.webp`; its `Report` is replaced by the reveal.
- `games/journey/skins-preview.css`: the dev preview's cork. Wording only: `app/page.tsx`, `app/journey/page.tsx`
  (the page description says "cork board").
- The games' own code (`games/<name>/run`) has no cork in it.

## Round 3 (2026-12-21): Jonno's verdict and the boards (tactics board picked, see round 4)

Jonno ranked the round-2 directions C, B, A: "A looks cramped. B is weak because we are pushing the curve at the
beginning which is silly, but the colours covering the screen look kind of nice and crisp. C if assets were invested
in to look nice and crisp, and the logos/icons were sorted it could be the way." And: move away from cork ("quite
boring and the colour is so bland"), try a modern board of our own design so we control the colours.

So: C's climb, B's full-screen brand colour, no curve or price teaser on the opening screen. Layout shared by all
three boards: the report at the top (a filed-sheet icon, the valuation there once filed), six steps zigzagging up,
the foot holds "What are you worth today?", a short sub line (6 games · 6 min / 3 of 6 done) and the yellow Start
or Continue. Upcoming steps dark, done light with the mark beside, next bigger with a ring. The finished state shows
"You're worth £28.1m" and the countdown. The reveal itself belongs to the `value-reveal` session: after step 6 the
lobby hands over to it, and lands on that finished state afterwards.

- **1. Tactics board (recommended):** ink magnetic board, pitch marked faintly in cream, steps are magnets, the run
  is a passing move (marker arrows, dashed until played) up to the goal, where the report sits. Football, ours, and
  the climb gets a meaning.
- **2. Enamel sign:** cream enamel, thick ink border band, ink enamel plaques (done turn cream), dotted printed line.
  Cleanest and most graphic; yellow on cream is softer.
- **3. Pegboard:** ink perforated board (holes are a CSS pattern), steps are tags on steel hooks joined by a cord.
  Most tactile; busiest, and another wall.

Knock-on outside this folder, for the coordinator: the games' in-game surface is cork (`.jy-grain`, journey skins).
If the lobby leaves cork, the games should land on the same board, or the fly-in changes world on the way in.

## Generation plan (quoted 2026-12-21, nothing spent, not approved; re-quote first)

Every board is code, so there is no cork tile and no background plate.
1. **Icon set (needed whatever board):** seven icons on one sheet, the six games plus the report, GPT Image 2.6
   high 2k, 1:1, one variant: **2 credits**. Then traced to SVG and cleaned by hand.
2. **Optional concept:** one 9:16 image of the climb on the picked board, to explore finish (magnet depth, line
   weight) before coding it: GPT Image 2.6 medium 1k: **1 credit**. Skippable, since code rebuilds it anyway.
3. A faint surface grain tile only if the picked board reads flat once built (quote then).
Quotes from `estimate_image_cost`; prices move, re-quote before generating. Jonno types each approval here.

## Asset rule (DROPPED 2026-12-23, see RESUME HERE; Jonno with the coordinator, 2026-12-21)

Why the board is blurry today: `plate.webp` is 2688 px wide, a retina laptop needs ~2880 device px, and the fly-in
`scale(s)` enlarges the stage ~3x (~8,000 px needed). The art is shown far bigger than it was made.
1. **Code/SVG, crisp:** anything with hard edges or meaning: step cards, run sheet, icons, pins, string, all text,
   stopwatch, board frame. Lighting too: sun shaft, shadows, vignette, dust. Higgsfield sets the look; code rebuilds it.
2. **Generated raster, kept:** textures and soft physical things (cork, wood grain, cloth, the bobblehead). Never
   faked with SVG or CSS gradients (`feedback_claude_tells`).
3. **Sharp raster:** high 4k, then `upscale_image`, each layer sized for the biggest it is ever shown (phone at 3x DPR
   and the deepest fly-in). The scene is cut into layers, not one plate. Clean-lined, flat-filled props may be traced
   to vector and cleaned by hand.
4. **Verify** at 3x DPR and at the deepest camera zoom before showing Jonno.

What it means for this lobby (any of A/B/C):
- The cork is the only raster on the lobby. Make it a **seamless tile**, not a plate: a 390 px phone at 3x is 1170
  device px wide, but flying into a 62 px card to fill the screen is ~6x, i.e. ~7,000 px. One plate can't cover that;
  a tile repeated at a fixed physical scale stays sharp at any zoom (the stage zooms, the tile's detail is set by the
  tile's own resolution, and a second, finer close-up tile can cross-fade in on the deepest zoom).
- Watch the upscale: Higgsfield's upscaler invents fine detail, and speckled texture reads as AI to Jonno
  (`feedback_asset_quality`). Check the upscaled tile at 100% and 3x before using it; skip the upscale if 4k is enough.
- Generations for gate 2: the look of the whole phone lobby as one concept image (sets cork tone, light, card and
  sheet styling), then the cork tile at high 4k, and the six icons as one set (traced to SVG). Stopwatch, frame,
  cards, sheet, pins and string are rebuilt in code from the concept.
- Out of scope here, flagged for the coordinator: the painted game pieces the in-game skins play on (`print-*.webp`
  ~480 px, `card-*.webp` ~480 px, `pitch-sheet.webp` 975 px) are shown zoomed in play, so they hit the same limit.

## Provisional keep / change / cut (written for round-2 A; redo for the picked board at gate 2)

- Keep: string (now drawn in code), pin heads, biro marks, the fly-in camera, the phone game skins, the painted game
  pieces as each game's own surface once you are in it.
- Change: the plate (landscape room to a seamless cork tile in layers, 4k); the memo (cream raster to an ink sheet in code);
  the lobby pieces (painted sprites to one ink card system with icons); stopwatch (plate art to code).
- Cut on phone: desk, drawers, rug, mug, bobblehead, window and clouds, shirt, keepsakes, per-game names on the lobby.
- Laptop: unchanged unless Jonno agrees otherwise (the same card system would suit it; his call).

## Generation jobs

None yet.
