# Board journey (`/journey`): hand-over

## The navy board (2026-12-23, branch claude/games-pass-c3b15d)

This replaces the look of every skin described further down (cork, biro, index cards); the rules and components there still hold.

- **`skins.css`** is the whole look of the six games. **The rule (Jonno, 2026-12-24): everything is physically on the board.** Only two kinds of
  thing: a real card (white stock, one grey photo ground, printed name, a shadow) or chalk (handwriting, drawn lines). Crests are clean cut-outs
  with no holder. `.jy-light` (`parts/board-light.webp`) lays the window's light over all of it, so nothing floats in front. No plates, frames,
  medals, colour blocks or shirts. `--plate`, `--plate-lined` and `--label` are `none` on purpose, their border widths still set the spacing.
- **Line them up**: cards left to right on laptop, rows on a phone; Age is years old on the puzzle's day. **Find the mole**: handwritten names, no
  shirts. **Check the rumours**: a card and hand-drawn arrows (`drawnArrow` in `Trail.tsx`). **Log the shot, Read the season**: chalk drawings.
- **Trace the link**: the player's own pick is a handwritten name, never a photo. Given players always have a checked photo from `PHOTO_FROM`
  (2026-12-26, `games/step/lib/day.ts`). If this merges later than that, move `PHOTO_FROM` forward; on a `days.json` conflict take main's and run
  `npm run step:days`.
- **`GameHead.tsx` + `game-head.css`**: the shared header (name, six dots). `/journey/day` uses it; `Journey.tsx` still has its own `jy-note`:
  swap it for `<GameHead id={cur.id} at={list.indexOf(cur)} />`.
- **Until the room's board is navy**, `.jy.is-skin .jy-vig` in `skins.css` lays the navy board over the cork as a game opens. Delete that rule (and its phone block) with the cork.
- `XI_LINES_URL` and `--jy-half` (board.ts, Journey.tsx) are no longer read by any style.
- **Fits**: no scrolling at 375x667, 390x844, 360x740 and 1440x900. The short-phone block at the end of `skins.css` does the smallest one.
- **Look at it**: `/journey/day?game=season|step|spoofed|pin|mole|order&date=YYYY-MM-DD` (tomorrow at the latest; the season opens later days too) and `/journey/skins`.
- **Trace's reward** is the grade's word over the pick, stepping up (`games/step/components/Medal.tsx`, `<Track medals>`); `/step` keeps the graded cards.
- **Checked 2026-12-24**, start, picked and answered: 1440x810, 1440x900, 390x844, 375x667, 360x740.

## RESUME HERE (2026-12-18): the board is the live home page, phone included

Live on main (2026-12-18): footballscouted.vercel.app/ is the board (the old ballknowledge-games and football-chain addresses redirect) (`/journey` is an alias). Branch
`claude/board-journey-a12d02` (worktree `.claude/worktrees/board-journey-a12d02`)
equals main. Next is FINISH PLAN step 3; what's left is under Not done. Dev: launch config `recall-xi` (npm run dev, port 3000),
`/journey`; the draft server is `brand-concepts-journey` (port 4340, `journey.html`).

### MASTER PLAN (2026-12-22, from Jonno's phone play): make it a proper daily game

