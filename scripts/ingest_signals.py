#!/usr/bin/env python3
"""Append signals to the append-only stream (data/signals/stream.jsonl).

Examples
  python3 -I scripts/ingest_signals.py --file data/seed/signals.seed.json --verify
  python3 -I scripts/ingest_signals.py --add --attribute white --label "White on White" \
      --category COLOR --audience WOMEN --seasons SS27 --source-type RUNWAY_DATA \
      --source-name "T-Fashion Runway Index" --reference "SS27 womenswear" \
      --url https://tfashion.ai/runway/ss27 --quote "white (23.8% → 28.1%)" --direction 1 --delta 4.3

The stream is never rewritten: duplicates (same attribute + URL + quote) are skipped.
--verify fetches each source URL and records whether the quote appears there verbatim
(after normalising quotes and whitespace). --require-verified refuses anything else.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import pathlib
import sys
import urllib.error
import urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import oracle_common as oc  # noqa: E402

UA = "archive-forecast-pipeline/0.1"


def validate(sig: dict) -> list[str]:
    errs = []
    for key in ("attribute", "attribute_label", "category", "audience", "season_tags", "source_type", "source_name", "reference_code", "source_url", "metric_or_quote"):
        if not sig.get(key):
            errs.append(f"missing {key}")
    if sig.get("category") not in oc.CATEGORIES:
        errs.append(f"category must be one of {sorted(oc.CATEGORIES)}")
    if sig.get("source_type") not in oc.SOURCE_TYPES:
        errs.append(f"source_type must be one of {sorted(oc.SOURCE_TYPES)}")
    if sig.get("audience") not in oc.AUDIENCES:
        errs.append(f"audience must be one of {sorted(oc.AUDIENCES)}")
    if sig.get("direction") not in (-1, 0, 1):
        errs.append("direction must be -1, 0 or 1")
    if not str(sig.get("source_url", "")).startswith("https://"):
        errs.append("source_url must be https")
    return errs


def verify_quote(url: str, quote: str) -> dict:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        return {"status": f"FETCH_FAILED_{exc.code}"}
    except Exception as exc:  # noqa: BLE001
        return {"status": "FETCH_FAILED", "detail": str(exc)[:80]}
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", body, flags=re.S | re.I)
    text = html.unescape(re.sub(r"<[^>]+>", " ", text))
    found = oc.norm(quote.rstrip(",.")) in oc.norm(text)
    return {"status": "VERIFIED" if found else "NOT_FOUND_IN_PAGE_TEXT"}


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--file", help="JSON list or JSONL of signals")
    p.add_argument("--add", action="store_true", help="add one signal from flags")
    p.add_argument("--verify", action="store_true")
    p.add_argument("--require-verified", action="store_true")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--today")
    for flag in ("attribute", "label", "category", "audience", "source_type", "source_name", "reference", "url", "quote", "published"):
        p.add_argument(f"--{flag.replace('_', '-')}")
    p.add_argument("--seasons", nargs="+")
    p.add_argument("--direction", type=int, default=1)
    p.add_argument("--delta", type=float)
    p.add_argument("--level", type=float)
    a = p.parse_args()

    incoming: list[dict] = []
    if a.file:
        raw = open(a.file, encoding="utf-8").read().strip()
        incoming = json.loads(raw) if raw.startswith("[") else [json.loads(l) for l in raw.splitlines() if l.strip()]
    if a.add:
        incoming.append({
            "attribute": a.attribute, "attribute_label": a.label, "category": a.category, "audience": a.audience,
            "season_tags": a.seasons, "source_type": a.source_type, "source_name": a.source_name,
            "reference_code": a.reference, "source_url": a.url, "metric_or_quote": a.quote,
            "published_at": a.published, "direction": a.direction, "delta_pts": a.delta, "level_pct": a.level,
        })
    if not incoming:
        p.error("nothing to ingest: use --file or --add")

    seen = {oc.signal_key(s) for s in oc.read_stream()}
    stamp = oc.today(a.today).isoformat()
    added, skipped, rejected = [], 0, 0
    for sig in incoming:
        errs = validate(sig)
        if errs:
            rejected += 1
            print(f"REJECT {sig.get('attribute')}: {'; '.join(errs)}", file=sys.stderr)
            continue
        key = oc.signal_key(sig)
        if key in seen:
            skipped += 1
            continue
        rec = {**sig, "id": f"sig-{key[:10]}", "observed_at": stamp}
        rec.pop("seed_id", None)
        if a.verify:
            rec["verification"] = {**verify_quote(sig["source_url"], sig["metric_or_quote"]), "checked_at": stamp}
            if a.require_verified and rec["verification"]["status"] != "VERIFIED":
                rejected += 1
                print(f"REJECT {sig['attribute']}: {rec['verification']['status']} {sig['source_url']}", file=sys.stderr)
                continue
        seen.add(key)
        added.append(rec)
    if not a.dry_run and added:
        oc.STREAM.parent.mkdir(parents=True, exist_ok=True)
        with open(oc.STREAM, "a", encoding="utf-8") as fh:
            for rec in added:
                fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
    print(f"ingest: {len(added)} added, {skipped} duplicate, {rejected} rejected" + (" (dry run)" if a.dry_run else ""))
    for rec in added:
        v = rec.get("verification", {}).get("status", "-")
        print(f"  {rec['id']}  {rec['attribute']:<15} {rec['source_type']:<17} verify={v}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
