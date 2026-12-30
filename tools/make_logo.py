#!/usr/bin/env python3
"""Draw the logo and the icons: the name in the letters of make_font.py, in the lettering and colour of the start button with printed dots, and a house on a comic star.
    python3 tools/make_logo.py          (writes logo.svg and the pictures in icons/; needs Pillow)"""
import math, os
from PIL import Image, ImageChops, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..')
font = {}; src = open(os.path.join(HERE, 'make_font.py'), encoding='utf8').read(); exec(src[src.index('import math'):src.index('\nDIGIT')], font)      # its letters, without writing the font
G, outline, S = font['G'], font['outline'], font['S']
INK, SUN, HOT, BLUE, DEEP, WHITE = '#10182e', '#ffd23a', '#e5316b', '#2a4a86', '#8c1440', '#ffffff'
GAP, LEAN = 68, .25      # between letters, and how far a browser leans italics


def word(text, x, y, h):
    """The pieces of a word h high from (x, y), set as on the start button: the typeface's own widths and gaps, italic. Also its width."""
    quads, at, k = [], 0, h / (font['H'] + S)
    for ch in text:
        if ch == ' ': at += 260; continue
        q = [p for line in G[ch] for p in outline(line, S)]; lo = min(a for p in q for a, _ in p); hi = max(a for p in q for a, _ in p)
        quads += [[(a - lo + at, b) for a, b in p] for p in q]; at += hi - lo + GAP
    lo = min(b for p in quads for _, b in p)
    return [[(x + (a + (b - lo) * LEAN) * k, y + h - (b - lo) * k) for a, b in p] for p in quads], (at - GAP + (font['H'] + S) * LEAN) * k


def screen(x0, y0, x1, y1, pitch, size):
    """Dots at 45 degrees; size(x, y): 0 none to 1 closed."""
    out = []
    for j in range(int((y1 - y0) / pitch * 2) + 3):
        for i in range(int((x1 - x0) / pitch) + 3):
            x, y = x0 + (i + j % 2 / 2 - 1) * pitch, y0 + (j - 1) * pitch / 2; r = size(x, y) * pitch * .56
            if r > pitch * .07: out.append((x, y, r))
    return out


def move(quads, dx, dy): return [[(x + dx, y + dy) for x, y in q] for q in quads]


