#!/usr/bin/env python3
"""
Traduction du site MFV (FR source, EN et ES générés). Aucune dépendance.

  python3 scripts/i18n.py extract   -> met à jour i18n/todo.<lang>.json (textes FR sans traduction)
  python3 scripts/i18n.py build     -> génère en/ et es/ + sitemap.xml + a/i18n-<lang>.js

Principe : les pages françaises (racine) restent la source. Chaque texte est une clé du
dictionnaire i18n/<lang>.json (bloc HTML interne ou attribut). Une page n'est générée dans une
langue que si TOUS ses textes y sont traduits (sinon elle est listée dans i18n/report.txt).
"""
import re, os, sys, json, glob, html
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
LANGS = ['en', 'es']
SITE = 'https://mfv-systems.fr'
INLINE = {'a', 'b', 'strong', 'em', 'i', 'u', 'span', 'small', 'sup', 'sub', 'mark', 'code', 'abbr', 'br', 'wbr', 'time'}
VOID = {'br', 'img', 'input', 'meta', 'link', 'hr', 'wbr', 'source', 'area', 'base', 'col', 'embed', 'param', 'track'}
SKIP = {'script', 'style', 'svg', 'textarea', 'noscript', 'head', 'canvas', 'video', 'audio'}
ATTRS = ('alt', 'aria-label', 'placeholder', 'title', 'label')
LOCALE = {'fr': 'fr_FR', 'en': 'en_US', 'es': 'es_ES'}
NOINDEX_PAGES = {'404'}


def strip_i18n(src):
    """Retire ce que le build injecte (sélecteur, hreflang, scripts de langue) pour retrouver la source française."""
    src = re.sub(r'<div class="lsw[^"]*"[^>]*>.*?</div>', '', src, flags=re.S)
    src = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">', '', src)
    src = re.sub(r'<script>window\.MFV_LANG="[a-z]+"</script>', '', src)
    src = re.sub(r'<script src="/a/i18n(?:-[a-z]+)?\.js[^"]*"[^>]*></script>', '', src)
    return src


def norm(t):
    return re.sub(r'\s+', ' ', t).strip()


class Tree(HTMLParser):
    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.lines = [0]
        for m in re.finditer('\n', src):
            self.lines.append(m.end())
        self.stack = []
        self.els = []

    def off(self):
        l, c = self.getpos()
        return self.lines[l - 1] + c

    def handle_starttag(self, tag, attrs):
        a = self.off()
        b = a + len(self.get_starttag_text())
        e = {'tag': tag, 'a': a, 'b': b, 'end': None, 'children': [], 'text': False, 'parent': self.stack[-1] if self.stack else None}
        if self.stack:
            self.stack[-1]['children'].append(e)
        self.els.append(e)
        if tag not in VOID:
            self.stack.append(e)

    def handle_startendtag(self, tag, attrs):
        a = self.off()
        e = {'tag': tag, 'a': a, 'b': a + len(self.get_starttag_text()), 'end': a + len(self.get_starttag_text()), 'children': [], 'text': False, 'parent': self.stack[-1] if self.stack else None}
        if self.stack:
            self.stack[-1]['children'].append(e)
        self.els.append(e)

    def handle_endtag(self, tag):
        a = self.off()
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i]['tag'] == tag:
                self.stack[i]['end'] = a
                del self.stack[i:]
                break

    def handle_data(self, data):
        if data.strip() and self.stack:
            self.stack[-1]['text'] = True


def leaf_blocks(src):
    """Retourne la liste des (début, fin) des blocs de texte à traduire."""
    p = Tree(src)
    p.feed(src)
    p.close()
    out = []

    def subtree_inline(e):
        for c in e['children']:
            if c['tag'] == 'svg':
                continue
            if c['tag'] not in INLINE or not subtree_inline(c):
                return False
        return True

    def has_text(e):
        return e['text'] or any(has_text(c) for c in e['children'] if c['tag'] != 'svg')

    def walk(e):
        if e['tag'] in SKIP or e['end'] is None:
            return
        if subtree_inline(e) and has_text(e):
            out.append((e['b'], e['end']))
            return
        # parent mixte : texte direct + enfants blocs
        # texte direct éventuel entre enfants
        pos = e['b']
        for c in e['children']:
            gap = src[pos:c['a']]
            if re.search(r'[A-Za-zÀ-ÿ]{2}', re.sub(r'<[^>]*>', '', gap)) and c['tag'] not in INLINE:
                out.append((pos, c['a']))
            if c['tag'] in INLINE and c['tag'] not in SKIP and c['end'] is not None and has_text(c) and subtree_inline(c):
                # inline isolé dans un parent mixte : il est lui-même un segment
                out.append((c['b'], c['end']))
            else:
                walk(c)
            pos = c['end'] if c['end'] is not None else c['b']
        tail = src[pos:e['end']] if e['end'] else ''
        if e['children'] and re.search(r'[A-Za-zÀ-ÿ]{2}', re.sub(r'<[^>]*>', '', tail)):
            out.append((pos, e['end']))

    roots = [e for e in p.els if e['parent'] is None]
    for r in roots:
        walk(r)
    # retire les doublons imbriqués
    out = sorted(set(out))
    res = []
    for a, b in out:
        if res and a < res[-1][1]:
            continue
        res.append((a, b))
    return res


