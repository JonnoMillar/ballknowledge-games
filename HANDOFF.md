# Chain — state of play

**Updated:** 2026-10-15. Read this first in a new session; it is the shortest
path back to full context. **The site-wide polish plan (what's done, what waits
on Jonno, the big decisions in order) is `docs/roadmap.md`: read it next.** The design is in
`docs/superpowers/specs/2026-09-19-sticker-album-identity-design.md`.

**Brand rebuild (Nov 2026):** the hub's new look (scout's-office lobby,
grain illustrations, CC photos) is in dev-only design drafts; read
`design-drafts/brand-concepts/HANDOFF.md`.

## Games

> **2026-12-26 (Jonno): the site is the daily run and nothing else.** `/` (and `/journey`) is the run; `/credits`
> is the only other page. Every other route in the table is off: on the live site it goes to `/` (the `OFF` list in
> `next.config.ts`), in `next dev` it still opens. The code stays. The run is built from `games/itk`, `step`, `pin`,
> `bluff`, `tunnel` and `season-line`, so those are live code; only their front pages are off. Pitch pin's pack job
> (`pin-packs.yml`) has no schedule. **To bring a game back:** take its lines out of `OFF`, give it a link.

One site; `/` is the hub (`components/Hub.tsx`): a bento of coloured tiles, each with a cut-out tabletop miniature (`public/hub/`, Higgsfield, style Jonno chose 2026-10-14, backgrounds removed so the art stands on the tile's own lit ground). There are two large tiles and four small: the suggestion (first game with a daily not done today, per `src/lib/today.ts`, top left, the page's only red button) and the `big` game (Rondo, bottom right, no button), with two small tiles in each gap (a pinwheel, three equal rows from 760px). Any game can be the suggestion, so one shifts small to large once the game before it is done. Odd Man Out has no hub line (it only sits small). Read from
`src/games.ts`: add a game there and it appears. Each game is a route. A game's own state of play is in its
`HANDOFF.md`; this file covers the site and Chain. Branch and layout rules
are in `CLAUDE.md`.

| Game | Route | Code | State |
|---|---|---|---|
| Chain | `/chain` (hub), `/play/NNN`, `/chain/archive` | `src/lib/chain`, `components/` (`Home.tsx` is the hub, `PuzzleArchive.tsx`) | Live. `/chain` hosts two dailies: Steps (`/step`, top, dark card) and the puzzle (the old Chain daily, cream album page), each with an archive. One red button, on whichever is next. This file. |
| Deep Cuts | `/deep`, `/collection` | `src/lib/chain`, `components/` | Archived 2026-10-14 (off every nav; routes still work). `/collection` stays: Steps fills it. |
| Rondo | `/rondo` (front page), `/rondo/play` | `games/rondo` | Front page on the kit 2026-10-14. This file, `games/rondo/DESIGN.md`. |
| Slugger | `/slugger` | `src/lib/slugger`, `components/slugger` | Off the hub 2026-10-13 (Jonno: not good enough). Route still works. |
| Recall XI | `/recall-xi` | root | Parked. |
| Pitch pin | `/pin` | `games/pin` | Merged to `main` 2026-10-12; front page on the kit 2026-10-15. `games/pin/HANDOFF.md`. |
| Spoofed | `/spoofed` | `games/itk` (internal id `itk`) | Live (daily from 2026-10-14). `games/itk/HANDOFF.md`. |
| Step | `/step` | `games/step` | Live inside Chain's hub (shown as "Steps"); back goes to `/chain`; marks itself done in `src/lib/today`. `games/step/HANDOFF.md`. |
| Odd Man Out | `/odd-man-out` (front page), `/odd-man-out/play` | `games/bluff` (internal id `bluff`) | Merged to `main` 2026-10-16; headline "Can you find the mole?". Mole miniature on the hub (2026-10-16; direction approved, not final art). `games/bluff/HANDOFF.md`. |
| Season line (working name) | `/season-line` (front page), `/season-line/play` | `games/season-line` | Merged to `main` 2026-10-16; on the hub with a cord-and-shield miniature (2026-10-16) and a credits line. Still needs `EPOCH` reset at launch, a name, and a decision on the Premier League lion. `games/season-line/HANDOFF.md`. |
| Today's assignment (the daily run) | `/run` (`?date=` for a past day) | `src/lib/run`, `components/run`, each game's `run/` | Merged to `main` 2026-11-13 with all six tasks and a bare hub tile (first on the board). UI is due the scout's-office redesign. `docs/daily-run.md` (sections 11 to 15). |
| The daily run, as played | `/` (alias `/journey`; `?date=` for a past day) | `games/journey`, pieces in `public/journey` | The home page. The scout's room leads into six games, the reveal and the Report on one navy chalk board, live 2026-12-24 (it replaced the cork board). `games/journey/HANDOFF.md`. |

## The site hub and Chain's hub (2026-10-14)

> **Update 2026-11-24:** `/` is now the scout's-office hub (`games/hub/HANDOFF.md`). The bento of
> tiles described below lives at `/games`.

Shipped to `main` at a04b817 (typecheck clean, `npm test` 1,728 passed, prod
build clean, checked in the browser at 375 and 1200 wide). Waiting on Jonno's
verdict on both hubs.

**Decisions, and why**
- **One red button per screen.** Red is the brand and the "do this" colour,
  so a screen never has two. `/`: the big tile's Play. `/chain`: Steps' Play,
  then the puzzle's once Steps is done (its button and Share stay outlined
  until then), none once both are done.
