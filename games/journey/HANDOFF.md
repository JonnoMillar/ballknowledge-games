# The daily run (`/`, alias `/journey`): hand-over

**Live since 2026-12-24** at https://footballscouted.vercel.app, on `main`. Built on `claude/chalk-release` (worktree
`.claude/worktrees/chalk-release`). It replaced the cork board, whose history is in git (`0d14a3b` and before).

## The look, and its one rule

Everything is physically there: a real object, a real card, or chalk on the navy board, with the window's light over all of it. Crests are clean
cut-outs. Amber is the one main action on a screen; gold is money. No coins, medals, tan badges, glimmer, colour blocks behind photos, or cork.
Generated art carries the room, objects and light; code does text, motion and taps.

## The pieces

- **The room** (`Room.tsx`, `room-layout.ts`, `room.css`): the home page. Every position is in `room-layout.ts`, in units of 1/1536 of the laptop
  picture and 1/760 of the phone one; `fitRoom` picks one of four pictures (`desk`, `short`, `tall`, `phone`) or `mode: 'board'` (no shelf; the
  shirt and Archive go in Menu). The day is drawn in chalk; a finished game gets a tick and its mark, and the next is ringed.
  `room.leave(i | 'goal', onCover)` flies into the board, `arrive(from)` flies back.
- **The opening** (`Opening.tsx`, `opening.css`): the logo on its own on walnut, looks about, then flies to its place in the bar and the room is
  behind it. Once a visit (`fs.opened` in sessionStorage); about 4 s.
- **The binders** are the seven days before this one; one lifts when pointed at, with its date and value on a slip. The painted arrow beside them
  opens **the archive** (`Archive.tsx`): every past day as a calendar chalked on the board itself. On a phone the row opens it too.
- **The stopwatch** counts to the next day, small, and swings nearer on hover. **The goal** holds the day's value in gold block letters.
- **The left wall is the player's** (`IdCard.tsx`): a scout's ID card with the day number, streak, best and the week's values. Tap it and it comes to
  hand; the name is written on the card and kept in the browser (`scout.name.v1`). A sign-in would go there. A phone has the desk pad instead, which
  opens the same card.
- **The shelf** (`RoomShelf.tsx`): a radio that tunes when tapped, a steaming mug, and a tactics board whose magnets make a new shape each day and
  can be dragged. The bobblehead nods.
- **The shirt** (`RoomShirt.tsx`, `cloth.ts`): one a day, a cult player from 2026-12-26 (`src/lib/run/shirts.ts`), hung as cloth: a small spring
  grid drawn by WebGL. No WebGL or reduced motion: the picture. **The first time each one is up, he opens Check the rumours**, shown by his shirt,
  and his file stays shut until that game is played. To add one: a line at the end of `CULT`, the picture (`design-drafts/room-v2/README.md`), his
  career in `games/itk/lib/leads.ts`, then `npx tsx scripts/itk/build-days.ts`. The 12 run out on 2027-01-06; then they repeat, without the link.
- **The six games** (`skins.css`, `GameHead.tsx`): each game's own RunTask, restyled. Cards are white stock with one grey photo ground; the rest is
  chalk. A wrong name is struck through in red chalk. The player search is a board of its own (`SearchSheet` with `terse`).
- **The reveal** (`Reveal.tsx`, `reveal-scene.ts`, `reveal.css`): one smooth chalk curve, the figure climbs game by game.
- **The Report** (`Report.tsx`, `report/`, `report.css`): beside the curve on a laptop, under it on a phone. A laptop shows Share, the board and the
  record without scrolling (a short one drops the record); countdown, archive and Other games are in the room, and join it from 1070 px tall.
- **No blank faces:** a player is pictured only if Jonno has checked a photo; else the Report shows the club's crest, a chalk ring or the name
  (`report/bits.tsx`). Check the rumours opens on two careers with a photo from 2026-12-26 (`FACES_FROM`, `games/itk/lib/day.ts`).
- **Gettable from 2026-12-25:** Log the shot is two famous goals with hints; Find the mole uses big, recent teams. Line them up has its other categories back.
- **Club badges** are our own copies, `public/crests/<club>.webp` (`scripts/crests`, `npm run crests`), re-checked monthly by `crests.yml`. A
  near-black badge gets a thin white edge in our copy.
- **Value:** `1 + 199 x (R/100)^4.2`: 50 = £11.8m, 74 = £57.2m, 100 = £200m.

## Watch out

- `PHOTO_FROM` (`games/step/lib/day.ts`) is 2026-12-26: from then on every given player in Trace the link has a checked photo. On a `days.json` conflict take main's and run `npm run step:days`.
- Player search now ranks an exact word first ("messi" is Messi, not Messias). It is shared code, so it changes every game with a search.
- The site's fonts are in `app/fonts` (`app/fonts.ts`), not fetched by the build: Google once answered Vercel with an address `next/font` could
  not read, and the deploy failed. Do not go back to `next/font/google`. Valley Sans is still a Google stylesheet, loaded by the page.
- `node_modules` and `public/badges` in this worktree are junctions to the main checkout: unlink them before removing the worktree.

## Look at it

- `/journey?reveal=74`, `?report=74`, `?date=YYYY-MM-DD` (a day still to come opens in development only); `/journey/day?game=season|step|spoofed|pin|mole|order&date=` for one game;
  `/journey/skins` for every state. None of the previews touch the record. Dev only: Reset today, top left of the room.
- **Checked 2026-12-24 in a real browser:** whole runs at 1440x810, 390x844 and 375x667, and at 1366x650 with reduced motion; the room also at
  1440x900, 360x740 and 375x550; the Report also at 1280x720, 1536x730, 1440x900 and 1920x1080. A whole run on the live site at 1440x810 and 390x844.
  The new room (24 Dec): 1280x720, 1440x640, 1440x800, 1920x1080, 1180x820, 820x1180, 844x390 and 390x844. Not checked: a real phone, Safari.

## Next

- More cult shirts before 2027-01-07, if he likes the link (2 credits each or so).
- Your record: the ID card has the short version; a page of its own is not built.
- `/games` still looks like another site: red masthead and older game names.
- Later: optional sign-in, then real "better than X% of today's players". Needs a database; Jonno approves the service first.
