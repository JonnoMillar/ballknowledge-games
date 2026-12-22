import { notFound } from 'next/navigation';
import { Onest } from 'next/font/google';
import { traceDraft } from './data';
import TraceDraft from './TraceDraft';
import '../../../games/step/step.css';
import '../../../components/run/run.css';
import '../../../games/journey/journey.css';
import '../../../games/journey/skins-preview.css';
import './trace.css';

const onest = Onest({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--font-onest', display: 'swap' });

export const metadata = { title: 'Trace the link: the middle card', robots: { index: false } };
export const dynamic = 'force-dynamic';

/** Dev only: what could stand in the middle of Trace the link instead of a photo, for Jonno to pick from. */
export default async function TracePage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  const draft = await traceDraft();
  return (
    <div className={onest.variable}>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Valley+Sans:wght@900&display=swap" precedence="default" />
      <TraceDraft draft={draft} />
    </div>
  );
}
