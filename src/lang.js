// The language of the game. The texts are written in German where they are used; english.js holds the English for each of them.
// Nothing else has to know: whatever gets onto the page is translated here on its way, and signs, shouts and the voice ask tr().
import { ENGLISH } from './english.js';
const page = typeof document !== 'undefined', KEY = 'gbtg.lang', stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const pickLang = (saved, wish = '') => (saved === 'de' || saved === 'en' ? saved : /^de\b/i.test(wish) ? 'de' : 'en');
export let lang = page ? pickLang(stored(), navigator.language) : 'de';
// for the tests; in the game chooseLang keeps the choice and loads the page anew, because the signs in the town are painted at the start
export function setLang(l) { lang = l; done.clear(); out.clear(); }
export function chooseLang(l) { try { localStorage.setItem(KEY, l); } catch { /* private */ } location.reload(); }

// one line each: German = English. {0} stands for what the game puts in, {0~} for the same in small letters, as in the middle of a sentence
export const WORDS = new Map(ENGLISH.split('\n').filter((l) => l.includes(' = ')).map((l) => { const i = l.indexOf(' = '); return [l.slice(0, i), l.slice(i + 3)]; }));
const plain = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), solid = (k) => k.replace(/\{\d\}/g, '').length;
// the longest first, so that a whole sentence wins over a small piece like "{0}: {1}"
const FORMS = [...WORDS].filter(([k]) => /\{\d\}/.test(k)).sort((a, b) => solid(b[0]) - solid(a[0])).map(([k, en]) => ({ at: [...k.matchAll(/\{(\d)\}/g)].map((m) => +m[1]), re: new RegExp(`^${k.split(/\{\d\}/).map(plain).join('([\\s\\S]+?)')}$`), en }));
// 1,20 € is written €1.20, 13:45 Uhr is 1:45 pm, 1,2 km is 1.2 km
export const figures = (s) => s.replace(/(\d+),(\d\d) ?€/g, '€$1.$2').replace(/(\d+) ?€/g, '€$1').replace(/(\d+) ct\b/g, '$1c').replace(/\b(\d{1,2}):(\d\d)(?: Uhr)?\b/g, (_, h, m) => (+h > 12 ? `${h - 12}:${m} pm` : `${h}:${m}`)).replace(/(\d),(\d)/g, '$1.$2');
const done = new Map(), out = new Set();
export const missed = new Set(); // texts without English, for the test that plays all tasks
export function tr(text) { if (lang !== 'en' || typeof text !== 'string' || text.length < 2) return text; let v = done.get(text); if (v === undefined) { v = find(text); done.set(text, v); out.add(v); } return v; }
function find(text) {
  if (out.has(text)) return text; // English already
  if (WORDS.has(text) && !/\{\d\}/.test(text)) return WORDS.get(text);
  for (const f of FORMS) { const m = f.re.exec(text); if (m) { const v = []; f.at.forEach((n, i) => { v[n] = tr(m[i + 1]); }); return f.en.replace(/\{(\d)(~?)\}/g, (_, n, small) => (small ? v[n].replace(/(^|, )\p{Lu}/gu, (c) => c.toLowerCase()) : v[n])); } }
  // spaces and pictures in front stay, and so do spaces behind
  const [, a, core, b] = /^([^\p{L}\p{N}(„]*)([\s\S]*?)(\s*)$/u.exec(text); if ((a || b) && core) return a + tr(core) + b;
  if (text.includes(', ')) { const l = text.split(', '); if (l.every((p) => WORDS.has(p) || !/\p{L}{3}/u.test(p))) return l.map(tr).join(', '); }
  if (/\p{L}{2}/u.test(text.replace(/\d (Uhr|ct|km)\b/g, ''))) missed.add(text); return figures(text);
}

// ---- the page: every text and every name for screen readers, now and whenever something is added or changed
const NAMES = ['aria-label', 'title', 'alt'];
const word = (n) => { const v = tr(n.data); if (v !== n.data) n.data = v; }, names = (e) => { for (const a of NAMES) { const t = e.getAttribute(a), v = t && tr(t); if (v !== t) e.setAttribute(a, v); } };
function all(n) { if (n.nodeType === 3) { word(n); return; } if (n.nodeType !== 1 || n.matches('script') || n.closest('.shout')) return; names(n); for (const c of n.childNodes) all(c); }
if (page) {
  document.documentElement.lang = lang;
  if (lang === 'en') { all(document.body); new MutationObserver((l) => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(all); else if (m.type === 'attributes') names(m.target); else word(m.target); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: NAMES }); }
}
