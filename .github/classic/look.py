#!/usr/bin/env python3
"""Gives every inner page the classic look of the home page.

What it does to a page (once; running it again changes nothing):
  * links /assets/classic/pages.css and marks <html> with the kind of page (post, list, store, info)
  * swaps the old top bar for the home page's header, or tidies the name in a country page's own header
  * adds each guide's own picture to the guide lists
On every page, home page included, it also:
  * describes pictures that have an empty alt text, using the name written next to them
  * loads shop photos at the size they are shown instead of full size, which is much faster
It never touches article text, prices, affiliate links, titles or structured data.
The "Product carousel" workflow runs it after every push, so new blog posts get the look too.
To change the look, edit assets/classic/pages.css. Help: https://docs.github.com/en/actions
"""
import hashlib, html, pathlib, re, sys

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
UK = "buybeststores.uk" in (ROOT / "sitemap.xml").read_text(encoding="utf-8", errors="ignore")[:600]
MARK = "<!-- classic-look -->"
FONTS = ("caslon", "hanken") if UK else ("bodoni", "instrument")
HEAD = (MARK + "".join(f'<link rel="preload" href="/assets/classic/{f}.woff2" as="font" type="font/woff2" crossorigin>' for f in FONTS)
        + '<link rel="stylesheet" href="/assets/classic/pages.css?v=@V@">')
VER = hashlib.sha1((ROOT / "assets/classic/pages.css").read_bytes()).hexdigest()[:8]  # new number when the style changes
if UK:
    BAR = ('<header class="cl-bar"><nav aria-label="Shop"><a href="/#iphones">Phones</a><a href="/#gaming">Gaming</a>'
           '<a href="/#gsx-pchub-uk">Computers</a><a href="/#smart-fitness">Fitness</a></nav><a class="cl-logo" href="/">SmartTech</a>'
           '<nav aria-label="Services"><a href="/repairs/">Repairs</a><a href="/sell-your-device/">Sell a device</a>'
           '<a href="/blog/">Guides</a><a href="/contact/">Contact</a></nav></header>')
else:
    BAR = ('<header class="cl-bar"><a class="cl-logo" href="/">BuyBestStore</a><nav aria-label="Main"><a href="/#countries">Storefronts</a>'
           '<a href="/#products">Across Europe</a><a href="/blog/">Guides</a><a href="/about/">About</a><a href="/faq/">Help</a>'
           '<a href="/contact/">Contact</a></nav></header>')
FOOT = ('<footer class="fs-footer"><div class="fs-strip"><p class="cl-flinks"><a href="/">Home</a><a href="/blog/">Guides</a><a href="/about/">About</a>'
        '<a href="/contact/">Contact</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/affiliate-disclosure/">Affiliate disclosure</a></p></div>'
        '<p class="fs-disclosure">Affiliate disclosure: some links on this site are affiliate links. If you buy through them, we may earn a commission at no extra cost to you.</p>@BADGE@</footer>')
FULL_ONLY = {"1257824", "1257954", "1263143", "1243163"}  # shop photos with no small copy (checked Dec 31, 2026)
STORES = {"de", "at", "cz", "sk", "hu", "ro", "pl", "fr", "sp", "uk", "us", "uae"}
NO_LOOK = {"index.html", "images/gaming/index.html"}  # own design: only the picture fixes apply


# City photos behind the country pages, free to use: https://unsplash.com/license (also set in pages.css)
CITY = {m[1]: "".join(f'<link rel="preload" as="image" href="{u}" media="{q}" fetchpriority="high">' for u, q in
                      ((m[2].replace("w=1900", "w=900").replace("&", "&amp;"), "(max-width:640px)"), (m[2].replace("&", "&amp;"), "(min-width:641px)")))
        for m in re.finditer(r'html\.st-(\w+)\{--pic:url\("([^"]+w=1900[^"]*)"', (ROOT / "assets/classic/pages.css").read_text())}


def kind(rel):
    p = rel.split("/")
    if not UK and p[0] in STORES and len(p) == 2:
        return "cl-store st-" + p[0]
    if "blog" in p:
        return "cl-list" if p[-1] == "index.html" else "cl-post"
    return "cl-info"


def picture(post):
    """The guide's own share picture, if it is hosted on this site or Unsplash."""
    try:
        s = post.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        return ""
    m = re.search(r'<meta[^>]*property="og:image"[^>]*content="([^"]+)"', s) or re.search(r'<meta[^>]*content="([^"]+)"[^>]*property="og:image"', s)
    u = re.sub(r"^https://buybeststores?\.(?:com|uk)", "", m[1]) if m else ""
    if u.startswith("/images/blog/") and (ROOT / u.split("?")[0].lstrip("/")).exists():
        return small(u)
    if "images.unsplash.com" in u:
        return u.split("?")[0] + "?w=640&amp;h=400&amp;fit=crop&amp;q=70&amp;auto=format"
    return u if u.startswith("https://") and "og-image" not in u else ""


def small(u):
    """A 640 px copy of a guide picture (about 25 KB instead of 100+). Made once, when Pillow is installed."""
    src = ROOT / u.split("?")[0].lstrip("/")
    out = src.parent / "small" / (src.stem + ".webp")
    if not out.exists():
        try:
            from PIL import Image, ImageOps
            out.parent.mkdir(exist_ok=True)
            ImageOps.fit(Image.open(src).convert("RGB"), (640, 400)).save(out, quality=72, method=6)
        except ImportError:
            return u
    return "/" + out.relative_to(ROOT).as_posix()


