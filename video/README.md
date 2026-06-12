# Promo video (Remotion)

A self-contained [Remotion](https://www.remotion.dev) project that renders the promo video for
**The Real Cost of Your Model**. It is **independent of the website** — the site never depends on it,
which is why a build step here is fine.

It reuses the exact site design tokens (paper / ink / closed-blue / open-green / risk-red, Newsreader
+ IBM Plex Mono) so the video is unmistakably the same project. Kinetic typography only — no stock
footage, no AI imagery.

## Specs

- One `<Composition>` (`src/Tco.tsx`) rendered at two sizes via props:
  - **Master** — 1920×1080 (`master_16x9.mp4`)
  - **Vertical** — 1080×1920 (`vertical_9x16.mp4`)
- 30 fps, 55 seconds, H.264 MP4, **no audio track by default** (see `audio/README.md`).
- Six sequences: Hook → Iceberg → "Open is cheap, running it isn't" → The toggle moment →
  Breakeven → CTA.

## Install & render

```
cd video
npm install
npm run render            # renders both master and vertical into out/
# or individually:
npm run render:master
npm run render:vertical
```

Preview interactively:

```
npm run dev               # opens Remotion Studio
```

> Rendering needs a headless Chrome, which Remotion downloads on first render. If headless Chrome
> is unavailable in your environment, render a PNG sequence and stitch with ffmpeg instead:
> ```
> npx remotion render Master out/frames/master --sequence    # PNG frames
> ffmpeg -framerate 30 -i out/frames/master/element-%05d.png -c:v libx264 -pix_fmt yuv420p out/master_16x9.mp4
> ```

## Publishing

Keep the rendered MP4s **out of the repo** (they're gitignored). Attach them to a GitHub Release
(e.g. `v1.0.0`) and link from the top-level `README.md`.