**The scene (2026-12-23):** Jonno approved the art ("Yes, build it"); the room is built as the home page on `claude/mobile-lobby-85ffe5`, not merged.
- **Files:** `Room.tsx` (the page, and the flight in and out), `room-layout.ts` (every position, and `fitRoom`), `room.css`, `Bobblehead.tsx`, `RoomShirt.tsx`, `server.ts` (the shirts), art in `public/journey/room/`.
- **Swap the laptop picture:** new `desk-*.webp` files, then `ART.desk.pic` (its box) and `widths` in `room-layout.ts`. Units are 1/1536 of the approved 16:9 picture's width, 1/760 of the phone one, so nothing else moves.
- **Fit (`fitRoom`):** four pictures. `desk` for laptops, `short` (no shelf) for phones on their side, `tall` (board 160 units taller) for tall phones, `phone` for the rest and upright tablets. Phones too short for the shelf get `mode: 'board'`: the footer covers it, and the shirt goes in Menu. Windows wider than the picture get flipped copies of it either side.
- **Rebuild `short`, `tall` and `phone`:** `design-drafts/mobile-lobby/rooms.py` cuts them from the approved art in the board-journey worktree. No generation.
- **Known:** 1024 x 768 fits by width, so its footer is deep (174 px).
- **In `Journey.tsx`:** `home` says the room is up. `room.leave(i)` flies into magnet i, `toRoom()` flies back out. Game to game is still the cork camera. The cork wall (`wall`) is not drawn or downloaded until a game or the report first opens, then fades up.
- **For the value-reveal merge:** its `openReport()` and `land()` meet `openReport()` and `toRoom()` here. The goal is `.rm-goal`, if the reveal wants to start from it.
- **Add a shirt:** one line in `SHIRTS` (`server.ts`). Plain bodies only, since the blank has two colour masks. One a day, 12 so far. Numbers checked against sources 2026-12-23; Palmer is 10 (20 until June 2025).
- **The gold button** is the shared `public/journey/parts/button.webp` as a border-image. Its slices let the wood show through as hairlines when the button lands on part pixels, so `.rm-start` has a gold backing under them.
- **No page yet, so not a button:** Your record and Archive. Pass `record` / `archive` hrefs to `<Room>` and they become links, in Menu too.

Replaces the LOBBY REBUILD section and FINISH PLAN steps 3 to 5. The coordinator merges and pushes.

**What was found (live site, phone size, 2026-12-22):**
- After the last game the board has no Share, no streak, no best report, no answers and no archive. The old `/run` report (`components/run/Run.tsx`) has Share, streak, best this month and the best find; they were left behind when the board became home.
- "All games" (`/games`) looks like another website: red "FOOTBALL GAMES" masthead and other game names (Trace the link vs Chain, Find the mole vs Odd Man Out).
- A 74 average is worth 37m and only a perfect day reaches 131m, so big numbers never appear.
- Krillion's end screen (seen by the coordinator): score, curve, "better than 92% of today's players", log of the seven, share, archive, keep playing, "The Catch" (every prompt, your answer, how many others chose it, tap for all answers), logbook (streak, played, average, best), countdown. Menu: daily, unlimited, archive, packs, profile, friends, settings, FAQ.

**The game's map:**
1. Arrive: the scene, one line, Start. First visit only: how it works in one card.
2. Play: six games.
3. Reveal: Crowd, per-game boosts, lock-in, curve.
4. Report (new, scrolls under the reveal): Share; the six games with your answer, the right answer and one fact each; best find; streak, played, average, best; countdown; Archive.
5. Menu, the same on every page: Today, Archive, Your record, All games, How to play, Settings (sound, motion), Credits.
6. Later: optional sign-in to save a streak across devices, then real "better than X% of today's players", then friends. Never a login wall. Needs a database: Jonno approves the service first.

**Jonno's decisions, 2026-12-22:** Suarez bobblehead in Liverpool kit, lightly caricatured, real motion (he has weighed the likeness risk). Shirt: iconic player shirts, a new one daily if it can be templated, else weekly. Season game: the season is given, guess the club, then its top scorer; rivals and a squad player are the clues; a difficulty mark. Trace the link may lose player photos in the middle. Every object in the scene needs a reason to be there; the chair, booklet and pitch lines are wrong today.

**Approved 2026-12-23:** the room layout (`mobile-lobby` 156a3f7, `scene.html`): one wall, one shelf, every object with a job. The stopwatch is one fixed size, always there, always six digits (HH:MM:SS). Everything else he saw that day was sent back: see the feedback below.

**Value curve:** `1 + 199 x (R/100)^4.2`: 50 = 11.8m, 60 = 24.3m, 74 = 57.2m, 85 = 101.6m, 100 = 200m.

**Work, by session:**
- `mobile-lobby`: the whole scene plan (phone and laptop), tactics board in it, every object with a job; then the bobblehead and the shirt template.
- `value-reveal`: the value curve, then the Report page, then the menu, archive and record.
- `games-pass`: Read the season's new rules, then Trace the link without photos, then text that overflows its button or box.
- Order to merge: value-reveal, games-pass, scene. The games move off cork with the scene, in one release.

