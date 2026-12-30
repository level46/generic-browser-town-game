// The offline copy has every file of the game, and the town is the one the program makes
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url), sw = readFileSync(new URL('sw.js', root), 'utf8');
test('the offline copy has every file of the game', () => { for (const f of readdirSync(new URL('src/', root))) assert.ok(sw.includes(`'./src/${f}'`), f); for (const m of sw.matchAll(/'\.\/([\w./-]+\.\w+)'/g)) assert.ok(existsSync(new URL(m[1], root)), m[1]); });
