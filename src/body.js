// How everybody moves: walking, jumping, climbing onto boxes, pushing crates. No picture here either.
import { ROOMS } from './town.js';
export const STEP = .38, GRAVITY = 23;
// a box: middle (x, z), foot y, half sizes hx hz, height h, turned by yaw. mov: can be pushed. thin: only its top holds (a rope, a mat)
export class Boxes {
  constructor(town) { this.town = town; this.list = []; }
  add(b) { b.yaw ??= 0; b.cos = Math.cos(b.yaw); b.sin = Math.sin(b.yaw); b.y ??= this.town.height(b.x, b.z); b.vy = 0; this.list.push(b); return b; }
  remove(set) { this.list = this.list.filter((b) => b.set !== set); }
  local(b, x, z) { const dx = x - b.x, dz = z - b.z; return [dx * b.cos + dz * b.sin, -dx * b.sin + dz * b.cos]; }
  // the highest thing to stand on that is not above the feet
  floor(x, z, foot, r = .18, not = null) {
    let y = this.town.height(x, z), on = null; for (const b of this.list) { if (b === not || Math.abs(b.x - x) > 14 || Math.abs(b.z - z) > 14) continue; const [u, v] = this.local(b, x, z); if (Math.abs(u) < b.hx + r && Math.abs(v) < b.hz + r) { const top = b.y + b.h; if (top <= foot + STEP && top > y) { y = top; on = b; } } } return { y, on };
  }
  // out of every box that is in the way; crates give way if there is room for them
  push(p, r, tall, strong = true) {
    for (const b of this.list) {
      if (b.thin || Math.abs(b.x - p.x) > 14 || Math.abs(b.z - p.z) > 14 || b.y + b.h <= p.y + STEP || b.y >= p.y + tall) continue; const [u, v] = this.local(b, p.x, p.z), cu = Math.max(-b.hx, Math.min(b.hx, u)), cv = Math.max(-b.hz, Math.min(b.hz, v)); let du = u - cu, dv = v - cv, d = Math.hypot(du, dv), out;
      if (d >= r) continue; if (d < 1e-6) { const a = b.hx - Math.abs(u), c = b.hz - Math.abs(v); if (a < c) { du = Math.sign(u) || 1; dv = 0; out = a + r; } else { du = 0; dv = Math.sign(v) || 1; out = c + r; } } else { du /= d; dv /= d; out = r - d; }
      if (b.mov && strong) { // straight along one side, so that a crate does not slip away sideways
        const [mu, mv] = Math.abs(du) > Math.abs(dv) ? [-Math.sign(du), 0] : [0, -Math.sign(dv)], m = Math.min(out, .09), nx = b.x + (mu * b.cos - mv * b.sin) * m, nz = b.z + (mu * b.sin + mv * b.cos) * m; if (this.fits(b, nx, nz)) { b.x = nx; b.z = nz; b.moved = true; p.pushing = .15; out -= m; } }
      if (out > 0) { p.x += (du * b.cos - dv * b.sin) * out; p.z += (du * b.sin + dv * b.cos) * out; }
    }
  }
  fits(b, x, z) {
    const r = Math.max(b.hx, b.hz); if (x < ROOMS - 200 && this.town.wallNear(x, z, r)) return false; if (b.pen && Math.hypot(x - b.pen.x, z - b.pen.z) > b.pen.r) return false;
    for (const o of this.list) { if (o === b || o.thin || o.y + o.h <= b.y + .05 || o.y >= b.y + b.h - .05) continue; const [u, v] = this.local(o, x, z); if (Math.abs(u) < o.hx + r - .02 && Math.abs(v) < o.hz + r - .02) { const [a, c] = this.local(o, b.x, b.z); if (Math.max(Math.abs(u) - o.hx, Math.abs(v) - o.hz) <= Math.max(Math.abs(a) - o.hx, Math.abs(c) - o.hz)) return false; } } return true;
  }
  update(dt) { for (const b of this.list) if (b.mov && b.moved) { const f = this.floor(b.x, b.z, b.y + .1, b.hx * .6, b); b.vy -= GRAVITY * dt; b.y += b.vy * dt; if (b.y <= f.y) { b.y = f.y; b.vy = 0; if (!f.on) b.moved = false; } } }
}
export class Body {
  constructor(x, z, y) { this.x = x; this.z = z; this.y = y; this.vx = this.vz = this.vy = 0; this.r = .36; this.tall = 1.3; this.yaw = 0; this.ground = true; this.late = 0; this.early = 0; this.on = null; this.pushing = 0; this.hops = 0; this.swim = false; }
  // mx, mz: where to, length 0..1. jump: pressed just now. held: still pressed. kind: what this figure can do; kind.face: where it looks, also when it walks backwards
  step(dt, mx, mz, jump, held, boxes, town, kind = {}) {
    const top = (this.swim ? 2.4 : kind.ride ? 11 : kind.speed ?? 6) * (this.pushing > 0 ? .55 : 1), grip = this.ground ? (kind.ride ? 5 : 13) : 5; const k = 1 - Math.exp(-grip * dt); this.vx += (mx * top - this.vx) * k; this.vz += (mz * top - this.vz) * k; this.pushing = Math.max(0, this.pushing - dt);
    const was = this.ground, events = {}; this.early = jump ? .14 : Math.max(0, this.early - dt); this.late = this.ground ? .12 : Math.max(0, this.late - dt);
    if (this.early > 0 && (this.late > 0 || this.hops < (kind.hops ?? 0) || this.swim)) { if (this.late <= 0) this.hops++; this.vy = (kind.jump ?? 8.3) * (this.late > 0 || this.swim ? 1 : .8); this.early = this.late = 0; this.ground = false; events.jump = true; }
    this.vy -= GRAVITY * (held && this.vy > 0 ? .95 : 1.25) * dt; if (kind.glide && held && this.vy < -2.2) this.vy = -2.2; this.vy = Math.max(-26, this.vy);
    // short steps, so that nobody passes through a wall
    const n = Math.max(1, Math.ceil(Math.hypot(this.vx, this.vz) * dt / .15)); for (let i = 0; i < n; i++) { const ox = this.x, oz = this.z; this.x += this.vx * dt / n; this.z += this.vz * dt / n; boxes.push(this, this.r, this.tall, kind.strong ?? true); town.push(this, this.r); if (ox < ROOMS - 200 && town.blocked(ox, oz, this.x, this.z)) { this.x = ox; this.z = oz; } }
    const f = boxes.floor(this.x, this.z, this.y + .02); this.y += this.vy * dt;
    if (this.y <= f.y || was && this.vy <= 0 && this.y - f.y < .32) { if (!was && this.vy < -9) events.land = true; this.y = f.y; this.fell = this.vy; this.vy = 0; this.ground = true; this.hops = 0; this.on = f.on; if (f.on?.bounce) { this.vy = f.on.bounce; this.ground = false; this.late = 0; events.bounce = true; } } else { this.ground = false; this.on = null; }
    if (kind.face != null || Math.hypot(mx, mz) > .1) { const want = kind.face ?? Math.atan2(mx, mz); let d = want - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * (1 - Math.exp(-12 * dt)); } this.speed = Math.hypot(this.vx, this.vz); return events;
  }
}
