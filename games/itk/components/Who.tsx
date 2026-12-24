import { StickerFace, solid } from '../../../components/Sticker';
import type { ItkRound } from '../lib/types';

/** Whose career it is: his sticker, or his shirt with his name under it on the day it hangs in the room. */
export default function Who({ r, className }: { r: ItkRound; className?: string }) {
  if (!r.shirt) return <StickerFace player={r.player} image={r.image ?? undefined} ground={solid(r.ground)} className={className} />;
  return <figure className="itk-shirt"><img src={r.shirt} alt="" draggable={false} /><figcaption>{r.player.name}</figcaption></figure>;
}
