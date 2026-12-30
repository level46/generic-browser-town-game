// Keyboard, game controllers, touch. Each player has one state: mx, mz (to the right, to the back), turn, and what was pressed.
// The keys of both players, each with the name shown for it (the code alone says where a key is, not what is printed on it)
export const KEYS = [{ u: ['KeyW', 'W'], d: ['KeyS', 'S'], l: ['KeyA', 'A'], r: ['KeyD', 'D'], jump: ['Space', 'Leertaste'], act: ['KeyE', 'E'], ride: ['KeyR', 'R'] },
  { u: ['ArrowUp', '↑'], d: ['ArrowDown', '↓'], l: ['ArrowLeft', '←'], r: ['ArrowRight', '→'], jump: ['ShiftRight', 'Umschalt rechts'], act: ['Enter', 'Enter'], ride: ['Slash', 'Minus'] }];
const NAMED = { Space: 'Leertaste', Enter: 'Enter', Backspace: 'Rücktaste', ShiftLeft: 'Umschalt links', ShiftRight: 'Umschalt rechts', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Delete: 'Entf', Insert: 'Einfg', Home: 'Pos1', End: 'Ende', PageUp: 'Bild ↑', PageDown: 'Bild ↓', NumpadEnter: 'Enter (Zahlen)', CapsLock: '' };
const keyName = (e) => NAMED[e.code] ?? (/^F\d+$/.test(e.code) || e.code === 'KeyP' || e.key.length !== 1 ? '' : e.code.startsWith('Numpad') ? `${e.key} (Zahlen)` : e.key.toUpperCase());
// gives a key to one action; the action that had it gets the old key instead
export const assignKey = (sets, i, act, key) => { const old = sets[i][act]; for (const s of sets) for (const k in s) if (s[k][0] === key[0]) s[k] = old; sets[i][act] = key; };

