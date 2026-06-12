# Fonts

This directory holds self-hosted webfonts so the site works **fully offline** (no CDN
required at runtime).

- `fonts.css` — `@font-face` rules pointing to the local `*.woff2` files below.
- `f*.woff2` — subsetted Newsreader, Public Sans and IBM Plex Mono (latin + a few
  extended ranges), downloaded from Google Fonts (Open Font License / SIL OFL 1.1).

Each HTML page links `fonts/fonts.css`. No external font request is made.

## Updating the fonts

Re-fetch from Google Fonts and re-localize:

```
curl -A "Mozilla/5.0 ... Chrome Safari" \
  "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,600;6..72,700&family=Public+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@450;600&display=swap" \
  -o fonts.css
# then download each woff2 URL into this folder and rewrite the urls in fonts.css to be relative.
```

Newsreader, Public Sans and IBM Plex Mono are all licensed under the SIL Open Font
License 1.1, which permits redistribution.
