#!/usr/bin/env python3
"""Score every attribute across forecast horizons and publish data/forecasts/oracle.json.

    python3 -I scripts/score_horizons.py [--today YYYY-MM-DD] [--no-ledger]

Method (heuristics, documented so they can be audited and recalibrated):
  * Each signal carries an analyst-coded direction (-1/0/+1). Strength is
    min(1, |delta_pts| / 10) when a measured change exists, otherwise 0.6 (qualitative).
  * Signals are averaged within each source type, then combined with horizon weights
    (data/seasons.json) multiplied by learned multipliers (data/calibration/weights.json).
    momentum = 50 + 50 * weighted mean of direction*strength        (0-100)
  * coverage = share of the horizon's total weight that has at least one signal.
    Below `minCoverage`, or without enough independent upstream (mill/designer) sources
    for 24M and 36M_PLUS (`upstreamMin`), the horizon is INSUFFICIENT: no score is published.
  * Lifecycle stage: DECLINING if momentum < 40; EMERGENT if no runway/retail/search
    evidence exists; PEAK if the measured level >= 25% and change is small or unmeasured;
    RISING if momentum >= 55; otherwise EMERGENT.
  * confidence = 0.5*min(1, distinct sources/4) + 0.3*coverage + 0.2*min(1, (types-1)/2)
  * Rule of Three: a module publishes only with >= 3 non-archive receipts from >= 3
    distinct URLs spanning >= 2 source types; otherwise it is listed under `held`.
Ledger snapshots (data/calibration/ledger.json) are append-only: one per module x season.
"""
from __future__ import annotations

import argparse
import pathlib
import sys
from collections import defaultdict

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import oracle_common as oc  # noqa: E402
from ingest_signals import validate as validate_signal  # noqa: E402

UPSTREAM_FREE = {"RUNWAY_DATA", "RETAIL_TELEMETRY", "SEARCH_VELOCITY"}


def strength(sig: dict) -> float:
    d = sig.get("delta_pts")
    return min(1.0, abs(d) / 10.0) if d is not None else 0.6


def score_horizon(signals: list[dict], weights: dict, mult: dict, min_cov: float, upstream_min: int = 0) -> dict:
    by_type: dict[str, list[float]] = defaultdict(list)
    for s in signals:
        by_type[s["source_type"]].append(s["direction"] * strength(s))
    total_w = sum(weights.values())
    present_w = sum(w for t, w in weights.items() if t in by_type)
    coverage = present_w / total_w if total_w else 0.0
    n_sources = len({s["source_url"] for s in signals})
    n_types = len(by_type)
    confidence = round(0.5 * min(1, n_sources / 4) + 0.3 * coverage + 0.2 * min(1, (n_types - 1) / 2), 2)
    upstream = len({x["source_url"] for x in signals if x["source_type"] in ("TEXTILE_MILL", "DESIGNER_INTENT")})
    if coverage < min_cov or upstream < upstream_min:
        return {"momentum": None, "stage": "INSUFFICIENT", "confidence": confidence, "coverage": round(coverage, 2)}
    num = den = 0.0
    for t, vals in by_type.items():
        w = weights.get(t, 0.0) * mult.get(t, 1.0)
        num += w * (sum(vals) / len(vals))
        den += w
    momentum = round(50 + 50 * (num / den)) if den else 50
    levels = [s["level_pct"] for s in signals if s.get("level_pct") is not None]
    deltas = [abs(s["delta_pts"]) for s in signals if s.get("delta_pts") is not None]
    level = max(levels) if levels else None
    has_market = any(t in UPSTREAM_FREE for t in by_type)
    if momentum < 40:
        stage = "DECLINING"
    elif not has_market:
        stage = "EMERGENT"
    elif level is not None and level >= 25 and (not deltas or max(deltas) < 3):
        stage = "PEAK"
    elif momentum >= 55:
        stage = "RISING"
    else:
        stage = "EMERGENT"
    return {"momentum": momentum, "stage": stage, "confidence": confidence, "coverage": round(coverage, 2)}


