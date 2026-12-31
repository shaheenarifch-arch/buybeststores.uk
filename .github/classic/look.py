#!/usr/bin/env python3
"""Gives every inner page the classic look of the home page.

What it does to a page (once; running it again changes nothing):
  * links /assets/classic/pages.css and marks <html> with the kind of page (post, list, store, info)
  * swaps the old top bar for the home page's header, or tidies the name in a country page's own header
  * adds each guide's own picture to the guide lists
It never touches the home page, article text, prices, affiliate links, titles or structured data.
The "Product carousel" workflow runs it after every push, so new blog posts get the look too.
To change the look, edit assets/classic/pages.css. Help: https://docs.github.com/en/actions
"""
import pathlib, re, sys

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
UK = "buybeststores.uk" in (ROOT / "sitemap.xml").read_text(encoding="utf-8", errors="ignore")[:600]
MARK = "<!-- classic-look -->"
FONTS = ("caslon", "hanken") if UK else ("bodoni", "instrument")
HEAD = (MARK + "".join(f'<link rel="preload" href="/assets/classic/{f}.woff2" as="font" type="font/woff2" crossorigin>' for f in FONTS)
        + '<link rel="stylesheet" href="/assets/classic/pages.css?v=1">')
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
STORES = {"de", "at", "cz", "sk", "hu", "ro", "pl", "fr", "sp", "uk", "us", "uae"}
SKIP = {"index.html", "images/gaming/index.html"}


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
        return u
    return u if "images.unsplash.com" in u else ""


def thumbs(s, page):
    def add(m):
        slug = m[2].split("#")[0].rstrip("/").split("/")[-1].replace(".html", "")
        pic = picture(page.parent / (slug + ".html"))
        return f'{m[1]}<img class="cl-th" src="{pic}" alt="" width="240" height="150" loading="lazy" decoding="async">{m[0][len(m[1]):]}' if pic else m[0]
    return re.sub(r'(<li>\s*)(?=<a )<a [^>]*?href="([^"]+)"', add, s)


def restyle(s, rel, page):
    if MARK not in s:
        k = kind(rel)
        s = re.sub(r"<html\b([^>]*)>", lambda m: f'<html class="cl {k}"{m[1]}>', s, count=1, flags=re.I)
        s = re.sub(r'<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', "", s)
        s = re.sub(r"@import url\(https://fonts\.googleapis[^)]*\);", "", s)
        if not re.search(r"<meta[^>]*charset", s, re.I):  # without it "·" and "–" show as broken letters
            s = re.sub(r"(<head\b[^>]*>)", r'\1<meta charset="utf-8">', s, count=1, flags=re.I)
        i = s.lower().index("</head>")
        s = s[:i] + HEAD + "\n" + s[i:]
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
    if "blog/index.html" in rel:
        s = thumbs(s, page)
    return s


def main():
    n = 0
    for p in sorted(ROOT.rglob("*.html")):
        rel = p.relative_to(ROOT).as_posix()
        if rel in SKIP or rel.startswith((".", "node_modules/")) or re.match(r"google[0-9a-f]+\.html$", rel):
            continue
        s = p.read_text(encoding="utf-8", errors="ignore")
        low = s.lower()
        if "</head>" not in low or "<body" not in low or 'http-equiv="refresh"' in low:
            continue
        t = restyle(s, rel, p)
        if t != s:
            p.write_text(t, encoding="utf-8")
            n += 1
    print("pages given the classic look:", n)


if __name__ == "__main__":
    main()