**Asset rule (changed 2026-12-23):** generated art carries the room, its objects and its lighting. Code does live text, motion and tap targets only. The old rule (hard edges and lighting in code) is what made the room look "CSS coded"; Jonno rejected that look. Generate at the biggest size it is ever shown.

**Jonno's feedback, 2026-12-23 (the current direction):**
- **Room:** the layout stands, the look is rejected. He wants final-product quality: real light, a rich wall, a window view worth looking at. The laptop view is the weak one; the phone has about the right amount in it.
- **Art is generated in the coordinator session**, where he typed the credit approval ("I approve all credits"). Use references whenever they help.
- **Icons and in-game look:** never planned properly. One icon set and one in-game look for all six games, shown to him before any build.
- **Reveal:** no stacked rectangles, not two colours. Money you can see (coins, cash), with a reward colour used only for value.
- **Report:** pictures over sentences: crests, faces, icons. One round at a time with a right arrow (Log the shot, Find the mole on the pitch); tabs for age and height in Line them up; a search in Trace the link to see what any answer would have scored.
- **Read the season:** no rival. Guess 1 sees the season, its line and the finish; then a squad player, hard but gettable; each step also shows other clubs and where they finished; then the club is revealed and you guess the top scorer.
- **Trace the link:** A and C liked. C: the blank name line sits in the middle of the bridge's card. The shiny grade cards may not fit this world: try another visual reward.

### FINISH PLAN (2026-12-17): polish and publish the board as the home page

Run in an Opus session in this worktree, as coordinator (`docs/coordinator.md`). Order is by player impact; stop at each gate and check in with Jonno.
1. **Phone view**: DONE. Built on `claude/journey-phone-2491a6` (see "Phone" below), Jonno OK'd it 2026-12-18.
2. **Push the home swap**: DONE 2026-12-18. Typecheck, `npm test` (2252) and prod build clean; pushed `8f4b5dd..8a5a30b`; live site serves the board with the phone CSS.
3. **Back links**: every game's `Back` says "All games" but lands on the board (`/`). Rename to "Board" or point to `/games`, one decision for all.
4. **Journey leftovers** (Not done below): Pecking Order age bars; shirt squad number and empty-chair patch.
5. **Quality upgrade of the office** is the plate v3 brief (`design-drafts/brand-concepts/next-gen.md`), owned by the hub-redesign session (`claude/zen-williamson-05e0e6`). Needs Jonno's approval of the whole brief and Higgsfield credits first (one variant, 4k plate = 3.25 credits, items 2k = 2 each; approval typed in the generating session). Logo in the scene comes from `claude/logo-motion-c18860` (6 commits not on main). Do not generate anything before he approves.

### Home swap (2026-12-16, live 2026-12-18)

`/` now renders the board (`app/page.tsx` imports `app/journey/page.tsx`; `/journey` still works as an alias and the dev bar uses it). The old office hub (`games/hub`) is no longer routed; `/games` keeps the tile grid. Footer "All games" points at `/games`. Open: the games' `Back` links say "All games" but now land on the board.

### Jonno's feedback batch (2026-12-07), all live

- Site bar back (`.jy-bar`: shared `components/Wordmark.tsx`, game + rule note,
  Board / All games). The stage insets by `--bar` (56px).
- Season Line's board piece is the landscape play sheet (`seasonLine()` in board.ts).
- The hero is a typed memo pinned to the cork (`memo.webp`), not a clipboard;
  it says "Each game out of 100" and every result reads `Mark · 75/100`.
- Done games reopen: click a filed piece to see how it went ("Back to board",
  nothing re-filed). Multi-round games show their last round.
- Handwriting font is self-hosted `Biro Hand` (`public/fonts/biro-hand.woff2`,
  built by `scripts/build-biro-hand.py`: full Reenie Beanie plus composed
  macrons and other accents). Google's subset had no ō/ū.
- Stopwatch LCD (`Watch.tsx`) counts down to the next daily
  (`secondsToNextDaily` in `src/lib/daily.ts`, shared with the hub).
