"""Shared paths and helpers for the Oracle pipeline (stdlib only)."""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
STREAM = DATA / "signals" / "stream.jsonl"
SEASONS = DATA / "seasons.json"
EDITORIAL = DATA / "editorial"
ORACLE = DATA / "forecasts" / "oracle.json"
LEDGER = DATA / "calibration" / "ledger.json"
WEIGHTS = DATA / "calibration" / "weights.json"

CATEGORIES = {"PRINT", "SILHOUETTE", "FABRIC", "COLOR", "STYLING"}
SOURCE_TYPES = {"RUNWAY_DATA", "TEXTILE_MILL", "DESIGNER_INTENT", "RETAIL_TELEMETRY", "SEARCH_VELOCITY", "EDITORIAL"}
AUDIENCES = {"WOMEN", "MEN", "ALL"}
GENRES = {"STREETWEAR", "EVERYDAY WEAR", "OUTDOOR & UTILITY", "AIRPORT FASHION", "GYM & RECOVERY", "WORK & CAFE", "NIGHT OUT", "WEEKEND STREET"}
HORIZONS = ["6M", "12M", "24M", "36M_PLUS"]


def today(override: str | None = None) -> dt.date:
    return dt.date.fromisoformat(override) if override else dt.date.today()


def read_json(path: pathlib.Path, default=None):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: pathlib.Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def read_stream() -> list[dict]:
    if not STREAM.exists():
        return []
    return [json.loads(line) for line in STREAM.read_text(encoding="utf-8").splitlines() if line.strip()]


def norm(text: str) -> str:
    """Normalise quotes, dashes and whitespace so verbatim checks survive typography."""
    text = text.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    text = text.replace("–", "-").replace("—", "-").replace(" ", " ")
    return re.sub(r"\s+", " ", text).strip().lower()


def signal_key(sig: dict) -> str:
    raw = "|".join([sig["attribute"], sig["source_url"], norm(sig["metric_or_quote"])])
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()


def load_weights() -> dict:
    return read_json(WEIGHTS, {"multipliers": {}, "n": {}, "updated": None})
