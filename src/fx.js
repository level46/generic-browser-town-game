// Comic signs in the picture: clouds of dust, sparkles, drops, a big ! over the head. Small flat drawings that pop up,
// fly a little and shrink away.
import * as THREE from 'three';
import { canvasTexture } from './shapes.js';
const INK = '#1a1220', TAU = Math.PI * 2;
const shape = (g, fill, w = 9) => { g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); g.fillStyle = fill; g.fill(); };
const spikes = (g, x, y, n, a, b, turn = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, q = turn + i * Math.PI / n; g.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } g.closePath(); };
const DRAW = {
  puff: (g) => { const l = [[44, 70, 26], [72, 52, 30], [90, 76, 22], [66, 82, 26]]; g.fillStyle = INK; for (const [x, y, r] of l) { g.beginPath(); g.arc(x, y, r + 6, 0, TAU); g.fill(); } g.fillStyle = '#fff'; for (const [x, y, r] of l) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.fillStyle = '#c9c2dc'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(50 + i % 3 * 13 + (Math.floor(i / 3) % 2) * 6, 76 + Math.floor(i / 3) * 10, 3.4, 0, TAU); g.fill(); } },
  spark: (g) => { spikes(g, 64, 64, 4, 56, 15, -Math.PI / 2); shape(g, '#ffe04a'); spikes(g, 64, 64, 4, 28, 8, -Math.PI / 2); g.fillStyle = '#fff'; g.fill(); },
  pink: (g) => { spikes(g, 64, 64, 4, 50, 14, -Math.PI / 2); shape(g, '#ff5fa2'); },
  drop: (g) => { g.beginPath(); g.moveTo(64, 12); g.bezierCurveTo(70, 44, 98, 62, 98, 84); g.arc(64, 84, 34, 0, Math.PI); g.bezierCurveTo(30, 62, 58, 44, 64, 12); g.closePath(); shape(g, '#5fd0ff'); g.beginPath(); g.ellipse(50, 84, 7, 14, .3, 0, TAU); g.fillStyle = '#fff'; g.fill(); },
  bang: (g) => { spikes(g, 64, 64, 11, 60, 42, .1); shape(g, '#fff', 7); g.fillStyle = '#e8202a'; g.beginPath(); g.moveTo(54, 30); g.lineTo(76, 30); g.lineTo(69, 74); g.lineTo(60, 74); g.fill(); g.beginPath(); g.arc(64, 88, 7.5, 0, TAU); g.fill(); },
  note: (g) => { g.beginPath(); g.ellipse(42, 96, 20, 15, -.4, 0, TAU); g.rect(56, 24, 7, 72); g.moveTo(60, 22); g.quadraticCurveTo(70, 46, 98, 52); g.quadraticCurveTo(84, 70, 60, 50); g.closePath(); shape(g, '#ff5fa2', 7); },
};
export class Fx {
  constructor(scene) { this.scene = scene; this.list = []; this.mat = {}; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; }
  // one sign. v: which way it flies, size in metres, on: a body it stays above
  pop(kind, x, y, z, { size = .5, life = .5, v = [0, 0, 0], on = null } = {}) {
    if (this.list.length > 48) return; const m = this.mat[kind] ??= new THREE.SpriteMaterial({ map: canvasTexture(128, 128, DRAW[kind]), depthWrite: false, alphaTest: .4 }), s = new THREE.Sprite(m); s.position.set(x, y, z); s.scale.setScalar(.001); this.scene.add(s); this.list.push({ s, size, life, v, on, x, y, z, t: 0 });
  }
  ring(kind, x, y, z, n, { r = .3, speed = 1.6, up = .6, ...o } = {}) { if (this.calm) n = Math.min(n, 2); const a0 = Math.random() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, c = Math.cos(a), q = Math.sin(a); this.pop(kind, x + c * r, y, z + q * r, { ...o, size: (o.size ?? .5) * (.75 + Math.random() * .5), v: [c * speed, up, q * speed] }); } }
  clear() { for (const f of this.list) this.scene.remove(f.s); this.list = []; }
  update(dt) {
    this.list = this.list.filter((f) => { f.t += dt; const k = f.t / f.life; if (k >= 1) { this.scene.remove(f.s); return false; } const slow = 1 - k * .6; f.x += f.v[0] * dt * slow; f.y += f.v[1] * dt * slow; f.z += f.v[2] * dt * slow; if (f.on) f.s.position.set(f.on.x + f.x, f.on.y + f.y, f.on.z + f.z); else f.s.position.set(f.x, f.y, f.z);
      f.s.scale.setScalar(f.size * (k < .18 ? .4 + k / .18 * .75 : k < .3 ? 1.15 - (k - .18) * 1.25 : k > .7 ? Math.max(.01, (1 - k) / .3) : 1)); return true; });
  }
}
