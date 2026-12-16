# Archive // Oracle

**A fashion forecast for normal people.** It tells you what everyone will be wearing next, and, more importantly, *why we believe it*.

> **Live site: https://archive-forecast.vercel.app**
> You do not need to be technical, or know anything about fashion, to understand this page.

---

## 1. What is this?

Most fashion websites are magazines: they show you pretty pictures and tell you what is "in". We are not a magazine. We are a **forecaster**, like a weather forecast, but for clothes.

For each trend, the website shows you:

| You see | What it means |
|---|---|
| **The trend** | A plain name, e.g. "The skirt comeback", "Smart trousers are back", "The weatherproof jacket". |
| **Seen on real people** | Well-known people photographed wearing it, with the date and the news source. This is the most convincing proof, so it comes first. |
| **What the experts say** | Trade fairs, trend-research companies and fashion publications that point the same way. Each one is explained in plain words (who they are, why they count). |
| **How sure are we?** | *Strong evidence*, *Good evidence* or *Early signs*. We say "early signs" when that is all we have. |
| **Outfits to try** | 81 example outfits across 10 trends, for menswear, womenswear, streetwear, everyday wear and outdoor. Tap one to see how to wear it. |

The site is aimed at everyday shoppers, not only designers and fashion editors.

## 2. Why should anyone trust it?

Three promises, built into the project so they can't be quietly broken:

1. **Nothing is made up.** Every quote on the site is copied word for word from a real web page, and a script checks that the words really appear at that link. Anything that fails the check does not go on the site.
2. **No trend without proof.** A trend is only published if it has at least **3 separate sources** and at least **2 different kinds** of source (for example, a news report *and* a trade fair). We call this the **Rule of Three**. The site will not build if a trend breaks it.
3. **Honest gaps.** Where we have no famous person wearing a trend yet, the page says so ("We haven't yet found a well-known person wearing this one") instead of hiding it.

Other honesty points:

- The outfit photos are **free stock photos** (Unsplash, Pexels), credited on each one. They are labelled **"reference looks"**. They are *not* runway photos and we never claim they are.
- We are **independent**: no brand pays to appear (the "Why we exist" note on the site says this in our own words).
- Some small sources we could not verify. The site labels these as "Fashion press. We haven't independently verified this outlet's standing" and ranks them lower.

## 3. How is the forecast made? (the simple version)

```
1. COLLECT   Find real reports: a famous person wearing something,
             a trade fair showing next season's fabrics, a trend report.
                         ↓
2. CHECK     A script opens each link and confirms the quote is really there.
             Only checked items go into the evidence log.
                         ↓
3. SCORE     Another script weighs the evidence (how many sources,
             how trustworthy, how recent) and gives each trend a confidence level.
                         ↓
4. GATE      A third script refuses to continue if any trend breaks the
             Rule of Three or is missing a photo credit.
                         ↓
5. PUBLISH   The website is built from the checked data.
```

## 4. What is in this folder?

You don't need to open any of this to use the website. It is here for anyone who wants to look under the hood.

| Folder / file | In plain words |
|---|---|
| `src/` | The website itself: the pages, the layout, the animations. |
| `data/editorial/` | One file per trend (10 in total): its name, summary, and its outfits with captions and photo credits. **This is where the written content lives.** |
| `data/plain/` | The "plain English" layer: what each source is in everyday words, which famous people wore what, and a one-line summary of each piece of evidence. |
| `data/signals/stream.jsonl` | The **evidence log**: every checked report, one per line. It only ever grows. Nothing is edited or deleted, so there is a permanent record. |
| `data/forecasts/oracle.json` | The combined result the website reads. It is generated automatically; don't edit it by hand. |
| `scripts/` | Small Python programs that collect, check, score and validate the evidence. |
| `CLAUDE.md` | The writing and data rules for anyone (or any AI assistant) working on the project. For example: no jargon, no abbreviations, never invent a quote. |
| `public/` | Images and fonts. |

## 5. Writing rules (so the site stays readable)

- **Plain English everywhere.** No fashion-industry jargon, no abbreviations. We write "Spring/Summer 2027", not "SS27".
- **Captions say something useful**, not just what's in the picture. Good: "Sheer sleeves turn a plain black dress into a party dress." Bad: "Woman in black dress".
- **We are a forecaster, not a magazine.** The "why we think this" evidence is the main attraction, not the pictures.

## 6. Run it on your own computer

Only needed if you want to change something. If you only want to *look* at the site, use the live link.

**You need:** [Node.js](https://nodejs.org) version 20 or newer, and Python 3 (already on most Macs and Linux machines).

```bash
git clone https://github.com/smolvivek/archive-forecast.git
cd archive-forecast
npm install
npm run dev        # then open http://localhost:3000 in your browser
```

Other commands:

```bash
npm run build      # makes the production version; first re-scores the evidence and runs the checks
```

If `npm run build` stops with a message about the "Rule of Three" or a missing photo credit, that is the safety check doing its job: fix the data it names and run it again.

## 7. Adding new evidence (for the person maintaining it)

1. Put the new report in a small JSON file (source link, the exact quote, the date).
2. Run `python3 -I scripts/ingest_signals.py --file your-file.json --verify`. It opens the link and only accepts the quote if it appears word for word.
3. Add a one-sentence plain summary in `data/plain/receipts.json`, and, if it is a famous person wearing a trend, an entry in `data/plain/worn_by.json`.
4. Run `python3 -I scripts/score_horizons.py` and then `npm run build`.

Never edit `data/signals/stream.jsonl` by hand.

## 8. Built with

Next.js 16 and React 19 (the website), Tailwind CSS 4 (styling), GSAP and Lenis (animation and smooth scrolling), Python 3 standard library only (evidence scripts). Hosted on Vercel.

## 9. Current limits (being upfront)

- Three trends (*Purple for men*, *Big coats that feel light*, *The weatherproof jacket*) do not yet have a well-known person wearing them. Their summaries say so.
- The *Sporty jackets* trend has a thinner evidence base than the others.
- Outfit captions and trend names were written by an AI assistant from each photo's description and have not all been reviewed against the images by a person.
- Mobile layout has not been fully tested yet.
