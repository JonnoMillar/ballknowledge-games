import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { clubView, crestPath, type ClubRecord } from '../src/lib/clubs';

describe('club crests', () => {
  const clubs = JSON.parse(readFileSync('data/clubs.json', 'utf8')) as Record<string, ClubRecord>;
  it('every club said to have a crest has our own copy of it', () => {
    const have = new Set(readdirSync('public/crests'));
    expect(Object.entries(clubs).filter(([id, c]) => clubView(c).crest && !have.has(crestPath(id).split('/').pop()!)).map(([id, c]) => `${id} ${c.name}`)).toEqual([]);
    expect(existsSync(`public${crestPath('Q9616')}`)).toBe(true);
  });
});
