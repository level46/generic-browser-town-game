// What all tasks share: questions with shuffled answers, change, and spots to put things on.
import { euro, guesses } from './money.js';
export const FLAT = 7000, SHOP = 5000, LIBRARY = 8000;
export const thing = (color, icon, label) => ({ color, icon, label });
export const shuffled = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
// answers in a new order each time; the right one is written first, the others with the reason why not. pic: a picture above the answers
export async function quiz(g, who, text, right, wrong, pic) { const l = shuffled([[right], ...wrong]); g.faults += await g.ui.quiz(who, text, l.map((a) => a[0]), l.findIndex((a) => a[0] === right), l.map((a) => a[1]), pic); }
export async function change(g, who, paid, sum) { const back = paid - sum, l = guesses(back, g.level, Math.random); g.faults += await g.ui.quiz(who, `Du gibst mir ${euro(paid)}, es kostet ${euro(sum)}. Wie viel bekommst du zurück?`, l.map(euro), l.indexOf(back), l.map(() => `Rechne: Wie viel fehlt von ${euro(sum)} bis ${euro(paid)}?`)); }
// pay a sum and work out the change
export async function buy(g, who, text, sum) { const r = await g.ui.pay(who, text, sum); g.faults += r.miss; if (r.paid > sum) await change(g, who, r.paid, sum); }
// before the first road of all
export async function look(g) { if (g.save.looked) return; await quiz(g, 'Tilda', 'Gleich kommt die erste Straße. Was machst du am Bordstein?', 'Stehen bleiben. Links, rechts, noch einmal links schauen.', [['Schnell loslaufen.', 'Nein: Erst stehen bleiben. Ein Auto braucht viele Meter zum Anhalten.'], ['Nur nach rechts schauen.', 'Die Autos auf deiner Seite kommen zuerst von links. Schau in beide Richtungen.']]); g.save.looked = true; g.store(); }
// a point beside a place, and a box there one can stand on (gives the point on top)
export const at = (g, a, dx, dz, up = 0) => ({ x: a.x + dx, z: a.z + dz, y: g.town.height(a.x + dx, a.z + dz) + up });
export const ledge = (g, a, dx, dz, h, o = {}) => { const p = at(g, a, dx, dz); g.crate({ x: p.x, z: p.z, y: p.y - .15, h: h + .15, hx: .8, hz: .8, ...o }); return { ...p, y: p.y + h }; };
// a point in the flat, and good places there to find things: on the floor, the table, the bed, and on the shelf only a crate leads to
export const flat = (dx, dz, y = 0) => ({ x: FLAT + dx, z: dz, y });
export const NOOKS = [flat(-11.3, 1, 2), flat(.9, .6, .79), flat(9.2, -5, .74), flat(-3, 5), flat(5, -4), flat(4.4, 3.4), flat(-8, -3), flat(-7, 6.2)];
// sort things into tubs: tubs [id, name, colour], things [name, picture, id of the tub, reason]
export async function sort(g, text, tubs, things, spots, places, make = (b) => g.tub(b)) { const T = tubs.map(([id, name, color], i) => make({ id, name, color, ...places[i] })), name = Object.fromEntries(tubs.map((t) => [t[0], t])); await g.deliver(text, things.map((t, i) => g.item({ ...thing(name[t[2]][2], t[1], t[0]), bin: t[2], why: t[3], ...spots[i] })), T, (it, s) => (it.bin === s.id ? null : `${it.label}: nicht zu „${s.name}“. ${it.why}`)); }