def rule_of_three(receipts: list[dict]) -> list[str]:
    errs = []
    if len(receipts) < 3:
        errs.append(f"{len(receipts)} receipts (need 3)")
    if len({r["sourceUrl"] for r in receipts}) < 3:
        errs.append("fewer than 3 distinct source URLs")
    if len({r["type"] for r in receipts}) < 2:
        errs.append("receipts span fewer than 2 source types")
    return errs


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--today")
    ap.add_argument("--no-ledger", action="store_true")
    a = ap.parse_args()
    now = oc.today(a.today)

    cfg = oc.read_json(oc.SEASONS)
    seasons = {s["id"]: s for s in cfg["seasons"]}
    cal = oc.load_weights()
    stream = oc.read_stream()
    bad = [(i, e) for i, sg in enumerate(stream, 1) for e in validate_signal(sg)]
    if bad:
        for i, e in bad[:10]:
            print(f"stream line {i}: {e}", file=sys.stderr)
        print("score_horizons: refusing to score a malformed stream", file=sys.stderr)
        return 1
    by_attr: dict[str, list[dict]] = defaultdict(list)
    for s in stream:
        by_attr[s["attribute"]].append(s)

    modules, held = [], []
    for path in sorted(oc.EDITORIAL.glob("*.json")):
        ed = oc.read_json(path)
        sigs = by_attr.get(ed["attribute"], [])
        receipts = [{
            "id": s["id"], "type": s["source_type"], "sourceName": s["source_name"], "referenceCode": s["reference_code"],
            "metricOrQuote": s["metric_or_quote"], "sourceUrl": s["source_url"],
            "year": (s.get("published_at") or "2026")[:4], "publishedAt": s.get("published_at"),
            "direction": s["direction"], "deltaPts": s.get("delta_pts"), "levelPct": s.get("level_pct"),
            "verification": (s.get("verification") or {}).get("status", "UNCHECKED"),
        } for s in sigs]
        errs = rule_of_three(receipts)
        if errs:
            held.append({"attribute": ed["attribute"], "reason": "; ".join(errs)})
            continue
        horizons = {h: score_horizon(sigs, cfg["weights"][h], cal.get("multipliers", {}), cfg["minCoverage"], cfg.get("upstreamMin", {}).get(h, 0)) for h in cfg["horizons"]}
        hints = [seasons[s]["horizonHint"] for s in ed["seasons"] if s in seasons]
        primary = min(hints, key=cfg["horizons"].index) if hints else "12M"
        ph = horizons[primary]
        label = "INSUFFICIENT EVIDENCE" if ph["momentum"] is None else f"{ph['stage']} // {primary} // MOMENTUM {ph['momentum']}"
        modules.append({**ed, "receipts": receipts, "horizons": horizons, "primaryHorizon": primary,
                        "confidenceScore": f"{label} // CONFIDENCE {ph['confidence']:.2f} // {len(receipts)} SIGNALS"})

    ledger = oc.read_json(oc.LEDGER, {"entries": []})
    known = {e["forecastId"] for e in ledger["entries"]}
    if not a.no_ledger:
        for m in modules:
            for sid in m["seasons"]:
                fid = f"{m['attribute']}:{sid}:{now.isoformat()[:7]}"
                if fid in known:
                    continue
                hz = seasons[sid]["horizonHint"]
                sc = m["horizons"][hz]
                ledger["entries"].append({
                    "forecastId": fid, "attribute": m["attribute"], "horizon": hz, "targetSeasons": [sid],
                    "snapshotDate": now.isoformat(), "predictedStage": sc["stage"], "predictedMomentum": sc["momentum"],
                    "confidenceAtForecast": sc["confidence"], "signalTypes": sorted({r["type"] for r in m["receipts"]}),
                    "windowOpensOn": seasons[sid]["retail"][0], "windowClosesOn": seasons[sid]["retail"][1],
                    "outcome": "PENDING", "outcomeEvidence": None, "closedOn": None})
        oc.write_json(oc.LEDGER, ledger)
    counts = {k: sum(1 for e in ledger["entries"] if e["outcome"] == k) for k in ("PENDING", "HIT", "PARTIAL", "MISS")}
    if not oc.WEIGHTS.exists():
        oc.write_json(oc.WEIGHTS, {"multipliers": {}, "n": {}, "updated": None})

    modules.sort(key=lambda m: m["indexNumber"])
    oc.write_json(oc.ORACLE, {
        "generatedAt": now.isoformat(), "seasons": cfg["seasons"], "horizons": cfg["horizons"], "modules": modules,
        "held": held, "calibration": {**counts, "total": len(ledger["entries"])}, "signalCount": len(stream)})
    print(f"score_horizons: {len(modules)} published, {len(held)} held, ledger {counts}")
    for m in modules:
        row = " ".join(f"{h}={m['horizons'][h]['stage'][:4]}/{m['horizons'][h]['momentum']}" for h in cfg["horizons"])
        print(f"  {m['attribute']:<15} {row}")
    for h in held:
        print(f"  HELD {h['attribute']}: {h['reason']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
