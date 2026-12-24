# Value reveal: research

What makes a number reveal feel good, from the places that do it well. Timings
are what I measured by eye or chose for the draft, not published specs (none of
these products publish theirs).

## The references

| Reference | The move | Timing / easing | Sound, haptics | Lock-in beat |
|---|---|---|---|---|
| **Transfer-fee ticker** (Sky Sports News deadline day, club "HERE WE GO" graphics) | The fee is the headline; it lands whole, never counts | Hard cut or fast wipe, ~300 ms | Whoosh, then a stinger | The fee sits under the player's name and holds |
| **Split-flap board** (Solari, Vestaboard) | Each character flips through the alphabet to its letter; columns settle out of step | Software clones run 20-300 ms a flap with a 0-300 ms column stagger; the charm is the stagger | Dense clatter thinning to one last clack | The last flap lands and the board goes silent: silence is the lock |
| **Odometer / rolling digits** (fuel pumps, iOS stocks, Robinhood) | Each digit is a drum; the low digit spins, high digits carry only as the one below passes 9 | Ease-out over 400-800 ms, low digits blur fast, high digits move once | Soft ticks, rate follows the low drum | The carry: a high digit stepping over is the moment the number "grows" |
| **Price tag / auction hammer** | A label rides up a scale; the hammer stops it | Climb ease-in-out, stop with a small overshoot | Hammer knock | One hard stop, no bounce after |
| **Record-signing headline** ("£100m man") | The figure set huge against the player | Static; the size does the work | None | Scale against a known reference ("more than Grealish") |
| **Card ratings / pack walkouts** (EA FC) | The reveal is staged in clues: nation, position, club, then the card | Each clue ~1 s, the card flips last; players complained when FIFA 22 cut the clue build-up short | Rising swell, a hit on the flip | The card turns, shines (a light sweep across its face), then rests |
| **XP tallies** (Duolingo lesson end, Balatro scoring) | Items fire one at a time, each adding to a total that rolls up; Balatro's chip counter spins like slot reels and screen shake scales with the score | Each add 300-600 ms, faster as the chain goes on; the total's last add is the slowest | A tick per add, rising in pitch through the chain; Duolingo's chime on the total | The total pops (scale 1 to ~1.1 and back) and holds |
| **Spotify Wrapped** | One stat per screen, then the summary card that collects them all | Each card 3-5 s; the summary is a still, made to be shared | Music bed | The summary card: everything at once, small, in one frame |
| **Slot counters / jackpot meters** | Reels spin and stop left to right | Each reel stops ~150 ms after the last; stopping slows into a detent | Clicks slowing, then a bell | The last reel's detent |

Sources: [Balatro feedback breakdown](https://blakecrosley.com/guides/design/balatro),
[Why winning feels so good](https://www.psu.com/news/why-winning-feels-so-good-reward-design-from-arcades-to-balatro/),
[Juice It or Lose It, via Game feel](https://www.wikipedia.org/wiki/Game_feel),
[Duolingo, fun in every frame](https://60fpsdesign.substack.com/p/fun-in-every-frame),
[FIFA 22 walkouts shortened](https://mein-mmo.de/en/fifa-22-how-to-recognize-a-walkout-but-is-it-still-needed,724350),
[split-flap component timing](https://framer.com/marketplace/components/split-flap-display/),
[Split-flap display](https://en.wikipedia.org/wiki/Split-flap_display).

## What carries over

1. **One add per item, total rolls each time** (Duolingo, Balatro). This is Jonno's "+£3.6m" per game. The add is
   seen leaving its source and arriving in the total; the total moves only when it arrives.
2. **Accelerando, then a held last beat.** Early adds slow enough to read (~900 ms), later ones quicker (~650 ms),
   the final arrival slowest. Six equal beats feel like a list; a speeding chain feels like a build.
3. **Rising pitch.** A tick per add, a semitone higher each game; a two-note chord on the lock. Off unless the site
   gets sound; the draft has it behind a toggle (synthesised, no files).
4. **The lock is a stop, not a wobble.** One overshoot (scale ~1.06, 300-400 ms back-out), a light sweep across the
   figure (~700 ms, the card-shine move), the biro ring drawn round it (our existing gesture, not a stamp), then
   silence and stillness. A haptic tap where supported (Android `navigator.vibrate`; iOS Safari has none).
5. **The carry is the joy of an odometer.** A high digit stepping over ("£9.9m" to "£10.4m") is the felt moment of
   growth; keep drums for the figure in any concept that counts.
6. **Scale against something known** (record-signing headlines, Wrapped's "top 1%"). We already have the real deal
   (`/api/run/deal`) and our curve; both are scales the player trusts more than the number alone.
7. **End on one still frame that holds everything** (Wrapped's summary). That frame is the screenshot people share.
8. **Always skippable.** A daily ritual seen every day must give the player the end state on a tap.

## Avoided

- The slanted rubber stamp (Jonno's Claude tell). The lock is the ring and the sweep.
- Confetti, particles, screen shake: loud, generic, and they read as a slot machine to a 16-26 audience used to it.
- A reveal longer than ~10 s. Today's is ~10 s with the deal; the drafts run 9-10 s to the still frame.
