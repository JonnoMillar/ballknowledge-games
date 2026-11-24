# Brand rebuild: state of play

> Living notes for the site-wide brand and hub redesign. Read before touching
> `design-drafts/brand-concepts/`. Full history (logo rounds, BK Scout, round 3
> art, lobby build, job ids): `handoff-archive.md`, read only if needed.
> Last updated: 2026-11-19, style sheet draft 2 (picks applied, ink in place of navy).

## Status

- **Name:** FootballScouted (locked 2026-11-19, replacing FootyScoutle), one
  word, capital F and S. The idea: the run ends with you scouted at a
  valuation ("valued at £42m"), which can replace the numeric score. Live
  page titles say it ("FootballScouted · Daily football games"). Every domain
  checked is free, none bought. @footballscouted is taken on TikTok and
  Instagram (an active football-scouting account on Instagram); fallbacks
  @playfootballscouted and @footballscoutedhq are free. Jonno chose it
  knowing this.
  Rounds and reasons are in `names.md`.
- **Icon: done.** `img/fs-icon.svg`, a 420 square with no margin, plus PNGs
  (1024/512/180/64/32/16) in `img/fs-icon/`. It is the "thinking scout": heavy
  ink tapered glasses on a yellow tile, cream eye whites, pupils high with
  catchlights, a flat left brow and an arched right brow, corners slightly
  rounded. It was fitted by pixel diff to Jonno's pick (`img/round3/fs-think-pick.png`,
  Higgsfield job `be14180b-307f-4211-b528-d0d657177cdc`, top-right cell):
  0.480% of pixels differ. `icon_diff.py` re-checks and re-exports. The icon
  colours are sampled: #F5AF3E, #19212A, #FBF6EA. Colours locked as they are
  (combo 1, 2026-11-19); #F5AF3E is now the brand yellow, the old sun #F2B24A
  is retired.
- **Style sheet draft 2 (2026-11-19):** `style.html` carries the locked picks:
  FootballScouted, wordmark 4, Valley Sans + Onest, colour system A on ink,
  yellow button/Next chip/Next flag, valuation (£42m) as the ringed result.
  The clipboard sheet is repainted flat in ink over the old art until the
  regeneration. Red, sun, navy and the chip wordmark are gone.
- **Daily run (on main since 2026-11-13)** already reports a valuation
  ("Report valued at £37.0m", one decimal, plus a real transfer of about the
  same fee). Its UI waits for this brand: `Run.tsx`, `run.css` and each
  task's layout get restyled from the `style.html` tokens; `src/lib/run`,
  schedules, routes and task logic stay (`docs/daily-run.md` section 13).
  Brand direction comes from the top session (Website design and branding
  feedback), not daily-run.
