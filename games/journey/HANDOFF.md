# Board journey (`/journey`): hand-over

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

- The games are the real `/run` components on a paper sheet, not yet restyled
  onto their own pieces (the draft's look). Next step, one game at a time.
- Phone: no hover; the board view and panel work but are not designed.
- Pecking Order age bars, bobblehead bob, the site linking `/journey`.