- Alive: bobblehead nods (`.jy-bob`), clouds cross the window masked to the
  sky (`.jy-sky`, `sky-mask.png`, `CLOUDS`), steam off the mug (`.jy-steam`).
- Cork keepsakes (`KEEPS`: tickets, postcard, fixture list, badge): no hover,
  no click, under the games. Spare sprites in `design-drafts/journey-spares/`
  (lined note and sticky note left out: they read as game cards).
- The shirt (draft): today's real player on its back (`server.ts`
  `shirtOfDay`, `/api/journey/shirt`): a short, finished Barcelona spell
  (1-15 games, ended 2010-2025), fame 30-75. Click lifts it into a close-up
  with a file card (`Shirt.tsx`). Draft limits: no squad number (not in the
  pool; Wikidata P1618 would be the source); the chair still shows the shirt
  while it is held (needs an empty-chair patch); spells only carry their end
  year, so a same-season loan is ordered Barcelona first.

The task: each game still plays as its `/run` screen on a plain paper sheet
(`.jy-panel`). Make it play ON its board pieces, like the draft
(`design-drafts/brand-concepts/journey.html` STAGES, round 5 in `journey.md`):
- Spoofed: player photo in `print-sil`, each move a `print-blank` (crest in the
  window, year top left, club on the strip), strung pin to pin; the pick is a
  biro cross.
- Chain: two prints and the ink `print-q` gap, the clue as a note, one ink button.
- Pitch Pin: tap the half pitch itself (`halfpitch`; its lines are art, so
  measure them or draw a code pitch over a blank sheet before mapping taps to
  metres), ink clue card beside it.
- Odd Man Out: the team photo lifts off its pin, the XI written in biro on the
  half pitch in formation (draft has it: `xiSheet()`, Reenie Beanie), ink card.
  Draw the XI's half on `pitch-sheet.webp` with `pitchLines()` (board.ts), not
  on `halfpitch.webp`, whose printed lines are not to scale.
- Pecking Order: the sheet-3 cards (`card-1..5`) as the tn-cards, live photo in
  the window (x 7.5-92.5%, y 6.2-73%), name on the band (y 79.8-96%).
- Season Line: the real line drawn in biro on `graph-clean`, ink answer card.

Done so far: **Spoofed** (2026-12-03). `SKINNED` in `Journey.tsx` lists the
restyled games: their panel drops the paper sheet, the board item fades out
under it, and the panel lays out at `SKIN_W` (960) and is CSS-zoomed to fill
the space under the HUD (max 1.8; 1.47 at 1440x900, 1.3 at 1280x720). The skin
itself is CSS in `journey.css` ("Skins") over the RunTask's own classes:
player print = `.sticker` on `print-sil`; moves = `.tcard` on `print-blank`
(year, crest, club on the strip, pin via `::before`); the trail's route moved
(superseded below: index cards and marker arrows); the fake peels off as before;
pips, the status note (with the clock bar on top) and picks on cream notes;
the Next button ink. Known: the trail centres itself in its width, so on a
3-column career the player's print sits apart from the moves (fixing it needs
the trail's width from markup).

Jonno, 2026-12-03, on Spoofed: background too blurred (fixed: `.jy-grain`, the
cork tile at screen resolution, overlay, while a skinned game plays); clubs
should differ from the player and not be picture cards; arrows that belong to
the board. He picked option C from four: moves are pinned index cards (ruled,
year in biro, Reenie Beanie; club typed), arrows drawn on the cork in marker
(the trail's route at card height, `#jy-rough` displacement, bigger chevron via
the CSS `d` property, small in Safari). The pick is a red marker cross
(`public/journey/marker-x.svg`, two passes per stroke, ragged edge), drawn
stroke by stroke by a clip-path polygon keyframe; faint on hover, faded with a
biro tick on a real move. The ruled lines are CSS gradients (flagged against
"physical objects from art"; he chose C anyway). `/journey/skins` (dev) shows
the skin in its states without playing; add each new skin there. On the board
(zoomed out), Spoofed's four clubs and Chain's Roma are the same index card with
the crest only (`gindex` in `board.ts`), and the hover preview's pick is the
marker cross (a try-out Jonno asked for, 2026-12-03). Jonno, 2026-12-04: keep
the index cards.

