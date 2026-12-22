/**
 * The Report's log: what a finished game's rounds came to. Built on the
 * server by app/api/run/recap (one builder a game), drawn by
 * games/journey/Report.tsx, which knows nothing about any one game: a game
 * that changes its rules changes its builder and nothing else.
 */
export interface RecapLine {
  text: string;
  /** A short extra: a grade, a year, a height. */
  note?: string;
  /** The player's own lines: right or wrong. Left out where neither fits. */
  ok?: boolean;
}

export interface RecapRound {
  title: string;
  sub?: string;
  /** What the player answered, in order. Null: not kept (a day played before it was). */
  you: RecapLine[] | null;
  /** Over the answers, when "Answer" will not do. */
  label?: string;
  answer: RecapLine[];
  /** More lines under the answers, with a label of their own. */
  also?: { label: string; lines: RecapLine[] };
  fact?: string;
  /** Log the shot: metres on the attacking half (goal at the top, x from the left touchline). */
  spot?: { at: { x: number; y: number }; pin: { x: number; y: number } | null };
}

export const OUT_OF_TIME: RecapLine = { text: 'Out of time', ok: false };
