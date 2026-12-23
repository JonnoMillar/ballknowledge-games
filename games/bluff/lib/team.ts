/**
 * The crest or flag for a team on a sheet. Sheets name teams the way
 * Wikipedia does ("Liverpool", "Republic of Ireland"); this maps each to the
 * pool's club id (its crest, as ClubBadge shows everywhere) or to the code of
 * its real flag in public/flags (flag-icons, MIT; Yugoslavia's is from
 * Commons). tests/team.test.ts holds every team in the data.
 */
export type TeamMark = { kind: 'club' | 'nation'; id: string };

const CLUB: Record<string, string> = {
  'Ajax': 'Q81888', 'Arsenal': 'Q9617', 'Aston Villa': 'Q18711', 'Atlético Madrid': 'Q8701', 'Barcelona': 'Q7156',
  'Bayer Leverkusen': 'Q104761', 'Bayern Munich': 'Q15789', 'Borussia Dortmund': 'Q41420', 'Cardiff City': 'Q18662',
  'Chelsea': 'Q9616', 'Crystal Palace': 'Q19467', 'Everton': 'Q5794', 'Hull City': 'Q19477', 'Inter Milan': 'Q631',
  'Juventus': 'Q1422', 'Liverpool': 'Q1130849', 'Manchester City': 'Q50602', 'Manchester United': 'Q18656',
  'Milan': 'Q1543', 'Millwall': 'Q19487', 'Paris Saint-Germain': 'Q483020', 'Portsmouth': 'Q19604',
  'Real Madrid': 'Q8682', 'Southampton': 'Q18732', 'Stoke City': 'Q18736', 'Tottenham Hotspur': 'Q18741',
  'Valencia': 'Q10333', 'Watford': 'Q2714', 'West Ham United': 'Q18747', 'Wigan Athletic': 'Q18750',
};

const NATION: Record<string, string> = {
  'Algeria': 'dz',
  'Argentina': 'ar',
  'Australia': 'au',
  'Austria': 'at',
  'Belgium': 'be',
  'Brazil': 'br',
  'Canada': 'ca',
  'Chile': 'cl',
  'Colombia': 'co',
  'Costa Rica': 'cr',
  'Croatia': 'hr',
  'Czech Republic': 'cz',
  'Denmark': 'dk',
  'Ecuador': 'ec',
  'Egypt': 'eg',
  'England': 'gb-eng',
  'FR Yugoslavia': 'yu',
  'France': 'fr',
  'Georgia': 'ge',
  'Germany': 'de',
  'Ghana': 'gh',
  'Greece': 'gr',
  'Hungary': 'hu',
  'Iceland': 'is',
  'Italy': 'it',
  'Japan': 'jp',
  'Mexico': 'mx',
  'Morocco': 'ma',
  'Netherlands': 'nl',
  'Nigeria': 'ng',
  'Northern Ireland': 'gb-nir',
  'Norway': 'no',
  'Paraguay': 'py',
  'Poland': 'pl',
  'Portugal': 'pt',
  'Republic of Ireland': 'ie',
  'Romania': 'ro',
  'Russia': 'ru',
  'Senegal': 'sn',
  'Slovakia': 'sk',
  'Slovenia': 'si',
  'South Korea': 'kr',
  'Spain': 'es',
  'Sweden': 'se',
  'Switzerland': 'ch',
  'Turkey': 'tr',
  'Ukraine': 'ua',
  'United States': 'us',
  'Uruguay': 'uy',
  'Wales': 'gb-wls',
  'Yugoslavia': 'yu',
};

export function teamMark(team: string): TeamMark | null {
  if (CLUB[team]) return { kind: 'club', id: CLUB[team]! };
  if (NATION[team]) return { kind: 'nation', id: NATION[team]! };
  return null;
}

/** Each team's usual home shirt, its main colour: the shirt magnets on the run's board. White for any team not here. */
const SHIRT: Record<string, string> = {
  'Ajax': '#D2122E', 'Arsenal': '#E0121B', 'Aston Villa': '#7A1F3D', 'Atlético Madrid': '#CB3524', 'Barcelona': '#A5174A',
  'Bayer Leverkusen': '#E32221', 'Bayern Munich': '#DC052D', 'Borussia Dortmund': '#FDE100', 'Cardiff City': '#1C5FB8',
  'Chelsea': '#1F5FC4', 'Crystal Palace': '#C4122E', 'Everton': '#1F55B5', 'Hull City': '#F5A12D', 'Inter Milan': '#1C6FC0',
  'Juventus': '#F4F1EA', 'Liverpool': '#D01027', 'Manchester City': '#6CABDD', 'Manchester United': '#DA291C',
  'Milan': '#D4121F', 'Millwall': '#2A5FB0', 'Paris Saint-Germain': '#1C4A9E', 'Portsmouth': '#1F5FC4',
  'Real Madrid': '#F4F1EA', 'Southampton': '#D71920', 'Stoke City': '#E03A3E', 'Tottenham Hotspur': '#F4F1EA',
  'Valencia': '#F4F1EA', 'Watford': '#FBEE23', 'West Ham United': '#7A263A', 'Wigan Athletic': '#2A6FC9',
  'Algeria': '#F4F1EA', 'Argentina': '#8CC4EA', 'Australia': '#FFCD00', 'Austria': '#D8202F', 'Belgium': '#D8202F',
  'Brazil': '#FFDC02', 'Canada': '#D8202F', 'Chile': '#D52B1E', 'Colombia': '#FCD116', 'Costa Rica': '#CE1126',
  'Croatia': '#E5202B', 'Czech Republic': '#D7141A', 'Denmark': '#D01230', 'Ecuador': '#FFDD00', 'Egypt': '#CE1126',
  'England': '#F4F1EA', 'FR Yugoslavia': '#2A5FC0', 'France': '#1F55B5', 'Georgia': '#F4F1EA', 'Germany': '#F4F1EA',
  'Ghana': '#F4F1EA', 'Greece': '#F4F1EA', 'Hungary': '#CE2939', 'Iceland': '#1F5FC4', 'Italy': '#1C7FD0',
  'Japan': '#1F55B5', 'Mexico': '#0E7A4E', 'Morocco': '#C1272D', 'Netherlands': '#F36C21', 'Nigeria': '#0E8A50',
  'Northern Ireland': '#128A50', 'Norway': '#D8202F', 'Paraguay': '#D52B1E', 'Poland': '#F4F1EA', 'Portugal': '#C8102E',
  'Republic of Ireland': '#169B62', 'Romania': '#FCD116', 'Russia': '#C8202F', 'Senegal': '#F4F1EA', 'Slovakia': '#2A5FC0',
  'Slovenia': '#F4F1EA', 'South Korea': '#D8203A', 'Spain': '#D0142C', 'Sweden': '#FECC02', 'Switzerland': '#DA291C',
  'Turkey': '#E30A17', 'Ukraine': '#FFD500', 'United States': '#F4F1EA', 'Uruguay': '#6CB4E8', 'Wales': '#D30731',
  'Yugoslavia': '#2A5FC0',
};
const GREEN = new Set(['Mexico', 'Nigeria', 'Northern Ireland', 'Republic of Ireland']);
export const teamShirt = (team: string) => ({ home: SHIRT[team] ?? '#F4F1EA', keeper: GREEN.has(team) ? '#F5A12D' : '#1E8A4A' });
export const hasShirt = (team: string) => team in SHIRT;
