// The four figures, all of them invented for this game, and the people of the town. A figure looks along +z, stands at
// y = 0 and has userData.parts to move.
import * as THREE from 'three';
import { Kit } from './shapes.js';
const INK = '#221a26', part = (kit, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(kit.mesh()); return g; };
const eyes = (k, y, z, gap, r) => { for (const s of [-1, 1]) k.add('ball', INK, s * gap, y, z, r, r * 1.35, r * .7).add('ball', '#ffffff', s * gap + r * .3, y + r * .5, z + r * .55, r * .36); };
// what they are and what each is good at
export const CAST = {
  tilda: { name: 'Tilda', what: 'Bärin', can: 'Schiebt Kisten schnell und trägt alles.', kind: { speed: 6.2, jump: 8.6, strong: true }, tall: 1.75, color: '#c65f38' },
  ole: { name: 'Ole', what: 'Bär', can: 'Schiebt Kisten schnell und springt am höchsten.', kind: { speed: 5.9, jump: 9.1, strong: true }, tall: 1.8, color: '#5f7f9f' },
  stups: { name: 'Stups', what: 'Igel', can: 'Der Schnellste: rollt sich beim Rennen ein.', kind: { speed: 7.2, jump: 8.5, strong: true }, tall: .8, color: '#8a5a3c' },
  quirl: { name: 'Quirl', what: 'Ente', can: 'Flattert: springt in der Luft noch einmal und gleitet.', kind: { speed: 5.9, jump: 8.4, hops: 1, glide: true, strong: true }, tall: .85, color: '#1f9a8c' },
};
function bear({ fur, face, size = 1, wear, trim, boots, extra }) {
  const g = new THREE.Group(), body = new Kit(), head = new Kit(), arm = new Kit(), leg = new Kit();
  body.add('ball', fur, 0, .78, 0, .36, .44, .3).add('ball', wear, 0, .66, 0, .39, .36, .335).add('box', trim, 0, .84, .3, .3, .2, .05).add('ball', trim, -.13, .97, .29, .035).add('ball', trim, .13, .97, .29, .035).add('ball', fur, 0, .55, -.33, .09);
  for (const s of [-1, 1]) body.add('box', wear, s * .15, 1.03, .02, .075, .3, .56);
  // a long face with a real snout, ears at the sides
  head.add('ball', fur, 0, .2, 0, .3, .3, .28).add('ball', face, 0, .1, .27, .155, .125, .2).add('ball', INK, 0, .16, .46, .06, .045, .04).add('box', INK, 0, .035, .43, .1, .014, .02); eyes(head, .25, .25, .125, .042);
  for (const s of [-1, 1]) head.add('ball', fur, s * .25, .43, -.03, .1, .115, .055).add('ball', face, s * .25, .43, .015, .06, .07, .03).add('ball', '#f0907c', s * .2, .13, .21, .045, .03, .03);
  arm.add('ball', fur, 0, -.2, 0, .1, .25, .1).add('ball', face, 0, -.42, .02, .09); leg.add('ball', fur, 0, -.1, 0, .135, .19, .14).add('tube', boots, 0, -.25, 0, .13, .18, .13).add('ball', boots, 0, -.32, .08, .135, .08, .2); extra?.(head, body);
  const P = { body: part(body, 0, 0, 0), head: part(head, 0, 1.12, .02), l: part(arm, -.38, 1.02, 0), r: part(arm, .38, 1.02, 0), a: part(leg, -.17, .4, 0), b: part(leg, .17, .4, 0) }; for (const k in P) g.add(P[k]); g.scale.setScalar(size); g.userData = { parts: P, gait: 'walk', size }; return g;
}
const MAKE = {
  tilda: () => bear({ fur: '#c65f38', face: '#f2c79b', wear: '#17877f', trim: '#f4d35e', boots: '#f2b632', extra: (h) => { for (const s of [-1, 1]) h.add('ring', '#7b2d5b', s * .125, .25, .27, .085, .085, .06); h.add('box', '#7b2d5b', 0, .26, .3, .09, .02, .02).add('ball', '#e8557a', .24, .52, .08, .07, .05, .05).add('ball', '#e8557a', .36, .5, .06, .07, .05, .05); } }),
  ole: () => bear({ fur: '#5f7f9f', face: '#dfe3dc', size: 1.05, wear: '#4c4168', trim: '#ef7d3b', boots: '#8c4a2f', extra: (h, b) => { h.add('half', '#d9472f', 0, .34, -.01, .29, .24, .28).add('tube', '#b5351f', 0, .36, .27, .2, .03, .16).add('ball', '#f4d35e', 0, .585, 0, .04); b.add('ring', '#ef7d3b', 0, 1.07, .02, .25, .25, .5, Math.PI / 2); } }),
  lotte: () => bear({ fur: '#e39a4e', face: '#fae0b8', size: .66, wear: '#d8406a', trim: '#ffffff', boots: '#5b4fa3', extra: (h, b) => { for (const s of [-1, 1]) h.add('ball', '#5b4fa3', s * .33, .36, .02, .06); b.add('box', '#2f7fd0', 0, .82, -.36, .42, .46, .18).add('box', '#f4d35e', 0, .74, -.46, .3, .16, .04); } }),
  fips: () => bear({ fur: '#74566f', face: '#e3ccd8', size: .6, wear: '#3f9e58', trim: '#f7f3e3', boots: '#e0533d', extra: (h, b) => { h.add('half', '#f2b632', 0, .36, -.02, .27, .2, .26).add('ball', '#e0533d', 0, .58, -.02, .06); b.add('box', '#e0533d', 0, .82, -.36, .4, .44, .18).add('box', '#ffffff', 0, .74, -.46, .28, .14, .04); } }),
  stups() {
    const g = new THREE.Group(), body = new Kit(), head = new Kit(), leg = new Kit(); body.add('ball', '#8a5a3c', 0, .36, -.05, .33, .32, .38).add('ball', '#ecc9a0', 0, .31, .06, .27, .25, .32);
    for (let i = 0; i < 70; i++) { const u = (i + .5) / 70, a = i * 2.4, y = 1 - u * 1.35, r = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .5) continue; body.add('cone', i % 3 ? '#5c3a2a' : '#b98a5e', x * .35, .38 + y * .33, -.06 + z * .39, .05, .2, .05, Math.acos(Math.max(-1, Math.min(1, y))) * 1, Math.atan2(x, z), 0); }
    head.add('ball', '#ecc9a0', 0, 0, .05, .19, .18, .19).add('cone', '#ecc9a0', 0, -.03, .28, .1, .24, .1, Math.PI / 2).add('ball', INK, 0, -.02, .42, .05); eyes(head, .06, .19, .09, .034); for (const s of [-1, 1]) head.add('ball', '#8a5a3c', s * .16, .13, .02, .06, .07, .03); body.add('ring', '#d9472f', 0, .4, .24, .17, .17, .3, .2).add('cone', '#d9472f', 0, .25, .36, .1, .16, .03, Math.PI);
    leg.add('ball', '#b77d55', 0, -.05, .03, .08, .07, .12); const P = { body: part(body, 0, 0, 0), head: part(head, 0, .47, .3), a: part(leg, -.14, .1, 0), b: part(leg, .14, .1, 0) }; for (const k in P) g.add(P[k]); g.userData = { parts: P, gait: 'roll', size: 1 }; return g;
  },
  quirl() {
    const g = new THREE.Group(), body = new Kit(), head = new Kit(), wing = new Kit(), leg = new Kit(); body.add('ball', '#1f9a8c', 0, .4, 0, .25, .25, .34).add('ball', '#f6ecc9', 0, .36, .1, .2, .2, .27).add('cone', '#146b62', 0, .5, -.36, .12, .26, .08, -1.9).add('ring', '#f2b632', 0, .62, .14, .12, .12, .3, 1.3);
    head.add('ball', '#7a3f98', 0, .1, 0, .175, .18, .17).add('ball', '#f08a24', 0, .05, .2, .1, .035, .13).add('ball', '#d9701a', 0, .02, .18, .085, .025, .1).add('cone', '#7a3f98', 0, .3, -.03, .04, .14, .04, -.4); eyes(head, .13, .13, .085, .034); head.add('box', '#5c3a2a', 0, .22, .0, .36, .035, .3); for (const s of [-1, 1]) head.add('tube', '#9fd8ef', s * .08, .24, .15, .06, .04, .06, Math.PI / 2).add('ring', '#5c3a2a', s * .08, .24, .165, .065, .065, .07);
    wing.add('ball', '#146b62', 0, -.1, -.02, .05, .17, .2); leg.add('tube', '#f08a24', 0, -.07, 0, .025, .16, .025).add('ball', '#f08a24', 0, -.15, .06, .08, .025, .12); const P = { body: part(body, 0, 0, 0), head: part(head, 0, .68, .16), l: part(wing, -.25, .5, 0), r: part(wing, .25, .5, 0), a: part(leg, -.1, .18, 0), b: part(leg, .1, .18, 0) }; for (const k in P) g.add(P[k]); g.userData = { parts: P, gait: 'waddle', size: 1 }; return g;
  },
};
export const makeFigure = (id) => { const g = MAKE[id](); g.userData.t = 0; return g; };
const SKIN = ['#f3cfae', '#e0ab82', '#a86f4a', '#6f4630', '#f8dcc4'], HAIR = ['#2b1d1a', '#6b4226', '#c98f3d', '#8d8a8c', '#a5452a', '#efe3c8'], TOP = ['#d9472f', '#2f7fd0', '#f2b632', '#3f9e58', '#7b2d5b', '#f0907c', '#e9e4d8', '#33485f'], PANTS = ['#33485f', '#54453c', '#7a7f87', '#26262e', '#8a6f4d'];
export function person(n, o = {}) {
  const pick = (l, k) => l[Math.floor((Math.sin(n * 12.9898 + k * 78.233) * 43758.5453 % 1 + 1) % 1 * l.length)], skin = pick(SKIN, 1), top = o.top ?? pick(TOP, 2), hair = pick(HAIR, 3), pants = pick(PANTS, 4), g = new THREE.Group(), body = new Kit(), head = new Kit(), arm = new Kit(), leg = new Kit(), long = n % 2;
  body.add('ball', top, 0, 1.13, 0, .22, .33, .15).add('box', top, 0, .92, 0, .36, .2, .22).add('box', pants, 0, .8, 0, .34, .12, .21); if (o.apron) body.add('box', o.apron, 0, 1, .13, .3, .5, .05); if (o.bag ?? (n % 3 === 0 && !o.apron)) body.add('box', pick(TOP, 5), 0, 1.15, -.19, .3, .4, .15);
  head.add('ball', skin, 0, .14, 0, .15, .18, .16).add('ball', skin, 0, .12, .16, .025).add('half', hair, 0, .16, -.015, .17, .2, .18).add('ball', hair, 0, .14, -.08, .16, .17, .12); if (long) head.add('ball', hair, 0, -.02, -.12, .13, .2, .07); eyes(head, .14, .15, .06, .02); if (n % 5 === 0) head.add('half', pick(TOP, 6), 0, .2, 0, .18, .17, .19);
  arm.add('ball', top, 0, -.18, 0, .065, .24, .07).add('ball', skin, 0, -.42, 0, .055); leg.add('tube', pants, 0, -.36, 0, .085, .74, .09).add('ball', '#3a2f35', 0, -.73, .05, .09, .06, .15);
  const P = { body: part(body, 0, 0, 0), head: part(head, 0, 1.42, 0), l: part(arm, -.25, 1.36, 0), r: part(arm, .25, 1.36, 0), a: part(leg, -.095, .78, 0), b: part(leg, .095, .78, 0) }; for (const k in P) g.add(P[k]); const s = o.size ?? (n % 7 === 0 ? .72 : .95 + n % 4 * .03); g.scale.setScalar(s); g.userData = { parts: P, gait: 'walk', size: s, t: 0 }; return g;
}
// one moment of a figure: speed in m/s, air: not on the ground, load: carries something, ride: on the scooter
export function move(fig, dt, { speed = 0, air = false, load = false, ride = false, up = 0, push = false, wave = false, sit = false } = {}) {
  const u = fig.userData, P = u.parts, go = Math.min(1, speed / 3); u.t += dt * (ride ? 0 : Math.max(speed, .01) * 1.9 / Math.sqrt(u.size)); const s = Math.sin(u.t), idle = Math.sin(performance.now() / 500 + u.size * 9) * .015; let swing = s * .85 * go;
  if (u.gait === 'roll') { const curl = !ride && !load && (speed > 5 || air); P.body.rotation.x = curl ? P.body.rotation.x + dt * Math.max(speed, 5) * 2 : 0; P.body.position.set(0, 0, 0); if (curl) { const a = P.body.rotation.x; P.body.position.set(0, .36 - .36 * Math.cos(a), -.36 * Math.sin(a)); } P.head.visible = P.a.visible = P.b.visible = !curl; P.head.rotation.x = idle * 2; }
  if (P.a && u.gait !== 'roll' || P.a.visible) { P.a.rotation.x = sit ? -1.45 : air ? -.7 : ride ? 0 : swing; P.b.rotation.x = sit ? -1.45 : air ? .5 : ride ? .0 : -swing; }
  if (P.l) { if (u.gait === 'waddle') { const f = air ? Math.sin(performance.now() / 32) * .9 + 1.1 : .12 + Math.abs(swing) * .2; P.l.rotation.z = -f; P.r.rotation.z = f; P.body.rotation.z = P.head.rotation.z = air ? 0 : s * .12 * go; } else { P.l.rotation.x = load ? -2.9 : ride || push ? -1.35 : air ? -2.2 : -swing; P.r.rotation.x = load ? -2.9 : wave ? -2.7 + Math.sin(performance.now() / 110) * .3 : ride || push ? -1.35 : air ? -2.2 : swing; P.l.rotation.z = air ? -.4 : -.12; P.r.rotation.z = wave ? .3 : air ? .4 : .12; } }
  if (u.gait !== 'roll') { const lift = air || ride ? 0 : Math.abs(s) * .05 * go; P.body.position.y = lift + idle; P.head.rotation.x = air ? -up * .02 : .05 * go; P.body.rotation.x = ride ? .06 : .08 * go; }
}
// lying on the back, or down on one knee beside somebody; these figures keep still
export function pose(fig, how) { const P = fig.userData.parts; fig.userData.still = true; if (how === 'lie') { fig.rotation.order = 'YXZ'; fig.rotation.x = -Math.PI / 2; fig.position.y += .17; P.a.rotation.x = -.5; P.l.rotation.z = -.5; P.r.rotation.x = -2.4; P.head.rotation.x = .25; } else { fig.position.y -= .66 * fig.scale.y; P.a.rotation.x = P.b.rotation.x = 1.5; P.body.rotation.x = .22; P.head.position.z = .3; P.head.position.y = 1.39; P.head.rotation.x = .3; for (const k of ['l', 'r']) { P[k].position.z = .28; P[k].rotation.x = -.8; } } return fig; }
export function scooter() { const k = new Kit(); k.add('box', '#e0533d', 0, .14, -.02, .16, .05, .8).add('tube', '#d9d9df', 0, .55, .4, .025, .85, .025, -.12).add('tube', INK, 0, .96, .35, .025, .5, .025, 0, 0, Math.PI / 2); for (const z of [-.42, .42]) k.add('tube', INK, 0, .1, z, .1, .06, .1, 0, 0, Math.PI / 2); return k.mesh(); }
export function helmet(r = .32) { const k = new Kit(); k.add('half', '#f7f3e3', 0, 0, 0, r, r * .85, r * 1.08).add('box', '#e0533d', 0, r * .55, 0, r * .3, r * .7, r * 2); return k.mesh(); }
const BODY = ['#d9472f', '#2f7fd0', '#f2b632', '#e9e4d8', '#3f9e58', '#7a7f87', '#26262e', '#f0907c'];
export function car(kind, hue) {
  const k = new Kit(), c = BODY[hue % BODY.length], glass = '#a9d8ec', dark = '#26222b'; let L = 4, w = .85; // looks along +x
  if (kind === 5) { L = 9.6; w = 1.2; k.add('box', '#e9e4d8', 0, 1.6, 0, L, 2.5, 2.4).add('box', '#2f7fd0', 0, .95, 0, L + .04, .5, 2.44).add('box', glass, .1, 2, 0, L - .9, .9, 2.46).add('box', glass, L / 2 - .02, 1.9, 0, .1, 1.2, 2.1).add('box', '#f2b632', L / 2, 2.7, 0, .1, .26, 1.4); }
  else if (kind === 4) { L = 5.2; w = .98; k.add('box', c, 0, 1.1, 0, L, 1.5, 1.95).add('box', c, L / 2 - .1, .75, 0, 1, .75, 1.9).add('box', glass, L / 2 - .36, 1.5, 0, .5, .6, 1.8).add('box', glass, 1.2, 1.5, 0, 1, .5, 1.98); }
  else { const long = kind % 2; L = long ? 4.5 : 3.9; k.add('box', c, 0, .62, 0, L, .56, 1.74).add('box', c, long ? -.25 : -.1, 1.05, 0, L * .62, .34, 1.6).add('box', glass, long ? -.25 : -.1, 1.15, 0, L * .56, .42, 1.63).add('box', c, long ? -.3 : -.15, 1.43, 0, L * .48, .1, 1.5); }
  for (const s of [-1, 1]) { k.add('box', '#fff6d0', L / 2, .7, s * (w - .22), .08, .18, .3).add('box', '#c22b22', -L / 2, .75, s * (w - .2), .08, .18, .25); for (const x of [-1, 1]) k.add('tube', dark, x * L * .31, .33, s * (w - .08), .33, .22, .33, Math.PI / 2).add('tube', '#cfcdd2', x * L * .31, .33, s * (w + .04), .17, .03, .17, Math.PI / 2); } k.add('box', dark, L / 2 + .02, .42, 0, .1, .14, w * 1.6); return k.mesh();
}