def burst(cx, cy, rx, ry, spikes):
    """A comic star, as triangles round its middle."""
    P = [(cx + math.cos(a) * rx * k, cy + math.sin(a) * ry * k) for q in range(spikes * 2) for a, k in [(q * math.pi / spikes + .13, (1, .9)[q // 2 % 2] if q % 2 == 0 else .74)]]
    return [[(cx, cy), a, b] for a, b in zip(P, P[1:] + P[:1])]


def logo(x, y, w, h, lines):
    """The name in lines from the left, as layers from the back: (colour, pieces, dots or None, how much fatter). Small and on the dark menu it stays plain: outlines would close the letters."""
    u = h / 26; m, gap = .9 * u, 1.5 * u; row = (h - 2 * m - gap * (len(lines) - 1)) / len(lines); row *= min(1, (w - 2 * m) / max(word(t, 0, 0, row)[1] for t in lines)); full = row * len(lines) + gap * (len(lines) - 1); y0 = y + (h - full) / 2
    both = [q for k, t in enumerate(lines) for q in word(t, x + m, y0 + k * (row + gap), row)[0]]
    # the colour of the start button, with paper showing through as dots that shrink from the head of the logo to its foot
    return [(DEEP, move(both, .5 * u, .6 * u), None, 0), (HOT, both, None, 0), (WHITE, both, screen(x, y, x + w, y + h, u * 1.15, lambda p, q: .34 - .42 * (q - y - m) / (h - 2 * m)), 0)]


def icon(k):
    """A house on a comic star, outlined like a sticker."""
    u = k; roof, wall, rest = home(16, 16.4, k); both = roof + wall; low = move(both, .7 * u, .9 * u); star = burst(16, 16, 15.4 * k, 15.4 * k, 14)
    return [(SUN, star, None, 0), (WHITE, star, screen(0, 0, 32, 32, 1.75 * u, lambda x, y: max(0, 1.25 - math.hypot(x - 16, y - 16) / 15.4 / k * 1.1)), 0),
            (WHITE, both + low, None, 1.2 * u), (DEEP, low, None, .25 * u), (INK, both, None, .6 * u), (WHITE, wall, None, 0), (HOT, roof, None, 0), (INK, rest, None, .02)]


def home(cx, cy, k):
    """Roof with chimney, wall, and door with window. k = 1: about 19 wide."""
    P = lambda *q: [(cx + x * k, cy + y * k) for x, y in q]
    return [P((-9.6, -.4), (0, -9), (9.6, -.4)), P((4, -8.6), (6.6, -8.6), (6.6, -1), (4, -1))], [P((-7.2, -.4), (7.2, -.4), (7.2, 8.4), (-7.2, 8.4))], [P((-4.8, 1.8), (-.9, 1.8), (-.9, 8.4), (-4.8, 8.4)), P((1.4, 1.8), (5, 1.8), (5, 5.2), (1.4, 5.2))]


def small():
    """For a browser's tab: the house alone, as large as it goes, without star, dots and outlines."""
    roof, wall, rest = home(16, 16.3, 1.45); return [(HOT, [[(0, 0), (32, 0), (32, 32), (0, 32)]], None, 0), (WHITE, roof + wall, None, .3), (INK, rest, None, .1)]


n = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')
path = lambda quads: ''.join('M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in q) + 'z' for q in quads)
inside = lambda x, y, q: sum((a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] for a, b in zip(q, q[1:] + q[:1])) % 2 == 1
near = lambda quads, D: [(x, y, r) for x, y, r in D if any(inside(x + a * r, y + b * r, q) for q in quads for a, b in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7)) or any(math.hypot(a - x, b - y) < r for q in quads for a, b in q))]      # only the dots that show
dots = lambda D: ''.join(f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}"/>' for x, y, r in D)


def svg(name, w, h, layers, back=None, round_=0):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">'
    if back: s += f'<clipPath id="b"><rect width="{w}" height="{h}" rx="{round_}"/></clipPath><g clip-path="url(#b)"><rect width="{w}" height="{h}" fill="{INK}"/><g fill="{BLUE}">{dots(back)}</g>'
    for k, (c, quads, D, fat) in enumerate(layers): s += f'<clipPath id="c{k}"><path d="{path(quads)}"/></clipPath><g clip-path="url(#c{k})" fill="{c}">{dots(near(quads, D))}</g>' if D else f'<path fill="{c}" d="{path(quads)}"' + (f' stroke="{c}" stroke-width="{n(2 * fat)}" stroke-linejoin="round"' if fat else '') + '/>'
    open(os.path.join(OUT, name), 'w').write(s + ('</g>' if back else '') + '</svg>\n')


def png(name, size, layers, back, round_, box=32):
    N = size * 4; u = N / box; im = Image.new('RGB', (N, N), INK); d = ImageDraw.Draw(im); disc = lambda d, D, f: [d.ellipse([(x - r) * u, (y - r) * u, (x + r) * u, (y + r) * u], fill=f) for x, y, r in D]; disc(d, back, BLUE)
    for c, quads, D, fat in layers:
        m = Image.new('L', (N, N)); e = ImageDraw.Draw(m)
        for q in quads:
            e.polygon([(x * u, y * u) for x, y in q], fill=255)
            if fat: e.line([(x * u, y * u) for x, y in q + q[:2]], fill=255, width=round(2 * fat * u)); disc(e, [(x, y, fat) for x, y in q], 255)
        if D: k = Image.new('L', (N, N)); disc(ImageDraw.Draw(k), D, 255); m = ImageChops.multiply(m, k)
        im.paste(c, (0, 0), m)
    if round_: a = Image.new('L', (N, N)); ImageDraw.Draw(a).rounded_rectangle([0, 0, N - 1, N - 1], round_ * u, fill=255); im.putalpha(a)
    im.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, name), optimize=True)


back = screen(0, 0, 32, 32, 2.4, lambda x, y: max(0, math.hypot(x - 16, y - 16) / 19 - .28))
svg('logo.svg', 90, 48, logo(0, 0, 90, 48, ('GENERIC', 'BROWSER', 'TOWN GAME'))); svg('icons/icon.svg', 32, 32, icon(1), back, 5); svg('icons/tab.svg', 32, 32, small(), [(0, 0, 0)], 5)
png('icons/icon-192.png', 192, icon(1), back, 5); png('icons/icon-512.png', 512, icon(1), back, 5); png('icons/icon-maskable-512.png', 512, icon(.8), back, 0); png('icons/apple-touch-icon.png', 180, icon(.96), back, 0)
