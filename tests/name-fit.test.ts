import { describe, expect, it } from 'vitest';
import { nameLetters, plateFit } from '../src/lib/name-fit';

const style = (n: string) => plateFit(n).style as Record<string, number>;

describe('name plates', () => {
  it('counts the longest line, breaking at spaces and after hyphens', () => {
    expect(nameLetters('Oxlade-Chamberlain', 1)).toBe(18);
    expect(nameLetters('Oxlade-Chamberlain', 2)).toBe(11);
    expect(nameLetters('Trent Alexander-Arnold', 3)).toBe(10);
  });
  it('never breaks at a hard space, since the browser will not', () => {
    expect(nameLetters('Ezequiel\u00a0Fernández', 2)).toBe(18);
  });
  it('keeps a short name on one line', () => {
    expect(style('Dele Alli')).toMatchObject({ '--len': 9, '--lines': 1 });
  });
  it('takes a second line before the narrow face', () => {
    expect(plateFit('Manchester United').className).toBe('');
    expect(style('Manchester United')).toMatchObject({ '--len': 10, '--lines': 2 });
    expect(plateFit('Christodoulopoulos').className).toBe('is-narrow');
  });
});
