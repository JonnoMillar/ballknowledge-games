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
- **The shirt** (`RoomShirt.tsx`, `cloth.ts`, `server.ts` `SHIRTS`): one a day, 12 so far. A picture of the real design, hung as cloth: `cloth.ts`
  is a small spring grid drawn by WebGL, which moves in a breeze and under the pointer. No WebGL or reduced motion: the picture. Add one: a line in
  `SHIRTS` and `public/journey/room/shirts/<id>.webp`, made as `design-drafts/room/README.md` says (2 credits each).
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

- `/journey?reveal=74`, `?report=74`, `?date=YYYY-MM-DD`; `/journey/day?game=season|step|spoofed|pin|mole|order&date=` for one game;
  `/journey/skins` for every state. None of the previews touch the record. Dev only: Reset today, top left of the room.
- **Checked 2026-12-24 in a real browser:** whole runs at 1440x810, 390x844 and 375x667, and at 1366x650 with reduced motion; the room also at
  1440x900, 360x740 and 375x550; the Report also at 1280x720, 1536x730, 1440x900 and 1920x1080. A whole run on the live site at 1440x810 and 390x844.
  Not checked: a real phone, Safari.

## Next

**Waiting on Jonno (art needs a yes first; nothing generated yet):**
- The bobblehead: a real mass-made one. Cast resin, thick gloss paint slightly over the edges, flat painted eyes, a visible spring at the neck, a
  mould seam, a plain round base with a printed name, soft window highlight. Simpler face, less airbrushed skin.
- The room: board in the middle, the player's own side on the left (scout's ID card: name, day number, days played, streak, best, the week's
  marks; sign-in later is the blank name line). In the scene, no menu in front of it.
- Plant and books out; livelier things in: a radio, a tactics magnet board, a mug that steams, a results ticker. He picks.
- Shirts: cult players instead of stars, and the shirt's player opens Check the rumours, factfile shut until that game is played. Only Januzaj,
  Zaha and Ayoze Pérez are in the first game's pool today, so the pool rule needs a "shirt player" exception.

**After that:**
- Your record: a page for the notepad (`record` prop on `<Room>`).
- `/games` still looks like another site: red masthead and older game names.
- Later: optional sign-in, then real "better than X% of today's players". Needs a database; Jonno approves the service first.
