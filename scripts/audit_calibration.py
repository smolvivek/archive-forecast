#!/usr/bin/env python3
"""Reconcile the calibration ledger with realized evidence and update source weights.

    python3 -I scripts/audit_calibration.py [--today YYYY-MM-DD]

For each PENDING ledger entry whose retail window has closed, look for realized
observations in the stream: signals for the same attribute, of type RUNWAY_DATA /
RETAIL_TELEMETRY / SEARCH_VELOCITY, carrying a measured `delta_pts`, observed on or after
the window opened. Then:
  RISING / EMERGENT predicted -> expects delta > 0     DECLINING -> expects delta < 0
  PEAK -> expects |delta| <= 2
  HIT if met; PARTIAL if the sign is right but weak (or PEAK within 4); otherwise MISS.
No realized evidence -> the entry stays PENDING (nothing is guessed).
Per source type, a smoothed hit rate (hits + 0.5*partials + 1) / (n + 2) becomes a weight
multiplier (rate * 2, clamped to 0.5-1.5) in data/calibration/weights.json, which
score_horizons.py applies on its next run. Closed entries are never re-opened.
"""
from __future__ import annotations

import argparse
import pathlib
import sys
from collections import defaultdict

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import oracle_common as oc  # noqa: E402

REALIZED_TYPES = {"RUNWAY_DATA", "RETAIL_TELEMETRY", "SEARCH_VELOCITY"}


def judge(stage: str, deltas: list[float]) -> str | None:
    if not deltas:
        return None
    d = sum(deltas) / len(deltas)
    if stage in ("RISING", "EMERGENT"):
        return "HIT" if d > 1 else ("PARTIAL" if d > 0 else "MISS")
    if stage == "DECLINING":
        return "HIT" if d < -1 else ("PARTIAL" if d < 0 else "MISS")
    if stage == "PEAK":
        return "HIT" if abs(d) <= 2 else ("PARTIAL" if abs(d) <= 4 else "MISS")
    return None


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--today")
    a = ap.parse_args()
    now = oc.today(a.today)
    ledger = oc.read_json(oc.LEDGER, {"entries": []})
    stream = oc.read_stream()
    closed_now = 0
    for e in ledger["entries"]:
        if e["outcome"] != "PENDING" or e["windowClosesOn"] > now.isoformat():
            continue
        deltas = [s["delta_pts"] for s in stream
                  if s["attribute"] == e["attribute"] and s["source_type"] in REALIZED_TYPES
                  and s.get("delta_pts") is not None and s["observed_at"] >= e["windowOpensOn"]]
        verdict = judge(e["predictedStage"], deltas)
        if verdict:
            e.update(outcome=verdict, outcomeEvidence={"meanDeltaPts": round(sum(deltas) / len(deltas), 2), "signals": len(deltas)}, closedOn=now.isoformat())
            closed_now += 1

    stats: dict[str, list[float]] = defaultdict(lambda: [0.0, 0])
    for e in ledger["entries"]:
        credit = {"HIT": 1.0, "PARTIAL": 0.5, "MISS": 0.0}.get(e["outcome"])
        if credit is None:
            continue
        for t in e.get("signalTypes", []):
            stats[t][0] += credit
            stats[t][1] += 1
    mult = {t: round(min(1.5, max(0.5, 2 * (h + 1) / (n + 2))), 2) for t, (h, n) in stats.items()}
    oc.write_json(oc.LEDGER, ledger)
    oc.write_json(oc.WEIGHTS, {"multipliers": mult, "n": {t: v[1] for t, v in stats.items()}, "updated": now.isoformat()})
    counts = {k: sum(1 for e in ledger["entries"] if e["outcome"] == k) for k in ("PENDING", "HIT", "PARTIAL", "MISS")}
    nxt = min((e["windowClosesOn"] for e in ledger["entries"] if e["outcome"] == "PENDING"), default=None)
    print(f"audit_calibration: {closed_now} closed this run; ledger {counts}; next window closes {nxt}")
    print(f"  weight multipliers: {mult or 'all 1.0 (no closed outcomes yet)'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
