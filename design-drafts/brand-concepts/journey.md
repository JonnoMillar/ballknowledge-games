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

## Decisions (Jonno)

- 2026-11-24: the six proposed items approved ("I think I approve your 6").
- 2026-11-24: the games' own UI must be remade to look pinned to the board
  (Odd Man Out's card sticks out most); a new player photo card that blends
  in. Answered by the kit, section 3a.
- 2026-11-24: worried the board gets overcomplicated; the run's hero must be
  more prominent with room for its figure; the curve must be on it; it must
  be a real object. Answered in section 4 (round 2); the object is his pick.
- 2026-11-24: the price tag is out ("looks awful"). Back to the clipboard,
  unless the folder opens into the valuation and the distribution graph as
  two separate documents on hover or click. Both are live in `journey.html`
  (Hero button), round 3 below.
- 2026-11-24: prefers the games either side of the hero rather than above and
  below it, or both shown to decide. Both are live (Layout button: Sides,
  Ring), Sides is the default.
- Open: clipboard or folder; Sides or Ring; generating the kit concept (0.25)
  and the items.

## 1. The idea in one paragraph

The hub and the run are one place. The run starts on the board, the camera
flies into the first item, and the game is played on that item: its surface is
the game's panel, the cork around it is the background. When the task is done
its result is written on the item in biro and the camera moves along a string
to the next item. After the sixth, the camera pulls back to the whole board:
six items, six results, and the valuation on the hero in the middle. Every move is one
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
- **One width.** All six play surfaces are the same width on the board (11.5%
  of the plate), so every zoom in is the same size of move (about 5.5x at
  1440x900). Heights follow each game's layout.
- **Resolution.** A landed item is about 1,100 px wide on a laptop (2,200
  device px on a 2x screen), so items at 2k are exactly enough. The plate is
  shown soft on purpose when zoomed (section 3), so 4k is plenty for it.
- **No edge props** (round 2, for a calmer board): the item is the object
  and nothing else. Its pin is part of its art.
- **Built from the kit** (section 3a): wherever a game shows a player photo,
  a badge or a name, it sits on a kit piece, so the game still looks pinned
  to cork up close.

### Per-item spec (feeds `next-gen.md`; the brand session owns that file)

Pin spot: plate % of the item's top-left and width, the same units as `ITEMS`
in `hub.html` (plate v2 coordinates; re-measure on plate v3). Aspect is the
whole object's width over height. All tilt within 2 degrees; the item
straightens as the camera arrives.

| Item | Pin spot (x, y, w) | Aspect | Art (generated, blank) | Code (live) | Done (biro) |
|---|---|---|---|---|---|
| 1 Spoofed: back-page strip | 22.2, 11, 11.5 | 2.9 | torn back-page strip, grey unreadable column texture top and bottom, blank halftone photo box, clear middle band | player print (kit) with the checked photo, four club tickets (kit) with years and real ClubBadges, arrows, hint line | the fake move struck through, "Spotted 2 of 2" |
| 2 Chain: three photos | 38.95, 9.6, 11.5 | 1.75 | kraft card strip, three blank instant-photo frames in a row | player print, club ticket, dotted links, captions | the name on the middle caption, the grade |
| 3 Pitch Pin: pad and clue card | 55.2, 10, 11.5 | 1.6 | plain pad sheet (unmarked), blank index card pinned left | pitch lines (the game's SVG), clue text | three map pins (kit) at the throws, "Best 1.4 m" |
| 4 Odd Man Out: tactics board | 55.2, 36, 11.5 | 1.5 | magnetic tactics board, dark teal, faint markings, white frame; blank index card | eleven name magnets (kit), real flags, scoreline, competition | the mole's magnet ringed, "Mole on 1st tap" |
| 5 Pecking Order: five-card rack | 38.95, 42.3, 11.5 | 1.95 | five blank player prints standing on a narrow wooden ledge | photos and names on the prints, "youngest" and "oldest" | each value under its card, tick on an ink disc or cross on a ring, "4 of 5 in line" |
| 6 Season Line: chart sheet | 22.2, 37.5, 11.5 | 1.55 | plain cream ledger sheet, two blank index cards clipped right | grid, axes, season line, hints, guesses | a club ticket with the real badge pinned on, club and season |
| Hero: today's assignment | 36.7, 22.6, 16 | 1.55 | an ink price tag with a brass eyelet (if Jonno picks A, section 4) | date and number, progress, the yellow Start or Continue, the valuation, the curve, "Top 18% on our scale" | "£37.0m" ringed in white |

Rondo (parked) returns beside the board, not on the loop (round 2: fewer
things on the cork). The first draft's free pin in the right column is gone:
the string between games 3 and 4 runs through it.

Board size: plate v2's cork is x 20.7 to 68.3%, y 8 to 54.3%. The six items
ring the hero: left and right columns of two, one above and one below it.

Results shown in the prototype are samples, not real scoring.

## 3. The in-game space (replaces section 3 of the brand HANDOFF)

When a game is on screen, what surrounds it is the board:

- **Centre (calm):** the item's own surface, which is the game's panel. The
  live UI is laid over it in screen space, so it is crisp and the same layout
  as the game today, restyled later from `style.html`.
- **Middle ring:** the item's own border: its torn edge and its pin.
- **Edges (detail):** the cork, in soft focus, the string coming in from the
  last pin (it shows where you go next), and the edges of the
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
- Survives as the item: Spoofed's sports desk (the back-page strip), Chain's case wall (the photos; its string becomes the
  run's string), Season Line's archive of yearbooks (the ledger sheet torn
  from one).
- Dropped: the club museum corridor (Odd Man Out), the seat in the stand
  (Pitch Pin), the players' tunnel (Pecking Order), the training pitch
  (Rondo, parked). Each game's look now comes from its item, which is closer
  to its real screen than any of those places.
- No new background art is needed: the 1.75 credits for seven backgrounds are
  not spent. The cost moves to the six items at 2k (about 2 each at high) and
  the plate v3 at 4k, both already in `next-gen.md`.

## 3a. The in-game kit (round 2)

Jonno (2026-11-24): some of the games' own UI must be remade to match the
pinned-to-cork look. Odd Man Out's card sticks out most; a new player photo
card is needed that looks normal in the world, as if pinned to the board.

Today each game's UI is white rounded cards on a flat screen, so up close it
stops looking like the board. The fix is a small kit of generated blank
pieces, reused by every game. Photos, badges, flags and names stay code. Mocks
on `journey-items.html#kit`.

| Piece | What it is | Used by |
|---|---|---|
| Player print | photo print, cream border, wider bottom strip for the name, a strip of tape at the top | Spoofed, Chain, Pecking Order, the run's find |
| Name magnet | blank cream magnet strip with a little thickness | Find the mole (and Odd Man Out's own game) |
| Club ticket | small card-stock ticket with a punched hole for its pin | Spoofed's career, Chain's club card, Season Line's answer |
| Index card | plain blank card | Pitch Pin's clue, the mole's scoreline, Season Line's hints |
| Map pin | one pin sprite | Pitch Pin's throws and marks |

Buttons and the guess box stay code, restyled from `style.html` (the one
yellow button, ink on cream inputs). Odd Man Out's teal comes from the tactics
board art, never a CSS gradient. Cost if generated: about 2 credits each at
high 2k (10 in all); a low 1k concept of all five on one sheet first is 0.25.
Nothing is generated without Jonno's OK.

## 4. The run's signpost: the hero (round 2)

Round 1 replaced the big clipboard with a small ink card plus numbered tags,
item flags and a string drawn all the way round. Jonno (2026-11-24): worried
it overcomplicates the board ("people get overwhelmed easily"); the hero card
about the daily run must be more prominent and eye-catching, with more room
for its final figure; the distribution curve has to be somewhere; and it needs
to be a real physical object.

**The hero** sits in the middle of the board, half as wide again as an item
(16% of the plate against 11.5%). It is the one place to look:
- **Before:** "Today's assignment", the date and number, "6 games · about 6
  min", and the one yellow button, **Start**.
- **Mid-run, back on the board:** "2 of 6 done" and **Continue**.
- **Done:** "Valued at", the figure big and ringed, the curve with your mark,
  and "Top 18% on our scale" (below the top half: "Your best report this
  month: £52.4m", no percentage, as `docs/daily-run.md` "Top X%" says). The
  curve is our scale's bell (mean 60, sd 15), no axis numbers, the mark is a
  line and a dot: shape, never hue.

**What it is (pick on `journey-items.html#hero`):**
- **A, price tag (recommended):** an ink shipping tag with a brass eyelet,
  and the run's string is tied through the eyelet. "£100m price tag" is how
  fans already talk about a player's value, so the object says what the result
  is. Ink on cork is the strongest contrast on the board without yellow.
- B, report folder: a manila folder with the report sheet sticking out. Reads
  as a report, but manila on orange cork is the weakest contrast, and the
  folder's front squeezes the curve.
- C, the plain ink card at the new size: clear, says nothing.

**Cuts for a calmer board:**
- No numbered tags and no flags on items. The yellow lives on the hero only
  (Start, Continue), and in a game on the Next button.
- No string ahead of you. The string appears as you walk it (the camera
  travels along it), so the board before the run is just the hero and six
  items, the same count of things as hub v2. At the end the whole loop shows.
- The next game is still lifted off the cork (no flag), so "where next" reads
  without words.
- No edge props, no Rondo spot on the board.

**Layout:** the order has to flow round the hero. Jonno's arrangement in
`hub.html` puts Odd Man Out bottom left and Season Line bottom right, which
makes the string cross the board twice ("Jonno's layout" in the prototype).
The proposal keeps his top row (Spoofed, Chain, Pitch Pin) and loops the
bottom row the other way: Odd Man Out bottom right, Pecking Order bottom
middle, Season Line bottom left. The hero's eyelet faces games 1 and 6, so
the string leaves it and comes back on the same side.

### Round 3 (2026-11-24): clipboard or folder, games either side

**Layout, Sides (default):** three games down the left (1 Spoofed, 2 Chain,
3 Pitch Pin), three up the right (4 Odd Man Out, 5 Pecking Order, 6 Season
Line), the hero tall in the middle column. The string is tied at the hero's
top, runs down the left, under the hero, up the right and back: one loop,
behind the paper where it passes an item. The middle column has the board's
full height, which is what a portrait object (clipboard, folder) needs.
**Ring** (round 2) is kept for comparison: with one game above and one below,
a portrait hero gets about 20% of the board's height, so the clipboard shrinks
back to the weak size Jonno disliked.

| Sides layout | Pin spot (x, y, w) |
|---|---|
| 1 Spoofed | 22, 10.5, 12 |
| 2 Chain | 22, 20, 12 |
| 3 Pitch Pin | 22, 34.5, 12 |
| 4 Odd Man Out | 55, 39, 12 |
| 5 Pecking Order | 55, 26, 12 |
| 6 Season Line | 55, 10, 12 |
| Hero, clipboard | box 35.5, 9.4, 18 wide, 44.6 tall (the clipboard is about 16% wide) |
| Hero, folder | box 35.5, 19, 18 wide, 34 tall (room above for the documents) |

**Hero, clipboard:** the generated plain ink clipboard (job `5e82726c`) with
its touchline marks. Before and mid-run: date and number, "Today's
assignment", the six task rows (biro ticks as they are done) and the one
yellow Start or Continue. Done: the rows give way to the report: "Valued at",
£37.0m big and ringed in white, the transfer line ("About what Newcastle paid
for Harvey Barnes"), the curve with your mark, "Top 18% on our scale". No new
art needed.

**Hero, folder (placeholder shape):** a manila folder with an ink label on
its front (date, "Today's assignment", Start or Continue). Done: the label
reads "Today's report"; on the report zoom-out two paper documents slide out
and fan: the valuation (ringed in biro, the transfer line) and the curve
("On our scale", "Top 18%"). After that it opens on hover or click. Needs
generated art: the folder (blank, with a front pocket) and one blank paper
sheet, reused for both documents. Manila on orange cork is low contrast; the
art should use a darker kraft or ink folder.

Jonno wrote "two purple separate documents": read as paper documents. Purple
would be a second attention colour beside the yellow, so it is not used.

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
  can stay for playing a game on its own; in the run, the hero and the note
  carry the task.
- Not built in the app: the hub, the camera, each RunTask restyled onto its
  item.