- **Icons are cut-out tabletop miniatures on lit, coloured tiles** (Jonno
  picked style C of three on 2026-10-13). Flat icons on a flat page looked
  cheap next to realistic art; cutting the art out and lighting the tiles
  gives the page and the art one light source.
- **Bento, not a list:** the suggestion is the big tile; Rondo always runs wide
  with a Multiplayer tag (Jonno asked for that tag and for more variety).
- **Done state:** a game calls `markDone(id, day.date)` from `src/lib/today.ts`
  (keyed by the day's own date, so an archive day never counts as today);
  the puzzle is read from Chain's own progress. Shared code must not import a
  game, so `/chain` fetches `/api/step/day` for the preview instead of
  importing Step.
- **Deep Cuts archived**, not deleted: off every nav, routes work, the
  collection stays because Steps fills it.

**Jonno's review, 2026-10-14: "doesn't feel like one world".** He liked
Spoofed's front page (today across the top, cards beneath, the big archive
card) and the hub's lit tiles. Applied to Chain and Spoofed:
- **Front-page kit** in `app/globals.css` ("GAME FRONT PAGES"): `.lobby`
  grid; `.lobby-hero`, today's daily on the game's hub ground (`--ground`,
  read from `src/games.ts`) with the hub miniature out of the top corner;
  `.lobby-card` paper cards with the hub's corners and ledge; `.lobby-tag`
  pills instead of rotated tabs; `.lobby-play`, the one red button;
  the big archive card (now `components/LobbyLink.tsx`); `.daytiles`, an
  archive page's grid. Chain (`Home.tsx`), Spoofed (`Lobby.tsx`) and all
  three archive pages (Chain's puzzle archive went from rows to tiles; it
  shows the givens' colours, names in the tooltip) use it.
- Spoofed's masthead mark is gone (Jonno disliked it), on all its pages.
- Second pass (same day): Steps asks "How niche can you go?"; the puzzle card
  says "Puzzle mode" with no givens line; Collection is a wide card on
  Chain's hub (`components/LobbyLink.tsx`, the big card, now with an
  `icon` of `archive` or `cards`), and no longer a masthead button
  (`MastNav` is only the grades key now).
- **Rondo's front page** (2026-10-14, `games/rondo/components/Lobby.tsx`):
  hero on the orange ground with the rondo miniature; "Fancy a rondo?" on
  the left, who's playing + clock + Kick off (the red button) on the right.
  Cards: "Match in progress" (names, bibs, ball; only when the phone has an
  unfinished match) and "How it goes". The match moved to `/rondo/play`, so
  a refresh mid-match stays in it; with no saved match it goes back to
  `/rondo`. Kick off over a saved match asks first. Waiting on Jonno.
