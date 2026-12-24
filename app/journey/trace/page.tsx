import { notFound } from 'next/navigation';
import { onest } from '../../fonts';
import { traceDraft } from './data';
import TraceDraft from './TraceDraft';
import './trace.css';

export const metadata = { title: 'Trace the link: the bridge', robots: { index: false } };
export const dynamic = 'force-dynamic';

/** Dev only: the bridge and the link on the new board, each with two ways to show the grade, for Jonno to pick from. */
export default async function TracePage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  const draft = await traceDraft();
  return (
    <div className={onest}>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Valley+Sans:wght@900&display=swap" precedence="default" />
      <TraceDraft draft={draft} />
    </div>
  );
}