def pictures(s):
    """Right-sized shop photos and a description on every picture."""
    def one(m):
        t = m[0]
        # Lunzo keeps a 512 px copy of nearly every photo. If one is missing, the browser falls back to the full one.
        o = re.search(r'src="(https://cdn\.lunzo\.cz/content/images/product/)original/((?:[^"]*_)?(\d+)\.\w+)"', t)
        if o and o[3] not in FULL_ONLY and "onerror" not in t:
            t = t.replace(o[0], f'src="{o[1]}list/{o[3]}.jpg" onerror="this.onerror=null;this.src=\'{o[1]}original/{o[2]}\'"')
        u = re.search(r'src="(https://cdn\.shopify\.com/[^"]*)"', t)
        if u and not re.search(r"[?&;]width=", u[1]):
            w = 1200 if "fetchpriority" in t else 480
            t = t.replace(u[1], u[1] + ("&amp;" if "?" in u[1] else "?") + f"width={w}")
        if 'alt=""' in t:
            n = re.match(r"(?s)\s*(?:</span>\s*)?(?:<a [^>]*>\s*)?(?:<(?:b|strong|span|h3)\b[^>]*>)?\s*([^<]+)<", s[m.end():m.end() + 900])
            if n and n[1].strip():
                t = t.replace('alt=""', 'alt="' + html.escape(html.unescape(n[1].strip())) + '"')
        if "/images/blog/" in t and "fetchpriority" not in t and 'width="800"' in t:
            t = re.sub(r'src="(/images/blog/[^"/]+\.jpe?g)"', lambda k: f'src="{small(k[1])}"', t)
        return t
    return re.sub(r"<img\b[^>]*>", one, s)


def thumbs(s, page):
    def add(m):
        slug = m[2].split("#")[0].rstrip("/").split("/")[-1].replace(".html", "")
        pic = picture(page.parent / (slug + ".html"))
        return f'{m[1]}<img class="cl-th" src="{pic}" alt="" width="640" height="400" loading="lazy" decoding="async">{m[0][len(m[1]):]}' if pic else m[0]
    return re.sub(r'(<li>\s*)(?=<a )<a [^>]*?href="([^"]+)"', add, s)


def restyle(s, rel, page):
    if MARK not in s:
        k = kind(rel)
        s = re.sub(r"<html\b([^>]*)>", lambda m: f'<html class="cl {k}"{m[1]}>', s, count=1, flags=re.I)
        s = re.sub(r'<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', "", s)
        s = re.sub(r"@import url\(https://fonts\.googleapis[^)]*\);", "", s)
        if 'name="viewport"' not in s:
            s = re.sub(r"(<head\b[^>]*>)", r'\1<meta name="viewport" content="width=device-width,initial-scale=1">', s, count=1, flags=re.I)
        if not re.search(r"<meta[^>]*charset", s, re.I):  # without it "·" and "–" show as broken letters
            s = re.sub(r"(<head\b[^>]*>)", r'\1<meta charset="utf-8">', s, count=1, flags=re.I)
        i = s.lower().index("</head>")
        s = s[:i] + HEAD + (CITY.get(rel.split("/")[0], "") if k.startswith("cl-store") else "") + "\n" + s[i:]
        s = re.sub(r"BUYBEST <em>STORE</em>", "BuyBestStore", s)
        b = s.lower().index("<body")
        head = re.compile(r'(?s)(?:<div class="notice">.*?</div>\s*)?<header\b.*?</header>')
        m = head.search(s, b)
        if m and re.search(r'class="brand"', m[0]) and not re.search(r'class="wrap head"', m[0]):
            pass  # a country page: it keeps its own menu in its own language
        elif m:
            s = s[:m.start()] + BAR + s[m.end():]
        else:
            j = s.index(">", b) + 1
            s = s[:j] + BAR + s[j:]
        if "<footer" not in s.lower():  # a few old guides have none: add one, with the badge inside it
            badge = re.search(r'(?s)<!-- gs-powered-by --><div class="gs-powered-by".*?</a></div>', s)
            foot = FOOT.replace("@BADGE@", badge[0] if badge else "")
            if badge:
                s = s[:badge.start()] + foot + s[badge.end():]
            else:
                j = s.lower().rindex("</body>")
                s = s[:j] + foot + s[j:]
    s = re.sub(r"(/assets/classic/pages\.css\?v=)[^\"]*", r"\g<1>" + VER, s)
    if "blog/index.html" in rel:
        s = thumbs(s, page)
    return s


def main():
    n = 0
    for p in sorted(ROOT.rglob("*.html")):
        rel = p.relative_to(ROOT).as_posix()
        if rel.startswith((".", "node_modules/")) or re.match(r"google[0-9a-f]+\.html$", rel):
            continue
        s = p.read_text(encoding="utf-8", errors="ignore")
        low = s.lower()
        if "</head>" not in low or "<body" not in low or 'http-equiv="refresh"' in low:
            continue
        t = pictures(s if rel in NO_LOOK else restyle(s, rel, p))
        if t != s:
            p.write_text(t, encoding="utf-8")
            n += 1
    print("pages updated:", n)


if __name__ == "__main__":
    main()
