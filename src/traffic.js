// Cars on the streets and people on the pavements, only round the players. Cars keep right and wait at red lights. Each has
// its real length and width and follows a smooth line through the bends. The stretch it needs for stopping is its claim:
// no other car drives into it, and it stops for everybody who stands there. A junction is entered only if it can be left again.
import { BUSY } from './town.js';
// half the length and half the width of each kind of car; 4 van, 5 bus
export const HALF = [2.05, 2.35, 2.05, 2.35, 3.05, 4.85], WIDE = [.9, .9, .9, .9, 1.03, 1.25], ROOF = [1.5, 1.5, 1.5, 1.5, 1.9, 2.9];
const BRAKE = 4.5, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const box = (c, x, z, th) => ({ x, z, c: Math.cos(th), s: Math.sin(th), th, l: HALF[c.kind], w: WIDE[c.kind] });
// do two boxes touch? front: extra room in front of p, side: beside it
export const touch = (p, q, front = 0, side = 0) => {
  const dx = q.x - p.x, dz = q.z - p.z, r = p.l + front + q.l + 1.6; if (dx * dx + dz * dz > r * r) return false; const cc = Math.abs(p.c * q.c + p.s * q.s), ss = Math.abs(p.c * q.s - p.s * q.c), l = p.l + front / 2, w = p.w + side, f = dx * p.c + dz * p.s - front / 2, g = -dx * p.s + dz * p.c;
  if (Math.abs(f) > l + q.l * cc + q.w * ss || Math.abs(g) > w + q.l * ss + q.w * cc) return false; const ex = -dx + p.c * front / 2, ez = -dz + p.s * front / 2; return Math.abs(ex * q.c + ez * q.s) <= q.l + l * cc + w * ss && Math.abs(-ex * q.s + ez * q.c) <= q.w + l * ss + w * cc;
};
// how far a point is from a box, front: counted from so far before it
export const away = (p, x, z, front = 0) => { const dx = x - p.x, dz = z - p.z, f = dx * p.c + dz * p.s; return Math.hypot(Math.max(0, f - p.l - front, -f - p.l), Math.max(0, Math.abs(-dx * p.s + dz * p.c) - p.w)); };
export class Traffic {
  constructor(town, { cars = 22, people = 22, random = Math.random, boxes = null } = {}) { this.town = town; this.boxes = boxes; this.R = random; this.nCars = cars; this.nPeople = people; this.cars = []; this.people = []; this.t = 0; this.id = 0; this.roads = town.edges.filter((e) => e.len > 6); this.paths = town.walk.filter((s) => s.len > 4 && s.w.c !== 'steps' && town.main(s.a) && this.free(s.a, s.b)); }
  // no house stands across this piece of path
  free(a, b) { return !this.town.blocked(...this.town.nodes[a], ...this.town.nodes[b]); }
  weight(e) { return e.w.c === 'primary' ? 1 : e.w.c === 'secondary' || e.w.c === 'tertiary' ? .9 : .35; }
  // a place not too near and not too far from somebody
  pick(list, eyes, a, b, place) { for (let k = 0; k < 40; k++) { const e = list[Math.floor(this.R() * list.length)], [x, z] = place(e), d = Math.min(...eyes.map((p) => Math.hypot(p.x - x, p.z - z))); if (d > a && d < b) return e; } return null; }
  update(dt, eyes, blocks) { this.t += dt; if (!eyes.length) return; this.near(eyes); this.drive(dt, blocks); this.stroll(dt, blocks); }
  near(eyes) { this.eyes = eyes;
    const N = this.town.nodes, far = (p, d) => Math.min(...eyes.map((q) => Math.hypot(q.x - p.x, q.z - p.z))) > d; this.cars = this.cars.filter((c) => !far(c, 260)); this.people = this.people.filter((c) => !far(c, 130));
    if (!this.closeT || this.t - this.closeT > 2 || !this.close) { this.closeT = this.t; const near = (x, z, d) => eyes.some((p) => Math.abs(p.x - x) < d && Math.abs(p.z - z) < d); this.close = this.roads.filter((e) => near(...N[e.a], 240)); this.closeP = this.paths.filter((e) => near(...N[e.a], 115)); }
    for (let k = 0; k < 3 && this.cars.length < this.nCars && this.close.length; k++) { const e = this.pick(this.close, eyes, this.t < 2 ? 25 : 90, 235, (q) => N[q.a]); if (!e || this.R() > this.weight(e)) continue; const s = this.R() * e.len * .6, kind = Math.floor(this.R() * (BUSY.has(e.w.c) ? 6 : 5)), c = this.car(e, s, kind); if (!c || this.cars.some((o) => o.claim.some((q) => touch(c.now, q, 8, .6))) || [...eyes, ...this.people].some((p) => away(c.now, p.x, p.z) < 3)) continue; this.cars.push(c); }
    for (let k = 0; k < 2 && this.people.length < this.nPeople && this.closeP.length; k++) { const s = this.pick(this.closeP, eyes, this.t < 2 ? 6 : 40, 110, (q) => N[q.a]); if (!s) continue; const p = { id: ++this.id, from: s.a, to: s.b, w: s.w, s: 0, len: s.len, v: 1 + this.R() * .7, side: this.R() < .5 ? 1 : -1, look: this.R(), t: this.R() * 9, o: 0, late: 0, x: 0, z: 0, th: 0 }; [p.x, p.z] = this.foot(p); if (!this.cars.some((c) => away(c.now, p.x, p.z) < 1)) this.people.push(p); }
  }
  lane(e, s) { const [x, z] = this.town.nodes[e.a], off = e.w.o ? 0 : e.w.w / 4; return [x + e.ux * s - e.uz * off, z + e.uz * s + e.ux * off]; }
  // a bus for the stop at (x, z): it comes from up to 45 m away and halts there, or stands there already (now). It drives by the rules of all others
  bring(x, z, now = false) {
    const N = this.town.nodes, off = (e) => { const [a, b] = N[e.a], s = Math.max(0, Math.min(e.len, (x - a) * e.ux + (z - b) * e.uz)); return { e, s, d: Math.hypot(a + e.ux * s - x, b + e.uz * s - z), right: (x - a) * -e.uz + (z - b) * e.ux > 0 }; }, l = this.town.edges.filter((e) => Math.abs(N[e.a][0] - x) < 260 && Math.abs(N[e.a][1] - z) < 260).map(off).filter((q) => q.d < 22).sort((a, b) => a.d - b.d + (b.right - a.right) * 8 + (BUSY.has(b.e.w.c) - BUSY.has(a.e.w.c)) * 3); if (!l.length) return null;
    let e = l[0].e, s = l[0].s; const way = [], back = now ? HALF[5] + 1 : 45; while (s < back) { const p = this.town.edges.filter((q) => q.b === e.a && q.a !== e.b && Math.cos(q.th - e.th) > .3).sort((a, b) => Math.cos(b.th - e.th) - Math.cos(a.th - e.th))[0]; if (!p) break; way.unshift(e); e = p; s += p.len; }
    const c = this.car(e, Math.max(HALF[5], s - back), 5, 7, way); if (!c) return null; let best = 1e9; for (const [a, b, m] of c.pts) { const d = Math.hypot(a - x, b - z); if (d < best) { best = d; c.halt = Math.max(c.at, m - 2.5); } } if (now) { c.at = c.halt; c.v = 0; this.stand(c); c.leave = this.t + 6; } this.cars = this.cars.filter((o) => !touch(c.now, o.now, 6, .8)); this.cars.push(c); return c;
  }
  // where to at the end of a street; buses stay on the wide ones
  choose(e, kind = 0) { let l = this.town.out[e.b].filter((q) => q.b !== e.a); if (kind === 5) { const b = l.filter((q) => BUSY.has(q.w.c) || q.w.c.endsWith('_link')); if (b.length) l = b; } const wide = l.filter((q) => Math.cos(q.th - e.th) > -.6), m = wide.length ? wide : l.length ? l : this.town.out[e.b]; if (!m.length) return null; let sum = 0; const w = m.map((q) => { const k = this.weight(q) * (Math.cos(q.th - e.th) > .8 ? 2.5 : 1); sum += k; return k; }); let r = this.R() * sum; for (let i = 0; i < m.length; i++) if ((r -= w[i]) <= 0) return m[i]; return m[0]; }
  // a car that is s metres along the street e. raw: the line of its lane, a point each metre; pts: the same, rounded, as [x, z, metres so far]
  car(e, s, kind, v = 6, way = null) {
    const c = { id: ++this.id, kind, hue: Math.floor(this.R() * 8), e, first: e, v, at: 0, raw: [], pts: [], marks: [], wait: 0, h: kind === 5 ? 5 : 3, end: false, gone: false, way }, A = this.lane(e, Math.max(0, s - HALF[kind])); c.last = A; c.raw.push(A); this.extend(c); c.at = Math.min(HALF[kind], s); if (c.pts.length < 25) return null; c.v = Math.min(v, this.top(c)); this.stand(c); return c;
  }
  // the line goes on: to where the lanes of this street and the next one meet
  extend(c) {
    while (!c.end && (c.pts.at(-1)?.[2] ?? 0) < c.at + 75) {
      const e = c.e, n = c.way?.shift() ?? this.choose(e, c.kind), B = this.lane(e, e.len); let V = B, back = null; if (!n) c.end = true; else if (Math.cos(n.th - e.th) < -.9) { // the only way is back: round in a small circle
        const r = c.kind === 5 ? 5 : 2.8, [x, z] = this.town.nodes[e.b], o = e.len > r ? r * .7 : 0; back = Array.from({ length: Math.ceil(r * 3.2) + 1 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / Math.ceil(r * 3.2), f = Math.cos(a) * r - o, g = -Math.sin(a) * r; return [x + e.ux * f - e.uz * g, z + e.uz * f + e.ux * g]; }); V = back[0];
      } else { const A = this.lane(n, 0), k = e.ux * n.uz - e.uz * n.ux; V = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (Math.abs(k) > .25) { const u = ((A[0] - B[0]) * n.uz - (A[1] - B[1]) * n.ux) / k; if (Math.abs(u) < 8) V = [B[0] + e.ux * u, B[1] + e.uz * u]; } }
      const dx = V[0] - c.last[0], dz = V[1] - c.last[1], d = Math.hypot(dx, dz); if (dx * e.ux + dz * e.uz > 0 || d > 3) { const m = Math.max(1, Math.round(d)); for (let i = 1; i <= m; i++) c.raw.push([c.last[0] + dx * i / m, c.last[1] + dz * i / m]); c.last = V; }
      if (back) { c.raw.push(...back.slice(1)); c.last = back.at(-1); }
      if (n) { c.marks.push({ i: c.raw.length - 1, n: e.b, th: e.th, cross: new Set([...this.town.out[e.b].map((q) => q.b), e.a]).size > 2, line: 3 + Math.max(...this.town.out[e.b].map((q) => q.w.w / 2)), e: n }); c.e = n; }
      for (let i = c.pts.length; i < c.raw.length - (c.end ? 0 : c.h); i++) { const h = Math.min(c.h, i, c.raw.length - 1 - i); let x = 0, z = 0, w = 0; for (let j = -h; j <= h; j++) { const g = c.h + 1 - Math.abs(j); x += c.raw[i + j][0] * g; z += c.raw[i + j][1] * g; w += g; } x /= w; z /= w; const o = c.pts[i - 1]; c.pts.push([x, z, o ? o[2] + Math.hypot(x - o[0], z - o[1]) : 0]); }
    }
    // forget what lies far behind
    if (c.pts.length > 160 && c.pts[60][2] < c.at - 20) { c.raw.splice(0, 60); c.pts.splice(0, 60); for (const m of c.marks) if ((m.i -= 60) < 0) c.first = m.e; c.marks = c.marks.filter((m) => m.i >= 0); }
  }
  spot(c, s) { const l = c.pts; let a = 0, b = l.length - 1; if (s <= l[0][2]) b = 1; else if (s >= l[b][2]) a = b - 1; else while (b - a > 1) { const m = (a + b) >> 1; if (l[m][2] <= s) a = m; else b = m; } const p = l[a], q = l[b], u = (s - p[2]) / (q[2] - p[2] || 1); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; }
  // the car when it is there: front and back wheels are on the line
  pose(c, s) { const b = HALF[c.kind] * .6, f = this.spot(c, s + b), r = this.spot(c, s - b); return box(c, (f[0] + r[0]) / 2, (f[1] + r[1]) / 2, Math.atan2(f[1] - r[1], f[0] - r[0])); }
  stand(c) { c.now = this.pose(c, c.at); c.x = c.now.x; c.z = c.now.z; c.th = c.now.th; c.claim = [c.now]; const to = Math.max(c.at + c.v * c.v / (2 * BRAKE), c.through ?? 0); for (let s = c.at + 2; s < to + 2; s += 2) c.claim.push(this.pose(c, Math.min(s, to))); }
  top(c) { const m = c.marks.findLast((q) => c.pts[q.i]?.[2] <= c.at), w = (m?.e ?? c.first).w.c; return w === 'living_street' ? 3 : w === 'residential' ? 8 : c.kind === 5 ? 10.5 : 12.5; }
  drive(dt, blocks) {
    const T = this.town; for (const c of this.cars) {
      this.extend(c); const L = HALF[c.kind], end = c.pts.at(-1)[2]; if (c.leave && this.t > c.leave) c.halt = c.leave = 0; if (c.at > end - L - 1) { c.gone = true; continue; } let top = this.top(c), stop = end, who = false; c.red = false; const near = c.marks.map((m) => ({ m, d: c.pts[m.i]?.[2] ?? 1e9 })).filter((q) => q.d > c.at - 60 && q.d < c.at + 50);
      // red light: only the first one of a junction counts, those behind it are for the others
      const met = new Set(); for (const { m, d } of near) { const j = T.signalAt.get(m.n); if (!j || met.has(j)) continue; met.add(j); const line = d - L - 2.5; if (line < c.at - 1.5) continue; const p = T.phase(j, m.th, this.t); if (p !== 'green' && line - c.at > c.v * c.v / (p === 'yellow' ? 9 : 16) - .3) { stop = Math.min(stop, line); c.red = true; } }
      // junctions: from the line to where the back is out again; several close together are one
      const boxes = []; for (const { m, d } of near) if (m.cross) { const a = d - m.line - L, b = d + m.line + L, o = boxes.at(-1); if (o && a < o.b && b - o.a < 55) o.b = b; else boxes.push({ a, b }); }
      let look = c.at + top * top / (2 * BRAKE) + 2; const far = look; for (const q of boxes) if (q.a >= c.at - .5 && q.a < far) look = Math.max(look, q.b); look = Math.min(look, end - L);
      const cars = this.cars.filter((o) => o !== c && Math.hypot(o.x - c.x, o.z - c.z) < look - c.at + 45), men = []; for (const b of blocks) if (Math.hypot(b.x - c.x, b.z - c.z) < look - c.at + 9 && b.y - T.height(b.x, b.z) < 2.5) men.push([b.x, b.z, T.roadAt(b.x, b.z) ? .65 : .42, 2, true]); for (const p of this.people) if (Math.hypot(p.x - c.x, p.z - c.z) < look - c.at + 9) men.push([p.x, p.z, p.road ? .65 : c.wait > 3 ? .28 : .4, p.road ? 1.8 : .3, false, p]);
      for (const m of men) m[6] = away(c.now, m[0], m[1]);
      // somebody right beside the car does not hold it up as long as it does not come closer
      let man = null; const hits = (q) => { man = men.find(([x, z, r, f, , , d]) => away(q, x, z, f) < r && !(d < r && d > .24 && away(q, x, z) > Math.max(.24, d - .04))); c.by = man ?? cars.find((o) => o.claim.some((k) => touch(q, k, c.wait > 8 ? .3 : 1.3, .08))); return !!c.by; };
      // the claim is free of cars, so for them an ordinary stop is enough; for people it may have to be a sudden one
      const least = c.at + Math.max(0, c.v - BRAKE * dt) ** 2 / (2 * BRAKE); let q = c.now, s = c.at; if (hits(q)) { stop = Math.min(stop, man ? c.at : least); who = !!man?.[4]; } else for (; s < Math.min(look, Math.max(stop, far)); ) { const o = s + 1, n = this.pose(c, o), bend = Math.abs(turn(n.th - q.th)); if (bend > .02) top = Math.min(top, Math.sqrt(Math.max(5, 2.4 / bend) + 5 * (s - c.at))); if (hits(n)) { let a = s, b = o, m0 = man; for (let i = 0; i < 4; i++) { const m = (a + b) / 2; if (hits(this.pose(c, m))) { b = m; m0 = man; } else a = m; } who = !!m0?.[4]; stop = Math.min(stop, m0 ? a : Math.max(a, least)); break; } q = n; s = o; }
      // no way out of the junction yet: wait before it
      c.through = null; for (const b of boxes) { if (c.at > b.b) continue; if (b.a < c.at - .5) { if (c.inside) c.through = Math.min(b.b, Math.max(c.at, stop)); continue; } if (b.a < far && stop < b.b) stop = Math.min(stop, b.a); } const next = boxes.find((b) => b.a >= c.at - .5);
      if (c.halt && c.halt > c.at - .5) stop = Math.min(stop, c.halt); // a bus halts at its stop, even if that is at a junction
      const room = Math.max(0, stop - c.at), safe = Math.min(top, Math.sqrt(2 * BRAKE * room)); c.horn = who && c.v > 5 && room < 5; c.v = c.v > safe ? Math.max(safe, c.v - 14 * dt) : Math.min(safe, c.v + 2.6 * dt); const d = Math.min(c.v * dt, room); if (room < .02) c.v = 0; c.at += d;
      if (next && c.at > next.a - .5 && stop > next.a) { c.inside = true; c.through = Math.min(next.b, stop); } else if (!boxes.some((b) => c.at > b.a - .5 && c.at < b.b)) c.inside = false;
      this.stand(c); c.wait = c.v < .3 && !who ? c.wait + dt : 0; if (c.wait > (this.eyes?.some((p) => Math.hypot(p.x - c.x, p.z - c.z) < 60) ? 120 : 50)) c.gone = true;
    } this.cars = this.cars.filter((c) => !c.gone);
  }
  // cars are solid: whoever runs into one is put beside it
  push(p, r = .36) { let hit = false; for (const c of this.cars) { const q = c.now; if (Math.abs(q.x - p.x) > 7 || Math.abs(q.z - p.z) > 7 || p.y - this.town.height(c.x, c.z) > ROOF[c.kind]) continue; const dx = p.x - q.x, dz = p.z - q.z, f = dx * q.c + dz * q.s, g = -dx * q.s + dz * q.c, a = q.l + r - Math.abs(f), b = q.w + r - Math.abs(g); if (a <= 0 || b <= 0) continue; const m = a < b ? [Math.sign(f) * a, 0] : [0, (Math.sign(g) || 1) * b]; p.x += m[0] * q.c - m[1] * q.s; p.z += m[0] * q.s + m[1] * q.c; hit = true; } return hit; }
  // the step (mx, mz) of somebody near a car: null, nothing in the way; else what to do instead: wait for a moving one, walk round a standing one
  beside(p, mx, mz, dt) {
    const x = p.x + mx, z = p.z + mz; for (const c of this.cars) { if (Math.hypot(c.x - x, c.z - z) > 26) continue; const n = away(c.now, x, z); if (n < (c.v > .5 ? .5 : .3) && n < away(c.now, p.x, p.z)) { if (c.v > .5) return [0, 0]; const q = c.now, f = (p.x - q.x) * q.c + (p.z - q.z) * q.s, k = (f > q.l * .3 ? 1 : -1) * p.v * dt; return [q.c * k, q.s * k]; } if (c.v > .5 && c.claim.some((q, i) => i && away(q, x, z) < .7 && away(q, p.x, p.z) >= .7)) return [0, 0]; } return null;
  }
  // somebody at the kerb looks first: is a car about to pass where the way over the street leads?
  danger(p) { const T = this.town, [x, z] = this.foot(p); let dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 1e-3) return false; dx /= d; dz /= d; const on = T.roadAt(p.x + dx * .5, p.z + dz * .5); if (!on) return false; const w = on.w.w + 1.5; return this.cars.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < 32 && c.claim.some((q, i) => { if (i && c.v < .5) return false; for (let k = .5; k < w; k += .8) if (away(q, p.x + dx * k, p.z + dz * k) < .7) return true; return false; })); }
  foot(p) { const N = this.town.nodes, [ax, az] = N[p.from], [bx, bz] = N[p.to], u = p.s / p.len, l = p.len, off = (p.w.drive ? p.w.w / 2 + .9 : .5) * p.side + p.o; return [ax + (bx - ax) * u - (bz - az) / l * off, az + (bz - az) * u + (bx - ax) / l * off]; }
  // is the next step one onto a carriageway whose light for people is not green? The street stepped on decides, not the nearest lamp
  red(p) { const T = this.town, [x, z] = this.foot(p), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 1e-4) return false; const k = Math.min(1, .5 / d), q = T.roadAt(p.x + dx * k, p.z + dz * k) ?? T.roadAt(p.x + dx / d * .5, p.z + dz / d * .5); if (!q) return false; const c = T.crossingAt(q.x, q.z, 5); return !!c?.lit && T.walkSign({ j: c.j, th: q.seg.th }, this.t) !== 'green'; }
  // everything solid close to somebody, as [x, z, half length along (ux, uz), half width across it]
  solid(p, ux, uz, blocks) {
    const l = this.town.poles(p.x, p.z, 4).map(([x, z, r]) => [x, z, r, r]), y = p.y; for (const b of this.boxes?.list ?? []) { if (b.thin || Math.abs(b.x - p.x) > 8 || Math.abs(b.z - p.z) > 8 || b.y + b.h < y + .3 || b.y > y + 1.7) continue; const c = Math.abs(b.cos * ux + b.sin * uz), s = Math.abs(b.cos * uz - b.sin * ux); l.push([b.x, b.z, b.hx * c + b.hz * s, b.hx * s + b.hz * c]); }
    for (const b of blocks) if (Math.abs(b.x - p.x) < 5 && Math.abs(b.z - p.z) < 5 && Math.abs((b.y ?? y) - y) < 1.5) l.push([b.x, b.z, .34, .34]); return l;
  }
  // how far to step aside from the usual line so that nothing is in the way; null: there is no room
  aside(p, blocks) {
    const N = this.town.nodes, [ax, az] = N[p.from], [bx, bz] = N[p.to], ux = (bx - ax) / p.len, uz = (bz - az) / p.len, at = (x, z) => [(x - ax) * ux + (z - az) * uz, -(x - ax) * uz + (z - az) * ux], line = (p.w.drive ? p.w.w / 2 + .9 : .5) * p.side, [f0] = at(p.x, p.z), R = .4;
    const l = this.solid(p, ux, uz, blocks).map(([x, z, hf, hs]) => { const [f, s] = at(x, z); return { f, s, hf, a: s - hs - R - line, b: s + hs + R - line }; }).filter((q) => q.f - f0 > -q.hf - .6 && q.f - f0 < q.hf + 2.8); if (!l.some((q) => q.a < 0 && q.b > 0)) return 0;
    let best = null, cost = 1e9; for (const o of l.flatMap((q) => [q.a - .01, q.b + .01])) { if (Math.abs(o) > 4 || l.some((q) => q.a < o && q.b > o)) continue; let c = Math.abs(o) + Math.abs(o - p.o) * .5; if (c >= cost) continue; const spots = l.map((q) => [ax + ux * q.f - uz * (line + o), az + uz * q.f + ux * (line + o)]); if (spots.some(([x, z]) => this.town.wallNear(x, z, .3))) continue; if (spots.some(([x, z]) => this.town.roadAt(x, z))) c += 5; if (c < cost) { cost = c; best = o; } } return best;
  }
  back(p) { [p.from, p.to] = [p.to, p.from]; p.s = p.len - p.s; p.side = -p.side; p.o = -p.o; p.late = 0; }
  stroll(dt, blocks = []) {
    const T = this.town; for (const p of this.people) {
      const ox = p.x, oz = p.z; p.y = T.height(ox, oz); const on = T.roadAt(p.x, p.z); p.road = !!on; p.stop = !on && (!!p.stop && this.red(p) || this.danger(p)); const o = this.aside(p, blocks), full = o === null; if (!full) p.o += Math.max(-1.6 * dt, Math.min(1.6 * dt, o - p.o));
      const [gx, gz] = this.foot(p), behind = Math.hypot(gx - p.x, gz - p.z); if (!p.stop && !full && behind < 1.6) { p.s += p.v * dt * (on ? 1.5 : 1); p.late = Math.max(0, p.late - dt); } else if (!p.stop) { p.late += dt; if (p.late > 2.5) this.back(p); }
      while (p.s > p.len) { p.s -= p.len; const l = T.links[p.to].filter((e) => e.to !== p.from && e.w.c !== 'steps' && this.free(p.to, e.to)), e = l.length ? l[Math.floor(this.R() * l.length)] : T.links[p.to].find((q) => q.to === p.from); p.from = p.to; p.to = e.to; p.w = e.w; p.len = e.len; }
      p.stop ||= !on && (this.red(p) || this.danger(p)); const [x, z] = this.foot(p), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), m = Math.min(d, (p.v * 1.9 + .4) * dt), next = d > .02 && !p.stop && !full ? this.beside(p, dx / d * m, dz / d * m, dt) : null, wait = p.stop || full || !!next; if (next) { p.s = Math.max(0, p.s - p.v * dt * (on ? 1.5 : 1)); p.x += next[0]; p.z += next[1]; }
      // a car waits for somebody who only stands there: out of its way
      const c = this.cars.find((q) => q.wait > 2 && q.by?.[5] === p); if (c && (!next || p.stop)) { const q = c.now, g = -(p.x - q.x) * q.s + (p.z - q.z) * q.c, k = (g < 0 ? -1 : 1) * 1.1 * dt; p.x -= q.s * k; p.z += q.c * k; } if (d > .02 && !wait) { p.x += dx / d * m; p.z += dz / d * m; let a = Math.atan2(dx, dz) - p.th; a = Math.atan2(Math.sin(a), Math.cos(a)); p.th += a * (1 - Math.exp(-7 * dt)); }
      // whatever still touches: out of it, round to one side
      const px = p.x, pz = p.z; this.boxes?.push(p, .26, 1.6, false); for (const [cx, cz, r] of [...T.poles(p.x, p.z, 1), ...blocks.filter((b) => Math.abs((b.y ?? p.y) - p.y) < 1.5).map((b) => [b.x, b.z, .34]), ...this.people.filter((q) => q !== p).map((q) => [q.x, q.z, .2])]) { const ex = p.x - cx, ez = p.z - cz, e = Math.hypot(ex, ez), k = r + .26; if (e >= k || e < 1e-6) continue; const h = Math.min(k - e, 2.5 * dt); p.x += ex / e * h - ez / e * h * .5; p.z += ez / e * h + ex / e * h * .5; }
      if (!on && T.roadAt(p.x, p.z) && !T.roadAt(px, pz)) { p.x = px; p.z = pz; } if (T.blocked(ox, oz, p.x, p.z)) { p.x = ox; p.z = oz; p.late += dt; } p.t += wait ? 0 : p.v * dt; p.still = wait;
    }
  }
}