**Chain** done and shipped (2026-12-04, Jonno: "Ship both"): CSS in `journey.css`
("Chain") over Steps' own classes. Given player = `print-sil` print; the gap =
`print-q` (the ink "?" print), tappable; the chosen name sits in the gap as a
print; the club = Spoofed's index card (crest, club typed); links = marker lines
on the cork (dashed open, solid held, faint broken: line style, never hue); the
clue and the verdict on cream notes; Change a small cream note; the clock a
cream slip above the pieces. A miss: grey photo under the red marker cross,
drawn on. A held card stays in the site's graded slab (Basic..Elite case), the
pin moved onto the case: the slab is the one non-board object left on the cork,
flag it to Jonno. `.step-act` has a fixed min-height (the tallest state), so the
pieces never move or re-zoom as the controls change. Search sheet fix (all
games): the panel's arrive animation now fills `backwards` (an animation held on
transform made the panel the fixed sheet's containing block), the skinned
panel's sheet cancels its zoom (`--z`), and the wrap rises over the HUD while
the sheet is open. Fits at 1440x900 (zoom 1.34) and 1280x720 (1.04).
`/journey/skins` shows Chain open, chosen, held, missed (verdicts made up from
the day's givens).

Jonno, 2026-12-04: the tick on a real Spoofed move read as finding the fake.
Now the cross rubs out, the crest greys and "real" is written over it in biro
(the tick span restyled; markup unchanged). Index cards (in play and on the
board) got the prints' soft brown outline and a darker edge (`--card-edge`,
`--card-r`) so they sit in the same world as the picture cards.

**Pecking Order** done (2026-12-04, shipped): CSS in
`journey.css` ("Pecking Order") over the tunnel RunTask's classes. Each player
is a sheet-3 card by `data-p` (card-1..5, so a card keeps its band as it
moves; ink name on the yellow band, cream on the rest), photo in the window,
name on the band, a pin each; tilts sit on the slots (`.tn-slot`), so the
FLIP/drag transforms on the card stay free. Direction on a cream strip under
the line; head and hint/score on cream notes; values in biro on slips over the
card foot; right spot a biro tick, wrong spot a biro cross and a grey face.
Drag and tap-swap checked under the panel zoom (1.33 at 1440x900, 1.03 at
1280x720): the card stays under the pointer. Other items' biro results hide
while a skinned game plays (one peeked under Lock in). `Lines` is exported from
`games/tunnel/run/RunTask.tsx` for the preview.

**Pitch Pin** done (2026-12-04, shipped). The art's printed
lines were not to scale (goal on the left, the half far too long), so
`pitch-sheet.webp` is `halfpitch.webp` with its lines lifted out (each line
pixel filled from nearby paper, crease pixels skipped), and the half is drawn
on it to scale, goal at the top, in the art's olive (#8d8056). The sheet's
metre box is `PITCH_SHEET` (board.ts); the board item draws the same lines
(`pitchLines()`) and its hover pin and rings moved onto a real spot. In play
the sheet is the pitch's own paint (`#jy-pitch-sheet` in `Defs.tsx`, the one
hidden SVG both pages use), the grass rect enlarged by CSS to the sheet and
the `.pitch` masked to the sheet's outline, so the reveal's zoom moves paper
and lines together inside it. Your throw fills with the pin head
(`#jy-pin-head`), the true spot with a hand-drawn biro cross (`#jy-spot`,
`biro-x.svg`; a plain vector X in a filled disc looked cheap), rings and the
line in biro. The lines go through `<use>`, which skin selectors can't reach:
`pin.css` now reads `--pitch-line` / `--pitch-line-w` (same defaults). The
clue, progress, hint, Throw (cream on ink) and credit sit on one ink card.
Taps and drags land under the pointer at zoom 1.47 (1440x900); 1.16 at
1280x720. `Goals` is exported from `games/pin/run/RunTask.tsx` with a `seed`
that keeps nothing, for the preview. Next: Odd Man Out.

