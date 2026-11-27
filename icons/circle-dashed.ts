import { defineIcon, path, type Element } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';
import { dashed, evenDashes } from './diamond.ts';

/** Dashes round the ring: one per octant, so they line up with square-dashed's four sides and four corners. */
const COUNT = 8;

/**
 * circle-play's ring (circle-plus's, ink on the circle keyline) cut into eight equal dashes, the first centred
 * at 12 o'clock, with triangle-dashed's gap (two strokes on the centreline, one stroke of ink). No solid.
 */
export default defineIcon({
  id: 'circle-dashed',
  tier: 'lean',
  tags: ['dashed', 'circle', 'pending', 'draft', 'placeholder', 'dotted'],
  category: 'shapes',
  parts: (ctx) => {
    const ring = ringMedia(ctx, []).ring.elements[0] as Element;
    return { ring: path(dashed(ctx, ring, (sp) => evenDashes(sp, COUNT))) };
  },
});
