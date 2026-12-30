// The rooms behind the signs: bakery, pharmacy, doctor's practice and parish hall, and what stands at the school. g is the game (main.js).
// Like shop, pool, flat and library they lie far outside the town. All of them are made up, not copies of the real ones.
import { Kit, board, tag } from './shapes.js';
import { model } from './things.js';
import { person } from './figures.js';
// middle, half width and depth for the camera, where one comes in
export const ROOMS4 = { bakery: { x: 9000, z: 0, w: 7.4, d: 6.4, sx: 3.6, sz: 4.6 }, pharmacy: { x: 10000, z: 0, w: 7.4, d: 6.4, sx: 0, sz: 4.6 }, practice: { x: 11000, z: 0, w: 10.4, d: 7.4, sx: -6, sz: 5.4 }, parish: { x: 12000, z: 0, w: 9.4, d: 8.4, sx: 0, sz: 5.6 } };
const WOOD = '#c98f3d', DARK = '#8c6a4f', CREAM = '#f6efe2';
function begin(g, C, w, d, floor, wall, line) {
  const k = g.room(C, w, d, floor, wall), r = {
    k, solid: (x, z, hx, hz, h, y = 0) => g.boxes.add({ x: C.x + x, z: C.z + z, y, hx, hz, h }), box: (c, x, y, z, a, b, e, ry = 0) => k.add('box', c, C.x + x, y, C.z + z, a, b, e, 0, ry, 0), add: (geo, c, x, y, z, ...o) => k.add(geo, c, C.x + x, y, C.z + z, ...o),
    sign: (t, x, y, z, o) => { const m = tag(t, .5, o); m.position.set(C.x + x, y, C.z + z); g.scene.add(m); }, plate: (t, w2, h, x, y, z, o) => { const m = board(t, w2, h, o); m.position.set(C.x + x, y, C.z + z); g.scene.add(m); return m; },
    put: (n, x, y, z, o = {}) => { const m = model(n); m.position.set(C.x + x, y, C.z + z); m.rotation.y = o.ry ?? 0; m.scale.setScalar(o.s ?? 1); g.scene.add(m); return m; }, man: (n, x, z, yaw, o = {}) => { const m = person(n, { bag: false, ...o }); m.position.set(C.x + x, 0, C.z + z); m.rotation.y = yaw; g.scene.add(m); (g.staff ??= []).push(m); r.solid(x, z, .25, .25, 1.8); return m; },
    spot: (n, x, z, q = 1.6) => { g.inner[n] = { x: C.x + x, z: C.z + z, r: q }; }, plant: (x, z) => { r.add('tube', '#d9472f', x, .3, z, .3, .6, .3); for (const [a, y, b, s] of [[0, 1.1, 0, .5], [-.3, .9, .1, .32], [.2, 1.5, -.1, .34]]) r.add('low', '#3f9e58', x + a, y, z + b, s); r.solid(x, z, .3, .3, 1.6); },
    window: (x, z, side = 0) => { const a = (c, h, t, e, up = 0) => (side ? r.box(c, x, 1.8 + up, z, e, t, h) : r.box(c, x, 1.8 + up, z, h, t, e)); a('#ffffff', 1.9, 1.7, .08); a('#a9d8ec', 1.66, 1.46, .12); a('#ffffff', .09, 1.5, .15); a('#ffffff', 1.7, .09, .15); },
    door: (x, z) => { r.box('#8c4a2f', x, 1.1, z, 1.6, 2.2, .1); r.add('ball', '#f4d35e', x + .55, 1.05, z - .08, .07); r.sign('Ausgang', x, 2.7, z - .2); }, chair: (x, z, yaw, c = '#2f7fd0') => { const s = Math.sin(yaw), q = Math.cos(yaw); r.box(c, x, .42, z, .52, .07, .52, yaw); r.box(c, x - s * .25, .74, z - q * .25, .52, .58, .06, yaw); for (const a of [-.2, .2]) for (const b of [-.2, .2]) r.box('#26222b', x + a, .2, z + b, .04, .4, .04); r.solid(x, z, .25, .25, .46); },
    // an open shelf with boards; what lies on it is put there
    rack: (x, z, w2, boards, h, c = DARK) => { r.box(c, x, h / 2, z - .27, w2, h, .06); for (const s of [-1, 1]) r.box(c, x + s * w2 / 2, h / 2, z, .1, h, .6); for (const y of boards) r.box(CREAM, x, y - .035, z, w2, .07, .58); r.solid(x, z, w2 / 2, .3, h); },
    end: () => g.scene.add(k.mesh()),
  }; for (let i = -Math.floor(w / 2) + 1; i < w / 2; i += 2) r.box(line, i, .005, 0, .05, .01, d - .6); return r;
}
export function furnish(g) { bakery(g, ROOMS4.bakery); pharmacy(g, ROOMS4.pharmacy); practice(g, ROOMS4.practice); parish(g, ROOMS4.parish); }
function bakery(g, C) {
  const r = begin(g, C, 16, 14, '#e8c792', '#fbe9cd', '#d8b47c'), loaf = (x, y, z, s = 1) => { r.add('ball', '#b8742f', x, y + .13 * s, z, .3 * s, .15 * s, .17 * s); for (const a of [-.13, 0, .13]) r.box('#f3d9a8', x + a * s, y + .265 * s, z, .03, .02, .16 * s, .5); };
  for (let j = 0; j < 2; j++) { r.box(WOOD, 2, 1.25 + j * .62, -6.45, 9, .08, .7); for (let i = 0; i < 9; i++) loaf(-2 + i, 1.3 + j * .62, -6.45, .95 + (i + j) % 3 * .06); } r.box(DARK, 2, .5, -6.45, 9, 1, .7);
  r.box('#8c4a2f', 2, .5, -3.4, 8, 1, .9); r.box(CREAM, 2, 1.03, -3.4, 8.1, .06, 1); r.box('#cfeaf2', 3.9, 1.19, -3, 3.6, .26, .04); r.solid(2, -3.4, 4.05, .5, 1.06);
  for (let i = 0; i < 5; i++) { const x = 2.4 + i * .75; r.add('tube', '#ffffff', x, 1.08, -3.4, .34, .03, .34); if (i % 2) for (let q = 0; q < 6; q++) r.add('ball', '#c9822f', x + Math.cos(q) * .18, 1.15, -3.4 + Math.sin(q) * .18, .1, .08, .07); else { r.box('#e6b86a', x, 1.17, -3.4, .46, .12, .4); r.box('#fff2cf', x, 1.245, -3.4, .46, .04, .4); } }
  r.box('#26222b', -1.3, 1.25, -3.4, .5, .4, .4); r.man(4, 1.2, -4.3, 0, { apron: '#ffffff', top: '#e9e4d8' }); r.plate('Bäckerei', 5, .8, 2, 2.95, -6.8, { bg: '#8c4a2f', fg: '#fff' });
  // help yourself: rolls on the left, the bag on the small table beside them
  r.box(WOOD, -5.8, .36, -1, 2.2, .72, 1.4); r.box(CREAM, -5.8, .74, -1, 2.3, .05, 1.5); r.solid(-5.8, -1, 1.15, .75, .77); r.box(DARK, -3.2, .36, -1.6, .9, .72, .8); r.box(CREAM, -3.2, .74, -1.6, 1, .05, .9); r.solid(-3.2, -1.6, .5, .45, .77); r.sign('Brötchen', -5.8, 1.9, -1.3); r.window(-7.88, 3, 1); r.window(7.88, .5, 1); r.plant(-7, 5.8); r.door(5.6, 6.82);
  r.spot('schlange', 1.4, 1.6, 1.1); r.spot('theke', 1.4, -2.1, 1.2); r.end();
}
function pharmacy(g, C) {
  const r = begin(g, C, 16, 14, '#b9d3cc', '#e4f1ec', '#a5c3bb'); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { r.box('#ffffff', -4 + i, .35 + j * .6, -6.5, .94, .54, .6); r.add('ball', '#8d8a96', -4 + i, .35 + j * .6, -6.18, .045); }
  r.box('#ffffff', 0, .5, -3.2, 7, 1, .9); r.box('#c22b22', 0, .5, -2.73, 7, .16, .02); r.box('#cfdcd9', 0, 1.03, -3.2, 7.1, .06, 1); r.solid(0, -3.2, 3.55, .5, 1.06); r.box('#26222b', 2.4, 1.28, -3.2, .5, .42, .06); r.man(13, 0, -4.4, 0, { apron: '#ffffff', top: '#ffffff' });
  r.box('#c22b22', 0, 2.95, -6.85, .5, 1.3, .08); r.box('#c22b22', 0, 2.95, -6.84, 1.3, .5, .08); for (const s of [-1, 1]) r.plate('Apotheke', 2.6, .6, s * 2.8, 2.95, -6.8, { bg: '#c22b22', fg: '#fff' });
  // two shelves everybody may take from, the right one is high
  r.rack(-5, .4, 3.2, [.2, .95], .95, '#3f9e58'); r.rack(5.2, .4, 3, [.2, .9, 1.6], 1.6, '#2f7fd0'); r.box('#f2b632', 3, .4, .4, 1, .8, .8); r.solid(3, .4, .5, .4, .8); r.sign('Tee', -5, 2.1, .3); r.sign('Zum Mitnehmen', 5.2, 2.75, .3);
  for (const x of [-6.1, -5.3, -4.6, -3.9]) r.put('Tee', x, .2, .4, { s: .85 }); for (const x of [4.2, 5, 5.8]) { r.put('Taschentücher', x, .9, .4, { s: .85 }); r.put('Zahnpasta', x + .2, .2, .4, { s: .8 }); } r.chair(-7.2, 5, Math.PI / 2); r.chair(-7.2, 3.9, Math.PI / 2); r.plant(7, 5.8); r.window(-7.88, -3, 1); r.window(7.88, -3, 1); r.door(0, 6.82); r.spot('tresen', 0, -1.9, 1.3); r.end();
}
function practice(g, C) {
  const r = begin(g, C, 22, 16, '#b4cddb', '#e9f1ee', '#9fbccc'); // left: desk and waiting room, right: the room of the doctor; low screens between them, so that one sees over
  for (const [z, l] of [[-4, 7.6], [6, 3.6]]) { r.box('#8fc4c9', 1.6, .75, z, .16, 1.5, l); r.box('#ffffff', 1.6, 1.52, z, .22, .06, l); r.solid(1.6, z, .1, l / 2, 1.6); }
  r.box('#33608a', -6, .5, 1.6, 3.4, 1, .8); r.box(CREAM, -6, 1.03, 1.6, 3.5, .06, .9); r.solid(-6, 1.6, 1.75, .45, 1.06); r.box('#26222b', -7, 1.3, 1.5, .55, .4, .05); r.man(10, -6, .5, 0, { top: '#ffffff' }); r.sign('Anmeldung', -6, 2.5, 1.6);
  for (const x of [-7.6, -6.4, -5.2, -4]) r.chair(x, -6.9, 0, '#f2b632'); r.box(WOOD, -5.8, .4, -4, 1.7, .07, 1); for (const x of [-6.5, -5.1]) r.box(DARK, x, .2, -4, .1, .4, .8); r.solid(-5.8, -4, .85, .5, .44); r.add('tube', '#d8406a', -1.6, .015, -5.2, 1.7, .03, 1.7).add('tube', '#f4d35e', C.x - 1.6, .025, C.z - 5.2, 1.3, .03, 1.3); r.put('Bauklötze', -1.9, .04, -5.6); r.put('Auto', -1, .04, -4.8, { ry: .7 }); r.sign('Wartezimmer', -5.8, 2.6, -7.4); r.man(15, -7.6, -6.75, 0).userData.sit = .43; g.staff.at(-1).position.y = -.27;
  r.box('#ffffff', 6.2, .32, -5, 3.2, .56, 1.4); r.box('#7fc6c0', 6.2, .66, -5, 3.3, .16, 1.5); r.box('#ffffff', 7.6, .8, -5, .5, .14, 1.2); r.solid(6.2, -5, 1.65, .75, .74); r.man(6, 3.7, -4.3, 1.2, { top: '#ffffff' }); r.sign('Ärztin', 3.7, 2.4, -4.3);
  r.box('#c9ccd2', 4.6, .78, -1.8, 1.1, .06, .8); for (const x of [4.15, 5.05]) for (const z of [-2.1, -1.5]) r.box('#8d8a96', x, .38, z, .05, .76, .05); r.solid(4.6, -1.8, .55, .4, .81); r.sign('Ablage', 4.6, 1.75, -1.8);
  r.rack(8.8, 3.4, 2.4, [.2, .9, 1.6], 1.6, '#ffffff'); r.box('#f2b632', 6.9, .4, 3.4, 1, .8, .8); r.solid(6.9, 3.4, .5, .4, .8); for (const x of [8, 8.8, 9.6]) r.box(['#d9472f', '#3f9e58', '#2f7fd0'][Math.round(x) % 3], x, 1.08, 3.4, .4, .34, .3); r.plate('A\nB D\nE F G', 1, 1.5, 9.3, 1.9, -7.8, { px: 128 }); r.window(4.6, -7.83); r.window(-1.6, -7.83); r.plant(-10, 6.8); r.plant(10, 6.8); r.door(-3, 7.82);
  r.spot('anmeldung', -6, 3, 1.3); r.spot('warten', -4.6, -5.4, 1.4); r.spot('aerztin', 4.6, -3.4, 1.4); r.end();
}
function parish(g, C) {
  const r = begin(g, C, 20, 18, '#cfa36b', '#f4ead6', '#b98d57'); for (const [i, c] of ['#d9472f', '#f2b632', '#2f7fd0', '#3f9e58', '#7b2d5b'].entries()) { const x = -6 + i * 3; r.box('#ffffff', x, 1.9, -8.83, 1.2, 2.2, .08); for (const [a, y, q] of [[-.26, 1.3, 0], [.26, 1.3, 1], [-.26, 2.4, 2], [.26, 2.4, 3], [0, 1.85, 4]]) r.box([c, '#a9d8ec', '#f4d35e', '#f0907c', '#8fd0c4'][q], x + a, y, -8.79, .46, .5, .08); }
  // the bell frame at the back, the bells themselves hang in it while they are needed
  for (const x of [-4.6, 4.6]) { r.box(DARK, x, 2.1, -5.4, .3, 4.2, .3); r.box(DARK, x, .1, -5.4, .7, .2, .9); r.solid(x, -5.4, .16, .16, 4.2); } r.box(DARK, 0, 4.2, -5.4, 9.8, .3, .4); r.sign('Glocken', 0, 4.85, -5.4);
  r.box('#a87a42', -7.4, .4, -1, 3.6, .8, 4); r.box(WOOD, -7.4, .82, -1, 3.7, .06, 4.1); r.solid(-7.4, -1, 1.85, 2.05, .85); r.sign('Bühne', -8.4, 2.4, -1); r.box('#26222b', 8.2, .55, -2, 1.2, 1.1, 2); r.box('#ffffff', 7.5, .72, -2, .4, .05, 1.8); for (let i = 0; i < 7; i++) r.box('#26222b', 7.46, .76, -2.7 + i * .23, .26, .04, .08); r.solid(8, -2, .85, 1, 1.12); r.sign('Klavier', 8.2, 2, -2);
  r.box(WOOD, 7.6, .74, 4, 2.6, .08, 1.3); for (const x of [6.5, 8.7]) for (const z of [3.5, 4.5]) r.box(DARK, x, .36, z, .1, .7, .1); r.solid(7.6, 4, 1.3, .65, .78); r.man(17, 3.6, -2.6, -.5, { top: '#26262e' }); r.sign('Pfarrerin', 3.6, 2.5, -2.6); r.plant(-9, 7.8); r.plant(9, 7.8); r.window(-9.88, 4, 1); r.window(9.88, 1.4, 1); r.door(0, 8.82); r.end();
}
// at the school: a fence with a gate below the sign, a stand for bicycles, a bench, squares to hop in
export function schoolyard(g, A) {
  const G = g.view.group, H = (x, z) => g.town.height(x, z), k = new Kit(), z = A.z - A.r + .4, wide = (x, q, r) => !g.town.wallNear(x, q, r) && !g.town.roadAt(x, q, .6); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = A.x + s * (2.5 + i), y = H(x, z); if (!wide(x, z, .5)) continue; k.add('box', ['#d9472f', '#2f7fd0', '#f2b632', '#3f9e58'][i], x, y + .55, z, .16, 1.1, .1).add('cone', ['#d9472f', '#2f7fd0', '#f2b632', '#3f9e58'][i], x, y + 1.2, z, .11, .24, .11); for (const h of [.35, .8]) k.add('box', '#ffffff', x + s * .5, y + h, z, 1, .1, .05); g.boxes.add({ x: x + s * .45, z, y, hx: .52, hz: .08, h: 1 }); }
  { const x = A.x - 5, q = A.z - 1.5, y = H(x, q); if (wide(x, q, 1)) { for (let i = 0; i < 4; i++) k.add('ring', '#8d8a96', x, y + .3, q - .9 + i * .6, .34, .34, .3, 0, Math.PI / 2); g.boxes.add({ x, z: q, y, hx: .35, hz: 1.1, h: .6 }); } } { const x = A.x + 5, q = A.z - 1.5, y = H(x, q); if (wide(x, q, 1)) { k.add('box', WOOD, x, y + .45, q, .55, .08, 2).add('box', WOOD, x + .26, y + .8, q, .06, .4, 2); for (const s of [-.8, .8]) k.add('box', '#3a3540', x, y + .2, q + s, .45, .42, .08); g.boxes.add({ x, z: q, y, hx: .3, hz: 1, h: .5 }); } } G.add(k.mesh());
  [[0, 0], [0, 1], [-.4, 2], [.4, 2], [0, 3], [-.4, 4], [.4, 4]].forEach(([u, v], i) => { const x = A.x + 3 + u, q = A.z + 3.4 - v * .8, m = board(`${i + 1}`, .74, .74, { bg: ['#f4d35e', '#f0907c', '#8fd0f0'][i % 3] }); m.rotation.x = -Math.PI / 2; m.position.set(x, Math.max(H(x - .3, q), H(x + .3, q), H(x, q - .3), H(x, q + .3)) + .07, q); G.add(m); });
}
// whoever waits at the school in the morning
export function welcome(g, A) { const l = [g.person(16, A.x + 1.6, A.z - 4, -.2, { bag: false, top: '#17877f' })]; for (const [n, x, z, yaw] of [[21, -2.4, -4.4, .5], [22, -3.2, -3.4, 1.2], [23, 3.4, -2.9, -1]]) l.push(g.person(n, A.x + x, A.z + z, yaw, { size: .66, bag: true })); for (const m of l) m.userData.wave = m !== l[2]; }
// a big round container with a hole; what is thrown in is gone. at: what the game needs to know about it
export function container(g, b) {
  const y = g.town.height(b.x, b.z), k = new Kit(); k.add('tube', b.color, b.x, y + .55, b.z, .86, 1, .86).add('half', b.color, b.x, y + 1.05, b.z, .86, .62, .86).add('tube', '#3a3540', b.x, y + .06, b.z, .8, .12, .8).add('ring', '#3a3540', b.x, y + 1.72, b.z, .12, .12, .2); for (const [a, r] of [[0, .24], [Math.PI, .24]]) k.add('tube', '#ffffff', b.x, y + 1.13, b.z + Math.cos(a) * .82, r + .06, .08, r + .06, Math.PI / 2).add('tube', '#1d1822', b.x, y + 1.13, b.z + Math.cos(a) * .85, r, .08, r, Math.PI / 2);
  g.prop(k.mesh()); const t = tag(b.name, .5, { bg: b.color, fg: b.id === 'weiss' ? '#1d1822' : '#fff' }); t.position.set(b.x, y + 2.25, b.z); g.prop(t); g.boxes.add({ x: b.x, z: b.z, y, hx: .72, hz: .72, h: 1.55, set: 'quest' }); return { r: 2, verb: 'Einwerfen', shout: b.id === 'rest' ? 'PLUMPS!' : 'KLIRR!', on: Array.from({ length: 9 }, () => ({ x: b.x, y: y + .3, z: b.z, s: .5 })), ...b };
}
// the machine that takes bottles back, or a crate beside it; it looks towards -z, into the shop
export function machine(g, b) {
  const k = new Kit(), z = b.z + 1; k.add('box', b.color, b.x, 1.05, z, 1.7, 2.1, 1).add('box', CREAM, b.x, 1.2, z - .51, 1.4, 1.4, .04).add('tube', '#8d8a96', b.x, 1.05, z - .54, .34, .06, .34, Math.PI / 2).add('tube', '#1d1822', b.x, 1.05, z - .56, .27, .06, .27, Math.PI / 2).add('box', '#26222b', b.x, 1.66, z - .54, .9, .34, .04).add('box', '#8fe0a0', b.x, 1.66, z - .565, .8, .24, .02).add('box', '#26222b', b.x + .5, .72, z - .54, .3, .06, .06).add('box', '#ffffff', b.x + .5, .62, z - .56, .2, .16, .02); g.prop(k.mesh());
  const t = tag(b.name, .55, { bg: b.color, fg: '#fff' }); t.position.set(b.x, 2.6, z - .3); g.prop(t); g.boxes.add({ x: b.x, z, y: 0, hx: .85, hz: .5, h: 2.1, set: 'quest' }); return { r: 1.9, verb: 'Einwerfen', shout: b.id === 'pfand' ? 'RATTER!' : 'PLUMPS!', on: Array.from({ length: 9 }, () => ({ x: b.x, y: .4, z, s: .5 })), ...b };
}
// a market: stalls with goods and people behind and in front of them, others walk round
const WARES = [['Äpfel', 'Tomaten', 'Äpfel'], ['Teddy', 'Auto', 'Puzzle'], ['Käse', 'Brot', 'Käse'], ['Kreisel', 'Ball', 'Puzzle'], ['Tomaten', 'Salatblatt', 'Äpfel']], CLOTH = ['#d9472f', '#2f7fd0', '#f2b632', '#7b2d5b', '#3f9e58'];
export function market(g, A, stalls = 4, people = 6) {
  const T = g.town, ok = (x, z, r) => !T.wallNear(x, z, r) && !T.roadAt(x, z, .8) && !T.poles(x, z, r).length; let n = 0; for (const [u, v] of [[-7.5, -6], [7.5, -6], [-10, -1], [10, -1], [-10, 5], [10, 5], [-6, 10], [6, 10]]) { if (n >= stalls) break; const x = A.x + u, z = A.z + v; if (!ok(x, z, 1.9)) continue; const s = g.stall(x, z, CLOTH[n]); WARES[n].forEach((w, i) => g.lay(w, x - .7 + i * .7, s.y, z, { s: .9 })); g.person(31 + n * 3, x, z - 1.1, 0, { apron: CLOTH[n] }); if (ok(x, z + 1.4, .5)) g.person(40 + n, x + .3 * (n % 2 ? 1 : -1), z + 1.4, Math.PI); n++; }
  const R = 7.7, free = Array.from({ length: 24 }, (_, i) => i * Math.PI / 12).every((a) => ok(A.x + Math.cos(a) * R, A.z + Math.sin(a) * R, .5)); for (let i = 0; i < people; i++) { const a = i / people * Math.PI * 2 + .4, m = g.person(50 + i, A.x + Math.cos(a) * R, A.z + Math.sin(a) * R, a, {}); if (free) m.userData.orbit = { x: A.x, z: A.z, r: R, a, v: .8 }; } return n;
}
