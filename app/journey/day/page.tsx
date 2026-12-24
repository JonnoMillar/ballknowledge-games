import { notFound } from 'next/navigation';
import { onest } from '../../fonts';
import OneGame from './OneGame';
import '../../../games/itk/itk.css';
import '../../../games/step/step.css';
import '../../../games/pin/pin.css';
import '../../../games/bluff/bluff.css';
import '../../../games/tunnel/tunnel.css';
import '../../../games/season-line/season-line.css';
import '../../../components/run/run.css';
import '../../../games/journey/journey.css';
import '../../../games/journey/skins.css';

export const metadata = { title: 'One game', robots: { index: false } };

export default function DayPage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return (
    <div className={onest}>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Valley+Sans:wght@900&display=swap" precedence="default" />
      <OneGame />
    </div>
  );
}
