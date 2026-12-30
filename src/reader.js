// The speaker button: reads what is on the screen aloud, one thing after the other, and marks the thing being read.
import { speak, hush } from './sound.js';
import { tr } from './lang.js';
const SIGNS = { '↑': 'Pfeil hoch', '↓': 'Pfeil runter', '←': 'Pfeil links', '→': 'Pfeil rechts' };
export const ICON = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4.5v-15L7 9z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15.5 9a4.5 4.5 0 0 1 0 6M18.3 6.2a8.5 8.5 0 0 1 0 11.6"/></svg>';
const shown = (e) => e.getClientRects().length > 0;
// what a person would say for it: names given for screen readers first, no pictures
function words(e) { if (e.nodeType === 3) return e.data.trim(); if (e.nodeType !== 1 || e.hidden || e.getAttribute('aria-hidden') === 'true') return ''; return e.getAttribute('aria-label') ?? [...e.childNodes].map(words).filter(Boolean).join(', '); }
export const spoken = (e) => `${words(e)}${e.getAttribute('aria-pressed') === 'true' ? `, ${tr('ausgewählt')}` : ''}`.replace(/[↑↓←→]/g, (c) => tr(SIGNS[c])).replace(/(\d+)\/(\d+)/g, (_, a, b) => tr(`${a} von ${b} Sternen`)).replace(/([\d.,]+) km\b/g, (_, n) => tr(`${n} Kilometer`)).replace(/(\d+) m\b/g, (_, n) => tr(`${n} Meter`)).replace(/([.!?:]),/g, '$1');
const MENU = ['#qName', '#qText', '#hero dl > div', '#start', '#tabs button', '#quests button', '#whose h2', '#whom button', '#who button', '#can', '#setup h2, #setup button', '#lang button', '#duo button', '#free', '#helpBtn', '#starsBtn', '.home'];
const CARD = '.who, .says, h2, .stars, li, tr, p, button, .sum > span, .ctl > span';
export class Reader {
  constructor() {
    this.at = null; this.turn = 0; this.button = null;
    // whoever does something else has heard enough
    for (const t of ['pointerdown', 'keydown']) addEventListener(t, (e) => { if (this.button && !e.composedPath().includes(this.button)) this.stop(); }, true);
  }
  list(root) { const l = root.id === 'menu' ? MENU.flatMap((s) => [...root.querySelectorAll(s)]) : [...root.querySelectorAll(`.sheet :is(${CARD})`)].filter((e) => !e.parentElement.closest('button, tr, li')); return l.filter((e) => shown(e) && /[\p{L}\p{N}]/u.test(spoken(e))); }
  toggle(root, button) { if (this.button) { this.stop(); return; } const l = this.list(root); if (!l.length) return; this.button = button; button.setAttribute('aria-pressed', true); this.next(l, 0, ++this.turn); }
  next(l, i, turn) {
    if (turn !== this.turn) return; this.mark(null); const e = l[i]; if (!e || !e.isConnected) { this.stop(); return; }
    this.mark(e); const text = spoken(e); let over = false; const go = (ok) => { if (over) return; over = true; clearTimeout(this.late); if (turn !== this.turn) return; if (ok) this.next(l, i + 1, turn); else this.stop(); };
    // some browsers forget to say when a sentence is over
    this.late = setTimeout(() => go(true), 5000 + text.length * 160); speak(text, () => go(true), () => go(false));
  }
  mark(e) { this.at?.classList.remove('reading'); this.at = e; if (e) { e.classList.add('reading'); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
  stop() { if (!this.button) return; this.turn++; clearTimeout(this.late); this.mark(null); this.button.removeAttribute('aria-pressed'); this.button = null; hush(); }
}
