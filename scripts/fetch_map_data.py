#!/usr/bin/env python3
"""Tallawah map data — runs on GitHub Actions every 48 hours. Standard library only; no AI.

Downloads SDG indicator 4.a.1(d) — proportion of schools with access to adapted infrastructure and
materials for students with disabilities (series SE_INF_DSBL, UNESCO Institute for Statistics via the
UN SDG Global Database) — and keeps the latest value per country and education level.
Writes assets/data/map.json. If the download fails, the previous file is kept unchanged.
"""
import json, sys, urllib.parse, urllib.request
from datetime import datetime, timezone
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "data" / "map.json"
API = "https://unstats.un.org/sdgapi/v1/sdg/Series/Data"
SERIES = "SE_INF_DSBL"
LEVELS = {"PRIMAR": "Primary", "LOWSEC": "Lower secondary", "UPPSEC": "Upper secondary"}


def get(page):
    url = API + "?" + urllib.parse.urlencode({"seriesCode": SERIES, "page": page, "pageSize": 2000})
    req = urllib.request.Request(url, headers={"User-Agent": "TallawahMapBot/1.0 (+https://github.com/Rj952/tallawah-caribbean-sen)", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def level_of(rec):
    dims = rec.get("dimensions") or {}
    for v in dims.values():
        if isinstance(v, str) and v.upper() in LEVELS:
            return v.upper()
        if isinstance(v, str):
            low = v.lower()
            for code, name in LEVELS.items():
                if low == name.lower():
                    return code
    return None


def build(records):
    out = {code: {} for code in LEVELS}
    for rec in records:
        lvl = level_of(rec)
        try:
            m49 = str(int(rec.get("geoAreaCode")))
            val = float(rec.get("value"))
            year = int(float(rec.get("timePeriodStart")))
        except (TypeError, ValueError):
            continue
        if lvl is None or not (0 <= val <= 100):
            continue
        cur = out[lvl].get(m49)
        if cur is None or year > cur["y"]:
            out[lvl][m49] = {"v": round(val, 1), "y": year, "n": rec.get("geoAreaName", "")}
    return out


def main():
    try:
        first = get(1)
        records = list(first.get("data") or [])
        for p in range(2, int(first.get("totalPages") or 1) + 1):
            records += get(p).get("data") or []
    except Exception as e:
        print(f"Download failed ({e.__class__.__name__}); keeping previous map data.")
        return 0
    levels = build(records)
    if not any(levels.values()):
        print("No usable records; keeping previous map data.")
        return 0
    data = {
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "indicator": "SDG 4.a.1(d): Proportion of schools with access to adapted infrastructure and materials for students with disabilities (%)",
        "series": SERIES,
        "source": "UNESCO Institute for Statistics via the UN SDG Global Database (unstats.un.org/sdgs/dataportal)",
        "levels": LEVELS,
        "data": levels,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
    print("Countries with data:", {LEVELS[k]: len(v) for k, v in levels.items()})
    return 0


if __name__ == "__main__":
    sys.exit(main())
