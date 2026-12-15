# Archive // Oracle

A plain-English fashion forecast. For each trend it shows who's wearing it, what the experts say, how sure we are, and how to wear it.

Streetwear, everyday wear and outdoor gear matter as much here as the runway.

## How it works

- **Evidence first.** Every forecast is backed by checked sources: well-known people wearing it, then expert sources described in plain words. A trend is only published with at least 3 separate sources from at least 2 kinds of source.
- **Nothing invented.** Every quote is copied from the page it links to, and `scripts/ingest_signals.py --verify` checks that it really appears there. The evidence log (`data/signals/stream.jsonl`) is append-only.
- **Photos** are free-licence stock (Unsplash, Pexels), credited on every look and labelled "reference looks", never runway images.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # regenerates data/forecasts/oracle.json and runs the claims validator first
```

Needs Node 20+ and Python 3 (standard library only) for the data pipeline.

## Layout

| Path | What |
|---|---|
| `src/` | Next.js 16 (App Router), React 19, Tailwind v4, GSAP + Lenis |
| `data/editorial/` | One file per trend: names, captions, looks, plain-English summary |
| `data/plain/` | Plain-language layer: source descriptions, who wore what, per-source summaries |
| `data/signals/` | Append-only evidence log |
| `scripts/` | Ingest, score and validate pipeline (`validate_claims.py` is the build gate) |

See `CLAUDE.md` for the editorial and data rules.
