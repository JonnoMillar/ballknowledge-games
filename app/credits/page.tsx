import { creditsFor, kitFigureCredit } from '../../src/server/credits';
import Wordmark from '../../components/Wordmark';
import { onest } from '../fonts';
import './credits.css';

export const metadata = { title: 'Credits' };

const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];
const commonsPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;

export default async function Credits({ searchParams }: { searchParams: Promise<{ l?: string }> }) {
  const asked = ((await searchParams).l ?? 'A').toUpperCase();
  const letter = LETTERS.includes(asked) ? asked : 'A';
  const { rows, counts, total } = await creditsFor(letter);
  const kit = await kitFigureCredit();

  return (
    <div className={`cr ${onest}`}>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Valley+Sans:wght@900&display=swap" precedence="default" />
      <header className="cr-bar">
        <a className="cr-wm" href="/" aria-label="FootballScouted"><Wordmark /></a>
        <a className="cr-back" href="/">Back</a>
      </header>

      <main>
        <h1>Credits</h1>
        <p>
          FootballScouted is an unofficial fan project. It is not affiliated with or endorsed by any club, league
          or player.
        </p>

        <h2>Data</h2>
        <p>
          Players, clubs, nationalities and fame come from <a href="https://www.wikidata.org/">Wikidata</a>,
          released under <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>. Careers are
          completed from the infoboxes of the <a href="https://en.wikipedia.org/">English Wikipedia</a>, whose
          text is available under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
        </p>
        <p>
          <b>Log the shot.</b> Shot locations come from{' '}
          <a href="https://github.com/statsbomb/open-data">StatsBomb open data</a> and{' '}
          <a href="https://understat.com/">Understat</a>. Some goals were picked from the Premier League&rsquo;s{' '}
          <a href="https://en.wikipedia.org/wiki/Premier_League_Goal_of_the_Month">Goal of the Month winners</a> on
          the English Wikipedia (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>).
        </p>
        <img className="cr-sb" src="/credits/statsbomb.png" alt="StatsBomb" height={20} />
        <p>
          <b>Find the mole.</b> Team sheets are read from the match reports of the <a href="https://en.wikipedia.org/">English Wikipedia</a>,
          under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. National flags are from{' '}
          <a href="https://github.com/lipis/flag-icons">flag-icons</a> (MIT); Yugoslavia&rsquo;s is from Wikimedia
          Commons.
        </p>
        <p>
          <b>Read the season.</b> League positions are worked out from the results at{' '}
          <a href="https://www.football-data.co.uk/">football-data.co.uk</a>. Top scorers are read from the
          {' '}<a href="https://en.wikipedia.org/">English Wikipedia</a>&rsquo;s club season articles, under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. The Premier League
          lion is the league&rsquo;s trademark, shown only to identify the competition.
        </p>
        <p>
          <b>Your value.</b> The transfer beside it is read from the English Wikipedia&rsquo;s
          {' '}<a href="https://en.wikipedia.org/wiki/List_of_English_football_transfers_summer_2023">lists of English football transfers</a>,
          under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Only stated fees are used.
        </p>

        <h2>Art</h2>
        <p>The room and the things in it were made with <a href="https://higgsfield.ai/">Higgsfield</a>.</p>

        <h2>Club crests</h2>
        <p>
          Crests are trademarks of their clubs, shown as they are, only to identify the club. They are taken
          from <a href="https://commons.wikimedia.org/">Wikimedia Commons</a> and the English Wikipedia.
        </p>

        <h2>Player photos</h2>
        <p>
          {total.toLocaleString('en-GB')} photos from Wikimedia Commons, each under the licence its author
          chose. Every one is listed below with its author and licence; the file link has the full details.
          Most are shown cut out and cropped to the frame, which makes them adaptations, so those cutouts are
          shared under the same licence as the photo they came from.
          {kit ? (
            <>
              {' '}The blacked-out figure on a card with no photo is a cutout of{' '}
              <a href={commonsPage(kit.file)}>a photo</a> by {kit.artist}
              {' '}({kit.licenceUrl ? <a href={kit.licenceUrl}>{kit.licence}</a> : kit.licence}).
            </>
          ) : null}
        </p>

        <nav className="cr-letters" aria-label="Players by letter">
          {LETTERS.map((l) => counts[l] ? (
            <a key={l} href={`/credits?l=${encodeURIComponent(l)}`} aria-current={l === letter ? 'page' : undefined}>{l}</a>
          ) : (
            <span key={l} aria-hidden="true">{l}</span>
          ))}
        </nav>

        <table className="cr-table">
          <thead>
            <tr><th scope="col">Player</th><th scope="col">Photo by</th><th scope="col">Licence</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.player}|${r.file}`}>
                <td><a href={r.url ?? commonsPage(r.file)}>{r.player}</a></td>
                <td>{r.artist}</td>
                <td>{r.licenceUrl ? <a href={r.licenceUrl}>{r.licence}</a> : r.licence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </div>
  );
}
