import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { shortName } from '../src/lib/short-name';

const pool = JSON.parse(readFileSync('data/pool.json', 'utf8')) as { name: string }[];

describe('shortName: the name a fan uses', () => {
  it.each([
    ['Kylian Mbappé', 'Mbappé'], ['Neymar', 'Neymar'], ['Trent Alexander-Arnold', 'Alexander-Arnold'],
    ['Alisson Becker', 'Alisson'], ['Amad Diallo', 'Amad'], ['James Rodríguez', 'James'],
    ['Donny van de Beek', 'van de Beek'], ['Micky van de Ven', 'van de Ven'], ['Frenkie de Jong', 'de Jong'], ['Virgil van Dijk', 'van Dijk'],
    ['Alexis Mac Allister', 'Mac Allister'], ['Luis de la Fuente', 'de la Fuente'], ['Emile Smith Rowe', 'Smith Rowe'],
    ['Diego Ribas da Cunha', 'Diego'], ['Igor Julio dos Santos de Paulo', 'Igor'], ['Giovani dos Santos', 'dos Santos'],
    ['Pablo Hernández Domínguez', 'Hernández'], ['Son Heung-min', 'Son'], ['Lee Kang-in', 'Lee Kang-in'], ['Bernardo Silva', 'Bernardo Silva'],
    ['Roque Júnior', 'Roque Júnior'], ['Han Kwang-song.', 'Han Kwang-song'], ['Derrick Etienne Jr.', 'Etienne Jr.'],
  ])('%s is %s', (name, short) => expect(shortName(name)).toBe(short));

  it('never leaves a bare particle, an empty name or one longer than the full name, for anyone in the pool', () => {
    const bad = pool.filter((p) => { const s = shortName(p.name); return !s || s.length > p.name.length || /^(van|von|de|der|da|di|el|al|ben)$/i.test(s); });
    expect(bad.map((p) => p.name)).toEqual([]);
  });

  it('knows only players the pool has', () => {
    const names = new Set(pool.map((p) => p.name));
    const listed = [...readFileSync('src/lib/short-name.ts', 'utf8').matchAll(/'([^']+)': '/g)].map((m) => m[1]!);
    expect(listed.filter((n) => !names.has(n))).toEqual([]);
  });
});
