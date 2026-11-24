# Board journey: the daily run around the cork board

Written 2026-11-24 on branch `claude/board-journey-a12d02` (board-journey
session). Dev-only design draft; nothing is generated and nothing is built in
the Next app.

**Jonno's idea (2026-11-24):** "as you did the daily, you were working your
way around the cork board with each game taking place seemingly at an area on
the cork board, which would mean the final look at your performance could look
really cool as you zoom out and see your complete performance all across the
board. So it means the representation/icon on the corkboard for each game
would have to look very much like the actual game. This would allow us to
zoom in and out and move around the board smoothly without jumps."

**Pages** (launch config `brand-concepts-journey`, port 4340, serves this
worktree; 4321 is held by another worktree):

- `journey.html`: the camera prototype. Board, zoom into game 1, finish, move
  along the string to game 2, and so on, then the report zoom-out. Dev bar:
  jump to any step, Play all, Slow-mo, Reduced motion, and Jonno's layout (the
  same items on the spots arranged in `hub.html`, to compare the path).
  `?go=report` (or `board`, `1` to `6`) opens on a step.
- `journey-items.html`: the item review. For each game: the real run screen,
  the item on the hub today, the proposed item as a layout sketch.
- `journey-shots/`: the real run screens at 1440x900 (`run-N-<task>.jpg`),
  shot from `/run` on the dev server 2026-11-24, and the game panels cropped
  from them (`crop-<task>.jpg`), which the prototype lays on the items.

## 1. The idea in one paragraph

The hub and the run are one place. The run starts on the board, the camera
flies into the first item, and the game is played on that item: its surface is
the game's panel, the cork around it is the background. When the task is done
its result is written on the item in biro and the camera moves along a string
to the next item. After the sixth, the camera pulls back to the whole board:
six items, six results, and the valuation on today's card. Every move is one
continuous camera path, so there is never a cut.

## 2. The board items (one per game, in run order)

Each item is a physical object whose layout is the run screen's layout, so
the zoom lands on the game. The review, with real screenshots, is on
`journey-items.html`.

| # | Task (game) | Real run screen | Proposed item | Today's item |
|---|---|---|---|---|
| 1 | Check the rumours (Spoofed) | photo, four club cards with years, arrows | **Back-page strip**: a torn landscape strip of a newspaper back page, a blank photo box left, a clear band for the career | newspaper page: close, keep the idea |
| 2 | Trace the link (Chain) | three portrait cards in a row (player, blank, club), dotted links | **Three photos, one blank**: kraft card strip with three blank instant-photo frames in a row | two photos at an angle with string: replace |
| 3 | Log the shot (Pitch Pin) | clue card left, attacking half of a pitch right | **Pitch pad and clue card**: a plain scouting-pad sheet, landscape, a blank index card pinned at its left | whole pitch, portrait: replace |
| 4 | Find the mole (Odd Man Out) | XI as name cards on a teal pitch, scoreline beside | **Tactics board and score card**: small magnetic tactics board, portrait, dark teal, white frame; blank card beside | five shirts, one ringed: replace |
| 5 | Line them up (Pecking Order) | five player cards in a row, youngest to oldest | **Five-card rack**: five blank player cards standing on a narrow wooden ledge | tall strip of discs: replace |
| 6 | Read the season (Season Line) | 38-game position line on a grid, hint cards | **Chart sheet and hint cards**: plain cream ledger sheet torn from a yearbook, two blank cards clipped right | league table: replace |

Rondo stays parked; a free pin spot is kept for it (spec below).

### Rules for all items

- **Straight on.** Generated flat to camera, with an axis-aligned play
  surface, so the code layer sits on it exactly. Measure the surface rectangle
  after generation (as the clipboard sheet was: x 13.5 to 86.4%).
