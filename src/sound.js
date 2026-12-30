// Small sounds made on the spot, and the voice that reads the texts aloud.
import { tr, lang } from './lang.js';
let ctx = null, out = null; export const opts = { sound: true, voice: true, speaker: '' };
export function wake() { if (!ctx) { try { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = .22; out.connect(ctx.destination); } catch { return; } } if (ctx.state === 'suspended') ctx.resume(); }
const note = (f, at, len, type = 'triangle', v = 1, to = f) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
const S = { jump: () => note(300, 0, .16, 'square', .3, 620), land: () => note(120, 0, .1, 'sine', .8, 60), star: () => [880, 1175, 1568].forEach((f, i) => note(f, i * .06, .2)), good: () => [523, 659, 784].forEach((f, i) => note(f, i * .09, .25)), bad: () => [294, 233].forEach((f, i) => note(f, i * .14, .22, 'sine')), take: () => note(520, 0, .1, 'triangle', .8, 760), drop: () => note(340, 0, .12, 'triangle', .8, 200), beep: () => note(1250, 0, .1, 'square', .25), coin: () => { note(1568, 0, .08, 'triangle', .6); note(2093, .06, .2, 'triangle', .6); }, bell: (f = 523) => { for (const [k, v] of [[1, 1], [2.02, .4], [2.74, .3], [5.1, .12]]) note(f * k, 0, 1.8, 'sine', v); }, splash: () => { for (let i = 0; i < 7; i++) note(300 + Math.random() * 700, i * .03, .12, 'sine', .4, 150); }, horn: () => { note(392, 0, .3, 'sawtooth', .25); note(494, 0, .3, 'sawtooth', .25); }, walk: () => note(980, 0, .05, 'square', .12), win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .13, .32)) };
export const play = (k, ...a) => { if (ctx && opts.sound) S[k]?.(...a); };
let now = null; // kept, or some browsers forget it and never say that it is over
// The voices of a device differ a lot. The natural ones first, then the plain ones, the toy voices of the Mac and iPhone last
const TOY = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|oma|opa)\b|eloquence|espeak/i;
export const rate = (v) => { const n = `${v.name} ${v.voiceURI ?? ''}`; return TOY.test(n) ? 0 : (/natural|neural|premium|wavenet/i.test(n) ? 60 : /enhanced|erweitert|siri/i.test(n) ? 50 : /google/i.test(n) ? 40 : v.localService === false ? 30 : 20) + (/^(de[-_]DE|en[-_]GB)/i.test(v.lang) ? 5 : 0) + (v.default ? 1 : 0); };
export const rank = (l, online = true) => l.filter((v) => new RegExp(`^${lang}(\\b|_)`, 'i').test(v.lang) && (online || v.localService !== false)).sort((a, b) => rate(b) - rate(a));
export const voices = () => ('speechSynthesis' in window ? rank(speechSynthesis.getVoices(), navigator.onLine !== false) : []);
export const voice = () => { const l = voices(); return l.find((v) => v.voiceURI === opts.speaker) ?? l[0]; };
if (globalThis.window && 'speechSynthesis' in window) speechSynthesis.getVoices(); // the list is loaded on the first question only
// what the voice gets: no pictures and quotation marks, dashes as a short pause, amounts of money as one says them
const amounts = { de: (t) => t.replace(/(\d+),(\d\d) ?€/g, (_, e, c) => (+e ? `${+e === 1 ? 'ein' : e} Euro${+c ? ` ${+c}` : ''}` : `${+c} Cent`)).replace(/ ?€/g, ' Euro'), en: (t) => t.replace(/€(\d+)(?:\.(\d\d))?/g, (_, e, c) => (+e || !+c ? `${e} euro${+e === 1 ? '' : 's'}${+c ? ` ${+c}` : ''}` : `${+c} cents`)).replace(/(\d+)c\b/g, '$1 cents') };
export const clean = (t) => amounts[lang](t).replace(/\s[–—-]\s/g, ', ').replace(/[^\p{L}\p{N}\s.,!?:;'-]/gu, '').replace(/\s+/g, ' ').trim();
// done: the text was read to the end, fail: something else spoke or there is no voice
export function speak(text, done, fail) { if (!('speechSynthesis' in window)) { fail?.(); return; } speechSynthesis.cancel(); const u = (now = new SpeechSynthesisUtterance(clean(tr(text)))), v = voice(); u.lang = v?.lang ?? (lang === 'de' ? 'de-DE' : 'en-GB'); if (v) u.voice = v; u.rate = v && rate(v) >= 40 ? 1 : .95; u.onend = () => done?.(); u.onerror = () => fail?.(); speechSynthesis.speak(u); }
export function say(text) { if (opts.voice) speak(text); }
export const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };
