"""Write a small TrueType font: used by make_font.py (Slot Board)."""
import math, struct
P = struct.pack


def write_font(path, name, glyf, hm, cmap, most, asc, desc, top, width):
    """glyf: glyph records, hm: (advance, left bearing), cmap: code point -> glyph, most: most contours, 4+ points each."""
    points = max((struct.unpack('>H', g[8 + 2 * struct.unpack('>h', g[:2])[0]:10 + 2 * struct.unpack('>h', g[:2])[0]])[0] + 1) for g in glyf if g)
    n = len(glyf); loca = data = b''
    for g in glyf: loca += P('>I', len(data)); data += g + b'\0' * (-len(g) % 4)
    loca += P('>I', len(data)); codes = sorted(cmap); segs = [(q, cmap[q] - q) for q in codes] + [(0xFFFF, 1)]; m = len(segs); e = int(math.log2(m))
    sub = P('>HHHH', m * 2, 2 ** (e + 1), e, m * 2 - 2 ** (e + 1)) + b''.join(P('>H', s[0]) for s in segs) + b'\0\0' + b''.join(P('>H', s[0]) for s in segs) + b''.join(P('>H', s[1] & 0xFFFF) for s in segs) + b'\0\0' * m
    cm = P('>HHHHI', 0, 1, 3, 1, 12) + P('>HHH', 4, len(sub) + 6, 0) + sub
    s = r = b''; names = [(1, name), (2, 'Regular'), (3, name + ' 1'), (4, name), (5, 'Version 1.0'), (6, name.replace(' ', '') + '-Regular')]
    for i, t in names: x = t.encode('utf-16-be'); r += P('>HHHHHH', 3, 1, 0x409, i, len(x), len(s)); s += x
    T = {b'OS/2': P('>HhHHH', 4, 420, 700, 3, 0) + P('>10h', 650, 600, 0, 75, 650, 600, 0, 350, 50, 300) + P('>h', 0) + bytes(10) + P('>4I', 3, 0, 0, 0) + b'SLOT' + P('>HHH', 0x40, min(codes), max(codes)) + P('>hhhHH', asc, desc, 0, asc, -desc) + P('>II', 1, 0) + P('>hhHHH', top, top, 0, 32, 1),
         b'cmap': cm, b'glyf': data, b'head': P('>IIIIHHqqhhhhHHhhh', 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, 1000, 3800000000, 3800000000, 0, desc, width, asc, 0, 8, 2, 1, 0),
         b'hhea': P('>IhhhHhhhhhhhhhhhH', 0x10000, asc, desc, 0, width, 0, 0, width, 1, 0, 0, 0, 0, 0, 0, 0, n), b'hmtx': b''.join(P('>Hh', *h) for h in hm), b'loca': loca,
         b'maxp': P('>IHHHHHHHHHHHHHH', 0x10000, n, points, most, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0), b'name': P('>HHH', 0, len(names), 6 + len(r)) + r + s, b'post': P('>IIhhIIIII', 0x30000, 0, -100, 50, 0, 0, 0, 0, 0)}
    ck = lambda b: sum(struct.unpack('>%dI' % ((len(b) + 3) // 4), b + b'\0' * (-len(b) % 4))) & 0xFFFFFFFF
    def build():
        m = len(T); e = int(math.log2(m)); h = P('>IHHHH', 0x10000, m, 16 * 2 ** e, e, 16 * m - 16 * 2 ** e); off = 12 + 16 * m; body = b''
        for t in sorted(T): h += t + P('>III', ck(T[t]), off + len(body), len(T[t])); body += T[t] + b'\0' * (-len(T[t]) % 4)
        return h + body
    adj = (0xB1B0AFBA - ck(build())) & 0xFFFFFFFF; T[b'head'] = T[b'head'][:8] + P('>I', adj) + T[b'head'][12:]; open(path, 'wb').write(build())
