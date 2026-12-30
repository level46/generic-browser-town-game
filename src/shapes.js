// Small parts stuck together: every model of the game comes from these. A Kit collects coloured pieces into one mesh.
import * as THREE from 'three';
import { tr } from './lang.js';
export const paint = new THREE.MeshLambertMaterial({ vertexColors: true }), flat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const col = new THREE.Color(), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), W = new THREE.Vector3();
const G = { ball: new THREE.SphereGeometry(1, 18, 12), low: new THREE.IcosahedronGeometry(1, 1), box: new THREE.BoxGeometry(1, 1, 1), tube: new THREE.CylinderGeometry(1, 1, 1, 14), cone: new THREE.ConeGeometry(1, 1, 10), ring: new THREE.TorusGeometry(1, .16, 8, 24), half: new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2) };
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, color, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
    const g = (typeof geo === 'string' ? G[geo] : geo), src = g.index ? g.toNonIndexed() : g, P = src.attributes.position, N = src.attributes.normal; M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), W.set(sx, sy, sz)); const n3 = new THREE.Matrix3().getNormalMatrix(M); col.set(color);
    for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(M); this.p.push(V.x, V.y, V.z); V.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); this.n.push(V.x, V.y, V.z); this.c.push(col.r, col.g, col.b); } if (src !== g) src.dispose(); return this;
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); return g; }
  mesh(mat = paint) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = true; return m; }
}
export const canvasTexture = (w, h, draw, repeat = false) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// writing on a board that stands in the world, or a small sign that always faces the player
export function board(german, w, h, { bg = '#fff', fg = '#1d1822', px = 128, edge = '#1d1822' } = {}) {
  const text = tr(german), t = canvasTexture(Math.round(w * px), Math.round(h * px), (g, W, H) => { g.fillStyle = edge; g.fillRect(0, 0, W, H); g.fillStyle = bg; const b = Math.max(4, H * .05); g.fillRect(b, b, W - 2 * b, H - 2 * b); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const rows = text.split('\n'); let s = H / rows.length * .66; g.font = `900 ${s}px system-ui, sans-serif`; const wide = Math.max(...rows.map((r) => g.measureText(r).width)); if (wide > W * .88) { s *= W * .88 / wide; g.font = `900 ${s}px system-ui, sans-serif`; } rows.forEach((r, i) => g.fillText(r, W / 2, H * (i + .5) / rows.length + s * .04)); });
  const g = new THREE.PlaneGeometry(w, h), mat = new THREE.MeshBasicMaterial({ map: t }), m = new THREE.Mesh(g, mat), back = new THREE.Mesh(g, mat); back.rotation.y = Math.PI; m.add(back); return m; // readable from behind, too
}
export function tag(german, size = .5, o = {}) { const text = tr(german), w = Math.max(1, text.length * .32 + .4), t = canvasTexture(Math.round(w * 96), 96, (g, W, H) => { g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 30); g.fillStyle = o.bg ?? '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#1d1822'; g.stroke(); g.fillStyle = o.fg ?? '#1d1822'; g.font = '800 50px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 3, W - 28); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false })); s.scale.set(w * size, size, 1); return s; }
