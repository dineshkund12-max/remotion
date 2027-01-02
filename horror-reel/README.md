# Horror Reel — 9:16 vertical social reel (Hindi)

A 20-second, 1080x1920, 30fps horror reel built with Remotion.

## Concept

| Frames | Time | Scene |
|---|---|---|
| 0–90 | 0–3s | Scene 1 — "क्या आपको... डर लगता है?" |
| 90–210 | 3–7s | Scene 2 — "पीछे मत देखो" (heartbeat pulse, red vignette) |
| 210–330 | 7–11s | Scene 3 — "वो तुम्हारे साथ है" (slow zoom, heavy glitch) |
| 330–450 | 11–15s | Scene 4 — glowing eyes + "वो देख रही है..." (blinks) |
| 450–540 | 15–18s | Scene 5 — "भागो!" (shake, red flash) |
| 540–600 | 18–20s | Scene 6 — "वो अभी भी वहीं है..." (flicker, fade) |

Effects: glitch/RGB-split text, film grain, red vignette, drifting fog,
static bursts on every scene cut, and a synthesized ambience track (low drone,
72 bpm heartbeat, riser, sting) under a Hindi voiceover.

## Audio

- `public/audio/ambience.wav` — synthesized in pure Python by `make_ambience.py`
  (`python3 make_ambience.py`).
- `public/audio/voice1.mp3` … `voice6.mp3` — Hindi voiceover clips, one per scene.

## Fonts

`public/fonts/noto-500.woff2`, `noto-700.woff2`, `noto-900.woff2` are copied from
`@fontsource/noto-sans-devanagari` and loaded via `@remotion/fonts` in `src/Root.tsx`
so the Devanagari text renders without any system fonts.

## Rendering

This sandbox has no system Chrome and no network access to Remotion's browser
download host, so a headless Chromium binary is extracted from `@sparticuz/chromium`:

```bash
node scripts/ensure-browser.mjs
export LD_LIBRARY_PATH=/tmp/al2023libs/lib:$LD_LIBRARY_PATH
npx remotion render src/index.ts HorrorReel out/horror-reel.mp4 \
  --codec=h264 --concurrency=2 --audio-bitrate=192k --crf=18
```

`remotion.config.ts` automatically points Remotion at `/tmp/chromium` when present.
On a normal machine with Chrome installed, you can skip the browser script and
LD_LIBRARY_PATH entirely; `npx remotion render` will download its own browser.

## Studio

```bash
npx remotion studio src/index.ts
```
