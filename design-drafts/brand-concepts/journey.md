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
- 2026-11-24: **clipboard** picked. Drop the checkbox list (the games round
  it show the tasks); fit the distribution curve in without cramping. Done in
  round 4; the folder option is removed from the prototype.
- 2026-11-25: the games must not each be a white sheet on the cork. Where no
  background is needed (Spoofed, Chain, Pecking Order) they are played
  directly on the cork; the others (Pitch Pin, Odd Man Out, Season Line) get a
  paper stage plus a smaller card beside it for the answer. The live hub's
  colours work, with ink as the accent in most places: continue that without
  forcing or overloading it. Done in round 5, below; items and kit follow it.
- 2026-11-25 (later): Pecking Order still did not say "rearrange": it needs a
  symbol for it, and a hover animation. Every game gets a hover preview of how
  it is played. Show the full scene as a working hub MVP: regenerate the room
  without the lamp in the way, a smaller clipboard, the Olise grain print (blue
  France kit) in the right wall frame. The stopwatch hangs from a corner of the
  board, face on; the desk becomes a low unit (you have to reach the board);
  a footballer bobblehead (Suarez suggested), a recognisable shirt, binoculars
  on the windowsill, blinds that match the light. Games stay fake play. Done in
  round 6, below.
- Open: Sides or Ring (Sides is the default, as he leaned); generating the
  kit finals and the items.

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
| 1 | Check the rumours (Spoofed) | photo, four club cards with years, arrows | (superseded by round 5: on the cork) **Back-page strip**: a torn landscape strip of a newspaper back page, a blank photo box left, a clear band for the career | newspaper page: close, keep the idea |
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
| 1 Spoofed (cork) | 22.2, 11, 11.5 | 2.6 | no sheet: one blank player print and four blank club tickets, loose on the cork | the print's photo and name, tickets' years, real ClubBadges and names, arrows, a hint card | the fake ticket struck through, "Spotted 2 of 2" |
| 2 Chain (cork) | 38.95, 9.6, 11.5 | 1.75 | no sheet: two blank prints and a blank club ticket, loose | player photo and name, the "Who?" caption, real badge, dotted links, clue card, ink button | the name on the middle print, the grade |
| 3 Pitch Pin (stage + card) | 55.2, 10, 11.5 | 1.8 | a plain paper pad sheet (stage, right), a blank ink index card (answer, left) | pitch lines (SVG), clue text, progress, ink Throw button | three map pins (kit) at the throws, "Best 1.4 m" |
| 4 Odd Man Out (stage + card) | 55.2, 36, 11.5 | 1.5 | the tactics board (stage, left: teal, white frame, blank magnets), a blank ink score card (answer, right) | name magnets' text, real flags, scoreline, competition, ink button | the mole's magnet ringed, "Mole on 1st tap" |
| 5 Pecking Order (cork) | 38.95, 42.3, 11.5 | 1.95 | no sheet, no ledge: five blank player prints loose in a row | photos and names, the question label, a youngest-to-oldest strip, hint, ink Lock in | each value under its print, tick on an ink disc or cross on a ring, "4 of 5 in line" |
| 6 Season Line (stage + card) | 22.2, 37.5, 11.5 | 1.55 | a plain cream ledger sheet (stage, left), a blank ink answer card (right) | grid, axes, season line, hints, club picker, guesses | a club ticket with the real badge pinned on, club and season |
| Hero: today's assignment | Sides: box 35.5, 9.4, 18 x 44.6 | 0.67 | the existing ink clipboard (job `5e82726c`) | date and number, progress, streak, the yellow Start or Continue; done: the valuation, transfer line, curve, "Top 18%" | "£37.0m" ringed in white |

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

**What it is (round 2 options; superseded, the clipboard won in round 4):**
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

**Hero, clipboard (picked, round 4):** the generated plain ink clipboard
(job `5e82726c`, already made) with its touchline marks; no new art. No task
list: the games round it show the tasks.
- **Before:** date and number, "Today's assignment" large over two lines,
  "6 games · about 6 min", the streak, and the one yellow **Start** at the
  bottom.
