import { Onest } from 'next/font/google';
import JourneyRoute from './JourneyRoute';
import '../../games/itk/itk.css';
import '../../games/step/step.css';
import '../../games/pin/pin.css';
import '../../games/bluff/bluff.css';
import '../../games/tunnel/tunnel.css';
import '../../games/season-line/season-line.css';
import '../../components/run/run.css';
import '../../games/journey/journey.css';
import '../../games/journey/skins.css';

const onest = Onest({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--font-onest', display: 'swap' });

export const metadata = {
  title: 'Today’s assignment',
  description: 'The daily run, played round the scout’s cork board.',
  robots: { index: false },
};

/** The board journey MVP: the daily run played on the cork board (games/journey). */
export default function JourneyPage() {
  return (
    <div className={onest.variable}>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Valley+Sans:wght@900&display=swap" precedence="default" />
      <JourneyRoute />
    </div>
  );
}
