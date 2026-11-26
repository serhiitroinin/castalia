import { defineIcon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { markedFile, placeOnSheet } from './file-check.ts';
import { playTriangle } from './play.ts';
import { PLAY } from './step-forward.ts';

/** The family's soft play triangle at scale `f` of step-forward's PLAY, its ink centred on `c` (centroid a quarter right, as slideshow). */
function triangle(ctx: Ctx, c: Vec, f: number): Element[] {
  return [playTriangle(ctx, c[0] + 0.25 - (PLAY.along * f) / 3, c[1], f)];
}

/**
 * File-play: the sheet with the family's soft play triangle (play / slideshow) under the fold, as large as
 * the room allows up to 0.6 of PLAY. Video file, run a script. No solid.
 */
export default defineIcon({
  id: 'file-play',
  tier: 'standard',
  tags: ['document', 'video', 'play', 'media', 'run', 'movie'],
  category: 'files',
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => triangle(ctx, q, g), { hi: 0.6, lo: 0.25, enough: 0.5, top: 10, left: 10 });
    return markedFile(ctx, triangle(ctx, c, f), c);
  },
});
