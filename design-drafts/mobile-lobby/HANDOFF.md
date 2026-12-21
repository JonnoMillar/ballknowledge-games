# Phone lobby: hand-over

Branch `claude/mobile-lobby-85ffe5` (worktree `.claude/worktrees/mobile-lobby-85ffe5`). Started 2026-12-18 by the
coordinator (board-journey session). This session owns this folder only; it does not edit `games/journey/HANDOFF.md`,
`next-gen.md`, root `HANDOFF.md` or `CLAUDE.md`, and never merges or pushes.

## RESUME HERE

Gate 1 (direction), round 2, 2026-12-18: three directions redrawn from Jonno's notes (below), waiting for his pick.
Asset rule added 2026-12-21 (below): it decides how the gate 2 art is made.
Nothing generated, no credits spent. Draft: `design-drafts/mobile-lobby/directions.html` (opens by double-click).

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

## Directions (gate 1, round 2)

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

## Asset rule (Jonno with the coordinator, 2026-12-21)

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

## Provisional keep / change / cut (for A; finalised at gate 2)

- Keep: string (now drawn in code), pin heads, biro marks, the fly-in camera, the phone game skins, the painted game
  pieces as each game's own surface once you are in it.
- Change: the plate (landscape room to a seamless cork tile in layers, 4k); the memo (cream raster to an ink sheet in code);
  the lobby pieces (painted sprites to one ink card system with icons); stopwatch (plate art to code).
- Cut on phone: desk, drawers, rug, mug, bobblehead, window and clouds, shirt, keepsakes, per-game names on the lobby.
- Laptop: unchanged unless Jonno agrees otherwise (the same card system would suit it; his call).

## Generation jobs

None yet.
