import { readFileSync } from 'node:fs'; import { Town } from '../src/town.js';
const at = new URL('../data/', import.meta.url);
export const load = () => { const b = readFileSync(new URL('town.bin', at)); return new Town(JSON.parse(readFileSync(new URL('town.json', at))), b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
export const seeded = (s) => () => { s = s * 16807 % 2147483647; return s / 2147483647; };
