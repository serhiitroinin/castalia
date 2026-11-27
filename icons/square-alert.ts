import { defineIcon, part } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { arrowBox } from './square-arrow-right.ts';

/**
 * square.ts's box holding circle-alert's exclamation (triangle-alert's 4.5 stem and dot), centred. Solid: filled
 * box, the mark cut out.
 */
export default defineIcon({
  id: 'square-alert',
  tier: 'lean',
  tags: ['warning', 'error', 'exclamation', 'attention', 'caution', 'square'],
  category: 'status',
  solid: true,
  parts: (ctx) => ({
    box: arrowBox(ctx),
    mark: part(
      exclamation(ctx).map((el) => ({ ...el, options: { ...el.options, knock: true } })),
      { origin: ctx.p(12, 12) },
    ),
  }),
});