- **No teleports** (Jonno, 2026-10-14): a click that changes the screen
  moves it from before to after. Native view transitions, CSS "MOTION" at
  the end of `app/globals.css`, no library. Page to page: a hub tile and its
  game's hero share `view-transition-name: game-<id>` (and `game-<id>-mini`
  for the miniature), so the tile grows into the hero and back. In a page:
  `smooth(update)` from `src/lib/motion.ts` wraps a state change; elements
  marked `.vt` glide, arrive and leave. Rondo's setup rows use it. The hub
  board is now server-rendered (as if nothing is done), so a page coming
  back has its tile to shrink into. A page that arrives by a morph gets
  `.vt-arrived` on `<html>` (inline script in `app/layout.tsx`) to switch
  off its own entrance animation. Not yet swept: content that loads after
  arrival (Spoofed's next player, Chain's puzzle card) still pops in, and
  in-game screens don't use `smooth` yet. Firefox gets the plain cut.
  Retuned twice on 2026-10-15 (Jonno: "rushed", "a flashbang", then "still
  quick", "menus are big slow decisions"; equal.design's "5 rules for
  motion"). Hub to a game's front page and back now runs in three stages,
  one at a time: clear the table (300ms: every word and every other tile
  fades, ease-in), grow the bare card (800ms ease-in-out: the coloured
  grounds are their own layers, `.hub__ground` / `.lobby-hero__ground`,
  so the card moves without its text), then fill in (from 1100ms: tag,
  headline word by word via `components/Words.tsx`, the rest, then the
  cards beneath; on the hub, the other tiles rise in). The browser
  transition ends when the card lands; stage 3 runs on the page under
  `.vt-arrived`, because anything under a transition layer can't show
  through. `morph()` in `app/layout.tsx` marks only hub <-> front-page
  moves (type `morph`); every other page change is a quick cross-fade.
  `smooth()` waits for the fill-in to finish, so late content (saved
  names, a match in progress) arrives last. In-page moves stay at 320ms.
- **Jonno's verdict, 2026-10-15:** coming back to the hub "does a flash
  and the cards do another shuffle". Cause: the hub was server-rendered as
  if nothing was done, then re-laid itself with `smooth()` once it read
  the real day (a second view transition, root cross-fade). Fix: the hub's
  state (today's done dailies, Chain's streak) is mirrored into a `hub`
  cookie (`syncHub()` in `src/lib/today.ts`, called by `markDone`, Chain's
  seal in `PlayClient`, and the hub on mount); `app/page.tsx` reads it
  (`readHubCookie`, valid only on the browser's own date via its time
  zone) and renders the true board. Only a stale or missing cookie still
  rearranges on load. Verified: back from Rondo with dailies done, no
  second transition, the board right from frame 0.
- Red buttons (`.lobby-play`): pointer cursor (Kick off is a `<button>`)
  and a 2px lift on hover, hover-capable devices only. The hub's Play gets
  no lift of its own: its whole tile already lifts.
- **Second verdict, same day:** the flash he meant was the other tiles'
  slide-up (`rise-in`, 14px) when coming back to the hub: they are already
  in place, so on a return they now only fade (`--rise: 0px`; the keyframe
  reads `--rise`, default 14px). A refresh keeps its slide.
- **Third verdict:** ~0.5 s after landing on the hub the tiles blinked out
  and back. Cause: removing `.vt-arrived` after stage 3 switched the hub's
  page-load entrance (`hub-in` on cells, `hub-stamp` on the tick) back on,
  so it replayed. Fix: `morph()` also sets `.vt-landed`, never removed;
  the page-load entrances are off under it. Verified for all four games,
  in and back: nothing animates after the class comes off. Rule for new
  pages: a page-load entrance on anything a morph lands on must be off
  under `.vt-landed`, not `.vt-arrived`.
- Rondo's "How it goes" is a live demo (`How` in `games/rondo/components/
  Lobby.tsx`, `rd-*` keyframes in `rondo.css`, 10 s CSS loop): real
  stickers, Rooney to Ronaldo through the United crest, Ronaldo to Benzema
  through Madrid, both crests crossed out, Benzema stuck, a bib lands.
  Beside it the three rules in plain English (Jonno: no "pass"/"bib"
  roleplay in the words, let the pictures carry it), each lit while the
  demo shows it. Data from `demoBall()` in `games/rondo/server.ts`.
  The "Match in progress" card is gone (it broke the layout and Jonno
  doubted it); a saved match gets a quiet "back to it" link under Kick off.
- **Pitch pin's front page on the kit** (2026-10-15,
  `games/pin/components/Library.tsx`): blue hero with the pin miniature,
  "Where was it struck from?" in `<Words>`, the pack to play on the right
  (Start here / Carry on with ticks and points / Up next / Every pack
  played) and the one red button; cards: Your record and How it works side
  by side (How it works, with the demo, goes first and wide on a first
  visit), one wide card per shelf, the credit. The masthead's "How it
  works" link is gone (the card is on the page). Hub -> /pin and back run
  the three stages (checked with `.scratch/strip.js`).
- **Next:** the no-teleport sweep (every click-driven change on every game
  screen through `smooth()`/`.vt`, by the rules at the top of MOTION).

**One button system and one demo card (2026-10-19, branch
`claude/ui-consistency-5e307e`).** Jonno: "ensure there aren't unique
buttons", "the demo sections need to be all in the same vibe".
- **Buttons** ("BUTTONS" in `app/globals.css`): `.lobby-play` (the one red
  button), `.lobby-quiet` (every other button, Odd Man Out's white end-screen
  look), `.lobby-small` (one size step for either, for in-game spots), and
  one grey disabled state. Colours and font are `--btn-*` tokens, so the
  coming brand kit restyles every button in one place. Gone: `.seal`,
  `.seal--link`, `.kick` (Rondo's orange), `.sl-quiet`, `.chub__quiet`,
  `.pin__throw`, `.hint-btn`, `.finder__remove`, and the underlined text
  links used as buttons (Another chain, Look at the board, See your cards,
  Watch it, All packs, Change, I've got nothing, Abandon, back to it,
  Archive, Your collection). The hub's Play is a drawn `.lobby-play`.
  Rondo's "Abandon match" is "Leave match" (lessons 1.3). Controls (chips,
  segmented clock, switches) and tappable cards keep their own looks;
  masthead pills (`.masthead__back`, `.masthead__button`) stay their own
  family. Collection's empty state pointed at archived Deep Cuts; it now
  says Steps and links `/step`.
- **How to play** (`components/HowItWorks.tsx`, "HOW TO PLAY" CSS): Rondo's
  pattern for every game: a live demo with real stickers and crests beside
  three numbered rules, the one shown lit (ink edge and lightness, not hue).
  It loops, and tapping a rule takes over: it plays that rule once and holds
  (Odd Man Out's control), which settles lessons "Open 1". Reduced motion
  never loops. Each game passes `rules` (text and frame lengths) and a
  `demo(frame)`; demo CSS keys off `data-step`, each frame resting on its
  last moment. Moved onto it: Rondo, Odd Man Out (`HowDemo.tsx`, 3 rules),
  Season line (`How.tsx`), Pitch pin (`Demo.tsx`, scale under the rules,
  now on every visit), Spoofed (was "Example" with no rules), and `/chain`,
  which gets two half cards (`components/ChainHow.tsx`: Steps with Ronaldo
  and Heinze graded live by `demoSteps()` in `games/step/server.ts`; the
  puzzle with Rooney, a Portuguese, Benzema from `demoChain()` in
  `src/server/board.ts`) in place of the "How the puzzle works" details.
- Card names (`.lobby-tag`) are an eyebrow (rule and small caps) site-wide,
  not pills, per Jonno's no-pill rule. The hub tiles' tags (`.hub__tag`)
  are still pills: not touched.
- Checked: typecheck, `npm test` 1,777, prod build; Playwright at 375 and
  1200 on every front page (each demo frame), Steps, Spoofed, Pitch pin,
  Season line, Rondo, Odd Man Out and Chain's end screens, no horizontal
  scroll, no console errors.

**Open:** "Steps" (hub, Jonno's word) vs "Step" (the game's own masthead):
ask before renaming. Spoofed's icon came out with a centre circle instead of
the pundit's ink loop; redo only if Jonno minds.

**Gotchas**
- The built-in browser pane's screenshots catch CSS entry animations
  mid-frame or time out; use the Playwright MCP (`browser_wait_for`, then
  `browser_take_screenshot`) for proof shots. Computed styles say the truth.
- An import inserted above `'use client'` breaks the build: put it after.
- Higgsfield: `remove_background` allows 4 concurrent jobs on the pro plan; a
  generation's job id works as `media_id`. Icons stay consistent only when the
  Chain sample (`docs/hub-icon-reference.png`, the full tile before cut-out) is passed as the
  reference. About 0.5–1 credit an image.
- To see a view transition mid-frame: wait for `document.activeViewTransition`,
  `await .ready`, then pause every `::view-transition` animation from
  `document.getAnimations()` at a `currentTime` and screenshot. CDP
  playback-rate tricks don't hold across navigations. Freezing a page
  morph mid-way can trip a harmless hydration warning (an empty `style` on
  Rondo's inputs); it does not happen in normal play.
- Icons are cropped from the cut-outs with one fixed box (150,150,854,854 of
  1024) so every disc is the same size on screen; keep that box for new ones.

**Resume prompt:** "Read HANDOFF.md, section 'The site hub and Chain's hub'
(especially 'No teleports' and the Gotchas). First ask me for my verdict
on Pitch pin's new front page, Rondo's live How it goes demo and the hub
tiles fading back without the slide. Then do the no-teleport sweep."

## What this is

A daily football recall puzzle, drawn as a sticker album. Famous players are
on the page; the gaps between them are grey silhouettes; a link between two
stickers is a club both played for. You name the missing players, seal the
page once, and the chain holds or it doesn't. **One question, one answer.**
The daily has no score. There used to be one (how obscure your answers were,
on a 0–100 scale, later as Banker / Good shout / Deep cut tiers) and it made
a correct chain feel like a loss. Obscurity lives on only in **Deep Cuts**
(below), a separate mode where digging is the point and the reward is a card,
not a number.

Two kinds of board, same rules:

- **The daily** — a ring of three or four givens with a clue on every empty
  plate ("a German", "an Argentine"), built so each plate has exactly one
  answer a fan can reach. Day 1 is 2026-09-19. Days 1-34 are pinned as
  served (`PINNED` in `src/lib/daily.ts`); each later day is drawn from the
  boards live that day, unserved ones first, so everyone gets the same one
  and adding or retiring a board only moves days from that date on. A new
  board needs `"from"` (the generators set it two days out); retire one
  with `"until"` and leave the file, so its served days keep it. Before
  2026-10-20 the schedule was a shuffle of the whole set, so any change
  rewrote every past day. Repeats start on day 91 (17 Dec 2026) since 33 boards (131-170 less seven rejected, from 2026-10-22) were added, unless more
  boards land first; they are a stable second cycle, never a reshuffle.
  The streak counts consecutive dailies held.
- **The ladder** — 006 easy, 007 medium, 008 hard, and 009 the ring (hard,
  four clued plates with several answers each). No single right answer:
  anyone who fits will do. Harder means fewer people who do.

A clue is a **restriction, not a hint**: a plate that asks for a German is
not held by a Frenchman who links both sides. The hint is separate and
optional — "Show clubs" under a GIVEN fetches the badges of the clubs that
given played for (`/api/hint`; the reference solution is never read), and
the plates either side of it are marked yellow in the share line and the
album (`PlateMark`: held / hinted / missed). The streak does not care; the
share line does. An earlier version showed the answer's clubs, which gave
the answer away.

**Recall XI** (`/recall-xi`), the original 4-3-3 board, is parked: still in
the repo on its own dark theme, not developed.

## Run it

```bash
npm run dev          # localhost:3000
npm test             # 1,363 tests, 35 files
npm run typecheck
```

`/` is the hub. `/chain` is the album's front page. `/play/NNN` is a board;
`/?c=NNN` still redirects to it (old links). A board id is a file path and is validated against `/^\d{3}$/`.

## Where things are

| Path | What |
|---|---|
| `app/chain/page.tsx`, `components/Home.tsx` | The front door: today's board drawn as a preview, the streak, how it works, the ladder, past dailies. |
| `app/play/[id]/page.tsx`, `components/PlayClient.tsx` | A board, with a memory: works out from the player's clock whether this is the daily, writes the play on seal. |
| `components/Chain.tsx` | The board itself. Fetches the album, runs the reducer, seals via `/api/seal`, drives the reveal. |
| `components/ChainBoard.tsx` | Draws the live and the sealed board — one component, so they cannot drift. `RINGS` places the slots of a closed board. |
| `components/Sticker.tsx` | `Sticker` (draggable) wraps `StickerFace` (pure): the photo on its two-half ground, the plate, the number. `EmptySticker` is the silhouette. |
| `components/BoardPreview.tsx` | A board as a picture, for the home page; carries the result on its links once played. |
| `components/Reveal.tsx` | The reveal clock, the verdict, the plate tags, the wall ("the ones we had in mind"), the share button. |
| `components/SearchSheet.tsx` | The search: a bottom sheet on a phone, a panel on a desk. |
| `app/api/names/route.ts` | The searchable album: names, aliases and picture keys for the whole pool, ~880 KB, cached a day. |
| `app/api/seal/route.ts` | Judges a fill server-side and returns the result plus the handful of full records the reveal draws. |
| `app/api/hint/route.ts` | The clubs one given played for, as badges. |
| `src/server/board.ts` | Reads the pool once and keeps it; `loadBoard` strips the reference solution; `listBoards` builds the home page's summaries. Warmed by `instrumentation.ts`. |
| `src/lib/chain/` | The rules. `score.ts` (links, fields, neighbours on a line or a ring), `result.ts` (everything true at the seal), `client.ts` (what crosses the wire), `share.ts` (plate marks and the share line). |
| `src/lib/daily.ts`, `src/lib/progress.ts` | Day numbers from the epoch, the fixed shuffle, plays and the streak in `localStorage` (`chain.progress.v1`). |
| `src/lib/club-colours.ts` | Hand-checked club colours, and the club a given wears (`signatureClub`: most league appearances, with a few overrides). |
| `src/lib/short-name.ts` | Nameplates. A stopgap for missing aliases. |
| `src/lib/chain/demonyms.ts` | Nation QID → "a German", for the generator. |
| `scripts/build-completion.ts` | The daily generator. `npm run build:completion -- --count 60 --write`. |
| `content/chains/` | 006–009 the ladder (they carry a `difficulty`); 010–170 the boards the daily draws from (they do not). |
| `data/pool.json` | 11,741 players. Committed snapshot. |
| `data/portraits.json` | Resolved portraits for everyone a shipped board can show. |
| `app/globals.css` | The whole album stylesheet. Light tokens at `:root`; the XI board's dark tokens scoped under `.xi`. |

## Rules that must not be broken

1. **The pool is searched, never listed.** No suggestions, no recent searches,
   no default results. `search()` returns `[]` for an empty query,
   permanently. `npx tsx scripts/leak-check.ts <file.html>` scans a static
   page for pool names that are not already on the board.
2. **The board reveals nothing until the seal.** No link verdicts, no fields,
   no answers. A board that lights up as you go has no bet on it. A placed
   sticker wears the **neutral grey ground** until the seal; the two halves
   develop to club colours (or red) as each link is judged. Givens wear
   their signature club from the start, which leaks nothing.
3. **The reference solution never reaches the browser.** On a chain a blank
   has exactly two neighbours, so one leaked id is the whole puzzle.
   `loadBoard` strips it; the seal route judges on the server.
4. **Sealing a wrong chain must be possible.** Every slot filled is the whole
   requirement; whether the links hold is what you find out.
5. **No dark mode as the default.** The page is cream, the stickers white,
   the one loud thing is the red band.
6. **Never invent a Wikidata QID.** Every identifier here was resolved
   against the live endpoint.
7. **Never make a terminal-style design.**

## The board

A chain is `content/chains/NNN.json`: `slots` (ids and nulls), `mode`
(`clubs`: a link is a shared club), optional `prescribedLinks` (the link
must be *that* club — harder than the rule, not a hint), optional `closed`
(the last slot links back to the first, drawn round a grid), optional
`clues` keyed by slot, `difficulty` on the ladder, and a `referenceSolution`.

**Clues.** A clue is part of the rule: `clueMet()` filters the field and a
plate is not held unless the pick answers it. Nationality only, and only
the nations in `DEMONYM` — a niche nationality collapses the shelf to one
name. `tests/content/chains.test.ts` holds every daily board (no
`difficulty`) to the promise the daily makes: each plate's reference answer tops its clued field
by fact-fame at 50 or above, and the runner-up is under 35; a plate with no
clue is allowed only where at most five answers are in reach.

**The ladder.** Graded by ENTRY: over every legal pair, the fame of the less
famous of the two — is there an obvious way in? The test fails if a harder
board is more findable than an easier one. 006 Messi–Courtois via Everton
(entry 90, 270 pairs; 254 before the 2026-10-19 pool fix), 007 Iniesta–Lloris via Beşiktaş (65), 008
Griezmann–Pogba via Schalke (60: Rakitić and Höwedes, or Embolo). 008 was
Werder Bremen (entry 45) and nobody got it; the pair count is not the
difficulty, the famous pair is.

**The reveal**, on the board, in place: links judged one after another at
800 ms — slow enough to watch — each pick's ground developing from that
link's corner behind an ink seam, a shake where a link broke; then the
verdict; then the tags under
the plates and the wall with one sticker per plate — the most findable
member of its field, "You found it" or "Yours held too". Reduced motion
lands on the finished board at once. See `useReveal` in `Reveal.tsx`.

**The generator** (`scripts/build-completion.ts`): famous givens (sitelink
fame ≥ 70, at least two known leagues, not a manager), pairs that admit a
plate, rings of three and four that close, no given or answer used more
than three times across the set, and every board re-checked with the test's
own rule before it is kept. Seeded, so a rerun writes the same boards.

## Deep Cuts (`/deep`, `/collection`)

Added 2026-09-27. Thirty boards, ids 101–130, the shape of chain 006
(G ? =named club= ? G) with `deep: true`: never a daily, never on the ladder.
Built by `npx tsx scripts/build-deep-cuts.ts --write`: famous ends (fame 70+),
a big club in a followed league, 25+ answers a side with 12+ checkable ones,
and ENTRY 60+ so there is always a famous way in.

Every pick that holds is graded at the seal (`src/lib/chain/grade.ts`), on
the fact-fame ruler within the plate's own field: the share of the other
answers better known than the pick. Common < 10% (bronze), Uncommon < 25%
(silver), Rare < 45% (gold), Niche < 70% (sapphire), Gem (diamond). **Grail**
(onyx and gold) is the plate's deepest checkable answer (`best` in
`result.ts`, fame 30+) or anything deeper, on a field of 8+. The page takes
its weakest plate's grade. The player is never shown "Nth of M"; that was
the thing that made the old score feel like a loss.

Cards go to `localStorage` (`chain.collection.v1`, `src/lib/collection.ts`),
one per player at their best grade. **Only the first seal of a board
collects**: a replay comes after the wall has shown the Grail. The grades
key (`components/GradesKey.tsx`) is in every masthead via `MastNav`.

The sapphire, diamond and onyx textures in `public/grades/` were generated
with Higgsfield (credited on `/credits`); bronze, silver and gold are CSS.
The design went through three rounds of mockups. Rejected along the way:
outer glows, sparkles, a shine that crosses the player's photo, a shine
that never rests, and drawn facet patterns (they looked cheap next to the
photographic textures).

A Deep Cuts pick's photo is whatever `data/images.json` has for that player,
not an in-era portrait: `fetch:portraits` resolves only the players a shipped
board names (givens and reference answers), and has not been rerun for
101–130. Many cards will show a later photo, or the silhouette.

## Rondo (`/rondo`)

The second game, added 2026-09-20: a passing duel for the pub, one phone as
the referee. Someone is on the ball; pass to anyone who shared a club with
them; every club a pass goes through is burnt for the rest of that ball;
lose it (no open link, a repeat, a pass nobody could take on, the clock,
or "I've got nothing") and you take a bib; three bibs and you are out.
Everything of its own lives in `games/rondo/`; only the Next.js route files
sit under `app/`. Two to four players, pass the phone. Design and rules:
`games/rondo/DESIGN.md`.

| Path | What |
|---|---|
| `games/rondo/lib/rules.ts` | `judgePass`: the rule, pure. The dead-end check is the bust. |
| `games/rondo/lib/match.ts` | The match reducer: bibs, turn order, the loser kicks off. |
| `games/rondo/server.ts` | Club index over the pool, the deal (193 starters: fame ≥ 60 and known to a 16-26 audience, `audienceKnows`), the judged pass. |
| `app/rondo/page.tsx`, `app/rondo/play/page.tsx`, `app/api/rondo/{deal,pass}/route.ts` | The routes: thin, they import from `games/rondo/`. |
| `games/rondo/components/` | `Lobby.tsx` (the front page, holds Setup), Scoreboard, BallView, PassBox, LossCard, and `Rondo.tsx` holding the match. |
| `games/rondo/lib/store.ts` | The phone's memory, shared by both pages: `rondo.match.v1`, `rondo.names.v1`. |
| `games/rondo/rondo.css` | Its stylesheet. The bib orange is its one loud colour. |

The same rules as Chain apply: the pool is searched, never listed; the
carrier's open clubs are never shown while the ball is live (only on the
loss card). Portraits exist only for players on shipped Chain boards, so
most Rondo stickers are the silhouette on the club ground.

## Slugger (`/slugger`)

The third game, added 2026-09-20: football played as baseball, for the pub,
one phone as the umpire. The pitcher throws a club; the batter names
someone who played for it — one swing, a hit or an out. **A hit is worth
what the pitch was worth**: fastball single, curveball double, slider
triple, knuckleball home run. Runners move up; anyone on second or third
comes home on any hit. Three batters a half, three innings, the home side
skips its last half if ahead, walk-offs, extras. A name already hit is a
foul (swing again). Knuckleballs are three a side per game. Design, the
pitcher's decision, and what the first draft got wrong:
`docs/superpowers/specs/2026-09-20-slugger-design.md`.

The first draft graded hits by obscurity, gave batters three strikes and
halves three outs; it was invisible to the batter, the big club was never
worth throwing, and it ran twenty minutes. The current shape is the answer
to those three complaints; the tiers and the knuckleball budget are the
numbers to move first after a real game.

| Path | What |
|---|---|
| `src/lib/slugger/grade.ts` | Kind → bases; `stintFame`, the ruler the deck is tiered with. |
| `src/lib/slugger/deck.ts` | Four piles, by hand (~200 clubs a British pub rates); held to the pool by `tests/slugger/deck.test.ts`. |
| `src/lib/slugger/match.ts` | The match reducer: lineups, three-up halves, bases, runs, innings, the knuckleball budget, the end. Pure, tested. |
| `src/server/slugger.ts` | Club index over the pool, the deal, the judged swing (hit or miss; no grading). |
| `app/api/slugger/{pitch,swing}/route.ts` | The two routes. |
| `components/slugger/` | Setup, LineScore, Diamond, Hand, AtBat, CallCard (auto-advances), FullTime, and `Slugger.tsx` holding the match (`localStorage` key `slugger.match.v2`). |
| `app/slugger/slugger.css` | Its stylesheet. Outfield green, infield dirt, stitch red. |

**Dev gotcha, 2026-09-20:** two `next dev` servers in this folder share
`.next/` and clobber each other's route manifests — the symptom is
intermittent HTML 404s from `/api/slugger/*`. One dev server at a time.

## Client and server

The page ships the puzzle and the givens (~20 KB). The album index comes
from `/api/names` once the board is up — tuples, pictures as short keys —
and the seal goes to `/api/seal`, which validates the fill (length, givens
unmoved, known ids, no duplicates), runs `chainResult`, and returns the
result, the links, and full records for the fill and the one name per plate
the board had in mind. Nothing else about the pool reaches the browser.

`src/server/board.ts` reads the 5 MB pool once and keeps the promise. A
server component that awaits the read directly ships it: React's dev stream
records awaited values as debug info and one board's HTML came to 7 MB.
`instrumentation.ts` warms the read and must keep its `if
(process.env.NEXT_RUNTIME === 'nodejs')` form, or the edge build pulls in
`node:fs`.

## Portraits

```bash
npm run fetch:portraits          # everyone a shipped board can show
npm run fetch:portraits -- --all # the whole pool; slow, 30 req/min
```

31% of the Commons photos in `data/images.json` were taken **after** the
player retired. Two sources, in order: TheSportsDB `strCutout` (square,
transparent, in-kit; free key `123` at 30 req/min; no watermark — checked),
then a Commons photo dated inside the career. A resolved "none" empties the
card rather than falling back to a pundit in a suit.

**Cutouts are development-only.** They carry no `strCreativeCommons` flag,
and TheSportsDB's terms (checked 2026-09-25) say such artwork "must not be
used ... publicly, including ... websites ... screenshots". `portraitUrls`
shows them only under `next dev`; a production build shows each cutout's
`alt`, an in-era Commons photo (304 of 318 have one, the rest show the
silhouette). `npm run fetch:portraits -- --alts [--recheck]` fills `alt`; `--recheck` redoes every Commons pick.
Never take a README or social screenshot from `next dev`.

**Credits.** Every page's footer links `/credits`: data sources, crests, and
each public Commons photo with author and licence, from `data/credits.json`
(`npm run fetch:credits`; rerun after any portrait change). Crests from
English Wikipedia are non-free files and trademarks; they are shown as-is
for identification, which is a risk the project has accepted, not cleared.

`fit` travels with the URL: a cutout is shown whole (`contain`) on the
ground, a press photo is cropped (`cover`) and gets the ground as a 7 px
frame, so the reveal changes both kinds of card.

Premium ($9/mo) was declined. It would not help: a paid key does not clear
third-party artwork either.

## Data pipeline

Criteria-driven, not club-crawled: the pool is defined by fame floor + era +
occupation.

```bash
npm run fetch:pool      # ids (dated spells, then undated), careers for any id no batch covers
npx tsx scripts/fetch-gender.ts; npx tsx scripts/fetch-sport-nation.ts
npm run fetch:apps; npx tsx scripts/fetch-elsewhere.ts; npx tsx scripts/fetch-images.ts
npm run build:pool      # -> data/pool.json, + data/raw/_undated.json
npm run review:names    # vandalism check, by heuristic
npm run review:labels   # vandalism check, against live Wikipedia titles (~12 min)
npm run fetch:badges    # crests -> public/badges (gitignored, ~95 MB)
npm run fetch:careers   # en-wiki infobox careers + positions -> data/careers.json
npm run build:pool      # again, if _undated.json was not empty: places them by infobox era
npm run merge:careers   # dry run: what the merge adds, which dailies break
npm run merge:careers -- --write   # union into pool.json + clubs.json
```

**Careers come from two sources.** Wikidata's P54 stops mid-career for a
third of the pool (Gabbiadini "at Napoli since 2015", no Southampton;
Tarkowski with no Everton). Since 2026-09-20 the English Wikipedia
infobox (`clubs1 = [[Southampton F.C.]]`, `years1`, `caps1`) is merged in
as a union: 7,057 players gained 14,795 clubs, 4,631 stale open-ended
spells were closed. Nothing Wikidata had is removed. Rebuilding the pool
means running both again — `build:pool` then `merge:careers --write` — or
the stints come back missing. Five daily boards the corrected pool broke
(a missing club made a second answer reachable) are in
`content/chains/retired/`, which nothing reads; that was day 2, before the
schedule was pinned. Retire with `until` now (see the daily, above).

Three traps that produce silently wrong data, all guarded by
`tests/pipeline/traps.test.ts`: the `mul` label migration (an `en`-only
label service drops Beckham, Mbappé, Ramos); `wdt:` truthy truncation
(always traverse `p:`/`ps:`); national teams in `P54` (exclude `Q6979593`).
Never exclude occupation `actor` — it removes Beckham. Crests come from
English Wikipedia's non-free local files, not Wikidata's `P154`.

Vandalised labels are corrected in `src/pipeline/overrides.ts` **and** in
the committed `data/pool.json` (the pool is not rebuilt for a label).
Aubameyang was "Pierre Cardin picha grande" for a week. `review:names` only
sees names that look wrong; `npm run review:labels` compares every name with
the live enwiki title and `mul` label and finds the plausible ones. Its first
run (2026-09-25) found sixteen, among them Marc Bartra labelled "Ronaldo"
and "Αrda Güler" with a Greek alpha. Run both after any pool rebuild.

## Known data problems

- **Famous players went missing from the pool (found 2026-09-25, fixed
  2026-10-19).** The pool went from 11,741 to 12,939 players, none lost:
  Ronaldinho, Cantona, Mkhitaryan, Pedri, Oblak, Bentancur, Zinchenko,
  Iwobi, Adama Traoré, Nicolas Jackson, Tyrique George, Álex Baena, Filip
  Kostić, Altay Bayındır, Nico O'Reilly, Lucas Bergvall, Bart Verbruggen.
  Four causes, each fixed where it lived:
  1. *Singers.* The music-occupation exclusion (for Julio Iglesias) also
     dropped Ronaldinho, Cantona, Dante, Balbo, Polster, Bilić. It now
     excludes only people with no recorded appearance for a football club
     (`FAMOUS_ELSEWHERE` in `queries.ts`), and widens to other sports, which
     the old position filter had been hiding by accident: Remco Evenepoel,
     Patrik Eliáš, Chad Johnson, Juri Knorr. The pool route applies it as a
     side file (`scripts/fetch-elsewhere.ts`) so the rule never forces a
     re-pull of every career.
  2. *Iwobi* was the same filter: his item carried "musician" from
     2025-11-19 until 2026-09-10, and the pool was fetched on 09-04.
  3. *Positions.* 102 players were dropped for having no position class.
     Nine unambiguous items are now mapped; ambiguous ones ("stopper" is a
     volante in Brazil, Pedri's "centerhalf"), other sports' positions and
     no P413 at all fall through to the enwiki infobox `position`, which
     `fetch:careers` now reads and `merge:careers` fills in where Wikidata
     gave nothing (175 players). A player with no class at all is kept,
     not dropped: one is left (Shinji Sarusawa).
  4. *No dated club.* Tyrique George (25 sitelinks, well above the floor)
     has no P54 on Wikidata, so phase 1 never saw him. Phase 1b
     (`undatedPlayersQuery`) finds the 1,431 such footballers; their era
     comes from the infobox. No recency allowance was needed for him.
     Players just under the floor do exist (Odobert, Miley at 19); they
     arrive as their sitelinks pass 20 on a later fetch.
  Fetching is now incremental: `fetch:pool` fetches any id no batch covers,
  and the side-file fetchers (`pending-ids.ts`) only new ids. That is
  deliberate: re-pulling five old batches brought in a Wikidata edit of
  2026-10-10 that files van der Sar at FC Barcelona and broke daily 038.
  Delete a cache file to refresh it on purpose. Two vandalised labels
  found on the way are in `overrides.ts` (Andrei Prepeliță, Ayumu Seko).
  The new answers broke four dailies (010, 015, 035, 055: a real
  footballer became a second answer). They are retired with `until` and
  listed in `tests/content/chains.test.ts`; 010, 015 and 035 keep the days
  they were served. Slugger's deck re-banded five clubs that crossed a
  `k` line, Steps' schedule was regenerated from 24 Oct, and 006's sealed
  pair count is now 270.
- **Zero of 12,939 players have an alias.** A player known by a name that is
  not part of his label cannot be found by it. `short-name.ts` is the
  stopgap for nameplates.
- **Wikidata has an error tail.** Rodrigo Riep is filed at Everton F.C. and
  FC Barcelona when he played for Everton de Viña del Mar and Barcelona S.C.
  The reveal names nothing under fame 30; the field still accepts him.
- **Links ignore time.** Lineker links Messi via Barcelona. Requiring overlap
  would collapse 008's field to nothing playable.
- **Fame is global sitelinks.** A given can qualify that a British audience
  will not place (Huntelaar, Arbeloa). The generator's `KNOWN_LEAGUES` rule
  catches the worst of it; the 60 boards have not been culled by hand.
- **Club colours are a hand list** of ~100 clubs. A club not on it shows as
  ink, never a guess; `signatureClub` picks the club with the most league
  appearances, with overrides where that is not the club anyone pictures.

## Amendments to the XI spec, in order

Kept for the parked board. The submission budget is gone; hyper links score
3; out of position costs 5 chemistry, never legality; placement is
unconditional; required links no longer gate placement but `Board.required`
is not dead; nation is sporting nationality (P1532); flags are gone, nation
is not; club crests are in.

## Next up

- **New Chain dailies before 14 Nov 2026.** 53 boards are live; day 57
  (14 Nov) starts repeating them. Run `build-completion.ts --write` on the
  current pool: it stamps `"from"` two days out, and `tests/daily.test.ts`
  fails any new board without one. Accept: `npm test` green and
  `schedule()` shows the new ids from their `from` date, days before it
  unchanged.
- **96 enwiki titles have no views** (`node scripts/fetch-views.mjs` failed
  them on 2026-10-20; it resumes). Steps falls back on sitelinks for them.
- **Play the dailies.** A fixed order since 2026-10-20 (see the daily). Cull the givens a
  British audience would not place and reseed. Does a plate with one
  answer feel like recall or like a lookup? Is a ring of four too long?
- **Aliases.** Unblocks search and nameplates.
- **Time-limited link rule** (played together, not merely both played for)
  as an option, measured first.
- **Recorded picks** so "only 4% found Höwedes" becomes possible.

## Known rough edges

- `.sticker__photo::after` uses `:has()` for the ink edge; fine in every
  current browser, absent in Firefox before 121.
- The pane browser's `Return` key does not reach the search input's Enter
  handler; a synthetic keydown does and a real keyboard does. Harness, not
  the app.
- Cutouts are **current** kit, not the kit of the link: Messi on Barcelona
  claret in an Inter Miami shirt.
- The XI board has never been played.