def segments_of(src):
    segs = []
    for a, b in leaf_blocks(src):
        k = norm(src[a:b])
        if k and re.search(r'[A-Za-zÀ-ÿ]{2}', html.unescape(re.sub(r'<svg.*?</svg>|<[^>]*>', '', k, flags=re.S))):
            segs.append((a, b, k))
    return segs


def attr_iter(src):
    """(début, fin, valeur) des attributs traduisibles et meta content, hors script/style."""
    blocked = [(m.start(), m.end()) for m in re.finditer(r'<(script|style)\b.*?</\1>', src, re.S)]
    def inblock(i): return any(a <= i < b for a, b in blocked)
    for m in re.finditer(r'\b(' + '|'.join(ATTRS) + r')="([^"]*)"', src):
        if inblock(m.start()): continue
        v = m.group(2)
        if re.search(r'[A-Za-zÀ-ÿ]{3}', v) and not v.startswith(('http', '/', '#')):
            yield m.start(2), m.end(2), norm(v)
    for m in re.finditer(r'<meta\s+(?:name|property)="(description|og:title|og:description|twitter:title|twitter:description)"\s+content="([^"]*)"', src):
        yield m.start(2), m.end(2), norm(m.group(2))
    for m in re.finditer(r'<meta property="og:title" content="([^"]*)">', src):
        pass


def title_of(src):
    m = re.search(r'<title>(.*?)</title>', src, re.S)
    return (m.start(1), m.end(1), norm(m.group(1))) if m else None


def ld_strings(src):
    out = []
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', src, re.S):
        try: d = json.loads(m.group(1))
        except Exception: continue
        def w(o):
            if isinstance(o, dict):
                for k, v in o.items():
                    if k in ('name', 'description', 'text', 'headline', 'serviceType') and isinstance(v, str): out.append(v)
                    else: w(v)
            elif isinstance(o, list):
                for x in o: w(x)
        w(d)
    return out


def all_keys(src):
    ks = [k for _, _, k in segments_of(src)] + [k for _, _, k in attr_iter(src)]
    t = title_of(src)
    if t: ks.append(t[2])
    ks += [norm(x) for x in ld_strings(src)]
    return ks


def pages():
    fs = sorted(glob.glob('*.html') + glob.glob('ressources/*.html'))
    return [f for f in fs]


def slug(f):
    s = f[:-5]
    return '' if s == 'index' else s


def load(lang):
    p = f'i18n/{lang}.json'
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}


def url_for(lang, f):
    s = slug(f)
    if lang == 'fr':
        return '/' + s
    return f'/{lang}/' + s if s else f'/{lang}'


def translate_page(src, f, lang, D):
    """Retourne (html traduit, textes manquants)."""
    missing = []
    reps = []
    for a, b, k in segments_of(src):
        t = D.get(k)
        if t is None: missing.append(k); continue
        reps.append((a, b, ' ' + t + ' ' if src[a:b][:1].isspace() and False else t))
    for a, b, k in attr_iter(src):
        t = D.get(k)
        if t is None: missing.append(k); continue
        reps.append((a, b, html.escape(html.unescape(t), quote=True).replace('&#x27;', '’')))
    ti = title_of(src)
    if ti:
        t = D.get(ti[2])
        if t is None: missing.append(ti[2])
        else: reps.append((ti[0], ti[1], t))
    reps.sort(reverse=True)
    out = src
    for a, b, t in reps:
        out = out[:a] + t + out[b:]
    # JSON-LD
    def ld(m):
        try: d = json.loads(m.group(1))
        except Exception: return m.group(0)
        def w(o):
            if isinstance(o, dict):
                for k, v in list(o.items()):
                    if k in ('name', 'description', 'text', 'headline', 'serviceType') and isinstance(v, str):
                        t = D.get(norm(v))
                        if t is None: missing.append(norm(v))
                        else: o[k] = html.unescape(re.sub(r'<[^>]+>', '', t))
                    else: w(v)
            elif isinstance(o, list):
                for x in o: w(x)
        w(d)
        return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + '</script>'
    out = re.sub(r'<script type="application/ld\+json">(.*?)</script>', ld, out, flags=re.S)
    return out, missing


