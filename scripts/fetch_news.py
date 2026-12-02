#!/usr/bin/env python3
"""Tallawah news collector — runs on GitHub Actions every 48 hours. Standard library only; no AI.

Collects recent news headlines about special educational needs and inclusive education in the
12 English-speaking CARICOM countries, keeps only items that pass keyword rules, and writes
assets/data/news.json. Only the headline, source, date and link are stored (no article text).
"""
import json, re, sys, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "data" / "news.json"
KEEP_DAYS, MAX_ITEMS = 60, 150

COUNTRIES = {
    "JM": ("Jamaica", ["jamaica", "jamaican"]),
    "TT": ("Trinidad and Tobago", ["trinidad", "tobago", "t&t"]),
    "BB": ("Barbados", ["barbados", "bajan", "barbadian"]),
    "GY": ("Guyana", ["guyana", "guyanese"]),
    "BS": ("The Bahamas", ["bahamas", "bahamian", "nassau"]),
    "BZ": ("Belize", ["belize", "belizean"]),
    "AG": ("Antigua and Barbuda", ["antigua", "barbuda"]),
    "DM": ("Dominica", ["dominica"]),
    "GD": ("Grenada", ["grenada", "grenadian"]),
    "KN": ("Saint Kitts and Nevis", ["st kitts", "saint kitts", "nevis", "kittitian"]),
    "LC": ("Saint Lucia", ["st lucia", "saint lucia", "lucian"]),
    "VC": ("Saint Vincent and the Grenadines", ["st vincent", "saint vincent", "vincentian", "grenadines", "svg"]),
}
REGIONAL = ["caribbean", "caricom", "oecs", "cxc", "csec", "uwi", "eastern caribbean"]

SEN_TERMS = [
    "special education", "special needs", "special educational", "inclusive education", "inclusion", "disabilit", "disabled",
    "autism", "autistic", "dyslexi", "adhd", "learning difficult", "learning disab", "deaf", "sign language", "blind",
    "visually impaired", "visual impairment", "hearing impair", "cerebral palsy", "down syndrome", "neurodivers",
    "shadow teacher", "special school", "early stimulation", "assistive technolog", "accessib", "intellectual",
]
EDU_TERMS = ["school", "student", "pupil", "teacher", "education", "learn", "class", "child", "exam", "cxc", "pep", "sea ", "university", "college", "ministry"]

# Places that share names with Caribbean countries; drop these.
EXCLUDE = ["jamaica plain", "jamaica, queens", "jamaica, ny", "jamaica, new york", "jamaica estates", "trinidad, colo", "trinidad, ca",
           "dominican republic", "granada", "new grenada", "belize city, florida"]

TOPICS = {
    "Autism": ["autism", "autistic", "asd"],
    "Learning difficulties": ["dyslexi", "learning difficult", "learning disab", "adhd", "dyscalculi"],
    "Deaf and hearing": ["deaf", "hearing", "sign language"],
    "Blind and vision": ["blind", "visual", "braille"],
    "Policy and funding": ["policy", "bill", "act ", "law", "budget", "fund", "minister", "ministry", "government", "parliament"],
    "Teachers and training": ["teacher", "training", "educator", "shadow", "workshop"],
    "Exams and access": ["cxc", "csec", "cape", "pep", "sea ", "exam", "accommodation"],
    "Early years": ["early childhood", "early stimulation", "preschool", "infant", "basic school"],
    "Inclusion and rights": ["inclusive", "inclusion", "rights", "accessib", "discriminat"],
}

SEN_QUERY = '("special education" OR "special needs" OR "inclusive education" OR autism OR dyslexia OR "children with disabilities" OR "students with disabilities" OR deaf OR blind)'


def gnews_url(q):
    return "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": q + " when:14d", "hl": "en-US", "gl": "US", "ceid": "US:en"})


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "TallawahNewsBot/1.0 (+https://github.com/Rj952/tallawah-caribbean-sen)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def norm(s):
    return re.sub(r"\s+", " ", (s or "").lower()).strip()


def has(text, terms):
    return any(t in text for t in terms)


def classify(title, source, query_country):
    t = " " + norm(title) + " "
    if has(t, EXCLUDE):
        return None
    if not has(t, SEN_TERMS):
        return None
    if not (has(t, EDU_TERMS) or has(t, ["autism", "autistic", "dyslexi", "deaf", "blind", "disabilit"])):
        return None
    hay = t + " " + norm(source)
    named = [k for k, (_, words) in COUNTRIES.items() if has(hay, words)]
    country = named[0] if named else query_country
    if country is None and not has(hay, REGIONAL):
        return None
    topics = [name for name, words in TOPICS.items() if has(t, words)] or ["Inclusion and rights"]
    return country or "CAR", topics


def parse_rss(xml_bytes, query_country):
    items = []
    root = ET.fromstring(xml_bytes)
    for it in root.iter("item"):
        title = (it.findtext("title") or "").strip()
        link = (it.findtext("link") or "").strip()
        src_el = it.find("source")
        source = (src_el.text if src_el is not None and src_el.text else "").strip()
        if source and title.endswith(" - " + source):
            title = title[: -len(" - " + source)].strip()
        try:
            date = parsedate_to_datetime(it.findtext("pubDate")).astimezone(timezone.utc)
        except Exception:
            continue
        if not title or not link.startswith("https://"):
            continue
        c = classify(title, source, query_country)
        if not c:
            continue
        country, topics = c
        items.append({"title": title, "source": source or "News", "url": link, "date": date.strftime("%Y-%m-%dT%H:%M:%SZ"), "country": country, "topics": topics})
    return items


def key(item):
    return re.sub(r"[^a-z0-9]", "", item["title"].lower())[:90]


def main():
    now = datetime.now(timezone.utc)
    queries = [(SEN_QUERY + ' "' + name + '"', code) for code, (name, _) in COUNTRIES.items()]
    queries.append((SEN_QUERY + " (Caribbean OR CARICOM OR OECS OR CXC)", None))
    found, errors = [], []
    for q, code in queries:
        try:
            found += parse_rss(fetch(gnews_url(q)), code)
        except Exception as e:  # one failed source must not stop the run
            errors.append(f"{code or 'CAR'}: {e.__class__.__name__}")
        time.sleep(1.5)
    old = []
    if OUT.exists():
        try:
            old = json.loads(OUT.read_text()).get("items", [])
        except Exception:
            old = []
    cutoff = (now - timedelta(days=KEEP_DAYS)).strftime("%Y-%m-%dT%H:%M:%SZ")
    merged = {}
    for it in old + found:
        if it["date"] >= cutoff:
            merged.setdefault(key(it), it)
    items = sorted(merged.values(), key=lambda x: x["date"], reverse=True)[:MAX_ITEMS]
    data = {
        "generated": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "next": (now + timedelta(hours=48)).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "method": "Automated every 48 hours from public news headlines using keyword rules (no AI). Headlines, sources and links only.",
        "newThisRun": len({key(i) for i in found} - {key(i) for i in old}),
        "errors": errors,
        "items": items,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    print(f"{len(found)} matched this run, {data['newThisRun']} new, {len(items)} kept. Errors: {errors or 'none'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
