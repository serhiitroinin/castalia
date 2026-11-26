import { defineIcon, type Ctx } from '@castalia/dsl';
import { fastForwardParts } from './fast-forward.ts';

/**
 * fast-forward mirrored: the same two overlapping soft triangles, run through a context whose `p` flips x
 * about the centre, so every number (and the shift toward the tip) is shared. Solid: both filled.
 */
export const mirrored = (ctx: Ctx): Ctx => ({ ...ctx, p: (x: number, y: number) => ctx.p(24 - x, y) });

export default defineIcon({
  id: 'rewind',
  tier: 'standard',
  tags: ['seek', 'back', 'media', 'playback', 'video', 'audio', 'reverse'],
  category: 'media',
  solid: true,
  parts: (ctx) => fastForwardParts(mirrored(ctx)),
});
