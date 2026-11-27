import { defineIcon, path, type Element } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';
import { dashed } from './diamond.ts';

/**
 * square.ts's box (3–21, reach 5) cut into eight dashes with triangle-dashed's rhythm: one bent round each
 * corner, one in the middle of each side, the corner dashes 1.5× the side dashes, an ink gap of one stroke.
 * No solid.
 */
export default defineIcon({
  id: 'square-dashed',
  tier: 'lean',
  tags: ['dashed', 'selection', 'marquee', 'square', 'frame', 'placeholder'],
  category: 'shapes',
  parts: (ctx) => ({ box: path(dashed(ctx, arrowBox(ctx).elements[0] as Element)) }),
});
