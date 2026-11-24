# Next generation brief (hub plate v3 and board items)

Living brief for the next, high-quality generation. **Nothing is generated
until Jonno approves the whole brief** (Jonno, 2026-11-24: "prepare for a much
better gen with fine details tweaked"). Owner: the brand session
(`claude/zen-williamson-05e0e6`). Other sessions feed it through their
reports; only this session edits the file.

Quality: plate at high 4k (3.25 credits), items at high 2k (2 each), all
against the locked style reference job `87293b65-bdbd-4b34-9226-cc23bb46ec85`.
One variant each; approve the concept first (a low 1k concept is allowed only
with Jonno's OK).

## Plate v3: fixes from Jonno's notes on v2 (2026-11-24)

1. **No lamp in the way.** The desk lamp's arm crosses the board's lower
   left. Remove it, or put a low lamp at the far right end of the desk,
   clear of the board.
2. **Stopwatch hangs, not propped.** On v2 it stands upright on the desk and
   looks unnatural. Hang it by its lanyard from the clipboard's clip corner or
   from a board pin, blank LCD facing the camera (the countdown is drawn in
   code). If it hangs from the clipboard it belongs to the clipboard art, not
   the plate.
3. **Light that matches the window.** The blinds are up but the wall shows
   slatted light. Pick one: blinds up with one clean warm shaft, or blinds
   half down with slats that line up with the window. Current lean: blinds up,
   clean shaft (it also suits the code dust layer).
4. **Framed crop.** Jonno's framing is plate x 4.4 to 89.1%, y 0 to 70.8%
   (baked into `hub.html` as FRAME). Everything that matters sits inside it.
   The floor and desk drawers below 70.8% are bleed.
5. **Olise frame.** The empty frame opening should match a portrait photo's
   aspect (about 0.62 wide to 1 tall), so the code photo is never cropped.
6. **No Rondo on the board** (parked, 2026-11-24). Leave a free pin spot for
   it to return.
7. **Cork colour.** v2 brought warm orange cork back as the trade for warmth.
   This is still open: keep the warm light but let the board read paler or
   more neutral so the yellow button stands out.
8. **The clipboard is too big.** At full size it dominated; shrunk, it
   attracts less attention. The board-journey session decides how the daily
   run is signposted (see below). The plate keeps a clear space for whatever
   it picks.
9. **Logo in the scene.** Placement comes from the logo session (options:
   an object in the room that carries the mark, or a corner watermark over
   the scene).

## Board items: from the board-journey session

Each game's item on the cork board must look like that game's real screen,
because the daily run will zoom from the board into each game and back out
to a full-board report. Item specs (content, size, pin spot) come from that
session, approved by Jonno, before any generation.

## Live loop: from the loop research

A very subtle living scene: clouds drifting, blinds stirring in a breeze,
the light breathing. It must loop perfectly. Research done
(`loop-research.md`, 2026-11-24). The recommendation is a masked cinemagraph,
mostly in code, over the 4k still. A seamless cloud strip that drifts loops
perfectly by construction and costs nothing; the light is a blend overlay;
the blinds and a leaf get a sub-degree sway. AI video comes only as a fallback
for whatever code can't fake: a small masked clip with the same first and
last frame, crossfaded at the seam, never full-frame. Full-frame video warps
ink lines and shifts colour at the loop point. Ping-pong makes clouds
visibly reverse.

What this means for the plate v3 prompt:
- **The window view is its own layer.** Generate the room with the window
  glass empty (or as a clean, separate mask), and the sky and clouds as a
  separate wide strip that tiles seamlessly left to right. The flat
  room-style view stays in v3's style.
- **The blinds and one plant are separate cut-outs** (transparent PNG, 2k),
  so they can sway on their own. Their spots on the plate stay empty or are
  painted plain behind them.
- **The light shaft is painted soft** so a code overlay can make it breathe
  without visible edges.
Unverified before any spend: Higgsfield's price per video clip, and which of
its video models expose an end-frame slot.

## Open decisions for Jonno

- Lamp: removed, or moved to the far right.
- Stopwatch: hung from the clipboard clip, or from a board pin.
- Light: blinds up with a clean shaft, or half down with slats.
- Cork: warm orange, or paler.