def localize(out, f, lang, available):
    s = slug(f)
    out = re.sub(r'<html lang="[^"]*"', f'<html lang="{lang}"', out, count=1)
    # liens internes
    def link(m):
        path = m.group(2)
        if path.startswith(('/a/', '/assets', '/api', '/en/', '/es/')) or re.search(r'\.[a-z0-9]{2,4}($|\?)', path.split('#')[0]) and not path.endswith('.html'):
            return m.group(0)
        base, hashp = (path.split('#', 1) + [''])[:2] if '#' in path else (path, '')
        qs = ''
        if '?' in base: base, qs = base.split('?', 1); qs = '?' + qs
        if base.endswith('.html'): base = base[:-5]
        if base == '/index': base = '/'
        pg = 'index.html' if base in ('/', '') else base.strip('/') + '.html'
        if (pg in available) or pg == 'index.html':
            tgt = (f'/{lang}' if base in ('/', '') else f'/{lang}{base}')
        else:
            tgt = base
        return f'{m.group(1)}"{tgt}{qs}{"#" + hashp if hashp else ""}"'
    out = re.sub(r'(href=)"(/[^"]*)"', link, out)
    out = out.replace('action="/contact"', f'action="/{lang}/contact"') if False else out
    # canonical, og:url, hreflang
    cur = f'{SITE}{url_for(lang, f)}'
    out = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{cur}">', out, count=1)
    out = re.sub(r'(<meta property="og:url" content=")[^"]*"', lambda m: m.group(1) + cur + '"', out, count=1)
    out = re.sub(r'(<meta property="og:locale" content=")[^"]*"', lambda m: m.group(1) + LOCALE[lang] + '"', out, count=1)
    return out


def hreflang_block(f, langs_available):
    lines = ''
    for l in ['fr'] + langs_available:
        lines += f'<link rel="alternate" hreflang="{l}" href="{SITE}{url_for(l, f)}">'
    lines += f'<link rel="alternate" hreflang="x-default" href="{SITE}{url_for("fr", f)}">'
    return lines


SWITCH_CSS_ID = 'mfv-lang'


def switcher(f, lang, avail):
    items = []
    for l in ['fr', 'en', 'es']:
        href = url_for(l, f) if (l == 'fr' or f in avail[l]) else (url_for(l, 'index.html') if avail[l] else url_for('fr', f))
        cur = ' aria-current="true"' if l == lang else ''
        items.append(f'<a href="{href}" hreflang="{l}" lang="{l}" data-lang="{l}"{cur}>{l.upper()}</a>')
    return '<div class="lsw" role="navigation" aria-label="Language">' + '<i>/</i>'.join(items) + '</div>'