- **Blank surfaces.** No lettering, numbers, crests, faces, balls or stamps
  in the art (the brand rules). Anything with coordinates is code: the pitch
  lines Pitch Pin measures throws against, Season Line's grid and line, the
  mole's formation. The game's maths and the picture can then never disagree.
- **No spoilers on the board.** Before its turn an item shows only the empty
  layout (blank cards, the pitch lines). The day's content develops onto it
  as the camera lands, and the task's clock starts once the camera is in.
- **No string on Chain.** The run's string is the only string on the board,
  so the path is never read as part of a game. Chain's links are the dotted
  lines of its real screen, in code.
- **One width.** All six play surfaces are the same width on the board (12.8%
  of the plate), so every zoom in is the same size of move (about 5x at
  1440x900). Heights follow each game's layout.
- **Resolution.** A landed item is about 1,100 px wide on a laptop (2,200
  device px on a 2x screen), so items at 2k are exactly enough. The plate is
  shown soft on purpose when zoomed (section 3), so 4k is plenty for it.
- **At most one edge prop per item**, on its border, never on its surface.

### Per-item spec (feeds `next-gen.md`; the brand session owns that file)

Pin spot: plate % of the item's top-left and width, the same units as `ITEMS`
in `hub.html` (plate v2 coordinates; re-measure on plate v3). Aspect is the
whole object's width over height. All tilt within 2 degrees; the item
straightens as the camera arrives.

| Item | Pin spot (x, y, w) | Aspect | Art (generated, blank) | Code (live) | Done (biro) | Edge prop |
|---|---|---|---|---|---|---|
| 1 Spoofed: back-page strip | 22.6, 13.2, 12.8 | 2.9 | torn back-page strip, grey unreadable column texture top and bottom, blank halftone photo box, clear middle band | checked photo, four club cards with years and real ClubBadges, arrows, hint line | the fake move struck through, "Spotted 2 of 2" | correction slip under a corner |
| 2 Chain: three photos | 38.1, 11.4, 12.8 | 1.75 | kraft card strip, three blank instant-photo frames in a row | player photo, club card with real badge, dotted links, captions | the name on the middle caption, the grade | none |
| 3 Pitch Pin: pad and clue card | 53.6, 10.6, 12.8 | 1.6 | plain pad sheet (unmarked), blank index card pinned left | pitch lines (the game's SVG), clue text | three map pins at the throws (one generated pin sprite, reused), "Best 1.4 m" | pencil along the bottom edge |
| 4 Odd Man Out: tactics board | 53.6, 36.2, 12.8 | 1.5 | magnetic tactics board, dark teal, faint markings, white frame; blank card | eleven name magnets, real flags, scoreline, competition | the mole's magnet ringed, "Mole on 1st tap" | a spare blank magnet |
| 5 Pecking Order: five-card rack | 38.1, 40.4, 12.8 | 1.95 | five blank player cards on a narrow wooden ledge | Pecking Order's cards (checked photos, names), "youngest" and "oldest" | each value under its card, tick on an ink disc or cross on a ring, "4 of 5 in line" | none |
| 6 Season Line: chart sheet | 22.6, 36.6, 12.8 | 1.55 | plain cream ledger sheet, two blank cards clipped right | grid, axes, season line, hints, guesses | real club badge pinned on, club and season | paper clip on top |
| Today's card | 41.5, 25.8, 6.2 | 1.45 | a small ink card (or code, see section 4) | date, number, progress, valuation | "Valued at £37.0m", ringed | none |
| Free pin (Rondo) | 60.5, 26.6, 5.5 | 1.2 | nothing yet (the bib returns here) | none | none | none |

Board size: plate v2's cork is x 20.7 to 68.3%, y 8 to 54.3%. The six items
fill it in two rows of three with today's card in the middle.

Results shown in the prototype are samples, not real scoring.

## 3. The in-game space (replaces section 3 of the brand HANDOFF)

When a game is on screen, what surrounds it is the board:

- **Centre (calm):** the item's own surface, which is the game's panel. The
  live UI is laid over it in screen space, so it is crisp and the same layout
  as the game today, restyled later from `style.html`.
- **Middle ring:** the item's own border: its torn edge, pin, numbered tag,
  and at most one edge prop.
- **Edges (detail):** the cork, in soft focus, the string leaving the tag
  toward the next item (it shows where you go next), and the edges of the
  neighbouring items. The prototype fades in a pre-blurred copy of the plate
  as the camera closes in: it reads as depth of field, keeps the centre calm,
  and hides that a 1k (or 4k) plate is upscaled about 5x.
- **Chrome:** one cream note top left (task number and name, rule line, the
  ink clock), Board top right. After the task, the one yellow button: "Next:
  Trace the link". That is all.

**From the old plan of seven location backgrounds** (brand HANDOFF section 3),
what survives:

- Survives: calm low-detail centre with detail at the edges; ink and cream
  balance; the golden light from the top left (now the plate's own light, the
  same everywhere); no strong yellow in art; never people, faces, lettering,
  crests, logos, balls or stamps; real badges and flags placed in code.
- Survives as the item: Spoofed's sports desk (the back-page strip and its
  correction slip), Chain's case wall (the photos; its string becomes the
  run's string), Season Line's archive of yearbooks (the ledger sheet torn
  from one).