- **Mid-run:** "2 of 6 done", **Continue**.
- **Done:** the report fills the sheet. Top half: "Valued at", **£37.0m**
  big and ringed in white, the transfer line ("About what Newcastle paid for
  Harvey Barnes"). A thin rule, then the bottom half: "On our scale", the
  curve (it takes all the space left, about 170 px tall at 1440x900 in the
  report view), and "Top 18%" large. Below the top half: "Your best report
  this month: £52.4m" in its place, no percentage.

The folder (round 3) was shown and not taken. Jonno wrote "two purple
separate documents" for it: read as paper; purple would have been a second
attention colour.

### Round 5 (2026-11-25): games on the cork, stage plus answer card

Jonno saw each game played on a white sheet. The white came from the games'
own panels (white rounded cards on a flat screen), laid over the item. Now
the item is the game, drawn the way it is played, and what it needs is the
only paper on it.

**Two kinds of game**
- **On the cork** (no background needed): Spoofed, Chain, Pecking Order. Loose
  kit pieces (player prints, club tickets) pinned straight to the cork. The
  hint is a small cream card and the one action an ink button. Nothing else.
  Before play the item is just blank pieces (a print and four tickets), so
  the board stays quiet and nothing is spoiled.
- **Stage plus answer card** (the game needs a surface): Pitch Pin (pad sheet,
  pitch lines), Odd Man Out (tactics board with magnets), Season Line (ledger
  sheet, chart). The stage is large paper; beside it a smaller ink card holds
  the answer part (clue and Throw; score and "That's the mole"; the hint
  cards, club picker and guesses).

**Colour rule (carried from the live hub):** cream paper is what you read; ink
is what you act on. Answer cards and every game button are ink with cream
text, so ink is the accent in most places without a new colour; yellow stays
on the clipboard's Start and the run's Next, nowhere else. Selected and done
states use lightness, outline or a tick, never hue alone.

**Prototype:** `journey.html` now builds each game as pieces inside the item
(no overlay layer). Blank pieces are placeholder shapes for the generated kit
(print, ticket, magnet, index card, pad and ledger sheets, tactics board,
pin). Photos, badges, flags, names, pitch lines, the chart and all text are
live and fade in when the camera lands; they leave when the task is done and
the biro result stays. Photo, badge and flag files are real (cropped from the
real run screens, `journey-shots/p-*`, `b-*`, `pt.svg`, `fr.svg`).

**What changes in the spec:** the per-item art column above. Cork games need
no new item art at all beyond the kit (so Spoofed's back-page strip, Chain's
kraft strip and Pecking Order's ledge are dropped); only the three stage
games need a sheet: pad, tactics board, ledger. That is fewer generations than
round 1 asked for. The board's plate keeps its cork clear around the cork
games.

**Round 5b (Jonno, 2026-11-25):** Odd Man Out looked bad; Pecking Order did
not say "rearrange"; Chain is good if the middle clearly differs.
- Chain: the gap is an ink print with a large cream "?" in its photo window,
  between two cream pieces (lightness and a mark, not hue). Kit: add a
  "question print" (the print in ink).
- Pecking Order: on the board the five prints sit out of line (staggered,
  tilted) with an ink swap arrow over two of them; when the camera lands they
  drop into a straight row (motion in place) and the arrow goes.
- Odd Man Out: the tactics board now carries its markings and eleven round
  counters in formation at all times, so it reads as a tactics board from
  across the room; each counter's name label appears in play. Kit: counters
  (cream discs, ink ring) replace the blank name magnets.

### Round 6 (2026-11-25): the hub MVP

`journey.html` now opens on the whole room, not a crop of the board, so it
reads as the hub with the daily run on it.

- **Plate v3** `img/mvp/plate3.jpg` (GPT Image 2.6, high, 2k, an edit of
  plate v2, job `fb053865-2c31-4af2-91ed-c6a0b2565dc1`, 2 credits). The lamp is
  gone; the desk is a low sideboard, so the board is reachable; on it a
  bobblehead in a sky-blue number 9 shirt (Uruguay colours, a generic cartoon
  face, no likeness), a mug, a notebook and a matchday programme. A shirt in
  blue and garnet stripes (no badge) hangs on the chair; binoculars on the
  windowsill; a wooden Venetian blind whose slats match the light stripes; the
  stopwatch hangs by its cord from the board's top-right corner, face on. The
  board sits where it did in v2 (cork x 20.6-68.25%, y 8-53.5%).
- **Olise print**: the grain illustration in the blue France kit
  (`design-drafts/brand-concepts/img/olise-grain-test.png` in the main
  checkout) is composited into the frame's mat window (x 1987-2168,
  y 259-562 of the 2688 px plate), fitted whole and warmed a little toward the
  room light; the soft plate is rebuilt from it, so the print blurs with the
  room during the camera move.
- **Clipboard** 12% of the plate wide (was about 17%), centred on the cork.
  The right column moved in to x 54.2% to clear the stopwatch.
- **Pecking Order's sign**: an ink token with two opposed arrows, pinned above
  the prints, always visible (board and play). It replaces the faint arc.
- **Hover previews** (board only, not on done games, not in play, off with
  reduced motion): Spoofed strikes a line through one ticket; Chain flips the
  question print; Pitch Pin drops a pin onto the sheet with a ripple; Odd Man
  Out lifts one counter; Pecking Order swaps the second and fourth prints;
  Season Line draws its line over the blank sheet. Each loops while hovered.
  Touch has no hover; the phone version needs a different cue (open).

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

### Round 7 (2026-11-26): generated objects on the board

Jonno: the round 6 pieces were CSS stand-ins and looked it. From across the
room each game is now its generated object from hub.html (`img/mvp/spoofed`,
`chain`, `pitchpin`, `oddman`, `pecking`, `seasonline`), centred on its play
box (13% of the plate tall, Pecking Order 13.5%). The play pieces show only
in play: when the camera lands the object fades and the pieces fade in where
it was. The ⇄ token and the CSS hover loops are gone.

Hover previews now move the real object: Spoofed gets a biro ring round the
false line; Chain's prints sway on their string; Pitch Pin's pin sends out a
ripple; Odd Man Out's odd shirt gets a ring; Pecking Order swaps its second
and fourth discs (cut from `pecking.png` into `pecking-d2.png`,
`pecking-d4.png` over a filled `pecking-base.png`, made locally with PIL);
Season Line's marker climbs two rows of the table. The play pieces are still
CSS stand-ins until the kit is generated; the cork still softens at full zoom
(tiled high-resolution texture planned).

### Sheet 1 of generated pieces (2026-11-27)

GPT Image 2.6, high, 2k, transparent background, plate v3 as the style
reference; job `e77b87b6-f497-44ac-95bf-32aec23538a0`, 2 credits (Jonno's go in
chat). Ten separate cut-outs in `img/pieces/` (cut by alpha with scipy):
silhouette print, ink "?" print, blank print, red pin (plus `pin-head.png`,
head only, for pins seen front-on), red string, five silhouette cards with
different poses and bottom bands. `journey-items.html#pieces` shows the sheet
and two demos on the cork: Trace the Link (string stretched pin to pin, the real
Roma badge in the blank window) and Pecking Order (scrambled row; hover or tap
sorts it and a biro tick draws). Not yet in `journey.html`. The age bars
Jonno described are not made yet: they need their own generated piece.

**Wired in (2026-11-27):** Chain and Pecking Order in `journey.html` are now
built from the sheet 1 pieces, with no separate board object: the same pieces
sit on the board and in play. Chain: silhouette print, ink "?" print and the
blank print with the real Roma badge, strung pin to pin; in play Buffon's photo
fills the silhouette window and the names appear on the bottom strips; hover
lifts the "?" card. Pecking Order: five cards scrambled and tilted on the
board; hover slides them into order and a biro tick draws; in play they
straighten in place, the real photos fill the windows and the names sit on the
coloured bands (cream text with a dark shadow so it reads on every band). Both
boxes are wider in the Sides layout (Chain 14%, Pecking Order 13.6%) so the
pieces read from across the room.

### Sheet 2 of generated pieces (2026-11-27)

GPT Image 2.6, high, 2k, transparent background, plate v3 as the style
reference; job `41eb720a-12ca-485c-8b8a-29af2a14162f`, 2 credits (Jonno's go
typed in the generating session). Three cut-outs in `img/pieces/` (alpha
labels with scipy; the sheet's faint glow below alpha 64 dropped):
`halfpitch.png` (half pitch drawn on old card, goal on the left),
`graph.png` (graph paper with a hand-drawn biro line) and `graph-clean.png`
(the same sheet with the line removed by copying clean grid rows over it), and
`teamphoto.png` (sepia team photo, six standing arm in arm, five kneeling,
soft faces, blank caption strip at y 86-96%).

**Wired in:** Pitch Pin, Odd Man Out and Season Line in `journey.html` are now
built from these pieces, like Chain and Pecking Order (their old `img/mvp`
board objects are gone; only Spoofed keeps one). The ink answer cards still
appear only in play.
- Pitch Pin: the half pitch on the board; hover drops the sheet 1 pin onto it,
  and in play the pin stays as the tap marker. The pitch lines are the
  generated art, not code, so a real tap-to-metres mapping needs them measured
  (or a code pitch drawn over a blank sheet).
- Odd Man Out: the team photo; hover draws a biro ring and cross on one front
  row player; in play the Portugal names (Euro 2016 final, Costa the mole) go
  on the caption strip in biro.
- Season Line: the board shows the hand line; on hover and in play the clean
  sheet fades in and the real Spurs 2016/17 line draws in biro, one grid row
  per league place, with the ink "?" at its end. Places 1-4 only use the top
  of the sheet (real data).
- Thread pins for these three sit on the piece's own pin (`ANCH` in item cqw).

### All six games from pieces, hub hover (2026-12-02)

- **Spoofed** is now built from sheet 1 pieces too: Onana on the silhouette
  print, his four moves on blank prints (badge in the window, year top left,
  club on the strip) strung pin to pin. Hover crosses out the false move
  (Frankfurt) in biro. Sides box widened to 14.5% so the five prints read from
  across the room. The old `img/mvp` board objects (OBJ table, overlays,
  ticket and arrow helpers) are gone.
- **Hover as in hub.html:** the game lifts off its pin, straightens and grows
  (scale 1.45), the rest of the board and the clipboard dim; the per-game
  preview plays on top.
- **Run string in play:** hidden while a game is played, so it no longer
  crosses Pecking Order's layout (or any other). Dev "Finish task" moved to the
  bottom right, off the games' own buttons.
- Still open: Pecking Order age bars (need Jonno's description, then a
  generated piece), cork tile for full zoom (generation), Spoofed hover could
  use a dedicated piece if Jonno wants one.

### Jonno's feedback, 2026-12-02 (to do, in this order)

1. **Badges:** the `journey-shots/b-*.jpg` crests are low quality on white.
   Use the real transparent crests the site already ships:
   `public/badges/<Wikidata Q>.png` (main checkout, gitignored, 4,632 files;
   `crestPath()` in `src/lib/clubs.ts`). Ids: Everton Q5794 (others: look up
   the `q` in `data/careers.json` stints). Copy the few needed into
   `img/badges/`.
2. **Tighter, more immersive in-game view:** camera frames the game closer;
   drop or rethink the blurred plate (`#soft`), which he finds off-putting
   (e.g. dim and vignette the cork instead of blurring).
3. **Odd Man Out play:** the team photo is only the cover. In play it peels
   back (page-turn) to a sheet underneath: the XI as names in a formation,
   written by hand in pencil or biro (not magnets, not faces). Card stays.
4. **Pecking Order:** hovering the gaps between cards glitches the hover (the
   item loses :hover between pieces; give the item a hit area or keep hover on
   the whole box). Each card needs a distinct chest-up silhouette (hair, build,
   collar): needs a generated sheet (quote first).
5. **Odd Man Out hover:** the X lands outside the ring; put it inside.
6. **Pitch Pin hover:** pin pushes into the paper, then quick score rings pop
   round it and highlight how close it was (fast).
7. **Hover spill:** at scale 1.45 hovered games overlap neighbours and spill
   off the cork. Size each game's hover so it never overlaps another game;
   decide one rule for the cork edge (keep inside the frame is the default).
8. **Start button:** much stronger hierarchy and pull towards Start on the
   clipboard; a subtle, normal-looking attract motion (a slow sheen or breathe,
   reduced-motion safe).
9. **Later:** bobblehead bobs when clicked (only if it can look good).

Still open from before: cork tile (quoted 2 credits, waiting on his yes),
Pecking age bars (need his description).

### Feedback items 1-8 done (2026-12-02, later)

1. **Badges:** the five crests are the site's transparent ones, copied from
   `public/badges/<Q>.png` into `img/badges/` (gitignored like the rest of
   `img/`): HSV Q51974, Frankfurt Q38245, Everton Q5794, Villa Q18711, Roma
   Q2739. They are 120 px, the size the site ships, so they soften a little at
   full zoom.
2. **In-game view:** the blurred plate is gone. The camera frames the game
   with a 2% margin, and a screen-space vignette (`#vig`) darkens the room
   round it as the camera closes in.
3. **Odd Man Out:** the team photo is the cover. In play it lifts up off its
   top pin and away (rotateX about the pin line, 850 ms); underneath, the XI
   is written in biro (Reenie Beanie) on the half-pitch card in its 4-1-3-2,
   clear of the lines. The ink card stays. The caption strip is gone.
4. **Pecking Order hover:** each game has a hit area over its pieces'
   bounding box (`.hit`, measured at build), so the gaps keep the hover.
   Distinct silhouettes still need a generated sheet: quoted 2 credits
   (GPT Image 2.6 high 2k transparent, `quote:Xe8YShboPsbj7QJfQP93Xg`, quoted
   without the plate v3 style reference; re-quote with it).
5. **Odd Man Out hover:** the X sits inside the ring.
6. **Pitch Pin hover:** the pin lands and pushes into the paper (380 ms),
   three ink score rings pop round it, the inner ring (the one holding the
   real spot) fills in biro and a small biro X marks the spot. The pin moved
   to just outside the box (tip at 395, 450 of the sheet).
7. **Hover spill:** one rule, `fitHover()`. Each game's hover scale is the
   largest up to 1.45 whose box (centred, or nudged into free space) stays
   inside the cork frame and clear of every other game, the clipboard and
   the stopwatch. Result in Sides: Spoofed 1.19, Chain 1.24, Pitch Pin 1.45,
   Odd Man Out 1.45, Pecking Order 1.14, Season Line 1.14. The tight ones are
   tight because the layout is tight; more room means spacing the layout.
8. **Start:** the biggest thing on the sheet (10cqw type, deeper button,
   cast shadow), the lines above it quieter, a slow sheen every 4.2 s (none
   with reduced motion), a small lift on hover.
- Also: undrawn biro lines no longer leave a round-cap dot at their start.

Not done: 9 (bobblehead), Pecking silhouettes sheet and cork tile (both
need Jonno's typed yes), Pecking age bars (need his description).

### How far from the website (2026-12-02)

`journey.html` is a static design draft. To ship: port it to a Next route
(the hub is `app/page.tsx`; the run is `app/run/` with `RunRoute.tsx`), with
the scene, camera and pieces as components; serve plate and pieces from
`public/` (now gitignored in `img/`, so they must be committed or uploaded);
replace each game's mock stage with the real game component restyled onto its
pieces (six games); real daily data from the daily-run work; phone layout (no
hover on touch); then the usual checks and merge. Rough order: fix the list
above in the draft (1 session), then the port of hub + camera (1-2 sessions),
then games one by one.

### Playable MVP and sheet 3 (2026-12-03)

- **Playable:** `/journey` in the Next app plays the real run on the board
  (games/journey/HANDOFF.md). The draft stays the design reference.
- **Sheet 3:** five silhouette cards, each a distinct chest-up player (curls,
  bun, buzz cut, headband, side parting), same bands as sheet 1. GPT Image 2.6
  high 2k transparent, job `fd90e334-08db-42cb-b4e0-9d75af34c3f6`, 2 credits,
  on Jonno's go. Cut to `img/pieces/card3-*.png`; used by `/journey`.
- **Cork tile:** seamless, job `e29b4fb0-c1a2-4883-9695-16797e57d93d`, 2
  credits. Too flat and orange to use as colour, so it is high-passed to grey
  (`img/pieces/cork-detail.png`) and laid over the plate's cork in soft-light:
  crisp granules, the plate keeps its own colour and light.
- Draft: the vignette is lighter, Patrício sits mid-pitch.