**Odd Man Out** done (2026-12-04, shipped). CSS in `journey.css` ("Odd Man Out") over the
bluff RunTask's classes. On the board the mole item is now the blank pitch sheet with the
half turned round (goal at the bottom, `xiLines()` = `pitchLines()` flipped), the team
photo a `.cover` over it; in play the photo flips up off its pin (850 ms), the item's fade
waits 900 ms and the panel's arrival 750 ms, so the lift shows before the written sheet
lands. In play the sheet is `pitch-sheet.webp` under the same turned lines as a data-URI
image (`XI_LINES_URL` in board.ts, set as `--jy-half` on the skinned panel), the rows
placed on the half by padding (keeper ~9 m out, front row ~43 m; with 5 rows the back
four touch the D: handwriting over a line, left as is). Names in biro (Reenie Beanie),
first name small over the surname, each a little askew. Pick = a hand-drawn biro ring
(`public/journey/biro-ring.svg`) drawn round by a conic mask (`@property --jy-sweep`),
faint on hover. Wrong tap: the name fades, "started" written over it (as Spoofed's
"real"). Reveal: the mole ringed, struck through, who really started written above it
(left/right aligned at the line's ends); the fake tab is visually hidden. The match on a
plain index card (crest or flag over the team name), the count, score, ask and button on
an ink card. Zoom 1.47 at 1440x900, 1.18 at 1280x720; coordinate taps land on the name.
`/journey/skins` shows Picking, Started, Found, Not found (taps made up, record untouched).
Fixed on the way (all games): the board's pieces were rebuilt on every render (React 19
re-sets innerHTML whenever the `{__html}` object is new), cutting their transitions short;
`PIECE_HTML` in `Journey.tsx` builds each item's markup once.

**Season Line** done (2026-12-07, shipped). CSS in `journey.css` ("Season Line") over the run's
own classes. The art's grid was hand-drawn and uneven (rows 29-40 px apart), so no chart could sit
on it: `graph-blank.webp` is `graph-clean` turned landscape with its grid lifted out (each line
pixel refilled from clean paper half a cell away), and the chart's own grid (a row per place, a
column per game) is drawn on it in the art's blue-grey (`--grid`), so the line sits on it. The
line in biro whatever the club (the rough filter broke steep drops), axis numbers in Reenie Beanie,
top four and the drop shaded in pencil, the "?" an ink disc until the crest. Clues are two pinned
index cards under the sheet (name written in biro once earned); the window a cream slip; the guess,
the season picks, the answer (an index card: crest, club, season in biro) and the three guesses on
one ink card of fixed height (390 at SKIN_W) so nothing re-zooms between states. Zoom 1.39 at
1440x900, 1.08 at 1280x720. The board item is unchanged (portrait sheet, printed grid). To preview
states, `games/season-line/run/RunTask.tsx` now exports `Board` (markup only; the run's state stays
in the task). `/journey/skins` shows Open, One miss, Which season, Answer (guesses found by asking
the server, which keeps nothing).
Gotchas met so far: the in-app browser's screenshots are too low-res to judge
detail (use Playwright); SVG drawn through `<use>` ignores skin selectors (go
through custom properties); a `dvh` height in a game's CSS fights the panel's
zoom (give the skin fixed sizes at SKIN_W).

Approach (recommended): keep each game's logic; skin it from the board. Start
with CSS scoped under `.jy-panel` over the RunTask's own classes, dropping the
paper sheet for that game, and only fork markup where CSS can't reach. Order by
first impression: Spoofed, Chain, Pecking Order, Pitch Pin, Odd Man Out, Season
Line. One game per stage gate: check in the browser, commit, show Jonno.
Rules that bite: ink = what you act on, cream = what you read, yellow only
Start; no hue-only state; real crests only (`ClubBadge`/`public/badges`);
every screen change transitions (no teleports); one screen on a laptop.

The daily run played round the scout's cork board. Design source:
`design-drafts/brand-concepts/journey.html` and `journey.md` (the draft keeps
the per-game piece mock-ups; this is the playable MVP).

## What it is (2026-12-03)

- `/journey` (noindex, not linked yet): the whole room on load. Start on the
  clipboard, the camera flies along the string to each game, the game's real
  RunTask (the same components `/run` uses) plays on a paper sheet pinned over
  its pieces, its result is written on the item in biro, and the camera flies
  on to the next. After the sixth, the report is filed on the clipboard.
