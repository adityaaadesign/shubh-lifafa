"""Builds the real site from the design pages: python design/build-site.py  ->  site/
Landing and guest pages go as they are. The couple boards lose their notes and phone frames, and get app.css and app.js.
Everything in site/ is made here, so change the pages in design/ and run this again."""
import json, re, shutil
from pathlib import Path
D = Path(__file__).parent; S = D.parent / "site"
# It only writes files and never deletes any, so a file no page uses any more stays until someone removes it.

def board(name):
    t = (D / "screens" / f"{name}.html").read_text(encoding="utf-8")
    return re.sub(r'<script type="module">.*?</script>\n?', "", t, flags=re.S)
def screens(t, rename={}):
    out = []
    for fid, inner in re.findall(r'<figure id="(\w+)"[^>]*>(.*?)</figure>', t, flags=re.S):
        inner = re.sub(r"<figcaption>.*?</figcaption>", "", inner, flags=re.S); inner = re.sub(r'<p class="tag">.*?</p>|<div class="arrow.*?</div>', "", inner, flags=re.S)
        inner = "\n".join(l for l in inner.split("\n") if l.strip() and not l.strip().startswith('<div class="status"'))
        out.append((rename.get(fid, fid), inner))
    return out
def section(l, keep): return "\n".join(f'<section class="screen" id="{i}">\n{x}\n</section>' for i, x in l if i in keep)
def svg(t): m = re.search(r'<body>\s*(<svg width="0".*?</defs>\s*</svg>)', t, flags=re.S); return m[1] if m else ""
HEAD = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">\n<meta name="robots" content="noindex">\n<meta name="format-detection" content="telephone=no">\n<meta name="theme-color" content="%s">\n<link rel="icon" href="../art/looks/a-seal.webp">'
def bar(here): return '<nav class="couple-bar" aria-label="Your envelope"><b lang="hi">शुभ लिफ़ाफ़ा</b>' + "".join(f"<a {a}>{t}</a>" for a, t in here) + '<a data-guest target="_blank" rel="noopener" href="guest.html">What guests see</a></nav>'
def page(app, title, css, style, defs, nav, body, scripts, extra=""):
    links = "\n".join(f'<link rel="stylesheet" href="../system/{c}.css">' for c in ["components", "board", *css, "app"])
    return f"""<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n{HEAD % "#12301F"}\n<title>{title}: Shubh Lifafa</title>\n{links}\n<style>{style}</style>\n</head>\n<body class="couple" data-app="{app}">\n{defs}\n{nav}\n<main>\n{body}\n</main>\n{extra}\n<script src="../system/couple.js"></script>\n<script>window.LIFAFA = LifafaCouple.current();</script>\n{scripts}\n<script src="../system/app.js"></script>\n</body>\n</html>\n"""
def js(*n): return "\n".join(f'<script src="{x}"></script>' for x in n)
style = lambda t: re.search(r"<style>(.*?)</style>", t, flags=re.S)[1]

