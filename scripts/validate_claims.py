#!/usr/bin/env python3
"""Fail the build if the published Oracle breaks the proof or imagery rules.

Checks (data/forecasts/oracle.json and data/signals/stream.jsonl):
  * every stream record is schema-valid and has an https source URL
  * every published module has >= 3 receipts from >= 3 distinct URLs spanning >= 2 source types
  * every receipt has sourceName, referenceCode, metricOrQuote and sourceUrl
  * every look hero image exists in public/ under /images/looks/ (contemporary photography
    only: museum images may appear solely in the trivia drawer), has a photographer credit,
    a source URL, 3 styling rules, valid genre tags, and 1+ hotspots inside 0-100
  * no horizon is scored (non-null momentum) without enough coverage
Run `python3 -I scripts/score_horizons.py` first; `npm run build` does both.
"""
from __future__ import annotations

import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import oracle_common as oc  # noqa: E402
from ingest_signals import validate as validate_signal  # noqa: E402

PUBLIC = oc.ROOT / "public"


def main() -> int:
    errs: list[str] = []
    for i, sig in enumerate(oc.read_stream(), 1):
        for e in validate_signal(sig):
            errs.append(f"stream line {i}: {e}")
    payload = oc.read_json(oc.ORACLE)
    if not payload:
        print("data/forecasts/oracle.json missing: run scripts/score_horizons.py", file=sys.stderr)
        return 1
    contemporary = 0
    for m in payload["modules"]:
        slug = m["slug"]
        rec = m["receipts"]
        if len(rec) < 3:
            errs.append(f"{slug}: {len(rec)} receipts, need >= 3")
        if len({r["sourceUrl"] for r in rec}) < 3:
            errs.append(f"{slug}: fewer than 3 distinct source URLs")
        if len({r["type"] for r in rec}) < 2:
            errs.append(f"{slug}: receipts span fewer than 2 source types")
        for r in rec:
            for k in ("sourceName", "referenceCode", "metricOrQuote", "sourceUrl"):
                if not str(r.get(k, "")).strip():
                    errs.append(f"{slug}/{r['id']}: missing {k}")
        for g in m["genres"]:
            if g not in oc.GENRES:
                errs.append(f"{slug}: unknown genre {g!r}")
        if not m["looks"]:
            errs.append(f"{slug}: no looks")
        for lk in m["looks"]:
            lid = lk["id"]
            if not lk["heroImageUrl"].startswith("/images/looks/"):
                errs.append(f"{lid}: hero image must be a contemporary photo under /images/looks/")
            elif not (PUBLIC / lk["heroImageUrl"].lstrip("/")).exists():
                errs.append(f"{lid}: missing file {lk['heroImageUrl']}")
            else:
                contemporary += 1
            for k in ("photographerCredit", "photoSourceUrl", "license"):
                if not lk.get(k):
                    errs.append(f"{lid}: missing {k}")
            if len(lk["howToCarryIt"]) != 3:
                errs.append(f"{lid}: needs exactly 3 styling rules")
            if not lk["hotspots"]:
                errs.append(f"{lid}: needs hotspots")
            for h in lk["hotspots"]:
                if not (0 <= h["xPercent"] <= 100 and 0 <= h["yPercent"] <= 100):
                    errs.append(f"{lid}: hotspot {h['number']} outside 0-100")
            for g in lk["genres"]:
                if g not in oc.GENRES:
                    errs.append(f"{lid}: unknown genre {g!r}")
        for hz, sc in m["horizons"].items():
            if sc["momentum"] is not None and sc["coverage"] < 0.30:
                errs.append(f"{slug}/{hz}: scored below minimum coverage")
    if errs:
        print("Oracle validation FAILED:", file=sys.stderr)
        for e in errs:
            print(f"  - {e}", file=sys.stderr)
        return 1
    print(f"validated {len(payload['modules'])} modules, {contemporary} contemporary hero looks, {payload['signalCount']} signals: Rule of Three holds")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
