import type { CSSProperties } from 'react';

/** How many letters wide a name is laid over up to `lines` lines, broken where a browser breaks it: spaces (not hard ones), after hyphens. */
export function nameLetters(name: string, lines: number): number {
  const words = name.trim().split(/ +/).flatMap((w) => w.split(/(?<=-)/));
  const joined = (from: number, to: number) => words.slice(from, to).reduce((s, w) => (s === '' || s.endsWith('-') ? s + w : `${s} ${w}`), '').length;
  const best = (from: number, left: number): number => {
    let min = joined(from, words.length);
    if (left > 1) for (let to = from + 1; to < words.length; to++) min = Math.min(min, Math.max(joined(from, to), best(to, left - 1)));
    return min;
  };
  return best(0, lines);
}

/** Past this many letters on a line the wide face would be too small to read; the plate changes to the narrow one. */
const WIDE_HOLDS = 11;

/**
 * What a card's name plate carries so its type is sized from the name (`--len` letters on each of `--lines` lines),
 * instead of a fixed size a long name runs out of. One line where the name is short enough, two where not.
 */
export function plateFit(name: string): { className: string; style: CSSProperties } {
  const one = nameLetters(name, 1), two = nameLetters(name, 2);
  const lines = one <= WIDE_HOLDS || two === one ? 1 : 2;
  const len = lines === 1 ? one : two;
  return { className: len > WIDE_HOLDS ? 'is-narrow' : '', style: { ['--len' as string]: len, ['--lines' as string]: lines } };
}