- **Logo page:** `logo.html` holds the whole icon exploration, latest first.
- **Direction (2026-11-14):** an illustrated world (the scout's office) with
  a crisp HTML/CSS layer on top. The clipboard is the daily run's object, a
  checklist of today's tasks. Mock: `direction.html` (concept 6 frames).
- Nothing in the hub is built in the Next app yet; all of this is dev-only.

## Brand picks (locked 2026-11-19)

`type.html` now shows only the chosen brand (hub mock, wordmark, icon,
palette, type). The full exploration it replaced is in git at commit 1f54dd7.


- **Fonts:** Valley Sans 900 for headings, wordmark, buttons and tape; Onest
  500/700/800 for body and UI. Both Google Fonts, uncommon (popularity rank
  1586 and 171). How they were found: `font-sweep.html` (Google Fonts
  popularity data, AI-reflex fonts removed, judged on the hub art). Rejected:
  Fredoka and Bricolage (too round), anything AI-default or very common.
- **Wordmark:** treatment 4, "two-tone with brows", the on-ink version is the
  style. "F[the icon's glasses and brows]tball" in yellow #F5AF3E, "Scouted"
  in cream #FBF6EA, on ink or navy. On paper: ochre #9A5B00 plus ink. The
  glasses and brows are the icon's fitted paths: the `#oob` symbol in
  `type.html` (viewBox 25 90 370 245; height .6em x 245/138 so the glasses
  sit at x-height).
- **Icon:** colours unchanged (yellow tile, ink frames, cream lenses).
- **Colour system A:** two primaries, ink #1B2230 (big surfaces: top bar,
  clipboard sheet; Jonno 2026-11-19: the dark he liked was the ink, not
  navy #16305A, which is retired) and cream #FBF6EA (second surface: task rows, paper);
  one rationed attention colour, yellow #F5AF3E, used only for the main
  button, the Next chip and the Next flag. Ink is also the type on cream. Red is
  retired as the action colour. Judge colour for most eyes (Jonno's call),
  but never carry meaning by hue alone.

## Next: style sheet, then the regeneration queue

1. ~~Update `style.html` to the picks~~ done 2026-11-19 (draft 2).
2. **Regeneration queue** (Higgsfield, one variant each, approve the concept
   before generating). Work through it in this order, highest impact first:
   - Clipboard: same wood board and clip, a plain matte ink sheet, nothing
     printed on it. Cream bands and perimeter marks are CSS/SVG on top, so
     they stay crisp and the row count can change without new art.
     Content and marks are picked first on `clipboard.html` (2026-11-20):
     two real states, before (six tasks, yellow Start) and done (ticks,
     valuation ringed, yellow gone to the next game); left-halfway only has
     to hold up. No pips, no Next chip on the clipboard: one yellow thing.
     Marks: **touchline and corner arcs** (Jonno, 2026-11-20): a thin cream
     inset border (42% cream), a quarter arc in each corner, halfway ticks on
     the long sides. Now in `style.html` too, with the two states and the
     valuation written to one decimal (£37.0m), as the live run reports it.
     Generated 2026-11-20 (low, 0.25 each, 0.5 total): A lines printed in
     the art `58a183a4-3e23-486f-b115-0b3b862a710e`
     (`img/round3/clipboard-ink-lines.png`), B plain ink sheet
     `5e82726c-cabf-43b5-860d-eb9806e37348` (`clipboard-ink-plain.png`).
     Both keep the board, clip and framing (sheet x 13.5% to 86.4%, y 15.9%
     to 89.9%). Compared on `clipboard.html#gen` with 3x corner crops.
     **Picked: B** (Jonno, 2026-11-20: go with one and move on). The plain
     sheet is cut out as `img/round3/clipboard-ink-plain-cut.png` (backdrop,
     clip shadow and the hole's backdrop flood-filled to alpha; brass kept)
     and now used in `style.html`, `type.html` and `clipboard.html`. Marks in
     code at 55% cream. A medium-quality rerender only if it looks soft on a
     real phone.
   - Style reference image re-locked to the new palette (every later piece is
     generated against it).
     Generated 2026-11-20 (low, 0.25): job `564aaccb-446f-4cf9-aabe-c241e635a4da`,
     `img/round3/style-ref-ink.png` (flattened on cream). Ball swapped for the
     ink clipboard, pennant ink/cream and blank, ink mug rim, pale cream
     ground. Shown beside the old one on `style.html#ref`. Rejected by Jonno
     (speckled AI texture, dated stopwatch). High re-edit 2026-11-20 (1.5):
     job `290592ef-e629-48e6-b83d-cfcf331ba0d0`, `img/round3/style-ref-hq.png`,
     modern digital stopwatch with a blank LCD (countdown to the next daily
     can sit on it in code, idea not yet agreed), clean rubber binoculars.
     Jonno: still low quality zoomed in (1k). Re-rendered high at 4k
     2026-11-22 (3.25): job `0573a781-9e78-4970-99dd-327bb00828ee`,
     `img/round3/style-ref-4k.png` (3504 x 2336), crisp at 100%. Zoom
     comparison `style-ref-zoom.png`. Waiting for Jonno; risk: cleaner but
     closer to a product render, less hand-illustrated.
     Four style variations 2026-11-22 (low 1k, 1.0 total, mug swapped for a
     plain straight-sided ceramic mug): A hand inked `d319eea5`, B gouache
     `dff7353c`, C screen print `a18e7f94`, D ligne claire `3c05f8f2`
     (`img/round3/style-var-*.png`, `style.html#vars`). Waiting for a pick;
     the winner gets the 4k high render.
     Jonno asked to see A and C on the office plate: low 1k concepts
     2026-11-22 (0.5), A `daf392ae` and C `2426f289` (`plate-style-a.png`,
     `plate-style-c.png`, `style.html#plates`), edits of plate `e909946d`.
     Both inherited the old plate's ball and pocket stopwatch, and the cork
     board still dominates in orange; the real plate prompt must remove
     them by name.
     **Picked: A, hand inked** (Jonno, 2026-11-22). Locked style reference:
     high 4k job `87293b65-bdbd-4b34-9226-cc23bb46ec85`,
     `img/round3/style-ref-a-4k.png` (3504 x 2336), plain straight mug with
     an ink handle and a blank front (`style.html#ref-a`). Every later piece
     is generated against this job. Next: a fresh office plate prompt (not an
     edit of `e909946d`), concept low 1k first, then high 4k. Window view plan proposed (own layer, real photo
     through the grain pipeline, soft and overexposed, blinds half down).
   - Office plate, desktop and phone: keep the scout's office but shift the
     balance from orange toward ink and cream, so yellow attention stands
     out (today 8 of the 10 strongest art colours are cork, wood and sun).
   - Then the game item pieces for the plate, as the hub build needs them.
   Inventory (2026-11-19). Regenerate: clipboard `241fbd10` (round3/clipboard.png),
   style ref `b6b4987a` (round3/style-ref.png, has the banned ball), empty
   plate `e909946d` (round3/plate.png), phone frame `0b7bc323`
   (round2/6-phone.png, used for slips and the watermark). Keep as mock
   backdrop until the plate lands: desk `da537930` (round2/6-desk.png).
   Done, no regen: icon and logo grids. Retired, never reuse: lobby bakes and
   cut-outs (`img/gen/`), round 2 concepts 0 to 5, BK binoculars. Separate
   pipeline, not brand art: the Olise grain tests.
   Proposed to Jonno 2026-11-19 (balance 575.5), waiting for his OK.
3. **In-game backgrounds** (taken over from the top session 2026-11-20; queue
   after the style ref, generated against it; one desktop 16:10 each first,
   low, 7 x 0.25 = 1.75 credits; phone crops judged after). Jonno asked for
   "cooler" game backgrounds with more elements and variation. One location
   per game, one style. Detail at the edges, a calm low-detail centre (the
   game UI covers it). Ink and cream balance, golden-cool light top left, no
   strong yellow (the button owns it). Never: people or faces, lettering,
   crests or logos, balls, stamps of any kind. The easter egg is a blank
   pennant, frame or programme in the art that a real `ClubBadge` sits on in
   CSS (badges are never generated).
   - Spoofed: a sports-desk from above, back pages with grey unreadable
     columns and blank photo boxes, a red pencil, correction slips, a phone
     face down. (The old ink pad is cut: it implies a stamp.)
   - Chain: a case wall, string between blank photos, map pins, at the edges.
   - Odd Man Out: a club museum corridor of squad photos, faces too small to
     read, one blank pennant frame.
   - Pitch Pin: the scout's seat high in an empty stand; the pitch below is
     the game area, plain and unmarked in the centre.
   - Season Line: an archive of yearbooks and programmes, a framed table with
     unreadable rows.
   - Pecking Order (the game the docs called The Tunnel, branch "Sorted",
     `games/tunnel`, not on the hub yet): the players' tunnel, tiled walls,
     light at the end.
   - Rondo: a sunny training pitch, cones, mini goals, bibs at the edges, no
     ball.
   Show each behind a real game screen on a preview page before Jonno judges.

## Hub MVP (2026-11-22, `hub.html`)

Jonno: get to a first MVP with low 0.25 generations only, high later.
`hub.html` is the first full hub on the locked hand-inked style: desktop,
before state, one screen at 1440x900 (verified, no scroll, no label
overlaps). Art in `img/mvp/` (gitignored; recover by job id), all low 1k
against the style ref `87293b65`:
- Plate `cff66e09-24c8-40d8-8fbb-5f71f8c161d0`: fresh prompt (not an edit),
  pale cork board x 18.2 to 79.6%, y 8.2 to 69.4%; mug left, digital
  stopwatch right (screen x 76.8 to 82%, y 79.8 to 85.1%). No ball.
- Items (transparent PNG, trimmed): Spoofed `6cc28514`, Chain `b8aa2f70`,
  Odd Man Out `526015b8`, Pitch Pin `87067e8c`, Season Line `88149a64`,
  Pecking Order `cbf2b660`, Rondo bib `61a79250` (hangs between window and
  board).
- Code: clipboard (the generated board `5e82726c`) with the touchline marks
  and six tasks, tape labels, a live countdown to local midnight on the
  stopwatch screen, wordmark bar.
Done state (dev: click tasks to tick, or open `hub.html?done`): biro ticks
and strikes, "Today's report", £37.0m ringed in white, the yellow moves to
a Next flag on Chain's tape. Verified at 1440x900.
Known gaps: at very wide windows (1920x900) the scene crops the desk and
half the countdown (the plate needs the stopwatch higher, or a wider
plate); no phone layout, items are not links yet; the
window view is still the plate's own (the separate photo layer is not
done). Next: phone plate, then the seven in-game backgrounds at low.

### Hub MVP v2 (2026-11-23)

Jonno on v1: not warm or wholesome, plain, hovers too weak, wants it zoomed
out for more stuff (Olise drawing, a shirt on the chair), blinds and grass
look like AI slop, Rondo not on the board, and wants micro-movements so the
page feels alive. v2 answers all of it (low 1k, 1.0 credit):
- Plate v2 `8ab94a78-fe7b-46bf-92b1-532c25c69620` (`img/mvp/plate2.png`):
  wider, golden late-afternoon light, desk lamp, rug, plants, shelf with a
  plain trophy, chair with a plain ink shirt, blinds pulled up and the view
  drawn flat in the room's style. Board x 20.7 to 68.3%, y 8 to 54.3%; empty
  frame opening x 73.9 to 80.7%, y 17.2 to 36.7%; stopwatch screen x 65.6 to
  68.1%, y 60.2 to 62.6%; mug top 32.1%, 58.9%; lamp bulb 29.2%, 48.1%.
  Warmth came back as orange cork: the trade against "less orange".
- Props: ink pennant `e848f399` (sways, by the window), cream pennant
  `4644d42a` (unused yet), Rondo bib flat on cork `90cb2cec` (now on the
  board, sways). Olise grain portrait (job `b93a41fe`, real kit logos) sits
  in the frame.
- Hover: the item lifts off its pin, straightens, scales 1.45 and the rest
  of the board dims. The stopwatch shows HH:MM at desk size (its screen is
  only 2.5% wide now); hover lifts it to read the seconds.
- Live layer (all stops for reduced motion): a warm soft-light sun wash that
  dims for a passing cloud every 23 s, a lamp glow pulse, about 40 dust
  motes drifting in the window beam (canvas), steam off the mug, pennant and
  bib sway, a blinking colon, pointer parallax (room 4 px, board 7 px).
  Further options, not built: plants and the shirt as cut-outs that sway;
  clouds drifting in the window as their own layer; a generated
  image-to-video loop as a cinemagraph (costs more, may warp lines).

### Arrange tools (2026-11-24)

`hub.html` has a dev toolbar, bottom left. Scroll zooms about the pointer,
dragging empty space pans, and − / + / Fit set the zoom. **Arrange** lets
Jonno drag any board item, the clipboard, the stopwatch, the Olise frame and
the pennant, and resize one from its corner handle or by scrolling over it.
Arrow keys nudge (Shift for 1%). Changes persist in that browser only
(localStorage `hub2:*`). **Copy layout** copies JSON in plate % (the units
ITEMS uses) to bake into the file. **Reset** goes back to the file. A hub v1
viewing copy, `hub-v1.html`, is pulled from commit 1aa1a68 and not committed.

### Known problems and plan (2026-11-24)

Measured at 1440x900 on v2:
- Small text: task rows 11.5 px, the sub-line 9 px, tape labels 12.5 px,
  stopwatch 10 px (readable only on hover). The clipboard is 19.5% of the
  plate wide; it needs to be bigger or the scene needs to zoom in on the board.
- Soft art: the plate is 1344 px wide but drawn at 1600 px (3200 device px
  on a 2x screen). Every piece is low 1k. Shipped plates need 4k, items 2k.
- Scale mismatch: Pecking Order is 34 px wide next to Odd Man Out at about
  105 px. Spoofed and Chain crowd the top-left corner, the board's right
  half is mostly empty, and the stopwatch overlay is 2.5% wide.
- Crop: at 64% zoom the plate holds more room (the full window, the full
  shelf) than the 1440x900 crop shows. The camera framing is a choice that is
  still open.
- Orange cork is back (warmth was traded against "less orange"), unresolved.
- Cream pennant `4644d42a` generated but unused.
- Carried from v1, not rechecked on v2: wide-window crop (1920x900).
Not built: phone layout and phone plate; items as links; hub-to-game
transition (hub-zoom unmerged, reveal not chosen); the hub in the Next app
wired to `src/lib/run`; the daily run's restyle; the seven in-game
backgrounds; Pecking Order is on the board but `games/tunnel` is not on main.
Open for Jonno: the hub-greybox questions (log in, labels, a button after all
done, menu contents, rest days) and the multiplayer game's name.

Plan, highest player impact first:
1. Jonno arranges with the tools; Claude bakes the copied layout into ITEMS
   and the CSS, then fixes text sizes against it.
2. Phone layout: a phone plate concept (low 0.25), the clipboard first and
   the board items second.
3. Items become links, plus the hub-to-game transition (pick the reveal).
4. Build the hub in the Next app as `/`, wired to the real daily run state;
   restyle the run's screens from the `style.html` tokens.
5. The seven in-game backgrounds (low, 1.75 credits), shown behind real game
   screens.
6. Once the layout is locked: 4k plate and 2k items at high (about 3.25 for
   the plate plus 2 per item; ask first). Generating these before the layout
   is locked wastes credits.
7. Polish last: more live layers, the 16 px favicon, the mates' 5-second test.

### Round after v2: who does what (2026-11-24)

Jonno arranged the board (layout baked, Rondo parked, Olise uncropped, the
default camera is his framing). His other notes went into `next-gen.md`, the
brief for the next high-quality generation. Nothing is generated until he
approves the whole brief. Work in flight:
- **board-journey** (Opus, branch from main + this branch): each game's board
  item looks like its real screen; the run zooms board to game and back out
  to a full-board report; in-game spaces replace the seven location
  backgrounds; how the board signposts the run instead of a giant clipboard.
  Feeds the item specs into `next-gen.md`.
- **logo-motion** (Opus): a "thinking" load-in animation for the mark, in
  code; logo-in-scene options. Feeds one brief line.
- **live-hub** (Sonnet): v2 ported to the Next app at `/hub`, wired to the
  real run, art in `public/hub/`, deployed after checks. `/` stays Chain.
- **Loop research** (Sonnet subagent): `loop-research.md`, how to make a
  perfectly looping, subtle living scene.
This session keeps `hub.html`, this file and `next-gen.md`, and folds each
report into the brief.

## Fold-in from the other hub sessions (read 2026-11-20, not merged)

- **hub-greybox** (`claude/hub-greybox-acfacc`, `layout.html`/`layout.md`,
  2026-11-15): structure for phone and desktop in four states (first visit,
  mid-run, finished, all done); the clipboard is fixed-height, game order
  never changes, only the action button moves. Stale: BK Scout mark (now the
  FootballScouted wordmark), the red action (now yellow), no Pecking Order
  row. Its five open questions for Jonno (log in, labels, a button after
  all done, menu contents, rest days) still stand.
- **hub-zoom** (`claude/hub-zoom-c844a3`, `transition.html`/`transition.md`,
  2026-11-15): hub-object-to-game zoom, three reveals (Fill, Lift, Write),
  under a second, Back replays it in reverse, skip on tap, reduced-motion
  fade; lean is build B (hub stays mounted, intercepting route). Stale: old
  concept 6 art and BK Scout; Write ends on Play "stamped down" (check
  against the stamp rule). Carry over: an SVG grain with a multiply blend on a
  moving card dropped most of the frames, so `style.html`'s `.grained` is for
  still paper only; moving paper uses a small tiled image without a blend.
  Open for Jonno: which reveal, Quick or Calm, then A or B.

## Other pending work

- Mates' 5-second test on the merged direction. Phone check of `style.html`.
- At 16 px the icon is a straight downscale and gets muddy; a hand-hinted
  favicon would be a separate job.
- Before launch: Jonno claims @playfootballscouted or @footballscoutedhq on
  TikTok and Instagram (and checks X); he buys domains if he wants them (paid).

## Rules from Jonno's feedback (keep)

- Cheerful, clean and cosy. Rich contrast. Every prop belongs in the world.
- Physical objects come from generated art. CSS draws only type, boxes, hand
  marks and chrome. The CSS clipboard looked cheap.
- Never use a slanted rubber stamp (a Claude tell); a result is written in
  and ringed in biro. Watch for any tilt that echoes it.
- Never draw a lone pentagon or hexagon as a ball, and keep balls out of
  marks and generated art.
- One attention colour (yellow), used only for the button, Next and its flag.
- Red-green colourblind: never encode meaning by hue alone.
- Higgsfield: one variant or one grid per generation, approve the concept
  first. GPT Image 2.6: 0.25 low / 0.5 medium / 1.5 high, all at 1k
  (about 1024 px). `quality` is detail only; size is the separate `resolution`
  param (1k default, 2k, 4k; high at 2k 2 credits, 4k 3.25). Shipped plates
  and backgrounds: 4k. Items: 2k. The style reference is an input only, 1k is
  enough for it. Pass
  `background: "opaque"`.
- Hand-coded SVG marks read as "computer coded" when invented freehand.
  Generate the design, then pixel-fit an SVG to it (as `icon_diff.py` did).

## Gotchas

- GPT Image renders can be transparent RGBA PNGs. The image viewer shows
  transparency as a dark blur that looks like a failed render. Flatten onto
  cream before judging.
- Higgsfield upload PUT needs `-H "If-None-Match: *"`.
- `img/` is mostly gitignored. Only `img/fs-icon.svg` and `img/fs-icon/` are
  committed. Generated images exist only in the checkout that downloaded
  them; recover one with `job_display` on its job id (ids in the archive).
  The icon diff heatmap `img/round3/fs-icon-diff.png` is one of these.
- Preview: `python -m http.server 4321 --directory design-drafts/brand-concepts`
  (or the `brand-concepts` launch config). The app stops idle preview
  servers; restart when a page 404s. A server started from another worktree
  serves that worktree's files.
- Headless Chrome `--window-size` under about 500 px doesn't emulate a phone.
  Use Playwright `browser_resize` 390x800 and compare `scrollWidth` with
  `innerWidth`.
- Never `cd` into another worktree in Bash.

## Open questions for Jonno

- The multiplayer game's name (blocks how it shows in the hub).

## Resume prompt (paste after /clear)

Read `design-drafts/brand-concepts/HANDOFF.md`. Picks locked (FootballScouted,
Valley Sans + Onest, wordmark 4, colour system A on ink #1B2230); the clipboard
is done (generated plain ink sheet, touchline marks in code, two states). Next
is the style reference: an edit of job `b6b4987a-7811-4fc3-9a9d-7483645bd242`
with the clipboard job `5e82726c-cabf-43b5-860d-eb9806e37348` as a second
reference. Keep binoculars, stopwatch, mug, grain, top-left light; swap the
ball for the ink clipboard; pennant ink and cream and blank (a real badge sits
on it later), mug rim ink; lighter, less orange cream ground; no strong yellow,
no lettering. One variant, GPT Image 2.6 low, 0.25 credits: ask Jonno before
generating. Then the office plates and the seven game backgrounds (queue in
HANDOFF).