// What a controller does. fb and lr: the stick (l, r) that walks forward/back and turns left/right; look: whether the free sideways stick looks round;
// the rest are lists of buttons. The player can change all of it (controls.js); the cross always walks, A chooses in menus, Menu pauses.
export const PAD = { fb: 'l', lr: 'r', look: true, jump: [7, 6, 0], act: [5, 2], ride: [4] }, ACTS = ['jump', 'act', 'ride'];
export const BUTTON = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Ansicht', 'Menü', 'L3', 'R3'];
// gives a button to one action; whoever had it as the only one gets the old button of that action instead
export const assign = (map, act, b) => { const old = map[act]; map[act] = [b]; for (const o of ACTS) if (o !== act && map[o].includes(b)) { map[o] = map[o].filter((q) => q !== b); if (!map[o].length) map[o] = [old.find((q) => q !== b)]; } };
// Some browsers, on televisions above all, hand over an Xbox controller in the order of its driver: triggers and cross are axes there
const usual = (g) => {
  if (g.mapping === 'standard' || g.axes.length < 8) return g; const a = g.axes, on = (v) => ({ pressed: !!v, value: v ? 1 : 0 }), b = (k) => g.buttons[k] ?? on(0);
  return { buttons: [b(0), b(1), b(2), b(3), b(4), b(5), on(a[2] > .3), on(a[5] > .3), b(6), b(7), b(9), b(10), on(a[7] < -.5), on(a[7] > .5), on(a[6] < -.5), on(a[6] > .5)], axes: [a[0], a[1], a[3], a[4]] };
};
const REST = () => ({ l: [0, 0], r: [0, 0] }), cut = (v) => Math.max(-1, Math.min(1, v));
// what two sticks mean, on the controller as on the screen. Where one stick has two jobs, a thumb that slips a little sideways does only the one it means
const sticks = (st, M) => { const free = M.lr === 'l' ? 'r' : 'l'; if (M.fb !== M.lr) for (const q of [st.l, st.r]) { const [u, v] = q.map(Math.abs); if (u < v * .6) q[0] = 0; else if (v < u * .6) q[1] = 0; } return { x: st[M.lr][0], z: st[M.fb][1], look: M.look ? st[free][0] : 0 }; };
export class Input {
  constructor() {
    this.duo = false; this.down = new Set(); this.p = [this.fresh(), this.fresh()]; this.stick = [REST(), REST()]; this.touch = [new Set(), new Set()]; this.keys = structuredClone(KEYS); this.learnKey = null; this.menu = null; this.map = structuredClone(PAD); this.learn = null; this.pads = [{}, {}];
    addEventListener('keydown', (e) => { if (this.learnKey) { if (/^(Meta|Control|Alt|Tab)/.test(e.code)) return; e.preventDefault(); if (e.repeat) return; const n = keyName(e); if (e.code === 'Escape') this.learnKey(null); else this.learnKey(n ? [e.code, n] : undefined); return; } if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (this.learn && e.code === 'Escape') { this.learn(null); e.preventDefault(); return; } if (e.code === 'Escape' && this.menu) { if (this.menu('back') === false) this.onPause?.(); e.preventDefault(); return; } if (e.code === 'Escape' || e.code === 'KeyP') { this.onPause?.(); e.preventDefault(); return; } if (this.menu) { const m = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r', KeyE: 'ok' }[e.code]; if (m) { this.menu(m); e.preventDefault(); } return; } const k = this.find(e.code); if (!k) return; e.preventDefault(); if (!e.repeat) { this.p[k[0]].pad = false; this.fingers(false); this.down.add(e.code); this.press(k[0], k[1]); } });
    addEventListener('keyup', (e) => this.down.delete(e.code)); addEventListener('contextmenu', (e) => { if (this.finger) e.preventDefault(); }); addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') this.fingers(true); }, true); this.fingers(matchMedia('(pointer: coarse)').matches); addEventListener('blur', () => { this.down.clear(); this.lift(); });
  }
  fresh() { return { mx: 0, mz: 0, look: 0, pad: false, jump: false, act: false, ride: false, held: false }; }
  find(code) { for (const i of [0, 1]) for (const k in this.keys[i]) if (this.keys[i][k][0] === code) return [this.duo ? i : 0, k]; return null; }
  lift() { for (const i of [0, 1]) { this.stick[i] = REST(); this.touch[i].clear(); } }
  // the buttons for fingers: there as soon as somebody touches the screen, gone when keys or a controller are used
  fingers(on) { if (on !== this.finger) { this.finger = on; document.body.classList.toggle('touch', on); if (!on) this.lift(); } }
  press(i, k) { if (k.length > 1) this.p[i][k] = true; }
  // what is pressed now; the short presses are kept until take() is called
  read(dt) {
    const on = (i, k) => this.down.has(this.keys[i][k][0]); for (const i of [0, 1]) { const s = this.p[i], sets = this.duo ? [i] : [0, 1], a = (k) => sets.some((q) => on(q, k)); s.mx = a('r') - a('l'); s.mz = a('d') - a('u'); s.held = a('jump'); s.look = 0; }
    const l = [...navigator.getGamepads?.() ?? []].filter((g) => g?.connected && g.buttons.length > 7 && g.axes.length > 1).map(usual); l.slice(0, 2).forEach((g, n) => {
      const i = this.duo ? (l.length > 1 ? n : 1) : 0, s = this.p[i], was = this.pads[n], b = (k) => !!g.buttons[k]?.pressed, dead = (v = 0) => (Math.abs(v) < .2 ? 0 : v), pull = (k) => (g.buttons[k]?.value ?? 0) > .4 || b(k), M = this.map, any = (k) => M[k].some(pull), jump = any('jump'), all = g.buttons.map((_, k) => pull(k));
      // a button to be chosen in the settings: the next one pressed, and nothing else happens
      if (this.learn) { const k = all.findIndex((v, q) => v && !was.all?.[q] && q < 12 && q !== 9); this.pads[n] = { ...was, all, 0: b(0), 1: b(1) }; if (k >= 0) this.learn(k); return; }
      // in a menu both sticks choose
      const st = { l: [dead(g.axes[0]), dead(g.axes[1])], r: [dead(g.axes[2]), dead(g.axes[3])] }, to = this.menu ? { x: st.l[0] + st.r[0], z: st.l[1] + st.r[1], look: 0 } : sticks(st, M), x = b(15) - b(14) + to.x, z = b(13) - b(12) + to.z; if (x || z) { s.mx = cut(x); s.mz = cut(z); } s.look = to.look; s.held ||= jump; if (x || z || s.look || g.buttons.some((q) => q.pressed)) { s.pad = true; this.fingers(false); if (innerWidth > 1700) document.body.classList.add('tv'); }
      const now = { all, 0: b(0), 1: b(1), jump, act: any('act'), ride: any('ride'), 9: b(9), u: z < -.6, d: z > .6, l: x < -.6, r: x > .6 }; const hit = (k) => now[k] && !was[k]; if (this.menu) { // a direction that is held goes on by itself
        now.held = now.u || now.d || now.l || now.r ? (was.held ?? 0) + dt : 0; now.next = was.next ?? .45; const again = now.held > now.next; if (!now.held) now.next = .45; else if (again) now.next += .14; const m = this.menu; for (const k of ['u', 'd', 'l', 'r']) if (hit(k) || again && now[k]) m(k); if (hit(0)) m('ok'); else if (hit(1)) m('back'); } else { if (hit('jump')) s.jump = true; if (hit('act')) s.act = true; if (hit('ride')) s.ride = true; } if (hit(9)) this.onPause?.(); this.pads[n] = now; });
    for (const i of [0, 1]) { const q = this.stick[i], { x, z, look } = sticks({ l: [...q.l], r: [...q.r] }, this.map); if (x || z) { this.p[i].mx = x; this.p[i].mz = z; } if (look) this.p[i].look = look; this.p[i].held ||= this.touch[i].has('jump'); }
  }
  take(i, k) { const v = this.p[i][k]; this.p[i][k] = false; return v; }
  drop() { for (const s of this.p) s.jump = s.act = s.ride = false; this.down.clear(); }
  // the two sticks and the buttons for the fingers of player i: the sticks do what they do on the controller. They stay where they are
  hand(root, i) {
    // a thumb never goes exactly straight: small moves do not count, and it starts gently
    const soft = (v, dead) => Math.sign(v) * Math.max(0, Math.abs(v) - dead) / (1 - dead);
    for (const zone of root.querySelectorAll('.zone')) {
      const k = zone.dataset.s, base = zone.firstElementChild, knob = base.firstElementChild; let id = null, x0 = 0, y0 = 0; const end = (e) => { if (e.pointerId !== id) return; id = null; this.stick[i][k] = [0, 0]; zone.classList.remove('on'); knob.style.transform = ''; };
      const move = (e) => { if (e.pointerId !== id) return; const R = base.offsetWidth / 2; let x = (e.clientX - x0) / R, y = (e.clientY - y0) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } knob.style.transform = `translate(${x * R}px, ${y * R}px)`; this.stick[i][k] = [cut(soft(x, .2) * 1.1), cut(soft(y, .18) * 1.35)]; };
      zone.addEventListener('pointerdown', (e) => { e.preventDefault(); if (id !== null) return; id = e.pointerId; try { zone.setPointerCapture(id); } catch { /* gone already */ } const b = base.getBoundingClientRect(); x0 = b.left + b.width / 2; y0 = b.top + b.height / 2; zone.classList.add('on'); move(e); });
      zone.addEventListener('pointermove', move); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(t, end);
    }
    for (const b of root.querySelectorAll('[data-k]')) { const k = b.dataset.k, off = () => { this.touch[i].delete(k); b.classList.remove('on'); }; b.addEventListener('mousedown', (e) => e.preventDefault()); b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* gone already */ } this.touch[i].add(k); this.p[i][k] = true; this.p[i].pad = false; b.classList.add('on'); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, off); }
  }
}