def main():
    S.mkdir(exist_ok=True)
    out = {}
    icon = '<link rel="icon" href="../art/looks/a-seal.webp">\n</head>'
    out["landing"] = (D / "screens/landing.html").read_text(encoding="utf-8").replace("couple-setup.html#c6", "couple-setup.html#signin").replace("</head>", '<meta name="robots" content="noindex">\n' + icon, 1)
    out["guest"] = (D / "screens/guest.html").read_text(encoding="utf-8").replace("</head>", icon, 1)
    t = board("couple-setup"); out["couple-setup"] = page("setup", "Make your envelope", [], style(t) if "<style>" in t else "", svg(t), "", section(screens(t), ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"]), js("../system/qr-make.js"))
    t = board("poster-maker"); nav = [('href="ledger.html"', "Shagun list"), ('href="ledger.html#lsdesk"', "People and Excel"), ('href="#desk" data-to="desk" data-on="desk p1b p3"', "Poster")]
    out["poster-maker"] = page("poster", "Your poster", ["poster"], style(t), svg(t), bar(nav), section(screens(t), ["p1", "p2", "p3", "p1b", "p2b", "desk"]), js("../system/qr-make.js", "../system/hindi.js", "../system/poster-art.js", "poster-maker.js"), '<div class="print-only" aria-hidden="true"><div data-poster="current"></div></div>')
    t, u = board("ledger"), board("share-and-save"); nav = [('href="#desk" data-to="desk" data-on="desk"', "Shagun list"), ('href="#lsdesk" data-to="lsdesk" data-on="lsdesk"', "People and Excel"), ('href="poster-maker.html"', "Poster")]
    out["ledger"] = page("ledger", "Your shagun", ["ledger", "share"], "", svg(t), bar(nav), section(screens(t), ["l1", "l2", "l3", "desk"]) + "\n" + section(screens(u, {"desk": "lsdesk"}), ["h1", "h2", "h3", "h3b", "e1", "lsdesk"]), js("ledger.js", "../system/ledger-xlsx.js", "share-and-save.js"))
    for n, t in out.items(): (S / f"{n}.html").write_text(t, encoding="utf-8", newline="")
    shutil.copy(S / "landing.html", S / "index.html")
    for n in ["guest.js", "ledger.js", "share-and-save.js", "poster-maker.js"]: shutil.copy(D / "screens" / n, S / n)
    # Only the sample couple goes online, with an ID that no bank uses, so nobody can pay a stranger by mistake.
    (S / "guest-sample.js").write_text('window.GUEST_SAMPLES = ' + json.dumps({"ananya-rohan": {"names": ["Ananya", "Rohan"], "date": "14 February 2027", "place": "Jaipur", "upi": "sample@notabank", "thanks": "Thank you for blessing our first home.", "goal": {"title": "Our first home", "at": 62, "perPercent": 500}}}) + ";\n", encoding="utf-8")
    # Copy only the styles, scripts, pictures and fonts these pages ask for.
    todo = [S / p for p in [f"{n}.html" for n in out] + ["guest.js", "ledger.js", "share-and-save.js", "poster-maker.js"]]; seen = set()
    want = {f"art/looks/{k}-{x}.webp" for k in "abcd" for x in ("poster", "ground", "centre")} | {"art/looks/w-pad.webp", "art/looks/w-gold.webp"} | {f"art/pieces/{p.name}" for p in (D / "art/pieces").glob("arch-*.webp")} | {f"art/upi/{p.name}" for p in (D / "art/upi").glob("*.svg")}
    def take(rel):
        src = D / rel
        if rel in seen or not src.is_file() or rel.startswith("screens/"): return
        seen.add(rel); dst = S / rel; dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy(src, dst)
        if src.suffix in (".css", ".js"): follow(src.read_text(encoding="utf-8"), Path(rel).parent)
    def follow(t, at):
        for m in re.findall(r"""["'(]((?:\.\./|[\w-]+/)*[\w.-]+\.(?:css|js|webp|png|jpg|svg|woff2?|ttf))["')?#]""", t):
            p = (D / at / m).resolve()
            if p.is_relative_to(D.resolve()): take(p.relative_to(D.resolve()).as_posix())
    for f in todo: follow(f.read_text(encoding="utf-8"), Path("screens"))
    for w in want: take(w)
    (S / "vercel.json").write_text(json.dumps({"cleanUrls": True, "trailingSlash": False, "redirects": [{"source": "/heroes", "destination": "/", "permanent": False}], "headers": [{"source": "/(.*)", "headers": [{"key": "X-Robots-Tag", "value": "noindex"}, {"key": "X-Content-Type-Options", "value": "nosniff"}, {"key": "Referrer-Policy", "value": "no-referrer"}]}, {"source": "/(art|system/fonts.*)/(.*)", "headers": [{"key": "Cache-Control", "value": "public, max-age=86400"}]}]}, indent=2), encoding="utf-8")
    files = [p for p in S.rglob("*") if p.is_file()]; print(len(files), "files,", round(sum(p.stat().st_size for p in files) / 1e6, 1), "MB")
main()
