import { leadOn } from '../../../src/lib/run/shirts';
import type { StoredRound, StoredStop } from './day';

/**
 * The careers of the players on the cult shirts (src/lib/run/shirts.ts). Each opens the day its shirt first hangs in the room.
 * They are set by hand: these men played in too many places for the generator's rules, so each is a run of his real clubs,
 * nothing between them left out, with one move that never happened.
 */
const s = (club: string, year: number, loan = false): StoredStop => ({ club, year, loan });
const lead = (player: string, name: string, real: StoredStop[], at: number, fake: StoredStop): StoredRound =>
  ({ player, name, mode: 'insert', kind: 'insert', stops: [...real.slice(0, at), fake, ...real.slice(at)], fake: at });

export const LEADS: Readonly<Record<string, StoredRound>> = Object.fromEntries([
  // Nantes, Saint-Étienne, Lille, Marseille, West Ham, Marseille, Vasco. Never Montpellier.
  lead('Q376247', 'Dimitri Payet', [s('Q192071', 2005), s('Q19521', 2007), s('Q19516', 2011), s('Q132885', 2013), s('Q18747', 2015), s('Q132885', 2017), s('Q5014111', 2023)], 3, s('Q19513', 2012)),
  // Lyon, Marseille, Newcastle, Hull, Nice, PSG, Rennes. Never Stoke.
  lead('Q1928', 'Hatem Ben Arfa', [s('Q704', 2004), s('Q132885', 2008), s('Q18716', 2010), s('Q19477', 2014, true), s('Q185163', 2015), s('Q483020', 2016), s('Q19509', 2018)], 6, s('Q18736', 2017, true)),
  // Saint-Étienne, Monaco, Hannover, Bastia, Nice, Newcastle, Al Ahli, Fenerbahçe. Never Palace.
  lead('Q15044053', 'Allan Saint-Maximin', [s('Q19521', 2013), s('Q180305', 2015), s('Q33748', 2015, true), s('Q208399', 2016, true), s('Q185163', 2017), s('Q18716', 2019), s('Q44441', 2023), s('Q6601875', 2024, true)], 5, s('Q19467', 2018, true)),
  // Lens, Spurs, QPR, Fulham, Milan, QPR, Benfica, Genoa. Never Everton.
  lead('Q350616', 'Adel Taarabt', [s('Q191843', 2006), s('Q18741', 2007), s('Q18723', 2009), s('Q18708', 2013, true), s('Q1543', 2014, true), s('Q18723', 2014), s('Q131499', 2015), s('Q2074', 2017, true)], 3, s('Q5794', 2012, true)),
  // Bristol City, Palace, Everton, Villa, Anderlecht, Sporting, Everton, Middlesbrough. Never Fulham.
  lead('Q4022527', 'Yannick Bolasie', [s('Q19456', 2011), s('Q19467', 2012), s('Q5794', 2016), s('Q18711', 2018, true), s('Q187528', 2019, true), s('Q75729', 2019, true), s('Q5794', 2020), s('Q18661', 2021, true)], 3, s('Q18708', 2017, true)),
  // Sparta Prague, Vitesse, Swansea, Man City, Stoke, Swansea, Al-Arabi. Never Newcastle.
  lead('Q370339', 'Wilfried Bony', [s('Q193481', 2008), s('Q219233', 2011), s('Q18659', 2013), s('Q50602', 2015), s('Q18736', 2016, true), s('Q18659', 2017), s('Q283760', 2019, true)], 6, s('Q18716', 2018, true)),
  // Sevilla, HJK, Schalke, Celtic, Brøndby, Norwich, Minnesota. Never Leeds.
  lead('Q366753', 'Teemu Pukki', [s('Q10329', 2008), s('Q208584', 2010), s('Q32494', 2011), s('Q19593', 2013), s('Q211906', 2014), s('Q18721', 2018), s('Q19828435', 2023)], 5, s('Q1128631', 2017, true)),
  // Lille, Liverpool, Lille, Liverpool, Wolfsburg, Liverpool, Milan, Forest. Never West Ham.
  lead('Q4254043', 'Divock Origi', [s('Q19516', 2012), s('Q1130849', 2014), s('Q19516', 2014, true), s('Q1130849', 2015), s('Q101859', 2017, true), s('Q1130849', 2018), s('Q1543', 2022), s('Q19490', 2023, true)], 8, s('Q18747', 2024, true)),
  // Genk, Villa, Liverpool, Palace, D.C. United. Never Leicester.
  lead('Q60326', 'Christian Benteke', [s('Q216032', 2011), s('Q18711', 2012), s('Q1130849', 2015), s('Q19467', 2016), s('Q238593', 2022)], 4, s('Q19481', 2021, true)),
  // Basel, Bayern, Inter, Stoke, Liverpool, Lyon, Chicago, Basel. Never Leverkusen.
  lead('Q252190', 'Xherdan Shaqiri', [s('Q189671', 2007), s('Q15789', 2012), s('Q631', 2015), s('Q18736', 2015), s('Q1130849', 2018), s('Q704', 2021), s('Q308683', 2022), s('Q189671', 2024)], 2, s('Q104761', 2014, true)),
  // Shimizu, Stuttgart, Mainz, Leicester, Huesca. Never Brighton.
  lead('Q310612', 'Shinji Okazaki', [s('Q823384', 2005), s('Q4512', 2011), s('Q105254', 2013), s('Q19481', 2015), s('Q11971', 2019)], 4, s('Q19453', 2018, true)),
  // Walsall, Halesowen, Walsall, Watford, Birmingham, Forest Green. Never Forest.
  lead('Q10725', 'Troy Deeney', [s('Q19644', 2006), s('Q18474', 2006, true), s('Q19644', 2007), s('Q2714', 2010), s('Q19444', 2021), s('Q18512', 2023)], 4, s('Q19490', 2020, true)),
].map((r) => [r.player, r]));

/** The career that opens this day, if a shirt's player does. */
export const leadRound = (date: string): StoredRound | null => { const l = leadOn(date); return l ? LEADS[l.id] ?? null : null; };

/** He goes in first and the day's second career gives way, so the run is him and a player with a photo. */
export function withLead(date: string, rounds: readonly StoredRound[]): StoredRound[] {
  const l = leadRound(date);
  if (!l || rounds[0]?.player === l.player) return [...rounds];
  return [l, ...rounds.filter((r, i) => i !== 1)];
}