- Dropped: the club museum corridor (Odd Man Out), the seat in the stand
  (Pitch Pin), the players' tunnel (Pecking Order), the training pitch
  (Rondo, parked). Each game's look now comes from its item, which is closer
  to its real screen than any of those places.
- No new background art is needed: the 1.75 credits for seven backgrounds are
  not spent. The cost moves to the six items at 2k (about 2 each at high) and
  the plate v3 at 4k, both already in `next-gen.md`.

## 4. The run's signpost (instead of the big clipboard)

The clipboard at full size dominated the board; shrunk, it was weak. Proposed:

- **The string is the order.** One twine string runs from today's card,
  around the six pins in run order, and back to the card: a single loop with
  no crossings. Strings walked so far are darker and thicker; strings ahead
  are pale and thin (lightness and width, never hue). The camera travels along
  the string between games, and the next stretch is walked on the camera's
  clock.
- **Numbered paper tags** at each pin (1 to 6, in Valley Sans) carry the
  order; a biro tick lands on a tag when its task is done.
- **The next item is lifted:** off the cork, straightened, a deeper shadow.
  It alone carries the one yellow thing on the board: a "Start" (first) or
  "Next" flag on its tag. In a game, the flag hides and the yellow moves to the
  Next button, so yellow is never in two places.
- **Today's card replaces the clipboard:** a small ink card in the middle of
  the board: date and number, then progress ("2 of 6 done"), then "Today's
  report, valued at £37.0m", ringed in white. The six task names leave the
  board (the tags and the items say it; the name is on the in-game note).
- **Before the run:** card 1 lifted with Start; click it (or the card) to go.
  **Mid-run back on the board:** the next item is lifted with Next, the walked
  string shows how far you got.

The card is small enough to be code (an ink box and type, like the hub's
tape labels), or a generated ink card if code looks cheap at size; the brand
rule says physical objects come from art, so the default is a generated blank
ink card. Considered and rejected: a clipboard at about 55% (duplicates the
board, still competes); numbered pins without a string (the order across two
rows is unclear).

**Layout:** this needs the order to flow. Jonno's arrangement in `hub.html`
puts Odd Man Out bottom left and Season Line bottom right, which makes the
run's string cross the board twice (toggle "Jonno's layout" in the
prototype). The proposal keeps his top row (Spoofed and Chain top left, Pitch
Pin top right) and swaps the bottom row so the run loops: Odd Man Out bottom
right, Pecking Order bottom middle, Season Line bottom left.

## 5. The camera

As built in `journey.html`:

