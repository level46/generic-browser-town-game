// Which voice reads aloud, and what it is given to read
import test from 'node:test'; import assert from 'node:assert/strict'; import { rank, clean } from '../src/sound.js'; import { setLang } from '../src/lang.js';
const v = (name, lang = 'de-DE', more = {}) => ({ name, lang, voiceURI: name, localService: true, default: false, ...more }), first = (...l) => rank(l)[0].name;
test('the most natural voice comes first, toy voices last', () => {
  assert.equal(first(v('Eddy (Deutsch (Deutschland))'), v('Anna'), v('Petra (Premium)')), 'Petra (Premium)'); assert.equal(first(v('Grandma (Deutsch (Deutschland))'), v('Anna')), 'Anna');
  assert.equal(first(v('Microsoft Hedda - German (Germany)'), v('Microsoft Katja Online (Natural) - German (Germany)', 'de-DE', { localService: false })), 'Microsoft Katja Online (Natural) - German (Germany)');
  assert.equal(first(v('Anna'), v('Google Deutsch', 'de-DE', { localService: false })), 'Google Deutsch'); assert.equal(rank([v('Anna'), v('Google Deutsch', 'de-DE', { localService: false })], false)[0].name, 'Anna', 'offline');
  assert.deepEqual(rank([v('Samantha', 'en-US'), v('Demo', 'del')]), []);
});
test('texts are given as one says them', () => { assert.equal(clean('Das macht 4,50 €, bitte.'), 'Das macht 4 Euro 50, bitte.'); assert.equal(clean('1,00 € – danke!'), 'ein Euro, danke!'); assert.equal(clean('0,80 €'), '80 Cent'); assert.equal(clean('„Hallo!“ 🐻 Zahl 4 €'), 'Hallo! Zahl 4 Euro'); });
test('in English an English voice reads, and amounts are said in English', () => {
  setLang('en'); try { assert.equal(rank([v('Anna'), v('Samantha', 'en-US'), v('Daniel', 'en-GB'), v('Demo', 'enm')]).map((q) => q.name).join(), 'Daniel,Samantha', 'British first'); assert.equal(clean('That is €4.50, please.'), 'That is 4 euros 50, please.'); assert.equal(clean('€1 and €0.80'), '1 euro and 80 cents'); assert.equal(clean("Don't run!"), "Don't run!"); } finally { setLang('de'); }
});
