#!/usr/bin/env python3
"""Query The Met and V&A open APIs for a trend keyword.

Usage:
    python3 -I scripts/fetch_museum_archives.py "polka dot" [--limit 6] [--out raw/dots.json]

Only objects that carry a real image are kept. Met objects must also be flagged
isPublicDomain. Results are printed (or written) as JSON; nothing is invented —
every field is copied from the API response.
"""
from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.parse
import urllib.request

MET_SEARCH = "https://collectionapi.metmuseum.org/public/collection/v1.1/search"
MET_OBJECT = "https://collectionapi.metmuseum.org/public/collection/v1/objects/{}"
VAM_SEARCH = "https://api.vam.ac.uk/v2/objects/search"
VAM_IIIF = "https://framemark.vam.ac.uk/collections/{}/full/!1200,1200/0/default.jpg"
UA = "archive-forecast-pipeline/0.1"


def get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.load(resp)


def fetch_met(keyword: str, limit: int, department: str | None) -> list[dict]:
    params = {"hasImages": "true", "isPublicDomain": "true", "q": keyword, "offset": "0", "limit": str(limit * 4)}
    if department:
        params["departmentId"] = department
    data = get_json(f"{MET_SEARCH}?{urllib.parse.urlencode(params)}")
    out: list[dict] = []
    for object_id in (data.get("objectIDs") or [])[: limit * 4]:
        if len(out) >= limit:
            break
        try:
            obj = get_json(MET_OBJECT.format(object_id))
        except Exception as exc:  # noqa: BLE001 - skip individual failures, keep going
            print(f"met {object_id}: {exc}", file=sys.stderr)
            continue
        if not obj.get("isPublicDomain") or not obj.get("primaryImage"):
            continue
        out.append(
            {
                "institution": "The Metropolitan Museum of Art",
                "objectId": obj["objectID"],
                "title": obj.get("title", ""),
                "date": obj.get("objectDate", ""),
                "accessionNumber": obj.get("accessionNumber", ""),
                "department": obj.get("department", ""),
                "culture": obj.get("culture", ""),
                "artist": obj.get("artistDisplayName", ""),
                "medium": obj.get("medium", ""),
                "creditLine": obj.get("creditLine", ""),
                "imageUrl": obj["primaryImage"],
                "objectUrl": obj.get("objectURL", ""),
            }
        )
        time.sleep(0.15)
    return out


def fetch_vam(keyword: str, limit: int) -> list[dict]:
    params = {"q": keyword, "images_exist": "1", "page_size": str(limit * 2)}
    data = get_json(f"{VAM_SEARCH}?{urllib.parse.urlencode(params)}")
    out: list[dict] = []
    for rec in data.get("records", []):
        image_id = rec.get("_primaryImageId")
        if not image_id or not rec.get("accessionNumber"):
            continue
        out.append(
            {
                "institution": "Victoria and Albert Museum",
                "objectId": rec.get("systemNumber", ""),
                "title": rec.get("_primaryTitle") or rec.get("objectType", ""),
                "date": rec.get("_primaryDate", ""),
                "accessionNumber": rec.get("accessionNumber", ""),
                "artist": (rec.get("_primaryMaker") or {}).get("name", ""),
                "place": rec.get("_primaryPlace", ""),
                "imageUrl": VAM_IIIF.format(image_id),
                "objectUrl": f"https://collections.vam.ac.uk/item/{rec.get('systemNumber', '')}/",
            }
        )
        if len(out) >= limit:
            break
    return out


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("keyword")
    parser.add_argument("--limit", type=int, default=6)
    parser.add_argument("--department", help="Met departmentId (e.g. 8 = Costume Institute)")
    parser.add_argument("--out", help="write JSON here instead of stdout")
    args = parser.parse_args()

    result = {
        "keyword": args.keyword,
        "met": fetch_met(args.keyword, args.limit, args.department),
        "vam": fetch_vam(args.keyword, args.limit),
    }
    payload = json.dumps(result, indent=2, ensure_ascii=False)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as fh:
            fh.write(payload + "\n")
        print(f"wrote {args.out}: {len(result['met'])} Met, {len(result['vam'])} V&A", file=sys.stderr)
    else:
        print(payload)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
