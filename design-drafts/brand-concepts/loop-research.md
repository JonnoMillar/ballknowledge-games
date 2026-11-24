# Hub still: "living" loop research

Date: 2026-11-24. Research only, nothing generated, no credits spent.
Honesty note: model lineups and prices change monthly and Higgsfield's own pages contradict each other. Anything marked UNVERIFIED must be checked in the model picker at higgsfield.ai/create/video before spending.

## Recommendation

Do a masked cinemagraph, built mostly from code, with AI video only as an optional source for the clouds.

1. Keep the 4k still as the page background (a plain image, crisp, cached, zero decode cost).
2. Cut out the window region (sky and clouds) and the blinds as separate layers. Clouds: a wide tiled cloud strip that drifts sideways in CSS or canvas. This loops perfectly by construction, because the tile repeats.
3. Blinds and plant: only if a clip can't be avoided, a small masked video (about 600 to 900 px wide) over just that area, ping-pong or crossfade looped.
4. Light breathing: one or two CSS overlays (`mix-blend-mode: soft-light` or `screen`, opacity 0.0 to 0.06, 8 to 12 s ease-in-out alternate).

Why: full-frame AI video of a hand-inked scene is the option most likely to warp the line work, shift colour at the loop point, and cost 5 to 20 MB of video. The cinemagraph keeps every inked line in the still exactly as drawn and only touches the pixels that should move.

Estimated cost: free for the code route (a few hours of work). AI route, if used: one or two clips on Higgsfield, likely under 50 credits each at 1080p (UNVERIFIED, run the cost estimator first, and flag it to Jonno before spending). Web payload: still (existing) plus cloud strip (about 100 to 300 KB WebP) plus optional small video (about 200 to 600 KB).

Main risks: (a) the cut-out needs clean masks, so the window must be repainted behind the blinds (inpaint the sky and cloud layer, do this once, then it is reusable); (b) displacement or skew on the blinds can smear slat edges if pushed past about 1 to 2 px; (c) iOS Low Power Mode will not autoplay video, so the page must look fine as a still.

## Ranked shortlist

| Rank | Method | Loop quality | Crispness / ink safety | Cost | Verdict |
|---|---|---|---|---|---|
| 1 | Layered cut-outs: tiled cloud strip, CSS blend-mode light, small SVG/CSS sway on blinds | Perfect (tile repeats, alternating easing) | Perfect (all pixels are the original art) | Free | Do this first |
| 2 | Cinemagraph: small AI or hand-made clip of window/blinds/plant, masked over still, seam-blended | Good with crossfade | Good if the clip is cropped small and upscaled sparingly | Few credits | Add only for what code can't fake (blinds, leaf) |
| 3 | WebGL displacement shader on a masked region | Perfect (time-based sine) | Fine for gentle motion, smears lines if strong | Free, more code | Use for the plant leaf or blinds if CSS sway looks stiff |
| 4 | Full-frame AI video, first frame = last frame | Medium, needs post-fix | Risky: line warp, drift, flicker, 720p to 1080p native | Credits plus large files | Only as a test source for step 2 |
| 5 | Luma native loop flag | Native but weaker control | Same risks as 4 | Credits | Skip unless 4 fails |

## 1. AI video with matching start and end frame

Passing the same image as first and last frame is the standard trick for a loop. Only models that genuinely accept a last frame work; some silently ignore it.

