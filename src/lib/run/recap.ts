import type { Grade } from '../chain/grade';
import type { ClubView } from '../clubs';
import type { PortraitImage } from '../portraits';

/**
 * The Report's log: what a finished game's rounds came to, as pictures to
 * draw and never as sentences. Built on the server by app/api/run/recap (one
 * builder a game), drawn by games/journey/report (one view a kind).
 * `kept: false` is a round whose answers this browser no longer has: it shows
 * the answer and nothing of the player's.
 */
export interface Face { name: string; image: PortraitImage | null; /** The colour they stand on: a club's. */ ground: string; /** The day's shirt from the room, shown in place of a photo. */ shirt?: string }
/** A side: a club with its crest, a nation with its flag (public/flags), or only a name. */
export interface Team { name: string; club?: { id: string; view: ClubView }; flag?: string; colour: string }
export interface Spot { x: number; y: number }

interface Base { kept: boolean; /** The clock ran out before the round was over. */ out: boolean }

export interface RumoursRound extends Base {
  kind: 'rumours';
  player: Face;
  stops: { team: Team; year: number; loan: boolean }[];
  /** Places in `stops`: the move that never happened, and the player's picks in order. */
  fake: number;
  picks: number[];
  /** Where they really were. */
  real: Team | null;
}

/** An answer to a link. `mark` is out of 100, as the game marks it. */
export interface LinkAnswer { id: string; face: Face; held: boolean; grade: Grade | null; mark: number }
export interface LinkRound extends Base {
  kind: 'link';
  /** Which of the day's links: what the game's own check asks for. */
  step: number;
  given: Face;
  club: Team;
  playerFirst: boolean;
  mine: LinkAnswer | null;
  /** The one everyone says, unless it was theirs or gives a later link away. */
  obvious: LinkAnswer | null;
  best: LinkAnswer[];
}

/** Metres on the attacking half: goal at the top, x from the left touchline. */
export interface ShotRound extends Base { kind: 'shot'; scorer: Face; teams: Team[]; year: string; at: Spot; pin: Spot | null; off: number | null }

export interface MoleRound extends Base {
  kind: 'mole';
  team: Team;
  opponent: Team;
  score: string | null;
  match: string;
  /** Back to front, the mole in place. */
  lines: Face[][];
  at: [number, number];
  real: Face;
  taps: { at: [number, number]; right: boolean }[];
}

export interface OrderRound extends Base {
  kind: 'order';
  tab: string;
  /** In the right order. `size`, 0 to 1: how far up this line's own range. */
  line: { face: Face; value: string; unit: string; size: number }[];
  /** The player's order, as places in `line`. */
  mine: number[] | null;
}

export interface SeasonPick { team?: Team; face?: Face; text?: string; right: boolean; out?: boolean }
export interface SeasonRound extends Base {
  kind: 'season';
  club: Team;
  label: string;
  /** League position after each game. */
  line: number[];
  games: number;
  teams: number;
  top: { faces: Face[]; goals: number } | null;
  /** What the game asked, in order, and the player's goes at each. */
  asked: SeasonPick[][];
}

export type RecapRound = RumoursRound | LinkRound | ShotRound | MoleRound | OrderRound | SeasonRound;
