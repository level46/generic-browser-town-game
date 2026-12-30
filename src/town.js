// The town as the game knows it, without any picture: the height of the ground, walls, streets, the way from here to there
// and the traffic lights. Metres; x to the east, z to the south. Rooms (shop, pool) lie far outside, from x = ROOMS on.
export const ROOMS = 4000;
const CELL = 8, key = (x, z) => (Math.floor(x / CELL) + 2000) * 65536 + Math.floor(z / CELL) + 2000;
export const DRIVE = new Set(['primary', 'secondary', 'tertiary', 'primary_link', 'secondary_link', 'tertiary_link', 'residential', 'unclassified', 'living_street']);
export const BUSY = new Set(['primary', 'secondary', 'tertiary']);
// a detour along a quiet path is better than the short way beside the main road
const COST = { footway: 1, path: 1.05, pedestrian: 1, living_street: 1, cycleway: 1.1, steps: 1.3, residential: 1.08, unclassified: 1.12, service: 1.15, track: 1.2, tertiary: 1.2, secondary: 1.3, primary: 1.35, primary_link: 1.6, secondary_link: 1.5, tertiary_link: 1.4 };

class Hash {
  constructor() { this.m = new Map(); }
  put(k, v) { const l = this.m.get(k); if (l) l.push(v); else this.m.set(k, [v]); }
  // a line lies in every cell it passes
  line(ax, az, bx, bz, v, wide = 0) {
    const x0 = Math.min(ax, bx) - wide, x1 = Math.max(ax, bx) + wide, z0 = Math.min(az, bz) - wide, z1 = Math.max(az, bz) + wide;
    for (let x = Math.floor(x0 / CELL); x <= Math.floor(x1 / CELL); x++) for (let z = Math.floor(z0 / CELL); z <= Math.floor(z1 / CELL); z++) this.put((x + 2000) * 65536 + z + 2000, v);
  }
  *near(x, z, r) {
    const seen = new Set();
    for (let a = Math.floor((x - r) / CELL); a <= Math.floor((x + r) / CELL); a++) for (let b = Math.floor((z - r) / CELL); b <= Math.floor((z + r) / CELL); b++) for (const v of this.m.get((a + 2000) * 65536 + b + 2000) ?? []) if (!seen.has(v)) { seen.add(v); yield v; }
  }
}
export const toSegment = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz, u = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)) : 0, px = ax + dx * u, pz = az + dz * u; return { d: Math.hypot(x - px, z - pz), x: px, z: pz, u }; };

