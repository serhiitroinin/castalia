import { defineIcon, part, path, roundedRect, type Element } from '@castalia/dsl';
import { dashed } from './diamond.ts';
import { arrowBox } from './square-arrow-right.ts';

/** The content box: 8–16, nested reach 3.5, 5 in from the dashed edge (a stroke of air at 16). */
const BOX = { at: 8, size: 8 } as const;

/**
 * Margin: square-dashed's dashed box (3–21, eight dashes) as the outer edge, with a solid content box centred well
 * inside it: the band between the two is the margin. No solid.
 */
export default defineIcon({
  id: 'margin',
  tier: 'standard',
  tags: ['margin', 'spacing', 'box model', 'whitespace', 'offset', 'css'],
  category: 'layout',
  parts: (ctx) => {
    const { p, s, r } = ctx;
    return {
      edge: part([path(dashed(ctx, arrowBox(ctx).elements[0] as Element))]),
      box: part([roundedRect(...p(BOX.at, BOX.at), s(BOX.size), s(BOX.size), r.inner)], { origin: p(12, 12) }),
    };
  },
});
