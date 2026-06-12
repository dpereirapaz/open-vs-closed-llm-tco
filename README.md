# The Real Cost of Your Model — Open vs. Closed LLM TCO

**Live site:** https://dpereirapaz.github.io/open-vs-closed-llm-tco/ ·
**Promo video:** [v1.0.0 release](https://github.com/dpereirapaz/open-vs-closed-llm-tco/releases/tag/v1.0.0) (16:9 + 9:16 MP4)

A small, self-contained, **zero-build** static website that:

1. **Educates** — a sober, vendor-neutral briefing on the true Total Cost of Ownership (TCO) of
   closed frontier models vs. self-managed open models.
2. **Calculates** — an interactive TCO tool where you set your seats and token volume, pick an open
   deployment scenario, and toggle each operating component to see both the cost *and* the risk you
   accept by skipping it.

> **Thesis:** the license fee is the visible cost; the serving stack and the team are the submerged
> cost — and skipping them is not savings, it is risk transfer. Compare honestly.

There is no advocacy here for either side. The point is an apples-to-apples comparison of the cost
of a *capability*, not a price tag on a model.

---

## Run locally

There is **no build step and no server required** to use the site.

- **Simplest:** download the ZIP (or `git clone`) and open `index.html` in any modern browser.
- The site makes **no network calls at runtime** — fonts are self-hosted in `fonts/`, and all data
  is local.

> One caveat: some browsers (Chrome) block `fetch()` of local files over `file://`. The calculator
> handles this automatically by falling back to `data/pricing.js` (a generated mirror of
> `data/pricing.json`). If you prefer `fetch`, serve the folder over any static server, e.g.
> `python3 -m http.server` and open `http://localhost:8000`.

Pages:

| File | What it is |
|---|---|
| `index.html` | Landing page + the signature **cost iceberg** |
| `slides.html` | 15-slide briefing deck (keyboard nav, overview grid, print-to-PDF) |
| `calculator.html` | The interactive TCO calculator |
| `tests.html` | Unit checks for the calculation engine |

Not part of the deployable site:

| Path | What it is |
|---|---|
| `video/` | A standalone [Remotion](https://www.remotion.dev) project that renders the promo video (16:9 + 9:16 MP4). Has its own `package.json`/build step. See `video/README.md`. |
| `social/post-copy.md` | Launch caption variants (LinkedIn long/short, X). |

---

## Updating the pricing data

**All** prices, salaries and sizing assumptions live in one file: [`data/pricing.json`](data/pricing.json).
Every entry carries its own `as_of` date, `source` and `note`.

To update:

1. Edit the relevant values in `data/pricing.json`.
2. Bump the top-level `as_of` (and the per-line-item `as_of` you touched).
3. Regenerate the filesystem mirror so offline use stays in sync:
   ```
   node tools/build-data.mjs
   ```
   (This rewrites `data/pricing.js` from `data/pricing.json`. Only needed if you open the site from
   `file://`; over HTTP the JSON is read directly.)

The verification-date badge on the calculator and the disclaimer text are both read from this file,
so they update automatically.

---

## Methodology (summary)

For a given number of **seats** and **tokens/month**, the tool computes a monthly TCO for two sides:

- **Closed:** `seats × seat_price + (input·output token cost at the chosen vendor/mix) + admin overhead`.
- **Open:** `infrastructure + Σ enabled operating components`, where infrastructure is derived from a
  GPU-sizing model:
  ```
  gpus_needed = ceil( (output_tokens/sec) / (tok_per_sec_per_gpu × target_utilization) ) × ha_factor
  cloud   = gpus × gpu_hr × 730 × (1 − reserved_discount × reserved_share)
  on-prem = gpus/8 × (node_capex / amortization_months + colo_power_per_node_month)
  managed = token cost at the chosen managed open-model API
  ```

**Staffing (FTEs) scales with the deployment** rather than being a flat constant. Each
people-bearing component has a driver (seats, GPU fleet, or token volume) and is computed as:
```
FTE = max( fte_min , fte_ref × (driver / reference)^k )
```
with `k < 1` (0.5 for ops roles) encoding economies of scale — 4× the load needs roughly 2× the
team, not 4×, but never less than a floor. The reference point is the *Department* preset, so at
that scale the model reproduces the original per-component defaults. Each component's computed FTE
is shown on its card, and every fraction can be overridden in the Assumptions drawer (blank = use the
scaled model). All of this lives in `staffing_reference` and the per-component `staffing` blocks in
`pricing.json`.

Operating components (guardrails, security, observability, RAG, fine-tuning, HA/DR, on-call,
compliance, red-teaming, lifecycle) are individually toggleable. **Turning one off removes its cost
and records an explicit "accepted risk"** — the tool never lets a cost disappear silently. The
managed-API scenario collapses infrastructure components to $0 (carried by the provider) while
leaving sovereignty/accountability components in place.

A **break-even** curve sweeps tokens/month at your seat count and annotates where open self-hosting
overtakes the closed option. All figures are rounded to whole dollars and prefixed with `≈` — no
false precision.

The exact, testable formulas live in `js/calculator.js` (pure functions) and are verified in
`tests.html`, where the three presets are checked against hand computations documented in the source.

---

## Disclaimer

> Pricing data was last verified on **12 June 2026** from public sources.
> Enterprise contracts are negotiated and vary widely; figures here are representative midpoints, not
> quotes. This tool is for directional comparison and education, not procurement or financial advice.

---

## Privacy

No tracking, no analytics, no cookies. State lives in memory only; the "Copy link" feature encodes
your calculator inputs in the URL fragment (`#…`) so a comparison can be shared by URL — nothing is
sent anywhere.

---

## License

- **Code:** [MIT](LICENSE).
- **Written content** (slide copy, prose, methodology): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Bundled fonts are under the SIL Open Font License 1.1; `js/qrcode.min.js` is MIT.

## Author

By **David Pereira** — https://www.linkedin.com/in/dpereirapaz

<!-- TODO: add a screenshot/GIF of the calculator here. -->

