import { defineIcon, line, part } from '@castalia/dsl';
import { UPHOLSTERY, upholstered } from './armchair.ts';

/**
 * Sofa: armchair's upholstered seat stretched to the full width (2.75–21.25) with a lower back (to 6), and a seam
 * down the middle from the back to the base that splits it into two seats. No solid.
 */
export default defineIcon({
  id: 'sofa',
  tier: 'rich',
  tags: ['couch', 'settee', 'loveseat', 'lounge', 'furniture', 'living room'],
  category: 'home',
  parts: (ctx) => {
    const { p } = ctx;
    const seat = upholstered(ctx, { l: 2.75, r: 21.25, back: 6 });
    return { ...seat, seam: part([line(p(12, 6), p(12, UPHOLSTERY.base))]) };
  },
});