export class Town {
  constructor(data, bin) {
    this.d = data; this.grid = data.grid; [this.x0, this.x1, this.z0, this.z1] = data.box; this.nodes = data.nodes; this.ways = data.ways;
    this.read(bin); this.streets(); this.sides(); this.lights(); this.clear = [];
  }
  read(bin) {
    const [nB, nT, nS] = new Uint32Array(bin, 0, 3); let at = 12; const take = (T, n) => { const a = new T(bin, at, n); at += a.byteLength; at += (4 - at % 4) % 4; return a; };
    this.heads = take(Float32Array, nB * 3); this.kinds = take(Uint16Array, nB * 3); this.tris = take(Int16Array, nT * 9); const s = take(Int16Array, nS * 4); this.nB = nB;
    this.walls = new Float32Array(nS * 4); this.wallHash = new Hash(); for (let i = 0; i < nS * 4; i++) this.walls[i] = s[i] / 10;
    for (let i = 0; i < nS; i++) this.wallHash.line(this.walls[i * 4], this.walls[i * 4 + 1], this.walls[i * 4 + 2], this.walls[i * 4 + 3], i);
    this.treeHash = new Hash(); this.d.trees.forEach(([x, z], i) => this.treeHash.put(key(x, z), i));
  }
  // the same two triangles in each square as the picture has
  height(x, z) {
    if (x > ROOMS - 200) return 0; const { g, nx, nz, y } = this.grid, fx = Math.max(0, Math.min(nx - 1.001, (x - this.x0) / g)), fz = Math.max(0, Math.min(nz - 1.001, (z - this.z0) / g)), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * nx + i;
    const a = y[k], b = y[k + 1], c = y[k + nx], d = y[k + nx + 1]; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  }
  inTree(i) { const [x, z] = this.d.trees[i]; return !this.clear.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 1); }
  // a pole that stands in the street: lamps, lights, signs
  post(x, z) { this.postHash ??= new Hash(); this.postHash.put(key(x, z), [x, z]); }
  // trunks and poles round a place: [x, z, radius]
  poles(x, z, r) { return [...[...this.treeHash.near(x, z, r)].filter((i) => this.inTree(i)).map((i) => [...this.d.trees[i], .28]), ...[...this.postHash?.near(x, z, r) ?? []].map((q) => [...q, .08])]; }
  // keeps a round body of radius r out of walls, tree trunks and poles
  push(p, r) {
    if (p.x > ROOMS - 200) return false; let hit = false;
    for (let turn = 0; turn < 2; turn++) for (const i of this.wallHash.near(p.x, p.z, r)) {
      const k = i * 4, q = toSegment(p.x, p.z, this.walls[k], this.walls[k + 1], this.walls[k + 2], this.walls[k + 3]); if (q.d >= r || q.d < 1e-6) continue; p.x = q.x + (p.x - q.x) / q.d * r; p.z = q.z + (p.z - q.z) / q.d * r; hit = true;
    }
    for (const [x, z, q] of this.poles(p.x, p.z, r + 1)) { const d = Math.hypot(p.x - x, p.z - z), m = r + q; if (d < m && d > 1e-6) { p.x = x + (p.x - x) / d * m; p.z = z + (p.z - z) / d * m; hit = true; } }
    p.x = Math.max(this.x0 + 6, Math.min(this.x1 - 6, p.x)); p.z = Math.max(this.z0 + 6, Math.min(this.z1 - 6, p.z)); return hit;
  }
  // does the straight way from here to there cross a wall?
  blocked(ax, az, bx, bz) {
    const side = (px, pz, qx, qz, x, z) => (qx - px) * (z - pz) - (qz - pz) * (x - px); for (const i of this.wallHash.near((ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az) / 2 + .1)) { const k = i * 4, a = this.walls[k], b = this.walls[k + 1], c = this.walls[k + 2], d = this.walls[k + 3]; if (side(a, b, c, d, ax, az) * side(a, b, c, d, bx, bz) < 0 && side(ax, az, bx, bz, a, b) * side(ax, az, bx, bz, c, d) < 0) return true; } return false;
  }
  wallNear(x, z, r) { for (const i of this.wallHash.near(x, z, r)) { const k = i * 4; if (toSegment(x, z, this.walls[k], this.walls[k + 1], this.walls[k + 2], this.walls[k + 3]).d < r) return true; } return false; }
  // inside a house: a ray to the east crosses its walls an odd number of times
  indoors(x, z) { let n = 0; const seen = new Set(); for (let a = x; a < this.x1 + CELL; a += CELL) for (const i of this.wallHash.m.get(key(a, z)) ?? []) { if (seen.has(i)) continue; seen.add(i); const k = i * 4, az = this.walls[k + 1], bz = this.walls[k + 3]; if (az > z !== bz > z && x < (this.walls[k + 2] - this.walls[k]) * (z - az) / (bz - az) + this.walls[k]) n++; } return n % 2 === 1; }

  streets() {
    const N = this.nodes.length; this.links = Array.from({ length: N }, () => []); this.out = Array.from({ length: N }, () => []); this.edges = []; this.edgeHash = new Hash(); this.pathHash = new Hash(); this.walk = [];
    this.ways.forEach((w) => {
      w.drive = DRIVE.has(w.c); const along = BUSY.has(w.c) || w.c.endsWith('_link');
      for (let i = 1; i < w.p.length; i++) {
        const a = w.p[i - 1], b = w.p[i], [ax, az] = this.nodes[a], [bx, bz] = this.nodes[b], len = Math.hypot(bx - ax, bz - az); if (len < .05) continue;
        const cost = len * COST[w.c] * (this.blocked(ax, az, bx, bz) ? 40 : 1); this.links[a].push({ to: b, len, cost, w }); this.links[b].push({ to: a, len, cost, w }); const s = { a, b, ax, az, bx, bz, len, w, th: Math.atan2(bz - az, bx - ax), along };
        this.pathHash.line(ax, az, bx, bz, s, w.w / 2); this.walk.push(s);
        if (w.drive) { this.edgeHash.line(ax, az, bx, bz, s, w.w / 2); if (w.o !== -1) this.join(a, b, len, w); if (w.o !== 1) this.join(b, a, len, w); }
      }
    });
    // only what hangs together: the largest net of paths
    const net = new Int32Array(N).fill(-1); let best = 0, size = 0;
    for (let i = 0, id = 0; i < N; i++) if (net[i] < 0) { const l = [i]; net[i] = id; for (let k = 0; k < l.length; k++) for (const e of this.links[l[k]]) if (net[e.to] < 0) { net[e.to] = id; l.push(e.to); } if (l.length > size) { size = l.length; best = id; } id++; }
    this.main = (i) => net[i] === best; this.nodeHash = new Hash(); this.nodes.forEach(([x, z], i) => { if (this.main(i)) this.nodeHash.put(key(x, z), i); });
  }
  // Main streets divide the ground round a node into sectors; to get from one into the next is to cross a street. Sector k lies between arm k and arm k + 1.
  sides() {
    this.arms = this.links.map((l, n) => l.filter((e) => e.w.drive && (BUSY.has(e.w.c) || e.w.c.endsWith('_link'))).map((e) => ({ e, th: this.angle(n, ...this.nodes[e.to]) })).sort((a, b) => a.th - b.th));
    this.state = [0]; for (const a of this.arms) this.state.push(this.state.at(-1) + Math.max(1, a.length)); this.over = new Map();
    for (const [n, lit, zebra] of this.d.crossings) this.over.set(n, lit || zebra ? 3 : 60); for (const n of this.d.signals) if (!this.over.has(n)) this.over.set(n, 45);
  }
  angle(n, x, z) { return Math.atan2(z - this.nodes[n][1], x - this.nodes[n][0]); }
  sector(n, th) { const a = this.arms[n]; let k = a.length - 1; for (let i = 0; i < a.length && a[i].th <= th; i++) k = i; return Math.max(0, k); }
  // the steps on foot from a node and sector: along a street on this side of it, along a path, or across a street
  *steps(n, k) {
    const A = this.arms[n], K = A.length; for (const e of this.links[n]) {
      const i = A.findIndex((q) => q.e === e); if (i < 0) { if (this.sector(n, this.angle(n, ...this.nodes[e.to])) === k) yield { to: e.to, k: this.sector(e.to, this.angle(e.to, ...this.nodes[n])), cost: e.cost, e, side: 1 }; continue; }
      const B = this.arms[e.to], j = B.findIndex((q) => q.e.to === n && q.e.w === e.w), before = (i - 1 + K) % K; if (i === k) yield { to: e.to, k: (j - 1 + B.length) % B.length, cost: e.cost, e, side: 1 }; if (before === k) yield { to: e.to, k: j, cost: e.cost, e, side: -1 };
    }
    if (K > 1) { const cost = this.over.get(n) ?? 220; yield { to: n, k: (k + 1) % K, cost, e: null }; if (K > 2) yield { to: n, k: (k - 1 + K) % K, cost, e: null }; }
  }
  join(a, b, len, w) { const [ax, az] = this.nodes[a], [bx, bz] = this.nodes[b], e = { a, b, len, w, ux: (bx - ax) / len, uz: (bz - az) / len, id: this.edges.length }; e.th = Math.atan2(e.uz, e.ux); this.edges.push(e); this.out[a].push(e); }
  // the carriageway under this point, if any
  roadAt(x, z, more = 0) { let best = null; for (const s of this.edgeHash.near(x, z, 1 + more)) { const q = toSegment(x, z, s.ax, s.az, s.bx, s.bz), gap = q.d - s.w.w / 2; if (gap < more && (!best || gap < best.gap)) best = { ...q, gap, seg: s, w: s.w }; } return best; }
  nearNode(x, z, r = 40) { let best = -1, d = 1e9; for (let R = 10; best < 0 && R <= Math.max(r, 320); R *= 2) for (const i of this.nodeHash.near(x, z, R)) { const [a, b] = this.nodes[i], q = Math.hypot(a - x, b - z); if (q < d) { d = q; best = i; } } return best; }
  // the way on foot, as points about four metres apart, on the pavement where there is a carriageway. It is the shortest one that
  // crosses main streets at lights and zebra crossings; anywhere else only where the detour would be more than about 200 m
  route(x, z, tx, tz) {
    const from = this.nearNode(x, z), to = this.nearNode(tx, tz); if (from < 0 || to < 0) return null; const S = this.state, N = S.at(-1), cost = new Float64Array(N).fill(1e12), via = new Array(N), [gx, gz] = this.nodes[to], first = S[from] + this.sector(from, this.angle(from, x, z)), last = S[to] + this.sector(to, this.angle(to, tx, tz)), heap = [[0, first, from]]; cost[first] = 0;
    const up = (i) => { while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, down = () => { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } };
    const done = new Uint8Array(N); while (heap.length) {
      const [, q, n] = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; down(); } if (done[q]) continue; done[q] = 1; if (q === last) break;
      for (const e of this.steps(n, q - S[n])) { const t = S[e.to] + e.k, c = cost[q] + e.cost; if (c < cost[t]) { cost[t] = c; via[t] = { q, n, e }; const [a, b] = this.nodes[e.to]; heap.push([c + Math.hypot(a - gx, b - gz), t, e.to]); up(heap.length - 1); } }
    }
    if (first !== last && !via[last]) return null; const legs = [], over = new Set(); for (let q = last; q !== first; q = via[q].q) { const { n, e } = via[q]; if (e.e) legs.push([n, e.to, e.e.w, e.side]); else over.add(n); } legs.reverse(); const pts = []; let len = 0; const tight = (x, z) => { const q = pts.at(-1); return !!q && [.2, .4, .6, .8].some((k) => this.wallNear(q[0] + (x - q[0]) * k, q[1] + (z - q[1]) * k, .6)); };
    const wide = (n) => (over.has(n) ? 0 : Math.max(0, ...this.arms[n].map((a) => a.e.w.w / 2 + .9))); // a path that ends at a street it does not cross stops at the kerb
    for (const [a, b, w, side] of legs) { const [ax, az] = this.nodes[a], [bx, bz] = this.nodes[b], l = Math.hypot(bx - ax, bz - az), off = (w.drive ? w.w / 2 + .9 : 0) * side, sx = -(bz - az) / l * off, sz = (bx - ax) / l * off, main = this.arms[a].some((q) => q.e.to === b && q.e.w === w), s0 = main ? 0 : wide(a), s1 = main ? l : l - wide(b); for (let s = 0; s < l; s += 4) { if (s < s0 || s > s1) continue; const x = ax + (bx - ax) * s / l, z = az + (bz - az) * s / l; let f = 1; while (f > 0 && (this.blocked(x, z, x + sx * f, z + sz * f) || this.wallNear(x + sx * f, z + sz * f, .6) || tight(x + sx * f, z + sz * f))) f -= .25; if (f === 1 && main && !over.has(a) && !over.has(b) && this.roadAt(x + sx, z + sz)) continue; pts.push([x + sx * f, z + sz * f]); } len += l; } // no pavement beside a wall: closer to the middle
    if (!wide(to) || !pts.length) pts.push(this.nodes[to]); pts.push([tx, tz]); const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 4.5)); for (let k = 1; k <= n; k++) out.push([a + (c - a) * k / n, b + (d - b) * k / n]); } return { pts: out, len: len + Math.hypot(this.nodes[to][0] - tx, this.nodes[to][1] - tz) };
  }
  // a clear round place of radius r, as close as possible to (x, z), with no wall between it and the nearest path. keep: other places to stay away from
  openSpot(x, z, r, keep = []) {
    for (let R = 0; R < 260; R += 2) for (let k = 0, n = Math.max(1, Math.round(R * 1.6)); k < n; k++) {
      const a = k / n * Math.PI * 2, px = x + Math.cos(a) * R, pz = z + Math.sin(a) * R; if (px < this.x0 + 12 || px > this.x1 - 12 || pz < this.z0 + 12 || pz > this.z1 - 12) continue;
      if (this.wallNear(px, pz, r) || this.indoors(px, pz) || this.roadAt(px, pz, r + 1) || keep.some((q) => Math.hypot(q.x - px, q.z - pz) < q.r + r + 1)) continue; const way = this.nodes[this.nearNode(px, pz)]; if (!way || this.blocked(way[0], way[1], px, pz)) continue; return { x: px, z: pz, r };
    } return { x, z, r };
  }

  // ---- traffic lights. Lights close to each other belong to one junction; its two directions take turns.
  lights() {
    const at = [...this.d.signals.map((n) => ({ n, car: true })), ...this.d.crossings.filter((c) => c[1]).map(([n]) => ({ n, car: false }))], group = at.map((_, i) => i), top = (i) => (group[i] === i ? i : (group[i] = top(group[i])));
    at.forEach((a, i) => at.forEach((b, k) => { if (k < i && Math.hypot(this.nodes[a.n][0] - this.nodes[b.n][0], this.nodes[a.n][1] - this.nodes[b.n][1]) < 38) group[top(i)] = top(k); }));
    const J = new Map(); at.forEach((a, i) => { const g = top(i); if (!J.has(g)) J.set(g, { at: [], id: J.size, ask: 0 }); J.get(g).at.push(a); });
    const rank = { primary: 4, secondary: 3, tertiary: 2 }; this.junctions = [...J.values()]; this.signalAt = new Map();
    for (const j of this.junctions) {
      j.x = j.at.reduce((s, a) => s + this.nodes[a.n][0], 0) / j.at.length; j.z = j.at.reduce((s, a) => s + this.nodes[a.n][1], 0) / j.at.length; let main = null;
      for (const a of j.at) { a.segs = this.around(a.n); for (const s of a.segs) if (!main || (rank[s.w.c] ?? 1) > (rank[main.w.c] ?? 1)) main = s; this.signalAt.set(a.n, j); }
      j.axis = main?.th ?? 0; j.offset = (j.id * 7.3) % 26;
    }
    // zebra crossings and signalled ones, where people cross
    this.crossings = this.d.crossings.map(([n, lit, zebra]) => { const s = this.around(n)[0]; return s && { n, x: this.nodes[n][0], z: this.nodes[n][1], lit: !!lit, zebra: !!zebra, th: s.th, w: s.w.w, j: this.signalAt.get(n) }; }).filter(Boolean);
    for (const [n, j] of this.signalAt) if (!this.crossings.some((c) => Math.hypot(c.x - this.nodes[n][0], c.z - this.nodes[n][1]) < 9)) { const s = this.around(n)[0]; if (s) this.crossings.push({ n, x: this.nodes[n][0], z: this.nodes[n][1], lit: true, zebra: false, th: s.th, w: s.w.w, j }); }
    this.crossHash = new Hash(); for (const c of this.crossings) this.crossHash.put(key(c.x, c.z), c);
  }
  around(n) { const [x, z] = this.nodes[n], l = []; for (const s of this.edgeHash.near(x, z, 1)) if (s.a === n || s.b === n) l.push(s); return l; }
  // 26 seconds: one direction, yellow, all red, the other direction, yellow, all red. 'redyellow' comes before green, as in Germany.
  phase(j, th, t) {
    let d = Math.abs(((th - j.axis) % Math.PI + Math.PI) % Math.PI); d = Math.min(d, Math.PI - d); const cross = d > Math.PI / 4, c = ((t + j.offset + (cross ? 13 : 0)) % 26 + 26) % 26;
    return c < 9 ? 'green' : c < 11 ? 'yellow' : c < 25 ? 'red' : 'redyellow';
  }
  // people may walk while the cars of this street wait: for eight seconds, and nobody starts late
  walkSign(c, t) { const j = c.j; if (!j) return 'none'; let d = Math.abs(((c.th - j.axis) % Math.PI + Math.PI) % Math.PI); d = Math.min(d, Math.PI - d); const q = ((t + j.offset + (d > Math.PI / 4 ? 13 : 0)) % 26 + 26) % 26; return q >= 13 && q < 21 ? 'green' : 'red'; }
  // the light for people that belongs to a street (direction th) here: what one sees at the junction, also some steps beside the marking
  lightFor(x, z, th, r = 14) { let best = null, d = Infinity; for (const c of this.crossHash.near(x, z, r + 10)) { if (!c.lit || !c.j || Math.abs(Math.sin(c.th - th)) > .71) continue; const q = Math.hypot(c.x - x, c.z - z); if (q < d && q < r + c.w / 2) { d = q; best = c; } } return best && { c: best, d }; }
  // the light one is walking up to: the first street ahead, if it is to be crossed and not walked along
  ahead(x, z, yaw, far = 8) { const dx = Math.sin(yaw), dz = Math.cos(yaw); for (let s = 0; s <= far; s += .5) { const r = this.roadAt(x + dx * s, z + dz * s); if (r) return Math.abs(dx * Math.sin(r.seg.th) - dz * Math.cos(r.seg.th)) < .45 ? null : this.lightFor(x + dx * s, z + dz * s, r.seg.th)?.c ?? null; } return null; }
  crossingAt(x, z, r = 6) { let best = null, d = Infinity; for (const c of this.crossHash.near(x, z, r + 10)) { const q = Math.hypot(c.x - x, c.z - z); if (q < d && q < r + c.w / 2) { d = q; best = c; } } return best; }
}
