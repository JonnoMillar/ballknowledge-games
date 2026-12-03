# Board journey (`/journey`): hand-over

## RESUME HERE (2026-12-03): restyle the games onto their pieces

Live on main (d7e9730): ballknowledge-games.vercel.app/journey. Branch
`claude/board-journey-a12d02` (worktree `.claude/worktrees/board-journey-a12d02`)
equals main plus nothing. Dev: launch config `recall-xi` (npm run dev, port 3000),
`/journey`; the draft server is `brand-concepts-journey` (port 4340, `journey.html`).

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
up to the pins as red string; the pick a biro cross (`.tcard::after`, faint on
hover, fades on a real move with a biro tick); the fake peels off as before;
pips, the status note (with the clock bar on top) and picks on cream notes;
the Next button ink. Known: the trail centres itself in its width, so on a
3-column career the player's print sits apart from the moves (fixing it needs
the trail's width from markup).

Jonno, 2026-12-03, on Spoofed: background too blurred (fixed: `.jy-grain`, the
cork tile at screen resolution, overlay, while a skinned game plays); more
difference between club cards and the player, not picture cards; arrows
between clubs that belong to the board. Options on the dev page
`/journey/skins` (`games/journey/skins-preview.css`): A ink ticket + marker
arrows, B crest sticker + paper tag + string arrows, C index card (year in
biro) + marker arrows, D ink ticket + string arrows. Waiting on his pick; the
chosen one moves into journey.css and the preview file goes. Then Chain.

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
- `games/journey/Clipboard.tsx`: the hero and the report reveal.
- `public/journey/`: plate, pieces, crests, clipboard, cork detail (WebP,
  about 2 MB). Sources and the generation jobs are in
  `design-drafts/brand-concepts/img/` (gitignored) and `journey.md`.

## Dev

- Dev bar (not in production): Reset today, Reveal 74, Reveal 48.
- `/journey?reveal=74` plays the report reveal at R 74 without touching the
  record.

## Not done

- Five games are still the real `/run` components on a paper sheet (Spoofed
  is restyled onto its pieces). Next step, one game at a time.
- Phone: no hover; the board view and panel work but are not designed.
- Pecking Order age bars, bobblehead bob, the site linking `/journey`.
