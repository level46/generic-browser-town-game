// The card with all keys, and the one where the players change them: keyboard and controller.
import { PAD, KEYS, BUTTON, assign, assignKey } from './input.js';
const STICK = { l: 'Linker Stick', r: 'Rechter Stick' }, NAME = { jump: 'Springen', act: 'Nehmen, Bus', ride: 'Roller mit Helm' }, WAY = { u: 'Vorwärts', d: 'Rückwärts', l: 'Nach links', r: 'Nach rechts', ...NAME };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), names = (l) => l.map((k) => BUTTON[k]).join(', ').replace(/, ([^,]*)$/, ' oder $1'), free = (m) => STICK[m.lr === 'l' ? 'r' : 'l'];
// S: the settings, with pad and keys
export async function help(ui, S, save) {
  const map = S.pad, row = (n, a, b, c) => `<tr><th>${n}</th>${b === null ? `<td colspan="2">${a}</td>` : `<td>${a}</td><td>${b}</td>`}<td>${c}</td></tr>`, k = (...l) => S.keys.map((q) => l.map((a) => esc(q[a][1])).join(', '));
  const edit = await ui.show(`<p class="who">Steuerung</p><table><tr><th></th><th>Spieler 1</th><th>Spieler 2</th><th>Controller</th></tr>${row('Vor und zurück', ...k('u', 'd'), STICK[map.fb])}${row('Links und rechts', ...k('l', 'r'), STICK[map.lr])}${row('Umschauen', 'Bild ziehen', null, map.look ? `${free(map)} seitlich` : 'Aus')}${Object.keys(NAME).map((a) => row(NAME[a], ...k(a), names(map[a]))).join('')}${row('Pause', 'Esc oder P', null, 'Menü')}</table><p>Auf dem Tablet gibt es zwei Sticks auf dem Bildschirm. Sie machen dasselbe wie die Sticks am Controller. Zum Nehmen und Ablegen kannst du auch auf das gelbe Schild tippen. Allein gehen beide Seiten der Tastatur. Kisten schiebst du, indem du dagegen läufst.</p><div class="answers"><button class="main" id="ok" data-back>Alles klar</button><button id="edit">Tasten ändern</button></div>`,
    (el, end) => { el.querySelector('#ok').onclick = () => end(false); el.querySelector('#edit').onclick = () => end(true); });
  if (edit) await setup(ui, S, save);
}
export function setup(ui, S, save) {
  const I = ui.input, map = S.pad; let wait = null, tab = [...navigator.getGamepads?.() ?? []].some((g) => g?.connected) ? 'pad' : 'keys', no = '';
  return ui.show('', (el, end) => {
    const seg = (k, l) => `<div class="seg" role="group">${l.map(([v, n]) => `<button data-set="${k}" data-v="${v}" aria-pressed="${String(map[k]) === String(v)}">${n}</button>`).join('')}</div>`, sticks = Object.entries(STICK);
    const stop = () => { wait = I.learn = I.learnKey = null; no = ''; };
    const learn = (k) => { stop(); wait = k; I.learn = (b) => { if (b !== null) { assign(map, k, b); save(); } stop(); draw(`[data-learn=${k}]`); }; };
    const learnKey = (id) => { stop(); wait = id; const [i, k] = id.split('-'); I.learnKey = (key) => { if (key === undefined) { no = 'Diese Taste geht nicht. Nimm eine andere.'; draw(`[data-key="${id}"]`); return; } if (key) { assignKey(S.keys, +i, k, key); save(); } stop(); draw(`[data-key="${id}"]`); }; };
    const slot = (attr, id, text) => `<button ${attr}="${id}" class="${wait === id ? 'wait' : ''}">${wait === id ? 'Drück …' : esc(text)}</button>`;
    const pad = () => `<div class="ctl"><span>Vor und zurück</span>${seg('fb', sticks)}<span>Links und rechts</span>${seg('lr', sticks)}<span>Umschauen<small>${free(map)}, seitlich</small></span>${seg('look', [[true, 'An'], [false, 'Aus']])}${Object.entries(NAME).map(([k, n]) => `<span>${n}</span>${slot('data-learn', k, names(map[k]))}`).join('')}</div>`;
    const keys = () => `<div class="ctl keys"><span></span><span>Spieler 1</span><span>Spieler 2</span>${Object.entries(WAY).map(([k, n]) => `<span>${n}</span>${[0, 1].map((i) => slot('data-key', `${i}-${k}`, S.keys[i][k][1])).join('')}`).join('')}</div>`;
    const draw = (focus) => {
      const note = no || (wait ? `Drück jetzt die Taste ${tab === 'pad' ? 'am Controller' : 'auf der Tastatur'}. Esc bricht ab.` : tab === 'pad' ? 'Tippe auf eine Taste, um sie zu ändern. Das Steuerkreuz läuft immer, Menü macht Pause.' : 'Tippe auf eine Taste, um sie zu ändern. Esc und P machen immer Pause.');
      el.innerHTML = `<p class="who">Tasten ändern</p><div class="seg" role="group">${[['keys', 'Tastatur'], ['pad', 'Controller']].map(([v, n]) => `<button data-tab="${v}" aria-pressed="${tab === v}">${n}</button>`).join('')}</div>${tab === 'pad' ? pad() : keys()}<p class="note-s" role="status">${note}</p><div class="answers"><button class="main" id="ok" data-back>Fertig</button><button id="reset">Zurücksetzen</button></div>`;
      for (const b of el.querySelectorAll('[data-tab]')) b.onclick = () => { stop(); tab = b.dataset.tab; draw(`[data-tab=${tab}]`); };
      for (const b of el.querySelectorAll('[data-set]')) b.onclick = () => { const k = b.dataset.set, v = b.dataset.v; stop(); map[k] = k === 'look' ? v === 'true' : v; save(); draw(`[data-set=${k}][data-v=${v}]`); };
      for (const b of el.querySelectorAll('[data-learn]')) b.onclick = () => { const k = b.dataset.learn; if (wait === k) stop(); else learn(k); draw(`[data-learn=${k}]`); };
      for (const b of el.querySelectorAll('[data-key]')) b.onclick = () => { const k = b.dataset.key; if (wait === k) stop(); else learnKey(k); draw(`[data-key="${k}"]`); };
      el.querySelector('#ok').onclick = () => { stop(); end(); }; el.querySelector('#reset').onclick = () => { stop(); if (tab === 'pad') Object.assign(map, structuredClone(PAD)); else KEYS.forEach((q, i) => Object.assign(S.keys[i], structuredClone(q))); save(); draw('#reset'); }; if (focus) el.querySelector(focus)?.focus({ preventScroll: true });
    }; draw();
  });
}
