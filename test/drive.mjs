// A player strolls about in the traffic of one place for 100 seconds; nothing may touch. One file per place, so that they run side by side
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { load, seeded } from './load.mjs'; import { Traffic, touch, away } from '../src/traffic.js';
const T = load();
export const P = T.d.places;
export const drive = (k, place) => test(`${place[0]}: no vehicle ever touches another one, a person or the player, and the traffic keeps moving`, () => {
    const X = new Traffic(T, { random: seeded(k + 5) }), R = seeded(k + 50), eye = { x: place[1][0], z: place[1][1] }; eye.y = T.height(eye.x, eye.z); let a = R() * 7, seen = 0, moved = 0, bus = 0; const men = () => [...X.people, eye];
    for (let i = 0; i < 100 * 30; i++) { // the player strolls about, over the streets too
      if (i % 40 === 0) a += (R() - .5) * 2; const x = eye.x + Math.cos(a) * 4 / 30, z = eye.z + Math.sin(a) * 4 / 30; if (T.blocked(eye.x, eye.z, x, z)) a++; else { eye.x = x; eye.z = z; eye.y = T.height(x, z); } X.push(eye); X.update(1 / 30, [eye], [eye]); if (i % 5) continue;
      for (const [n, c] of X.cars.entries()) { seen++; moved += c.v > .5; bus += c.kind === 5; for (const o of X.cars.slice(n + 1)) assert.ok(!touch(c.now, o.now), `${place[0]}: ${c.id} and ${o.id} at ${c.x}, ${c.z}`); for (const p of men()) assert.ok(away(c.now, p.x, p.z) > .15, `${place[0]}: ${p === eye ? 'player' : 'person'} at ${p.x}, ${p.z}`); }
    } assert.ok(X.cars.length > 8 && X.people.length > 10); assert.ok(moved / seen > .6, `${place[0]} moving ${moved / seen}`); if (place[2]) assert.ok(bus > 50, 'buses');
});
