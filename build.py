"""Builds dist/tallawah-standalone.html: one file, fonts and scripts inlined, runs offline from a USB stick."""
import base64, re, pathlib
root = pathlib.Path(__file__).parent
html = (root / "index.html").read_text()
css = (root / "assets/css/tallawah.css").read_text()
def font(m):
    data = base64.b64encode((root / "assets/fonts" / m.group(1)).read_bytes()).decode()
    return f'url("data:font/woff2;base64,{data}")'
css = re.sub(r'url\("\.\./fonts/([^"]+)"\)', font, css)
html = html.replace('<link rel="stylesheet" href="assets/css/tallawah.css">', f"<style>{css}</style>")
html = re.sub(r'<link rel="(manifest|icon)"[^>]*>\n', "", html)
icon = base64.b64encode((root / "assets/icon.svg").read_bytes()).decode()
html = html.replace("<title>", f'<link rel="icon" href="data:image/svg+xml;base64,{icon}">\n<title>')
for src in re.findall(r'<script src="([^"]+)"></script>', html):
    js = (root / src).read_text().replace("</script", "<\\/script")
    html = html.replace(f'<script src="{src}"></script>', f"<script>{js}</script>")
# Inline code needs 'unsafe-inline'; outside connections stay blocked.
html = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>',
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; font-src data:; img-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">', html)
(root / "dist").mkdir(exist_ok=True)
(root / "dist/tallawah-standalone.html").write_text(html)
print("built", len(html) // 1024, "KB")