- Results go to the same record as `/run` (`run.progress.v1`), so a run
  started on either route carries on in the other.
- The reveal: the figure ticks up from £1.0m while the marker drifts along our
  curve, both slowing into the result over about 6 s; then the ring, the
  standing (Top X%, or the month's best), the real deal it compares to
  (`/api/run/deal`).
- Hover on the board (the next game only): the game lifts and grows to its
  fitted size (never over another game, the clipboard or the stopwatch) and
  plays its preview on its own pieces.
- Client only (`next/dynamic`, `ssr: false`): it reads the player's own day
  and lays itself out from the window.

## Files

- `app/journey/page.tsx`, `JourneyRoute.tsx`: the thin shell; the route hands
  in the six RunTasks (games never import each other).
- `games/journey/Journey.tsx`: scene, string, items, HUD, panel, filing.
- `games/journey/camera.ts`: van Wijk zoom-and-pan, vignette, one flight at a
  time.
- `games/journey/board.ts`: layout (plate %) and the piece markup.
- `games/journey/Clipboard.tsx`: the hero memo and the report reveal.
- `games/journey/Shirt.tsx`, `server.ts`, `app/api/journey/shirt/`: the shirt on the chair.
- `games/journey/Watch.tsx`: the stopwatch countdown.
- `public/journey/`: plate, pieces, crests, clipboard, cork detail (WebP,
  about 2 MB). Sources and the generation jobs are in
  `design-drafts/brand-concepts/img/` (gitignored) and `journey.md`.

## Dev

- Dev bar (not in production): Reset today, Reveal 74, Reveal 48.
- `/journey?reveal=74` plays the report reveal at R 74 without touching the
  record.

## Phone (2026-12-17)

Under 600 px wide, held upright. Desktop and laptop are unchanged (same camera transforms and panel zoom at 1440x900,
checked against the old code).
- The board pans, it is not reframed: the whole cork in 390 px is ~0.4 scale (memo text ~4 px, Start a sliver), so
  the room keeps its cover scale (~0.7) and a sideways drag moves along the plate, a flick glides on (`camera.pan`,
  touch and pen only; a drag is never a tap). "Narrow" = the board view is narrower than the cork, so portrait
  tablets pan too. It opens on the cork's centre; Board pulls back centred on the game just left.
- No hover on touch: every hover rule is under `(hover: hover)`; a tap on the next game's piece (or Start) flies in.
- In a game the camera closes in until the cork fills the window and the other pieces, keepsakes and memo fade out,
  so only cork sits under the stacked game. The report frames the memo itself, not the cork.
- The bar: smaller wordmark; in a game it steps aside for the game and its rule (two lines), Board stays.
- Each skin lays out at the window's width, unzoomed (`PHONE` in `Journey.tsx`, journey.css "Phone"), the panel
  scrolls if a game runs long: Spoofed print over the trail (the trail picks its small cards under 600); Chain's
  three pieces all on screen; Pitch Pin's ink card over the sheet (sheet in %, so taps map); Odd Man Out match card,
  sheet, ink card; Pecking Order's five cards still across (the drag reads the direction from the layout), names
  8.6 px on the band; Season Line window, sheet, clues, ink card. The shirt close-up stacks.
- `/journey/skins` at a phone width shows the phone layouts (Spoofed's grid is the preview's block layout there).
- Fixed on the way (all sizes): each piece's hit box was measured before its art loaded, so on a cold load Pitch
  Pin, Odd Man Out, Pecking Order and Season Line had 0 px tall hit boxes (no click or tap) and wrong hover fits.
  Now re-measured as the art loads.
- Not designed: a phone on its side (844x390 takes the desktop path, zoomed small).

## Not done

- Phone on its side (landscape), see Phone.
- Pecking Order age bars, the site linking `/journey`.
- From the 2026-12-07 feedback, for their own sessions: login, the rarity band
  cards and a player per band in Chain. Window view itself not regenerated
  (clouds only). "Logo bottom right": unclear, asked Jonno.
