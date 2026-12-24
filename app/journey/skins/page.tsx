import { notFound } from 'next/navigation';
import { Onest } from 'next/font/google';
import SkinsPreview from './SkinsPreview';
import '../../../games/itk/itk.css';
import '../../../games/step/step.css';
import '../../../games/pin/pin.css';
import '../../../games/bluff/bluff.css';
import '../../../games/tunnel/tunnel.css';
import '../../../games/season-line/season-line.css';
import '../../../components/run/run.css';
import '../../../games/journey/journey.css';
import '../../../games/journey/skins.css';
import '../../../games/journey/skins-preview.css';

const onest = Onest({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--font-onest', display: 'swap' });

export const metadata = { title: 'Journey skins', robots: { index: false } };

/** Dev only: the board skins in their states, on today’s real careers (games/journey/skins-preview.css). */
export default function SkinsPage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return (
    <div className={onest.variable}>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Valley+Sans:wght@900&display=swap" precedence="default" />
      <SkinsPreview />
    </div>
  );
}
