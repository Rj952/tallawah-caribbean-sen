"""Run: python3 tests/news.test.py — checks the news collector's filtering rules offline with a sample feed."""
import importlib.util, pathlib
spec = importlib.util.spec_from_file_location("fn", pathlib.Path(__file__).resolve().parent.parent / "scripts" / "fetch_news.py")
fn = importlib.util.module_from_spec(spec); spec.loader.exec_module(fn)

SAMPLE = b"""<?xml version="1.0"?><rss><channel>
<item><title>Ministry trains 200 shadow teachers for special needs students - Jamaica Gleaner</title><link>https://news.google.com/a1</link><pubDate>Mon, 30 Nov 2026 10:00:00 GMT</pubDate><source url="https://jamaica-gleaner.com">Jamaica Gleaner</source></item>
<item><title>New autism centre opens in Tobago school - Newsday</title><link>https://news.google.com/a2</link><pubDate>Mon, 30 Nov 2026 09:00:00 GMT</pubDate><source url="https://newsday.co.tt">Newsday</source></item>
<item><title>Jamaica Plain school adds special education wing - Boston Globe</title><link>https://news.google.com/a3</link><pubDate>Mon, 30 Nov 2026 08:00:00 GMT</pubDate><source url="https://bostonglobe.com">Boston Globe</source></item>
<item><title>Cricket: Jamaica beat Barbados by five wickets - Observer</title><link>https://news.google.com/a4</link><pubDate>Mon, 30 Nov 2026 07:00:00 GMT</pubDate><source url="https://jamaicaobserver.com">Observer</source></item>
<item><title>CXC extends exam accommodations for candidates with disabilities - Loop</title><link>https://news.google.com/a5</link><pubDate>Sun, 29 Nov 2026 07:00:00 GMT</pubDate><source url="https://loop.com">Loop</source></item>
</channel></rss>"""

items = fn.parse_rss(SAMPLE, "JM")
titles = [i["title"] for i in items]
assert "Ministry trains 200 shadow teachers for special needs students" in titles, titles
assert any(i["country"] == "TT" for i in items), "Tobago should be tagged TT"
assert not any("Jamaica Plain" in t for t in titles), "Jamaica Plain must be excluded"
assert not any("Cricket" in t for t in titles), "off-topic sport must be excluded"
cxc = [i for i in items if i["title"].startswith("CXC")][0]
assert "Exams and access" in cxc["topics"], cxc
assert all(i["url"].startswith("https://") and "T" in i["date"] for i in items)
assert all(" - " not in i["title"][-25:] for i in items), "source suffix stripped"
print(f"news filter tests passed ({len(items)} kept of 5)")