Source for the table below is a September 2026 API comparison: [mer.vin, which AI video models actually take a first and last frame](https://mer.vin/2026/09/which-ai-video-models-actually-take-a-first-and-last-frame/). It is one blog's test, not official documentation.

| Model | Takes last frame? | Max duration | Max res (API) | Note |
|---|---|---|---|---|
| Veo 3.1 | Yes | 8 s | up to 4K | holds composition; no native loop; short clips billed as 8 s at 1080p |
| Seedance 2.0 | Yes | 15 s | up to 4K | no native loop |
| Seedance 2.5 | Yes | 30 s | 720p | |
| Seedance 1.5 Pro | Yes | 12 s | 1080p | |
| Kling 3.0 (std/pro) | Yes (Frames mode) | 3 to 15 s | 720p on API list; Higgsfield says up to 4K | the two sources disagree |
| Kling 4.0 | up to 10 keyframes | 3 to 30 s | 1080p | per Higgsfield guide |
| Hailuo 3 | Yes | 15 s | 2K | |
| Wan 2.7 | Yes | 10 s | 1080p | |
| Wan 2.2 keyframe | Yes | 5 s | 1080p | same image at both ends gives almost no motion |
| Luma Ray | Native `loop: true` | 5 s min | n/a | loop and end image are mutually exclusive |
| Runway Gen-4.5, Hailuo 2.3, Kling 2.6, Wan 2.5/3 | First frame only | n/a | n/a | do not use for loops |

Reachable through Higgsfield: Higgsfield pages list Kling 3.0 and 4.0 (3.0 supports start and end frame, with a Turbo version for drafts), Seedance 2.0, Veo 3.1, Wan, and Sora 2. Sources: [Kling 3.0 guide](https://higgsfield.ai/blog/Kling-3.0-is-on-Higgsfield-User-Guide-AI-Video-Generation), [Kling start/end frames](https://higgsfield.ai/blog/Kling-Start-End-Frames), [Seedance 2.0 page](https://higgsfield.ai/create/video?model=seedance_2_0). UNVERIFIED: whether Seedance, Veo and Wan on Higgsfield expose an end-frame slot (I found no source saying so); which plan includes Start and End Frame (one post says Pro/Ultimate only, a newer one says included from the $49 plan); exact credits per clip (the Kling guide text I could read did not state it). Jonno's notes say GPT Image costs are known; video costs are not, so use the `estimate_video_cost` tool before any run.

Known failure modes (from [mer.vin](https://mer.vin/2026/09/which-ai-video-models-actually-take-a-first-and-last-frame/), [Artlist](https://www.artlist.io/blog/ai-video-transitions), [Descript feedback thread](https://feedback.descript.com/feature-requests/p/issues-with-ai-generated-seamless-looping-video)):
- Two-frame models trade motion for stability: identical frames often give near-static clips.
- End frame is not pixel-identical to the start frame, so a visible pop remains at the restart.
- Scene re-rendering and drift in the middle (one test measured high drift on LTX; Veo kept composition best).
- Line art is the worst case for video models: thin ink lines shimmer and crawl, and flat colours breathe. This is my judgement from how these models work, not a cited test, so test before trusting.
- Native resolution is 720p to 1080p for most; 4K needs Veo 3.1, Seedance 2.0 or Kling 3.0 and costs more. Any upscaling adds its own softness.

## 2. Post-processing to make a clip loop

- **Crossfade tail into head.** Trim the clip, then blend the last N frames over the first N frames with a linear fade (N = 12 to 24 frames). Works well for slow, soft motion like drifting light. Free: ffmpeg `xfade` filter, or a short script. Ghosting shows on anything that moves a lot, so keep the overlap short and the motion slow.
- **Ping-pong (play forward, then backward).** Free and perfectly seamless in time, but wrong for clouds and blinds: clouds visibly reverse direction, and swaying things reverse their easing. Fine for a plant leaf or breathing light, which are symmetric. Not for clouds.
- **Optical-flow blend at the seam.** Interpolate (RIFE, or ffmpeg `minterpolate`) between the last and first frame instead of cross-dissolving. Cleaner than a plain fade for medium motion, but can warp thin lines, which is the exact thing to avoid here. Use only as a last resort, and check the lines.
- **Cinemagraph mask (best fit).** Paint a mask over the window, blinds and plant leaf only. Composite the clip through the mask over the 4k still. Everything outside the mask is the original still, so line work cannot warp, and colour shift at the loop point is confined to the masked area. Free tools: ffmpeg `alphamerge`/`overlay`, Blender, or do the compositing live in the browser with a canvas or a CSS `mask-image` on the video element.
- **Colour shift at the loop point:** match the clip's average colour to the still (or fade the mask edge over 20 to 40 px) so a small tint change reads as light, not a jump.

## 3. Code-only approaches (no video)

What each can fake:
- **Clouds drifting: convincing.** A separate wide cloud layer (2x the window width, seamless horizontally) translated with a CSS keyframe or canvas, linear, 90 to 180 s per lap. Seamless by construction. Two layers at different speeds give parallax. Needs the sky repainted without clouds behind (or a clean cloud-only cut-out).
- **Light breathing: convincing.** A gradient overlay with `mix-blend-mode` (soft-light, screen or overlay) and slowly alternating opacity; or a faint moving light-shaft (a blurred skewed rectangle) over the floor and desk. Cheap on GPU.
- **Blinds stirring: partly.** Works if the blinds are a cut-out layer: a tiny `skewX` or `rotate` (under 0.5 degrees) pivoting from the top, or an SVG `feDisplacementMap`/WebGL shader with a low-frequency sine pushing slats 1 to 2 px. Feels like a breeze at that amplitude; beyond it the slats smear and the ink lines bend. Cannot fake slats actually separating or the cord swinging.
- **Plant leaf: partly.** Cut the leaf as its own layer and rotate it about its stem by 1 to 2 degrees on a slow sine. Works for one or two leaves; a whole bushy plant needs a mesh warp (WebGL) and looks rubbery if overdone.
- **Cannot fake:** realistic cloud shape change, occlusion changes (a cloud passing behind a slat), cloth and paper flutter, anything where hidden pixels must appear. For those you need a clip.
- **Performance:** CSS `transform` and `opacity` run on the compositor with near-zero CPU. `filter` and big `mix-blend-mode` areas cost more. Keep overlays small and avoid animating `filter: blur`. WebGL on a small canvas is fine. Reference: [MDN, CSS and JS animation performance](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/CSS_JavaScript_animation_performance).

## 4. Web delivery

- **Format.** Serve a short masked clip as `<source>` list, best first: AV1 (WebM or MP4), then H.265 (Safari), then H.264 MP4 as the universal fallback. AV1 hardware decode on iPhone starts at 15 Pro and M3 Macs, so older iOS needs the fallback ([Bitmovin on Apple AV1](https://bitmovin.com/blog/apple-av1-support/)). WebM VP9 covers Chrome and Firefox but not older Safari. I found no sourced file-size comparison; AV1 is generally smallest, so measure on your clip (ffmpeg `libsvtav1` is free).
- **Size targets (my estimates, verify).** A 5 to 8 s masked clip at about 800 px wide: 200 to 600 KB in H.264 at CRF 28 to 30; AV1 about 30 to 50 percent smaller. A full-frame 2560 px loop would be roughly 3 to 10 MB. A full 4k loop is not worth it for a hub background.
- **Autoplay rules.** Needs `autoplay muted loop playsinline` (and no sound track, strip audio with `-an`). WebKit's iOS policy: [New video policies for iOS](https://webkit.org/blog/6784/). Chrome/Android allows muted autoplay too.
- **iOS Low Power Mode blocks autoplay even for muted inline video** and cannot be detected from the page ([WebKit bug 216887](https://bugs.webkit.org/show_bug.cgi?id=216887), [Apple forum](https://developer.apple.com/forums/thread/709821)). So the poster must be the finished still, so the page looks complete with no motion. Do not rely on workarounds.
- **Poster frame.** `poster="still.webp"` plus the same still as the page background; the video fades in over it once `playing` fires (this also hides first-frame decode lag).
- **Reduced motion.** `@media (prefers-reduced-motion: reduce)`: hide the video and cloud/blind/light animations (`animation: none`), show the still. In JS, check `matchMedia` before calling `video.play()`.
- **Battery and CPU.** A small masked video costs far less to decode than full-frame 4k. Pause with `IntersectionObserver` when the hub scrolls off screen, and on `visibilitychange` when the tab is hidden. CSS compositor animations are the cheapest option; large blend-mode overlays are the costliest part of the code route.
- **Compositing a small region over a big still.** Absolutely position a `<video>` (or a `<canvas>` drawing it) at the window's percentage coordinates inside the same aspect-ratio box as the still, so it scales with the background. Feather the edge with `mask-image: linear-gradient/radial-gradient`, or bake the alpha into the clip. Safari does not support alpha in H.264, so use a CSS mask or draw to canvas rather than relying on a transparent video. Keep the clip's colours matched to the still so the seam is invisible.

## Suggested order of work (all free until step 4)

1. Repaint a clean sky/cloud layer behind the blinds (one-off inpaint, already within existing image tools; check cost first if it uses credits).
2. Build the code layers (clouds, light, blind sway) and view on a preview page with a toggle for each.
3. Decide if blinds/leaf need more. If yes, ask Jonno before generating one Kling 3.0 Frames-mode test (same image as start and end, 5 s, low motion prompt, 1080p), crop to the masked window, crossfade the seam.
4. Encode H.264 plus AV1, add the poster and the reduced-motion rule, test on an iPhone including Low Power Mode.
