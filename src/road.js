// What one figure does at the street: was there a look to both sides before the first step, is it walking along or standing on the carriageway?
// At a green light nobody has to look first. step() gives at most one thing to say: red, busy (a light or zebra is close), look, along, play (a street where children may walk), stand, safe
import { BUSY, toSegment } from './town.js';
const SEEN = 6, WIDE = .55, OVER = 14, LATE = 1.5, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export class Road {
  constructor() { this.t = 0; this.views = []; this.on = null; this.at = null; this.go = null; }
  // did the view go to the left and to the right of the way across within the last seconds?
  looked(across) { let l = false, r = false; for (const v of this.views) { const d = turn(v.a - across); if (d > WIDE) l = true; if (d < -WIDE) r = true; } return l && r; }
  // green for people: nothing to remark on. Whoever set off on green, or just as it changed, may finish, also over a second carriageway of the same street
  green(T, l, th, t) {
    if (l && [t, t - LATE].some((q) => T.walkSign(l.c, q) === 'green')) { this.go = { t: this.t, j: l.c.j, th }; return true; }
    const g = this.go; return !!g && this.t - g.t < OVER && Math.abs(Math.sin(th - g.th)) < .6 && T.crossings.some((q) => q.j === g.j && Math.hypot(q.x - this.at.x, q.z - this.at.z) < 18);
  }
  // every carriageway here runs the way one is going: that is walking along it. At a junction one of them is being crossed
  along(T, x, z, dx, dz) { let n = 0; const l = Math.hypot(dx, dz); for (const s of T.edgeHash.near(x, z, 1)) { if (toSegment(x, z, s.ax, s.az, s.bx, s.bz).d > s.w.w / 2) continue; if (Math.abs(dx * Math.cos(s.th) + dz * Math.sin(s.th)) < l * .8) return false; n++; } return n > 0; }
  step(x, z, view, dt, T, t) {
    this.t += dt; const was = this.at ?? { x, z }, dx = x - was.x, dz = z - was.z, d = Math.hypot(dx, dz); this.at = { x, z }; if (d > 3) { this.on = this.go = null; this.views = []; }
    this.views.push({ t: this.t, a: view }); while (this.views[0].t < this.t - SEEN) this.views.shift();
    const r = T.roadAt(x, z), o = this.on; if (!r) { if (!o) return null; if (o.off === 0) o.far = Math.hypot(x - o.x, z - o.z); o.off += dt; if (o.off < 1.2) return null; this.on = null; return o.good && !o.said && o.far > o.w * .6 ? 'safe' : null; } // an island in the middle or a step back onto the kerb does not begin a new crossing
    if (!o) {
      const n = this.on = { x, z, w: r.w.w, off: 0, len: 0, along: 0, still: 0, said: 0, next: 0, good: false }; if (r.w.c === 'living_street') return null;
      const c = T.crossingAt(x, z, 4.5), l = T.lightFor(x, z, r.seg.th), seen = this.looked(Math.atan2(r.x - x, r.z - z)); n.good = seen; const shown = d && T.ahead(was.x, was.z, Math.atan2(dx, dz), 1); // what the screen has just shown
      if (this.green(T, l, r.seg.th, t) || shown && this.green(T, { c: shown }, r.seg.th, t)) return null; if (l && l.d < 4.5 + l.c.w / 2) return this.say('red');
      if (!c && BUSY.has(r.w.c) && T.crossings.some((q) => (q.lit || q.zebra) && Math.hypot(q.x - x, q.z - z) < 60)) return this.say('busy'); return seen ? null : this.say('look');
    }
    o.off = 0; o.len += d; if (d < dt * .4) o.still += dt; else o.still = 0; const edge = r.gap > -.5 && T.wallNear(x, z, 3.5); // where a house leaves no pavement one has to walk at the very edge
    if (d && !edge && this.along(T, x, z, dx, dz)) o.along += d; if (this.t < o.next) return null;
    if (o.along > 4 || o.len > o.w * 2.5 + 4 && !edge) { o.along = o.len = 0; return this.say(r.w.c === 'living_street' ? 'play' : 'along'); } if (o.still > 4 && r.w.c !== 'living_street') { o.still = 0; return this.say('stand'); } return null;
  }
  say(k) { this.on.said++; this.on.next = this.t + 6; return k; }
}