- **One camera:** a translate and a scale on the world (plate, items, string,
  card). Views are a world point at the screen centre and a world width.
- **Path:** van Wijk and Nuij, "Smooth and efficient zooming and panning"
  (2003), the maths behind d3's zoom interpolator, rho 1.2. Between two items
  it rises off the board just enough to keep both in view, travels, and comes
  down: one curve, no cut. Duration from the path length (600 ms per unit of
  van Wijk's S) with floors: board to item 0.8 s, item to item 1.1 s (a
  breather between tasks), the report zoom-out 1.4 s (the moment to savour);
  at most 1.8 s. Hub-zoom's note applies: Jonno found short moves rushed in
  October, so these are starting values to judge in Slow-mo and at speed.
- **On the compositor:** the curve is sampled into 48 Web Animations keyframes
  (eased), so the browser runs it off the main thread. The soft plate and the
  walked string are separate animations on the same clock. `will-change` is
  set only during a flight and removed on landing, so type and marks
  re-rasterise crisp at the landed scale.
- **Landing:** the item straightens (its tilt goes to 0) on the way in; the
  in-game note and the live UI fade in after landing (260 ms); the placeholder
  under the UI steps back.
- **Skip:** a tap during a move jumps to its end.
- **Board:** the Board button flies back out mid-task (the next item stays
  lifted); the real build should hold the clock.
- **Reduced motion:** no camera move. A cream veil fades in (160 ms), the
  camera is set, the veil fades out (240 ms). Checked: the transform changes
  only while the veil is opaque.

**Folded in from hub-zoom** (`claude/hub-zoom-c844a3`, `transition.md`):

- Kept: one camera transform on a real DOM scene; Web Animations, no library;
  tap to skip; reduced-motion fade; the scene on one layer only while moving;
  no SVG grain with a multiply blend on anything that moves (it dropped most
  of the frames there).
- Kept, simplified: hub-zoom glued a menu card to the object with an inverse
  transform during the flight. Here the item art carries the look during the
  flight, so the live UI only has to appear in screen space on landing.
- Kept: its lean for the build, B (the hub stays mounted). The journey goes
  further: the run is the hub with a camera, and each game's RunTask mounts
  over its item. Back (the browser gesture) must play the move out before it
  unmounts, as hub-zoom found.
- Changed: hub-zoom's Fill, Lift and Write reveals were for opening a game's
  menu. For the run, the reveal is the content developing onto the item; the
  same reveal can open each game's own menu from the hub outside the run.

## 6. Open, not done

- **Phone.** Not prototyped. The plate is landscape; the phone needs its own
  board (already step 2 of the brand plan). Proposed direction: a portrait
  board with the items in a column, the string snaking down; in a game the
  item fits the width and the game's stacked phone layout continues onto a
  second sheet clipped under the item (like hub-zoom's Lift opening downward).
- **Frame rate:** only a rough check here. Playwright's Chromium at
  1440x900, a whole Play all (about 25 s, 1,450 frames): 2 to 7 main-thread
  frames over 34 ms, worst 117 ms, on landings, not mid-flight (the camera
  runs on the compositor). A CSS `blur()` on the soft plate stalled the first
  frame of a flight by 150 ms, so the soft plate is a pre-blurred image:
  `img/mvp/plate2-soft.jpg`, gitignored, made with PIL from `plate2.png`
  (GaussianBlur 2.2, Color .9). Compositor frames were not traced, and no
  phone was tested (hub-zoom measured the same technique: 1 to 5% dropped
  frames on a throttled phone profile). Measure on a real phone before
  shipping.
- **Lamp:** on plate v2 the lamp head sits over the bottom-left item
  (Season Line). Plate v3 already removes or moves it.
- **Hub tape labels** (game names under items) are not in the prototype. They
  can stay for playing a game on its own; in the run, the tags and the note
  carry the task.
- Not built in the app: the hub, the camera, each RunTask restyled onto its
  item.