def build():
    D = {l: load(l) for l in LANGS}
    fr_src = {f: strip_i18n(open(f, encoding='utf-8').read()) for f in pages()}
    ok = {l: {} for l in LANGS}
    report = []
    for l in LANGS:
        for f, src in fr_src.items():
            out, miss = translate_page(src, f, l, D[l])
            if miss:
                report.append(f'{l} {f}: {len(set(miss))} textes manquants')
            else:
                ok[l][f] = out
    avail = {l: set(ok[l]) for l in LANGS}
    # écrit les pages
    for l in LANGS:
        for f, out in ok[l].items():
            out = localize(out, f, l, avail[l] | {'index.html'})
            langs_here = [x for x in LANGS if f in avail[x]]
            out = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">', '', out)
            out = re.sub(r'(<link rel="canonical" href="[^"]*">)', lambda m: m.group(1) + '\n' + hreflang_block(f, langs_here), out, count=1)
            out = inject_switcher(out, f, l, avail)
            out = out.replace('</head>', f'<script>window.MFV_LANG="{l}"</script></head>', 1)
            out = out.replace('<script src="/a/gads.js', f'<script src="/a/i18n-{l}.js"></script><script src="/a/i18n.js" defer></script><script src="/a/gads.js', 1)
            dest = f'{l}/{f}'
            os.makedirs(os.path.dirname(dest) or '.', exist_ok=True)
            open(dest, 'w', encoding='utf-8').write(out)
    # pages FR : hreflang + sélecteur
    for f, src in fr_src.items():
        langs_here = [x for x in LANGS if f in avail[x]]
        s2 = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">', '', src)
        s2 = re.sub(r'(<link rel="canonical" href="[^"]*">)', lambda m: m.group(1) + '\n' + hreflang_block(f, langs_here), s2, count=1)
        s2 = inject_switcher(s2, f, 'fr', avail)
        s2 = s2.replace('</head>', '<script>window.MFV_LANG="fr"</script></head>', 1)
        s2 = s2.replace('<script src="/a/gads.js', '<script src="/a/i18n.js" defer></script><script src="/a/gads.js', 1)
        if s2 != src:
            open(f, 'w', encoding='utf-8').write(s2)
    write_sitemap(avail)
    for l in LANGS:
        jd = json.load(open(f'i18n/js.{l}.json', encoding='utf-8')) if os.path.exists(f'i18n/js.{l}.json') else {}
        open(f'a/i18n-{l}.js', 'w', encoding='utf-8').write('/* généré par scripts/i18n.py : textes produits par JavaScript */\nwindow.MFV_LANG="' + l + '";\nwindow.MFV_JS=' + json.dumps(jd, ensure_ascii=False) + ';\n')
    open('i18n/report.txt', 'w').write('\n'.join(report) + '\n' if report else 'Toutes les pages sont traduites.\n')
    print('pages EN:', len(avail['en']), 'ES:', len(avail['es']), 'sur', len(fr_src))
    if report: print('\n'.join(report[:80]))


def inject_switcher(out, f, lang, avail):
    out = re.sub(r'<div class="lsw[^"]*"[^>]*>.*?</div>', '', out, flags=re.S)
    sw = switcher(f, lang, avail)
    out = out.replace('<div class="r">', '<div class="r">' + sw, 1)
    sw2 = sw.replace('class="lsw"', 'class="lsw lsw-f"')
    out = out.replace('<span>© 2026 MFV Systems', sw2 + '<span>© 2026 MFV Systems', 1)
    return out


def write_sitemap(avail):
    s = open('sitemap.xml', encoding='utf-8').read()
    s = re.sub(r'<url><loc>https://mfv-systems\.fr/(?:en|es)/.*?</url>\n?', '', s)
    def row(m):
        loc = m.group(1)
        path = loc.replace(SITE, '').strip('/')
        f = ('index' if path == '' else path) + '.html'
        langs = [l for l in LANGS if f in avail[l]]
        alt = f'<xhtml:link rel="alternate" hreflang="fr" href="{loc}"/>'
        for l in langs:
            alt += f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE}{url_for(l, f)}"/>'
        alt += f'<xhtml:link rel="alternate" hreflang="x-default" href="{loc}"/>'
        base = m.group(0)
        base = re.sub(r'<xhtml:link[^>]*/>', '', base)
        base = base.replace('</url>', alt + '</url>')
        extra = ''
        for l in langs:
            extra += f'\n  <url><loc>{SITE}{url_for(l, f)}</loc>' + re.sub(r'.*?(<lastmod>.*?</lastmod>)?(<priority>.*?</priority>)?</url>.*', lambda mm: (mm.group(1) or '') + (mm.group(2) or ''), m.group(0), flags=re.S) + alt + '</url>'
        return base + extra
    s = re.sub(r'<url><loc>(https://mfv-systems\.fr/[^<]*)</loc>.*?</url>', row, s, flags=re.S)
    if 'xmlns:xhtml' not in s:
        s = s.replace('<urlset ', '<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml" ', 1)
    open('sitemap.xml', 'w', encoding='utf-8').write(s)


def extract():
    fr_src = {f: strip_i18n(open(f, encoding='utf-8').read()) for f in pages()}
    os.makedirs('i18n', exist_ok=True)
    allk = {}
    for f, src in fr_src.items():
        for k in all_keys(src):
            allk.setdefault(k, []).append(f)
    for l in LANGS:
        D = load(l)
        todo = {k: '' for k in allk if k not in D}
        json.dump(todo, open(f'i18n/todo.{l}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print(l, 'à traduire :', len(todo), 'sur', len(allk))


if __name__ == '__main__':
    {'extract': extract, 'build': build}[sys.argv[1]]()
