import { defineIcon, line, part, path, type Element } from '@castalia/dsl';
import { dashed } from './diamond.ts';
import { arrowBox } from './square-arrow-right.ts';
import { strokeK } from './type.ts';

/**
 * Selection-all: square-dashed's marquee (square.ts's box cut into eight dashes) around everything inside it,
 * shown as text: two rows (a full one and a shorter one) a clear two strokes off the dashes and each other
 * (y 9.75 / 14.25, x 7.5–16.5 and 7.5–13.5). No solid.
 */
export default defineIcon({
  id: 'selection-all',
  tier: 'standard',
  tags: ['select all', 'marquee', 'selection', 'highlight', 'choose all', 'everything'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p } = ctx;
    const inset = 3 + 2 * Math.max(2, strokeK(ctx));
    return {
      marquee: part([path(dashed(ctx, arrowBox(ctx).elements[0] as Element))]),
      content: part([line(p(inset, 9.75), p(24 - inset, 9.75)), line(p(inset, 14.25), p(13.5, 14.25))]),
    };
  },
});
